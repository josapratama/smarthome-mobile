import {api} from './api';

export type MyNotification = {
  id: number;
  type: string;
  channel: string;
  title: string | null;
  body: string | null;
  status: 'PENDING' | 'SENT' | 'FAILED';
  isRead: boolean;
  readAt: string | null;
  sentAt: string | null;
  createdAt: string;
  alarm: {
    id: number;
    type: string;
    message: string;
    severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  } | null;
};

export type NotificationsResponse = {
  notifications: MyNotification[];
  unreadCount: number;
  pagination: {page: number; limit: number; total: number; totalPages: number};
};

export type NotificationEndpoint = {
  id: number;
  userId: number;
  channel: 'FCM' | 'EMAIL';
  value: string;
  createdAt: string;
};

export const notificationsApi = {
  list: async (params?: {
    page?: number;
    limit?: number;
    unread?: boolean;
  }): Promise<NotificationsResponse> => {
    const query: Record<string, any> = {
      page: params?.page ?? 1,
      limit: params?.limit ?? 20,
    };
    if (params?.unread !== undefined) query.unread = String(params.unread);
    const res = await api.get<{data: NotificationsResponse}>(
      '/notifications/me',
      {params: query},
    );
    return res.data;
  },

  getUnreadCount: async (): Promise<number> => {
    const res = await api.get<{data: {unreadCount: number}}>(
      '/notifications/me/unread-count',
    );
    return res.data?.unreadCount ?? 0;
  },

  markAllRead: async (): Promise<number> => {
    const res = await api.post<{data: {markedCount: number}}>(
      '/notifications/me/read-all',
    );
    return res.data?.markedCount ?? 0;
  },

  markOneRead: async (id: number): Promise<void> => {
    await api.post(`/notifications/me/${id}/read`);
  },

  // ─── Endpoint management ────────────────────────────────────────────────

  listEndpoints: async (): Promise<NotificationEndpoint[]> => {
    const res = await api.get<{data: {endpoints: NotificationEndpoint[]}}>(
      '/notifications/endpoints',
    );
    return res.data?.endpoints ?? [];
  },

  registerFCMToken: async (token: string): Promise<NotificationEndpoint> => {
    const res = await api.post<{data: {endpoint: NotificationEndpoint}}>(
      '/notifications/endpoints',
      {channel: 'FCM', value: token},
    );
    return res.data.endpoint;
  },

  registerEmail: async (email: string): Promise<NotificationEndpoint> => {
    const res = await api.post<{data: {endpoint: NotificationEndpoint}}>(
      '/notifications/endpoints',
      {channel: 'EMAIL', value: email},
    );
    return res.data.endpoint;
  },

  deleteEndpoint: async (endpointId: number): Promise<void> => {
    await api.delete(`/notifications/endpoints/${endpointId}`);
  },

  // Hapus semua endpoint FCM milik user (untuk disable push)
  deleteAllFCMEndpoints: async (): Promise<void> => {
    const endpoints = await notificationsApi.listEndpoints();
    const fcmEndpoints = endpoints.filter(e => e.channel === 'FCM');
    await Promise.all(
      fcmEndpoints.map(e => notificationsApi.deleteEndpoint(e.id)),
    );
  },
};
