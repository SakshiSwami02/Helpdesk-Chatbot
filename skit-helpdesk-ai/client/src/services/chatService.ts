import api from './api';
import {
  ChatRequest,
  ChatResponse,
  Conversation,
  ConversationWithMessages,
  Message,
  ApiResponse,
} from '@/types';

class ChatService {
  async sendMessage(data: ChatRequest): Promise<ChatResponse> {
    const response = await api.post<ChatResponse>('/chat/message', data);
    return response.data;
  }

  async *streamMessage(data: ChatRequest): AsyncGenerator<{ content: string; done: boolean; metadata?: any }> {
    const response = await fetch(`${import.meta.env.VITE_API_URL || '/api'}/chat/stream`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${localStorage.getItem('accessToken')}`,
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      throw new Error('Failed to stream message');
    }

    const reader = response.body?.getReader();
    if (!reader) {
      throw new Error('No response body');
    }

    const decoder = new TextDecoder();
    let buffer = '';

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop() || '';

      for (const line of lines) {
        if (line.startsWith('data: ')) {
          const data = line.slice(6);
          if (data === '[DONE]') {
            yield { content: '', done: true };
            return;
          }
          try {
            const parsed = JSON.parse(data);
            yield parsed;
          } catch {
            // Skip invalid JSON
          }
        }
      }
    }
  }

  async getConversations(
    page: number = 1,
    limit: number = 20
  ): Promise<ApiResponse<{ conversations: Conversation[] }>> {
    const response = await api.get(`/chat/conversations?page=${page}&limit=${limit}`);
    return response.data;
  }

  async getConversation(id: string): Promise<ApiResponse<{ conversation: ConversationWithMessages }>> {
    const response = await api.get(`/chat/conversations/${id}`);
    return response.data;
  }

  async deleteConversation(id: string): Promise<ApiResponse<void>> {
    const response = await api.delete(`/chat/conversations/${id}`);
    return response.data;
  }

  async updateConversationTitle(id: string, title: string): Promise<ApiResponse<void>> {
    const response = await api.patch(`/chat/conversations/${id}/title`, { title });
    return response.data;
  }
}

export default new ChatService();
