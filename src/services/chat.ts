import {api} from './api';

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
  createdAt?: string;
}

export interface Conversation {
  id: number;
  sessionId: string;
  title?: string;
  messages: ChatMessage[];
  createdAt: string;
  updatedAt: string;
}

export interface SendMessageResponse {
  conversationId: number;
  sessionId: string;
  message: string;
  reply: string;
  messages: ChatMessage[];
}

export const chatApi = {
  sendMessage: async (params: {
    message: string;
    conversationId?: number;
    sessionId?: string;
  }) => {
    const res = await api.post<{data: SendMessageResponse}>(
      '/chat/message',
      params,
    );
    return res.data;
  },

  getConversation: async (sessionId: string) => {
    const res = await api.get<{data: Conversation}>(
      `/chat/conversation/${sessionId}`,
    );
    return res.data;
  },

  getConversations: async () => {
    const res = await api.get<{data: {conversations: Conversation[]}}>(
      '/chat/conversations',
    );
    return res.data?.conversations ?? [];
  },

  deleteConversation: async (sessionId: string) => {
    await api.delete(`/chat/conversation/${sessionId}`);
  },
};
