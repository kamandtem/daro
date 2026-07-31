import React, { useState, useEffect, useRef } from 'react';
import { Medication, MedicationForm, FrequencyType } from '../../types';
import { toPersianNumbers, toEnglishNumbers, speakPersian } from '../../utils/persian';
import { Pill, Clock, Package, Plus, X, CheckCircle2, Camera, ChevronDown, Check, Pencil } from 'lucide-react';
import { CylinderTimePicker } from '../common/CylinderTimePicker';
import { WheelPicker, WheelPickerItem } from '../common/WheelPicker';

interface AddMedicationWizardProps {
  onAddMedication: (med: Medication) => void;
  onUpdateMedication?: (med: Medication) => void;
  onClose: () => void;
  editMedication?: Medication;
  initialName?: string;
  initialForm?: MedicationForm;
  initialDose?: string;
  initialTimes?: string[];
  initialInstructions?: string;
  isElderlyMode: boolean;
}

type DoseType = 'count' | 'ml';

const spoonLabel = (ml: number): string => {
  const spoons = Math.round(ml / 5);
  return `${toPersianNumbers(spoons)} قاشق مرباخوری`;
};

// Best-effort parse of a free-form dose string (e.g. "۲ عدد" or "۵ میلی‌لیتر(cc) - ...")
// back into the wizard's structured dose type/value, used when opening the wizard to edit a medication.
const parseDoseForEdit = (doseStr: string): { doseType: DoseType; countValue: number; mlValue: number } => {
  const en = toEnglishNumbers(doseStr);
  const mlMatch = en.match(/(\d+(?:\.\d+)?)\s*(?:میلی‌لیتر|ml|cc)/i);
  if (mlMatch) {
    const val = Math.round(Number(mlMatch[1]));
    const options = [5, 10, 15, 20];
    const nearest = options.reduce((a, b) => (Math.abs(b - val) < Math.abs(a - val) ? b : a));
    return { doseType: 'ml', countValue: 1, mlValue: nearest };
  }
  const countMatch = en.match(/(\d+)\s*(?:عدد|قرص|پرل|قطره)/);
  if (countMatch) {
    const val = Math.min(10, Math.max(0, Number(countMatch[1])));
    return { doseType: 'count', countValue: val, mlValue: 5 };
  }
  return { doseType: 'count', countValue: 1, mlValue: 5 };
};

export const AddMedicationWizard: React.FC<AddMedicationWizardProps> = ({
  onAddMedication,
  onUpdateMedication,
  onClose,
  editMedication,
  initialName = '',
  initialForm = 'قرص',
  initialTimes = ['۰۸:۰۰'],
  initialInstructions = '',
  isElderlyMode
}) => {
  const isEditing = !!editMedication;
  const parsedDose = editMedication ? parseDoseForEdit(editMedication.dose) : null;

  const [name, setName] = useState(editMedication?.name ?? initialName);
  const [form, setForm] = useState<MedicationForm>(editMedication?.form ?? initialForm);
  const [frequency, setFrequency] = useState<FrequencyType>(editMedication?.frequency ?? 'هر روز');
  const [isFrequencyOpen, setIsFrequencyOpen] = useState(false);
  const frequencyRef = useRef<HTMLDivElement>(null);

  // Dose
  const [doseType, setDoseType] = useState<DoseType>(parsedDose?.doseType ?? 'count');
  const [countValue, setCountValue] = useState<number>(parsedDose?.countValue ?? 1);
  const [mlValue, setMlValue] = useState<number>(parsedDose?.mlValue ?? 5);

  // Schedule times
  const [selectedTimes, setSelectedTimes] = useState<string[]>(editMedication?.times ?? initialTimes);

  // Photo
  const [photoUrl, setPhotoUrl] = useState<string | undefined>(editMedication?.photoUrl);

  // Stock
  const [remainingCount, setRemainingCount] = useState(editMedication?.remainingCount ?? 30);
  const [totalCount, setTotalCount] = useState(editMedication?.totalCount ?? 30);
  const [alertThreshold, setAlertThreshold] = useState(editMedication?.alertThreshold ?? 5);

  // Instructions / Notes
  const [instructions, setInstructions] = useState(editMedication?.instructions ?? initialInstructions);
  const [notes, setNotes] = useState(editMedication?.notes ?? '');

  // Keep dose type in sync with the selected medication form
  useEffect(() => {
    if (form === 'شربت') {
      setDoseType('ml');
    } else {
      setDoseType('count');
    }
  }, [form]);

  // Close frequency dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (frequencyRef.current && !frequencyRef.current.contains(e.target as Node)) {
        setIsFrequencyOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const forms: { id: MedicationForm; label: string; emoji: string }[] = [
    { id: 'قرص', label: 'قرص', emoji: '💊' },
    { id: 'شربت', label: 'شربت', emoji: '💧' },
    { id: 'آمپول', label: 'آمپول', emoji: '💉' },
    { id: 'قطره', label: 'قطره', emoji: '🧴' }
  ];

  const frequencyOptions: { id: FrequencyType; label: string }[] = [
    { id: 'هر روز', label: 'هر روز' },
    { id: 'هر چند ساعت', label: 'هر چند ساعت' },
    { id: 'روزهای هفته', label: 'روزهای خاص هفته' }
  ];

  const countItems: WheelPickerItem[] = Array.from({ length: 11 }, (_, i) => ({
    value: i,
    label: toPersianNumbers(i)
  }));

  const mlItems: WheelPickerItem[] = [5, 10, 15, 20].map(v => ({
    value: v,
    label: `${toPersianNumbers(v)} میلی‌لیتر(cc)`,
    sublabel: spoonLabel(v)
  }));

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

    const doseText = doseType === 'ml'
      ? `${toPersianNumbers(mlValue)} میلی‌لیتر(cc) - ${spoonLabel(mlValue)}`
      : `${toPersianNumbers(countValue)} عدد`;

    if (isEditing && editMedication) {
      const updatedMed: Medication = {
        ...editMedication,
        name: name.trim(),
        form,
        dose: doseText,
        times: selectedTimes.length > 0 ? selectedTimes : ['۰۸:۰۰'],
        frequency,
        remainingCount: Number(remainingCount) || 0,
        totalCount: Number(totalCount) || 0,
        alertThreshold: Number(alertThreshold) || 5,
        notes: notes.trim() || editMedication.notes,
        instructions: instructions.trim() || editMedication.instructions,
        photoUrl
      };
      onUpdateMedication?.(updatedMed);
      if (isElderlyMode) speakPersian(`داروی ${updatedMed.name} با موفقیت ویرایش شد.`);
      onClose();
      return;
    }

    const newMed: Medication = {
      id: 'med_' + Math.random().toString(36).substring(2, 9),
      name: name.trim(),
      form,
      dose: doseText,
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
      <div className="bg-white/85 dark:bg-slate-900/90 backdrop-blur-2xl border border-white/60 dark:border-slate-800 rounded-[40px] shadow-2xl w-full max-w-xl max-h-[90vh] overflow-hidden relative flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-6 sm:px-8 pt-6 sm:pt-8 pb-4 border-b border-slate-100 dark:border-slate-800 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="p-2.5 bg-gradient-to-tr from-emerald-500 to-teal-600 text-white rounded-2xl shadow-md">
              {isEditing ? <Pencil className="w-6 h-6" /> : <Plus className="w-6 h-6" />}
            </div>
            <h3 className={`font-black text-slate-800 dark:text-white ${isElderlyMode ? 'text-2xl' : 'text-lg sm:text-xl'}`}>
              {isEditing ? 'ویرایش دارو' : 'افزودن دارو'}
            </h3>
          </div>

          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Scrollable body (contained within rounded corners) */}
        <div className="overflow-y-auto px-6 sm:px-8 py-6">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* STEP 1: Name & Form */}
            <div>
              <label className="block text-xs sm:text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">
                ۱. نام دارو:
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
                    <span className="text-base mb-1">{f.emoji}</span>
                    <span className={isElderlyMode ? 'text-base font-bold' : 'text-xs font-semibold'}>{f.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* STEP 2: Dose */}
            <div>
              <label className="block text-xs sm:text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">
                ۳. دوز مصرفی در هر نوبت:
              </label>

              {/* Dose type toggle buttons */}
              <div className="grid grid-cols-2 gap-2.5 mb-3">
                <button
                  type="button"
                  disabled={doseType !== 'count'}
                  onClick={() => setDoseType('count')}
                  className={`py-2.5 rounded-2xl text-xs sm:text-sm font-bold border transition-all flex items-center justify-center gap-1.5 ${
                    doseType === 'count'
                      ? 'bg-gradient-to-tr from-teal-500 to-emerald-500 text-white border-transparent shadow-md'
                      : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-400 opacity-50 cursor-not-allowed'
                  }`}
                >
                  <Pill className="w-4 h-4" />
                  <span>... عدد</span>
                </button>
                <button
                  type="button"
                  disabled={doseType !== 'ml'}
                  onClick={() => setDoseType('ml')}
                  className={`py-2.5 rounded-2xl text-xs sm:text-sm font-bold border transition-all flex items-center justify-center gap-1.5 ${
                    doseType === 'ml'
                      ? 'bg-gradient-to-tr from-teal-500 to-emerald-500 text-white border-transparent shadow-md'
                      : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-400 opacity-50 cursor-not-allowed'
                  }`}
                >
                  <span>...میلی‌لیتر(cc)</span>
                </button>
              </div>

              {/* Rotating cylinder dose picker */}
              <div className="bg-slate-50/80 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700/80 rounded-3xl p-3 shadow-inner flex items-center justify-center">
                {doseType === 'count' ? (
                  <WheelPicker items={countItems} value={countValue} onChange={setCountValue} loop={false} />
                ) : (
                  <WheelPicker items={mlItems} value={mlValue} onChange={setMlValue} loop={false} />
                )}
              </div>
            </div>

            {/* STEP: Frequency (custom styled dropdown) */}
            <div>
              <label className="block text-xs sm:text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">
                ۴. الگوی تکرار:
              </label>
              <div className="relative" ref={frequencyRef}>
                <button
                  type="button"
                  onClick={() => setIsFrequencyOpen(o => !o)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs sm:text-sm font-bold text-slate-800 dark:text-white focus:outline-none focus:border-emerald-500 flex items-center justify-between gap-2 transition-colors"
                >
                  <span>{frequencyOptions.find(f => f.id === frequency)?.label}</span>
                  <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform duration-300 ${isFrequencyOpen ? 'rotate-180' : ''}`} />
                </button>

                {isFrequencyOpen && (
                  <div className="absolute z-20 mt-2 w-full bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl border border-slate-200 dark:border-slate-700 rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150 origin-top">
                    {frequencyOptions.map(opt => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => {
                          setFrequency(opt.id);
                          setIsFrequencyOpen(false);
                        }}
                        className={`w-full flex items-center justify-between gap-2 px-4 py-3 text-xs sm:text-sm font-bold transition-colors ${
                          frequency === opt.id
                            ? 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300'
                            : 'text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                        }`}
                      >
                        <span>{opt.label}</span>
                        {frequency === opt.id && <Check className="w-4 h-4" />}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* STEP 3: Times (Cylinder Time Picker) */}
            <div className="space-y-3">
              <label className="block text-xs sm:text-sm font-bold text-slate-700 dark:text-slate-300">
                ساعت دقیق مصرف دارو
              </label>

              {/* 3D Cylinder Time Picker Component */}
              <CylinderTimePicker
                initialTime="09:00"
                onChangeTime={() => {}}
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
                  <span>تصویر واقعی دارو:</span>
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
                <span>۵. مدیریت موجودی و هشدار اتمام:</span>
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
                <span>{isEditing ? 'ذخیره تغییرات دارو' : 'ثبت نهایی دارو در داروتو'}</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
