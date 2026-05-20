// User Types
export interface IUser {
  _id: string;
  email: string;
  password: string;
  name: string;
  role: 'student' | 'admin' | 'superadmin';
  studentId?: string;
  department?: string;
  avatar?: string;
  isActive: boolean;
  lastLogin?: Date;
  createdAt: Date;
  updatedAt: Date;
  comparePassword(candidatePassword: string): Promise<boolean>;
}

export interface IUserCreate {
  email: string;
  password: string;
  name: string;
  role?: 'student' | 'admin' | 'superadmin';
  studentId?: string;
  department?: string;
  avatar?: string;
}

export interface IUserLogin {
  email: string;
  password: string;
}

// Token Types
export interface ITokenPayload {
  userId: string;
  email: string;
  role: string;
}

export interface ITokens {
  accessToken: string;
  refreshToken: string;
}

// Message Types
export interface IMessage {
  _id: string;
  conversationId: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: Date;
  metadata?: {
    confidence?: number;
    source?: string;
    tokensUsed?: number;
    responseTime?: number;
    isFallback?: boolean;
    relatedFAQs?: string[];
  };
}

// Conversation Types
export interface IConversation {
  _id: string;
  userId: string;
  title: string;
  messages: IMessage[];
  isActive: boolean;
  metadata?: {
    category?: string;
    tags?: string[];
    satisfaction?: number;
  };
  createdAt: Date;
  updatedAt: Date;
}

// FAQ Types
export interface IFAQ {
  _id: string;
  question: string;
  answer: string;
  category: string;
  tags: string[];
  confidence: number;
  usage: number;
  isActive: boolean;
  createdBy: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface IFAQCategory {
  _id: string;
  name: string;
  description: string;
  icon: string;
  order: number;
  isActive: boolean;
}

// Analytics Types
export interface IAnalytics {
  _id: string;
  date: Date;
  totalConversations: number;
  totalMessages: number;
  uniqueUsers: number;
  avgResponseTime: number;
  satisfactionRate: number;
  topQueries: Array<{ query: string; count: number }>;
  categoryDistribution: Map<string, number>;
  hourlyDistribution: number[];
}

export interface IDailyStats {
  date: string;
  conversations: number;
  messages: number;
  users: number;
  avgResponseTime: number;
}

// Chat Types
export interface IChatRequest {
  message: string;
  conversationId?: string;
  context?: string[];
}

export interface IChatResponse {
  message: string;
  conversationId: string;
  messageId: string;
  metadata?: {
    confidence: number;
    source: 'ai' | 'faq' | 'fallback';
    suggestedQuestions?: string[];
    tokensUsed?: number;
    responseTime?: number;
  };
}

export interface IStreamingChunk {
  content: string;
  done: boolean;
}

// Feedback Types
export interface IFeedback {
  _id: string;
  messageId: string;
  userId: string;
  conversationId: string;
  rating: number;
  comment?: string;
  category: 'helpful' | 'not_helpful' | 'inaccurate' | 'other';
  createdAt: Date;
}

// Admin Types
export interface IDashboardStats {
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

export interface IUserActivity {
  userId: string;
  name: string;
  email: string;
  lastActive: Date;
  conversationCount: number;
  status: 'online' | 'offline' | 'away';
}

// API Response Types
export interface IApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
  meta?: {
    page?: number;
    limit?: number;
    total?: number;
    totalPages?: number;
  };
}

// Query Types
export interface IQueryOptions {
  page?: number;
  limit?: number;
  sort?: string;
  order?: 'asc' | 'desc';
  search?: string;
  filter?: Record<string, any>;
}

// Email Types
export interface IEmailRequest {
  to: string;
  subject: string;
  body: string;
  attachments?: Array<{ filename: string; content: string }>;
}

// Notification Types
export interface INotification {
  _id: string;
  userId: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
  isRead: boolean;
  link?: string;
  createdAt: Date;
}

// College Information Types
export interface ICollegeInfo {
  name: string;
  established: number;
  affiliation: string;
  accreditation: string[];
  address: string;
  contact: {
    phone: string[];
    email: string[];
    website: string;
  };
  departments: IDepartment[];
  facilities: string[];
}

export interface IDepartment {
  name: string;
  code: string;
  hod: string;
  programs: string[];
  intake: number;
}

// Error Types
export interface IAppError extends Error {
  statusCode: number;
  isOperational: boolean;
  code?: string;
}
