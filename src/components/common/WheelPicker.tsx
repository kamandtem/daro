import React, { useRef, useState, useEffect, useCallback } from 'react';
import { ChevronUp, ChevronDown } from 'lucide-react';

export interface WheelPickerItem {
  value: number;
  label: string;
  unit?: string;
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

const ITEM_HEIGHT = 40;
const VISIBLE_RADIUS = 2; // items rendered above/below the centered one

// Small haptic "tick" each time the value advances by one step — mirrors the
// tiny buzz of a physical keyboard/keypad so the roller feels responsive.
const vibrateTick = () => {
  try {
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      navigator.vibrate(8);
    }
  } catch {
    /* vibration not supported/allowed — silently ignore */
  }
};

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
  const [dragY, setDragY] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const dragState = useRef({ dragging: false, lastCommittedY: 0 });

  useEffect(() => {
    const i = findIndex(value);
    if (i !== indexRef.current) {
      indexRef.current = i;
      setIndex(i);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value, items]);

  const commitDelta = useCallback((dir: number) => {
    const len = items.length;
    let next = indexRef.current + dir;
    next = loop ? ((next % len) + len) % len : Math.min(Math.max(next, 0), len - 1);
    if (next === indexRef.current) return false;
    indexRef.current = next;
    setIndex(next);
    onChange(items[next].value);
    vibrateTick();
    return true;
  }, [items, loop, onChange]);

  const applyDelta = (dir: number) => {
    if (disabled) return;
    commitDelta(dir);
  };

  const onPointerDown = (e: React.PointerEvent) => {
    if (disabled) return;
    (e.target as Element).setPointerCapture?.(e.pointerId);
    dragState.current = { dragging: true, lastCommittedY: e.clientY };
    setIsDragging(true);
    setDragY(0);
  };

  const onPointerMove = (e: React.PointerEvent) => {
    if (disabled || !dragState.current.dragging) return;
    let offset = e.clientY - dragState.current.lastCommittedY;

    // Commit one step every time the drag crosses a full item's height, while
    // keeping the leftover offset small so the wheel keeps gliding smoothly
    // under the finger instead of jumping.
    while (Math.abs(offset) >= ITEM_HEIGHT) {
      const dir = offset > 0 ? -1 : 1; // dragging down reveals the previous item
      const moved = commitDelta(dir);
      if (!moved) break; // reached the end of a non-looping list
      dragState.current.lastCommittedY += dir === -1 ? ITEM_HEIGHT : -ITEM_HEIGHT;
      offset = e.clientY - dragState.current.lastCommittedY;
    }
    setDragY(offset);
  };

  const endDrag = () => {
    dragState.current.dragging = false;
    setIsDragging(false);
    setDragY(0);
  };

  const len = items.length;
  const offsets = Array.from({ length: VISIBLE_RADIUS * 2 + 1 }, (_, i) => i - VISIBLE_RADIUS);

  return (
    <div className={`flex flex-col items-center select-none ${disabled ? 'opacity-40 pointer-events-none' : ''}`}>
      <button
        type="button"
        onClick={() => applyDelta(-1)}
        className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 active:scale-90 transition-all"
        tabIndex={disabled ? -1 : 0}
      >
        <ChevronUp className="w-4 h-4" />
      </button>

      <div
        className="relative h-[120px] w-full max-w-[9.5rem] overflow-hidden touch-none cursor-grab active:cursor-grabbing"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onPointerLeave={endDrag}
      >
        {offsets.map(off => {
          const rawIndex = index + off;
          const itemIndex = loop ? ((rawIndex % len) + len) % len : rawIndex;
          if (itemIndex < 0 || itemIndex >= len) return null;
          const item = items[itemIndex];
          const isCenter = off === 0;
          const dist = Math.min(Math.abs(off), 2);
          const opacity = isCenter ? 1 : dist === 1 ? 0.45 : 0.18;
          const scale = isCenter ? 1 : dist === 1 ? 0.8 : 0.65;

          return (
            <div
              key={item.value}
              className="absolute inset-x-0 top-1/2 flex flex-col items-center justify-center"
              style={{
                height: ITEM_HEIGHT,
                marginTop: -ITEM_HEIGHT / 2,
                transform: `translateY(${off * ITEM_HEIGHT + dragY}px) scale(${scale})`,
                opacity,
                transition: isDragging
                  ? 'none'
                  : 'transform 220ms cubic-bezier(0.22, 1, 0.36, 1), opacity 220ms ease-out',
                willChange: 'transform'
              }}
            >
              <span className={`font-black text-slate-800 dark:text-white flex items-baseline gap-1 ${isCenter ? 'text-xl' : 'text-sm'}`}>
                {item.label}
                {item.unit && (
                  <span className={`font-bold text-slate-400 dark:text-slate-500 ${isCenter ? 'text-[11px]' : 'text-[9px]'}`}>
                    {item.unit}
                  </span>
                )}
              </span>
              {isCenter && item.sublabel && (
                <span className={`text-[11px] font-bold mt-0.5 ${accentClassName}`}>{item.sublabel}</span>
              )}
            </div>
          );
        })}
      </div>

      <button
        type="button"
        onClick={() => applyDelta(1)}
        className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 active:scale-90 transition-all"
        tabIndex={disabled ? -1 : 0}
      >
        <ChevronDown className="w-4 h-4" />
      </button>
    </div>
  );
};
