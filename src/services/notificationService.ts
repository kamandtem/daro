import type { Medication } from '../types';
import { toEnglishNumbers } from '../utils/persian';
import type { LocalNotificationSchema } from '@capacitor/local-notifications';

const CHANNEL_ID = 'medication_reminders';

/**
 * Deterministic 32-bit-safe integer id from a string, so the same
 * medication + time always maps to the same notification id (needed
 * so re-scheduling can cleanly replace previous entries).
 */
function hashToInt(str: string): number {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = (hash * 31 + str.charCodeAt(i)) | 0;
  }
  return Math.abs(hash) % 2147483647 || 1;
}

const WEEKDAY_MAP: Record<string, number> = {
  // Capacitor's `weekday` trigger uses 1=Sunday ... 7=Saturday
  'یکشنبه': 1, 'یک‌شنبه': 1,
  'دوشنبه': 2,
  'سه شنبه': 3, 'سه‌شنبه': 3,
  'چهارشنبه': 4,
  'پنج شنبه': 5, 'پنج‌شنبه': 5,
  'جمعه': 6,
  'شنبه': 7
};

function parseTime(time: string): { hour: number; minute: number } {
  const eng = toEnglishNumbers(time || '۰۸:۰۰');
  const [h, m] = eng.split(':').map(n => parseInt(n, 10));
  return {
    hour: Number.isFinite(h) ? h : 8,
    minute: Number.isFinite(m) ? m : 0
  };
}

/** Requests (or checks) local notification permission from the OS. */
export async function ensureNotificationPermission(): Promise<boolean> {
  try {
    const { LocalNotifications } = await import('@capacitor/local-notifications');
    const current = await LocalNotifications.checkPermissions();
    if (current.display === 'granted') return true;
    const result = await LocalNotifications.requestPermissions();
    return result.display === 'granted';
  } catch (e) {
    // Not running on a native platform (e.g. plain browser) - safe to ignore.
    console.warn('Notification permission unavailable:', e);
    return false;
  }
}

/** Creates (or updates) a high-priority Android channel with sound + vibration. */
async function ensureNotificationChannel(): Promise<void> {
  try {
    const { LocalNotifications } = await import('@capacitor/local-notifications');
    await LocalNotifications.createChannel({
      id: CHANNEL_ID,
      name: 'یادآوری مصرف دارو',
      description: 'اعلان زمان مصرف داروها همراه صدا و ویبره',
      importance: 5, // IMPORTANCE_MAX -> heads-up banner over other apps
      visibility: 1, // VISIBILITY_PUBLIC -> shows on lock screen
      sound: 'default',
      vibration: true,
      lights: true
    });
  } catch (e) {
    console.warn('Unable to create notification channel:', e);
  }
}

/** Cancels every reminder this app has previously scheduled. */
export async function cancelAllMedicationNotifications(): Promise<void> {
  try {
    const { LocalNotifications } = await import('@capacitor/local-notifications');
    const pending = await LocalNotifications.getPending();
    if (pending.notifications.length > 0) {
      await LocalNotifications.cancel({
        notifications: pending.notifications.map(n => ({ id: n.id }))
      });
    }
  } catch (e) {
    console.warn('Unable to cancel pending notifications:', e);
  }
}

/**
 * Rebuilds every reminder notification from the current medication list.
 * Safe to call any time the medication list changes - it clears old
 * reminders first so nothing is duplicated or left stale.
 */
export async function scheduleMedicationNotifications(medications: Medication[]): Promise<void> {
  let LocalNotifications: typeof import('@capacitor/local-notifications')['LocalNotifications'];
  try {
    LocalNotifications = (await import('@capacitor/local-notifications')).LocalNotifications;
  } catch (e) {
    console.warn('Local notifications plugin unavailable:', e);
    return;
  }

  await cancelAllMedicationNotifications();

  const granted = await ensureNotificationPermission();
  if (!granted) return;

  await ensureNotificationChannel();

  const toSchedule: LocalNotificationSchema[] = [];

  for (const med of medications) {
    if (!med.isActive) continue;
    const times = med.times && med.times.length > 0 ? med.times : ['۰۸:۰۰'];
    const title = `⏰ وقت مصرف ${med.name}`;
    const body = `${med.dose} - ${med.form}${med.instructions ? ' - ' + med.instructions : ''}`;

    if (med.frequency === 'روزهای هفته' && med.selectedDays && med.selectedDays.length > 0) {
      for (const day of med.selectedDays) {
        const weekday = WEEKDAY_MAP[day.replace(/\s|‌/g, '')] ?? WEEKDAY_MAP[day];
        if (!weekday) continue;
        for (const time of times) {
          const { hour, minute } = parseTime(time);
          toSchedule.push({
            id: hashToInt(`${med.id}_week_${day}_${time}`),
            title,
            body,
            channelId: CHANNEL_ID,
            schedule: { on: { weekday, hour, minute }, allowWhileIdle: true },
            sound: 'default',
            extra: { medId: med.id, time }
          });
        }
      }
    } else if (med.frequency === 'هر چند ساعت' && med.customIntervalHours && med.customIntervalHours > 0) {
      // Capacitor doesn't support an arbitrary "every N hours" repeat trigger,
      // so we generate a rolling window of one-off alarms covering the next week.
      const now = new Date();
      const { hour, minute } = parseTime(times[0]);
      let next = new Date(now);
      next.setHours(hour, minute, 0, 0);
      while (next <= now) {
        next = new Date(next.getTime() + med.customIntervalHours * 60 * 60 * 1000);
      }
      const windowEnd = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
      let count = 0;
      while (next <= windowEnd && count < 56) {
        toSchedule.push({
          id: hashToInt(`${med.id}_interval_${next.toISOString()}`),
          title,
          body,
          channelId: CHANNEL_ID,
          schedule: { at: new Date(next), allowWhileIdle: true },
          sound: 'default',
          extra: { medId: med.id }
        });
        next = new Date(next.getTime() + med.customIntervalHours * 60 * 60 * 1000);
        count++;
      }
    } else {
      // هر روز (every day) - the default and most common case
      for (const time of times) {
        const { hour, minute } = parseTime(time);
        toSchedule.push({
          id: hashToInt(`${med.id}_daily_${time}`),
          title,
          body,
          channelId: CHANNEL_ID,
          schedule: { on: { hour, minute }, allowWhileIdle: true },
          sound: 'default',
          extra: { medId: med.id, time }
        });
      }
    }
  }

  // Schedule in batches, just in case a user has a very long medication list.
  const chunkSize = 50;
  for (let i = 0; i < toSchedule.length; i += chunkSize) {
    const chunk = toSchedule.slice(i, i + chunkSize);
    try {
      await LocalNotifications.schedule({ notifications: chunk });
    } catch (e) {
      console.warn('Failed to schedule a batch of reminders:', e);
    }
  }
}
