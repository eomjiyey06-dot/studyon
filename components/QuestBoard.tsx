import React, { useState, useEffect } from 'react';
import { Check, Plus, RefreshCw, Sparkles, X } from 'lucide-react';
import { Quest } from '../types';
import { generateDailyQuests } from '../services/geminiService';

interface QuestBoardProps {
  userMood: string;
  onCompleteQuest: (xp: number) => void;
}

export const QuestBoard: React.FC<QuestBoardProps> = ({ userMood, onCompleteQuest }) => {
  const [quests, setQuests] = useState<Quest[]>([]);
  const [loading, setLoading] = useState(false);
  const [showAddInput, setShowAddInput] = useState(false);
  const [newQuestTitle, setNewQuestTitle] = useState('');

  // Initial load
  useEffect(() => {
    if (quests.length === 0) {
      handleGenerateQuests();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleGenerateQuests = async () => {
    setLoading(true);
    const newQuestsData = await generateDailyQuests(userMood || 'neutral');
    
    const mappedQuests: Quest[] = newQuestsData.map((q: any, index: number) => ({
      ...q,
      id: `quest-${Date.now()}-${index}`,
      completed: false
    }));
    
    setQuests(prev => [...prev.filter(q => !q.id.includes('gemini')), ...mappedQuests]);
    setLoading(false);
  };

  const handleToggleQuest = (id: string) => {
    setQuests(prev => prev.map(q => {
      if (q.id === id) {
        if (!q.completed) {
          onCompleteQuest(q.xp);
        }
        return { ...q, completed: true }; 
      }
      return q;
    }));
  };

  const handleAddCustomQuest = (e: React.FormEvent) => {
      e.preventDefault();
      if (!newQuestTitle.trim()) return;
      
      const customQuest: Quest = {
          id: `custom-${Date.now()}`,
          title: newQuestTitle,
          description: "내가 직접 정한 소중한 약속이에요.",
          difficulty: 'EASY',
          completed: false,
          xp: 20
      };
      
      setQuests(prev => [customQuest, ...prev]);
      setNewQuestTitle('');
      setShowAddInput(false);
  };

  return (
    <div className="space-y-6 pb-20">
      <div className="flex justify-between items-end mb-4">
          <div>
            <h2 className="text-2xl font-bold text-slate-800 soft-font">오늘의 작은 약속</h2>
            <p className="text-slate-500 text-sm mt-1">몽글몽글한 하루를 위한 발걸음</p>
          </div>
          <button 
            onClick={() => setShowAddInput(!showAddInput)}
            className="w-10 h-10 bg-sky-100 text-sky-600 rounded-full flex items-center justify-center hover:bg-sky-200 transition-colors shadow-sm"
          >
            <Plus size={24} />
          </button>
      </div>

      {/* Custom Goal Input */}
      {showAddInput && (
          <form onSubmit={handleAddCustomQuest} className="bg-white p-4 rounded-3xl shadow-sm border border-slate-100 animate-float mb-4">
              <input 
                type="text" 
                value={newQuestTitle}
                onChange={(e) => setNewQuestTitle(e.target.value)}
                placeholder="어떤 약속을 해볼까요?"
                className="w-full text-slate-700 placeholder-slate-400 bg-slate-50 rounded-xl px-4 py-3 mb-3 focus:outline-none focus:ring-2 focus:ring-sky-200"
                autoFocus
              />
              <div className="flex justify-end space-x-2">
                  <button type="button" onClick={() => setShowAddInput(false)} className="px-4 py-2 rounded-xl text-slate-400 text-sm hover:bg-slate-50">취소</button>
                  <button type="submit" className="px-4 py-2 bg-sky-400 text-white rounded-xl text-sm font-bold shadow-md hover:bg-sky-500">추가하기</button>
              </div>
          </form>
      )}

      {loading && quests.length === 0 ? (
          <div className="space-y-4">
            {[1, 2, 3].map(i => (
              <div key={i} className="h-24 bg-white/50 rounded-3xl animate-pulse"></div>
            ))}
          </div>
      ) : (
          <div className="space-y-4">
            {quests.map((quest) => (
              <div 
                key={quest.id}
                onClick={() => !quest.completed && handleToggleQuest(quest.id)}
                className={`
                  relative overflow-hidden
                  flex items-center p-5 rounded-[2rem] transition-all duration-500 cursor-pointer border-2
                  ${quest.completed 
                    ? 'bg-slate-50 border-slate-100 opacity-60 scale-95' 
                    : 'bg-white border-white shadow-[0_8px_20px_rgb(0,0,0,0.03)] hover:-translate-y-1 hover:border-sky-100 hover:shadow-lg'
                  }
                `}
              >
                <div className={`
                    mr-5 w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0 transition-colors
                    ${quest.completed ? 'bg-slate-200 text-slate-400' : 'bg-sky-50 text-sky-400'}
                `}>
                    {quest.completed ? <Check size={20} /> : <Sparkles size={20} className="fill-current" />}
                </div>
                
                <div className="flex-1">
                  <h3 className={`font-bold text-lg soft-font ${quest.completed ? 'text-slate-400 line-through' : 'text-slate-700'}`}>
                    {quest.title}
                  </h3>
                  <p className={`text-sm mt-0.5 ${quest.completed ? 'text-slate-300' : 'text-slate-500'}`}>
                    {quest.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
      )}

      <div className="flex justify-center mt-8">
        <button 
            onClick={handleGenerateQuests}
            disabled={loading}
            className="flex items-center space-x-2 text-slate-400 hover:text-sky-500 transition-colors px-4 py-2 rounded-full hover:bg-sky-50"
        >
            <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
            <span className="text-sm font-medium">새로운 제안 받기</span>
        </button>
      </div>
      
      <div className="bg-blue-50 rounded-3xl p-6 border border-blue-100 text-center">
        <p className="text-blue-500 text-sm font-medium leading-relaxed">
          "천천히 가도 괜찮아요.<br/>멈추지 않는다는 것만으로도 충분히 빛나고 있어요."
        </p>
      </div>
    </div>
  );
};