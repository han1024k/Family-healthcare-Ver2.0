
import React, { useMemo, useState, useEffect } from 'react';
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from 'recharts';
import { HealthRecord } from '../types';
import { ChevronLeft, ChevronRight, ArrowRight } from 'lucide-react';

interface VisualizerProps {
  records: HealthRecord[];
  selectedUser: string;
  currentUser: string;
  resetKey?: number;
  onSelectUser?: (user: string) => void;
  isDarkMode?: boolean;
}

const getUserColor = (name: string, index: number) => {
  const colors = ['#3b82f6', '#f43f5e', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899', '#06b6d4', '#84cc16', '#f97316', '#6366f1'];
  return colors[index % colors.length];
};

const CustomTooltip = ({ active, payload, unit, icon, isMulti, coordinate, viewBox }: any) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    const chartWidth = viewBox?.width || 300;
    const xPos = coordinate?.x || 0;
    const isRightSide = xPos > chartWidth * 0.5;
    const transformClass = isRightSide ? '-translate-x-[105%]' : 'translate-x-3';
    return (
      <div className={`bg-white/60 dark:bg-slate-800/60 backdrop-blur-2xl p-2.5 rounded-xl shadow-2xl border border-white/20 dark:border-white/10 min-w-[100px] animate-in fade-in zoom-in duration-150 pointer-events-none z-[100] transition-transform ${transformClass}`}>
        <p className="font-black text-slate-600 dark:text-slate-400 mb-1.5 text-[9px] uppercase tracking-tighter border-b border-white/10 dark:border-white/10 pb-1">
          {data.displayDate}
        </p>
        <div className="space-y-1">
          {payload.map((entry: any, idx: number) => (
            <div key={idx} className="flex items-center justify-between gap-2.5">
              <span className="text-slate-700 dark:text-slate-300 font-bold flex items-center gap-1.5 text-[9px]">
                {isMulti && <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: entry.color }}></span>}
                <span className="truncate max-w-[60px]">{isMulti ? entry.name : icon}</span>
              </span>
              <span className="font-black text-[11px]" style={{ color: entry.color }}>
                {entry.value} <span className="text-[8px] font-normal text-slate-500">{unit}</span>
              </span>
            </div>
          ))}
        </div>
      </div>
    );
  }
  return null;
};

const getLocalDateString = (dateStr: string) => {
  const d = new Date(dateStr);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const Visualizer: React.FC<VisualizerProps> = ({ records, selectedUser, resetKey, isDarkMode = false }) => {
  const [bloodSugarColor] = useState('#f43f5e');
  const [exerciseColor] = useState('#3b82f6');
  const [weightColor] = useState('#6366f1');
  const [disabledUsers, setDisabledUsers] = useState<Set<string>>(new Set());

  useEffect(() => { setDisabledUsers(new Set()); }, [selectedUser, resetKey]);

  const getInitialDates = () => {
    const today = new Date();
    const lastMonth = new Date();
    lastMonth.setMonth(today.getMonth() - 1);
    const fmt = (date: Date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
    return { start: fmt(lastMonth), end: fmt(today) };
  };

  const [dateRange, setDateRange] = useState(getInitialDates());

  const adjustDate = (type: 'start' | 'end', days: number) => {
    const targetDate = type === 'start' ? dateRange.start : dateRange.end;
    const d = new Date(targetDate);
    d.setDate(d.getDate() + days);
    const fmt = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    setDateRange(prev => ({ ...prev, [type]: fmt(d) }));
  };

  const userColorMap = useMemo(() => {
    const users: string[] = (Array.from(new Set(records.map(r => r.userName))) as string[]).sort();
    const map: Record<string, string> = {};
    users.forEach((user, idx) => map[user] = getUserColor(user, idx));
    return map;
  }, [records]);

  const allUsers = useMemo(() => Object.keys(userColorMap), [userColorMap]);

  const chartData = useMemo(() => {
    const dateGroups: Record<string, any> = {};
    
    // Sort records by date to ensure proper merging if multiple records exist for same day
    const sortedRecords = [...records].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

    sortedRecords.forEach(r => {
      const d = getLocalDateString(r.date);
      if (!dateGroups[d]) {
        dateGroups[d] = { date: d, displayDate: new Date(r.date).toLocaleDateString('ko-KR', { month: '2-digit', day: '2-digit' }) };
      }

      // Only update if value is greater than 0 to filter out 0-value placeholders from spreadsheet
      if (r.bloodSugar > 0) {
        dateGroups[d][`${r.userName}_BS`] = r.bloodSugar;
        if (r.userName === selectedUser) dateGroups[d].plotBS = r.bloodSugar;
      }
      if (r.exerciseMinutes > 0) {
        dateGroups[d][`${r.userName}_EX`] = r.exerciseMinutes;
        if (r.userName === selectedUser) dateGroups[d].plotEX = r.exerciseMinutes;
      }
      if (r.weight > 0) {
        dateGroups[d][`${r.userName}_WT`] = r.weight;
        if (r.userName === selectedUser) dateGroups[d].plotWT = r.weight;
      }
    });

    return Object.values(dateGroups);
  }, [records, selectedUser]);

  const filteredData = useMemo(() => {
    let data = chartData;
    if (dateRange.start) data = data.filter(r => r.date >= dateRange.start);
    if (dateRange.end) data = data.filter(r => r.date <= dateRange.end);
    data.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
    
    let lastMonthKey = '';
    return data.map((item, index, arr) => {
      const d = new Date(item.date);
      const currentMonthKey = `${d.getFullYear()}-${d.getMonth()}`;
      const axisLabel = (currentMonthKey !== lastMonthKey) ? `${String(d.getMonth() + 1).padStart(2, '0')}.${String(d.getDate()).padStart(2, '0')}` : String(d.getDate()).padStart(2, '0');
      lastMonthKey = currentMonthKey;
      return { ...item, axisLabel, index, total: arr.length };
    });
  }, [chartData, dateRange]);

  const activeUsers = useMemo(() => selectedUser ? [selectedUser] : allUsers.filter(u => !disabledUsers.has(u)), [selectedUser, allUsers, disabledUsers]);
  const isMulti = !selectedUser;
  const axisColor = isDarkMode ? '#94a3b8' : '#475569'; 
  const gridColor = isDarkMode ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)';

  return (
    <div className="flex flex-col gap-3 h-full max-h-full pb-2">
      <div className="shrink-0 flex flex-col gap-2">
        <div className="bg-white/20 dark:bg-slate-900/30 backdrop-blur-xl p-1.5 rounded-2xl border border-white/20 dark:border-slate-800 shadow-lg flex items-center w-full gap-1.5 justify-between transition-all">
          <div className="flex-1 flex items-center bg-white/10 dark:bg-slate-800/40 rounded-xl px-0.5 py-0.5 min-w-0 transition-colors shadow-inner border border-white/10 dark:border-transparent">
             <button onClick={() => adjustDate('start', -7)} className="p-1.5 text-slate-500 hover:text-blue-500 transition-colors shrink-0"><ChevronLeft size={14} strokeWidth={2.5}/></button>
             <input type="date" value={dateRange.start} onChange={(e) => setDateRange(prev => ({ ...prev, start: e.target.value }))} className="flex-1 min-w-0 w-full text-center bg-transparent border-none text-[10px] font-black text-slate-800 dark:text-slate-300 p-0 focus:ring-0 tracking-tighter dark:[color-scheme:dark]" />
             <button onClick={() => adjustDate('start', 7)} className="p-1.5 text-slate-500 hover:text-blue-500 transition-colors shrink-0"><ChevronRight size={14} strokeWidth={2.5}/></button>
          </div>
          <ArrowRight size={12} className="text-slate-400 dark:text-slate-600 shrink-0" strokeWidth={3} />
          <div className="flex-1 flex items-center bg-white/10 dark:bg-slate-800/40 rounded-xl px-0.5 py-0.5 min-w-0 transition-colors shadow-inner border border-white/10 dark:border-transparent">
             <button onClick={() => adjustDate('end', -7)} className="p-1.5 text-slate-500 hover:text-blue-500 transition-colors shrink-0"><ChevronLeft size={14} strokeWidth={2.5}/></button>
             <input type="date" value={dateRange.end} onChange={(e) => setDateRange(prev => ({ ...prev, end: e.target.value }))} className="flex-1 min-w-0 w-full text-center bg-transparent border-none text-[10px] font-black text-slate-800 dark:text-slate-300 p-0 focus:ring-0 tracking-tighter dark:[color-scheme:dark]" />
             <button onClick={() => adjustDate('end', 7)} className="p-1.5 text-slate-500 hover:text-blue-500 transition-colors shrink-0"><ChevronRight size={14} strokeWidth={2.5}/></button>
          </div>
        </div>
      </div>

      <div className="flex-1 flex flex-col gap-3 min-h-0">
        {[
          { id: 'BS', label: '🩸 혈당 추이', color: bloodSugarColor, unit: 'mg/dL', icon: '🩸' },
          { id: 'EX', label: '🏃 운동 시간', color: exerciseColor, unit: '분', icon: '🏃' },
          { id: 'WT', label: '⚖️ 체중 변화', color: weightColor, unit: 'kg', icon: '⚖️' }
        ].map(chart => (
          <div key={chart.id} className="flex-1 bg-white/10 dark:bg-slate-900/30 backdrop-blur-2xl p-3 rounded-2xl shadow-lg border border-white/20 dark:border-slate-800 flex flex-col min-h-0 overflow-visible transition-all">
            <div className="flex justify-between items-center mb-1.5 px-0.5 shrink-0">
              <h4 className="text-[10px] font-black text-slate-800 dark:text-slate-200 flex items-center gap-1.5 uppercase tracking-tighter">
                <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: isMulti ? axisColor : chart.color }}></span>
                {chart.label}
              </h4>
            </div>
            <div className="flex-1 min-h-0">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={filteredData} margin={{ left: -10, right: 10, bottom: 0, top: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={gridColor} />
                  <XAxis dataKey="axisLabel" tick={{ fontSize: '9px', fontWeight: '900', fill: axisColor }} tickLine={false} axisLine={false} stroke={axisColor} />
                  {/* Changed domain to ['auto', 'auto'] to avoid forcing the chart to 0 baseline */}
                  <YAxis domain={['auto', 'auto']} tick={{ fontSize: '9px', fontWeight: '900', fill: axisColor }} tickLine={false} axisLine={false} width={40} />
                  <Tooltip isAnimationActive={false} content={<CustomTooltip isMulti={isMulti} unit={chart.unit} icon={chart.icon} />} cursor={{ stroke: isDarkMode ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)', strokeWidth: 1, strokeDasharray: '4 4' }} wrapperStyle={{ zIndex: 100 }} />
                  {activeUsers.map(user => (
                    <Line 
                      key={user} 
                      type="monotone" 
                      name={user} 
                      dataKey={isMulti ? `${user}_${chart.id}` : `plot${chart.id}`} 
                      stroke={isMulti ? userColorMap[user] : chart.color} 
                      strokeWidth={2.5} 
                      dot={{ r: 2, fill: isMulti ? userColorMap[user] : chart.color, strokeWidth: 1.5, stroke: isDarkMode ? '#0f172a' : '#fff' }} 
                      connectNulls={true} 
                      isAnimationActive={false} 
                    />
                  ))}
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Visualizer;
