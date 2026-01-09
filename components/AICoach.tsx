
import React, { useState, useEffect } from 'react';
import { HealthRecord } from '../types';
import { getHealthInsight } from '../services/geminiService';
import { Sparkles, RefreshCw } from 'lucide-react';

interface AICoachProps {
  records: HealthRecord[];
  selectedUser: string;
}

const AICoach: React.FC<AICoachProps> = ({ records, selectedUser }) => {
  const [insight, setInsight] = useState<string>('');
  const [loading, setLoading] = useState(false);

  const fetchInsight = async () => {
    if (!selectedUser) return;
    setLoading(true);
    const result = await getHealthInsight(records, selectedUser);
    setInsight(result);
    setLoading(false);
  };

  useEffect(() => {
    if (selectedUser) {
      fetchInsight();
    } else {
      setInsight('사용자를 선택하시면 맞춤형 건강 분석을 제공해 드립니다.');
    }
  }, [selectedUser]);

  return (
    <div className="bg-gradient-to-br from-indigo-500 to-purple-600 p-6 rounded-xl text-white shadow-lg relative overflow-hidden group">
      <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
        <Sparkles size={80} />
      </div>
      <div className="relative z-10">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-xl font-bold flex items-center gap-2">
            <Sparkles size={20} className="text-yellow-300" />
            VitalTrack AI 건강 코치
          </h3>
          {selectedUser && (
            <button 
              onClick={fetchInsight}
              disabled={loading}
              className="p-2 hover:bg-white/10 rounded-full transition-colors disabled:opacity-50"
            >
              <RefreshCw size={18} className={loading ? 'animate-spin' : ''} />
            </button>
          )}
        </div>
        
        {loading ? (
          <div className="flex flex-col gap-2">
            <div className="h-4 w-3/4 bg-white/20 rounded animate-pulse"></div>
            <div className="h-4 w-full bg-white/20 rounded animate-pulse"></div>
            <div className="h-4 w-5/6 bg-white/20 rounded animate-pulse"></div>
          </div>
        ) : (
          <div className="text-sm md:text-base leading-relaxed font-medium">
            {insight}
          </div>
        )}
      </div>
    </div>
  );
};

export default AICoach;
