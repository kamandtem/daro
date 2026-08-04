import { Medication, DoseLog } from '../types';
import { toEnglishNumbers } from '../utils/persian';
import { isExemptFromDeadlineSystem, intervalHoursForSlot, computeEscalation, isDoseSlotResolvedToday } from '../utils/doseSchedule';

// وضعیت‌هایی که یعنی «امروز برای این وعده‌ی مشخص دیگه تکلیف مشخص شده» — چه با
// تپ کاربر (taken/skipped) چه با تشخیص خودکار (missed توسط App.tsx). به محض
// اینکه یکی از این‌ها برای امروز، برای همین جایگاه زمانی (slotIndex) ثبت بشه،
// دیگه نباید یادآورهای پله‌ی بعدی (بخش ۳) همون وعده برای همون روز نمایش داده
// بشن. این چک حالا per-slot هست (isDoseSlotResolvedToday در doseSchedule.ts)،
// نه per-medication — پس مصرف یک وعده روی وعده‌های دیگه‌ی همون روز اثر نمی‌ذاره.

// Up to this many dose-time slots per medication get a scheduled notification.
// Deterministic per-medication slot IDs let us always cancel a medication's old
// notifications before rescheduling, without having to separately persist which
// native notification IDs were used last time.
const MAX_SLOTS_PER_MED = 8;

// Android 8+ (O و بالاتر) صدا/ویبره‌ی نوتیفیکیشن رو از روی «کانال» می‌خونه، نه از
// روی فیلدهای تک‌تک نوتیفیکیشن. اگه کانال اختصاصی نسازیم، پلاگین یک کانال
// پیش‌فرض با تنظیمات نامشخص می‌سازه که ممکنه ویبره نداشته باشه. با ساختن این
// کانال به‌صورت صریح (صدا: روشن، ویبره: روشن، اهمیت: بالا/heads-up)، صدا و
// ویبره برای هر نوتیفیکیشنی که با این channelId زمان‌بندی بشه تضمین می‌شه.
const CHANNEL_ID = 'daroto-dose-reminders';

async function ensureNotificationChannel(plugin: any): Promise<void> {
  try {
    await plugin.createChannel({
      id: CHANNEL_ID,
      name: 'یادآور مصرف دارو',
      description: 'یادآورهای وقت مصرف دارو و یادآورهای دوز فراموش‌شده',
      importance: 5, // IMPORTANCE_HIGH — heads-up + صدا
      visibility: 1, // public
      sound: undefined, // صدای پیش‌فرض سیستم
      vibration: true,
      lights: true
    });
  } catch (e) {
    console.warn('Failed to create/ensure notification channel:', e);
  }
}

// Stable 31-bit integer id derived from a string — Capacitor's LocalNotifications
// plugin requires numeric ids.
function hashId(str: string): number {
  let h = 0;
  for (let i = 0; i < str.length; i++) {
    h = (h * 31 + str.charCodeAt(i)) | 0;
  }
  return Math.abs(h) % 2147483647 || 1;
}

function slotIdsForMed(medId: string): number[] {
  return Array.from({ length: MAX_SLOTS_PER_MED }, (_, i) => hashId(`daroto-med-${medId}-slot-${i}`));
}

// یادآورهای سه‌گانه‌ی دوز فراموش‌شده (بخش ۳): سه اعلان اضافه به‌ازای هر جایگاه
// زمانی، جدا از اعلان اصلی وقت‌مصرف بالا. مثل بقیه‌ی اعلان‌های دارو، این‌ها هم
// با شناسه‌ی قطعی/deterministic ثبت می‌شن تا قابل cancel-و-reschedule باشن.
const ESCALATION_KINDS = ['r1', 'r2', 'dl'] as const;
type EscalationKind = typeof ESCALATION_KINDS[number];

function escalationIdsForMed(medId: string): number[] {
  const ids: number[] = [];
  for (let i = 0; i < MAX_SLOTS_PER_MED; i++) {
    for (const kind of ESCALATION_KINDS) {
      ids.push(hashId(`daroto-med-${medId}-slot-${i}-esc-${kind}`));
    }
  }
  return ids;
}

function parseHourMinute(time: string): { hour: number; minute: number } | null {
  const en = toEnglishNumbers(time);
  const [h, m] = en.split(':').map(n => parseInt(n, 10));
  if (Number.isNaN(h)) return null;
  return { hour: h, minute: Number.isNaN(m) ? 0 : m };
}

// پایه‌ی زمانی (T0) امروزِ یک جایگاه دوز، به‌صورت Date واقعی — برای محاسبه‌ی
// یادآورهای پله‌ای که باید نسبت به همون لحظه‌ی مشخص (نه یک ساعت/دقیقه‌ی
// تکرارشونده) زمان‌بندی بشن. اگه امروز برای این دارو resolve شده (taken/
// skipped/missed)، پایه یک روز جلو می‌ره — یعنی یادآورهای پله‌ای امروز اصلاً
// حساب نمی‌شن و به‌جاش برای فردا آماده می‌شن.
function escalationBaseT0(hour: number, minute: number, now: Date, resolvedToday: boolean): Date {
  const t0 = new Date(now);
  t0.setHours(hour, minute, 0, 0);
  if (resolvedToday) {
    t0.setDate(t0.getDate() + 1);
  }
  return t0;
}

const ESCALATION_LABEL: Record<EscalationKind, string> = {
  r1: 'یادآور اول',
  r2: 'یادآور دوم',
  dl: 'آخرین فرصت'
};

function escalationBody(kind: EscalationKind, med: Medication): string {
  if (kind === 'dl') {
    return `آخرین فرصت مصرف ${med.name} — بعد از این ممکنه دیر بشه`;
  }
  return `هنوز ${med.name} رو مصرف نکردی — ${med.dose}`;
}

// Lazily resolves the native plugin. Returns null when not running inside a
// Capacitor native shell (e.g. plain browser preview) — every caller falls back
// gracefully when this is null.
async function getPlugin() {
  try {
    const mod = await import('@capacitor/local-notifications');
    return mod.LocalNotifications;
  } catch {
    return null;
  }
}

export async function requestNotificationPermissions(): Promise<void> {
  const plugin = await getPlugin();
  if (plugin) {
    try {
      // مجوز اصلی نمایش نوتیفیکیشن (اندروید ۱۳+ / iOS)
      await plugin.requestPermissions();
    } catch (e) {
      console.warn('Local notification permission request failed:', e);
    }

    // کانال اختصاصی با صدا+ویبره — باید قبل از هر schedule ساخته شده باشه.
    await ensureNotificationChannel(plugin);

    // اندروید ۱۲+: بدون این، آلارم‌های زمان‌بندی‌شده inexact می‌شن و ممکنه چند
    // دقیقه دیر بزنن — برای یادآور دارو قابل قبول نیست. اگه کاربر قبلاً این
    // مجوز رو نداده، کاربر رو به صفحه‌ی تنظیمات سیستم (Alarms & reminders)
    // هدایت می‌کنیم تا خودش فعالش کنه.
    try {
      if (typeof plugin.checkExactNotificationSetting === 'function') {
        const exact = await plugin.checkExactNotificationSetting();
        if (exact?.exact_alarm && exact.exact_alarm !== 'granted' && typeof plugin.changeExactNotificationSetting === 'function') {
          await plugin.changeExactNotificationSetting();
        }
      }
    } catch (e) {
      console.warn('Exact-alarm permission check/request failed:', e);
    }
    return;
  }
  // Web fallback
  try {
    if (typeof Notification !== 'undefined' && Notification.permission === 'default') {
      await Notification.requestPermission();
    }
  } catch (e) {
    console.warn('Web notification permission request failed:', e);
  }
}

/**
 * Cancels every previously scheduled dose-time/escalation notification and
 * reschedules from scratch based on the medication list and today's dose logs.
 * Safe to call any time the medication list OR the logs change — it always
 * fully re-syncs. Call sites: medication list changes, a dose gets resolved
 * (taken/skipped), the automatic missed-dose detector fires, and app resume
 * (to roll today's schedule into tomorrow's when the app was closed overnight).
 *
 * - اعلان اصلی «وقت مصرف» بدون تغییر نسبت به قبل daily-repeating (`on`) هست —
 *   این یکی هیچ‌وقت شکایتی نداشت، پس دست نخورده مونده.
 * - یادآورهای پله‌ای (بخش ۳: r1/r2/dl) حالا one-shot (`at`) هستن، نه
 *   daily-repeating. این تغییر معماری دقیقاً به همین دلیله که کاربر می‌خواد:
 *   یک اعلان تکرارشونده رو نمی‌شه «فقط برای امروز» کنسل کرد بدون اینکه فردا
 *   هم از کار بیفته؛ ولی یک اعلان one-shot رو می‌شه با خیال راحت حذف کرد و
 *   نسخه‌ی فردا رو جدا و مستقل زمان‌بندی کرد. اگه دوز امروز resolve شده باشه
 *   (taken/skipped/missed)، پایه‌ی زمانی یادآورهای پله‌ای یک روز جلو می‌ره —
 *   یعنی امروز اصلاً یادآور پله‌ای زمان‌بندی نمی‌شه، و فردا دوباره از صفر
 *   حساب می‌شه. چون این تابع باید هر روز (یا هر بار resolve شدن یک دوز)
 *   دوباره صدا زده بشه تا «فردا» واقعاً زمان‌بندی بشه — نگاه کن به App.tsx
 *   (resync روی تغییر doseLogs + رویداد resume اپ).
 */
export async function syncMedicationNotifications(medications: Medication[], doseLogs: DoseLog[] = []): Promise<void> {
  const plugin = await getPlugin();
  if (!plugin) {
    // No native notifications outside the packaged app — the dose-time and missed-dose
    // escalation reminders are OS-scheduled only, so there's nothing to do in a plain
    // browser preview (the in-app deadline countdown in StackedCards still works).
    return;
  }

  try {
    // Cancel every slot for every medication we know about (active or not) so
    // removed/deactivated/edited medications don't leave stale reminders behind.
    // This is also what makes "cancel the escalation reminders once the user
    // taps مصرف شد" work: escalations that shouldn't exist anymore for today
    // are simply left out of `toSchedule` below, so they stay cancelled.
    const allSlotIds = medications.flatMap(m => [...slotIdsForMed(m.id), ...escalationIdsForMed(m.id)]);
    if (allSlotIds.length > 0) {
      await plugin.cancel({ notifications: allSlotIds.map(id => ({ id })) });
    }

    const now = new Date();
    const todayStr = now.toISOString().split('T')[0];
    const toSchedule: any[] = [];

    medications
      .filter(m => m.isActive)
      .forEach(med => {
        const slotIds = slotIdsForMed(med.id);
        const escIds = escalationIdsForMed(med.id);
        const medIsExempt = isExemptFromDeadlineSystem(med);

        med.times.slice(0, MAX_SLOTS_PER_MED).forEach((t, i) => {
          const parsed = parseHourMinute(t);
          if (!parsed) return;

          // اعلان اصلی وقت‌مصرف — بدون تغییر: هر روز سر همون ساعت، صرف‌نظر از
          // اینکه دیروز/امروز مصرف شده یا نه (این همون اعلانیه که کاربر ازش
          // شکایتی نداشت).
          toSchedule.push({
            id: slotIds[i],
            title: '💊 یادآور داروتو',
            body: `وقت مصرف ${med.name} فرا رسیده — ${med.dose}`,
            schedule: { on: { hour: parsed.hour, minute: parsed.minute }, allowWhileIdle: true },
            channelId: CHANNEL_ID,
            extra: { medId: med.id }
          });

          // سه یادآور دوز فراموش‌شده (بخش ۳) — فقط برای داروهایی که مستثنا
          // نیستن (نه safetyLevel: critical، نه تک‌دوزه)؛ برای اون‌ها همون
          // اعلان اصلی کافیه، ددلاین/یادآور اضافه معنی نداره.
          if (!medIsExempt) {
            const intervalHours = intervalHoursForSlot(med, i);
            const { reminder1Minutes, reminder2Minutes, deadlineMinutes } = computeEscalation(intervalHours);
            const escOffsets: Record<EscalationKind, number> = {
              r1: reminder1Minutes,
              r2: reminder2Minutes,
              dl: deadlineMinutes
            };

            // هر جایگاه زمانی (slotIndex=i) لاگ resolve-شده‌ی امروز خودش رو
            // مستقلاً چک می‌کنه — پس «مصرف شد» روی وعده‌ی صبح، یادآورهای
            // پله‌ای وعده‌ی ظهر/شب همون روز رو دیگه متوقف نمی‌کنه.
            const slotResolvedToday = isDoseSlotResolvedToday(med.id, i, doseLogs, todayStr);
            const escBaseT0 = escalationBaseT0(parsed.hour, parsed.minute, now, slotResolvedToday);

            ESCALATION_KINDS.forEach((kind, kIdx) => {
              const at = new Date(escBaseT0.getTime() + escOffsets[kind] * 60 * 1000);
              // اعلانی که زمانش گذشته رو زمان‌بندی نکن (one-shot گذشته یا
              // بی‌معنیه یا فوراً شلیک می‌شه) — به‌جاش همین که سررسید امروز رد
              // بشه، سینک بعدی (روی تغییر doseLogs یا resume اپ) نسخه‌ی فردا
              // رو جایگزینش می‌کنه.
              if (at.getTime() <= now.getTime()) return;

              toSchedule.push({
                id: escIds[i * ESCALATION_KINDS.length + kIdx],
                title: `💊 داروتو — ${ESCALATION_LABEL[kind]}`,
                body: escalationBody(kind, med),
                schedule: { at, allowWhileIdle: true },
                channelId: CHANNEL_ID,
                extra: { medId: med.id }
              });
            });
          }
        });
      });

    if (toSchedule.length > 0) {
      await plugin.schedule({ notifications: toSchedule });
    }
  } catch (e) {
    console.warn('Failed to sync medication notifications:', e);
  }
}

/**
 * Registers a listener for taps on scheduled/delivered dose notifications and calls
 * back with the medication id so the app can open the home tab on that exact card.
 * Returns a cleanup function (or undefined if native notifications aren't available).
 */
export async function addNotificationTapListener(onTap: (medId: string) => void): Promise<(() => void) | undefined> {
  const plugin = await getPlugin();
  if (!plugin) return undefined;

  try {
    const handle = await plugin.addListener('localNotificationActionPerformed', (action: any) => {
      const medId = action?.notification?.extra?.medId;
      if (medId) onTap(medId);
    });
    return () => {
      handle.remove();
    };
  } catch (e) {
    console.warn('Unable to register local notification tap listener:', e);
    return undefined;
  }
}
