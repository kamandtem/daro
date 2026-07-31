import React, { useRef, useState, useEffect } from 'react';
import { ChevronUp, ChevronDown } from 'lucide-react';

export interface WheelPickerItem {
  value: number;
  label: string;
  sublabel?: string;
}

interface WheelPickerProps {
  items: WheelPickerItem[];
  value: number;
  onChange: (value: number) => void;
  loop?: boolean;
  disabled?: boolean;
  accentClassName?: string;
}

const ITEM_HEIGHT = 44;

export const WheelPicker: React.FC<WheelPickerProps> = ({
  items,
  value,
  onChange,
  loop = true,
  disabled = false,
  accentClassName = 'text-teal-600 dark:text-teal-400'
}) => {
  const findIndex = (v: number) => {
    const i = items.findIndex(it => it.value === v);
    return i === -1 ? 0 : i;
  };

  const [index, setIndex] = useState<number>(() => findIndex(value));
  const indexRef = useRef(index);
  const dragState = useRef({ dragging: false, lastY: 0, accum: 0 });

  useEffect(() => {
    const i = findIndex(value);
    if (i !== indexRef.current) {
      indexRef.current = i;
      setIndex(i);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value, items]);

  const applyDelta = (dir: number) => {
    if (disabled) return;
    const len = items.length;
    let next = indexRef.current + dir;
    next = loop ? ((next % len) + len) % len : Math.min(Math.max(next, 0), len - 1);
    if (next === indexRef.current) return;
    indexRef.current = next;
    setIndex(next);
    onChange(items[next].value);
  };

  const onPointerDown = (e: React.PointerEvent) => {
    if (disabled) return;
    (e.target as Element).setPointerCapture?.(e.pointerId);
    dragState.current = { dragging: true, lastY: e.clientY, accum: 0 };
  };

  const onPointerMove = (e: React.PointerEvent) => {
    if (disabled || !dragState.current.dragging) return;
    const dy = e.clientY - dragState.current.lastY;
    dragState.current.lastY = e.clientY;
    dragState.current.accum += dy;

    while (Math.abs(dragState.current.accum) >= ITEM_HEIGHT) {
      if (dragState.current.accum > 0) {
        applyDelta(-1);
        dragState.current.accum -= ITEM_HEIGHT;
      } else {
        applyDelta(1);
        dragState.current.accum += ITEM_HEIGHT;
      }
    }
  };

  const endDrag = () => {
    dragState.current.dragging = false;
  };

  const len = items.length;
  const prevItem = loop ? items[((index - 1) % len + len) % len] : items[index - 1];
  const nextItem = loop ? items[(index + 1) % len] : items[index + 1];
  const current = items[index];

  return (
    <div className={`flex flex-col items-center select-none ${disabled ? 'opacity-40 pointer-events-none' : ''}`}>
      <button
        type="button"
        onClick={() => applyDelta(-1)}
        className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
        tabIndex={disabled ? -1 : 0}
      >
        <ChevronUp className="w-4 h-4" />
      </button>

      <div
        className="h-[132px] w-full flex flex-col justify-center items-center overflow-hidden touch-none cursor-grab active:cursor-grabbing"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onPointerLeave={endDrag}
      >
        <span className="text-sm text-slate-400/50 dark:text-slate-500/50 scale-75 my-0.5 h-5">
          {prevItem ? prevItem.label : ''}
        </span>
        <span className={`text-2xl font-black my-1 scale-110 text-slate-800 dark:text-white flex flex-col items-center`}>
          {current.label}
          {current.sublabel && (
            <span className={`text-[11px] font-bold mt-0.5 ${accentClassName}`}>{current.sublabel}</span>
          )}
        </span>
        <span className="text-sm text-slate-400/50 dark:text-slate-500/50 scale-75 my-0.5 h-5">
          {nextItem ? nextItem.label : ''}
        </span>
      </div>

      <button
        type="button"
        onClick={() => applyDelta(1)}
        className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
        tabIndex={disabled ? -1 : 0}
      >
        <ChevronDown className="w-4 h-4" />
      </button>
    </div>
  );
};
