// سیستم دوز فراموش‌شده — منطق مشترک محاسبه‌ی ددلاین و سه یادآوری، هم برای
// زمان‌بندی اعلان‌های واقعی OS (notificationService.ts) و هم برای نمایش
// شمارش‌معکوس در کارت دارو (StackedCards.tsx) و تشخیص خودکار وضعیت «missed»
// در App.tsx استفاده می‌شود — تا فرمول در چند جا تکرار/ناهماهنگ نشود.
//
// جایگزین مکانیزم قبلی SNOOZE_MS (تایمر ثابت ۵ دقیقه‌ای foreground) شده است.

import { Medication, DoseLog } from '../types';
import { MEDICATION_CATALOG } from '../data/medicationCatalog';
import { toEnglishNumbers } from './persian';

/** سقف قابل‌تغییر مهلت مصرف دیرهنگام — جلوی ددلاین‌های نامعقول (مثل دوز صبح
 *  که تا نیمه‌شب مهلت داشته باشه) رو می‌گیره. فقط همین‌جا تغییرش بده. */
export const MAX_ALLOWED_DELAY_HOURS = 6;

/** "۰۸:۳۰" -> ۵۱۰ (دقیقه از نیمه‌شب). خروجی null اگه پارس نشه. */
export function medicationTimeSlots(med: Medication): string[] {
  return med.times && med.times.length > 0 ? med.times : ['۰۸:۰۰'];
}

/** آیا برای این دارو، در همین جایگاه زمانی مشخص (slotIndex)، امروز یک لاگ
 *  «قطعی» (مصرف‌شده/رد‌شده/ازدست‌رفته) ثبت شده؟ رفع اصلی باگ همینه: چک به‌جای
 *  medId به‌تنهایی، روی ترکیب medId + slotIndex + امروز انجام می‌شه — پس ثبت
 *  یک وعده دیگه روی وعده‌های دیگه‌ی همون روز (جایگاه‌های دیگه) اثر نمی‌ذاره.
 *  لاگ‌های قدیمی بدون slotIndex به‌عنوان جایگاه ۰ در نظر گرفته می‌شن. */
export function isDoseSlotResolvedToday(medId: string, slotIndex: number, doseLogs: DoseLog[], todayStr: string): boolean {
  return doseLogs.some(l =>
    l.medId === medId &&
    (l.slotIndex ?? 0) === slotIndex &&
    l.date === todayStr &&
    (l.status === 'taken' || l.status === 'skipped' || l.status === 'missed')
  );
}

/** آخرین لاگ امروز برای یک جایگاه زمانی مشخص (هر وضعیتی، از جمله snoozed) —
 *  برای نمایش شمارش‌معکوس/تعویق در UI. doseLogs همیشه با جدیدترین اول ذخیره
 *  می‌شه، پس اولین match همون آخرین لاگ ثبت‌شده‌ست. */
export function findTodaySlotLog(medId: string, slotIndex: number, doseLogs: DoseLog[], todayStr: string): DoseLog | undefined {
  return doseLogs.find(l => l.medId === medId && (l.slotIndex ?? 0) === slotIndex && l.date === todayStr);
}

export function parseTimeToMinutes(time: string): number | null {
  const en = toEnglishNumbers(time);
  const [h, m] = en.split(':').map(n => parseInt(n, 10));
  if (Number.isNaN(h)) return null;
  return h * 60 + (Number.isNaN(m) ? 0 : m);
}

/** دارویی که کاملاً از سیستم ددلاین/یادآوری‌های سه‌گانه/ثبت خودکار missed
 *  مستثناست — چون یا safetyLevel آن critical است (قانون فراموشی‌اش به داده‌ی
 *  شخصی بیمار وابسته‌ست، نه یک قانون ثابت) یا ذاتاً تک‌دوزه‌ست (مفهوم «دوز
 *  بعدی» براش بی‌معنیه). داروهای بدون catalogId (تایپ آزاد کاربر) همیشه طبق
 *  قانون استاندارد نصف‌فاصله رفتار می‌کنن — یعنی مستثنا نیستن. */
export function isExemptFromDeadlineSystem(med: Medication): boolean {
  if (!med.catalogId) return false;
  const entry = MEDICATION_CATALOG.find(e => e.id === med.catalogId);
  if (!entry) return false;
  return entry.safetyLevel === 'critical' || entry.isSingleDose === true;
}

/** فقط داروهایی که safetyLevel آن‌ها 'critical' است (نه تک‌دوزه‌ها) — برای
 *  نمایش یک پیام جدا در کارت خانه به‌جای شمارش‌معکوس معمول. چون این داروها
 *  (ضدانعقاد، انسولین، ضدبارداری و مشابه) از کل سیستم ددلاین/یادآوری سه‌گانه
 *  مستثنان (بالا)، نباید همون متن «X دقیقه تا پایان فرصت مصرف» یا «آخرین
 *  فرصت مصرف» رو ببینن — چون فرمول نصف‌فاصله براشون معتبر نیست. به‌جاش پیام
 *  جدا و محتاطانه‌تری نشون داده می‌شه که کاربر رو به دستور پزشک/برنامه‌ی
 *  شخصی‌اش ارجاع می‌ده، نه یک ددلاین حدسی. */
export function isCriticalSafetyMed(med: Medication): boolean {
  if (!med.catalogId) return false;
  const entry = MEDICATION_CATALOG.find(e => e.id === med.catalogId);
  return entry?.safetyLevel === 'critical';
}

/** فاصله‌ی واقعی (ساعت) بین دوز در جایگاه `index` از `med.times` و دوز بعدی —
 *  برای «هر چند ساعت» همون customIntervalHours است؛ برای فرکانس‌های با times
 *  ثابت («هر روز»/«روزهای هفته»/«ماهانه») فاصله‌ی واقعی تا نزدیک‌ترین زمان
 *  بعدی در همون لیست (با چرخش به روز بعد اگه آخرین زمان روز باشه). */
export function intervalHoursForSlot(med: Medication, index: number): number {
  if (med.frequency === 'هر چند ساعت' && med.customIntervalHours) {
    return med.customIntervalHours;
  }
  const rawMinutes = (med.times || []).map(parseTimeToMinutes);
  const current = rawMinutes[index];
  const minutesList = rawMinutes.filter((m): m is number => m !== null);
  if (current === null || current === undefined || minutesList.length < 2) return 24;
  const sorted = [...minutesList].sort((a, b) => a - b);
  const idx = sorted.indexOf(current);
  const next = idx === sorted.length - 1 ? sorted[0] + 24 * 60 : sorted[idx + 1];
  return Math.max(0.25, (next - current) / 60);
}

export interface DoseEscalation {
  /** یادآور ۱: T0 + ۱۵ دقیقه (به دقیقه، نسبت به T0) */
  reminder1Minutes: number;
  /** یادآور ۲: T0 + (interval ÷ ۴) */
  reminder2Minutes: number;
  /** یادآور ۳ / ددلاین: T0 + min(interval ÷ ۲, MAX_ALLOWED_DELAY_HOURS) */
  deadlineMinutes: number;
}

/** مدل زمان‌بندی سه یادآوری — دقیقاً طبق فرمول توافق‌شده. */
export function computeEscalation(intervalHours: number): DoseEscalation {
  const deadlineHours = Math.min(intervalHours / 2, MAX_ALLOWED_DELAY_HOURS);
  return {
    reminder1Minutes: 15,
    reminder2Minutes: (intervalHours / 4) * 60,
    deadlineMinutes: deadlineHours * 60
  };
}

/** پله‌ی فعلی یادآوری یک دارو نسبت به «الان» — برای auto-promote کارت در
 *  صفحه‌ی خانه (بدون نیاز به تپ روی نوتیفیکیشن): هرچه پله بالاتر باشه یعنی
 *  دوز دیرتر مونده و باید زودتر در صف بالا بیاد. داروهای مستثنا (critical/
 *  تک‌دوزه) همیشه پله‌ی ۰ دارن — چون فرمول ددلاین/یادآوری روشون اجرا نمی‌شه. */
export type EscalationStep = 0 | 1 | 2 | 3; // 0: هنوز وقتشه، ۱: بعد یادآور اول، ۲: بعد یادآور دوم، ۳: بعد ددلاین

export function getEscalationStep(med: Medication, now: Date = new Date()): EscalationStep {
  if (isExemptFromDeadlineSystem(med)) return 0;
  const { reminder1, reminder2, deadline } = computeCurrentDoseWindow(med, now);
  if (now.getTime() >= deadline.getTime()) return 3;
  if (now.getTime() >= reminder2.getTime()) return 2;
  if (now.getTime() >= reminder1.getTime()) return 1;
  return 0;
}

export interface DoseWindow {
  /** T0 — timestamp واقعی دوز فعلاً سررسیدشده (نه رشته‌ی ساعت). */
  t0: Date;
  /** جایگاه T0 در آرایه‌ی med.times */
  slotIndex: number;
  intervalHours: number;
  reminder1: Date;
  reminder2: Date;
  deadline: Date;
}

/** با توجه به «الان»، دوزی که فعلاً سررسید شده (نزدیک‌ترین زمان در گذشته یا
 *  همین لحظه از med.times) و بازه‌ی ددلاینش رو برمی‌گردونه — دقیقاً همون
 *  الگوی timestamp که برای snoozeUntil در StackedCards.tsx استفاده می‌شه. */
export function computeCurrentDoseWindow(med: Medication, now: Date = new Date()): DoseWindow {
  const times = med.times && med.times.length > 0 ? med.times : ['۰۸:۰۰'];
  const rawMinutes = times.map(parseTimeToMinutes);
  const nowMinutes = now.getHours() * 60 + now.getMinutes();

  let slotIndex = -1;
  let chosenMinute = -1;
  for (let i = 0; i < rawMinutes.length; i++) {
    const m = rawMinutes[i];
    if (m === null) continue;
    if (m <= nowMinutes && m > chosenMinute) {
      chosenMinute = m;
      slotIndex = i;
    }
  }

  const t0 = new Date(now);
  t0.setSeconds(0, 0);

  if (slotIndex === -1) {
    // هنوز به اولین دوز امروز نرسیدیم — دوز سررسیدشده، آخرین دوز دیروزه.
    let lastIdx = 0;
    let lastMinute = -1;
    rawMinutes.forEach((m, i) => {
      if (m !== null && m > lastMinute) {
        lastMinute = m;
        lastIdx = i;
      }
    });
    slotIndex = lastIdx;
    chosenMinute = lastMinute === -1 ? 8 * 60 : lastMinute;
    t0.setDate(t0.getDate() - 1);
  }

  t0.setHours(Math.floor(chosenMinute / 60), chosenMinute % 60, 0, 0);

  const intervalHours = intervalHoursForSlot(med, slotIndex);
  const { reminder1Minutes, reminder2Minutes, deadlineMinutes } = computeEscalation(intervalHours);

  return {
    t0,
    slotIndex,
    intervalHours,
    reminder1: new Date(t0.getTime() + reminder1Minutes * 60 * 1000),
    reminder2: new Date(t0.getTime() + reminder2Minutes * 60 * 1000),
    deadline: new Date(t0.getTime() + deadlineMinutes * 60 * 1000)
  };
}

/** مثل computeCurrentDoseWindow، ولی به‌جای حدس‌زدنِ «کدوم جایگاه الان سررسیده»
 *  یک جایگاه زمانی مشخص (slotIndex) رو مستقلاً حساب می‌کنه — پایه‌ی رفع باگ
 *  «مصرف یک وعده بقیه‌ی وعده‌های همون روز رو هم resolve می‌کرد»: هر جایگاه حالا
 *  T0/ددلاین/یادآورهای خودش رو داره، جدا از بقیه‌ی جایگاه‌های همون دارو. */
export function computeDoseWindowForSlot(med: Medication, slotIndex: number, now: Date = new Date()): DoseWindow {
  const times = medicationTimeSlots(med);
  const idx = slotIndex >= 0 && slotIndex < times.length ? slotIndex : 0;
  const minutes = parseTimeToMinutes(times[idx]) ?? 8 * 60;

  const t0 = new Date(now);
  t0.setHours(Math.floor(minutes / 60), minutes % 60, 0, 0);

  const intervalHours = intervalHoursForSlot(med, idx);
  const { reminder1Minutes, reminder2Minutes, deadlineMinutes } = computeEscalation(intervalHours);

  return {
    t0,
    slotIndex: idx,
    intervalHours,
    reminder1: new Date(t0.getTime() + reminder1Minutes * 60 * 1000),
    reminder2: new Date(t0.getTime() + reminder2Minutes * 60 * 1000),
    deadline: new Date(t0.getTime() + deadlineMinutes * 60 * 1000)
  };
}

/** پله‌ی فعلی یادآوری یک جایگاه زمانی مشخص از یک دارو نسبت به «الان» — نسخه‌ی
 *  per-slot از getEscalationStep، برای auto-promote هر وعده به‌صورت مستقل در
 *  صف کارت‌های خانه. */
export function getEscalationStepForSlot(med: Medication, slotIndex: number, now: Date = new Date()): EscalationStep {
  if (isExemptFromDeadlineSystem(med)) return 0;
  const { reminder1, reminder2, deadline } = computeDoseWindowForSlot(med, slotIndex, now);
  if (now.getTime() >= deadline.getTime()) return 3;
  if (now.getTime() >= reminder2.getTime()) return 2;
  if (now.getTime() >= reminder1.getTime()) return 1;
  return 0;
}
