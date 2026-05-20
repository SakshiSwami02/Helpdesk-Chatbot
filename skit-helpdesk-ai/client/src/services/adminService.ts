import api from './api';
import {
  DashboardStats,
  DailyStats,
  UserActivity,
  ApiResponse,
  FeedbackStats,
} from '@/types';

class AdminService {
  async getDashboardStats(): Promise<ApiResponse<{ stats: DashboardStats }>> {
    const response = await api.get('/admin/dashboard');
    return response.data;
  }

  async getDailyStats(days: number = 30): Promise<ApiResponse<{ stats: DailyStats[] }>> {
    const response = await api.get(`/admin/stats/daily?days=${days}`);
    return response.data;
  }

  async getUserActivity(limit: number = 20): Promise<ApiResponse<{ activity: UserActivity[] }>> {
    const response = await api.get(`/admin/activity?limit=${limit}`);
    return response.data;
  }

  async getTopQueries(limit: number = 10): Promise<ApiResponse<{ queries: { query: string; count: number }[] }>> {
    const response = await api.get(`/admin/queries/top?limit=${limit}`);
    return response.data;
  }

  async getCategoryDistribution(): Promise<ApiResponse<{ distribution: Record<string, number> }>> {
    const response = await api.get('/admin/categories/distribution');
    return response.data;
  }

  async getUnresolvedQueries(
    page: number = 1,
    limit: number = 20
  ): Promise<ApiResponse<{ conversations: any[] }>> {
    const response = await api.get(`/admin/unresolved?page=${page}&limit=${limit}`);
    return response.data;
  }

  async getFeedbackStats(): Promise<ApiResponse<{ stats: FeedbackStats }>> {
    const response = await api.get('/admin/feedback/stats');
    return response.data;
  }

  async getRecentFeedback(limit: number = 10): Promise<ApiResponse<{ feedback: any[] }>> {
    const response = await api.get(`/admin/feedback/recent?limit=${limit}`);
    return response.data;
  }

  async generateReport(
    startDate: string,
    endDate: string
  ): Promise<ApiResponse<{ report: any }>> {
    const response = await api.get(
      `/admin/report?startDate=${startDate}&endDate=${endDate}`
    );
    return response.data;
  }

  async getSystemHealth(): Promise<ApiResponse<{ health: any; stats: any }>> {
    const response = await api.get('/admin/health');
    return response.data;
  }

  async exportData(type: string): Promise<Blob> {
    const response = await api.get(`/admin/export?type=${type}`, {
      responseType: 'blob',
    });
    return response.data;
  }
}

export default new AdminService();
