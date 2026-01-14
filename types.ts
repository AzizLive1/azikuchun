
export interface User {
  id: string;
  firstName: string;
  lastName: string;
  avatarUrl: string;
  createdAt: number;
}

export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
}

export interface AnalyticsData {
  totalVisits: number;
  uniqueUserIds: string[];
  totalMessages: number;
  responseTimes: number[];
  sessionsCount: number;
}

export enum Page {
  LOGIN = 'login',
  CHAT = 'chat',
  DASHBOARD = 'dashboard'
}
