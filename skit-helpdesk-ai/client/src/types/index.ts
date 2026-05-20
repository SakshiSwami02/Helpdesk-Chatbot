// User Types
export interface User {
  id: string;
  email: string;
  name: string;
  role: 'student' | 'admin' | 'superadmin';
  studentId?: string;
  department?: string;
  avatar?: string;
  isActive: boolean;
  lastLogin?: string;
  createdAt: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  email: string;
  password: string;
  name: string;
  studentId?: string;
  department?: string;
}

// Auth Response Types
export interface AuthResponse {
  success: boolean;
  data: {
    user: User;
    tokens: {
      accessToken: string;
      refreshToken: string;
    };
  };
}

// Message Types
export interface Message {
  id: string;
  conversationId: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: string;
  metadata?: {
    confidence?: number;
    source?: 'ai' | 'faq' | 'fallback' | 'system';
    tokensUsed?: number;
    responseTime?: number;
    isFallback?: boolean;
    relatedFAQs?: string[];
  };
}

// Conversation Types
export interface Conversation {
  id: string;
  userId: string;
  title: string;
  isActive: boolean;
  messageCount?: number;
  metadata?: {
    category?: string;
    tags?: string[];
    satisfaction?: number;
  };
  createdAt: string;
  updatedAt: string;
}

export interface ConversationWithMessages extends Conversation {
  messages: Message[];
}

// FAQ Types
export interface FAQ {
  id: string;
  question: string;
  answer: string;
  category: string;
  tags: string[];
  confidence: number;
  usage: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface FAQCategory {
  id: string;
  name: string;
  description: string;
}

// Chat Request/Response Types
export interface ChatRequest {
  message: string;
  conversationId?: string;
}

export interface ChatResponse {
  success: boolean;
  data: {
    conversationId: string;
    isNewConversation: boolean;
    conversationTitle: string;
    userMessage: Message;
    assistantMessage: Message;
    suggestedQuestions: string[];
  };
}

// API Response Types
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  code?: string;
  message?: string;
  meta?: {
    page?: number;
    limit?: number;
    total?: number;
    totalPages?: number;
  };
}

// Dashboard Stats Types
export interface DashboardStats {
  totalUsers: number;
  activeUsers: number;
  totalConversations: number;
  totalMessages: number;
  avgResponseTime: number;
  satisfactionRate: number;
  unresolvedQueries: number;
  dailyGrowth: {
    users: number;
    conversations: number;
  };
}

export interface DailyStats {
  date: string;
  conversations: number;
  messages: number;
  users: number;
  avgResponseTime: number;
}

export interface UserActivity {
  userId: string;
  name: string;
  email: string;
  lastActive: string;
  conversationCount: number;
  status: 'online' | 'offline' | 'away';
}

// Feedback Types
export interface Feedback {
  id: string;
  messageId: string;
  userId: string;
  conversationId: string;
  rating: number;
  comment?: string;
  category: 'helpful' | 'not_helpful' | 'inaccurate' | 'other';
  createdAt: string;
}

export interface FeedbackStats {
  total: number;
  averageRating: number;
  byCategory: Record<string, number>;
}

// Theme Types
export type Theme = 'light' | 'dark' | 'system';

// Notification Types
export interface Notification {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
  isRead: boolean;
  link?: string;
  createdAt: string;
}
