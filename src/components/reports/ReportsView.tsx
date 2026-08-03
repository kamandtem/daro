import React from 'react';
import { Medication, DoseLog } from '../../types';
import { toPersianNumbers, PERSIAN_WEEKDAYS } from '../../utils/persian';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, AreaChart, Area, CartesianGrid } from 'recharts';
import { BarChart3, Calendar } from 'lucide-react';

interface ReportsViewProps {
  medications: Medication[];
  logs: DoseLog[];
}

export const ReportsView: React.FC<ReportsViewProps> = ({ medications, logs }) => {
  const activeMeds = medications.filter(m => m.isActive);
  const totalMeds = activeMeds.length;

  const todayStr = new Date().toISOString().split('T')[0];
  const todayLogs = logs.filter(l => l.date === todayStr);
  const takenToday = todayLogs.filter(l => l.status === 'taken').length;
  const todayAdherence = totalMeds > 0 ? Math.min(100, Math.round((takenToday / totalMeds) * 100)) : 0;

  // Real per-day adherence for the current calendar week (Saturday through Friday,
  // the week containing today), built strictly from the user's own dose logs
  // (grouped by their actual `date` field) — days with no logged doses correctly
  // show 0%, nothing here is simulated/decorative.
  // JS getDay(): 0=Sunday..6=Saturday → Persian week index: 0=Saturday..6=Friday
  const today = new Date();
  const todayPersianIndex = (today.getDay() + 1) % 7;
  const saturday = new Date(today);
  saturday.setDate(today.getDate() - todayPersianIndex);

  const weeklyData = Array.from({ length: 7 }, (_, i) => {
    // The chart draws items left-to-right in array order. So that a right-to-left
    // (RTL) reader sees Saturday first and Friday last, index 0 here must be Friday
    // (drawn at the chart's left edge) and index 6 must be Saturday (drawn at the
    // chart's right edge) — i.e. weekday offset = 6 - i.
    const weekdayOffset = 6 - i;
    const d = new Date(saturday);
    d.setDate(saturday.getDate() + weekdayOffset);
    const dateStr = d.toISOString().split('T')[0];
    const dayLogs = logs.filter(l => l.date === dateStr);
    const dayTaken = dayLogs.filter(l => l.status === 'taken').length;
    // Prefer today's active-medication count as the expected-doses denominator;
    // for other days (where the medication list may have since changed) fall back
    // to however many doses were actually logged that day.
    const dayExpected = totalMeds > 0 ? totalMeds : dayLogs.length;
    const rate = dayExpected > 0 ? Math.min(100, Math.round((dayTaken / dayExpected) * 100)) : 0;
    return {
      name: PERSIAN_WEEKDAYS[weekdayOffset],
      adherence: rate,
      taken: dayTaken,
      total: dayExpected
    };
  });

  return (
    <div className="w-full max-w-3xl mx-auto py-4 px-3 sm:px-4 pb-24 space-y-6">
      {/* Top Banner */}
      <div className="flex flex-col items-center text-center gap-3">
        <div>
          <h2 className="font-black text-slate-800 dark:text-slate-100 flex items-center justify-center gap-2 text-xl sm:text-2xl">
            <BarChart3 className="w-6 h-6 text-purple-600 dark:text-purple-400" />
            <span>گزارشات و تاریخچه مصرف</span>
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            مشاهده نمودار پایبندی به درمان، آمار مصرف روزانه و وضعیت منظم بودن
          </p>
        </div>
      </div>

      {/* TODAY SUMMARY HERO CARD */}
      <div className="bg-gradient-to-tr from-emerald-600 via-teal-600 to-blue-700 rounded-[32px] p-6 sm:p-8 text-white shadow-xl shadow-emerald-500/20 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-64 h-64 bg-white/10 rounded-full blur-3xl pointer-events-none" />

        <div className="z-10 relative text-center">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/20 backdrop-blur-md text-xs font-bold mb-3">
            <Calendar className="w-3.5 h-3.5" />
            وضعیت مصرف امروز
          </span>
          <h3 className="font-black tracking-tight mb-4 text-2xl sm:text-3xl">
            امروز: {toPersianNumbers(takenToday)} از {toPersianNumbers(totalMeds)} مصرف شد ✅
          </h3>

          {/* Same progress-bar pattern used in the notification panel */}
          <div className="text-right">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-xs sm:text-sm font-bold text-slate-100">
                پیشرفت امروز
              </span>
              <span className="text-sm sm:text-base font-black text-emerald-200">
                {toPersianNumbers(todayAdherence)}٪
              </span>
            </div>
            <div className="w-full h-2.5 bg-white/20 rounded-full overflow-hidden">
              <div
                className="h-full bg-white rounded-full transition-all duration-500"
                style={{ width: `${todayAdherence}%` }}
              />
            </div>
            <p className="text-[11px] text-slate-100/90 font-medium mt-1.5">
              {toPersianNumbers(takenToday)} از {toPersianNumbers(totalMeds)} نوبت مصرف شده
            </p>
          </div>
        </div>
      </div>

      {/* WEEKLY RECHARTS BAR CHART */}
      <div className="bg-white/40 dark:bg-slate-900/50 backdrop-blur-xl rounded-[32px] p-6 border border-white/50 dark:border-slate-700/50 shadow-xl">
        <div className="flex items-center justify-between mb-6">
          <h3 className="font-black text-slate-800 dark:text-slate-100 text-base sm:text-lg flex items-center gap-2">
            <span>📊 نمودار پایبندی به مصرف در هفته جاری</span>
          </h3>
          <span className="text-xs font-bold text-emerald-600 bg-emerald-50 dark:bg-emerald-950/50 px-3 py-1 rounded-full">
            هدف استاندارد: بالای ۹۰٪
          </span>
        </div>

        <div className="h-64 sm:h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={weeklyData} margin={{ top: 10, right: 10, left: 10, bottom: 0 }} accessibilityLayer={false}>
              <CartesianGrid strokeDasharray="3 3" stroke="#cbd5e1" opacity={0.3} vertical={false} />
              <XAxis
                dataKey="name"
                interval={0}
                tick={{ fontSize: 10, fill: '#64748b', fontFamily: 'Vazirmatn' }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                domain={[0, 100]}
                tick={{ fontSize: 12, fill: '#64748b', fontFamily: 'Vazirmatn' }}
                tickFormatter={(val) => `${toPersianNumbers(val)}٪`}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#0f172a',
                  color: '#f8fafc',
                  borderRadius: '16px',
                  border: 'none',
                  fontFamily: 'Vazirmatn',
                  fontSize: '13px',
                  boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.3)'
                }}
                formatter={(value: any) => [`${toPersianNumbers(value)}٪`, 'پایبندی روزانه']}
                labelStyle={{ fontWeight: 'bold', color: '#38bdf8', marginBottom: '4px' }}
              />
              <Bar
                dataKey="adherence"
                fill="#10b981"
                radius={[12, 12, 0, 0]}
                barSize={32}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* WEEKLY AREA CHART */}
      <div className="bg-white/40 dark:bg-slate-900/50 backdrop-blur-xl rounded-[32px] p-6 border border-white/50 dark:border-slate-700/50 shadow-xl">
        <h3 className="font-black text-slate-800 dark:text-slate-100 text-base sm:text-lg mb-4">
          📈 روند ثبات و نظم در مصرف داروها
        </h3>
        <div className="h-48 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={weeklyData} margin={{ top: 10, right: 10, left: 10, bottom: 0 }} accessibilityLayer={false}>
              <CartesianGrid strokeDasharray="3 3" stroke="#cbd5e1" opacity={0.2} />
              <XAxis dataKey="name" interval={0} tick={{ fontSize: 9, fill: '#64748b', fontFamily: 'Vazirmatn' }} axisLine={false} tickLine={false} />
              <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
              <Tooltip formatter={(val: any) => [`${toPersianNumbers(val)}٪`, 'ثبات']} />
              <Area type="monotone" dataKey="adherence" stroke="#3b82f6" strokeWidth={3} fill="#3b82f6" fillOpacity={0.15} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};
