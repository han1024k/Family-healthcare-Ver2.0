
import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { HealthRecord } from './types';
import RecordForm from './components/RecordForm';
import RecordTable from './components/RecordTable';
import Visualizer from './components/Visualizer';
import LoginPage from './components/LoginPage';
import WeeklyGoalTracker from './components/WeeklyGoalTracker';
import StatisticsDashboard from './components/StatisticsDashboard';
import { Activity, Users, HeartPulse, RefreshCw, Menu, X, LogOut, LayoutDashboard, LineChart, List, Trophy, Clock, Scale, Flame, PlusCircle, CheckCircle2, AlertCircle, TrendingUp, BarChart3, Calendar, Moon, Sun, Snowflake, Sparkles, Dumbbell } from 'lucide-react';
import { fetchSpreadsheetData, saveHealthRecord } from './services/spreadsheetService';

const LOCAL_STORAGE_KEY = 'vitaltrack_health_records_v1';
const DELETED_IDS_KEY = 'vitaltrack_deleted_ids_v1';
const AUTH_KEY = 'vitaltrack_auth_user';
const RECENT_USER_KEY = 'vitaltrack_recent_user';
const THEME_KEY = 'vitaltrack_theme_mode';
const SNOW_KEY = 'vitaltrack_snow_enabled';
const FIREWORKS_KEY = 'vitaltrack_fireworks_enabled';

type TabType = 'dashboard' | 'input' | 'charts' | 'stats' | 'history';

// 눈송이 컴포넌트
const Snowfall: React.FC<{ enabled: boolean }> = ({ enabled }) => {
  const snowflakes = useMemo(() => {
    return Array.from({ length: 80 }).map((_, i) => {
      const depth = Math.random();
      let size, duration, opacity, layerClass, drift;
      
      if (depth < 0.33) {
        size = Math.random() * 2 + 1;
        duration = Math.random() * 10 + 15;
        opacity = Math.random() * 0.3 + 0.1;
        layerClass = 'far';
        drift = `${Math.random() * 10 - 5}px`;
      } else if (depth < 0.66) {
        size = Math.random() * 3 + 2;
        duration = Math.random() * 5 + 10;
        opacity = Math.random() * 0.5 + 0.3;
        layerClass = 'mid';
        drift = `${Math.random() * 30 - 15}px`;
      } else {
        size = Math.random() * 5 + 4;
        duration = Math.random() * 3 + 5;
        opacity = Math.random() * 0.4 + 0.4;
        layerClass = 'near';
        drift = `${Math.random() * 60 - 30}px`;
      }

      return {
        id: i,
        left: `${Math.random() * 100}%`,
        animationDuration: `${duration}s`,
        animationDelay: `${Math.random() * 15}s`,
        size: `${size}px`,
        opacity,
        layerClass,
        drift
      };
    });
  }, []);

  if (!enabled) return null;

  return (
    <div className="snow-container">
      {snowflakes.map((s) => (
        <div
          key={s.id}
          className={`snowflake ${s.layerClass}`}
          style={{
            left: s.left,
            width: s.size,
            height: s.size,
            animationDuration: s.animationDuration,
            animationDelay: s.animationDelay,
            '--snow-opacity': s.opacity,
            '--snow-drift': s.drift
          } as React.CSSProperties}
        />
      ))}
    </div>
  );
};

// 폭죽 컴포넌트
const Confetti: React.FC<{ enabled: boolean; trigger: boolean }> = ({ enabled, trigger }) => {
  const [elements, setElements] = useState<any[]>([]);
  
  const createBurst = useCallback(() => {
    const fireworkColors = ['#ffd700', '#ffae00', '#ff4d00', '#00f2ff', '#0077ff', '#7b00ff', '#ff006a', '#ff00e1', '#ffffff', '#44ff00', '#ccff00'];
    const burstX = 15 + Math.random() * 70;
    const burstY = 20 + Math.random() * 35;
    const mainColor = fireworkColors[Math.floor(Math.random() * fireworkColors.length)];
    const secondaryColor = fireworkColors[Math.floor(Math.random() * fireworkColors.length)];
    const burstId = Math.random();
    
    const flash = { id: `flash-${burstId}`, type: 'flash', x: burstX, y: burstY };
    const newParticles = Array.from({ length: 60 }).map((_, i) => {
      const angle = (Math.PI * 2 * i) / 60 + (Math.random() * 0.2);
      const distance = 120 + Math.random() * 180;
      const pColor = Math.random() > 0.3 ? mainColor : secondaryColor;
      const size = 3 + Math.random() * 4;
      return {
        id: `p-${burstId}-${i}`,
        type: 'particle',
        x: burstX,
        y: burstY,
        tx: `${Math.cos(angle) * distance}px`,
        ty: `${Math.sin(angle) * distance + 50}px`,
        color: pColor,
        size: `${size}px`,
        delay: `${Math.random() * 0.1}s`,
        glow: `0 0 ${size * 2}px ${pColor}, 0 0 ${size * 4}px ${pColor}44`
      };
    });

    setElements(prev => [...prev, flash, ...newParticles]);
    setTimeout(() => {
      setElements(prev => prev.filter(el => !el.id.includes(burstId.toString())));
    }, 2000);
  }, []);

  useEffect(() => {
    if (enabled && trigger) {
      createBurst();
      const timers = [300, 600, 1100, 1600].map(d => setTimeout(createBurst, d));
      const interval = setInterval(() => { createBurst(); setTimeout(createBurst, 400); }, 5000);
      return () => { timers.forEach(clearTimeout); clearInterval(interval); };
    } else if (!enabled) {
      setElements([]);
    }
  }, [enabled, trigger, createBurst]);

  if (!enabled || (elements.length === 0 && !trigger)) return null;

  return (
    <div className="firework-container">
      {elements.map((el) => {
        if (el.type === 'flash') return <div key={el.id} className="firework-flash" style={{ left: `${el.x}%`, top: `${el.y}%` }} />;
        return <div key={el.id} className="firework-particle" style={{ left: `${el.x}%`, top: `${el.y}%`, width: el.size, height: el.size, backgroundColor: el.color, boxShadow: el.glow, '--tx': el.tx, '--ty': el.ty, animationDelay: el.delay } as React.CSSProperties} />;
      })}
    </div>
  );
};

const getUserColor = (index: number) => {
  const colors = ['#3b82f6', '#f43f5e', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899', '#06b6d4', '#84cc16', '#f97316', '#6366f1'];
  return colors[index % colors.length];
};

const App: React.FC = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [currentUser, setCurrentUser] = useState('');
  const [recentUser, setRecentUser] = useState('');
  const [activeTab, setActiveTab] = useState<TabType>('input');
  const [records, setRecords] = useState<HealthRecord[]>([]);
  const [deletedRecordIds, setDeletedRecordIds] = useState<Set<string>>(new Set());
  const [selectedUser, setSelectedUser] = useState<string>('');
  const [visualizerResetKey, setVisualizerResetKey] = useState(0); 
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(true);
  const [showSnow, setShowSnow] = useState(true);
  const [showFireworks, setShowFireworks] = useState(true);
  const [isSyncing, setIsSyncing] = useState(false);

  // 초기 로드
  useEffect(() => {
    const savedUser = localStorage.getItem(AUTH_KEY);
    if (savedUser) { setCurrentUser(savedUser); setSelectedUser(savedUser); setIsAuthenticated(true); }
    const lastUser = localStorage.getItem(RECENT_USER_KEY);
    if (lastUser) setRecentUser(lastUser);
    const savedTheme = localStorage.getItem(THEME_KEY);
    if (savedTheme === 'light') { setIsDarkMode(false); document.documentElement.classList.remove('dark'); }
    else { setIsDarkMode(true); document.documentElement.classList.add('dark'); }
    setShowSnow(localStorage.getItem(SNOW_KEY) !== 'false');
    setShowFireworks(localStorage.getItem(FIREWORKS_KEY) !== 'false');

    // 삭제된 ID 로드
    const savedDeleted = localStorage.getItem(DELETED_IDS_KEY);
    if (savedDeleted) { setDeletedRecordIds(new Set(JSON.parse(savedDeleted))); }

    // 기존 기록 로드
    const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (saved) { 
      try { 
        const parsed = JSON.parse(saved);
        setRecords(parsed);
      } catch (e) { console.error(e); } 
    }
  }, []);

  // 삭제된 ID 저장
  useEffect(() => {
    localStorage.setItem(DELETED_IDS_KEY, JSON.stringify(Array.from(deletedRecordIds)));
  }, [deletedRecordIds]);

  // 기록 저장 (로컬 필터링 포함)
  useEffect(() => { 
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(records)); 
  }, [records]);

  // Fix: Added toggle functions for theme, snow, and fireworks to fix "Cannot find name" errors
  const toggleTheme = () => {
    setIsDarkMode(prev => {
      const newVal = !prev;
      localStorage.setItem(THEME_KEY, newVal ? 'dark' : 'light');
      if (newVal) {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }
      return newVal;
    });
  };

  const toggleSnow = () => {
    setShowSnow(prev => {
      const newVal = !prev;
      localStorage.setItem(SNOW_KEY, String(newVal));
      return newVal;
    });
  };

  const toggleFireworks = () => {
    setShowFireworks(prev => {
      const newVal = !prev;
      localStorage.setItem(FIREWORKS_KEY, String(newVal));
      return newVal;
    });
  };

  const syncData = useCallback(async (silent = false) => {
    if (!silent) setIsSyncing(true);
    try {
      const sheetData = await fetchSpreadsheetData();
      
      setRecords(prev => {
        // 1. 현재 로컬에만 있는 기록 (local- 접두어)
        const manualRecords = prev.filter(r => r.id.startsWith('local-'));
        
        // 2. 스프레드시트 데이터에서 삭제된 것 제외
        const filteredSheetData = sheetData.filter(s => !deletedRecordIds.has(s.id));
        
        // 3. 중복 방지 (내용 기반 체크)
        const sheetHashes = new Set(filteredSheetData.map(s => `${s.userName}-${s.bloodSugar}-${s.exerciseMinutes}-${Math.floor(s.weight)}`));
        const filteredManual = manualRecords.filter(m => !sheetHashes.has(`${m.userName}-${m.bloodSugar}-${m.exerciseMinutes}-${Math.floor(m.weight)}`));
        
        return [...filteredManual, ...filteredSheetData];
      });
    } catch (error) { 
        if (!silent) console.error('동기화 오류:', error); 
    } finally {
        if (!silent) setIsSyncing(false);
    }
  }, [deletedRecordIds]);

  useEffect(() => {
    syncData(true);
    const intervalId = setInterval(() => syncData(true), 20000);
    return () => clearInterval(intervalId);
  }, [syncData]);

  const handleLogin = (name: string) => {
    setCurrentUser(name); setSelectedUser(name); setIsAuthenticated(true);
    localStorage.setItem(AUTH_KEY, name); localStorage.setItem(RECENT_USER_KEY, name); setRecentUser(name);
  };

  const handleLogout = () => { setIsAuthenticated(false); localStorage.removeItem(AUTH_KEY); setIsSidebarOpen(false); };

  const handleAddRecord = async (newRecord: Omit<HealthRecord, 'id'>) => {
    const record: HealthRecord = { ...newRecord, id: `local-${crypto.randomUUID()}` };
    setRecords(prev => [record, ...prev]);
    try { 
      await saveHealthRecord(record); 
      setTimeout(() => syncData(true), 3000);
    } catch (error) { console.error(error); }
  };

  const handleDeleteRecord = (id: string) => { 
    if (confirm('이 기록을 앱에서 숨기시겠습니까?\n(삭제 후 동기화 시에도 다시 나타나지 않습니다)')) { 
      // 삭제된 ID 목록에 추가
      setDeletedRecordIds(prev => {
        const next = new Set(prev);
        next.add(id);
        return next;
      });
      // 현재 상태에서 제거
      setRecords(prev => prev.filter(r => r.id !== id)); 
    } 
  };

  const uniqueUsers = useMemo<string[]>(() => {
    const userSet = new Set<string>(records.map((r: HealthRecord) => r.userName));
    if (currentUser) userSet.add(currentUser);
    return Array.from(userSet).sort((a: string, b: string) => {
      if (a === currentUser) return -1;
      if (b === currentUser) return 1;
      return a.localeCompare(b);
    });
  }, [records, currentUser]);

  const userColors = useMemo<Record<string, string>>(() => {
    const sorted = Array.from(new Set(records.map((r: HealthRecord) => r.userName))).sort();
    const map: Record<string, string> = {};
    sorted.forEach((u: string, i: number) => map[u] = getUserColor(i));
    return map;
  }, [records]);
  
  const stats = useMemo(() => {
    const filtered = records.filter(r => !selectedUser || r.userName === selectedUser);
    const now = new Date();
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(now.getDate() - 30);
    const recentRecords = filtered.filter(r => new Date(r.date) >= thirtyDaysAgo);
    if (recentRecords.length === 0) return { avgBS: 0, bsCount: 0, totalEX: 0, exCount: 0, avgEX: 0, avgWT: 0, wtCount: 0, count: 0 };
    const bsList = recentRecords.filter(r => r.bloodSugar > 0);
    const exList = recentRecords.filter(r => r.exerciseMinutes > 0);
    const wtList = recentRecords.filter(r => r.weight > 0);
    return {
      avgBS: bsList.length ? Math.round(bsList.reduce((a, c) => a + c.bloodSugar, 0) / bsList.length) : 0,
      bsCount: bsList.length,
      totalEX: exList.reduce((a, c) => a + c.exerciseMinutes, 0),
      exCount: exList.length,
      avgEX: exList.length ? Math.round(exList.reduce((a, c) => a + c.exerciseMinutes, 0) / exList.length) : 0,
      avgWT: wtList.length ? (wtList.reduce((a, c) => a + c.weight, 0) / wtList.length).toFixed(1) : 0,
      wtCount: wtList.length,
      count: recentRecords.length
    };
  }, [records, selectedUser]);

  const currentWeekStatus = useMemo(() => {
    if (!currentUser) return null;
    const now = new Date();
    const day = now.getDay();
    const diff = now.getDate() - day + (day === 0 ? -6 : 1);
    const startOfWeek = new Date(now);
    startOfWeek.setDate(diff);
    startOfWeek.setHours(0, 0, 0, 0);
    
    const userRecords = records.filter(r => r.userName === currentUser);
    const thisWeekRecords = userRecords.filter(r => new Date(r.date) >= startOfWeek);
    
    const bsCount = thisWeekRecords.filter(r => r.bloodSugar > 0).length;
    // 횟수 기준 3회 이상
    const exCount = thisWeekRecords.filter(r => r.exerciseMinutes > 0).length;
    
    return { isBsMet: bsCount >= 1, isExMet: exCount >= 3, hasAnySuccess: bsCount >= 1 || exCount >= 3 };
  }, [records, currentUser]);

  if (!isAuthenticated) return <LoginPage onLogin={handleLogin} recentUser={recentUser} />;

  const StatCard = ({ title, value, unit, Icon, color }: any) => (
    <div className={`bg-white/20 dark:bg-slate-900/30 backdrop-blur-xl p-3.5 rounded-2xl border border-white/20 dark:border-slate-800/50 shadow-lg relative overflow-hidden group transition-all hover:bg-white/30 dark:hover:bg-slate-900/40`}>
      <div className="relative z-10 flex items-center justify-between h-full">
         <div className="flex flex-col justify-center gap-0.5">
             <span className="text-[9px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-tighter mb-0.5">{title}</span>
             <span className={`text-2xl font-black tracking-tighter leading-none ${color}`}>{value}</span>
             <span className="text-[9px] font-medium text-slate-500 dark:text-slate-500 leading-none">{unit}</span>
         </div>
         <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${color.replace('text-', 'bg-')}/10 dark:${color.replace('text-', 'bg-')}/20 shrink-0`}>
            <Icon size={20} className={color} strokeWidth={2.5} />
         </div>
      </div>
    </div>
  );

  return (
    <div className="h-[100dvh] flex flex-col bg-slate-100 dark:bg-slate-950 overflow-hidden text-slate-900 dark:text-slate-100 transition-colors duration-300">
      <Snowfall enabled={showSnow && !!currentWeekStatus?.isBsMet} />
      <Confetti enabled={showFireworks && !!currentWeekStatus?.isExMet} trigger={!!currentWeekStatus?.isExMet} />

      {isSidebarOpen && <div className="fixed inset-0 bg-black/40 backdrop-blur-md z-50" onClick={() => setIsSidebarOpen(false)} />}
      <aside className={`fixed top-0 left-0 h-full w-72 bg-white/40 dark:bg-slate-900/50 backdrop-blur-2xl z-[60] shadow-2xl transition-transform duration-300 ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="p-6 h-full flex flex-col relative z-10">
          <div className="flex justify-between items-center mb-8">
            <h2 className="font-black text-xl flex items-center gap-2 tracking-tighter text-slate-900 dark:text-white"><HeartPulse className="text-blue-600"/> 메뉴</h2>
            <button onClick={() => setIsSidebarOpen(false)} className="p-2 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"><X size={24}/></button>
          </div>
          <div className="flex-1 space-y-1 overflow-y-auto no-scrollbar">
            <button onClick={() => {setSelectedUser(''); setIsSidebarOpen(false); syncData();}} className={`w-full text-left p-4 rounded-2xl font-black tracking-tighter flex items-center gap-3 transition-all ${selectedUser === '' ? 'bg-blue-600 text-white shadow-lg' : 'text-slate-600 dark:text-slate-400 hover:bg-white/20 dark:hover:bg-slate-800/40 border border-transparent hover:border-white/20'}`}>
              <Users size={18}/> 전체 사용자
            </button>
            <div className="h-px bg-white/10 dark:bg-slate-800/50 my-4" />
            {uniqueUsers.map((user: string) => {
              const color = userColors[user] || '#94a3b8';
              const isSelected = selectedUser === user;
              return (
                <button 
                  key={user} 
                  onClick={() => {setSelectedUser(user); setIsSidebarOpen(false);}} 
                  className={`w-full text-left p-4 rounded-2xl font-black tracking-tighter truncate flex items-center gap-3 transition-all ${isSelected ? 'shadow-lg border border-white/20' : 'hover:bg-white/20 dark:hover:bg-slate-800/40 border border-transparent'}`}
                  style={isSelected ? { backgroundColor: color, color: 'white' } : { color: isDarkMode ? '#94a3b8' : '#475569' }}
                >
                  <div className="w-6 h-6 rounded-full flex items-center justify-center text-[10px]" style={{ backgroundColor: isSelected ? 'rgba(255,255,255,0.2)' : (isDarkMode ? '#1e293b' : '#f1f5f9'), color: isSelected ? 'white' : color }}>
                    {user.charAt(0)}
                  </div>
                  {user}
                </button>
              );
            })}
          </div>
          <div className="mt-4 pt-4 border-t border-white/10 dark:border-slate-800/50">
             <button onClick={toggleTheme} className="w-full p-4 flex items-center justify-between text-slate-600 dark:text-slate-300 font-bold tracking-tight bg-white/10 dark:bg-slate-800/50 rounded-2xl hover:bg-white/20 dark:hover:bg-slate-700/50 transition-colors shadow-inner border border-white/10 dark:border-transparent">
                <div className="flex items-center gap-3">
                    {isDarkMode ? <Moon size={18} className="text-indigo-400"/> : <Sun size={18} className="text-orange-400"/>}
                    <span className="text-sm">다크 모드</span>
                </div>
                <div className={`w-10 h-5 rounded-full relative transition-colors ${isDarkMode ? 'bg-indigo-500' : 'bg-slate-400'}`}>
                    <div className={`absolute top-1 w-3 h-3 rounded-full bg-white shadow-sm transition-transform duration-300 ${isDarkMode ? 'left-6' : 'left-1'}`} />
                </div>
             </button>
          </div>
          <button onClick={handleLogout} className="mt-4 p-4 flex items-center justify-center gap-2 text-rose-500 font-black tracking-tighter bg-rose-50/30 dark:bg-rose-900/20 rounded-2xl active:scale-95 hover:bg-rose-100/40 transition-colors border border-rose-200/20 dark:border-transparent"><LogOut size={18}/> 로그아웃</button>
        </div>
      </aside>

      <header className="h-16 shrink-0 bg-white/30 dark:bg-slate-900/30 backdrop-blur-xl border-b border-white/20 dark:border-slate-800/50 flex items-center justify-between px-5 z-40 sticky top-0 transition-colors shadow-sm">
        <div className="flex items-center gap-2">
          <button onClick={() => setIsSidebarOpen(true)} className="p-2 -ml-2 text-slate-600 dark:text-slate-300 hover:bg-white/20 dark:hover:bg-slate-800/50 rounded-xl transition-colors"><Menu size={22}/></button>
          <button 
            onClick={() => syncData()} 
            disabled={isSyncing}
            className={`p-2 rounded-xl transition-all ${isSyncing ? 'text-blue-500' : 'text-slate-500 hover:bg-white/20 dark:hover:bg-slate-800/50 active:scale-90'}`}
            title="데이터 새로고침"
          >
            <RefreshCw size={18} className={isSyncing ? 'animate-spin' : ''} />
          </button>
        </div>
        
        <div className="flex items-center gap-1.5 px-2">
           <button onClick={toggleSnow} className={`w-9 h-9 rounded-xl flex items-center justify-center transition-all active:scale-90 border backdrop-blur-md ${currentWeekStatus?.isBsMet ? 'border-rose-500/50 shadow-[0_0_10px_rgba(244,63,94,0.3)] bg-rose-50/50 dark:bg-rose-900/20' : 'border-slate-200/20 dark:border-slate-800 bg-slate-100/30 dark:bg-slate-900/30'} ${showSnow && currentWeekStatus?.isBsMet ? 'text-rose-500' : 'text-slate-400'}`} title="혈당 미션 완료">
             <Flame size={18} fill={(showSnow && currentWeekStatus?.isBsMet) ? "currentColor" : "none"} fillOpacity={0.1} />
           </button>
           <button onClick={toggleFireworks} className={`w-9 h-9 rounded-xl flex items-center justify-center transition-all active:scale-90 border backdrop-blur-md ${currentWeekStatus?.isExMet ? 'border-blue-500/50 shadow-[0_0_10px_rgba(59,130,246,0.3)] bg-blue-50/50 dark:bg-blue-900/20' : 'border-slate-200/20 dark:border-slate-800 bg-slate-100/30 dark:bg-slate-900/30'} ${showFireworks && currentWeekStatus?.isExMet ? 'text-blue-500' : 'text-slate-400'}`} title="운동 미션 완료">
             <Dumbbell size={18} fill={(showFireworks && currentWeekStatus?.isExMet) ? "currentColor" : "none"} fillOpacity={0.1} />
           </button>
        </div>

        <div className="flex items-center gap-2">
           <button onClick={() => {setSelectedUser(''); setVisualizerResetKey(prev => prev + 1); syncData();}} className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all active:scale-95 border backdrop-blur-md ${selectedUser === '' ? 'bg-blue-600 border-blue-600 text-white shadow-md' : 'bg-white/40 dark:bg-slate-800/40 border-white/20 dark:border-slate-700 text-slate-500 dark:text-slate-400 shadow-sm'}`}>
             <Users size={18} />
           </button>
           <button onClick={() => setSelectedUser(currentUser)} className={`h-10 px-4 rounded-xl text-xs font-black transition-all active:scale-95 border backdrop-blur-md flex items-center justify-center min-w-[70px] ${selectedUser === currentUser ? 'bg-slate-900/80 dark:bg-white/80 border-slate-900 dark:border-white text-white dark:text-slate-900 shadow-md' : 'bg-white/40 dark:bg-slate-800/40 border-white/20 dark:border-slate-700 text-slate-600 dark:text-slate-300 shadow-sm'}`}>
             {currentUser}
           </button>
           <button onClick={handleLogout} className="w-10 h-10 rounded-xl flex items-center justify-center transition-all active:scale-95 border backdrop-blur-md bg-white/40 dark:bg-slate-800/40 border-white/20 dark:border-slate-700 text-rose-500 dark:text-rose-400 shadow-sm hover:bg-rose-50 dark:hover:bg-rose-900/20">
             <LogOut size={18} />
           </button>
        </div>
      </header>

      <main className={`flex-1 relative z-10 ${activeTab === 'charts' ? 'overflow-visible' : 'overflow-hidden'}`}>
        <div className={`max-w-4xl mx-auto h-full p-3 lg:p-6 ${activeTab === 'stats' ? 'overflow-hidden' : (activeTab === 'charts' ? 'overflow-visible' : 'overflow-y-auto no-scrollbar')}`}>
          {activeTab === 'input' && (
            <div className="flex flex-col h-full gap-2">
               <div className="flex-1 flex flex-col items-center justify-center min-h-0 overflow-y-auto no-scrollbar py-2">
                 <div className="w-full max-w-md animate-in fade-in slide-in-from-bottom-4 duration-500">
                   <RecordForm onAdd={handleAddRecord} currentUser={currentUser} />
                 </div>
               </div>
               <div className="shrink-0 mt-auto pb-2">
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
                    <StatCard title="평균 혈당" value={stats.avgBS} unit={`mg/dL (${stats.bsCount}회)`} Icon={Flame} color="text-rose-500" />
                    <StatCard title="총 운동" value={stats.totalEX} unit={`분 (${stats.exCount}회)`} Icon={Clock} color="text-blue-500" />
                    <StatCard title="1회 평균 운동" value={stats.avgEX} unit={`분/회`} Icon={Dumbbell} color="text-indigo-500" />
                    <StatCard title="평균 체중" value={stats.avgWT} unit={`kg`} Icon={Scale} color="text-emerald-500" />
                  </div>
               </div>
            </div>
          )}
          {activeTab === 'charts' && (
            <div className="h-full animate-in fade-in slide-in-from-right-4 duration-500">
              <Visualizer records={records} selectedUser={selectedUser} currentUser={currentUser} resetKey={visualizerResetKey} onSelectUser={setSelectedUser} isDarkMode={isDarkMode} />
            </div>
          )}
          {activeTab === 'stats' && (
            <div className="h-full animate-in fade-in slide-in-from-bottom-4 duration-500 overflow-y-auto no-scrollbar">
              <StatisticsDashboard records={records} selectedUser={selectedUser} isDarkMode={isDarkMode} />
            </div>
          )}
          {activeTab === 'dashboard' && (
            <div className="h-full animate-in fade-in slide-in-from-bottom-4 duration-500 overflow-y-auto no-scrollbar">
              <WeeklyGoalTracker records={records} selectedUser={selectedUser} />
            </div>
          )}
          {activeTab === 'history' && (
            <div className="bg-white/20 dark:bg-slate-900/30 backdrop-blur-2xl rounded-2xl border border-white/20 dark:border-slate-800/50 shadow-xl overflow-hidden h-full animate-in fade-in slide-in-from-left-4 duration-500">
              <RecordTable records={selectedUser ? records.filter(r => r.userName === selectedUser) : records} onDelete={handleDeleteRecord} onRefresh={() => syncData()} isSyncing={isSyncing} />
            </div>
          )}
        </div>
      </main>

      <nav className="h-16 shrink-0 bg-white/30 dark:bg-slate-900/30 backdrop-blur-2xl border-t border-white/20 dark:border-slate-800/50 flex items-center justify-around px-2 mx-2 mb-2 rounded-2xl shadow-2xl z-50 transition-colors">
        <NavButton active={activeTab === 'input'} icon={<PlusCircle size={24} fill={activeTab === 'input' ? 'currentColor' : 'none'}/>} label="기록" onClick={() => setActiveTab('input')} />
        <NavButton active={activeTab === 'charts'} icon={<LineChart size={20}/>} label="분석" onClick={() => setActiveTab('charts')} />
        <NavButton active={activeTab === 'stats'} icon={<BarChart3 size={20}/>} label="통계" onClick={() => setActiveTab('stats')} />
        <NavButton active={activeTab === 'dashboard'} icon={<LayoutDashboard size={20}/>} label="미션" onClick={() => setActiveTab('dashboard')} />
        <NavButton active={activeTab === 'history'} icon={<List size={20}/>} label="로그" onClick={() => setActiveTab('history')} />
      </nav>
    </div>
  );
};

const NavButton = ({ active, icon, label, onClick }: any) => (
  <button onClick={onClick} className={`flex-1 flex flex-col items-center gap-1 transition-all duration-300 ${active ? 'text-blue-600 dark:text-blue-400 scale-105' : 'text-slate-500 dark:text-slate-600 hover:text-slate-700'}`}>
    <div className={`p-1.5 rounded-xl ${active ? 'bg-blue-50/50 dark:bg-blue-900/30 backdrop-blur-sm shadow-inner' : ''}`}>{icon}</div>
    <span className="text-[9px] font-black tracking-tighter">{label}</span>
  </button>
);

export default App;
