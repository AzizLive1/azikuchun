
import { User, Conversation, VisitLog, Message } from './types';

const KEYS = {
  USER: 'am_user',
  CONVERSATIONS: 'am_conversations',
  VISITS: 'am_visits',
  RESPONSE_TIMES: 'am_response_times'
};

export const db = {
  // Auth & User
  getUser: (): User | null => {
    const data = localStorage.getItem(KEYS.USER);
    return data ? JSON.parse(data) : null;
  },
  setUser: (user: User) => {
    localStorage.setItem(KEYS.USER, JSON.stringify(user));
  },
  clearUser: () => {
    localStorage.removeItem(KEYS.USER);
  },

  // Conversations
  getConversations: (userId: string): Conversation[] => {
    const data = localStorage.getItem(KEYS.CONVERSATIONS);
    if (!data) return [];
    const all: Conversation[] = JSON.parse(data);
    return all.filter(c => c.userId === userId).sort((a, b) => b.updatedAt - a.updatedAt);
  },
  getConversation: (id: string): Conversation | null => {
    const data = localStorage.getItem(KEYS.CONVERSATIONS);
    if (!data) return null;
    const all: Conversation[] = JSON.parse(data);
    return all.find(c => c.id === id) || null;
  },
  saveConversation: (conv: Conversation) => {
    const data = localStorage.getItem(KEYS.CONVERSATIONS);
    let all: Conversation[] = data ? JSON.parse(data) : [];
    const index = all.findIndex(c => c.id === conv.id);
    if (index > -1) {
      all[index] = conv;
    } else {
      all.push(conv);
    }
    localStorage.setItem(KEYS.CONVERSATIONS, JSON.stringify(all));
  },

  // Analytics & Tracking
  logVisit: (path: string, userId?: string) => {
    const data = localStorage.getItem(KEYS.VISITS);
    let visits: VisitLog[] = data ? JSON.parse(data) : [];
    visits.push({
      id: Math.random().toString(36).substr(2, 9),
      path,
      userId,
      timestamp: Date.now()
    });
    localStorage.setItem(KEYS.VISITS, JSON.stringify(visits));
  },
  getVisits: (): VisitLog[] => {
    const data = localStorage.getItem(KEYS.VISITS);
    return data ? JSON.parse(data) : [];
  },
  logResponseTime: (ms: number) => {
    const data = localStorage.getItem(KEYS.RESPONSE_TIMES);
    let times: number[] = data ? JSON.parse(data) : [];
    times.push(ms);
    localStorage.setItem(KEYS.RESPONSE_TIMES, JSON.stringify(times));
  },
  getResponseTimes: (): number[] => {
    const data = localStorage.getItem(KEYS.RESPONSE_TIMES);
    return data ? JSON.parse(data) : [];
  },
  getAllUsersCount: (): number => {
    // In this SPA demo context, unique users are tracked by unique IDs in logs or current user
    const visits = db.getVisits();
    const uniqueUserIds = new Set(visits.map(v => v.userId).filter(id => !!id));
    return uniqueUserIds.size || (db.getUser() ? 1 : 0);
  }
};
