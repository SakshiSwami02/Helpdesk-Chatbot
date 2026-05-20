import api from './api';
import { FAQ, FAQCategory, ApiResponse } from '@/types';

interface FAQQueryParams {
  page?: number;
  limit?: number;
  category?: string;
  search?: string;
  sort?: string;
  order?: 'asc' | 'desc';
}

class FAQService {
  async getAllFAQs(params: FAQQueryParams = {}): Promise<ApiResponse<{ faqs: FAQ[] }>> {
    const queryParams = new URLSearchParams();
    
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined) {
        queryParams.append(key, String(value));
      }
    });

    const response = await api.get(`/faqs?${queryParams.toString()}`);
    return response.data;
  }

  async getFAQById(id: string): Promise<ApiResponse<{ faq: FAQ }>> {
    const response = await api.get(`/faqs/${id}`);
    return response.data;
  }

  async getFAQsByCategory(category: string): Promise<ApiResponse<{ faqs: FAQ[] }>> {
    const response = await api.get(`/faqs/category/${category}`);
    return response.data;
  }

  async searchFAQs(query: string, limit: number = 5): Promise<ApiResponse<{ faqs: FAQ[] }>> {
    const response = await api.get(`/faqs/search?q=${encodeURIComponent(query)}&limit=${limit}`);
    return response.data;
  }

  async getCategories(): Promise<ApiResponse<{ categories: FAQCategory[] }>> {
    const response = await api.get('/faqs/categories');
    return response.data;
  }

  async getTopFAQs(limit: number = 10): Promise<ApiResponse<{ faqs: FAQ[] }>> {
    const response = await api.get(`/faqs/top?limit=${limit}`);
    return response.data;
  }

  // Admin only methods
  async createFAQ(data: Partial<FAQ>): Promise<ApiResponse<{ faq: FAQ }>> {
    const response = await api.post('/faqs', data);
    return response.data;
  }

  async updateFAQ(id: string, data: Partial<FAQ>): Promise<ApiResponse<{ faq: FAQ }>> {
    const response = await api.put(`/faqs/${id}`, data);
    return response.data;
  }

  async deleteFAQ(id: string): Promise<ApiResponse<void>> {
    const response = await api.delete(`/faqs/${id}`);
    return response.data;
  }
}

export default new FAQService();
