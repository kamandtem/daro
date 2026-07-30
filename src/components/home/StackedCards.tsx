import React, { useState, useEffect } from 'react';
import { Medication, DoseLog, DoseStatus } from '../../types';
import { toPersianNumbers, speakPersian } from '../../utils/persian';
import confetti from 'canvas-confetti';
import { Check, X, Clock, RotateCcw, Sparkles, AlertTriangle, Pill, ChevronLeft, ChevronRight, Volume2 } from 'lucide-react';

interface StackedCardsProps {
  medications: Medication[];
  logs: DoseLog[];
  onUpdateStatus: (medId: string, status: DoseStatus) => void;
  onResetTodayLogs?: () => void;
  isElderlyMode: boolean;
}

export const StackedCards: React.FC<StackedCardsProps> = ({
  medications,
  logs,
  onUpdateStatus,
  onResetTodayLogs,
  isElderlyMode
}) => {
  // We filter pending medications for today
  const pendingMeds = medications.filter(m => {
    const log = logs.find(l => l.medId === m.id);
    return !log || log.status === 'pending' || log.status === 'snoozed';
  });

  const completedCount = medications.length - pendingMeds.length;
  const totalCount = medications.length;

  const [currentIndex, setCurrentIndex] = useState(0);
  const [historyStack, setHistoryStack] = useState<{ medId: string; prevStatus: DoseStatus }[]>([]);
  const [dragOffset, setDragOffset] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [startX, setStartX] = useState(0);

  useEffect(() => {
    if (pendingMeds.length === 0 && totalCount > 0) {
      // Trigger celebratory confetti!
      confetti({
        particleCount: 120,
        spread: 70,
        origin: { y: 0.6 }
      });
    }
  }, [pendingMeds.length, totalCount]);

  const activeMed = pendingMeds[currentIndex] || pendingMeds[0];

  const handleAction = (status: 'taken' | 'skipped' | 'snoozed') => {
    if (!activeMed) return;
    
    // Save to undo stack
    const currentLog = logs.find(l => l.medId === activeMed.id);
    setHistoryStack(prev => [{ medId: activeMed.id, prevStatus: currentLog?.status || 'pending' }, ...prev]);

    onUpdateStatus(activeMed.id, status);

    if (status === 'taken' && isElderlyMode) {
      speakPersian(`داروی ${activeMed.name} مصرف شد. آفرین!`);
    } else if (status === 'skipped' && isElderlyMode) {
      speakPersian(`داروی ${activeMed.name} رد شد.`);
    }

    // Keep currentIndex within bounds
    setDragOffset(0);
  };

  const handleUndo = () => {
    if (historyStack.length === 0) return;
    const lastAction = historyStack[0];
    setHistoryStack(prev => prev.slice(1));
    onUpdateStatus(lastAction.medId, lastAction.prevStatus);
    if (isElderlyMode) speakPersian('عملیات قبلی بازگردانده شد.');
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
      // Swiped left -> Skipped
      handleAction('skipped');
    }
    setDragOffset(0);
  };

  // If all medications for today are done
  if (pendingMeds.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-8 px-4 text-center animate-in fade-in duration-500">
        <div className="w-28 h-28 sm:w-36 sm:h-36 bg-gradient-to-tr from-emerald-500 to-teal-400 rounded-3xl flex items-center justify-center shadow-2xl shadow-emerald-500/30 mb-6 animate-pulse-glow">
          <span className="text-6xl sm:text-7xl">🎉</span>
        </div>
        <h2 className="text-2xl sm:text-3xl font-black text-slate-800 dark:text-slate-100 mb-2">
          عالی بود! همه داروهای امروز رو مصرف کردی
        </h2>
        <p className="text-sm sm:text-base text-slate-500 dark:text-slate-400 max-w-sm mb-6">
          شما امروز به {toPersianNumbers(totalCount)} از {toPersianNumbers(totalCount)} برنامه دارویی خود پایبند بودید. سلامت و شاداب باشید!
        </p>
        
        <div className="flex flex-col sm:flex-row items-center gap-3">
          {onResetTodayLogs && (
            <button
              onClick={onResetTodayLogs}
              className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-teal-500 to-emerald-500 text-white rounded-2xl shadow-lg shadow-teal-500/30 hover:scale-105 active:scale-95 transition-all font-bold text-sm"
            >
              <RotateCcw className="w-4 h-4" />
              <span>شروع مجدد و بازنشانی نوبت‌های امروز 🔄</span>
            </button>
          )}

          {historyStack.length > 0 && (
            <button
              onClick={handleUndo}
              className="flex items-center gap-2 px-5 py-3 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 rounded-2xl shadow-sm hover:border-emerald-500 transition-colors font-bold text-sm"
            >
              <RotateCcw className="w-4 h-4 text-emerald-500" />
              <span>بازگرداندن آخرین دارو (Undo)</span>
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="w-full flex flex-col items-center py-2 px-2 select-none">
      {/* Today Header Status */}
      <div className="w-full max-w-md flex items-center justify-between mb-4 sm:mb-6">
        <div>
          <h2 className={`font-black text-slate-800 dark:text-slate-100 ${isElderlyMode ? 'text-2xl sm:text-3xl' : 'text-lg sm:text-xl'}`}>
            سلام 👋 امروز {toPersianNumbers(pendingMeds.length)} دارو داری
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 font-medium mt-0.5">
            تا الان {toPersianNumbers(completedCount)} از {toPersianNumbers(totalCount)} نوبت مصرف شده ✅
          </p>
        </div>

        <div className="flex items-center gap-2">
          {historyStack.length > 0 && (
            <button
              onClick={handleUndo}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-xl text-xs font-bold transition-colors shadow-sm"
              title="برگرداندن کارت قبلی"
            >
              <RotateCcw className="w-3.5 h-3.5 text-emerald-600" />
              <span>برگشت (Undo)</span>
            </button>
          )}
        </div>
      </div>

      {/* STACKED CARDS CONTAINER */}
      <div className="relative w-full max-w-md h-[380px] sm:h-[420px] flex items-center justify-center my-2 sm:my-4">
        {/* Render underlying cards (2 or 3 cards below for deck effect) */}
        {pendingMeds.slice(1, 4).map((med, idx) => {
          const depth = idx + 1; // 1, 2, 3
          const scale = 1 - (depth * 0.06);
          const translateY = depth * -16; // Move up slightly so top edges Peek out like Apple Watch / Poker cards
          const opacity = 1 - (depth * 0.25);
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
              <div className="w-full h-[320px] sm:h-[350px] rounded-[40px] bg-white/40 dark:bg-slate-800/40 backdrop-blur-lg border border-white/40 dark:border-slate-700/40 shadow-xl p-6 flex flex-col justify-between">
                {/* Top peek header visible */}
                <div className="flex items-center justify-between border-b border-white/30 dark:border-slate-700/50 pb-3">
                  <div className="flex items-center gap-2">
                    <span className="text-xl">{med.form === 'قرص' ? '💊' : med.form === 'شربت' ? '💧' : med.form === 'آمپول' ? '💉' : '🧴'}</span>
                    <span className="font-bold text-slate-700 dark:text-slate-200 text-sm truncate max-w-[180px]">{med.name}</span>
                  </div>
                  <span className="text-xs font-bold bg-white/60 dark:bg-slate-700 text-slate-700 dark:text-slate-300 px-2.5 py-1 rounded-full">
                    {toPersianNumbers(med.times[0] || '۰۸:۰۰')}
                  </span>
                </div>
                <div className="flex-1 opacity-40 flex items-center justify-center">
                  <span className="text-xs font-medium text-slate-500 dark:text-slate-400">لایه زیرین (بعدی)</span>
                </div>
              </div>
            </div>
          );
        })}

        {/* FRONT ACTIVE CARD (Swipeable & Interactive) */}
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
            <div className={`w-full h-[360px] sm:h-[390px] rounded-[48px] bg-white/80 dark:bg-slate-900/85 backdrop-blur-2xl shadow-2xl shadow-teal-950/20 dark:shadow-black/60 p-6 sm:p-8 flex flex-col justify-between border-2 transition-colors ${
              dragOffset > 50
                ? 'border-emerald-500 bg-emerald-50/90 dark:bg-emerald-950/90'
                : dragOffset < -50
                ? 'border-rose-500 bg-rose-50/90 dark:bg-rose-950/90'
                : 'border-white/80 dark:border-slate-700/80'
            }`}>
              {/* Card Top Indicator */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-3">
                    {/* Render actual photo if uploaded, otherwise emoji squircle */}
                    {activeMed.photoUrl ? (
                      <div className="w-14 h-14 rounded-2xl overflow-hidden border-2 border-teal-500 shadow-md shrink-0 bg-slate-100 dark:bg-slate-800">
                        <img src={activeMed.photoUrl} alt={activeMed.name} className="w-full h-full object-cover" />
                      </div>
                    ) : (
                      <div className="w-13 h-13 rounded-2xl bg-gradient-to-tr from-teal-500 to-emerald-400 flex items-center justify-center text-2xl shadow-md text-white shrink-0">
                        {activeMed.form === 'قرص' ? '💊' : activeMed.form === 'شربت' ? '💧' : activeMed.form === 'آمپول' ? '💉' : '🧴'}
                      </div>
                    )}
                    <div>
                      <span className="text-[11px] font-bold text-teal-600 dark:text-teal-400 uppercase tracking-wider block">
                        نوبت فعلی (نوبت {toPersianNumbers(currentIndex + 1)})
                      </span>
                      <h3 className={`font-black text-slate-900 dark:text-white leading-tight ${isElderlyMode ? 'text-xl sm:text-2xl' : 'text-base sm:text-lg'}`}>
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
                      className="p-2.5 bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-300 rounded-2xl hover:scale-110 transition-transform"
                      title="خواندن صوتی نام و دستور دارو"
                    >
                      <Volume2 className="w-5 h-5 animate-pulse" />
                    </button>
                  )}
                </div>

                {/* Schedule & Dose Info */}
                <div className="bg-white/50 dark:bg-slate-800/60 rounded-2xl p-3 space-y-1.5 border border-white/60 dark:border-slate-700/50 backdrop-blur-sm">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-600 dark:text-slate-400 font-medium flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-blue-500" />
                      زمان مصرف:
                    </span>
                    <span className="font-black text-slate-800 dark:text-slate-100 bg-white dark:bg-slate-700 px-2.5 py-0.5 rounded-xl shadow-xs">
                      ساعت {toPersianNumbers(activeMed.times[0] || '۰۸:۰۰')}
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-600 dark:text-slate-400 font-medium flex items-center gap-1.5">
                      <Pill className="w-3.5 h-3.5 text-emerald-500" />
                      مقدار (دوز):
                    </span>
                    <span className="font-bold text-slate-800 dark:text-slate-100">
                      {toPersianNumbers(activeMed.dose)}
                    </span>
                  </div>

                  {activeMed.instructions && (
                    <div className="pt-1.5 border-t border-white/40 dark:border-slate-700 text-[11px] text-slate-700 dark:text-slate-300 font-medium flex items-start gap-1">
                      <span className="text-amber-600 dark:text-amber-400 font-bold">دستور:</span>
                      <span className="truncate">{activeMed.instructions}</span>
                    </div>
                  )}
                </div>

                {/* Low Stock Warning Badge */}
                {activeMed.remainingCount <= activeMed.alertThreshold && (
                  <div className="mt-2 bg-amber-50/80 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-800/80 rounded-xl p-2 flex items-center gap-1.5 text-amber-800 dark:text-amber-300 text-[11px] font-bold animate-pulse backdrop-blur-sm">
                    <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                    <span>موجودی: {toPersianNumbers(activeMed.remainingCount)} عدد باقی‌مانده</span>
                  </div>
                )}
              </div>

              {/* Swipe guidance indicator */}
              <div className="flex items-center justify-between px-1 text-[10px] text-slate-400 font-bold my-1">
                <span className="flex items-center gap-0.5 text-rose-500/80">
                  <ChevronRight className="w-3 h-3" />
                  رد کردن
                </span>
                <span className="flex items-center gap-0.5 text-teal-600 dark:text-teal-400">
                  مصرف
                  <ChevronLeft className="w-3 h-3" />
                </span>
              </div>

              {/* 3 Sleek Compact Action Buttons */}
              <div className="grid grid-cols-3 gap-2 pt-1">
                <button
                  onClick={() => handleAction('skipped')}
                  className="flex items-center justify-center gap-1 py-2 px-2 bg-rose-50/90 dark:bg-rose-950/60 border border-rose-200/80 dark:border-rose-800/60 text-rose-700 dark:text-rose-300 rounded-2xl hover:bg-rose-100 font-bold text-xs transition-all active:scale-95 shadow-xs"
                  title="رد کردم"
                >
                  <X className="w-3.5 h-3.5 text-rose-500" />
                  <span>رد کردم</span>
                </button>

                <button
                  onClick={() => handleAction('snoozed')}
                  className="flex items-center justify-center gap-1 py-2 px-2 bg-amber-50/90 dark:bg-amber-950/60 border border-amber-200/80 dark:border-amber-800/60 text-amber-800 dark:text-amber-300 rounded-2xl hover:bg-amber-100 font-bold text-xs transition-all active:scale-95 shadow-xs"
                  title="یادآوری بعداً (Snooze)"
                >
                  <Clock className="w-3.5 h-3.5 text-amber-500" />
                  <span>بعداً</span>
                </button>

                <button
                  onClick={() => handleAction('taken')}
                  className="flex items-center justify-center gap-1 py-2 px-2 bg-gradient-to-r from-teal-500 to-emerald-500 text-white rounded-2xl shadow-md shadow-teal-500/25 hover:scale-[1.02] font-black text-xs transition-all active:scale-95"
                  title="مصرف کردم"
                >
                  <Check className="w-4 h-4 text-white stroke-[3]" />
                  <span>مصرف کردم</span>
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
