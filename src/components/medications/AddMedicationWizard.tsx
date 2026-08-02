import React, { useState, useEffect, useRef } from 'react';
import { Medication, MedicationForm, FrequencyType } from '../../types';
import { toPersianNumbers, toEnglishNumbers } from '../../utils/persian';
import { Pill, Droplet, Syringe, Pipette, Package, Plus, X, CheckCircle2, Camera, ChevronDown, Check, Pencil } from 'lucide-react';
import { CylinderTimePicker, computeIntervalTimes, computeWeekdaySchedule } from '../common/CylinderTimePicker';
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
  initialTimes = [],
  initialInstructions = ''
}) => {
  const isEditing = !!editMedication;
  const parsedDose = editMedication ? parseDoseForEdit(editMedication.dose) : null;

  const [name, setName] = useState(editMedication?.name ?? initialName);
  const [form, setForm] = useState<MedicationForm>(editMedication?.form ?? initialForm);
  const [frequency, setFrequency] = useState<FrequencyType>(editMedication?.frequency ?? 'هر چند ساعت');
  const [isFrequencyOpen, setIsFrequencyOpen] = useState(false);
  const frequencyRef = useRef<HTMLDivElement>(null);

  // Repeat pattern fine-tuning (used by the "هر چند ساعت" / "روزهای هفته" schedule modes)
  const [intervalHours, setIntervalHours] = useState<number>(editMedication?.customIntervalHours ?? 8);
  const [intervalDays, setIntervalDays] = useState<number>(1);

  // Dose
  const [doseType, setDoseType] = useState<DoseType>(parsedDose?.doseType ?? 'count');
  const [countValue, setCountValue] = useState<number>(parsedDose?.countValue ?? 1);
  const [mlValue, setMlValue] = useState<number>(parsedDose?.mlValue ?? 5);

  // Schedule times
  const [selectedTimes, setSelectedTimes] = useState<string[]>(editMedication?.times ?? initialTimes);
  const [timeError, setTimeError] = useState(false);
  const [scheduleStartAt, setScheduleStartAt] = useState<string | undefined>(editMedication?.scheduleStartAt);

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

  const forms: { id: MedicationForm; label: string; icon: React.ElementType }[] = [
    { id: 'قرص', label: 'قرص', icon: Pill },
    { id: 'شربت', label: 'شربت', icon: Droplet },
    { id: 'آمپول', label: 'آمپول', icon: Syringe },
    { id: 'قطره', label: 'قطره', icon: Pipette }
  ];

  const frequencyOptions: { id: FrequencyType; label: string }[] = [
    { id: 'هر چند ساعت', label: 'هر چند ساعت' },
    { id: 'هر روز', label: 'هر روز' },
    { id: 'روزهای هفته', label: 'روزهای خاص هفته' }
  ];

  const countItems: WheelPickerItem[] = Array.from({ length: 11 }, (_, i) => ({
    value: i,
    label: toPersianNumbers(i)
  }));

  const mlItems: WheelPickerItem[] = [5, 10, 15, 20].map(v => ({
    value: v,
    label: toPersianNumbers(v),
    unit: 'میلی‌لیتر(cc)',
    sublabel: spoonLabel(v)
  }));

  const addSelectedTime = (timeStr: string) => {
    setSelectedTimes(prev => (prev.includes(timeStr) ? prev : [...prev, timeStr]));
    setTimeError(false);
  };

  const removeSelectedTime = (timeStr: string) => {
    setSelectedTimes(prev => (prev.length > 1 ? prev.filter(t => t !== timeStr) : prev));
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

    // 'هر چند ساعت' computes its times automatically; the other two modes need at
    // least one time explicitly added via the "افزودن این زمان" button — otherwise
    // there is nothing real to save (no more silent ۰۸:۰۰ fallback).
    if (frequency !== 'هر چند ساعت' && selectedTimes.length === 0) {
      setTimeError(true);
      return;
    }

    const doseText = doseType === 'ml'
      ? `${toPersianNumbers(mlValue)} میلی‌لیتر(cc) - ${spoonLabel(mlValue)}`
      : `${toPersianNumbers(countValue)} عدد`;

    // Derive the actual clock times / weekdays to store from the selected repeat pattern
    const computedTimes = frequency === 'هر چند ساعت'
      ? computeIntervalTimes(intervalHours)
      : selectedTimes;

    const computedSelectedDays = frequency === 'روزهای هفته'
      ? computeWeekdaySchedule(intervalDays).allDays
      : undefined;

    const computedIntervalHours = frequency === 'هر چند ساعت' ? intervalHours : undefined;

    if (isEditing && editMedication) {
      const updatedMed: Medication = {
        ...editMedication,
        name: name.trim(),
        form,
        dose: doseText,
        times: computedTimes,
        frequency,
        customIntervalHours: computedIntervalHours,
        selectedDays: computedSelectedDays ?? editMedication.selectedDays,
        remainingCount: Number(remainingCount) || 0,
        totalCount: Number(totalCount) || 0,
        alertThreshold: Number(alertThreshold) || 5,
        notes: notes.trim() || editMedication.notes,
        instructions: instructions.trim() || editMedication.instructions,
        photoUrl,
        scheduleStartAt
      };
      onUpdateMedication?.(updatedMed);
      onClose();
      return;
    }

    const newMed: Medication = {
      id: 'med_' + Math.random().toString(36).substring(2, 9),
      name: name.trim(),
      form,
      dose: doseText,
      times: computedTimes,
      frequency,
      customIntervalHours: computedIntervalHours,
      selectedDays: computedSelectedDays,
      remainingCount: Number(remainingCount) || 30,
      totalCount: Number(totalCount) || 30,
      alertThreshold: Number(alertThreshold) || 5,
      isActive: true,
      familyMemberId: 'me',
      notes: notes.trim() || 'ثبت شده توسط کاربر',
      instructions: instructions.trim() || 'مصرف طبق دستور پزشک',
      photoUrl,
      createdAt: new Date().toLocaleDateString('fa-IR'),
      scheduleStartAt
    };

    onAddMedication(newMed);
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
            <h3 className="font-black text-slate-800 dark:text-white text-lg sm:text-xl">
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
                className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl font-bold text-slate-800 dark:text-white focus:outline-none focus:border-emerald-500 transition-colors text-sm"
              />
            </div>

            <div>
              <label className="block text-xs sm:text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">
                ۲. نوع دارو:
              </label>
              <div className="grid grid-cols-4 gap-2">
                {forms.map(f => {
                  const Icon = f.icon;
                  const isActive = form === f.id;
                  return (
                    <button
                      type="button"
                      key={f.id}
                      onClick={() => setForm(f.id)}
                      className={`flex flex-col items-center justify-center gap-1 py-2 rounded-xl border transition-all ${
                        isActive
                          ? 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-500 text-emerald-700 dark:text-emerald-300 font-bold shadow-sm'
                          : 'bg-white dark:bg-slate-800/80 border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:bg-slate-50'
                      }`}
                    >
                      <Icon className="w-4 h-4" strokeWidth={2.25} />
                      <span className="text-[11px] font-semibold">{f.label}</span>
                    </button>
                  );
                })}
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

            {/* STEP 3: Times (frequency-aware schedule picker) */}
            <div className="space-y-3">
              <label className="block text-xs sm:text-sm font-bold text-slate-700 dark:text-slate-300">
                {frequency === 'هر روز'
                  ? 'ساعت دقیق مصرف دارو'
                  : frequency === 'هر چند ساعت'
                    ? 'فاصلهٔ زمانی مصرف'
                    : 'فاصلهٔ روزهای مصرف'}
              </label>

              <CylinderTimePicker
                frequency={frequency}
                selectedTimes={selectedTimes}
                onAddTime={addSelectedTime}
                onRemoveTime={removeSelectedTime}
                intervalHours={intervalHours}
                onChangeIntervalHours={setIntervalHours}
                intervalDays={intervalDays}
                onChangeIntervalDays={setIntervalDays}
              />

              {timeError && (
                <p className="text-xs font-bold text-rose-600 dark:text-rose-400 text-center">
                  لطفاً حداقل یک ساعت مصرف را انتخاب و با دکمهٔ «افزودن این زمان» ثبت کنید.
                </p>
              )}

              <button
                type="button"
                onClick={() => setScheduleStartAt(new Date().toISOString())}
                className={`w-full flex items-center justify-center gap-2 py-2.5 rounded-2xl text-xs font-bold border transition-all ${
                  scheduleStartAt
                    ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-300 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300'
                    : 'bg-white dark:bg-slate-800/80 border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:bg-slate-50'
                }`}
              >
                {scheduleStartAt ? (
                  <>
                    <CheckCircle2 className="w-4 h-4" />
                    زمان‌بندی از هم‌اکنون آغاز شد
                  </>
                ) : (
                  'شروع زمان‌بندی از هم‌اکنون آغاز شود'
                )}
              </button>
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
                    min={0}
                    value={remainingCount}
                    onChange={(e) => {
                      const v = Number(e.target.value);
                      setRemainingCount(v);
                      // Keep the "X از Y" total at least as large as what's remaining,
                      // without overwriting a larger total the user already set.
                      setTotalCount(prev => Math.max(prev, v));
                    }}
                    className="w-full px-3 py-1.5 bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-xl text-xs font-bold text-center"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-slate-500 mb-1">تعداد کل بسته/نسخه:</label>
                  <input
                    type="number"
                    min={0}
                    value={totalCount}
                    onChange={(e) => setTotalCount(Number(e.target.value))}
                    className="w-full px-3 py-1.5 bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-xl text-xs font-bold text-center"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-slate-500 mb-1">هشدار وقتی رسید به:</label>
                  <input
                    type="number"
                    min={0}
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
