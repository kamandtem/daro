import React, { useEffect, useState } from 'react';
import { Logo } from '../common/Logo';
import { ShieldCheck, Clock, Heart, BarChart3 } from 'lucide-react';

interface SplashScreenProps {
  onFinish: () => void;
}

export const SplashScreen: React.FC<SplashScreenProps> = ({ onFinish }) => {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setProgress(prev => {
        if (prev >= 100) {
          clearInterval(timer);
          setTimeout(onFinish, 400);
          return 100;
        }
        return prev + 5;
      });
    }, 80);

    return () => clearInterval(timer);
  }, [onFinish]);

  return (
    <div className="fixed inset-0 z-50 bg-gradient-to-b from-slate-900 via-indigo-950 to-slate-900 flex flex-col items-center justify-between p-8 text-white overflow-hidden">
      {/* Background glowing medical vector elements */}
      <div className="absolute top-1/4 left-10 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl animate-pulse" />
      <div className="absolute bottom-1/3 right-10 w-72 h-72 bg-blue-500/10 rounded-full blur-3xl animate-pulse" />
      
      <div className="w-full flex justify-end">
        <button
          onClick={onFinish}
          className="text-xs text-slate-400 hover:text-white bg-white/10 px-3 py-1.5 rounded-full backdrop-blur-md transition-colors"
        >
          رد کردن (Skip)
        </button>
      </div>

      <div className="flex flex-col items-center justify-center my-auto text-center max-w-sm z-10">
        <div className="mb-6 transform hover:scale-105 transition-transform">
          <Logo size="xl" showText={false} />
        </div>

        <h1 className="text-4xl sm:text-5xl font-black tracking-tight bg-gradient-to-l from-emerald-400 via-teal-300 to-blue-400 bg-clip-text text-transparent mb-3">
          داروتو
        </h1>
        <p className="text-sm sm:text-base text-slate-300 font-medium max-w-xs mb-8">
          برنامه هوشمند مدیریت و یادآوری مصرف داروها
        </p>

        {/* Feature Icons Grid */}
        <div className="grid grid-cols-2 gap-3 w-full mb-10">
          <div className="flex items-center gap-2.5 bg-white/5 border border-white/10 rounded-2xl p-3 backdrop-blur-md">
            <div className="p-2 rounded-xl bg-emerald-500/20 text-emerald-400">
              <Clock className="w-5 h-5" />
            </div>
            <div className="text-right">
              <div className="text-xs font-bold text-white">یادآوری دقیق</div>
              <div className="text-[10px] text-slate-400">سر وقت و منظم</div>
            </div>
          </div>

          <div className="flex items-center gap-2.5 bg-white/5 border border-white/10 rounded-2xl p-3 backdrop-blur-md">
            <div className="p-2 rounded-xl bg-rose-500/20 text-rose-400">
              <Heart className="w-5 h-5" />
            </div>
            <div className="text-right">
              <div className="text-xs font-bold text-white">حالت خانواده</div>
              <div className="text-[10px] text-slate-400">مراقبت از عزیزان</div>
            </div>
          </div>

          <div className="flex items-center gap-2.5 bg-white/5 border border-white/10 rounded-2xl p-3 backdrop-blur-md">
            <div className="p-2 rounded-xl bg-blue-500/20 text-blue-400">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div className="text-right">
              <div className="text-xs font-bold text-white">کنترل موجودی</div>
              <div className="text-[10px] text-slate-400">هشدار اتمام دارو</div>
            </div>
          </div>

          <div className="flex items-center gap-2.5 bg-white/5 border border-white/10 rounded-2xl p-3 backdrop-blur-md">
            <div className="p-2 rounded-xl bg-purple-500/20 text-purple-400">
              <BarChart3 className="w-5 h-5" />
            </div>
            <div className="text-right">
              <div className="text-xs font-bold text-white">گزارش و آمار</div>
              <div className="text-[10px] text-slate-400">پیگیری روند مصرف</div>
            </div>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="w-48 bg-white/10 h-2 rounded-full overflow-hidden mb-2">
          <div
            className="h-full bg-gradient-to-r from-emerald-500 to-blue-500 transition-all duration-100 rounded-full"
            style={{ width: `${progress}%` }}
          />
        </div>
        <span className="text-xs text-slate-400 font-mono">{progress}٪</span>
      </div>

      <div className="text-center z-10">
        <p className="text-[11px] text-slate-400 font-medium">
          توسعه یافته با معماری Clean Architecture و Jetpack Compose • ۲۰۲۶
        </p>
      </div>
    </div>
  );
};
