import React, { useState, useEffect } from 'react';
import { ChevronUp, ChevronDown } from 'lucide-react';
import { toPersianNumbers } from '../../utils/persian';

interface CylinderTimePickerProps {
  initialTime?: string; // e.g. "08:00" or "۰۸:۰۰"
  onChangeTime: (timeStr: string) => void;
  onSelectTime: (timeStr: string) => void;
}

export const CylinderTimePicker: React.FC<CylinderTimePickerProps> = ({
  initialTime = '09:00',
  onChangeTime,
  onSelectTime
}) => {
  const [hour, setHour] = useState<number>(9);
  const [minute, setMinute] = useState<number>(0);
  const [period, setPeriod] = useState<'AM' | 'PM'>('AM');

  // Parse initial time
  useEffect(() => {
    if (!initialTime) return;
    const cleanStr = initialTime.replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d).toString());
    const match = cleanStr.match(/(\d{1,2}):(\d{2})/);
    if (match) {
      let h = parseInt(match[1], 10);
      const m = parseInt(match[2], 10);
      let p: 'AM' | 'PM' = 'AM';
      if (h >= 12) {
        p = 'PM';
        if (h > 12) h -= 12;
      } else if (h === 0) {
        h = 12;
      }
      setHour(h);
      setMinute(m);
      setPeriod(p);
    }
  }, [initialTime]);

  const updateTime = (newH: number, newM: number, newP: 'AM' | 'PM') => {
    setHour(newH);
    setMinute(newM);
    setPeriod(newP);
    
    // convert to 24h format string
    let h24 = newH;
    if (newP === 'PM' && newH < 12) h24 += 12;
    if (newP === 'AM' && newH === 12) h24 = 0;
    
    const formatted24 = `${h24.toString().padStart(2, '0')}:${newM.toString().padStart(2, '0')}`;
    const formattedPersian = `${toPersianNumbers(newH.toString().padStart(2, '0'))}:${toPersianNumbers(newM.toString().padStart(2, '0'))} ${newP === 'AM' ? 'صبح' : 'عصر'}`;
    onChangeTime(formattedPersian);
  };

  const handleHourScroll = (delta: number) => {
    let nextH = hour + delta;
    if (nextH > 12) nextH = 1;
    if (nextH < 1) nextH = 12;
    updateTime(nextH, minute, period);
  };

  const handleMinuteScroll = (delta: number) => {
    let nextM = minute + delta;
    if (nextM > 59) nextM = 0;
    if (nextM < 0) nextM = 59;
    updateTime(nextM, nextM, period);
  };

  const togglePeriod = () => {
    const nextP = period === 'AM' ? 'PM' : 'AM';
    updateTime(hour, minute, nextP);
  };

  // Helper arrays for cylinder rendering (Image 5 visual style)
  const hoursList = Array.from({ length: 12 }, (_, i) => i + 1); // 1-12
  const minutesList = Array.from({ length: 12 }, (_, i) => i * 5); // 00, 05, 10, ..., 55

  return (
    <div className="bg-slate-50/80 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700/80 rounded-3xl p-4 shadow-inner">
      <div className="text-center text-xs font-bold text-slate-500 dark:text-slate-400 mb-2">
        انتخاب ساعت و زمان (سیلندر چرخشی 3D)
      </div>

      {/* 3D Wheel Cylinder Container matching Image 5 */}
      <div className="relative max-w-xs mx-auto h-48 overflow-hidden flex items-center justify-center select-none dir-ltr" style={{ direction: 'ltr' }}>
        
        {/* Highlight Center Selection Bar - Exactly matching Image 5 */}
        <div className="absolute inset-x-2 h-12 bg-slate-200/70 dark:bg-slate-700/80 rounded-2xl pointer-events-none z-0 shadow-sm border border-slate-300/40 dark:border-slate-600/40" />

        <div className="grid grid-cols-3 w-full h-full relative z-10 text-center font-bold">
          
          {/* Hour Column */}
          <div className="flex flex-col items-center justify-center h-full relative">
            <button
              type="button"
              onClick={() => handleHourScroll(-1)}
              className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
            >
              <ChevronUp className="w-4 h-4" />
            </button>
            
            <div className="h-28 flex flex-col justify-center items-center overflow-hidden">
              {/* Prev hour preview */}
              <span className="text-sm text-slate-400/50 dark:text-slate-500/50 scale-75 my-0.5">
                {hour === 1 ? 12 : hour - 1}
              </span>
              {/* Selected Hour */}
              <span className="text-2xl font-black text-slate-800 dark:text-white my-1 scale-110">
                {hour}
              </span>
              {/* Next hour preview */}
              <span className="text-sm text-slate-400/50 dark:text-slate-500/50 scale-75 my-0.5">
                {hour === 12 ? 1 : hour + 1}
              </span>
            </div>

            <button
              type="button"
              onClick={() => handleHourScroll(1)}
              className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
            >
              <ChevronDown className="w-4 h-4" />
            </button>
          </div>

          {/* Minute Column */}
          <div className="flex flex-col items-center justify-center h-full relative">
            <button
              type="button"
              onClick={() => handleMinuteScroll(-5)}
              className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
            >
              <ChevronUp className="w-4 h-4" />
            </button>
            
            <div className="h-28 flex flex-col justify-center items-center overflow-hidden">
              {/* Prev minute preview */}
              <span className="text-sm text-slate-400/50 dark:text-slate-500/50 scale-75 my-0.5">
                {(minute - 5 < 0 ? 55 : minute - 5).toString().padStart(2, '0')}
              </span>
              {/* Selected Minute */}
              <span className="text-2xl font-black text-slate-800 dark:text-white my-1 scale-110">
                {minute.toString().padStart(2, '0')}
              </span>
              {/* Next minute preview */}
              <span className="text-sm text-slate-400/50 dark:text-slate-500/50 scale-75 my-0.5">
                {(minute + 5 > 59 ? 0 : minute + 5).toString().padStart(2, '0')}
              </span>
            </div>

            <button
              type="button"
              onClick={() => handleMinuteScroll(5)}
              className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
            >
              <ChevronDown className="w-4 h-4" />
            </button>
          </div>

          {/* AM / PM Column */}
          <div className="flex flex-col items-center justify-center h-full relative">
            <button
              type="button"
              onClick={togglePeriod}
              className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
            >
              <ChevronUp className="w-4 h-4" />
            </button>
            
            <div className="h-28 flex flex-col justify-center items-center overflow-hidden cursor-pointer" onClick={togglePeriod}>
              <span className={`text-sm ${period === 'AM' ? 'text-slate-400/50 dark:text-slate-500/50' : 'text-slate-400/50'}`}>
                {period === 'AM' ? 'PM' : 'AM'}
              </span>
              <span className="text-xl font-black text-teal-600 dark:text-teal-400 my-1">
                {period}
              </span>
              <span className={`text-sm ${period === 'PM' ? 'text-slate-400/50 dark:text-slate-500/50' : 'text-slate-400/50'}`}>
                {period === 'PM' ? 'AM' : 'PM'}
              </span>
            </div>

            <button
              type="button"
              onClick={togglePeriod}
              className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
            >
              <ChevronDown className="w-4 h-4" />
            </button>
          </div>

        </div>
      </div>

      {/* Action Button to Confirm Selected Time */}
      <div className="mt-3 flex items-center justify-between gap-2">
        <span className="text-xs font-bold text-slate-600 dark:text-slate-300">
          زمان انتخاب شده: <span className="text-teal-600 dark:text-teal-400 dir-ltr inline-block">{toPersianNumbers(hour.toString().padStart(2, '0'))}:{toPersianNumbers(minute.toString().padStart(2, '0'))} {period === 'AM' ? 'صبح' : 'عصر'}</span>
        </span>
        <button
          type="button"
          onClick={() => {
            const timeStr = `${toPersianNumbers(hour.toString().padStart(2, '0'))}:${toPersianNumbers(minute.toString().padStart(2, '0'))}`;
            onSelectTime(timeStr);
          }}
          className="px-4 py-2 bg-gradient-to-r from-teal-500 to-emerald-500 text-white rounded-xl text-xs font-bold shadow-md hover:scale-105 active:scale-95 transition-all"
        >
          + افزودن این زمان به برنامه
        </button>
      </div>
    </div>
  );
};
