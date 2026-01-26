
import React, { useState } from 'react';
import { DayOfWeek, HealthRecord } from '../types';
import { Save, Calendar, Activity, Weight, Clock, RefreshCw, User, AlertTriangle } from 'lucide-react';
import { hasScriptUrl } from '../services/spreadsheetService';

interface RecordFormProps {
  onAdd: (record: Omit<HealthRecord, 'id'>) => Promise<void>;
  currentUser: string;
}

interface ValidationErrors {
  userName?: string;
  // Numeric fields are now optional for validation
}

const RecordForm: React.FC<RecordFormProps> = ({ onAdd, currentUser }) => {
  const getTodayString = () => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  };

  const [userName, setUserName] = useState(currentUser);
  const [dateStr, setDateStr] = useState(getTodayString());
  const [bloodSugar, setBloodSugar] = useState('');
  const [exerciseMinutes, setExerciseMinutes] = useState('');
  const [weight, setWeight] = useState('');
  const [errors, setErrors] = useState<ValidationErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const isConfigured = hasScriptUrl();

  const validate = (): boolean => {
    const newErrors: ValidationErrors = {};
    if (!userName.trim()) newErrors.userName = '필수';
    // Removed mandatory check for numeric fields to allow auto-0 input
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setIsSubmitting(true);
    try {
      const selectedDate = new Date(dateStr);
      const now = new Date();
      selectedDate.setHours(now.getHours(), now.getMinutes(), now.getSeconds());
      const days: DayOfWeek[] = ['일', '월', '화', '수', '목', '금', '토'];
      
      // 값이 비어있으면 0으로 처리하여 저장 (Visualizer에서 0은 필터링됨)
      await onAdd({
        userName: userName.trim(),
        day: days[selectedDate.getDay()],
        bloodSugar: bloodSugar === '' ? 0 : Number(bloodSugar),
        exerciseMinutes: exerciseMinutes === '' ? 0 : Number(exerciseMinutes),
        weight: weight === '' ? 0 : Number(weight),
        date: selectedDate.toISOString()
      });
      
      setBloodSugar('');
      setExerciseMinutes('');
      setWeight('');
      setErrors({});
    } catch (e) {
      console.error(e);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-white/10 dark:bg-slate-900/30 backdrop-blur-2xl p-6 rounded-3xl shadow-2xl border border-white/20 dark:border-slate-800/50 flex flex-col justify-center animate-in fade-in zoom-in duration-500 transition-all">
      {!isConfigured && (
        <div className="bg-amber-100/30 dark:bg-amber-900/20 p-2.5 rounded-xl border border-amber-300/30 dark:border-amber-800/30 mb-4 text-[10px] backdrop-blur-md">
          <div className="flex items-center gap-2 mb-1">
            <AlertTriangle size={12} className="text-amber-600 dark:text-amber-500" />
            <p className="font-bold text-amber-800 dark:text-amber-400">시트 저장 미설정</p>
          </div>
          <p className="text-amber-700 dark:text-amber-300 leading-tight">
            데이터 보관을 위해 <b>Apps Script URL</b> 설정을 권장합니다.
          </p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-3">
          <div className="relative group">
            <User size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 dark:text-slate-400 transition-colors" />
            <input
              type="text"
              value={userName}
              onChange={(e) => setUserName(e.target.value)}
              className={`w-full bg-white/10 dark:bg-slate-800/20 pl-11 pr-4 py-3.5 border rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:bg-white/20 dark:focus:bg-slate-800/40 backdrop-blur-md transition-all text-sm font-black tracking-tight text-slate-900 dark:text-white shadow-inner ${errors.userName ? 'border-rose-500/50' : 'border-white/20 dark:border-transparent'}`}
              placeholder="이름"
            />
            {errors.userName && <span className="absolute right-4 top-1/2 -translate-y-1/2 text-[10px] text-rose-500 font-black">필수</span>}
          </div>

          <div className="relative group">
            <Calendar size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 dark:text-slate-400 transition-colors" />
            <input
              type="date"
              value={dateStr}
              onChange={(e) => setDateStr(e.target.value)}
              className="w-full bg-white/10 dark:bg-slate-800/20 pl-11 pr-4 py-3.5 border border-white/20 dark:border-transparent rounded-2xl focus:outline-none focus:bg-white/20 dark:focus:bg-slate-800/40 focus:ring-2 focus:ring-blue-500/30 backdrop-blur-md transition-all text-sm font-black tracking-tight text-slate-900 dark:text-white dark:[color-scheme:dark] shadow-inner"
            />
          </div>
          
          <div className="grid grid-cols-2 gap-3">
            <div className="relative group">
              <Activity size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-rose-500/70 dark:text-rose-500 transition-colors" />
              <input
                type="number"
                inputMode="numeric"
                value={bloodSugar}
                onChange={(e) => setBloodSugar(e.target.value)}
                className="w-full bg-white/10 dark:bg-slate-800/20 pl-11 pr-4 py-3.5 border border-white/20 dark:border-transparent rounded-2xl focus:outline-none focus:bg-white/20 dark:focus:bg-slate-800/40 focus:ring-2 focus:ring-rose-500/30 backdrop-blur-md transition-all text-sm font-black tracking-tight text-slate-900 dark:text-white shadow-inner"
                placeholder="혈당 (미입력시 0)"
              />
            </div>
            <div className="relative group">
              <Weight size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-indigo-500/70 dark:text-indigo-400 transition-colors" />
              <input
                type="number"
                step="0.1"
                inputMode="decimal"
                value={weight}
                onChange={(e) => setWeight(e.target.value)}
                className="w-full bg-white/10 dark:bg-slate-800/20 pl-11 pr-4 py-3.5 border border-white/20 dark:border-transparent rounded-2xl focus:outline-none focus:bg-white/20 dark:focus:bg-slate-800/40 focus:ring-2 focus:ring-indigo-500/30 backdrop-blur-md transition-all text-sm font-black tracking-tight text-slate-900 dark:text-white shadow-inner"
                placeholder="체중 (미입력시 0)"
              />
            </div>
          </div>

          <div className="relative group">
            <Clock size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-blue-500/70 dark:text-blue-400 transition-colors" />
            <input
              type="number"
              inputMode="numeric"
              value={exerciseMinutes}
              onChange={(e) => setExerciseMinutes(e.target.value)}
              className="w-full bg-white/10 dark:bg-slate-800/20 pl-11 pr-4 py-3.5 border border-white/20 dark:border-transparent rounded-2xl focus:outline-none focus:bg-white/20 dark:focus:bg-slate-800/40 focus:ring-2 focus:ring-blue-500/30 backdrop-blur-md transition-all text-sm font-black tracking-tight text-slate-900 dark:text-white shadow-inner"
              placeholder="운동 시간 (분, 미입력시 0)"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className={`w-full font-black py-4 rounded-2xl transition-all shadow-xl active:scale-[0.98] flex justify-center items-center gap-2 mt-2 text-sm tracking-tight ${
            isSubmitting ? 'bg-white/10 dark:bg-slate-800/50 text-slate-500' : 'bg-blue-600 hover:bg-blue-700 text-white shadow-blue-500/20'
          }`}
        >
          {isSubmitting ? (
            <RefreshCw size={18} className="animate-spin" />
          ) : (
            <>
              <Save size={18} />
              <span>기록 저장하기</span>
            </>
          )}
        </button>
      </form>
    </div>
  );
};

export default RecordForm;
