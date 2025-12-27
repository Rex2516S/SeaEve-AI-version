export type ThemePreference = 'light' | 'dark' | 'system';

export interface Message {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: number;
}

export interface HistorySession {
  id: string;
  title: string;
  timestamp: number;
}

export interface ChatState {
  history: HistorySession[];
  currentSessionId: string | null;
  messages: Message[];
  isLoading: boolean;
}