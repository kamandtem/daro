import React, { useState } from 'react';
import { ONBOARDING_SLIDES } from '../../data/initialData';
import { Pill, Clock, Heart, ShieldCheck, ArrowLeft, CheckCircle2 } from 'lucide-react';
import { speakPersian } from '../../utils/persian';

interface OnboardingProps {
  onComplete: () => void;
}

export const Onboarding: React.FC<OnboardingProps> = ({ onComplete }) => {
  const [currentSlideIndex, setCurrentSlideIndex] = useState(0);
  const slide = ONBOARDING_SLIDES[currentSlideIndex];

  const handleNext = () => {
    if (currentSlideIndex < ONBOARDING_SLIDES.length - 1) {
      const nextIdx = currentSlideIndex + 1;
      setCurrentSlideIndex(nextIdx);
      speakPersian(ONBOARDING_SLIDES[nextIdx].title);
    } else {
      onComplete();
    }
  };

  const getSlideIcon = (type: string) => {
    switch (type) {
      case 'meds':
        return <Pill className="w-20 h-20 text-white animate-bounce" />;
      case 'schedule':
        return <Clock className="w-20 h-20 text-white animate-pulse" />;
      case 'family':
        return <Heart className="w-20 h-20 text-white animate-pulse" />;
      case 'stock':
        return <ShieldCheck className="w-20 h-20 text-white animate-pulse" />;
      default:
        return <Pill className="w-20 h-20 text-white" />;
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900 flex flex-col justify-between p-6 sm:p-10 text-white overflow-hidden select-none">
      {/* Top Bar */}
      <div className="flex items-center justify-between z-10">
        <span className="text-sm font-bold tracking-wider text-slate-400">معرفی داروتو ({currentSlideIndex + 1} از ۴)</span>
        <button
          onClick={onComplete}
          className="text-sm font-bold text-slate-400 hover:text-white px-3 py-1.5 rounded-full hover:bg-white/10 transition-colors"
        >
          رد کردن (Skip)
        </button>
      </div>

      {/* Main Slide Content */}
      <div className="flex flex-col items-center text-center max-w-md mx-auto my-auto z-10 animate-in fade-in zoom-in-95 duration-300" key={slide.id}>
        {/* Illustration Card */}
        <div className={`w-44 h-44 sm:w-52 sm:h-52 rounded-3xl bg-gradient-to-tr ${slide.gradient} flex items-center justify-center shadow-2xl shadow-indigo-500/20 mb-8 relative group transform hover:scale-105 transition-all`}>
          <div className="absolute inset-2 border-2 border-white/20 rounded-2xl pointer-events-none" />
          {getSlideIcon(slide.iconType)}
          <div className="absolute -bottom-3 bg-slate-800 border border-slate-700 px-3 py-1 rounded-full text-xs font-bold text-slate-200 shadow-lg">
            {slide.badge}
          </div>
        </div>

        {/* Text content */}
        <h2 className="text-2xl sm:text-3xl font-black leading-tight mb-4 text-white">
          {slide.title}
        </h2>
        <p className="text-sm sm:text-base text-slate-300 font-medium leading-relaxed max-w-sm px-2">
          {slide.description}
        </p>
      </div>

      {/* Bottom Bar: Indicators & Next Button */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-6 max-w-md mx-auto w-full z-10">
        {/* Indicators */}
        <div className="flex items-center gap-2">
          {ONBOARDING_SLIDES.map((s, idx) => (
            <button
              key={s.id}
              onClick={() => setCurrentSlideIndex(idx)}
              className={`h-2.5 rounded-full transition-all duration-300 ${
                idx === currentSlideIndex
                  ? 'w-8 bg-gradient-to-r from-emerald-400 to-blue-500'
                  : 'w-2.5 bg-slate-700 hover:bg-slate-600'
              }`}
            />
          ))}
        </div>

        {/* Action Button */}
        <button
          onClick={handleNext}
          className="w-full sm:w-auto flex items-center justify-center gap-2 bg-gradient-to-r from-emerald-500 via-teal-500 to-blue-600 hover:from-emerald-600 hover:to-blue-700 text-white font-black px-8 py-4 rounded-2xl shadow-xl shadow-emerald-500/25 transition-all transform hover:scale-105 active:scale-95"
        >
          <span>{currentSlideIndex === ONBOARDING_SLIDES.length - 1 ? 'شروع استفاده از داروتو' : 'مرحله بعد'}</span>
          {currentSlideIndex === ONBOARDING_SLIDES.length - 1 ? (
            <CheckCircle2 className="w-5 h-5" />
          ) : (
            <ArrowLeft className="w-5 h-5" />
          )}
        </button>
      </div>
    </div>
  );
};
