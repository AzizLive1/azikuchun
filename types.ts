
export interface User {
  id: string;
  firstName: string;
  lastName: string;
  avatarUrl: string;
  createdAt: number;
}

export interface Message {
  id: string;
  senderId: string; // 'ai' or userId
  senderName: string;
  senderAvatar: string;
  content: string;
  timestamp: number;
  role: 'user' | 'assistant';
}

export interface Conversation {
  id: string;
  userId: string;
  title: string;
  messages: Message[];
  updatedAt: number;
}

export interface VisitLog {
  id: string;
  path: string;
  userId?: string;
  timestamp: number;
}

export interface AnalyticsStats {
  totalVisits: number;
  activeUsers: number;
  uniqueUsers: number;
  totalConversations: number;
  totalMessages: number;
  avgResponseTime: number;
}
