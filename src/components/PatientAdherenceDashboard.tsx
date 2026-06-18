import React, { useState, useMemo } from 'react';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  ReferenceLine
} from 'recharts';
import { 
  TrendingUp, 
  Calendar, 
  CheckCircle, 
  AlertCircle, 
  Award, 
  UserCheck, 
  Sliders, 
  Check, 
  Info, 
  ShieldAlert,
  ArrowRight
} from 'lucide-react';
import { AdherenceLog, Prescription, User } from '../types';

interface PatientAdherenceDashboardProps {
  currentUser: User;
  prescriptions: Prescription[];
  adherenceLogs: AdherenceLog[];
  language: 'en' | 'hi';
}

export default function PatientAdherenceDashboard({
  currentUser,
  prescriptions,
  adherenceLogs,
  language
}: PatientAdherenceDashboardProps) {
  const [timeRange, setTimeRange] = useState<7 | 14 | 30>(7);

  // Translating dashboard copy based on active language
  const t = useMemo(() => {
    return {
      title: language === 'hi' ? 'दवा सेवन एवं अनुपालन रुझान' : 'Treatment Adherence Trends',
      subtitle: language === 'hi' ? 'आपके स्वास्थ्य सुधार और नियमितता का डिजिटल चार्ट' : 'Interactive DOTS compliance dashboard and diagnostic line trend',
      filterLabel: language === 'hi' ? 'समय अवधि:' : 'Time Period:',
      days7: language === 'hi' ? 'पिछले ७ दिन' : 'Last 7 Days',
      days14: language === 'hi' ? 'पिछले १४ दिन' : 'Last 14 Days',
      days30: language === 'hi' ? 'पिछले ३० दिन' : 'Last 30 Days',
      complianceScore: language === 'hi' ? 'कुल अनुपालन स्कोर' : 'Overall Compliance',
      streaks: language === 'hi' ? 'लगातार दवा सेवन' : 'Intake Streak',
      dotsScore: language === 'hi' ? 'स्वास्थ्य कार्यकर्ता प्रमाणित' : 'DOTS Verified Ratio',
      loggedToday: language === 'hi' ? 'आज की दवा दर्ज' : 'Doses Taken Today',
      chartYAxis: language === 'hi' ? 'अनुपालन प्रतिशत' : 'Adherence Rate %',
      activeStatus: language === 'hi' ? 'सक्रिय मार्गदर्शन' : 'Guidelines Active',
      levelExcellent: language === 'hi' ? 'उत्कृष्ट संकल्प! (८५%+)' : 'Excellent Discipline (85%+)',
      levelWarning: language === 'hi' ? 'सुधार की आवश्यकता है (<८५%)' : 'Needs Improvement (<85%)',
      tipTitle: language === 'hi' ? 'चिकित्सीय सलाह और सुझाव' : 'Clinical Recommendations',
      tipExcellent: language === 'hi' ? 'आप बहुत बढ़िया काम कर रहे हैं! दवा का सही समय पर सेवन आपके शरीर को संक्रमण से पूरी सुरक्षा दे रहा है।' : 'Outstanding work! Sticking strictly to your daily hours builds reliable baseline concentration of medicine in your blood to fully counter infections.',
      tipWarning: language === 'hi' ? 'कुछ खुराकें छूटी हुई दिख रही हैं। कृपया अपने आशा कार्यकर्ता (Meena Das) से संपर्क करें और समय पर दवा लें।' : 'Some doses appear delayed or unlogged. Set a recurring mobile alarm or coordinate directly with your community worker for timely DOTS checks.',
      streakDays: language === 'hi' ? 'दिन लगातार' : 'Days Streak',
      noPrescription: language === 'hi' ? 'इस अवधि के लिए कोई दवा शेड्यूल नहीं मिली।' : 'No prescriptions active during this timeline.',
      idealTarget: language === 'hi' ? 'आदर्श लक्ष्य (९०%)' : 'Ideal Target (90%)'
    };
  }, [language]);

  // Active prescriptions for this patient
  const myPrescriptions = useMemo(() => {
    return prescriptions.filter(p => p.patientId === currentUser.id);
  }, [prescriptions, currentUser.id]);

  // Helper to parse dates and calculate active schedules on each date
  const trendData = useMemo(() => {
    const data: Array<{
      dateLabel: string;
      rawDate: string;
      adherenceRate: number;
      taken: number;
      scheduled: number;
    }> = [];

    const now = new Date();
    // Generate dates backwards from today
    for (let i = timeRange - 1; i >= 0; i--) {
      const d = new Date(now.getTime() - i * 24 * 3600000);
      const dateStr = d.toISOString().split('T')[0];

      // Format clean user-friendly labels (e.g. "Jun 16")
      const options: Intl.DateTimeFormatOptions = { month: 'short', day: 'numeric' };
      const formattedLabel = language === 'hi'
        ? d.toLocaleDateString('hi-IN', options)
        : d.toLocaleDateString('en-US', options);

      // 1. Find logs on this date for this user
      const logsOnDate = adherenceLogs.filter(
        l => l.patientId === currentUser.id && l.date === dateStr
      );
      const takenOnDay = logsOnDate.filter(l => l.taken).length;

      // 2. Count scheduled doses on this date from patient's prescriptions
      let scheduledOnDay = 0;
      myPrescriptions.forEach(rx => {
        // Parse prescription start and end dates
        const rxStartDate = new Date(rx.date);
        // Extract days duration
        let durationDays = 5; // default fallback
        const parsedDur = parseInt(rx.duration);
        if (!isNaN(parsedDur)) {
          durationDays = parsedDur;
        }

        const rxEndDate = new Date(rxStartDate.getTime() + (durationDays - 1) * 24 * 3600000);
        
        // Reset times so we compare purely the date segments
        const checkDate = new Date(dateStr);
        const startCompare = new Date(rx.date);
        const endCompare = new Date(rxEndDate.toISOString().split('T')[0]);

        if (checkDate >= startCompare && checkDate <= endCompare) {
          // Add doses based on medicine frequency rules
          rx.medicines.forEach(med => {
            const freq = med.frequency.toLowerCase();
            if (freq.includes('thrice') || freq.includes('three') || freq.includes('tid')) {
              scheduledOnDay += 3;
            } else if (freq.includes('twice') || freq.includes('two') || freq.includes('bid')) {
              scheduledOnDay += 2;
            } else {
              scheduledOnDay += 1; // Once daily by default
            }
          });
        }
      });

      // Adjust in case logs exist but scheduled count is not matched correctly
      if (logsOnDate.length > scheduledOnDay) {
        scheduledOnDay = logsOnDate.length;
      }

      // If scheduled is 0 but they logged taking something (or had a past prescription), give a default
      let finalAdherence = 0;
      if (scheduledOnDay > 0) {
        finalAdherence = Math.round((takenOnDay / scheduledOnDay) * 100);
      } else if (takenOnDay > 0) {
        scheduledOnDay = takenOnDay;
        finalAdherence = 100;
      } else {
        // No prescriptions active and no logs, we omit or set as 0
        scheduledOnDay = 0;
        finalAdherence = 0;
      }

      data.push({
        dateLabel: formattedLabel,
        rawDate: dateStr,
        adherenceRate: finalAdherence,
        taken: takenOnDay,
        scheduled: scheduledOnDay
      });
    }

    return data;
  }, [timeRange, myPrescriptions, adherenceLogs, currentUser.id, language]);

  // Calculate cumulative stats inside selected window
  const stats = useMemo(() => {
    let totalScheduled = 0;
    let totalTaken = 0;
    let dotsVerifiedCount = 0;

    // Filter current time window data
    const activeDates = trendData.map(d => d.rawDate);
    const windowLogs = adherenceLogs.filter(
      l => l.patientId === currentUser.id && activeDates.includes(l.date)
    );

    trendData.forEach(d => {
      totalScheduled += d.scheduled;
      totalTaken += d.taken;
    });

    windowLogs.forEach(l => {
      if (l.taken && l.verifiedByWorker) {
        dotsVerifiedCount++;
      }
    });

    const averageRate = totalScheduled > 0 
      ? Math.round((totalTaken / totalScheduled) * 100) 
      : 0;

    const dotsVerifiedRatio = totalTaken > 0
      ? Math.round((dotsVerifiedCount / totalTaken) * 100)
      : 0;

    // Calculate Streak of consecutive days taking at least one medicine
    let currentStreak = 0;
    const now = new Date();
    for (let i = 0; i < 30; i++) {
      const d = new Date(now.getTime() - i * 24 * 3600000);
      const dateStr = d.toISOString().split('T')[0];
      const hadTaken = adherenceLogs.some(
        l => l.patientId === currentUser.id && l.date === dateStr && l.taken
      );
      if (hadTaken) {
        currentStreak++;
      } else {
        // If they missed a day, break streak unless it's today and they still have time to take meds
        if (i === 0) {
          continue; // skip checking today for streak cutoff
        }
        break;
      }
    }

    return {
      averageRate,
      totalScheduled,
      totalTaken,
      dotsVerifiedRatio,
      currentStreak
    };
  }, [trendData, adherenceLogs, currentUser.id]);

  // Is compliance rating premium or needs warning?
  const isHealthy = stats.averageRate >= 85;

  return (
    <div className="bg-white border border-slate-200 rounded-3xl p-5 sm:p-6 shadow-sm mt-6">
      
      {/* Title & Filter HUD Layout */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 border-b border-slate-100 pb-5 mb-6">
        <div>
          <div className="flex items-center gap-2">
            <span className="bg-blue-50 text-blue-700 text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded flex items-center gap-1">
              <TrendingUp className="w-3 h-3 text-blue-600" />
              {language === 'hi' ? 'स्मार्ट स्वास्थ्य विश्लेषण' : 'CLINICAL ANALYTICS'}
            </span>
            <span className="text-slate-300">•</span>
            <span className="text-xs text-slate-500 font-mono">DOTS Graph Eng</span>
          </div>
          <h3 className="font-display font-black text-slate-900 text-lg sm:text-xl mt-1 tracking-tight">
            {t.title}
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            {t.subtitle}
          </p>
        </div>

        {/* Period selection */}
        <div className="flex items-center gap-2 bg-slate-50 p-1 rounded-xl border border-slate-200 w-full sm:w-auto overflow-x-auto">
          <Sliders className="w-3.5 h-3.5 text-slate-400 ml-1.5 shrink-0 hidden sm:block" />
          <span className="text-[10px] uppercase font-bold text-slate-500 mr-1 hidden sm:block">
            {t.filterLabel}
          </span>
          <div className="flex gap-1 w-full sm:w-auto">
            {([7, 14, 30] as const).map(range => (
              <button
                key={range}
                type="button"
                onClick={() => setTimeRange(range)}
                className={`text-[10.5px] font-extrabold px-3 py-1.5 rounded-lg text-center transition cursor-pointer flex-grow sm:flex-grow-0 whitespace-nowrap ${
                  timeRange === range
                    ? 'bg-slate-900 text-white shadow-xs'
                    : 'text-slate-600 hover:bg-slate-200'
                }`}
              >
                {range === 7 ? t.days7 : range === 14 ? t.days14 : t.days30}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Visual Stats Row card deck */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        
        {/* Compliance Circle/Metric */}
        <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 flex items-center justify-between shadow-xs">
          <div>
            <span className="text-[10.5px] font-bold text-slate-450 uppercase tracking-wider block">
              {t.complianceScore}
            </span>
            <span className="text-2xl font-black font-mono text-slate-905 block mt-1">
              {stats.averageRate}%
            </span>
            <span className={`text-[9.5px] font-extrabold flex items-center gap-1 mt-1.5 px-2 py-0.5 rounded-md ${
              isHealthy 
                ? 'bg-emerald-50 text-emerald-700' 
                : 'bg-rose-50 text-rose-700'
            }`}>
              {isHealthy ? (
                <>
                  <CheckCircle className="w-3 h-3 text-emerald-600" />
                  {t.levelExcellent}
                </>
              ) : (
                <>
                  <AlertCircle className="w-3 h-3 text-rose-600" />
                  {t.levelWarning}
                </>
              )}
            </span>
          </div>

          <div className="w-12 h-12 rounded-full border-4 border-slate-200 flex items-center justify-center relative">
            <svg className="w-full h-full transform -rotate-90">
              <circle
                cx="24"
                cy="24"
                r="18"
                fill="transparent"
                stroke={isHealthy ? '#10b981' : '#f43f5e'}
                strokeWidth="4"
                strokeDasharray={`${2 * Math.PI * 18}`}
                strokeDashoffset={`${2 * Math.PI * 18 * (1 - stats.averageRate / 100)}`}
                className="transition-all duration-500"
              />
            </svg>
            <span className="absolute text-[10.5px] font-black font-mono text-slate-800">
              {stats.averageRate}
            </span>
          </div>
        </div>

        {/* Streak Days */}
        <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 flex items-center gap-4 shadow-xs">
          <div className="w-12 h-12 bg-amber-50 rounded-2xl border border-amber-250 flex items-center justify-center text-xl shrink-0">
            🔥
          </div>
          <div>
            <span className="text-[10.5px] font-bold text-slate-450 uppercase tracking-wider block">
              {t.streaks}
            </span>
            <span className="text-xl font-black text-slate-900 block mt-1">
              {stats.currentStreak} {t.streakDays}
            </span>
            <p className="text-[10px] text-slate-450 mt-1 italic font-medium">
              {language === 'hi' ? 'अटूट नियमितता चक्र' : 'Constant compliance flow'}
            </p>
          </div>
        </div>

        {/* DOTS Verification count and worker stamp */}
        <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 flex items-center gap-4 shadow-xs">
          <div className="w-12 h-12 bg-blue-50 rounded-2xl border border-blue-250 flex items-center justify-center text-xl shrink-0">
            🤝
          </div>
          <div>
            <span className="text-[10.5px] font-bold text-slate-450 uppercase tracking-wider block">
              {t.dotsScore}
            </span>
            <span className="text-xl font-black text-slate-900 block mt-1">
              {stats.dotsVerifiedRatio}%
            </span>
            <span className="text-[9px] bg-blue-100 text-blue-800 px-1.5 py-0.5 rounded font-bold inline-block mt-1">
              {language === 'hi' ? 'आधिकारिक आशा निगरानी' : 'Asha Worker Audited'}
            </span>
          </div>
        </div>

        {/* Total logged count */}
        <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 flex items-center gap-4 shadow-xs">
          <div className="w-12 h-12 bg-rose-50 rounded-2xl border border-rose-200 flex items-center justify-center text-xl shrink-0">
            📊
          </div>
          <div>
            <span className="text-[10.5px] font-bold text-slate-450 uppercase tracking-wider block">
              {language === 'hi' ? 'दवा खुराक रिकॉर्ड' : 'Total Doses Window'}
            </span>
            <span className="text-xl font-black text-slate-900 block mt-1">
              {stats.totalTaken} / {stats.totalScheduled}
            </span>
            <p className="text-[10px] text-slate-500 mt-1">
              {language === 'hi' ? 'कुल दर्ज की गई दवाएं' : 'Scheduled intake units'}
            </p>
          </div>
        </div>

      </div>

      {/* Main Graph Component Container with Low-Bandwidth Alert */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        
        {/* The Recharts Line Chart (8 Cols) */}
        <div className="lg:col-span-8 bg-slate-50 border border-slate-200 p-4 rounded-2xl flex flex-col justify-between min-h-[300px]">
          <div className="flex items-center justify-between mb-4">
            <span className="text-[10.5px] font-extrabold uppercase text-slate-500 tracking-wider flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5 text-blue-500" />
              {language === 'hi' ? 'अनुपालन इतिहास मानचित्र' : 'Adherence Timeline Plot'}
            </span>
            <span className="text-[10px] font-mono text-slate-400">
              {t.idealTarget}: 90%
            </span>
          </div>

          <div className="w-full h-[220px]">
            {stats.totalScheduled === 0 ? (
              <div className="w-full h-full flex flex-col items-center justify-center text-center text-slate-400 text-xs p-4 gap-2">
                <ShieldAlert className="w-8 h-8 text-slate-300" />
                <p className="font-semibold">{t.noPrescription}</p>
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart
                  data={trendData}
                  margin={{ top: 10, right: 10, left: -25, bottom: 0 }}
                >
                  <defs>
                    <linearGradient id="colorRate" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#2563eb" stopOpacity={0.2}/>
                      <stop offset="95%" stopColor="#2563eb" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                  
                  <XAxis 
                    dataKey="dateLabel" 
                    tick={{ fontSize: 9.5, fill: '#64748b', fontWeight: 'bold' }} 
                    axisLine={false}
                    tickLine={false}
                  />
                  
                  <YAxis 
                    domain={[0, 100]} 
                    tick={{ fontSize: 9.5, fill: '#64748b', fontWeight: 'bold' }}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(v) => `${v}%`}
                  />
                  
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: '#0f172a', 
                      borderRadius: '12px', 
                      border: 'none',
                      color: '#ffffff',
                      fontSize: '11px',
                      padding: '8px 12px'
                    }}
                    formatter={(value: any) => [`${value}% ${language === 'hi' ? 'अनुपालन' : 'Adherence'}`]}
                    labelFormatter={(label) => `Date: ${label}`}
                  />
                  
                  {/* Ideal clinical benchmark target indicator line */}
                  <ReferenceLine 
                    y={90} 
                    stroke="#dc2626" 
                    strokeDasharray="4 4" 
                    label={{ 
                      value: '', 
                      position: 'top', 
                      fill: '#dc2626', 
                      fontSize: 8,
                      fontWeight: 'bold'
                    }} 
                  />

                  <Line
                    type="monotone"
                    dataKey="adherenceRate"
                    stroke={isHealthy ? '#2563eb' : '#ef4444'}
                    strokeWidth={3}
                    dot={{ r: 4.5, strokeWidth: 1.5, fill: '#ffffff' }}
                    activeDot={{ r: 6.5, strokeWidth: 2 }}
                    animationDuration={600}
                  />
                </LineChart>
              </ResponsiveContainer>
            )}
          </div>

          <div className="flex justify-between items-center text-[10px] text-slate-400 mt-2 border-t border-slate-200/50 pt-2 font-medium">
            <span>{language === 'hi' ? '← अतीत' : '← Left: Past Days'}</span>
            <span className="font-mono text-[9px] bg-slate-200 text-slate-600 px-1.5 py-0.5 rounded font-black">
              {language === 'hi' ? 'अंतिम रिफ्रेश आज' : 'Live Syncing Verified'}
            </span>
            <span>{language === 'hi' ? 'आज →' : 'Right: Today →'}</span>
          </div>
        </div>

        {/* Actionable Clinical Health Tips Wing (4 Cols) */}
        <div className="lg:col-span-4 bg-slate-900 text-white rounded-2xl p-4 sm:p-5 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center gap-2 border-b border-slate-800 pb-3">
              <Award className="w-5 h-5 text-amber-400 shrink-0" />
              <div>
                <h4 className="font-display font-black text-xs uppercase tracking-wider text-slate-200">
                  {t.tipTitle}
                </h4>
                <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">
                  {t.activeStatus}
                </p>
              </div>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed font-sans font-medium">
              {isHealthy ? t.tipExcellent : t.tipWarning}
            </p>

            <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 space-y-2 text-[11px]">
              <span className="text-[9px] font-black text-amber-400 uppercase tracking-widest block">
                {language === 'hi' ? '१००% अनुपालन के लाभ' : 'CLINICAL BENCHMARK NOTES'}
              </span>
              <ul className="space-y-1.5 text-slate-350 list-none pl-0">
                <li className="flex items-start gap-1.5 leading-relaxed">
                  <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" />
                  <span>{language === 'hi' ? 'औषधि प्रतिरोधकता (Drug Resistance) से पूरी सुरक्षा।' : 'Prevents pathogen medicine-resistance mutation.'}</span>
                </li>
                <li className="flex items-start gap-1.5 leading-relaxed">
                  <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" />
                  <span>{language === 'hi' ? 'तेजी से पूर्ण स्वस्थ रिकवरी का प्रमाण।' : 'Accelerates clinical wellness and symptom recovery.'}</span>
                </li>
                <li className="flex items-start gap-1.5 leading-relaxed">
                  <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" />
                  <span>{language === 'hi' ? 'सरकारी रिकॉर्ड में उत्तम स्वास्थ्य भागीदारी श्रेय।' : 'Registers premium compliance credit on district server.'}</span>
                </li>
              </ul>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-800 flex items-center justify-between text-xs mt-3">
            <span className="text-slate-400 font-medium">
              {language === 'hi' ? 'मदद चाहिए?' : 'Need Assistance?'}
            </span>
            <span className="text-blue-400 hover:underline cursor-pointer flex items-center gap-1 font-semibold">
              {language === 'hi' ? 'आशा कार्यकर्ता' : 'Call Asha Worker'}
              <ArrowRight className="w-3.5 h-3.5 text-blue-400" />
            </span>
          </div>
        </div>

      </div>

    </div>
  );
}
