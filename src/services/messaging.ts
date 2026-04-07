import {api} from './api';

// ─── Types ────────────────────────────────────────────────────────────────────

export type ChatUser = {
  id: number;
  username: string;
  email?: string;
  avatarUrl: string | null;
};

export type DirectMessage = {
  id: number;
  conversationId: number;
  senderId: number;
  content: string;
  attachmentUrl: string | null;
  attachmentType: string | null;
  status: 'SENT' | 'DELIVERED' | 'READ';
  createdAt: string;
  updatedAt: string;
  sender: ChatUser;
};

export type DirectConversation = {
  id: number;
  user1Id: number;
  user2Id: number;
  createdAt: string;
  updatedAt: string;
  unreadCount: number;
  otherUser: ChatUser;
  messages: DirectMessage[];
};

export type HomeMessage = {
  id: number;
  conversationId: number;
  senderId: number;
  content: string;
  attachmentUrl: string | null;
  attachmentType: string | null;
  createdAt: string;
  updatedAt: string;
  sender: ChatUser;
  readBy?: {readAt: string}[];
};

export type HomeConversation = {
  id: number;
  homeId: number;
  name: string;
  createdAt: string;
  updatedAt: string;
  unreadCount: number;
  home: {id: number; name: string};
  messages: HomeMessage[];
};

// ─── Direct Messages API ──────────────────────────────────────────────────────

export const directMessagesApi = {
  getConversations: async (): Promise<DirectConversation[]> => {
    const res = await api.get<{success: boolean; data: DirectConversation[]}>(
      '/direct-messages/conversations',
    );
    return res.data ?? [];
  },

  sendMessage: async (
    recipientId: number,
    content: string,
  ): Promise<DirectMessage> => {
    const res = await api.post<{success: boolean; data: DirectMessage}>(
      '/direct-messages/send',
      {recipientId, content},
    );
    return res.data;
  },

  getMessages: async (
    conversationId: number,
    opts?: {limit?: number; offset?: number},
  ): Promise<DirectMessage[]> => {
    const res = await api.get<{success: boolean; data: DirectMessage[]}>(
      `/direct-messages/${conversationId}/messages`,
      {params: opts},
    );
    return res.data ?? [];
  },

  markConversationRead: async (conversationId: number): Promise<void> => {
    await api.post(
      `/direct-messages/conversations/${conversationId}/mark-read`,
    );
  },

  deleteMessage: async (messageId: number): Promise<void> => {
    await api.delete(`/direct-messages/${messageId}`);
  },

  getUnreadCount: async (): Promise<number> => {
    const res = await api.get<{success: boolean; data: {count: number}}>(
      '/direct-messages/unread-count',
    );
    return res.data?.count ?? 0;
  },
};

// ─── Home Chat API ────────────────────────────────────────────────────────────

export const homeChatApi = {
  getConversations: async (): Promise<HomeConversation[]> => {
    const res = await api.get<{success: boolean; data: HomeConversation[]}>(
      '/home-chat/conversations',
    );
    return res.data ?? [];
  },

  sendMessage: async (
    homeId: number,
    content: string,
  ): Promise<HomeMessage> => {
    const res = await api.post<{success: boolean; data: HomeMessage}>(
      '/home-chat/send',
      {homeId, content},
    );
    return res.data;
  },

  getMessages: async (
    conversationId: number,
    opts?: {limit?: number; offset?: number},
  ): Promise<HomeMessage[]> => {
    const res = await api.get<{success: boolean; data: HomeMessage[]}>(
      `/home-chat/${conversationId}/messages`,
      {params: opts},
    );
    return res.data ?? [];
  },

  markMessageRead: async (messageId: number): Promise<void> => {
    await api.post(`/home-chat/${messageId}/read`);
  },

  deleteMessage: async (messageId: number): Promise<void> => {
    await api.delete(`/home-chat/${messageId}`);
  },

  getUnreadCount: async (): Promise<number> => {
    const res = await api.get<{success: boolean; data: {count: number}}>(
      '/home-chat/unread-count',
    );
    return res.data?.count ?? 0;
  },
};
