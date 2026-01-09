
import React from 'react';
import { HealthRecord } from '../types';
import { Trash2, Calendar, List, ChevronDown, RefreshCw } from 'lucide-react';

interface RecordTableProps {
  records: HealthRecord[];
  onDelete: (id: string) => void;
  onRefresh?: () => void;
  isSyncing?: boolean;
}

const RecordTable: React.FC<RecordTableProps> = ({ records, onDelete, onRefresh, isSyncing = false }) => {
  const sortedRecords = [...records].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  // 주차의 시작일(월요일)을 구하는 헬퍼 함수
  const getWeekStart = (dateStr: string) => {
    const d = new Date(dateStr);
    const day = d.getDay();
    const diff = d.getDate() - day + (day === 0 ? -6 : 1);
    const start = new Date(d);
    start.setDate(diff);
    start.setHours(0, 0, 0, 0);
    return start.getTime();
  };

  let lastWeekStart: number | null = null;

  return (
    <div className="h-full flex flex-col bg-transparent overflow-hidden transition-colors">
      <div className="px-5 py-3 border-b border-white/10 dark:border-slate-800 flex justify-between items-center shrink-0 backdrop-blur-md bg-white/5">
        <h3 className="text-[12px] font-black text-slate-900 dark:text-slate-200 flex items-center gap-2 tracking-tighter uppercase">
          <List size={14} className="text-blue-500" /> 기록 로그
          <span className="bg-white/10 dark:bg-slate-800 text-slate-500 dark:text-slate-400 text-[8px] px-1.5 py-0.5 rounded-full ml-1 border border-white/10">{records.length}</span>
        </h3>
        {onRefresh && (
          <button 
            onClick={onRefresh}
            disabled={isSyncing}
            className="p-1.5 text-slate-500 hover:text-blue-500 transition-all rounded-lg bg-white/5 dark:bg-slate-800/50 border border-white/10 disabled:opacity-50"
          >
            <RefreshCw size={12} className={isSyncing ? 'animate-spin' : ''} />
          </button>
        )}
      </div>
      
      <div className="flex-1 overflow-auto no-scrollbar">
        {sortedRecords.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-slate-400 dark:text-slate-600 gap-3 py-32 animate-in fade-in zoom-in duration-500">
            <div className="bg-white/10 dark:bg-slate-800 p-4 rounded-full border border-white/10">
               <List size={48} className="opacity-20" />
            </div>
            <p className="text-xs font-black tracking-tighter opacity-50 uppercase">기록이 없습니다</p>
          </div>
        ) : (
          <div className="w-full">
            <table className="w-full text-left border-collapse table-fixed">
              <thead className="sticky top-0 z-10 bg-white/10 dark:bg-slate-900/40 backdrop-blur-xl">
                <tr className="border-b border-white/10 dark:border-slate-800/50">
                  <th className="w-[30%] px-4 py-2 text-[7px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-tighter">사용자</th>
                  <th className="w-[18%] px-0 py-2 text-[7px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-tighter text-center">날짜</th>
                  <th className="w-[14%] px-0 py-2 text-[7px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-tighter text-center">혈당</th>
                  <th className="w-[14%] px-0 py-2 text-[7px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-tighter text-center">운동</th>
                  <th className="w-[14%] px-0 py-2 text-[7px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-tighter text-center">체중</th>
                  <th className="w-[10%] px-0 py-2 text-[7px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-tighter text-center"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 dark:divide-slate-800/50">
                {sortedRecords.map((record, index) => {
                  const currentWeekStart = getWeekStart(record.date);
                  const isNewWeek = lastWeekStart !== null && currentWeekStart !== lastWeekStart;
                  lastWeekStart = currentWeekStart;

                  return (
                    <React.Fragment key={record.id}>
                      {isNewWeek && (
                        <tr className="bg-slate-100/50 dark:bg-slate-800/30">
                          <td colSpan={6} className="px-4 py-1.5 text-center border-y border-white/5 dark:border-slate-800/50">
                            <div className="flex items-center justify-center gap-2">
                                <div className="h-px flex-1 bg-gradient-to-r from-transparent to-slate-300 dark:to-slate-700"></div>
                                <span className="text-[7px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-[0.2em] flex items-center gap-1">
                                  <ChevronDown size={8} className="opacity-50" />
                                  이전 주차 기록
                                </span>
                                <div className="h-px flex-1 bg-gradient-to-l from-transparent to-slate-300 dark:to-slate-700"></div>
                            </div>
                          </td>
                        </tr>
                      )}
                      <tr className={`group hover:bg-white/10 dark:hover:bg-slate-800/30 transition-colors animate-in fade-in slide-in-from-top-1 duration-300`} style={{ animationDelay: `${index * 15}ms` }}>
                        <td className="px-4 py-2">
                          <div className="flex items-center gap-1.5 min-w-0">
                            <div className="w-4 h-4 rounded-md bg-white/20 dark:bg-slate-800 border border-white/20 dark:border-slate-700 flex items-center justify-center text-[7px] font-black text-slate-600 dark:text-slate-400 shrink-0 group-hover:bg-white/40 dark:group-hover:bg-slate-700 transition-colors">
                              {record.userName.charAt(0)}
                            </div>
                            <span className="text-[10px] font-black text-slate-800 dark:text-slate-300 truncate tracking-tighter">{record.userName}</span>
                          </div>
                        </td>
                        <td className="px-0 py-2 text-center">
                          <p className="text-[9px] font-black text-slate-500 dark:text-slate-500 tracking-tighter">
                            {new Date(record.date).toLocaleDateString('ko-KR', { month: '2-digit', day: '2-digit' }).replace('. ', '/').replace('.', '')}
                          </p>
                        </td>
                        <td className="px-0 py-2 text-center">
                          <span className={`text-[10px] font-black tracking-tighter ${record.bloodSugar > 140 ? 'text-rose-500' : 'text-slate-800 dark:text-slate-200'}`}>{record.bloodSugar}</span>
                        </td>
                        <td className="px-0 py-2 text-center">
                          <span className="text-[10px] font-black text-blue-600 dark:text-blue-400 tracking-tighter">{record.exerciseMinutes}</span>
                        </td>
                        <td className="px-0 py-2 text-center">
                          <span className="text-[10px] font-black text-indigo-600 dark:text-indigo-400 tracking-tighter">{Math.floor(record.weight)}</span>
                        </td>
                        <td className="px-0 py-2 text-center">
                          <button 
                            onClick={() => onDelete(record.id)}
                            className="p-1 text-slate-300 dark:text-slate-600 hover:text-rose-500 hover:bg-rose-50/50 dark:hover:bg-rose-900/20 rounded-lg transition-all active:scale-90"
                          >
                            <Trash2 size={10} />
                          </button>
                        </td>
                      </tr>
                    </React.Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
      
      <div className="px-4 py-2 bg-white/5 dark:bg-slate-800/30 flex items-center justify-center shrink-0 border-t border-white/10 dark:border-slate-800 backdrop-blur-md">
        <p className="text-[7px] font-black text-slate-500 dark:text-slate-600 uppercase tracking-widest flex items-center gap-1 opacity-70">
          <Calendar size={8}/> 기록을 더 보려면 스크롤하세요
        </p>
      </div>
    </div>
  );
};

export default RecordTable;
