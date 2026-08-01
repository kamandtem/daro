import React, { useState } from 'react';
import { Clock } from 'lucide-react';
import { toPersianNumbers, PERSIAN_WEEKDAYS } from '../../utils/persian';
import { WheelPicker, WheelPickerItem } from './WheelPicker';
import { FrequencyType } from '../../types';

interface CylinderTimePickerProps {
  frequency: FrequencyType;
  selectedTimes: string[];
  onAddTime: (timeStr: string) => void;
  onRemoveTime: (timeStr: string) => void;
  intervalHours: number;
  onChangeIntervalHours: (v: number) => void;
  intervalDays: number;
  onChangeIntervalDays: (v: number) => void;
}

// Computes the clock times an "every N hours" schedule lands on, e.g. 8 -> ["۸:۰۰","۱۶:۰۰","۲۴:۰۰"]
export const computeIntervalTimes = (intervalHours: number): string[] => {
  if (!intervalHours || intervalHours <= 0) return [];
  const times: string[] = [];
  let h = intervalHours;
  while (h <= 24 + 1e-6) {
    const hh = Math.floor(h + 1e-6);
    const mm = Math.round((h - hh) * 60);
    times.push(`${toPersianNumbers(hh)}:${toPersianNumbers(mm.toString().padStart(2, '0'))}`);
    h += intervalHours;
  }
  return times;
};

// Computes the weekday names an "every N days" schedule lands on, anchored on today.
// `upcoming` is the next 3 occurrences (for display); `allDays` is the full set of
// weekdays the pattern ever touches within about a month (for storage).
export const computeWeekdaySchedule = (intervalDays: number): { upcoming: string[]; allDays: string[] } => {
  const todayIdx = (new Date().getDay() + 1) % 7; // JS Sunday(0) -> یک‌شنبه(index 1), Saturday(6) -> شنبه(index 0)
  const upcoming: string[] = [];
  const uniqueDays = new Set<string>();
  const step = Math.max(1, intervalDays);
  const iterations = Math.ceil(35 / step);
  let idx = todayIdx;
  for (let i = 0; i < iterations; i++) {
    const day = PERSIAN_WEEKDAYS[idx];
    uniqueDays.add(day);
    if (upcoming.length < 3) upcoming.push(day);
    idx = (idx + step) % 7;
  }
  return { upcoming, allDays: Array.from(uniqueDays) };
};

const hourItems: WheelPickerItem[] = Array.from({ length: 24 }, (_, i) => ({
  value: i,
  label: toPersianNumbers(i.toString().padStart(2, '0'))
}));

const minuteItems: WheelPickerItem[] = Array.from({ length: 12 }, (_, i) => ({
  value: i * 5,
  label: toPersianNumbers((i * 5).toString().padStart(2, '0'))
}));

// 0.5h .. 12h in half-hour steps
const intervalHourItems: WheelPickerItem[] = Array.from({ length: 24 }, (_, i) => {
  const v = (i + 1) * 0.5;
  const isWhole = Number.isInteger(v);
  return {
    value: v,
    label: isWhole ? toPersianNumbers(v) : toPersianNumbers(v.toFixed(1)),
    unit: 'ساعت'
  };
});

const intervalDayItems: WheelPickerItem[] = [1, 2, 3].map(v => ({
  value: v,
  label: toPersianNumbers(v),
  unit: 'روز'
}));

const AddedTurnsRow: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div className="flex flex-wrap gap-2 justify-center items-center pt-3 mt-1 border-t border-slate-200/70 dark:border-slate-700/70">
    <span className="text-xs text-slate-500 font-bold">نوبت‌های افزوده‌شده:</span>
    {children}
  </div>
);

const TurnChip: React.FC<{ children: React.ReactNode; onRemove?: () => void }> = ({ children, onRemove }) => (
  <span className="bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 px-3.5 py-1.5 rounded-2xl text-xs font-bold flex items-center gap-1.5 border border-emerald-200/60 dark:border-emerald-800">
    <Clock className="w-3.5 h-3.5" />
    {children}
    {onRemove && (
      <button type="button" onClick={onRemove} className="text-rose-500 font-bold hover:text-rose-700 mr-1 p-0.5 rounded-full hover:bg-rose-100 dark:hover:bg-rose-950/50">×</button>
    )}
  </span>
);

// Compact 24-hour hour/minute wheel row, reused wherever a time-of-day needs to be picked.
const ClockWheelRow: React.FC<{ hour: number; minute: number; onChangeHour: (v: number) => void; onChangeMinute: (v: number) => void; compact?: boolean }> = ({
  hour,
  minute,
  onChangeHour,
  onChangeMinute,
  compact = false
}) => (
  <div className={`relative mx-auto ${compact ? 'max-w-[13rem] h-28' : 'max-w-xs h-48'} overflow-hidden flex items-center justify-center select-none dir-ltr`} style={{ direction: 'ltr' }}>
    <div className={`absolute inset-x-2 ${compact ? 'h-10 rounded-xl' : 'h-12 rounded-2xl'} bg-slate-200/70 dark:bg-slate-700/80 pointer-events-none z-0 shadow-sm border border-slate-300/40 dark:border-slate-600/40`} />
    <div className="grid grid-cols-2 w-full h-full relative z-10 text-center font-bold">
      <div className="flex flex-col items-center justify-center h-full relative">
        <WheelPicker items={hourItems} value={hour} onChange={onChangeHour} />
      </div>
      <div className="flex flex-col items-center justify-center h-full relative">
        <WheelPicker items={minuteItems} value={minute} onChange={onChangeMinute} />
      </div>
    </div>
  </div>
);

export const CylinderTimePicker: React.FC<CylinderTimePickerProps> = ({
  frequency,
  selectedTimes,
  onAddTime,
  onRemoveTime,
  intervalHours,
  onChangeIntervalHours,
  intervalDays,
  onChangeIntervalDays
}) => {
  const [hour, setHour] = useState<number>(9);
  const [minute, setMinute] = useState<number>(0);

  const addCurrentClockTime = () => {
    const timeStr = `${toPersianNumbers(hour.toString().padStart(2, '0'))}:${toPersianNumbers(minute.toString().padStart(2, '0'))}`;
    onAddTime(timeStr);
  };

  // Mode: every N hours
  if (frequency === 'هر چند ساعت') {
    const preview = computeIntervalTimes(intervalHours);
    return (
      <div className="bg-slate-50/80 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700/80 rounded-3xl p-4 shadow-inner">
        <div className="flex items-center justify-center gap-2 text-slate-500 dark:text-slate-400 text-xs font-bold mb-1">
          <span>هر</span>
        </div>
        <div className="flex items-center justify-center">
          <WheelPicker items={intervalHourItems} value={intervalHours} onChange={onChangeIntervalHours} loop />
        </div>
        <AddedTurnsRow>
          {preview.map((t, i) => (
            <TurnChip key={`${t}-${i}`}>{toPersianNumbers(t)}</TurnChip>
          ))}
        </AddedTurnsRow>
      </div>
    );
  }

  // Mode: specific weekdays, repeating every N days
  if (frequency === 'روزهای هفته') {
    const { upcoming } = computeWeekdaySchedule(intervalDays);
    const timesLabel = selectedTimes.map(toPersianNumbers).join('، ');
    const dayPreview = upcoming.map(d => (timesLabel ? `${d} ساعت ${timesLabel}` : d));

    return (
      <div className="bg-slate-50/80 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700/80 rounded-3xl p-4 shadow-inner">
        <div className="flex items-center justify-center gap-2 text-slate-500 dark:text-slate-400 text-xs font-bold mb-1">
          <span>هر</span>
        </div>
        <div className="flex items-center justify-center">
          <WheelPicker items={intervalDayItems} value={intervalDays} onChange={onChangeIntervalDays} loop={false} />
        </div>

        <div className="mt-3 pt-3 border-t border-slate-200/70 dark:border-slate-700/70 space-y-2">
          <p className="text-center text-xs font-bold text-slate-500 dark:text-slate-400">ساعت دقیق مصرف در آن روزها</p>
          <ClockWheelRow hour={hour} minute={minute} onChangeHour={setHour} onChangeMinute={setMinute} compact />
          <div className="flex items-center justify-center">
            <button
              type="button"
              onClick={addCurrentClockTime}
              className="px-5 py-2 bg-gradient-to-r from-teal-500 to-emerald-500 text-white rounded-xl text-xs font-bold shadow-md hover:scale-105 active:scale-95 transition-all"
            >
              + افزودن این زمان به برنامه
            </button>
          </div>
        </div>

        {selectedTimes.length > 0 && (
          <div className="flex flex-wrap gap-2 justify-center items-center pt-3 mt-1 border-t border-slate-200/70 dark:border-slate-700/70">
            <span className="text-xs text-slate-500 font-bold">ساعت‌های مصرف:</span>
            {selectedTimes.map(t => (
              <TurnChip key={t} onRemove={() => onRemoveTime(t)}>{toPersianNumbers(t)}</TurnChip>
            ))}
          </div>
        )}

        <AddedTurnsRow>
          {dayPreview.map((d, i) => (
            <TurnChip key={`${d}-${i}`}>{d}</TurnChip>
          ))}
        </AddedTurnsRow>
      </div>
    );
  }

  // Mode: every day, 24-hour clock
  return (
    <div className="bg-slate-50/80 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700/80 rounded-3xl p-4 shadow-inner">
      <ClockWheelRow hour={hour} minute={minute} onChangeHour={setHour} onChangeMinute={setMinute} />

      <div className="mt-3 flex items-center justify-center">
        <button
          type="button"
          onClick={addCurrentClockTime}
          className="px-5 py-2 bg-gradient-to-r from-teal-500 to-emerald-500 text-white rounded-xl text-xs font-bold shadow-md hover:scale-105 active:scale-95 transition-all"
        >
          + افزودن این زمان به برنامه
        </button>
      </div>

      <AddedTurnsRow>
        {selectedTimes.map(t => (
          <TurnChip key={t} onRemove={() => onRemoveTime(t)}>هر روز ساعت {toPersianNumbers(t)}</TurnChip>
        ))}
      </AddedTurnsRow>
    </div>
  );
};
