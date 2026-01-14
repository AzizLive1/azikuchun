
import { User, Message, AnalyticsData } from '../types';

const STORAGE_KEYS = {
  USER: 'azizbek_user',
  MESSAGES: 'azizbek_session_messages',
  ANALYTICS: 'azizbek_analytics_logs',
};

export const storageService = {
  // --- User / Auth ---
  saveUser(user: User) {
    localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(user));
    this.trackVisit(user.id);
  },

  getUser(): User | null {
    const data = localStorage.getItem(STORAGE_KEYS.USER);
    return data ? JSON.parse(data) : null;
  },

  clearSession() {
    localStorage.removeItem(STORAGE_KEYS.USER);
    localStorage.removeItem(STORAGE_KEYS.MESSAGES);
  },

  // --- Messages (Session-based) ---
  saveMessages(messages: Message[]) {
    localStorage.setItem(STORAGE_KEYS.MESSAGES, JSON.stringify(messages));
  },

  getMessages(): Message[] {
    const data = localStorage.getItem(STORAGE_KEYS.MESSAGES);
    return data ? JSON.parse(data) : [];
  },

  // --- Analytics (Persistent Global Aggregation) ---
  trackVisit(userId: string) {
    const analytics = this.getAnalytics();
    analytics.totalVisits += 1;
    if (!analytics.uniqueUserIds.includes(userId)) {
      analytics.uniqueUserIds.push(userId);
    }
    this.saveAnalytics(analytics);
  },

  trackMessage(responseTimeMs: number) {
    const analytics = this.getAnalytics();
    analytics.totalMessages += 1;
    analytics.responseTimes.push(responseTimeMs);
    this.saveAnalytics(analytics);
  },

  trackSession() {
    const analytics = this.getAnalytics();
    analytics.sessionsCount += 1;
    this.saveAnalytics(analytics);
  },

  getAnalytics(): AnalyticsData {
    const data = localStorage.getItem(STORAGE_KEYS.ANALYTICS);
    return data ? JSON.parse(data) : {
      totalVisits: 0,
      uniqueUserIds: [],
      totalMessages: 0,
      responseTimes: [],
      sessionsCount: 0
    };
  },

  saveAnalytics(data: AnalyticsData) {
    localStorage.setItem(STORAGE_KEYS.ANALYTICS, JSON.stringify(data));
  }
};
