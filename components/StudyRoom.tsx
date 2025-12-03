import React, { useState, useEffect } from 'react';
import { Search, BookOpen, Lightbulb, GraduationCap, Play, Pause, RotateCcw, Users, Clock, CheckCircle2, ArrowRight, PenLine, Check } from 'lucide-react';
import { explainConcept, generateStudyPlan } from '../services/geminiService';
import { StudyPlan } from '../types';

export const StudyRoom: React.FC = () => {
  const [mode, setMode] = useState<'TIMER' | 'PLAN' | 'EXPLAIN'>('TIMER');
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [currentPlan, setCurrentPlan] = useState<StudyPlan | null>(null);
  const [explanation, setExplanation] = useState<string | null>(null);
  
  // Timer State
  const [isTimerRunning, setIsTimerRunning] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [studyPeers, setStudyPeers] = useState(128);
  const [studySubject, setStudySubject] = useState('');
  const [isEditingSubject, setIsEditingSubject] = useState(false);

  // Suggested topics for recluses/beginners
  const suggestedTopics = [
      "하루 5분 영단어",
      "마음 챙김 명상",
      "반려식물 키우기",
      "나만의 감정 일기",
      "기초 드로잉",
      "산책하기"
  ];

  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;
    if (isTimerRunning) {
      interval = setInterval(() => {
        setSeconds(s => s + 1);
        if (Math.random() > 0.7) {
            setStudyPeers(prev => prev + (Math.random() > 0.5 ? 1 : -1));
        }
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isTimerRunning]);

  const formatTime = (totalSeconds: number) => {
    const h = Math.floor(totalSeconds / 3600);
    const m = Math.floor((totalSeconds % 3600) / 60);
    const s = totalSeconds % 60;
    return { h, m, s };
  };

  const time = formatTime(seconds);

  const handleSuggestClick = (topic: string) => {
      setInput(topic);
      handleGeneratePlan(topic);
  };

  const handleGeneratePlan = async (topic: string) => {
      if (!topic.trim()) return;
      setLoading(true);
      setCurrentPlan(null);
      try {
        const plan = await generateStudyPlan(topic);
        setCurrentPlan(plan);
      } catch (err) {
          console.error(err);
      } finally {
          setLoading(false);
      }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;

    setLoading(true);
    setExplanation(null);
    setCurrentPlan(null);

    try {
      if (mode === 'PLAN') {
        const plan = await generateStudyPlan(input);
        setCurrentPlan(plan);
      } else if (mode === 'EXPLAIN') {
        const text = await explainConcept(input);
        setExplanation(text);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const startPlan = (topic: string) => {
      setStudySubject(topic);
      setIsEditingSubject(false);
      setMode('TIMER');
  };

  return (
    <div className="space-y-6 pb-20">
      {/* Soft Tabs */}
      <div className="flex bg-white p-1.5 rounded-[1.5rem] shadow-sm border border-slate-100">
        <button
          onClick={() => setMode('TIMER')}
          className={`flex-1 py-3 rounded-2xl text-sm font-bold transition-all soft-font ${
            mode === 'TIMER' ? 'bg-sky-100 text-sky-600 shadow-sm' : 'text-slate-400 hover:bg-slate-50'
          }`}
        >
          집중 타이머
        </button>
        <button
          onClick={() => setMode('PLAN')}
          className={`flex-1 py-3 rounded-2xl text-sm font-bold transition-all soft-font ${
            mode === 'PLAN' ? 'bg-sky-100 text-sky-600 shadow-sm' : 'text-slate-400 hover:bg-slate-50'
          }`}
        >
          학습 로드맵
        </button>
        <button
          onClick={() => setMode('EXPLAIN')}
          className={`flex-1 py-3 rounded-2xl text-sm font-bold transition-all soft-font ${
            mode === 'EXPLAIN' ? 'bg-sky-100 text-sky-600 shadow-sm' : 'text-slate-400 hover:bg-slate-50'
          }`}
        >
          쉬운 설명
        </button>
      </div>

      {mode === 'TIMER' && (
        <div className="flex flex-col items-center animate-fade-in py-6">
             <div className="inline-flex items-center justify-center bg-white border border-slate-100 text-slate-500 px-4 py-2 rounded-full text-xs font-bold mb-6 shadow-sm">
                <Users size={14} className="mr-1.5 text-sky-400" />
                지금 {studyPeers}명의 친구들이 함께 집중하고 있어요
            </div>

            {/* Study Subject Input/Display */}
            <div className="mb-8 relative z-20 w-full flex justify-center h-14">
                {isEditingSubject || !studySubject ? (
                    <form 
                        onSubmit={(e) => { e.preventDefault(); setIsEditingSubject(false); }}
                        className="flex items-center space-x-2"
                    >
                        <input
                            type="text"
                            value={studySubject}
                            onChange={(e) => setStudySubject(e.target.value)}
                            placeholder="오늘의 공부 주제는?"
                            className="bg-white border-2 border-slate-100 rounded-2xl px-5 py-2.5 text-center text-slate-700 font-medium placeholder-slate-400 focus:outline-none focus:border-sky-300 w-64 shadow-sm transition-colors"
                            autoFocus
                        />
                        <button
                            type="submit"
                            disabled={!studySubject.trim()}
                            className="p-3 bg-sky-400 text-white rounded-xl hover:bg-sky-500 transition-colors shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            <Check size={18} strokeWidth={3} />
                        </button>
                    </form>
                ) : (
                    <div className="text-center group cursor-pointer" onClick={() => !isTimerRunning && setIsEditingSubject(true)}>
                        <h2 className="text-2xl font-bold text-slate-800 soft-font flex items-center justify-center gap-2">
                            {studySubject}
                            {!isTimerRunning && <PenLine size={18} className="text-slate-300 group-hover:text-sky-400" />}
                        </h2>
                        <p className="text-sky-500 text-sm font-medium mt-1">열심히 공부 중!</p>
                    </div>
                )}
            </div>

            {/* Circular Timer UI */}
            <div className="relative w-64 h-64 mb-10 flex items-center justify-center">
                {/* Background Blobs */}
                <div className={`absolute inset-0 bg-sky-200 rounded-full blur-2xl opacity-30 transition-all duration-1000 ${isTimerRunning ? 'scale-110' : 'scale-100'}`}></div>
                <div className={`absolute inset-0 bg-indigo-200 rounded-full blur-xl opacity-30 transition-all duration-1000 delay-100 ${isTimerRunning ? 'scale-105 rotate-45' : 'scale-90'}`}></div>
                
                {/* Main Circle */}
                <div className="relative w-60 h-60 bg-white rounded-full shadow-[0_10px_40px_rgba(14,165,233,0.15)] flex flex-col items-center justify-center border-4 border-sky-50 z-10">
                    <div className="text-slate-400 text-sm mb-2 font-medium">Focus Time</div>
                    <div className="text-5xl font-bold text-slate-700 font-mono tracking-tight">
                        {String(time.h).padStart(2,'0')}:{String(time.m).padStart(2,'0')}:{String(time.s).padStart(2,'0')}
                    </div>
                    {isTimerRunning && (
                        <div className="absolute bottom-10 flex space-x-1">
                            <div className="w-1.5 h-1.5 bg-sky-400 rounded-full animate-bounce"></div>
                            <div className="w-1.5 h-1.5 bg-sky-400 rounded-full animate-bounce delay-100"></div>
                            <div className="w-1.5 h-1.5 bg-sky-400 rounded-full animate-bounce delay-200"></div>
                        </div>
                    )}
                </div>
            </div>

            <div className="flex items-center space-x-6">
                <button
                    onClick={() => { setIsTimerRunning(false); setSeconds(0); }}
                    className="w-14 h-14 rounded-full bg-slate-100 text-slate-400 hover:bg-slate-200 flex items-center justify-center transition-all hover:scale-105"
                >
                    <RotateCcw size={22} />
                </button>

                <button
                    onClick={() => setIsTimerRunning(!isTimerRunning)}
                    className={`
                        w-20 h-20 rounded-full flex items-center justify-center transition-all shadow-lg hover:scale-105
                        ${isTimerRunning 
                            ? 'bg-blue-400 text-white shadow-blue-200' 
                            : 'bg-sky-400 text-white shadow-sky-200'}
                    `}
                >
                    {isTimerRunning ? <Pause size={32} fill="currentColor" /> : <Play size={32} fill="currentColor" className="ml-1" />}
                </button>
            </div>
            
            <p className="mt-8 text-slate-400 text-sm font-medium text-center leading-relaxed">
                {isTimerRunning 
                    ? "차곡차곡 시간이 쌓이고 있어요.\n오늘도 정말 멋져요!" 
                    : "준비가 되면 시작 버튼을 눌러주세요.\n5분만 해도 괜찮아요."}
            </p>
        </div>
      )}

      {(mode === 'PLAN' || mode === 'EXPLAIN') && (
        <>
            <div className="bg-white rounded-[2rem] p-6 shadow-sm border border-slate-100 animate-fade-in relative overflow-hidden">
                <h2 className="text-xl font-bold text-slate-800 mb-2 soft-font relative z-10">
                {mode === 'PLAN' ? '무엇을 시작해볼까요?' : '궁금한게 있나요?'}
                </h2>
                <p className="text-slate-500 text-sm mb-4 relative z-10">
                {mode === 'PLAN' 
                    ? '아주 작은 관심사라도 좋아요. 디딤돌이 쉬운 길을 찾아드릴게요.' 
                    : '어려운 말도 말랑말랑하고 쉽게 풀어서 설명해드릴게요.'}
                </p>

                <form onSubmit={handleSubmit} className="relative z-10">
                <input
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder={mode === 'PLAN' ? "예: 수채화, 파이썬, 베이킹..." : "예: 블록체인, 양자역학..."}
                    className="w-full pl-5 pr-12 py-4 border-2 border-slate-100 rounded-2xl focus:outline-none focus:border-sky-300 transition-colors bg-slate-50"
                />
                <button
                    type="submit"
                    disabled={loading || !input.trim()}
                    className="absolute right-3 top-3 p-2 bg-sky-400 text-white rounded-xl hover:bg-sky-500 disabled:bg-slate-200 transition-colors shadow-sm"
                >
                    {loading ? <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"/> : <Search size={20} />}
                </button>
                </form>

                {/* Suggestions Chips */}
                {mode === 'PLAN' && !currentPlan && !loading && (
                    <div className="mt-4 relative z-10 animate-fade-in">
                        <p className="text-xs text-slate-400 mb-2 ml-1">이런 시작은 어때요?</p>
                        <div className="flex flex-wrap gap-2">
                            {suggestedTopics.map(topic => (
                                <button
                                    key={topic}
                                    onClick={() => handleSuggestClick(topic)}
                                    className="px-3 py-1.5 bg-slate-50 text-slate-500 text-xs rounded-full hover:bg-sky-100 hover:text-sky-600 transition-colors border border-slate-100"
                                >
                                    {topic}
                                </button>
                            ))}
                        </div>
                    </div>
                )}
            </div>

            {loading && (
                <div className="text-center py-12 bg-white/50 rounded-[2rem] border border-slate-100/50">
                    <div className="inline-block relative mb-3">
                        <div className="w-12 h-12 bg-sky-100 rounded-full animate-ping opacity-75 absolute top-0 left-0"></div>
                        <div className="w-12 h-12 bg-sky-50 rounded-full flex items-center justify-center relative text-sky-400">
                             <Lightbulb size={24} className="fill-current animate-pulse" />
                        </div>
                    </div>
                    <p className="text-slate-400 font-medium text-sm">
                        {mode === 'PLAN' ? "맞춤형 지도를 그리고 있어요..." : "쉬운 설명을 찾고 있어요..."}
                    </p>
                </div>
            )}

            {!loading && currentPlan && mode === 'PLAN' && (
                <div className="bg-white rounded-[2rem] overflow-hidden shadow-sm border border-slate-100 animate-fade-in">
                    <div className="bg-sky-50 p-6 border-b border-sky-100">
                        <h3 className="font-bold text-sky-800 flex items-center soft-font text-lg">
                        <GraduationCap className="mr-2" size={24} />
                        '{currentPlan.topic}' 시작하기
                        </h3>
                        <p className="text-sky-600 text-sm mt-1">천천히 하나씩 해봐요, 당신은 할 수 있어요!</p>
                    </div>
                    <div className="p-6">
                        <div className="space-y-8 relative">
                            {/* Vertical Line */}
                            <div className="absolute left-4 top-4 bottom-4 w-0.5 bg-slate-100"></div>

                            {currentPlan.steps.map((step, idx) => (
                            <div key={idx} className="relative flex items-start group">
                                {/* Step Indicator */}
                                <div className={`
                                    w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm z-10 border-4 border-white shadow-sm transition-colors
                                    ${idx === 0 ? 'bg-sky-400 text-white' : 'bg-slate-100 text-slate-400 group-hover:bg-sky-100 group-hover:text-sky-500'}
                                `}>
                                    {idx + 1}
                                </div>
                                
                                {/* Content */}
                                <div className="ml-4 flex-1 bg-slate-50 rounded-2xl p-5 hover:bg-sky-50/50 transition-colors border border-slate-100/50 hover:border-sky-100">
                                    <h4 className="font-bold text-slate-700 text-lg mb-2 soft-font flex items-center">
                                        {step.title}
                                    </h4>
                                    <p className="text-slate-600 mb-4 text-sm leading-relaxed">{step.description}</p>
                                    {step.resourceSuggestion && (
                                    <div className="flex items-start bg-white rounded-xl p-3 text-xs text-slate-500 border border-slate-100">
                                        <BookOpen size={14} className="mr-2 mt-0.5 text-sky-400 flex-shrink-0" />
                                        <div>
                                            <span className="font-bold text-slate-600 block mb-0.5">도움이 되는 팁</span>
                                            {step.resourceSuggestion}
                                        </div>
                                    </div>
                                    )}
                                </div>
                            </div>
                            ))}

                            {/* Finish Flag */}
                            <div className="relative flex items-center">
                                <div className="w-8 h-8 rounded-full bg-indigo-100 text-indigo-400 flex items-center justify-center z-10 border-4 border-white shadow-sm">
                                    <CheckCircle2 size={16} />
                                </div>
                                <div className="ml-4 text-xs text-slate-400 font-medium">
                                    여기까지 오면 첫 걸음 성공이에요!
                                </div>
                            </div>
                        </div>

                        <button 
                            onClick={() => startPlan(currentPlan.topic)}
                            className="w-full mt-8 bg-sky-400 text-white py-4 rounded-2xl font-bold shadow-lg shadow-sky-100 hover:bg-sky-500 hover:shadow-sky-200 hover:-translate-y-1 transition-all flex items-center justify-center"
                        >
                            <Play size={20} className="mr-2 fill-current" />
                            이 계획으로 공부 시작하기
                        </button>
                    </div>
                </div>
            )}

            {!loading && explanation && mode === 'EXPLAIN' && (
                <div className="bg-white rounded-[2rem] p-6 shadow-sm border border-slate-100 animate-fade-in">
                    <div className="flex items-center mb-4 text-sky-500">
                        <Lightbulb className="mr-2 fill-current" size={24} />
                        <h3 className="font-bold text-lg soft-font">쉽게 이야기해 줄게요</h3>
                    </div>
                    <div className="prose prose-slate prose-sm text-slate-700 leading-relaxed whitespace-pre-line bg-sky-50/50 p-5 rounded-2xl border border-sky-100/50">
                        {explanation}
                    </div>
                </div>
            )}
        </>
      )}
    </div>
  );
};