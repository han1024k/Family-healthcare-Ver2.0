
import React, { useMemo } from 'react';
import { HealthRecord } from '../types';
import { Trophy, Flame, AlertCircle, Dumbbell } from 'lucide-react';

interface WeeklyGoalTrackerProps {
  records: HealthRecord[];
  selectedUser: string;
}

const WeeklyGoalTracker: React.FC<WeeklyGoalTrackerProps> = ({ records, selectedUser }) => {
  const weeklyHistory = useMemo(() => {
    const allUsers = Array.from(new Set(records.map(r => r.userName))).sort();
    const targetUsers = selectedUser ? [selectedUser] : allUsers;
    const weekMap: Record<string, Date> = {};
    const stats: Record<string, Record<string, { bsCount: number, exCount: number }>> = {};
    
    records.forEach(r => {
        const d = new Date(r.date);
        const day = d.getDay();
        const diff = d.getDate() - day + (day === 0 ? -6 : 1);
        const wStart = new Date(d);
        wStart.setDate(diff);
        wStart.setHours(0,0,0,0);
        const key = wStart.toISOString();
        weekMap[key] = wStart;
        if (!stats[key]) stats[key] = {};
        if (!stats[key][r.userName]) stats[key][r.userName] = { bsCount: 0, exCount: 0 };
        if (r.bloodSugar > 0) stats[key][r.userName].bsCount++;
        if (r.exerciseMinutes > 0) stats[key][r.userName].exCount++;
    });
    
    const sortedWeeks = Object.keys(weekMap).sort((a, b) => new Date(b).getTime() - new Date(a).getTime()).slice(0, 5);
    return sortedWeeks.map(key => {
        const weekDate = weekMap[key];
        const displayDate = `${weekDate.getMonth() + 1}월 ${weekDate.getDate()}일 주`;
        const users = targetUsers.map(user => {
            const s = stats[key][user] || { bsCount: 0, exCount: 0 };
            const isBsMet = s.bsCount >= 1;
            // 운동 기록 횟수 3회 이상 시 성공
            const isExMet = s.exCount >= 3;
            
            // 트로피 로직: 2개 모두 완료시 금(Gold), 1개 완료시 은(Silver)
            let trophyType: 'gold' | 'silver' | null = null;
            if (isBsMet && isExMet) trophyType = 'gold';
            else if (isBsMet || isExMet) trophyType = 'silver';

            return { userName: user, isBsMet, isExMet, trophyType };
        });
        return { week: displayDate, users };
    });
  }, [records, selectedUser]);

  if (weeklyHistory.length === 0) return (
    <div className="h-full flex items-center justify-center text-slate-400 dark:text-slate-500 bg-white/10 dark:bg-slate-900/30 backdrop-blur-2xl rounded-2xl border-2 border-dashed border-white/20 dark:border-slate-800 p-8 text-center transition-all">
      <p className="text-sm font-black tracking-tighter uppercase opacity-50">미션 데이터가 부족합니다.</p>
    </div>
  );

  return (
    <div className="flex flex-col gap-4 pb-20 pt-4 overflow-y-auto no-scrollbar">
      <div className="bg-white/10 dark:bg-slate-900/30 backdrop-blur-2xl p-6 rounded-2xl shadow-xl border border-white/20 dark:border-slate-800 transition-all">
        <div className="flex items-center gap-2 mb-4 border-b border-white/10 dark:border-slate-800 pb-2">
            <Trophy size={16} className="text-yellow-500" />
            <h4 className="text-xs font-black text-slate-900 dark:text-slate-200 tracking-tighter uppercase">주간 미션 달성 현황</h4>
        </div>
        <div className="space-y-4">
            {weeklyHistory.map((item, idx) => (
                <div key={idx} className="border-b border-white/10 dark:border-slate-800 last:border-0 pb-4 last:pb-0">
                    <p className="text-[10px] font-black text-slate-500 dark:text-slate-500 mb-2.5 flex items-center gap-1.5">
                        <span className="w-1 h-1 rounded-full bg-slate-400 dark:bg-slate-600"></span>
                        {item.week}
                    </p>
                    <div className="space-y-2">
                        {item.users.map((u, uIdx) => (
                            <div key={uIdx} className="flex items-center justify-between bg-white/10 dark:bg-slate-800/40 px-3 py-2.5 rounded-xl border border-white/10 dark:border-slate-700/50 backdrop-blur-md transition-all hover:bg-white/20 dark:hover:bg-slate-800/60">
                                <div className="flex items-center gap-2 min-w-0 flex-1">
                                    <div className="w-7 h-7 rounded-lg bg-white/30 dark:bg-slate-700/60 border border-white/20 dark:border-slate-600 flex items-center justify-center text-[10px] font-black text-slate-700 dark:text-slate-400 shadow-sm shrink-0">
                                        {u.userName.charAt(0)}
                                    </div>
                                    <div className="flex items-center gap-1.5 min-w-0">
                                      <span className="text-[12px] font-black text-slate-800 dark:text-slate-200 truncate tracking-tight">{u.userName}</span>
                                      {/* 트로피 뱃지 */}
                                      {u.trophyType === 'gold' ? (
                                        <div className="flex items-center justify-center bg-yellow-400/20 px-1.5 py-0.5 rounded-md border border-yellow-400/30 animate-pulse">
                                          <Trophy size={10} className="text-yellow-500" fill="currentColor" />
                                          <span className="text-[7px] font-black text-yellow-600 dark:text-yellow-400 ml-0.5 uppercase">GOLD</span>
                                        </div>
                                      ) : u.trophyType === 'silver' ? (
                                        <div className="flex items-center justify-center bg-slate-300/20 px-1.5 py-0.5 rounded-md border border-slate-300/30">
                                          <Trophy size={10} className="text-slate-400" fill="currentColor" />
                                          <span className="text-[7px] font-black text-slate-500 dark:text-slate-400 ml-0.5 uppercase">SILVER</span>
                                        </div>
                                      ) : null}
                                    </div>
                                </div>
                                <div className="flex gap-1 shrink-0">
                                    <div className={`flex items-center gap-1 px-2 py-1 rounded-lg border transition-all ${u.isBsMet ? 'bg-rose-500/10 border-rose-500/30 text-rose-600 dark:text-rose-400' : 'bg-slate-100/30 dark:bg-slate-800/30 border-slate-200/10 text-slate-400 dark:text-slate-600'}`}>
                                      <Flame size={10} fill={u.isBsMet ? 'currentColor' : 'none'} fillOpacity={0.2} />
                                      <span className="text-[8px] font-black tracking-tighter whitespace-nowrap">{u.isBsMet ? '혈당 성공' : '혈당 대기'}</span>
                                    </div>
                                    <div className={`flex items-center gap-1 px-2 py-1 rounded-lg border transition-all ${u.isExMet ? 'bg-blue-500/10 border-blue-500/30 text-blue-600 dark:text-blue-400' : 'bg-slate-100/30 dark:bg-slate-800/30 border-slate-200/10 text-slate-400 dark:text-slate-600'}`}>
                                      <Dumbbell size={10} />
                                      <span className="text-[8px] font-black tracking-tighter whitespace-nowrap">{u.isExMet ? '운동 성공' : '운동 대기'}</span>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            ))}
        </div>
      </div>
      
      <div className="flex flex-col gap-2">
        <div className="flex items-start gap-3 bg-indigo-500/10 dark:bg-indigo-900/30 p-4 rounded-3xl border border-indigo-500/20 backdrop-blur-2xl">
          <AlertCircle size={16} className="text-indigo-500 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <p className="text-[10px] font-black text-indigo-900 dark:text-indigo-200 tracking-tighter uppercase">미션 등급 가이드</p>
            <p className="text-[9px] font-bold text-indigo-800/70 dark:text-indigo-300/70 tracking-tighter leading-tight">
              • <span className="text-yellow-500">황금 트로피</span>: 혈당 체크 & 운동(주 3회) 모두 완료<br/>
              • <span className="text-slate-400">은 트로피</span>: 두 가지 미션 중 하나만 완료해도 획득!
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default WeeklyGoalTracker;
