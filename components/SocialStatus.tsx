import React, { useState, useEffect } from 'react';
import { Users, Zap } from 'lucide-react';

export const SocialStatus: React.FC = () => {
  const [onlineCount, setOnlineCount] = useState(142);
  const [recentAction, setRecentAction] = useState("누군가 방금 책을 펼쳤어요");
  const [showAction, setShowAction] = useState(true);

  // Mock real-time updates
  useEffect(() => {
    const countInterval = setInterval(() => {
      setOnlineCount(prev => prev + Math.floor(Math.random() * 3) - 1);
    }, 5000);

    const actions = [
      "누군가 방금 물 한 잔을 마셨어요 💧",
      "친구가 약속을 지켰어요! 🎉",
      "누군가 창문을 열고 환기했어요 🪟",
      "친구가 힘을 내서 일어났어요 💪",
      "누군가 오늘 기분을 기록했어요 📝",
      "친구가 공부를 시작했어요 📚"
    ];

    const actionInterval = setInterval(() => {
      setShowAction(false);
      setTimeout(() => {
        setRecentAction(actions[Math.floor(Math.random() * actions.length)]);
        setShowAction(true);
      }, 500);
    }, 8000);

    return () => {
      clearInterval(countInterval);
      clearInterval(actionInterval);
    };
  }, []);

  return (
    <div className="bg-white rounded-[2rem] p-5 shadow-[0_4px_20px_rgb(0,0,0,0.03)] border border-slate-100 mb-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-2">
            <div className="relative">
                <div className="w-3 h-3 bg-emerald-400 rounded-full animate-ping absolute opacity-75"></div>
                <div className="w-3 h-3 bg-emerald-400 rounded-full relative shadow-sm"></div>
            </div>
            <span className="font-bold text-slate-700 text-sm soft-font">
                지금 <span className="text-emerald-500">{onlineCount}명</span>의 친구들이 함께해요
            </span>
        </div>
        <Users size={18} className="text-slate-300" />
      </div>

      <div className="flex -space-x-2 overflow-hidden mb-4 pl-1">
        {[1, 2, 3, 4, 5].map((i) => (
          <div key={i} className={`inline-block h-9 w-9 rounded-full ring-2 ring-white bg-sky-${100 * i} flex items-center justify-center text-xs font-bold text-sky-600 bg-sky-100`}>
            {String.fromCharCode(64 + i)}
          </div>
        ))}
        <div className="inline-block h-9 w-9 rounded-full ring-2 ring-white bg-slate-100 flex items-center justify-center text-xs text-slate-400">
            +
        </div>
      </div>

      <div className={`
        bg-sky-50 rounded-2xl p-3.5 flex items-center space-x-3 transition-opacity duration-500
        ${showAction ? 'opacity-100' : 'opacity-0'}
      `}>
        <div className="bg-white p-1.5 rounded-full shadow-sm text-sky-400">
            <Zap size={16} className="fill-current" />
        </div>
        <p className="text-xs text-sky-800 font-medium">
            {recentAction}
        </p>
      </div>
      <p className="text-[11px] text-slate-400 mt-3 text-center">
        우리는 각자의 방에 있지만, 마음은 연결되어 있어요.
      </p>
    </div>
  );
};