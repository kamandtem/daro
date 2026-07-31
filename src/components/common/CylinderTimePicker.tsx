import React, { useState, useEffect } from 'react';
import { toPersianNumbers } from '../../utils/persian';
import { WheelPicker, WheelPickerItem } from './WheelPicker';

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

  // Parse initial time (24-hour format)
  useEffect(() => {
    if (!initialTime) return;
    const cleanStr = initialTime.replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d).toString());
    const match = cleanStr.match(/(\d{1,2}):(\d{2})/);
    if (match) {
      const h = Math.min(23, Math.max(0, parseInt(match[1], 10)));
      const m = Math.min(55, Math.max(0, Math.round(parseInt(match[2], 10) / 5) * 5));
      setHour(h);
      setMinute(m);
    }
  }, [initialTime]);

  const updateTime = (newH: number, newM: number) => {
    setHour(newH);
    setMinute(newM);

    const formattedPersian = `${toPersianNumbers(newH.toString().padStart(2, '0'))}:${toPersianNumbers(newM.toString().padStart(2, '0'))}`;
    onChangeTime(formattedPersian);
  };

  const hourItems: WheelPickerItem[] = Array.from({ length: 24 }, (_, i) => ({
    value: i,
    label: toPersianNumbers(i.toString().padStart(2, '0'))
  }));

  const minuteItems: WheelPickerItem[] = Array.from({ length: 12 }, (_, i) => ({
    value: i * 5,
    label: toPersianNumbers((i * 5).toString().padStart(2, '0'))
  }));

  return (
    <div className="bg-slate-50/80 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700/80 rounded-3xl p-4 shadow-inner">
      {/* 3D Wheel Cylinder Container */}
      <div className="relative max-w-xs mx-auto h-48 overflow-hidden flex items-center justify-center select-none dir-ltr" style={{ direction: 'ltr' }}>

        {/* Highlight Center Selection Bar */}
        <div className="absolute inset-x-2 h-12 bg-slate-200/70 dark:bg-slate-700/80 rounded-2xl pointer-events-none z-0 shadow-sm border border-slate-300/40 dark:border-slate-600/40" />

        <div className="grid grid-cols-2 w-full h-full relative z-10 text-center font-bold">

          {/* Hour Column (24h) */}
          <div className="flex flex-col items-center justify-center h-full relative">
            <WheelPicker
              items={hourItems}
              value={hour}
              onChange={(v) => updateTime(v, minute)}
            />
          </div>

          {/* Minute Column */}
          <div className="flex flex-col items-center justify-center h-full relative">
            <WheelPicker
              items={minuteItems}
              value={minute}
              onChange={(v) => updateTime(hour, v)}
            />
          </div>

        </div>
      </div>

      {/* Action Button to Confirm Selected Time */}
      <div className="mt-3 flex items-center justify-between gap-2">
        <span className="text-xs font-bold text-slate-600 dark:text-slate-300">
          زمان انتخاب شده: <span className="text-teal-600 dark:text-teal-400 dir-ltr inline-block">{toPersianNumbers(hour.toString().padStart(2, '0'))}:{toPersianNumbers(minute.toString().padStart(2, '0'))}</span>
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
