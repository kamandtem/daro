import React from 'react';
import { triggerSimulatedReminder, requestNotificationPermission } from '../../services/storageService';
import { Bell, Menu, Activity, Heart } from 'lucide-react';
import { speakPersian } from '../../utils/persian';

interface HeaderProps {
  onOpenMenu: () => void;
  isElderlyMode?: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  onOpenMenu,
  isElderlyMode = false
}) => {
  const handleTestReminder = async () => {
    const granted = await requestNotificationPermission();
    triggerSimulatedReminder('یادآور داروتو (تست)', 'زمان مصرف دارو رسیده است! ۱ عدد قرص آتورواستاتین ۲۰ میلی‌گرم.');
    if (!granted) {
      alert('یادآور داروتو: زمان مصرف دارو رسیده است!');
    } else {
      speakPersian('یادآور داروتو: زمان مصرف قرص آتورواستاتین رسیده است.');
    }
  };

  return (
    <header className="sticky top-2 z-40 px-3 sm:px-6 transition-all duration-200">
      {/* Floating Pill Container */}
      <div className="max-w-3xl mx-auto bg-white/90 dark:bg-slate-900/90 backdrop-blur-2xl border border-white/60 dark:border-slate-800 rounded-[32px] p-2.5 sm:px-5 shadow-xl flex items-center justify-between gap-3">
        
        {/* Left Side: Notification Bell with Badge '3' */}
        <button
          onClick={handleTestReminder}
          className="relative p-2.5 bg-slate-100/80 dark:bg-slate-800/80 text-slate-700 dark:text-slate-200 rounded-[20px] hover:scale-105 active:scale-95 transition-all shadow-xs"
          title="اعلان‌ها و یادآوری‌ها"
        >
          <Bell className="w-6 h-6" />
          <span className="absolute -top-1 -right-1 bg-rose-500 text-white font-black text-[11px] w-5 h-5 rounded-full flex items-center justify-center border-2 border-white dark:border-slate-900 shadow-sm animate-pulse">
            ۳
          </span>
        </button>

        {/* Center: Title "داروتو" + Squircle Avatar/Icon Box - Matching Image 4 */}
        <div className="flex items-center gap-2.5">
          <span className="font-black text-2xl sm:text-3xl tracking-tight text-slate-900 dark:text-white">
            داروتو
          </span>
          {/* Avatar Icon Box in squircle - Matching Image 4 */}
          <div className="w-11 h-11 rounded-[22px] bg-gradient-to-tr from-teal-500 to-emerald-400 p-0.5 flex items-center justify-center shadow-md">
            <div className="w-full h-full rounded-[20px] bg-gradient-to-tr from-teal-500 to-emerald-400 flex items-center justify-center text-white">
              <Activity className="w-6 h-6 stroke-[2.5]" />
            </div>
          </div>
        </div>

        {/* Right Side: Menu Hamburger Button (≡) - Teal theme */}
        <button
          onClick={onOpenMenu}
          className="p-2.5 bg-teal-50/90 dark:bg-slate-800/90 border border-teal-200/80 dark:border-slate-700/80 text-teal-700 dark:text-teal-300 rounded-[22px] hover:scale-105 active:scale-95 transition-all shadow-xs"
          title="منوی اصلی"
        >
          <Menu className="w-6 h-6 stroke-[2.5]" />
        </button>

      </div>
    </header>
  );
};
