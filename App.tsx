import React, { useState, useEffect } from 'react';
import { Home, MessageCircle, BookOpen, Smile, Frown, Meh, Trophy, CalendarDays, CloudSun, Settings, Key, Lock, ArrowRight } from 'lucide-react';
import { QuestBoard } from './components/QuestBoard';
import { ChatCompanion } from './components/ChatCompanion';
import { StudyRoom } from './components/StudyRoom';
import { CalendarView } from './components/CalendarView';
import { SocialStatus } from './components/SocialStatus';
import { ApiKeyModal } from './components/ApiKeyModal';
import { ViewState, UserStats } from './types';
import { getStoredKey } from './services/geminiService';

function App() {
  const [currentView, setCurrentView] = useState<ViewState>(ViewState.HOME);
  const [userStats, setUserStats] = useState<UserStats>({
    level: 1,
    currentXp: 0,
    nextLevelXp: 100,
    streakDays: 1,
    mood: null
  });
  const [isApiKeyModalOpen, setIsApiKeyModalOpen] = useState(false);
  const [hasApiKey, setHasApiKey] = useState(false);
  
  // Click Effect State
  const [clicks, setClicks] = useState<{id: number, x: number, y: number}[]>([]);

  useEffect(() => {
    // Check for API key on load
    const key = getStoredKey();
    setHasApiKey(!!key);

    const handleClick = (e: MouseEvent) => {
      const id = Date.now();
      setClicks(prev => [...prev, { id, x: e.clientX, y: e.clientY }]);
      setTimeout(() => {
        setClicks(prev => prev.filter(c => c.id !== id));
      }, 800);
    };

    window.addEventListener('click', handleClick);
    return () => window.removeEventListener('click', handleClick);
  }, []);

  const handleModalClose = () => {
      setIsApiKeyModalOpen(false);
      // Re-check key after modal closes
      const key = getStoredKey();
      setHasApiKey(!!key);
  };

  const handleMoodSelect = (mood: 'happy' | 'neutral' | 'sad' | 'anxious') => {
    setUserStats(prev => ({ ...prev, mood }));
  };

  const handleCompleteQuest = (xp: number) => {
    setUserStats(prev => {
      let newXp = prev.currentXp + xp;
      let newLevel = prev.level;
      let nextXp = prev.nextLevelXp;

      if (newXp >= nextXp) {
        newLevel += 1;
        newXp = newXp - nextXp;
        nextXp = Math.floor(nextXp * 1.5);
      }

      return {
        ...prev,
        currentXp: newXp,
        level: newLevel,
        nextLevelXp: nextXp
      };
    });
  };

  const renderContent = () => {
    switch (currentView) {
      case ViewState.HOME:
        return (
          <div className="space-y-6 animate-fade-in">
            {/* Welcome / Mood Section */}
            <div className="bg-sky-100 rounded-[2rem] p-8 text-slate-700 shadow-sm relative overflow-hidden border border-sky-200">
                <div className="absolute top-0 right-0 w-32 h-32 bg-white opacity-40 rounded-full -mr-10 -mt-10 blur-xl animate-pulse"></div>
                <div className="absolute bottom-0 left-0 w-24 h-24 bg-blue-200 opacity-40 rounded-full -ml-5 -mb-5 blur-xl"></div>
                
                <div className="flex justify-between items-start mb-2 relative z-10">
                    <h1 className="text-3xl font-bold soft-font text-slate-800">안녕, 반가워요!</h1>
                    <button 
                        onClick={() => setIsApiKeyModalOpen(true)}
                        className="p-2 bg-white/50 hover:bg-white text-sky-600 rounded-full transition-colors shadow-sm"
                        title="API 키 설정"
                    >
                        <Settings size={20} />
                    </button>
                </div>
                <p className="opacity-80 mb-8 text-slate-600 relative z-10">오늘 마음의 날씨는 어떤가요?</p>
                
                <div className="grid grid-cols-4 gap-3 relative z-10">
                    {[
                        { id: 'happy', icon: Smile, label: '맑음', color: 'bg-sky-300' },
                        { id: 'neutral', icon: Meh, label: '구름', color: 'bg-slate-300' },
                        { id: 'sad', icon: Frown, label: '비', color: 'bg-blue-300' },
                        { id: 'anxious', icon: Frown, label: '번개', color: 'bg-indigo-300' }
                    ].map((item) => (
                        <button
                            key={item.id}
                            onClick={() => handleMoodSelect(item.id as any)}
                            className={`
                                flex flex-col items-center justify-center p-3 rounded-2xl transition-all duration-300
                                ${userStats.mood === item.id 
                                    ? 'bg-white text-sky-600 scale-105 shadow-md ring-2 ring-sky-200' 
                                    : 'bg-white/50 hover:bg-white/80 text-slate-500'}
                            `}
                        >
                            <item.icon className={`mb-2 ${userStats.mood === item.id ? 'fill-current' : ''}`} />
                            <span className="text-xs font-medium soft-font">{item.label}</span>
                        </button>
                    ))}
                </div>
            </div>

            {/* Social Presence Widget */}
            <SocialStatus />

            {/* Stats Card */}
            <div className="bg-white rounded-[2rem] p-6 shadow-[0_4px_20px_rgb(0,0,0,0.03)] border border-slate-100 flex items-center justify-between">
                <div className="flex items-center">
                    <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center text-blue-500 mr-4 shadow-sm">
                        <Trophy size={24} className="fill-current" />
                    </div>
                    <div>
                        <div className="text-sm text-slate-400 font-medium">나의 성장</div>
                        <div className="text-xl font-bold text-slate-700 soft-font">Lv. {userStats.level}</div>
                    </div>
                </div>
                <div className="flex-1 ml-8">
                    <div className="flex justify-between text-xs text-slate-400 mb-2 font-medium">
                        <span>물방울</span>
                        <span>{userStats.currentXp} / {userStats.nextLevelXp}</span>
                    </div>
                    <div className="w-full bg-slate-100 rounded-full h-3 overflow-hidden">
                        <div 
                            className="bg-gradient-to-r from-sky-300 to-blue-400 h-3 rounded-full transition-all duration-1000 ease-out" 
                            style={{ width: `${(userStats.currentXp / userStats.nextLevelXp) * 100}%` }}
                        ></div>
                    </div>
                </div>
            </div>

            {/* Quick Actions */}
            <div className="grid grid-cols-2 gap-4">
                <button 
                    onClick={() => setCurrentView(ViewState.QUESTS)}
                    className="p-6 bg-white rounded-[2rem] shadow-[0_4px_20px_rgb(0,0,0,0.03)] border border-slate-100 hover:border-sky-200 hover:shadow-lg transition-all text-left group"
                >
                    <div className="w-10 h-10 rounded-full bg-sky-100 text-sky-500 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform shadow-sm">
                        <CloudSun size={20} className="fill-current" />
                    </div>
                    <h3 className="font-bold text-slate-700 soft-font text-lg">작은 약속</h3>
                    <p className="text-sm text-slate-400 mt-1">나와의 소중한 약속</p>
                </button>
                <button 
                    onClick={() => setCurrentView(ViewState.STUDY)}
                    className="p-6 bg-white rounded-[2rem] shadow-[0_4px_20px_rgb(0,0,0,0.03)] border border-slate-100 hover:border-sky-200 hover:shadow-lg transition-all text-left group"
                >
                    <div className="w-10 h-10 rounded-full bg-indigo-100 text-indigo-500 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform shadow-sm">
                        <BookOpen size={20} className="fill-current" />
                    </div>
                    <h3 className="font-bold text-slate-700 soft-font text-lg">공부방</h3>
                    <p className="text-sm text-slate-400 mt-1">포근하게 집중하기</p>
                </button>
            </div>
          </div>
        );
      case ViewState.QUESTS:
        return <QuestBoard userMood={userStats.mood || 'neutral'} onCompleteQuest={handleCompleteQuest} />;
      case ViewState.CHAT:
        return <ChatCompanion />;
      case ViewState.STUDY:
        return <StudyRoom />;
      case ViewState.CALENDAR:
        return <CalendarView currentMood={userStats.mood} />;
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-[#F0F9FF] pb-24 text-slate-700">
      <ApiKeyModal isOpen={isApiKeyModalOpen} onClose={handleModalClose} />

      {/* Pop Effects */}
      {clicks.map(click => (
        <React.Fragment key={click.id}>
             <div className="pop-effect" style={{ left: click.x - 10, top: click.y - 10 }} />
             <div className="pop-star" style={{ left: click.x, top: click.y }}>✨</div>
        </React.Fragment>
      ))}

      {!hasApiKey ? (
        /* Landing / Lock Screen */
        <div className="min-h-screen flex flex-col items-center justify-center p-6 relative overflow-hidden">
             {/* Background decorations */}
             <div className="absolute top-20 left-20 w-64 h-64 bg-sky-200 rounded-full blur-3xl opacity-20 animate-float"></div>
             <div className="absolute bottom-20 right-20 w-80 h-80 bg-blue-200 rounded-full blur-3xl opacity-20 animate-pulse"></div>

             <div className="bg-white/80 backdrop-blur-md p-10 rounded-[2.5rem] shadow-xl border border-white max-w-sm w-full text-center relative z-10">
                <div className="w-20 h-20 bg-sky-100 rounded-full flex items-center justify-center mx-auto mb-6 shadow-sm">
                    <CloudSun size={40} className="text-sky-500 fill-current" />
                </div>
                <h1 className="text-3xl font-bold text-slate-800 mb-2 soft-font">디딤돌</h1>
                <p className="text-slate-500 mb-8 leading-relaxed">
                    작은 한 걸음을 응원하는<br/>당신의 AI 친구가 기다리고 있어요.
                </p>

                <div className="bg-sky-50 rounded-2xl p-4 mb-8 text-left">
                    <div className="flex items-start space-x-3">
                        <div className="bg-white p-1.5 rounded-full shadow-sm text-sky-500 mt-0.5">
                            <Lock size={16} />
                        </div>
                        <p className="text-xs text-sky-800 leading-5">
                            서비스를 시작하려면 <strong>Gemini API Key</strong>가 필요해요.
                            안전하게 저장되니 걱정하지 마세요.
                        </p>
                    </div>
                </div>

                <button 
                    onClick={() => setIsApiKeyModalOpen(true)}
                    className="w-full py-4 bg-sky-400 hover:bg-sky-500 text-white rounded-2xl font-bold shadow-lg shadow-sky-200 transition-all hover:-translate-y-1 flex items-center justify-center group"
                >
                    <Key size={20} className="mr-2 group-hover:rotate-12 transition-transform" />
                    열쇠 등록하고 시작하기
                    <ArrowRight size={18} className="ml-2 opacity-70 group-hover:translate-x-1 transition-transform" />
                </button>
             </div>
        </div>
      ) : (
        /* Main App Interface */
        <div className="max-w-md mx-auto min-h-screen bg-[#F0F9FF] shadow-[0_0_40px_rgba(14,165,233,0.05)] overflow-hidden flex flex-col relative">
            {/* Main Content Area */}
            <main className="flex-1 p-6 overflow-y-auto scrollbar-hide">
                {renderContent()}
            </main>

            {/* Bottom Navigation */}
            <nav className="fixed bottom-6 left-0 right-0 max-w-[400px] mx-auto bg-white/90 backdrop-blur-md border border-slate-100 flex justify-around items-center px-4 py-3 z-50 rounded-full shadow-[0_10px_30px_rgba(14,165,233,0.1)]">
                {[
                    { id: ViewState.HOME, icon: Home, label: '홈' },
                    { id: ViewState.QUESTS, icon: CloudSun, label: '약속' },
                    { id: ViewState.CHAT, icon: MessageCircle, label: '대화' },
                    { id: ViewState.STUDY, icon: BookOpen, label: '공부' },
                    { id: ViewState.CALENDAR, icon: CalendarDays, label: '기록' },
                ].map((item) => (
                    <button
                        key={item.id}
                        onClick={() => setCurrentView(item.id)}
                        className={`
                            flex flex-col items-center justify-center w-12 h-12 rounded-full transition-all duration-300
                            ${currentView === item.id 
                                ? 'bg-sky-400 text-white shadow-md shadow-sky-200 -translate-y-2' 
                                : 'text-slate-400 hover:text-slate-600'}
                        `}
                    >
                        <item.icon size={20} className={currentView === item.id ? "fill-current" : ""} />
                    </button>
                ))}
            </nav>
        </div>
      )}
      
      <style>{`
        @media (min-width: 768px) {
            body {
                background-color: #E0F2FE; /* Sky 100 for desktop bg */
                display: flex;
                justify-content: center;
            }
        }
      `}</style>
    </div>
  );
}

export default App;