import React from 'react';
import { 
  Home, 
  Pill, 
  BarChart3, 
  Volume2, 
  Moon, 
  Sun, 
  X, 
  Coffee, 
  Send, 
  Instagram, 
  Camera,
  Share2,
  Bookmark,
  UserCheck
} from 'lucide-react';
import { NavigationTab } from '../../types';
import { toPersianNumbers } from '../../utils/persian';

interface SideDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  currentTab: NavigationTab;
  onSelectTab: (tab: NavigationTab) => void;
  isDarkMode: boolean;
  onToggleDarkMode: () => void;
  isElderlyMode: boolean;
  onToggleElderlyMode: () => void;
  userName?: string;
  activeMedsCount?: number;
  adherenceRate?: number;
}

export const SideDrawer: React.FC<SideDrawerProps> = ({
  isOpen,
  onClose,
  currentTab,
  onSelectTab,
  isDarkMode,
  onToggleDarkMode,
  isElderlyMode,
  onToggleElderlyMode,
  userName = 'کاربر داروتو',
  activeMedsCount = 6,
  adherenceRate = 98
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end animate-in fade-in duration-200">
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm transition-opacity" 
        onClick={onClose}
      />

      {/* Drawer Content - RTL Right Slide */}
      <div className="relative w-full max-w-xs sm:max-w-sm bg-[#F0FDF4]/90 dark:bg-slate-900 h-full shadow-2xl flex flex-col justify-between overflow-y-auto z-10 p-5 rounded-l-[36px] border-l border-white/40 dark:border-slate-800 animate-in slide-in-from-right duration-300">
        
        <div className="space-y-6">
          {/* Top Profile Card Header - Inspired directly by Image 65 (Chloe Harrison card) */}
          <div className="bg-gradient-to-b from-white/90 via-emerald-50/50 to-teal-50/40 dark:from-slate-800/90 dark:via-slate-800/60 dark:to-teal-950/30 rounded-[32px] p-5 border border-teal-100/80 dark:border-slate-700/60 shadow-lg relative overflow-hidden backdrop-blur-xl">
            
            {/* Top Toolbar Actions */}
            <div className="flex items-center justify-between mb-3">
              {/* Share Icon (Top Right like Image 65) */}
              <button
                onClick={() => {
                  if (navigator.share) {
                    navigator.share({ title: 'داروتو', text: 'برنامه هوشمند مدیریت دارو داروتو' });
                  } else {
                    alert('لینک برنامه‌ریزی داروتو کپی شد!');
                  }
                }}
                className="p-2.5 bg-white/80 dark:bg-slate-700/80 text-slate-600 dark:text-slate-300 rounded-2xl hover:scale-105 transition-all shadow-xs border border-slate-100 dark:border-slate-600"
                title="اشتراک‌گذاری"
              >
                <Share2 className="w-4 h-4" />
              </button>

              {/* Theme & Close Buttons */}
              <div className="flex items-center gap-2">
                <button
                  onClick={onToggleDarkMode}
                  className="p-2.5 bg-teal-100/60 dark:bg-slate-700/80 text-teal-700 dark:text-teal-300 rounded-2xl hover:scale-105 transition-all shadow-xs"
                  title={isDarkMode ? 'حالت روز' : 'حالت شب'}
                >
                  {isDarkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-teal-700" />}
                </button>
                <button
                  onClick={onClose}
                  className="p-2.5 bg-white/80 dark:bg-slate-700/80 text-slate-600 dark:text-slate-300 rounded-2xl hover:scale-105 transition-all shadow-xs border border-slate-100 dark:border-slate-600"
                  title="بستن منو"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Profile Avatar (Centered like Image 65) */}
            <div className="flex flex-col items-center text-center mt-1">
              <div className="relative mb-3">
                <div className="w-20 h-20 rounded-full p-1 bg-gradient-to-tr from-teal-400 via-emerald-400 to-cyan-300 shadow-lg flex items-center justify-center">
                  <div className="w-full h-full rounded-full bg-teal-600 flex items-center justify-center text-white text-3xl font-bold border-2 border-white dark:border-slate-800 shadow-inner">
                    💊
                  </div>
                </div>
                <div className="absolute bottom-0 right-0 w-6 h-6 bg-teal-500 rounded-full border-2 border-white dark:border-slate-800 flex items-center justify-center text-white shadow-md">
                  <Camera className="w-3 h-3" />
                </div>
              </div>

              {/* User Name & Subtitle */}
              <h3 className="font-black text-slate-800 dark:text-white text-lg sm:text-xl tracking-tight">
                {userName}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 font-medium mt-0.5">
                مدیریت و یادآوری سلامت
              </p>

              {/* Skill Tags (Like Image 65) */}
              <div className="flex items-center gap-2 mt-3">
                <span className="px-3 py-1 rounded-full bg-teal-100/70 dark:bg-teal-950/70 text-teal-800 dark:text-teal-300 text-xs font-bold border border-teal-200/50 dark:border-teal-800/50">
                  داروهای فعال: {toPersianNumbers(activeMedsCount)}
                </span>
                <span className="px-3 py-1 rounded-full bg-emerald-100/70 dark:bg-emerald-950/70 text-emerald-800 dark:text-emerald-300 text-xs font-bold border border-emerald-200/50 dark:border-emerald-800/50">
                  پایبندی: {toPersianNumbers(adherenceRate)}٪
                </span>
              </div>

              {/* Metrics Row (3 Columns with vertical dividers like Image 65) */}
              <div className="w-full grid grid-cols-3 gap-1 my-4 pt-3 border-t border-teal-100/60 dark:border-slate-700/60 text-center">
                <div>
                  <span className="text-sm font-black text-slate-800 dark:text-white block">۵.۰ ★</span>
                  <span className="text-[11px] text-slate-400 font-medium">سلامت</span>
                </div>
                <div className="border-r border-l border-teal-100/60 dark:border-slate-700/60">
                  <span className="text-sm font-black text-slate-800 dark:text-white block">{toPersianNumbers(adherenceRate)}٪</span>
                  <span className="text-[11px] text-slate-400 font-medium">پایبندی</span>
                </div>
                <div>
                  <span className="text-sm font-black text-slate-800 dark:text-white block">
                    {adherenceRate >= 90 ? 'عالی' : 'منظم'}
                  </span>
                  <span className="text-[11px] text-slate-400 font-medium">وضعیت</span>
                </div>
              </div>

              {/* Bottom Action Button (Get in Touch style pill button like Image 65) */}
              <div className="w-full flex items-center gap-2">
                <button
                  onClick={() => alert('تنظیمات پروفایل فعال است')}
                  className="flex-1 py-2.5 px-4 bg-teal-500/15 dark:bg-teal-950/60 hover:bg-teal-500/25 text-teal-700 dark:text-teal-300 rounded-2xl font-bold text-xs transition-all border border-teal-200/60 dark:border-teal-800/60 flex items-center justify-center gap-1.5"
                >
                  <UserCheck className="w-4 h-4 text-teal-600 dark:text-teal-400" />
                  <span>پروفایل سلامت</span>
                </button>
                <button
                  onClick={() => alert('لیست علاقه‌مندی‌ها')}
                  className="p-2.5 bg-white dark:bg-slate-700 text-slate-600 dark:text-slate-300 rounded-2xl hover:scale-105 transition-all shadow-xs border border-slate-200/60 dark:border-slate-600"
                  title="نشان‌شده‌ها"
                >
                  <Bookmark className="w-4 h-4 text-slate-500 dark:text-slate-300" />
                </button>
              </div>

            </div>
          </div>

          {/* Section 1: Main Sections (بخش‌های اصلی) */}
          <div className="space-y-2">
            <span className="text-xs font-bold text-slate-400 px-3 block text-right">
              بخش‌های اصلی
            </span>

            <button
              onClick={() => {
                onSelectTab('today');
                onClose();
              }}
              className={`w-full flex items-center justify-between px-4 py-3.5 rounded-[22px] transition-all font-bold ${
                currentTab === 'today'
                  ? 'bg-gradient-to-r from-teal-500 to-emerald-500 text-white shadow-lg shadow-teal-500/30'
                  : 'bg-white/70 dark:bg-slate-800/60 text-slate-700 dark:text-slate-200 hover:bg-white dark:hover:bg-slate-800'
              }`}
            >
              <div className="flex items-center gap-3">
                <div className={`p-2 rounded-xl ${currentTab === 'today' ? 'bg-white/20' : 'bg-teal-50 dark:bg-teal-950/40 text-teal-600'}`}>
                  <Home className="w-5 h-5" />
                </div>
                <span>داشبورد اصلی (خانه)</span>
              </div>
            </button>

            <button
              onClick={() => {
                onSelectTab('medications');
                onClose();
              }}
              className={`w-full flex items-center justify-between px-4 py-3.5 rounded-[22px] transition-all font-bold ${
                currentTab === 'medications'
                  ? 'bg-gradient-to-r from-teal-500 to-emerald-500 text-white shadow-lg shadow-teal-500/30'
                  : 'bg-white/70 dark:bg-slate-800/60 text-slate-700 dark:text-slate-200 hover:bg-white dark:hover:bg-slate-800'
              }`}
            >
              <div className="flex items-center gap-3">
                <div className={`p-2 rounded-xl ${currentTab === 'medications' ? 'bg-white/20' : 'bg-teal-50 dark:bg-teal-950/40 text-teal-600'}`}>
                  <Pill className="w-5 h-5" />
                </div>
                <span>مدیریت داروها</span>
              </div>
            </button>
          </div>

          {/* Section 2: Analytics & Special Modes (برنامه‌ریزی و ارزیابی) */}
          <div className="space-y-2">
            <span className="text-xs font-bold text-slate-400 px-3 block text-right">
              برنامه‌ریزی و ارزیابی
            </span>

            <button
              onClick={() => {
                onSelectTab('reports');
                onClose();
              }}
              className={`w-full flex items-center justify-between px-4 py-3.5 rounded-[22px] transition-all font-bold ${
                currentTab === 'reports'
                  ? 'bg-gradient-to-r from-blue-600 to-cyan-500 text-white shadow-lg shadow-blue-500/30'
                  : 'bg-white/70 dark:bg-slate-800/60 text-slate-700 dark:text-slate-200 hover:bg-white dark:hover:bg-slate-800'
              }`}
            >
              <div className="flex items-center gap-3">
                <div className={`p-2 rounded-xl ${currentTab === 'reports' ? 'bg-white/20' : 'bg-blue-50 dark:bg-blue-950/40 text-blue-600'}`}>
                  <BarChart3 className="w-5 h-5" />
                </div>
                <span>ثبت روزانه و آمار</span>
              </div>
            </button>

            {/* Elderly Mode Toggle */}
            <button
              onClick={() => {
                onToggleElderlyMode();
              }}
              className={`w-full flex items-center justify-between px-4 py-3.5 rounded-[22px] border transition-all font-bold ${
                isElderlyMode
                  ? 'bg-teal-600 text-white border-teal-500 shadow-md'
                  : 'bg-white/70 dark:bg-slate-800/60 border-slate-200/50 dark:border-slate-700/50 text-slate-700 dark:text-slate-200 hover:bg-white'
              }`}
            >
              <div className="flex items-center gap-3">
                <div className={`p-2 rounded-xl ${isElderlyMode ? 'bg-white/20' : 'bg-teal-50 dark:bg-teal-950/40 text-teal-600'}`}>
                  <Volume2 className="w-5 h-5" />
                </div>
                <span>حالت سالمندان (راهنمای صوتی)</span>
              </div>
              <span className="text-xs px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300">
                {isElderlyMode ? 'فعال' : 'غیرفعال'}
              </span>
            </button>
          </div>

          {/* Section 3: App Settings (تنظیمات برنامه) */}
          <div className="space-y-2">
            <span className="text-xs font-bold text-slate-400 px-3 block text-right">
              تنظیمات برنامه
            </span>

            <button
              onClick={() => {
                onToggleDarkMode();
              }}
              className="w-full flex items-center justify-between px-4 py-3.5 rounded-[22px] bg-white/70 dark:bg-slate-800/60 text-slate-700 dark:text-slate-200 hover:bg-white dark:hover:bg-slate-800 transition-all font-bold"
            >
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-xl bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300">
                  {isDarkMode ? <Sun className="w-5 h-5 text-amber-400" /> : <Moon className="w-5 h-5 text-teal-600" />}
                </div>
                <span>تم برنامه ({isDarkMode ? 'حالت شب' : 'حالت روز'})</span>
              </div>
              <span className="text-xs px-2.5 py-1 rounded-full bg-teal-50 dark:bg-teal-950/60 text-teal-600 dark:text-teal-400 font-bold">
                تغییر
              </span>
            </button>
          </div>
        </div>

        {/* Drawer Bottom Footer - Social & Donate */}
        <div className="pt-6 border-t border-slate-200/60 dark:border-slate-800 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <button
              onClick={() => alert('ممنون از حمایت شما از داروتو! ☕❤️')}
              className="flex-1 flex items-center justify-center gap-2 py-2.5 px-3 bg-teal-100/70 dark:bg-teal-950/40 text-teal-800 dark:text-teal-300 rounded-2xl font-bold text-xs hover:bg-teal-200 transition-all border border-teal-200/60 dark:border-teal-800/40"
            >
              <Coffee className="w-4 h-4 text-teal-600" />
              <span>دونیت</span>
            </button>

            <div className="flex items-center gap-2">
              <a
                href="https://t.me"
                target="_blank"
                rel="noreferrer"
                className="p-2.5 bg-sky-50 dark:bg-sky-950/50 text-sky-600 dark:text-sky-400 rounded-2xl hover:scale-105 transition-all"
                title="تلگرام داروتو"
              >
                <Send className="w-4 h-4" />
              </a>
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noreferrer"
                className="p-2.5 bg-rose-50 dark:bg-rose-950/50 text-rose-600 dark:text-rose-400 rounded-2xl hover:scale-105 transition-all"
                title="اینستاگرام داروتو"
              >
                <Instagram className="w-4 h-4" />
              </a>
            </div>
          </div>

          <p className="text-[11px] text-center text-slate-400 font-medium">
            ما را در شبکه‌های اجتماعی دنبال کنید
          </p>
        </div>

      </div>
    </div>
  );
};
