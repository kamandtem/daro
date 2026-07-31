import React, { useState, useEffect } from 'react';
import { Medication, DoseLog, DoseStatus } from '../../types';
import { toPersianNumbers, speakPersian } from '../../utils/persian';
import { Check, Clock, AlertTriangle, Pill, Volume2, CheckCircle2 } from 'lucide-react';

interface StackedCardsProps {
  medications: Medication[];
  logs: DoseLog[];
  onUpdateStatus: (medId: string, status: DoseStatus) => void;
  isElderlyMode: boolean;
  /** Medication id to bring to the front, e.g. when the user tapped a reminder notification. */
  focusMedId?: string | null;
  /** Called once the focus above has been applied, so the caller can clear it. */
  onConsumeFocus?: () => void;
}

const formEmoji = (form: Medication['form']) =>
  form === 'قرص' ? '💊' : form === 'شربت' ? '💧' : form === 'آمپول' ? '💉' : '🧴';

export const StackedCards: React.FC<StackedCardsProps> = ({
  medications,
  logs,
  onUpdateStatus,
  isElderlyMode,
  focusMedId,
  onConsumeFocus
}) => {
  // We filter pending medications for today
  const rawPendingMeds = medications.filter(m => {
    const log = logs.find(l => l.medId === m.id);
    return !log || log.status === 'pending' || log.status === 'snoozed';
  });

  // If a reminder notification was tapped, bring that medication's card to the front.
  const pendingMeds = focusMedId
    ? [...rawPendingMeds].sort((a, b) => {
        if (a.id === focusMedId) return -1;
        if (b.id === focusMedId) return 1;
        return 0;
      })
    : rawPendingMeds;

  const completedCount = medications.length - pendingMeds.length;
  const totalCount = medications.length;

  const [currentIndex, setCurrentIndex] = useState(0);
  const [dragOffset, setDragOffset] = useState(0);

  useEffect(() => {
    if (focusMedId) {
      setCurrentIndex(0);
      onConsumeFocus?.();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focusMedId]);
  const [isDragging, setIsDragging] = useState(false);
  const [startX, setStartX] = useState(0);

  const activeMed = pendingMeds[currentIndex] || pendingMeds[0];

  const handleAction = (status: 'taken' | 'snoozed') => {
    if (!activeMed) return;

    onUpdateStatus(activeMed.id, status);

    if (status === 'taken' && isElderlyMode) {
      speakPersian(`داروی ${activeMed.name} مصرف شد.`);
    }

    setDragOffset(0);
  };

  // Drag and swipe gestures for native Card Stack feel
  const handleTouchStart = (e: React.TouchEvent | React.MouseEvent) => {
    setIsDragging(true);
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    setStartX(clientX);
  };

  const handleTouchMove = (e: React.TouchEvent | React.MouseEvent) => {
    if (!isDragging) return;
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    setDragOffset(clientX - startX);
  };

  const handleTouchEnd = () => {
    if (!isDragging) return;
    setIsDragging(false);
    if (dragOffset > 110) {
      // Swiped right -> Taken
      handleAction('taken');
    } else if (dragOffset < -110) {
      // Swiped left -> Snoozed (بعداً)
      handleAction('snoozed');
    }
    setDragOffset(0);
  };

  // If all medications for today are done
  if (pendingMeds.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-8 px-4 text-center animate-in fade-in duration-500">
        <div className="w-24 h-24 sm:w-28 sm:h-28 bg-gradient-to-tr from-teal-500 to-emerald-400 rounded-3xl flex items-center justify-center shadow-xl shadow-emerald-500/20 mb-6">
          <CheckCircle2 className="w-12 h-12 sm:w-14 sm:h-14 text-white" strokeWidth={2.5} />
        </div>
        <h2 className={`font-black text-slate-800 dark:text-slate-100 mb-2 ${isElderlyMode ? 'text-2xl sm:text-3xl' : 'text-xl sm:text-2xl'}`}>
          همه داروهای امروز رو مصرف کردید
        </h2>
        <p className={`text-slate-500 dark:text-slate-400 max-w-sm ${isElderlyMode ? 'text-base' : 'text-sm sm:text-base'}`}>
          شما امروز به {toPersianNumbers(totalCount)} از {toPersianNumbers(totalCount)} برنامه دارویی خود پایبند بودید. سلامت و شاداب باشید.
        </p>
      </div>
    );
  }

  return (
    <div className="w-full flex flex-col items-center py-2 px-2 select-none">
      {/* Today Header Status - centered */}
      <div className="w-full max-w-md flex flex-col items-center text-center mb-5 sm:mb-7 relative">
        <h2 className={`font-black text-slate-800 dark:text-slate-100 ${isElderlyMode ? 'text-2xl sm:text-3xl' : 'text-lg sm:text-xl'}`}>
          سلام داروتو 👋
        </h2>
        <p className={`text-slate-600 dark:text-slate-300 font-bold mt-1 ${isElderlyMode ? 'text-lg' : 'text-sm sm:text-base'}`}>
          امروز {toPersianNumbers(totalCount)} دارو داری
        </p>
        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 font-medium mt-0.5">
          تا الان {toPersianNumbers(completedCount)} از {toPersianNumbers(totalCount)} نوبت مصرف شده ✅
        </p>
      </div>

      {/* STACKED CARDS CONTAINER */}
      <div className="relative w-full max-w-md h-[400px] sm:h-[440px] flex items-center justify-center my-2 sm:my-4">
        {/* Render underlying cards (glass peek stack, no dead placeholder text) */}
        {pendingMeds.slice(1, 4).map((med, idx) => {
          const depth = idx + 1; // 1, 2, 3
          const scale = 1 - (depth * 0.05);
          const translateY = depth * -14;
          const opacity = 1 - (depth * 0.28);
          const zIndex = 10 - depth;

          return (
            <div
              key={med.id}
              className="absolute w-full px-2 transition-all duration-300 ease-out pointer-events-none"
              style={{
                transform: `translateY(${translateY}px) scale(${scale})`,
                opacity: opacity,
                zIndex: zIndex
              }}
            >
              <div className="w-full h-[340px] sm:h-[370px] rounded-[40px] bg-white/50 dark:bg-slate-800/50 backdrop-blur-xl border border-white/50 dark:border-slate-700/40 shadow-xl p-5 flex items-center gap-3">
                <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-teal-400/70 to-emerald-300/70 flex items-center justify-center text-xl shadow-sm shrink-0">
                  {formEmoji(med.form)}
                </div>
                <div className="min-w-0">
                  <span className="font-bold text-slate-700 dark:text-slate-200 text-sm truncate block">{med.name}</span>
                  <span className="text-[11px] font-bold text-slate-400 dark:text-slate-500">ساعت {toPersianNumbers(med.times[0] || '۰۸:۰۰')}</span>
                </div>
              </div>
            </div>
          );
        })}

        {/* FRONT ACTIVE CARD (Swipeable & Interactive) - Glassmorphism redesign */}
        {activeMed && (
          <div
            className="absolute w-full px-2 z-20 cursor-grab active:cursor-grabbing transition-transform duration-150"
            style={{
              transform: `translateX(${dragOffset}px) rotate(${dragOffset * 0.05}deg)`,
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
                dragOffset > 50
                  ? 'bg-gradient-to-br from-emerald-300/40 via-teal-200/35 to-emerald-100/40 dark:from-emerald-600/25 dark:via-emerald-700/20 dark:to-emerald-800/20 border-emerald-300/60 dark:border-emerald-700/40'
                  : dragOffset < -50
                  ? 'bg-gradient-to-br from-amber-200/40 via-orange-100/30 to-amber-100/40 dark:from-amber-700/25 dark:via-amber-800/20 dark:to-amber-900/20 border-amber-300/60 dark:border-amber-700/40'
                  : 'bg-gradient-to-br from-teal-200/40 via-emerald-100/35 to-cyan-100/40 dark:from-teal-800/25 dark:via-emerald-900/20 dark:to-slate-800/40 border-white/70 dark:border-white/10'
              }`}
              style={{ boxShadow: '0 30px 60px -20px rgba(13, 148, 136, 0.35)' }}
            >
              {/* Card Content */}
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3 min-w-0">
                    {/* Render actual photo if uploaded, otherwise emoji squircle */}
                    {activeMed.photoUrl ? (
                      <div className="w-14 h-14 rounded-2xl overflow-hidden border-2 border-white/80 dark:border-teal-700 shadow-md shrink-0 bg-slate-100 dark:bg-slate-800">
                        <img src={activeMed.photoUrl} alt={activeMed.name} className="w-full h-full object-cover" />
                      </div>
                    ) : (
                      <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-teal-500 to-emerald-400 flex items-center justify-center text-2xl shadow-md text-white shrink-0">
                        {formEmoji(activeMed.form)}
                      </div>
                    )}
                    <div className="min-w-0">
                      <span className="text-[11px] font-bold text-teal-700 dark:text-teal-300 uppercase tracking-wider block">
                        نوبت فعلی (نوبت {toPersianNumbers(currentIndex + 1)})
                      </span>
                      <h3 className={`font-black text-slate-900 dark:text-white leading-tight truncate ${isElderlyMode ? 'text-2xl' : 'text-lg sm:text-xl'}`}>
                        {activeMed.name}
                      </h3>
                    </div>
                  </div>

                  {isElderlyMode && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        speakPersian(`داروی ${activeMed.name}. مقدار مصرف: ${activeMed.dose}. زمان مصرف: ساعت ${activeMed.times[0]}. دستور مصرف: ${activeMed.instructions || 'بدون دستور خاص'}`);
                      }}
                      className="p-2.5 bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-300 rounded-2xl hover:scale-110 transition-transform shrink-0"
                      title="خواندن صوتی نام و دستور دارو"
                    >
                      <Volume2 className="w-5 h-5 animate-pulse" />
                    </button>
                  )}
                </div>

                {/* Schedule & Dose Info - bigger, clearer rows */}
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between bg-white/70 dark:bg-slate-900/50 rounded-2xl px-4 py-3 shadow-sm border border-white/70 dark:border-slate-700/50">
                    <span className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400 font-bold text-xs">
                      <Clock className="w-4 h-4 text-blue-500" />
                      زمان مصرف
                    </span>
                    <span className={`font-black text-slate-900 dark:text-white ${isElderlyMode ? 'text-2xl' : 'text-lg sm:text-xl'}`}>
                      ساعت {toPersianNumbers(activeMed.times[0] || '۰۸:۰۰')}
                    </span>
                  </div>

                  <div className="flex items-center justify-between bg-white/70 dark:bg-slate-900/50 rounded-2xl px-4 py-3 shadow-sm border border-white/70 dark:border-slate-700/50">
                    <span className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400 font-bold text-xs">
                      <Pill className="w-4 h-4 text-emerald-500" />
                      مقدار (دوز)
                    </span>
                    <span className={`font-black text-slate-900 dark:text-white ${isElderlyMode ? 'text-2xl' : 'text-lg sm:text-xl'}`}>
                      {toPersianNumbers(activeMed.dose)}
                    </span>
                  </div>

                  {activeMed.instructions && (
                    <div className="bg-white/50 dark:bg-slate-900/40 rounded-2xl px-4 py-2.5 border border-white/60 dark:border-slate-700/40 text-[11px] text-slate-700 dark:text-slate-300 font-medium flex items-start gap-1.5">
                      <span className="text-amber-600 dark:text-amber-400 font-bold shrink-0">دستور:</span>
                      <span className="truncate">{activeMed.instructions}</span>
                    </div>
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

      {/* Quick switcher below card stack if there are multiple pending cards */}
      {pendingMeds.length > 1 && (
        <div className="flex items-center gap-1.5 mt-2 text-xs text-slate-400 font-medium">
          <span>کارت‌های بعدی:</span>
          <div className="flex gap-1">
            {pendingMeds.map((_, i) => (
              <span
                key={i}
                className={`w-2 h-2 rounded-full transition-all ${
                  i === currentIndex ? 'w-5 bg-emerald-500' : 'bg-slate-300 dark:bg-slate-700'
                }`}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
