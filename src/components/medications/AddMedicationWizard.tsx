import React, { useState } from 'react';
import { Medication, MedicationForm, TimeOfDay, FrequencyType } from '../../types';
import { toPersianNumbers, speakPersian } from '../../utils/persian';
import { Pill, Clock, Calendar, Package, Plus, X, Sparkles, CheckCircle2, Camera, Image as ImageIcon } from 'lucide-react';
import { CylinderTimePicker } from '../common/CylinderTimePicker';

interface AddMedicationWizardProps {
  onAddMedication: (med: Medication) => void;
  onClose: () => void;
  initialName?: string;
  initialForm?: MedicationForm;
  initialDose?: string;
  initialTimes?: string[];
  initialInstructions?: string;
  isElderlyMode: boolean;
}

export const AddMedicationWizard: React.FC<AddMedicationWizardProps> = ({
  onAddMedication,
  onClose,
  initialName = '',
  initialForm = 'قرص',
  initialDose = '۱ عدد',
  initialTimes = ['۰۸:۰۰'],
  initialInstructions = '',
  isElderlyMode
}) => {
  const [name, setName] = useState(initialName);
  const [form, setForm] = useState<MedicationForm>(initialForm);
  const [dose, setDose] = useState(initialDose);
  const [frequency, setFrequency] = useState<FrequencyType>('هر روز');
  
  // Schedule times
  const [selectedTimes, setSelectedTimes] = useState<string[]>(initialTimes);
  const [cylinderTime, setCylinderTime] = useState('09:00');

  // Photo
  const [photoUrl, setPhotoUrl] = useState<string | undefined>(undefined);

  // Stock
  const [remainingCount, setRemainingCount] = useState(30);
  const [totalCount, setTotalCount] = useState(30);
  const [alertThreshold, setAlertThreshold] = useState(5);

  // Instructions / Notes
  const [instructions, setInstructions] = useState(initialInstructions);
  const [notes, setNotes] = useState('');

  const forms: { id: MedicationForm; label: string; emoji: string }[] = [
    { id: 'قرص', label: 'قرص (Pill)', emoji: '💊' },
    { id: 'شربت', label: 'شربت (Syrup)', emoji: '💧' },
    { id: 'آمپول', label: 'آمپول (Inject)', emoji: '💉' },
    { id: 'قطره', label: 'قطره (Drops)', emoji: '🧴' }
  ];

  const presetTimes: { id: TimeOfDay; label: string; time: string }[] = [
    { id: 'صبح', label: 'صبح (۰۸:۰۰)', time: '۰۸:۰۰' },
    { id: 'ظهر', label: 'ظهر (۱۴:۰۰)', time: '۱۴:۰۰' },
    { id: 'شب', label: 'شب (۲۱:۰۰)', time: '۲۱:۰۰' }
  ];

  const toggleTime = (timeStr: string) => {
    if (selectedTimes.includes(timeStr)) {
      if (selectedTimes.length > 1) {
        setSelectedTimes(selectedTimes.filter(t => t !== timeStr));
      }
    } else {
      setSelectedTimes([...selectedTimes, timeStr]);
    }
  };

  const handleSelectCylinderTime = (timeStr: string) => {
    if (!selectedTimes.includes(timeStr)) {
      setSelectedTimes([...selectedTimes, timeStr]);
    }
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPhotoUrl(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      alert('لطفاً نام دارو را وارد کنید');
      return;
    }

    const newMed: Medication = {
      id: 'med_' + Math.random().toString(36).substring(2, 9),
      name: name.trim(),
      form,
      dose: dose.trim() || '۱ عدد',
      times: selectedTimes.length > 0 ? selectedTimes : ['۰۸:۰۰'],
      frequency,
      remainingCount: Number(remainingCount) || 30,
      totalCount: Number(totalCount) || 30,
      alertThreshold: Number(alertThreshold) || 5,
      isActive: true,
      familyMemberId: 'me',
      notes: notes.trim() || 'ثبت شده توسط کاربر',
      instructions: instructions.trim() || 'مصرف طبق دستور پزشک',
      photoUrl,
      createdAt: new Date().toLocaleDateString('fa-IR')
    };

    onAddMedication(newMed);
    if (isElderlyMode) speakPersian(`داروی ${newMed.name} با موفقیت در داروتو ثبت شد.`);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-md flex items-center justify-center p-3 sm:p-4 overflow-y-auto animate-in fade-in duration-200">
      <div className="bg-white/85 dark:bg-slate-900/90 backdrop-blur-2xl border border-white/60 dark:border-slate-800 rounded-[40px] shadow-2xl w-full max-w-xl max-h-[90vh] overflow-y-auto p-6 sm:p-8 relative">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800 mb-6">
          <div className="flex items-center gap-2.5">
            <div className="p-2.5 bg-gradient-to-tr from-emerald-500 to-teal-600 text-white rounded-2xl shadow-md">
              <Plus className="w-6 h-6" />
            </div>
            <div>
              <h3 className={`font-black text-slate-800 dark:text-white ${isElderlyMode ? 'text-2xl' : 'text-lg sm:text-xl'}`}>
                افزودن سریع داروی جدید
              </h3>
              <span className="text-xs text-emerald-600 dark:text-emerald-400 font-bold flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5" />
                فرآیند هوشمند کمتر از ۳۰ ثانیه
              </span>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Wizard Form */}
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* STEP 1: Name & Form */}
          <div>
            <label className="block text-xs sm:text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">
              ۱. نام دارو (مثلاً آتورواستاتین یا ویتامین D):
            </label>
            <input
              type="text"
              required
              placeholder="نام دارو را تایپ کنید..."
              value={name}
              onChange={(e) => setName(e.target.value)}
              className={`w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl font-bold text-slate-800 dark:text-white focus:outline-none focus:border-emerald-500 transition-colors ${
                isElderlyMode ? 'text-xl py-4' : 'text-sm'
              }`}
            />
          </div>

          <div>
            <label className="block text-xs sm:text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">
              ۲. نوع دارو:
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {forms.map(f => (
                <button
                  type="button"
                  key={f.id}
                  onClick={() => setForm(f.id)}
                  className={`flex flex-col items-center justify-center p-3 rounded-2xl border transition-all ${
                    form === f.id
                      ? 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-500 text-emerald-700 dark:text-emerald-300 font-bold scale-105 shadow-sm'
                      : 'bg-white dark:bg-slate-800/80 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:bg-slate-50'
                  }`}
                >
                  <span className="text-2xl mb-1">{f.emoji}</span>
                  <span className={isElderlyMode ? 'text-base font-bold' : 'text-xs font-semibold'}>{f.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* STEP 2: Dose & Frequency */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs sm:text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">
                ۳. دوز مصرفی در هر نوبت:
              </label>
              <input
                type="text"
                value={dose}
                onChange={(e) => setDose(e.target.value)}
                placeholder="مثلاً: ۱ عدد یا ۵ میلی‌لیتر"
                className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs sm:text-sm font-medium text-slate-800 dark:text-white focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div>
              <label className="block text-xs sm:text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">
                ۴. الگوی تکرار:
              </label>
              <select
                value={frequency}
                onChange={(e) => setFrequency(e.target.value as FrequencyType)}
                className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs sm:text-sm font-bold text-slate-800 dark:text-white focus:outline-none focus:border-emerald-500"
              >
                <option value="هر روز">هر روز (Daily)</option>
                <option value="هر چند ساعت">هر چند ساعت (Intervals)</option>
                <option value="روزهای هفته">روزهای خاص هفته</option>
              </select>
            </div>
          </div>

          {/* STEP 3: Times (Cylinder Time Picker like Image 5) */}
          <div className="space-y-3">
            <label className="block text-xs sm:text-sm font-bold text-slate-700 dark:text-slate-300">
              ۵. انتخاب دقیق ساعت مصرف با سیلندر (چرخشی 3D):
            </label>
            
            {/* 3D Cylinder Time Picker Component */}
            <CylinderTimePicker
              initialTime="09:00"
              onChangeTime={(t) => setCylinderTime(t)}
              onSelectTime={handleSelectCylinderTime}
            />

            {/* Selected times display */}
            <div className="flex flex-wrap gap-2 mt-2">
              <span className="text-xs text-slate-500 font-bold self-center">نوبت‌های افزوده‌شده:</span>
              {selectedTimes.map(t => (
                <span key={t} className="bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 px-3.5 py-1.5 rounded-2xl text-xs font-bold flex items-center gap-1.5 border border-emerald-200/60 dark:border-emerald-800">
                  <Clock className="w-3.5 h-3.5" />
                  ساعت {toPersianNumbers(t)}
                  <button type="button" onClick={() => toggleTime(t)} className="text-rose-500 font-bold hover:text-rose-700 mr-1 p-0.5 rounded-full hover:bg-rose-100 dark:hover:bg-rose-950/50">×</button>
                </span>
              ))}
            </div>
          </div>

          {/* STEP 3.5: Medication Photo Upload / Camera Capture */}
          <div className="bg-slate-50 dark:bg-slate-800/80 p-4 rounded-3xl border border-slate-200 dark:border-slate-700 space-y-3">
            <label className="block text-xs sm:text-sm font-bold text-slate-700 dark:text-slate-300 flex items-center justify-between">
              <span className="flex items-center gap-2">
                <Camera className="w-4 h-4 text-teal-600 dark:text-teal-400" />
                <span>تصویر واقعی دارو (عکس از بسته یا قرص):</span>
              </span>
              <span className="text-[11px] text-teal-600 font-normal">نمایش در کارت یادآوری</span>
            </label>

            <div className="flex items-center gap-4">
              {photoUrl ? (
                <div className="relative w-24 h-24 rounded-2xl overflow-hidden border-2 border-teal-500 shadow-md shrink-0">
                  <img src={photoUrl} alt="عکس دارو" className="w-full h-full object-cover" />
                  <button
                    type="button"
                    onClick={() => setPhotoUrl(undefined)}
                    className="absolute top-1 right-1 p-1 bg-rose-500 text-white rounded-full shadow-sm"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              ) : (
                <label className="w-full flex flex-col items-center justify-center p-4 border-2 border-dashed border-slate-300 dark:border-slate-600 rounded-2xl hover:border-teal-500 cursor-pointer bg-white dark:bg-slate-700/50 transition-all text-center">
                  <Camera className="w-6 h-6 text-teal-500 mb-1" />
                  <span className="text-xs font-bold text-slate-700 dark:text-slate-200">
                    عکاسی از دارو یا انتخاب از گالری
                  </span>
                  <span className="text-[10px] text-slate-400">فرمت JPG یا PNG</span>
                  <input
                    type="file"
                    accept="image/*"
                    capture="environment"
                    onChange={handlePhotoUpload}
                    className="hidden"
                  />
                </label>
              )}
            </div>
          </div>

          {/* STEP 4: Inventory Alert Threshold */}
          <div className="bg-slate-50 dark:bg-slate-800/80 p-4 rounded-2xl border border-slate-200 dark:border-slate-700/80 space-y-3">
            <h4 className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
              <Package className="w-4 h-4 text-amber-500" />
              <span>۶. مدیریت موجودی و هشدار اتمام:</span>
            </h4>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-[11px] text-slate-500 mb-1">تعداد موجودی فعلی:</label>
                <input
                  type="number"
                  value={remainingCount}
                  onChange={(e) => {
                    setRemainingCount(Number(e.target.value));
                    setTotalCount(Number(e.target.value));
                  }}
                  className="w-full px-3 py-1.5 bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-xl text-xs font-bold text-center"
                />
              </div>
              <div>
                <label className="block text-[11px] text-slate-500 mb-1">هشدار وقتی رسید به:</label>
                <input
                  type="number"
                  value={alertThreshold}
                  onChange={(e) => setAlertThreshold(Number(e.target.value))}
                  className="w-full px-3 py-1.5 bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-xl text-xs font-bold text-center text-rose-600"
                />
              </div>
              <div className="col-span-2 sm:col-span-1 flex items-center justify-center">
                <span className="text-[11px] text-slate-400 italic">هنگام اتمام دارو، نوتیفیکیشن صادر می‌شود</span>
              </div>
            </div>
          </div>

          {/* Optional instructions / Notes */}
          <div>
            <label className="block text-xs sm:text-sm font-bold text-slate-700 dark:text-slate-300 mb-1">
              دستور مصرف (اختیاری):
            </label>
            <input
              type="text"
              placeholder="مثلاً: بعد از غذا با یک لیوان آب کامل"
              value={instructions}
              onChange={(e) => setInstructions(e.target.value)}
              className="w-full px-3.5 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-800 dark:text-white"
            />
          </div>

          {/* Buttons */}
          <div className="flex items-center gap-3 pt-3 border-t border-slate-100 dark:border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="w-1/3 py-3 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-bold rounded-2xl transition-colors text-xs sm:text-sm"
            >
              انصراف
            </button>
            <button
              type="submit"
              className="w-2/3 py-3.5 bg-gradient-to-r from-emerald-600 via-teal-500 to-blue-600 hover:from-emerald-700 hover:to-blue-700 text-white font-black rounded-2xl shadow-xl shadow-emerald-500/25 transition-all transform hover:scale-[1.02] active:scale-95 text-sm sm:text-base flex items-center justify-center gap-2"
            >
              <CheckCircle2 className="w-5 h-5" />
              <span>ثبت نهایی دارو در داروتو</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
