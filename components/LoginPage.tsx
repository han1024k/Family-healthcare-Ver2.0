
import React, { useState } from 'react';
import { HeartPulse, ArrowRight } from 'lucide-react';

interface LoginPageProps {
  onLogin: (name: string) => void;
  recentUser?: string;
}

const LoginPage: React.FC<LoginPageProps> = ({ onLogin, recentUser }) => {
  const [name, setName] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const nameToLogin = name.trim() || recentUser;
    
    if (nameToLogin) {
      onLogin(nameToLogin);
    } else {
      alert('이름을 입력해주세요.');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col items-center justify-center p-4 transition-colors duration-300">
      <div className="max-w-md w-full bg-white dark:bg-slate-900 rounded-2xl shadow-xl border border-slate-100 dark:border-slate-800 overflow-hidden animate-in fade-in zoom-in duration-300">
        
        {/* Header Section */}
        <div className="bg-gradient-to-r from-blue-600 to-indigo-600 p-8 text-center">
          <div className="bg-white/20 w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4 backdrop-blur-sm shadow-inner">
            <HeartPulse className="text-white" size={32} />
          </div>
          <h1 className="text-2xl font-bold text-white mb-1">우리가족 건강관리</h1>
        </div>

        {/* Form Section */}
        <div className="p-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <label htmlFor="name" className="text-sm font-semibold text-slate-600 dark:text-slate-400 block ml-1">
                사용자 이름
              </label>
              <input
                id="name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={recentUser ? `${recentUser} (으)로 시작하기` : "이름을 입력하세요 (예: 홍길동)"}
                className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white dark:focus:bg-slate-800 transition-all text-slate-800 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500"
                autoFocus
              />
            </div>

            <button
              type="submit"
              className="w-full bg-slate-900 dark:bg-slate-700 hover:bg-blue-600 dark:hover:bg-blue-500 text-white font-bold py-3.5 rounded-xl transition-all shadow-lg shadow-slate-200 dark:shadow-black/50 hover:shadow-blue-200 dark:hover:shadow-blue-900/30 active:scale-[0.98] flex items-center justify-center gap-2 group"
            >
              <span>시작하기</span>
              <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
            </button>
          </form>

          <div className="mt-8 pt-6 border-t border-slate-100 dark:border-slate-800 text-center">
             <p className="text-xs text-slate-400 dark:text-slate-500">
               데이터는 안전하게 저장되며, 스프레드시트와 연동됩니다.
             </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
