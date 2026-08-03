import { Medication } from '../types';
import { toEnglishNumbers } from '../utils/persian';

// Up to this many dose-time slots per medication get a scheduled notification.
// Deterministic per-medication slot IDs let us always cancel a medication's old
// notifications before rescheduling, without having to separately persist which
// native notification IDs were used last time.
const MAX_SLOTS_PER_MED = 8;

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

function parseHourMinute(time: string): { hour: number; minute: number } | null {
  const en = toEnglishNumbers(time);
  const [h, m] = en.split(':').map(n => parseInt(n, 10));
  if (Number.isNaN(h)) return null;
  return { hour: h, minute: Number.isNaN(m) ? 0 : m };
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
      await plugin.requestPermissions();
    } catch (e) {
      console.warn('Local notification permission request failed:', e);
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
 * Cancels every previously scheduled dose-time notification and reschedules one
 * daily-repeating notification per active medication per dose time. Safe to call
 * any time the medication list changes — it always fully re-syncs from scratch.
 */
export async function syncMedicationNotifications(medications: Medication[]): Promise<void> {
  const plugin = await getPlugin();
  if (!plugin) {
    // No native notifications outside the packaged app — the in-app "بعداً" (snooze)
    // reminder still uses the Web Notification API separately as a best-effort fallback.
    return;
  }

  try {
    // Cancel every slot for every medication we know about (active or not) so
    // removed/deactivated/edited medications don't leave stale reminders behind.
    const allSlotIds = medications.flatMap(m => slotIdsForMed(m.id));
    if (allSlotIds.length > 0) {
      await plugin.cancel({ notifications: allSlotIds.map(id => ({ id })) });
    }

    const toSchedule: any[] = [];
    medications
      .filter(m => m.isActive)
      .forEach(med => {
        const slotIds = slotIdsForMed(med.id);
        med.times.slice(0, MAX_SLOTS_PER_MED).forEach((t, i) => {
          const parsed = parseHourMinute(t);
          if (!parsed) return;
          toSchedule.push({
            id: slotIds[i],
            title: '💊 یادآور داروتو',
            body: `وقت مصرف ${med.name} فرا رسیده — ${med.dose}`,
            schedule: { on: { hour: parsed.hour, minute: parsed.minute }, allowWhileIdle: true },
            extra: { medId: med.id }
          });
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
