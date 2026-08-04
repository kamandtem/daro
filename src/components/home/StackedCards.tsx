import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Medication, DoseLog, DoseStatus, SkipReason } from '../../types';
import { toPersianNumbers } from '../../utils/persian';
import {
  isExemptFromDeadlineSystem,
  isCriticalSafetyMed,
  computeDoseWindowForSlot,
  getEscalationStepForSlot,
  medicationTimeSlots,
  findTodaySlotLog
} from '../../utils/doseSchedule';
import { Check, Clock, AlertTriangle, Pill, Droplet, Syringe, Pipette, Bandage, CheckCircle2, ArrowUp, ArrowDown, ClipboardList, X, Hourglass, ShieldAlert, Ban } from 'lucide-react';
import { MedicationSkipSheet } from './MedicationSkipSheet';

/** یک کارت خانه حالا به‌ازای هر «وعده»ی امروز یک دارو هست (نه یک کارت به‌ازای
 *  هر دارو) — یعنی داروی سه‌وعده‌ای (صبح/ظهر/شب) سه نمونه‌ی مستقل از این تایپ
 *  تولید می‌کنه، هرکدوم با وضعیت/ددلاین/یادآوری خودش. */
interface DoseInstance {
  med: Medication;
  slotIndex: number;
  time: string;
}

interface StackedCardsProps {
  medications: Medication[];
  logs: DoseLog[];
  onUpdateStatus: (medId: string, slotIndex: number, status: DoseStatus) => void;
  /** نام کاربر — از بخش پروفایل/تنظیمات — برای نمایش در سلام‌وعلیک بالای صفحه. */
  userName?: string;
  /** Set when the user tapped "نوبت بعدی" from a reminder notification — pulls that
   *  medication's card to the very front of the stack. */
  priorityMedId?: string | null;
  /** Called once the priority med has been applied, so it doesn't keep forcing itself
   *  to the front on every future render. */
  onConsumePriority?: () => void;
  /** True until the user has dismissed the one-time swipe-gesture tutorial. */
  showGestureTutorial?: boolean;
  /** Called when the user dismisses the swipe-gesture tutorial overlay. */
  onDismissGestureTutorial?: () => void;
  /** ثبت می‌کند که همین وعده مصرف نشده و چرا (دکمه‌ی «مصرف نکردم» + Bottom Sheet). */
  onSkipDose?: (medId: string, slotIndex: number, reason: SkipReason) => void;
  /** فقط برای دلیل «زمان مصرف مناسب نیست» — پنل ویرایش دارو را مستقیماً روی
   *  بخش «زمان مصرف» باز می‌کند. */
  onRequestEditReminderTime?: (medId: string) => void;
}

// Same icon set used in the add-medication wizard's type picker / medications list,
// so a medication's icon looks identical everywhere in the app (no emoji here).
const formIcon = (form: Medication['form']): React.ElementType => {
  switch (form) {
    case 'قرص': return Pill;
    case 'شربت': return Droplet;
    case 'آمپول': return Syringe;
    case 'قطره': return Pipette;
    case 'پماد': return Bandage;
    default: return Pill;
  }
};

// Syrup doses are stored as e.g. "۵ میلی‌لیتر(cc) - ۱ قاشق مرباخوری" — split them so the
// card can render the ml amount at normal size and the spoon-equivalent smaller beneath it,
// instead of one long string that used to wrap and push the action buttons off-screen.
const splitDoseText = (dose: string): { main: string; sub?: string } => {
  const sep = ' - ';
  const idx = dose.indexOf(sep);
  if (idx === -1) return { main: dose };
  return { main: dose.slice(0, idx), sub: dose.slice(idx + sep.length) };
};

export const StackedCards: React.FC<StackedCardsProps> = ({
  medications,
  logs,
  onUpdateStatus,
  userName,
  priorityMedId,
  onConsumePriority,
  showGestureTutorial,
  onDismissGestureTutorial,
  onSkipDose,
  onRequestEditReminderTime
}) => {
  // این تیک صرفاً برای پله‌ی یادآوری (escalation step) زنده می‌مونه — که خودش
  // کاملاً بر اساس زمان واقعی دوز حساب می‌شه، نه وضعیت «بعداً». دیگه هیچ
  // تایمر ثابتی (۵ دقیقه‌ی قبلی) برای برگردوندن خودکار کارت «بعداً»شده وجود
  // نداره؛ آن کارت تا اقدام بعدی خود کاربر همون ته صف می‌مونه.
  const [nowTick, setNowTick] = useState(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => setNowTick(Date.now()), 4000);
    return () => clearInterval(id);
  }, []);

  // امروز، هر «وعده»ی هر داروی فعال یک نمونه‌ی مستقل تولید می‌کنه — داروی
  // سه‌وعده‌ای سه DoseInstance جدا می‌شه، هرکدوم با وضعیت/ددلاین خودش.
  const todayStr = new Date().toISOString().split('T')[0];
  const allInstances: DoseInstance[] = medications.flatMap(m =>
    medicationTimeSlots(m).map((time, slotIndex) => ({ med: m, slotIndex, time }))
  );

  const instanceLog = (inst: DoseInstance) => findTodaySlotLog(inst.med.id, inst.slotIndex, logs, todayStr);

  // «بعداً» زده شده یعنی کاربر خودش، با اختیار خودش، این وعده رو به ته صف
  // فرستاده — بدون هیچ تایمری که خودکار برش گردونه. تا وقتی دوباره اقدامی
  // (مصرف شد / بعداً دوباره / ...) روی همین وعده ثبت نشه، همینجا (ته صف)
  // می‌مونه؛ سیستم ددلاین/یادآورهای سه‌گانه کاملاً مستقل از این ادامه می‌ده.
  const isSnoozedToday = (inst: DoseInstance) => instanceLog(inst)?.status === 'snoozed';

  // We filter pending dose instances for today (not yet taken) — per وعده، نه per دارو.
  const pendingInstances = allInstances.filter(inst => {
    const log = instanceLog(inst);
    return !log || log.status === 'pending' || log.status === 'snoozed';
  });

  const completedCount = allInstances.length - pendingInstances.length;
  const totalCount = allInstances.length;

  // Dose instances already taken today — rendered as the small, faded cards below
  const takenInstances = allInstances.filter(inst => instanceLog(inst)?.status === 'taken');

  // دوزهایی که همین الان سررسیدشون هست اول صف می‌آن؛ آن‌هایی که کاربر خودش
  // «بعداً» زده همیشه بعدشون، ته صف. بین دوزهای سررسیدشده، بر اساس پله‌ی
  // یادآوری (بخش ۳: escalation step) اولویت‌بندی می‌شن — دوزی که از یادآور
  // اول/دوم یا حتی ددلاینش گذشته، خودش‌به‌خود جلو می‌افته، نه فقط وقتی کاربر
  // رو نوتیفیکیشن متناظرش می‌زنه. هر ۴ ثانیه (nowTick) دوباره حساب می‌شه تا
  // زنده به‌روز بمونه.
  const dueInstances = pendingInstances
    .filter(inst => !isSnoozedToday(inst))
    .map(inst => ({ inst, step: getEscalationStepForSlot(inst.med, inst.slotIndex, new Date(nowTick)) }))
    .sort((a, b) => b.step - a.step)
    .map(x => x.inst);
  const laterInstances = pendingInstances
    .filter(inst => isSnoozedToday(inst))
    .map(inst => ({ inst, step: getEscalationStepForSlot(inst.med, inst.slotIndex, new Date(nowTick)) }))
    .sort((a, b) => b.step - a.step)
    .map(x => x.inst);
  let orderedPending: DoseInstance[] = [...dueInstances, ...laterInstances];

  // A reminder notification was tapped — bring that exact medication's next
  // pending dose (whichever وعده of it is currently in the queue) to the front.
  if (priorityMedId) {
    const idx = orderedPending.findIndex(inst => inst.med.id === priorityMedId);
    if (idx > 0) {
      const [pm] = orderedPending.splice(idx, 1);
      orderedPending.unshift(pm);
    }
  }

  useEffect(() => {
    if (priorityMedId) {
      onConsumePriority?.();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [priorityMedId]);

  const [dragOffset, setDragOffset] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [startY, setStartY] = useState(0);

  // Bottom Sheet «چرا این دارو را مصرف نکردید؟» + پیام تایید کوتاه بعد از بسته شدنش
  const [showSkipSheet, setShowSkipSheet] = useState(false);
  const [skipToast, setSkipToast] = useState<string | null>(null);

  useEffect(() => {
    if (!skipToast) return;
    const id = setTimeout(() => setSkipToast(null), 6000);
    return () => clearTimeout(id);
  }, [skipToast]);

  const activeInstance = orderedPending[0];
  const activeMed = activeInstance?.med;
  const activeDoseParts = activeMed ? splitDoseText(activeMed.dose) : { main: '', sub: undefined as string | undefined };
  // فقط برای نمایش برچسب «به تعویق افتاد» — بدون هیچ شمارش‌معکوسی؛ این کارت
  // فقط چون کارت دیگه‌ای برای جایگزینی نمونده جلوعه، نه چون تایمری تمومش کرده.
  const activeIsSnoozed = activeInstance ? isSnoozedToday(activeInstance) : false;

  // پیام «X ساعت/دقیقه تا پایان فرصت مصرف باقی مانده» برای کارت فعال — طبق
  // همون مدل ددلاین (T0 + نصف‌فاصله یا سقف MAX_ALLOWED_DELAY_HOURS)، برای
  // داروهایی که از سیستم دوز فراموش‌شده مستثنا نیستن. مخصوص همین وعده
  // (activeInstance.slotIndex)، نه کل دارو.
  const activeDeadlineInfo = React.useMemo(() => {
    if (!activeInstance || isExemptFromDeadlineSystem(activeInstance.med)) return null;
    const { deadline } = computeDoseWindowForSlot(activeInstance.med, activeInstance.slotIndex, new Date(nowTick));
    const msLeft = deadline.getTime() - nowTick;
    if (msLeft <= 0) return null;
    const minutesLeft = Math.round(msLeft / 60000);
    if (minutesLeft < 60) {
      return `${toPersianNumbers(minutesLeft)} دقیقه تا پایان فرصت مصرف باقی مانده`;
    }
    const hoursLeft = Math.round(minutesLeft / 60);
    return `${toPersianNumbers(hoursLeft)} ساعت تا پایان فرصت مصرف باقی مانده`;
  }, [activeInstance, nowTick]);

  // پیام جدا برای داروهای safetyLevel: critical — این‌ها از سیستم ددلاین/
  // یادآوری سه‌گانه مستثنان (چون فرمول نصف‌فاصله براشون معتبر نیست)، پس متن
  // بالا («X دقیقه تا پایان فرصت») رو نمی‌بینن. به‌جاش، فقط وقتی زمان
  // برنامه‌ریزی‌شده‌ی همین وعده گذشته و هنوز مصرف نشده، یک پیام محتاطانه‌ی جدا
  // (بدون ادعای ددلاین قطعی) نشون داده می‌شه.
  const activeCriticalNotice = React.useMemo(() => {
    if (!activeInstance || !isCriticalSafetyMed(activeInstance.med)) return null;
    const { t0 } = computeDoseWindowForSlot(activeInstance.med, activeInstance.slotIndex, new Date(nowTick));
    if (nowTick < t0.getTime()) return null;
    return 'این دارو حساسه — اگه هنوز مصرف نشده، طبق دستور پزشک یا برنامه‌ی شخصی‌ات بررسی‌اش کن';
  }, [activeInstance, nowTick]);

  const handleAction = (status: 'taken' | 'snoozed') => {
    if (!activeInstance) return;

    onUpdateStatus(activeInstance.med.id, activeInstance.slotIndex, status);

    setDragOffset(0);
  };

  // چهار اقدام نهایی Bottom Sheet «مصرف نکردم» — همه اول همین وعده رو با دلیل
  // مربوطه skipped می‌کنن؛ سه‌تای آخر علاوه بر آن دارو رو از چرخه یادآوری خارج
  // می‌کنن (isActive: false)، «زمان مصرف مناسب نیست» فقط پنل ویرایش رو باز می‌کنه.
  const handleConfirmTiming = () => {
    if (activeInstance) {
      onSkipDose?.(activeInstance.med.id, activeInstance.slotIndex, 'timing');
      onRequestEditReminderTime?.(activeInstance.med.id);
    }
    setShowSkipSheet(false);
  };

  const handleConfirmSideEffects = () => {
    if (activeInstance) {
      onSkipDose?.(activeInstance.med.id, activeInstance.slotIndex, 'side_effects');
    }
    setShowSkipSheet(false);
    setSkipToast('این دارو از چرخه یادآوری خارج شد.');
  };

  const handleConfirmDoctorAdvice = () => {
    if (activeInstance) {
      onSkipDose?.(activeInstance.med.id, activeInstance.slotIndex, 'doctor_advice');
    }
    setShowSkipSheet(false);
    setSkipToast('این دارو از چرخه یادآوری خارج شد.');
  };

  const handleConfirmOutOfStock = () => {
    if (activeInstance) {
      onSkipDose?.(activeInstance.med.id, activeInstance.slotIndex, 'out_of_stock');
    }
    setShowSkipSheet(false);
    setSkipToast('دارو به وضعیت «در انتظار تهیه» منتقل شد و تا زمان تهیه مجدد، یادآوری‌های آن متوقف می‌شود. پس از تهیه مجدد، از بخش «دارو» وضعیت آن را دوباره «فعال» کنید تا یادآوری‌ها از سر گرفته شوند.');
  };

  // Drag and swipe gestures — vertical only: push UP for "مصرف شد", push DOWN for "بعداً"
  const handleTouchStart = (e: React.TouchEvent | React.MouseEvent) => {
    setIsDragging(true);
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;
    setStartY(clientY);
  };

  const handleTouchMove = (e: React.TouchEvent | React.MouseEvent) => {
    if (!isDragging) return;
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;
    setDragOffset(clientY - startY);
  };

  const handleTouchEnd = () => {
    if (!isDragging) return;
    setIsDragging(false);
    if (dragOffset < -110) {
      // Swiped up -> Taken
      handleAction('taken');
    } else if (dragOffset > 110) {
      // Swiped down -> Snoozed (بعداً)
      handleAction('snoozed');
    }
    setDragOffset(0);
  };

  // Brand-new user — no medication has been registered yet at all (different from
  // "همه داروهای امروز مصرف شد" which only applies once there's at least one medication).
  if (medications.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-10 px-4 text-center animate-in fade-in duration-500">
        <div className="w-24 h-24 sm:w-28 sm:h-28 bg-gradient-to-tr from-teal-500 to-emerald-400 rounded-3xl flex items-center justify-center shadow-xl shadow-emerald-500/20 mb-6">
          <ClipboardList className="w-12 h-12 sm:w-14 sm:h-14 text-white" strokeWidth={2.25} />
        </div>
        <h2 className="font-black text-slate-800 dark:text-slate-100 mb-2 text-xl sm:text-2xl">
          هنوز دارویی ثبت نکرده‌اید
        </h2>
        <p className="text-slate-500 dark:text-slate-400 max-w-sm text-sm sm:text-base">
          داروهای خود را در برنامه ثبت کنید و مصرف روزانهٔ آن‌ها را از همین پنل مدیریت کنید.
        </p>
      </div>
    );
  }

  // If all doses for today are done
  if (pendingInstances.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-8 px-4 text-center animate-in fade-in duration-500">
        <div className="w-24 h-24 sm:w-28 sm:h-28 bg-gradient-to-tr from-teal-500 to-emerald-400 rounded-3xl flex items-center justify-center shadow-xl shadow-emerald-500/20 mb-6">
          <CheckCircle2 className="w-12 h-12 sm:w-14 sm:h-14 text-white" strokeWidth={2.5} />
        </div>
        <h2 className="font-black text-slate-800 dark:text-slate-100 mb-2 text-xl sm:text-2xl">
          همه داروهای امروز رو مصرف کردید
        </h2>
        <p className="text-slate-500 dark:text-slate-400 max-w-sm text-sm sm:text-base">
          شما امروز به {toPersianNumbers(totalCount)} از {toPersianNumbers(totalCount)} برنامه دارویی خود پایبند بودید. سلامت و شاداب باشید.
        </p>
      </div>
    );
  }

  const showTutorial = !!showGestureTutorial && !!activeMed;

  return (
    <>
      {/* One-time overlay explaining the swipe gestures — shown the first time the
          user reaches the home panel with at least one medication card visible. */}
      {showTutorial && (
        <div className="fixed inset-0 z-[70] bg-slate-900/70 backdrop-blur-sm flex flex-col items-center justify-center px-6 animate-in fade-in duration-200">
          <div className="flex flex-col items-center gap-2 mb-10 text-white">
            <ArrowUp className="w-10 h-10 text-emerald-400" strokeWidth={2.5} />
            <p className="font-black text-sm sm:text-base text-center">به بالا بکشید یعنی مصرف شد</p>
          </div>

          <div className="w-full max-w-xs h-40 rounded-[32px] border-2 border-dashed border-white/40 flex items-center justify-center text-white/50 text-xs font-bold">
            کارت دارو
          </div>

          <div className="flex flex-col items-center gap-2 mt-10 mb-8 text-white">
            <p className="font-black text-sm sm:text-base text-center">به پایین بکشید یعنی به ۵ دقیقه بعد موکول می‌شود</p>
            <ArrowDown className="w-10 h-10 text-amber-400" strokeWidth={2.5} />
          </div>

          <div className="flex flex-col items-center gap-2 mb-8 text-white">
            <Ban className="w-8 h-8 text-slate-300" strokeWidth={2.5} />
            <p className="font-black text-sm sm:text-base text-center max-w-xs">
              دکمه‌ی کوچک بالای هر کارت یعنی «مصرف نکردم» — با زدنش دلیلش را انتخاب می‌کنید
            </p>
          </div>

          <button
            type="button"
            onClick={onDismissGestureTutorial}
            className="flex items-center gap-2 px-6 py-3 bg-white text-slate-800 rounded-2xl font-black text-sm shadow-xl hover:scale-105 active:scale-95 transition-all"
          >
            <X className="w-4 h-4" />
            متوجه شدم
          </button>
        </div>
      )}

    <div className="w-full flex flex-col items-center py-2 px-2 select-none">
      {/* Today Header Status - centered */}
      <div className="w-full max-w-md flex flex-col items-center text-center mb-5 sm:mb-7 relative">
        <h2 className="font-black text-slate-800 dark:text-slate-100 text-lg sm:text-xl">
          سلام {userName?.trim() || 'کاربر داروتو'} 👋
        </h2>
        <p className="text-slate-600 dark:text-slate-300 font-bold mt-1 text-sm sm:text-base">
          امروز {toPersianNumbers(totalCount)} دارو داری
        </p>
        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 font-medium mt-0.5">
          تا الان {toPersianNumbers(completedCount)} از {toPersianNumbers(totalCount)} نوبت مصرف شده ✅
        </p>
      </div>

      {/* STACKED CARDS CONTAINER — true "deck" stack: cards sit directly behind one another,
          peeking out above (upcoming) and below (taken), like a pile viewed head-on */}
      <div className="relative w-full max-w-md h-[480px] sm:h-[520px] flex items-center justify-center my-2 sm:my-4 overflow-visible">

        {/* UPCOMING (next-turn) mini cards — stacked BEHIND the front card, peeking above it */}
        {orderedPending.slice(1, 4).map((inst, idx) => {
          const i = idx + 1; // 1, 2, 3 — distance from center (closest first)
          const scale = 1 - i * 0.055;
          const widthPct = 100 - i * 7; // slightly narrower with each layer
          const offsetPx = i * 34; // clear peek so the gap between stacked layers is obvious
          const opacity = Math.max(0.55, 1 - i * 0.16);
          const zIndex = 39 - i;
          const med = inst.med;

          return (
            <div
              key={`${med.id}-${inst.slotIndex}`}
              className="absolute left-1/2 top-1/2 transition-all duration-300 ease-out pointer-events-none"
              style={{
                width: `${widthPct}%`,
                transform: `translate(-50%, calc(-50% - ${offsetPx}px)) scale(${scale})`,
                opacity,
                zIndex
              }}
            >
              <div className="w-full h-[380px] sm:h-[410px] rounded-[40px] bg-white/70 dark:bg-slate-800/70 backdrop-blur-xl border border-white/60 dark:border-slate-700/40 shadow-lg p-5 flex flex-col items-center justify-start gap-2 text-center pt-6">
                <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-teal-400/70 to-emerald-300/70 flex items-center justify-center shadow-sm shrink-0 text-white">
                  {(() => {
                    const Icon = formIcon(med.form);
                    return <Icon className="w-5 h-5" strokeWidth={2.25} />;
                  })()}
                </div>
                <div className="min-w-0">
                  <span className="font-bold text-slate-700 dark:text-slate-200 text-xs sm:text-sm truncate block">{med.name}</span>
                  <span className="text-[10px] sm:text-[11px] font-bold text-slate-400 dark:text-slate-500">ساعت {toPersianNumbers(inst.time || '۰۸:۰۰')}</span>
                </div>
              </div>
            </div>
          );
        })}

        {/* TAKEN mini cards — stacked BEHIND the front card, peeking below it */}
        {takenInstances.slice(0, 4).map((inst, idx) => {
          const i = idx + 1; // 1, 2, 3
          const scale = 1 - i * 0.055;
          const widthPct = 100 - i * 7;
          const offsetPx = i * 34;
          const opacity = Math.max(0.55, 0.85 - i * 0.14);
          const zIndex = 39 - i;
          const med = inst.med;

          return (
            <div
              key={`${med.id}-${inst.slotIndex}`}
              className="absolute left-1/2 top-1/2 transition-all duration-300 ease-out pointer-events-none"
              style={{
                width: `${widthPct}%`,
                transform: `translate(-50%, calc(-50% + ${offsetPx}px)) scale(${scale})`,
                opacity,
                filter: 'grayscale(25%)',
                zIndex
              }}
            >
              <div className="relative w-full h-[380px] sm:h-[410px] rounded-[40px] bg-white/60 dark:bg-slate-800/60 backdrop-blur-xl border border-emerald-200/50 dark:border-emerald-800/30 shadow-lg p-5 flex flex-col items-center justify-end gap-2 text-center pb-6">
                <div className="absolute top-4 left-4 w-6 h-6 rounded-full bg-emerald-500 flex items-center justify-center shadow-sm">
                  <Check className="w-3.5 h-3.5 text-white stroke-[3]" />
                </div>
                <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-emerald-400/70 to-teal-300/70 flex items-center justify-center shadow-sm shrink-0 text-white">
                  {(() => {
                    const Icon = formIcon(med.form);
                    return <Icon className="w-5 h-5" strokeWidth={2.25} />;
                  })()}
                </div>
                <div className="min-w-0">
                  <span className="font-bold text-slate-700 dark:text-slate-200 text-xs sm:text-sm truncate block">{med.name}</span>
                  <span className="text-[10px] sm:text-[11px] font-bold text-emerald-500/80 dark:text-emerald-400/70">مصرف شد</span>
                </div>
              </div>
            </div>
          );
        })}

        {/* FRONT ACTIVE CARD (Swipeable & Interactive) - Glassmorphism redesign */}
        {activeMed && (
          <div
            className="absolute w-full px-2 z-40 cursor-grab active:cursor-grabbing transition-transform duration-150"
            style={{
              transform: `translateY(${dragOffset}px) scale(${1 - Math.min(Math.abs(dragOffset), 200) / 2000})`,
              opacity: Math.max(0.4, 1 - Math.abs(dragOffset) / 400)
            }}
            onMouseDown={handleTouchStart}
            onMouseMove={handleTouchMove}
            onMouseUp={handleTouchEnd}
            onMouseLeave={handleTouchEnd}
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
          >
            <div
              className={`relative w-full h-[380px] sm:h-[410px] rounded-[40px] backdrop-blur-2xl border p-6 sm:p-7 flex flex-col justify-between overflow-hidden transition-colors duration-200 ${
                dragOffset < -50
                  ? 'bg-gradient-to-br from-emerald-300/40 via-teal-200/35 to-emerald-100/40 dark:from-emerald-600/25 dark:via-emerald-700/20 dark:to-emerald-800/20 border-emerald-300/60 dark:border-emerald-700/40'
                  : dragOffset > 50
                  ? 'bg-gradient-to-br from-amber-200/40 via-orange-100/30 to-amber-100/40 dark:from-amber-700/25 dark:via-amber-800/20 dark:to-amber-900/20 border-amber-300/60 dark:border-amber-700/40'
                  : 'bg-gradient-to-br from-teal-200/40 via-emerald-100/35 to-cyan-100/40 dark:from-teal-800/25 dark:via-emerald-900/20 dark:to-slate-800/40 border-white/70 dark:border-white/10'
              }`}
              style={{ boxShadow: '0 30px 60px -20px rgba(13, 148, 136, 0.35)' }}
            >
              {/* Card Content */}
              <div>
                <div className="flex items-center justify-between gap-2 mb-4">
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    {/* Render actual photo if uploaded, otherwise emoji squircle */}
                    {activeMed.photoUrl ? (
                      <div className="w-14 h-14 rounded-2xl overflow-hidden border-2 border-white/80 dark:border-teal-700 shadow-md shrink-0 bg-slate-100 dark:bg-slate-800">
                        <img src={activeMed.photoUrl} alt={activeMed.name} className="w-full h-full object-cover" />
                      </div>
                    ) : (
                      <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-teal-500 to-emerald-400 flex items-center justify-center shadow-md text-white shrink-0">
                        {(() => {
                          const Icon = formIcon(activeMed.form);
                          return <Icon className="w-6 h-6" strokeWidth={2.25} />;
                        })()}
                      </div>
                    )}
                    <div className="min-w-0">
                      <span className="text-[11px] font-bold text-teal-700 dark:text-teal-300 uppercase tracking-wider block">
                        {activeIsSnoozed ? 'به تعویق افتاد' : 'نوبت فعلی'}
                      </span>
                      <h3 className="font-black text-slate-900 dark:text-white leading-tight truncate text-lg sm:text-xl">
                        {activeMed.name}
                      </h3>
                    </div>
                  </div>

                  {/* دکمه‌ی کوچک «مصرف نکردم» — عمداً کوچک اما هنوز به‌راحتی قابل لمس (۳۶×۳۶) */}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setShowSkipSheet(true);
                    }}
                    onMouseDown={(e) => e.stopPropagation()}
                    onTouchStart={(e) => e.stopPropagation()}
                    title="مصرف نکردم"
                    className="shrink-0 w-9 h-9 flex items-center justify-center rounded-full bg-white/70 dark:bg-slate-900/50 border border-slate-200/70 dark:border-slate-700/50 text-slate-500 dark:text-slate-400 hover:bg-rose-50 hover:text-rose-500 dark:hover:bg-rose-950/40 dark:hover:text-rose-400 active:scale-90 transition-all shadow-sm"
                  >
                    <Ban className="w-4 h-4" strokeWidth={2.25} />
                  </button>
                </div>

                {activeIsSnoozed && (
                  <div className="mb-2 bg-amber-50/90 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-800/80 rounded-xl px-3 py-1.5 flex items-center gap-1.5 text-amber-800 dark:text-amber-300 text-[11px] font-bold">
                    <Clock className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                    <span>این نوبت را «بعداً» گذاشته‌اید — نوبت دیگری برای نمایش در صف نمانده</span>
                  </div>
                )}

                {activeDeadlineInfo && (
                  <div className="mb-2 bg-rose-50/90 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800/70 rounded-xl px-3 py-1.5 flex items-center gap-1.5 text-rose-700 dark:text-rose-300 text-[11px] font-bold">
                    <Hourglass className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                    <span>{activeDeadlineInfo}</span>
                  </div>
                )}

                {activeCriticalNotice && (
                  <div className="mb-2 bg-purple-50/90 dark:bg-purple-950/50 border border-purple-200 dark:border-purple-800/70 rounded-xl px-3 py-1.5 flex items-center gap-1.5 text-purple-700 dark:text-purple-300 text-[11px] font-bold">
                    <ShieldAlert className="w-3.5 h-3.5 text-purple-500 shrink-0" />
                    <span>{activeCriticalNotice}</span>
                  </div>
                )}

                {/* Schedule & Dose Info - bigger, clearer rows */}
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between bg-white/70 dark:bg-slate-900/50 rounded-2xl px-4 py-3 shadow-sm border border-white/70 dark:border-slate-700/50">
                    <span className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400 font-bold text-xs">
                      <Clock className="w-4 h-4 text-blue-500" />
                      زمان مصرف
                    </span>
                    <span className="font-black text-slate-900 dark:text-white text-lg sm:text-xl">
                      ساعت {toPersianNumbers(activeInstance?.time || '۰۸:۰۰')}
                    </span>
                  </div>

                  <div className="flex items-center justify-between bg-white/70 dark:bg-slate-900/50 rounded-2xl px-4 py-3 shadow-sm border border-white/70 dark:border-slate-700/50">
                    <span className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400 font-bold text-xs">
                      <Pill className="w-4 h-4 text-emerald-500" />
                      مقدار (دوز)
                    </span>
                    <div className="flex flex-col items-end leading-tight">
                      <span className="font-black text-slate-900 dark:text-white text-lg sm:text-xl">
                        {toPersianNumbers(activeDoseParts.main)}
                      </span>
                      {activeDoseParts.sub && (
                        <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500">
                          {toPersianNumbers(activeDoseParts.sub)}
                        </span>
                      )}
                    </div>
                  </div>

                  {activeMed.instructions && (
                    <div className="bg-white/50 dark:bg-slate-900/40 rounded-2xl px-4 py-2.5 border border-white/60 dark:border-slate-700/40 text-[11px] text-slate-700 dark:text-slate-300 font-medium flex items-start gap-1.5">
                      <span className="text-amber-600 dark:text-amber-400 font-bold shrink-0">دستور:</span>
                      <span className="truncate">{activeMed.instructions}</span>
                    </div>
                  )}

                  {/* Reason for use — tiny, centered, purely informational; only shown
                      when the user actually filled it in, and never affects card height. */}
                  {activeMed.reason && (
                    <p className="text-center text-[10px] text-slate-400 dark:text-slate-500 font-medium truncate">
                      علت مصرف: {activeMed.reason}
                    </p>
                  )}
                </div>

                {/* Low Stock Warning Badge */}
                {activeMed.remainingCount <= activeMed.alertThreshold && (
                  <div className="mt-2.5 bg-amber-50/90 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-800/80 rounded-xl p-2 flex items-center gap-1.5 text-amber-800 dark:text-amber-300 text-[11px] font-bold">
                    <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                    <span>موجودی: {toPersianNumbers(activeMed.remainingCount)} عدد باقی‌مانده</span>
                  </div>
                )}
              </div>

              {/* 2 Action Buttons: بعداً (small) + مصرف شد (large primary) */}
              <div className="flex items-center gap-2.5 pt-3">
                <button
                  onClick={() => handleAction('snoozed')}
                  className="w-1/3 flex items-center justify-center gap-1 py-3.5 bg-amber-50/90 dark:bg-amber-950/60 border border-amber-200/80 dark:border-amber-800/60 text-amber-800 dark:text-amber-300 rounded-2xl hover:bg-amber-100 font-bold text-xs sm:text-sm transition-all active:scale-95 shadow-sm"
                  title="یادآوری بعداً"
                >
                  <Clock className="w-4 h-4 text-amber-500" />
                  <span>بعداً</span>
                </button>

                <button
                  onClick={() => handleAction('taken')}
                  className="w-2/3 flex items-center justify-center gap-2 py-3.5 bg-gradient-to-r from-teal-500 to-emerald-500 text-white rounded-2xl shadow-lg shadow-emerald-500/30 hover:scale-[1.02] font-black text-sm sm:text-base transition-all active:scale-95"
                  title="مصرف کردم"
                >
                  <Check className="w-5 h-5 text-white stroke-[3]" />
                  <span>مصرف شد</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* پیام تایید کوتاه بعد از بسته شدن Bottom Sheet «مصرف نکردم» — با Portal
          رندر می‌شود تا داخل استکینگ‌کانتکست <main> (که نوار ناوبری شناور
          بیرون از آن است) گیر نیفتد و همیشه واقعاً روی همه‌چیز، از جمله
          دکمه‌های نوبار پایین، دیده شود. */}
      {skipToast && createPortal(
        <div className="fixed inset-x-0 z-[85] flex justify-center px-4 mb-[calc(6.75rem+env(safe-area-inset-bottom))] bottom-0 animate-in fade-in duration-200 pointer-events-none">
          <div className="max-w-sm w-full bg-slate-900/95 dark:bg-slate-800/95 text-white rounded-2xl shadow-2xl px-4 py-3 flex items-start gap-2.5 backdrop-blur-xl border border-white/10 pointer-events-auto">
            <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
            <p className="text-xs sm:text-sm font-bold leading-relaxed flex-1">{skipToast}</p>
            <button
              type="button"
              onClick={() => setSkipToast(null)}
              className="text-white/50 hover:text-white shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>,
        document.body
      )}
    </div>

    {/* Bottom Sheet «چرا این دارو را مصرف نکردید؟» */}
    <MedicationSkipSheet
      open={showSkipSheet && !!activeMed}
      medName={activeMed?.name || ''}
      onClose={() => setShowSkipSheet(false)}
      onConfirmTiming={handleConfirmTiming}
      onConfirmSideEffects={handleConfirmSideEffects}
      onConfirmDoctorAdvice={handleConfirmDoctorAdvice}
      onConfirmOutOfStock={handleConfirmOutOfStock}
    />
    </>
  );
};
