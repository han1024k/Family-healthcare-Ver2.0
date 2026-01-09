
import React, { useMemo } from 'react';
import { HealthRecord } from '../types';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine, Cell } from 'recharts';
import { Trophy, Activity, Flame, TrendingUp, Sparkles } from 'lucide-react';

interface StatisticsDashboardProps {
  records: HealthRecord[];
  selectedUser: string;
  isDarkMode?: boolean;
}

const StatisticsDashboard: React.FC<StatisticsDashboardProps> = ({ records, selectedUser, isDarkMode = false }) => {
  const weeklyData = useMemo(() => {
    const userRecords = records.filter(r => !selectedUser || r.userName === selectedUser);
    const weeksMap: { [key: string]: { bsCount: number; exCount: number; date: Date } } = {};
    
    userRecords.forEach(r => {
      const date = new Date(r.date);
      const day = date.getDay();
      const diff = date.getDate() - day + (day === 0 ? -6 : 1);
      const weekStart = new Date(date);
      weekStart.setDate(diff);
      weekStart.setHours(0, 0, 0, 0);
      const key = weekStart.toISOString();
      if (!weeksMap[key]) weeksMap[key] = { bsCount: 0, exCount: 0, date: weekStart };
      if (r.bloodSugar > 0) weeksMap[key].bsCount += 1;
      if (r.exerciseMinutes > 0) weeksMap[key].exCount += 1;
    });
    const sortedWeeks = Object.values(weeksMap).sort((a, b) => a.date.getTime() - b.date.getTime()).slice(-5);
    return sortedWeeks.map(w => ({
      name: `${w.date.getMonth() + 1}/${w.date.getDate()}`,
      bsCount: w.bsCount,
      exCount: w.exCount,
      bsGoal: 1,
      exGoal: 3
    }));
  }, [records, selectedUser]);

  const summary = useMemo(() => {
    if (weeklyData.length === 0) return { bsRate: 0, exRate: 0 };
    const bsSuccess = weeklyData.filter(w => w.bsCount >= w.bsGoal).length;
    const exSuccess = weeklyData.filter(w => w.exCount >= w.exGoal).length;
    return {
      bsRate: Math.round((bsSuccess / weeklyData.length) * 100),
      exRate: Math.round((exSuccess / weeklyData.length) * 100)
    };
  }, [weeklyData]);

  if (weeklyData.length === 0) return (
    <div className="h-full flex flex-col items-center justify-center text-slate-400 dark:text-slate-500 bg-white/10 dark:bg-slate-900/30 backdrop-blur-2xl rounded-2xl border-2 border-dashed border-white/20 dark:border-slate-800 p-8 text-center transition-all">
      <Activity size={48} className="mb-4 opacity-20" />
      <p className="text-sm font-black tracking-tighter">통계 데이터가 부족합니다.</p>
    </div>
  );

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-2xl p-2.5 rounded-xl shadow-2xl border border-white/20 dark:border-slate-700 text-[10px] z-50 animate-in fade-in zoom-in duration-150">
          <p className="font-black text-slate-500 dark:text-slate-400 mb-1.5 px-1 border-b border-white/10 pb-1">{label} 주차</p>
          {payload.map((entry: any, index: number) => (
            <div key={index} className="flex items-center gap-2 px-1 py-0.5">
              <div className="w-2 h-2 rounded-full shadow-sm" style={{ backgroundColor: entry.color }} />
              <span className="font-bold text-slate-700 dark:text-slate-300">{entry.name}:</span>
              <span className="font-black text-slate-900 dark:text-white">{entry.value}회</span>
            </div>
          ))}
        </div>
      );
    }
    return null;
  };

  const axisColor = isDarkMode ? '#64748b' : '#94a3b8';
  const gridColor = isDarkMode ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.03)';

  return (
    <div className="flex flex-col gap-4 h-full max-h-full overflow-hidden pb-2 pt-1 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="grid grid-cols-2 gap-3 shrink-0">
        <div className="bg-gradient-to-br from-rose-500/10 to-rose-600/5 dark:from-rose-500/20 dark:to-transparent backdrop-blur-2xl p-4 rounded-3xl shadow-lg border border-white/20 dark:border-rose-500/20 relative overflow-hidden transition-all group">
          <div className="absolute top-[-10%] right-[-10%] opacity-5 group-hover:opacity-10 transition-opacity">
            <Flame size={80} fill="currentColor" className="text-rose-500" />
          </div>
          <div className="relative z-10">
            <div className="flex items-center gap-1.5 mb-1 text-rose-500">
              <Sparkles size={12} className="text-rose-400 animate-pulse" />
              <span className="text-[9px] font-black uppercase tracking-widest">혈당 관리 성공률</span>
            </div>
            <div className="flex items-baseline gap-1">
              <span className="text-3xl font-black text-slate-900 dark:text-white tracking-tighter drop-shadow-sm">{summary.bsRate}</span>
              <span className="text-[12px] font-black text-rose-500/70">%</span>
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-blue-500/10 to-blue-600/5 dark:from-blue-500/20 dark:to-transparent backdrop-blur-2xl p-4 rounded-3xl shadow-lg border border-white/20 dark:border-blue-500/20 relative overflow-hidden transition-all group">
          <div className="absolute top-[-10%] right-[-10%] opacity-5 group-hover:opacity-10 transition-opacity">
            <Activity size={80} fill="currentColor" className="text-blue-500" />
          </div>
          <div className="relative z-10">
            <div className="flex items-center gap-1.5 mb-1 text-blue-500">
              <Sparkles size={12} className="text-blue-400 animate-pulse" />
              <span className="text-[9px] font-black uppercase tracking-widest">운동 목표 달성률</span>
            </div>
            <div className="flex items-baseline gap-1">
              <span className="text-3xl font-black text-slate-900 dark:text-white tracking-tighter drop-shadow-sm">{summary.exRate}</span>
              <span className="text-[12px] font-black text-blue-500/70">%</span>
            </div>
          </div>
        </div>
      </div>

      <div className="flex-1 min-h-0 flex flex-col gap-4 overflow-hidden">
        {/* 운동 통계 차트 */}
        <div className="flex-1 bg-white/30 dark:bg-slate-900/40 backdrop-blur-2xl p-5 rounded-3xl shadow-xl border border-white/20 dark:border-slate-800/50 transition-all flex flex-col min-h-0 relative">
          <div className="flex justify-between items-center mb-4 shrink-0">
            <h3 className="text-[11px] font-black text-slate-800 dark:text-slate-200 flex items-center gap-2 uppercase tracking-tight">
              <div className="w-6 h-6 rounded-lg bg-blue-500/20 flex items-center justify-center">
                <Trophy size={14} className="text-blue-500" />
              </div>
              주간 운동 목표 통계
            </h3>
            <span className="text-[9px] font-black text-blue-500 bg-blue-500/10 px-2.5 py-1 rounded-full border border-blue-500/20">목표 3회</span>
          </div>
          <div className="flex-1 min-h-0">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weeklyData} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="exGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#3b82f6" />
                    <stop offset="100%" stopColor="#06b6d4" />
                  </linearGradient>
                  <linearGradient id="grayGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={isDarkMode ? "#334155" : "#cbd5e1"} />
                    <stop offset="100%" stopColor={isDarkMode ? "#1e293b" : "#94a3b8"} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="4 4" vertical={false} stroke={gridColor} />
                <XAxis dataKey="name" tick={{ fontSize: 10, fill: axisColor, fontWeight: 800 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 10, fill: axisColor, fontWeight: 800 }} axisLine={false} tickLine={false} allowDecimals={false} width={40} />
                <Tooltip content={<CustomTooltip />} cursor={{ fill: isDarkMode ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.03)' }} />
                <ReferenceLine y={3} stroke="#3b82f6" strokeDasharray="3 3" strokeWidth={1} strokeOpacity={0.6} />
                <Bar dataKey="exCount" name="운동 횟수" radius={[6, 6, 2, 2]} barSize={20}>
                  {weeklyData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.exCount >= 3 ? 'url(#exGrad)' : 'url(#grayGrad)'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* 혈당 통계 차트 */}
        <div className="flex-1 bg-white/30 dark:bg-slate-900/40 backdrop-blur-2xl p-5 rounded-3xl shadow-xl border border-white/20 dark:border-slate-800/50 transition-all flex flex-col min-h-0">
          <div className="flex justify-between items-center mb-4 shrink-0">
            <h3 className="text-[11px] font-black text-slate-800 dark:text-slate-200 flex items-center gap-2 uppercase tracking-tight">
              <div className="w-6 h-6 rounded-lg bg-rose-500/20 flex items-center justify-center">
                <TrendingUp size={14} className="text-rose-500" />
              </div>
              주간 혈당 체크 통계
            </h3>
            <span className="text-[9px] font-black text-rose-500 bg-rose-500/10 px-2.5 py-1 rounded-full border border-rose-500/20">목표 1회</span>
          </div>
          <div className="flex-1 min-h-0">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weeklyData} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="bsGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#f43f5e" />
                    <stop offset="100%" stopColor="#fb923c" />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="4 4" vertical={false} stroke={gridColor} />
                <XAxis dataKey="name" tick={{ fontSize: 10, fill: axisColor, fontWeight: 800 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 10, fill: axisColor, fontWeight: 800 }} axisLine={false} tickLine={false} allowDecimals={false} width={40} />
                <Tooltip content={<CustomTooltip />} cursor={{ fill: isDarkMode ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.03)' }} />
                <ReferenceLine y={1} stroke="#f43f5e" strokeDasharray="3 3" strokeWidth={1} strokeOpacity={0.6} />
                <Bar dataKey="bsCount" name="혈당 체크" radius={[6, 6, 2, 2]} barSize={20}>
                  {weeklyData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.bsCount >= 1 ? 'url(#bsGrad)' : 'url(#grayGrad)'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StatisticsDashboard;
