export enum ViewState {
  HOME = 'HOME',
  QUESTS = 'QUESTS',
  STUDY = 'STUDY',
  CHAT = 'CHAT',
  CALENDAR = 'CALENDAR'
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: Date;
}

export interface Quest {
  id: string;
  title: string;
  description: string;
  difficulty: 'EASY' | 'MEDIUM' | 'HARD';
  completed: boolean;
  xp: number;
}

export interface StudyPlan {
  topic: string;
  steps: StudyStep[];
}

export interface StudyStep {
  title: string;
  description: string;
  resourceSuggestion?: string;
}

export interface UserStats {
  level: number;
  currentXp: number;
  nextLevelXp: number;
  streakDays: number;
  mood: 'happy' | 'neutral' | 'sad' | 'anxious' | null;
}