import React, { useState } from 'react';
import { Medication, MedicationForm } from '../../types';
import { toPersianNumbers, speakPersian } from '../../utils/persian';
import { Pill, AlertTriangle, Plus, Trash2, Pencil, CheckCircle, Volume2, Search, Filter, Clock } from 'lucide-react';

interface MedicationListProps {
  medications: Medication[];
  onToggleActive: (id: string) => void;
  onDeleteMedication: (id: string) => void;
  onEditMedication: (med: Medication) => void;
  onRefillStock: (id: string, amount: number) => void;
  onOpenAddWizard: () => void;
  isElderlyMode: boolean;
}

const formEmoji = (form: Medication['form']) =>
  form === 'قرص' ? '💊' : form === 'شربت' ? '💧' : form === 'آمپول' ? '💉' : '🧴';

export const MedicationList: React.FC<MedicationListProps> = ({
  medications,
  onToggleActive,
  onDeleteMedication,
  onEditMedication,
  onRefillStock,
  onOpenAddWizard,
  isElderlyMode
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterForm, setFilterForm] = useState<string>('all');

  const filteredMeds = medications.filter(med => {
    const matchesSearch = med.name.toLowerCase().includes(searchTerm.toLowerCase()) || med.notes?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesForm = filterForm === 'all' || med.form === filterForm;
    return matchesSearch && matchesForm;
  });

  const lowStockCount = medications.filter(m => m.remainingCount <= m.alertThreshold).length;

  return (
    <div className="w-full max-w-2xl mx-auto py-4 px-3 sm:px-4 pb-24">
      {/* Top Banner & Title - centered */}
      <div className="flex flex-col items-center text-center gap-4 mb-6">
        <div>
          <h2 className={`font-black text-slate-800 dark:text-slate-100 flex items-center justify-center gap-2 ${isElderlyMode ? 'text-2xl sm:text-3xl' : 'text-xl sm:text-2xl'}`}>
            <Pill className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
            <span>داروهای من و مدیریت موجودی</span>
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            مشاهده لیست داروها، تنظیم یادآورها و کنترل موجودی بسته‌ها
          </p>
        </div>

        <button
          onClick={onOpenAddWizard}
          className={`flex items-center justify-center gap-2 bg-gradient-to-tr from-emerald-600 via-teal-500 to-blue-600 text-white font-bold rounded-2xl shadow-lg shadow-emerald-500/20 hover:scale-105 active:scale-95 transition-all ${
            isElderlyMode ? 'px-6 py-3.5 text-base' : 'px-4 py-2.5 text-xs sm:text-sm'
          }`}
        >
          <Plus className="w-5 h-5" />
          <span>افزودن داروی جدید</span>
        </button>
      </div>

      {/* Inventory Alert Notice Box */}
      {lowStockCount > 0 && (
        <div className="bg-amber-50/80 dark:bg-amber-950/60 backdrop-blur-md border-2 border-amber-300 dark:border-amber-800 rounded-[24px] p-4 mb-6 shadow-md flex items-start gap-3 animate-pulse-glow">
          <div className="p-2.5 rounded-xl bg-amber-500 text-white shrink-0 shadow-xs">
            <AlertTriangle className="w-6 h-6" />
          </div>
          <div className="flex-1">
            <h4 className="font-black text-amber-900 dark:text-amber-200 text-sm sm:text-base">
              هشدار موجودی دارو ({toPersianNumbers(lowStockCount)} دارو رو به اتمام است!)
            </h4>
            <p className="text-xs sm:text-sm text-amber-800 dark:text-amber-300 font-medium mt-1">
              موجودی برخی از داروهای شما تا کمتر از ۳ روز دیگر تمام می‌شود. لطفاً با زدن دکمه «+۱۰ شارژ مجدد» یا تهیه از داروخانه، موجودی را بروزرسانی کنید.
            </p>
          </div>
        </div>
      )}

      {/* Search and Filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <Search className="absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="جستجوی نام دارو یا علت مصرف..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pr-10 pl-3 py-2.5 bg-white/50 dark:bg-slate-800/50 backdrop-blur-md border border-white/60 dark:border-slate-700/60 rounded-2xl text-xs sm:text-sm font-medium text-slate-800 dark:text-slate-200 focus:outline-none focus:border-teal-500 shadow-xs transition-all"
          />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
          {(['all', 'قرص', 'شربت', 'آمپول', 'قطره'] as const).map(form => (
            <button
              key={form}
              onClick={() => setFilterForm(form)}
              className={`px-3.5 py-2 rounded-2xl text-xs font-bold whitespace-nowrap transition-all backdrop-blur-sm ${
                filterForm === form
                  ? 'bg-gradient-to-tr from-teal-600 to-emerald-500 text-white shadow-md'
                  : 'bg-white/40 dark:bg-slate-800/40 text-slate-700 dark:text-slate-300 border border-white/50 dark:border-slate-700/50 hover:bg-white/60 shadow-2xs'
              }`}
            >
              {form === 'all' ? 'تنوع همه داروها' : form === 'قرص' ? '💊 قرص' : form === 'شربت' ? '💧 شربت' : form === 'آمپول' ? '💉 آمپول' : '🧴 قطره'}
            </button>
          ))}
        </div>
      </div>

      {/* Medications List */}
      {filteredMeds.length === 0 ? (
        <div className="bg-white/40 dark:bg-slate-900/50 backdrop-blur-xl rounded-[32px] p-8 text-center border border-white/50 dark:border-slate-700/50 shadow-lg">
          <Pill className="w-12 h-12 text-slate-400 dark:text-slate-500 mx-auto mb-3" />
          <h3 className="font-bold text-slate-700 dark:text-slate-200 mb-1">دارویی پیدا نشد</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">می‌توانید با زدن دکمه «افزودن داروی جدید» داروها را اضافه کنید.</p>
        </div>
      ) : (
        <div className="space-y-3.5 sm:space-y-4">
          {filteredMeds.map(med => {
            const isLowStock = med.remainingCount <= med.alertThreshold;

            return (
              <div
                key={med.id}
                className={`group bg-white/50 dark:bg-slate-800/50 backdrop-blur-xl rounded-[40px] p-5 sm:p-6 border transition-all shadow-xl hover:shadow-2xl hover:bg-white/70 dark:hover:bg-slate-800/70 ${
                  !med.isActive
                    ? 'opacity-60 border-white/30 dark:border-slate-800 bg-slate-100/40 dark:bg-slate-900/40'
                    : isLowStock
                    ? 'border-amber-400 dark:border-amber-700 ring-1 ring-amber-300/50'
                    : 'border-white/50 dark:border-slate-700/40 hover:border-teal-400'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3.5 min-w-0">
                    {/* Gradient squircle icon - matching the home panel card style */}
                    {med.photoUrl ? (
                      <div className="w-14 h-14 rounded-2xl overflow-hidden border-2 border-white/80 dark:border-teal-700 shadow-md shrink-0 bg-slate-100 dark:bg-slate-800">
                        <img src={med.photoUrl} alt={med.name} className="w-full h-full object-cover" />
                      </div>
                    ) : (
                      <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-teal-500 to-emerald-400 flex items-center justify-center text-2xl shadow-md text-white shrink-0">
                        {formEmoji(med.form)}
                      </div>
                    )}

                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <h3 className={`font-black text-slate-900 dark:text-white truncate ${isElderlyMode ? 'text-2xl' : 'text-lg sm:text-xl'}`}>
                          {med.name}
                        </h3>
                        {isElderlyMode && (
                          <button
                            onClick={() => speakPersian(`داروی ${med.name}. مقدار مصرف: ${med.dose}. باقی‌مانده: ${med.remainingCount} عدد.`)}
                            className="p-1 bg-amber-100 dark:bg-amber-900/50 text-amber-700 dark:text-amber-300 rounded-lg hover:scale-110 shrink-0"
                            title="تلفظ صوتی"
                          >
                            <Volume2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>

                      {/* Schedule & Dose pill rows, matching the home panel card rows */}
                      <div className="flex flex-wrap items-center gap-1.5 mt-2">
                        <span className="flex items-center gap-1 bg-white/70 dark:bg-slate-900/50 rounded-xl px-2.5 py-1 text-[11px] font-bold text-slate-600 dark:text-slate-300 border border-white/70 dark:border-slate-700/50">
                          <Pill className="w-3.5 h-3.5 text-emerald-500" />
                          {med.dose}
                        </span>
                        <span className="flex items-center gap-1 bg-white/70 dark:bg-slate-900/50 rounded-xl px-2.5 py-1 text-[11px] font-bold text-slate-600 dark:text-slate-300 border border-white/70 dark:border-slate-700/50">
                          <Clock className="w-3.5 h-3.5 text-blue-500" />
                          {med.times.map(t => toPersianNumbers(t)).join('، ')}
                        </span>
                        <span className="bg-white/70 dark:bg-slate-900/50 rounded-xl px-2.5 py-1 text-[11px] font-bold text-slate-600 dark:text-slate-300 border border-white/70 dark:border-slate-700/50">
                          {med.frequency}
                        </span>
                      </div>

                      {med.notes && (
                        <p className="text-xs text-slate-400 mt-2 italic bg-slate-50/70 dark:bg-slate-900/50 p-2 rounded-xl border border-slate-100 dark:border-slate-800">
                          📌 علت مصرف: {med.notes}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Active / Inactive Switch */}
                  <div className="flex flex-col items-end gap-2 shrink-0">
                    <button
                      onClick={() => onToggleActive(med.id)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1 ${
                        med.isActive
                          ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-300'
                          : 'bg-slate-200 dark:bg-slate-700 text-slate-500 dark:text-slate-400'
                      }`}
                    >
                      <CheckCircle className="w-3.5 h-3.5" />
                      <span>{med.isActive ? 'فعال' : 'غیرفعال'}</span>
                    </button>
                  </div>
                </div>

                {/* Inventory Status Bar & Refill button */}
                <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-700/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs font-bold text-slate-600 dark:text-slate-300">
                      موجودی باقیمانده:
                    </span>
                    <span className={`text-sm font-black px-2.5 py-0.5 rounded-lg ${
                      isLowStock
                        ? 'bg-rose-100 dark:bg-rose-950 text-rose-700 dark:text-rose-300 animate-pulse'
                        : 'bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300'
                    }`}>
                      {toPersianNumbers(med.remainingCount)} از {toPersianNumbers(med.totalCount)} عدد
                    </span>

                    {isLowStock && (
                      <span className="text-[11px] font-bold text-amber-600 dark:text-amber-400 flex items-center gap-1">
                        <AlertTriangle className="w-3.5 h-3.5" />
                        تا {toPersianNumbers(Math.max(1, Math.floor(med.remainingCount / 2)))} روز دیگر تمام می‌شود!
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-2 justify-end">
                    <button
                      onClick={() => onRefillStock(med.id, 10)}
                      className="px-3 py-1.5 bg-blue-50 dark:bg-blue-950/60 hover:bg-blue-100 dark:hover:bg-blue-900/60 text-blue-600 dark:text-blue-300 border border-blue-200 dark:border-blue-800 rounded-xl text-xs font-bold transition-all shadow-2xs"
                      title="افزودن ۱۰ عدد به موجودی دارو"
                    >
                      +۱۰ شارژ مجدد
                    </button>

                    <button
                      onClick={() => onEditMedication(med)}
                      className="p-1.5 text-slate-400 hover:text-teal-600 dark:hover:text-teal-400 hover:bg-teal-50 dark:hover:bg-teal-950/40 rounded-xl transition-colors"
                      title="ویرایش دارو"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>

                    <button
                      onClick={() => onDeleteMedication(med.id)}
                      className="p-1.5 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-xl transition-colors"
                      title="حذف دارو"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
