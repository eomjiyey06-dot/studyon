import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, Smile, Frown, Meh, Calendar as CalendarIcon, Clock, Users, Zap } from 'lucide-react';

interface CalendarViewProps {
  currentMood: string | null;
}

interface DayStats {
  mood: string | null;
  studyMinutes: number;
  friendCount: number;
  xpEarned: number;
}

export const CalendarView: React.FC<CalendarViewProps> = ({ currentMood }) => {
  const today = new Date();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDay, setSelectedDay] = useState<number>(today.getDate());

  const currentMonth = currentDate.getMonth();
  const currentYear = currentDate.getFullYear();

  // Mock data generator for demonstration
  const getDayStats = (day: number): DayStats => {
    // Deterministic pseudo-random based on date
    const seed = currentYear * 10000 + currentMonth * 100 + day;
    const isToday = day === today.getDate() && currentMonth === today.getMonth();
    
    if (day > today.getDate() && currentMonth === today.getMonth()) {
      return { mood: null, studyMinutes: 0, friendCount: 0, xpEarned: 0 };
    }

    if (isToday) {
        return { 
            mood: currentMood, 
            studyMinutes: 45, 
            friendCount: 142, 
            xpEarned: 150 
        };
    }
    
    const random = (seed * 9301 + 49297) % 233280;
    const hasActivity = (random % 10) > 2; // 70% active days
    
    return {
      mood: hasActivity ? ['happy', 'neutral', 'sad', 'anxious', 'happy', 'neutral'][random % 6] : null,
      studyMinutes: hasActivity ? (random % 180) + 20 : 0,
      friendCount: hasActivity ? (random % 50) + 10 : 0,
      xpEarned: hasActivity ? (random % 200) + 50 : 0
    };
  };

  const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
  const firstDayOfMonth = new Date(currentYear, currentMonth, 1).getDay();

  const handlePrevMonth = () => {
    setCurrentDate(new Date(currentYear, currentMonth - 1, 1));
    setSelectedDay(1);
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(currentYear, currentMonth + 1, 1));
    setSelectedDay(1);
  };

  const renderMoodIcon = (mood: string | null) => {
    switch (mood) {
      case 'happy': return <div className="w-1.5 h-1.5 rounded-full bg-sky-400" />;
      case 'neutral': return <div className="w-1.5 h-1.5 rounded-full bg-slate-400" />;
      case 'sad': return <div className="w-1.5 h-1.5 rounded-full bg-blue-400" />;
      case 'anxious': return <div className="w-1.5 h-1.5 rounded-full bg-indigo-400" />;
      default: return null;
    }
  };

  const days = [];
  for (let i = 0; i < firstDayOfMonth; i++) {
    days.push(<div key={`empty-${i}`} className="h-20"></div>);
  }

  for (let d = 1; d <= daysInMonth; d++) {
    const isSelected = d === selectedDay;
    const isToday = d === today.getDate() && currentMonth === today.getMonth();
    const stats = getDayStats(d);
    
    days.push(
      <button 
        key={d} 
        onClick={() => setSelectedDay(d)}
        className={`
          h-20 flex flex-col items-center justify-between py-2 rounded-2xl border transition-all relative overflow-hidden
          ${isSelected 
            ? 'bg-sky-50 border-sky-400 ring-1 ring-sky-400 z-10' 
            : 'bg-white border-transparent hover:border-sky-200 hover:shadow-sm'}
        `}
      >
        <span className={`text-xs font-medium ${isToday ? 'text-sky-500 font-bold' : 'text-slate-400'}`}>
          {d}
        </span>
        
        <div className="flex flex-col items-center gap-1">
            {stats.mood && renderMoodIcon(stats.mood)}
            
            {stats.studyMinutes > 0 && (
                <div className="w-8 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                    <div 
                        className={`h-full rounded-full ${stats.studyMinutes > 60 ? 'bg-sky-400' : 'bg-sky-200'}`} 
                        style={{ width: `${Math.min(stats.studyMinutes / 120 * 100, 100)}%` }}
                    />
                </div>
            )}

            {stats.friendCount > 0 && (
                 <div className="flex items-center space-x-0.5">
                    <div className="w-1 h-1 rounded-full bg-indigo-300"></div>
                    <span className="text-[8px] text-slate-300">+{stats.friendCount}</span>
                 </div>
            )}
        </div>
      </button>
    );
  }

  const selectedStats = getDayStats(selectedDay);

  return (
    <div className="space-y-6 animate-fade-in pb-20">
      {/* Header */}
      <div className="bg-white rounded-[2rem] p-6 shadow-sm border border-slate-100">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-slate-800 flex items-center soft-font">
            <CalendarIcon className="mr-2 text-sky-400" size={24} />
            나의 발자국
          </h2>
          <div className="flex items-center space-x-4 bg-slate-50 rounded-xl p-1">
            <button onClick={handlePrevMonth} className="p-1.5 hover:bg-white rounded-lg shadow-sm transition-all text-slate-500"><ChevronLeft size={20} /></button>
            <span className="text-slate-700 font-bold text-sm min-w-[80px] text-center">{currentYear}년 {currentMonth + 1}월</span>
            <button onClick={handleNextMonth} className="p-1.5 hover:bg-white rounded-lg shadow-sm transition-all text-slate-500"><ChevronRight size={20} /></button>
          </div>
        </div>

        <div className="grid grid-cols-7 gap-1 mb-3 text-center">
          {['일', '월', '화', '수', '목', '금', '토'].map((day, i) => (
            <div key={day} className={`text-xs font-bold ${i === 0 ? 'text-rose-400' : 'text-slate-400'}`}>
              {day}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-1">
          {days}
        </div>
      </div>

      {/* Daily Detail Card */}
      <div className="bg-white rounded-[2rem] p-6 shadow-sm border border-slate-100 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-sky-50 rounded-full -mr-10 -mt-10 opacity-70"></div>
        
        <h3 className="text-lg font-bold text-slate-800 mb-6 flex items-center soft-font">
            <span className="bg-sky-100 text-sky-600 px-3 py-1 rounded-xl text-sm mr-2 shadow-sm">
                {currentMonth + 1}월 {selectedDay}일
            </span>
            의 이야기
        </h3>

        {selectedStats.studyMinutes === 0 && !selectedStats.mood ? (
             <p className="text-slate-400 text-sm py-4 text-center">조용한 하루였네요. 푹 쉬는 것도 중요해요 ☁️</p>
        ) : (
            <div className="grid grid-cols-2 gap-4">
                <div className="bg-slate-50 p-5 rounded-3xl flex flex-col justify-center relative overflow-hidden">
                    <div className="flex items-center text-slate-400 text-xs mb-1 z-10">
                        <Clock size={14} className="mr-1" /> 공부 시간
                    </div>
                    <div className="text-xl font-bold text-slate-700 z-10">
                        {Math.floor(selectedStats.studyMinutes / 60)}시간 {selectedStats.studyMinutes % 60}분
                    </div>
                    <div className="absolute right-0 bottom-0 w-16 h-16 bg-slate-100 rounded-full -mr-6 -mb-6"></div>
                </div>

                <div className="bg-indigo-50 p-5 rounded-3xl flex flex-col justify-center relative overflow-hidden">
                    <div className="flex items-center text-indigo-400 text-xs mb-1 z-10">
                        <Users size={14} className="mr-1" /> 함께한 친구
                    </div>
                    <div className="text-xl font-bold text-indigo-500 z-10">
                        {selectedStats.friendCount}명
                    </div>
                    <div className="absolute right-0 bottom-0 w-16 h-16 bg-indigo-100 rounded-full -mr-6 -mb-6"></div>
                </div>

                <div className="col-span-2 bg-slate-50 p-5 rounded-3xl flex items-center justify-between">
                    <span className="text-sm text-slate-500 font-bold">오늘의 기분</span>
                    <div className="flex items-center">
                        {selectedStats.mood === 'happy' && <span className="flex items-center text-sky-500 font-bold bg-white px-3 py-1 rounded-full shadow-sm"><Smile className="mr-2" size={18}/> 맑음</span>}
                        {selectedStats.mood === 'neutral' && <span className="flex items-center text-slate-500 font-bold bg-white px-3 py-1 rounded-full shadow-sm"><Meh className="mr-2" size={18}/> 구름</span>}
                        {selectedStats.mood === 'sad' && <span className="flex items-center text-blue-400 font-bold bg-white px-3 py-1 rounded-full shadow-sm"><Frown className="mr-2" size={18}/> 비</span>}
                        {selectedStats.mood === 'anxious' && <span className="flex items-center text-indigo-400 font-bold bg-white px-3 py-1 rounded-full shadow-sm"><Frown className="mr-2" size={18}/> 번개</span>}
                        {!selectedStats.mood && <span className="text-slate-400 text-sm">기록 없음</span>}
                    </div>
                </div>
            </div>
        )}
      </div>
      
      <div className="bg-gradient-to-r from-sky-400 to-blue-500 text-white rounded-[2rem] p-6 flex items-start space-x-4 shadow-[0_10px_30px_rgba(14,165,233,0.2)]">
        <div className="p-2.5 bg-white/20 rounded-2xl">
            <Zap size={20} className="text-yellow-200" fill="currentColor" />
        </div>
        <div>
            <h4 className="font-bold text-lg mb-1 soft-font">꾸준함의 힘!</h4>
            <p className="text-sm opacity-90 leading-relaxed font-light">
                작은 점들이 모여 선이 됩니다. 
                오늘도 {selectedStats.friendCount > 0 ? `${selectedStats.friendCount}명의 친구들과 함께` : ''} 
                버텨낸 당신이 정말 자랑스러워요.
            </p>
        </div>
      </div>
    </div>
  );
};