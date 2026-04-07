import {api} from './api';

export type AccessLevel = 'OWNER' | 'CONTROL' | 'VIEW' | 'NONE';
export type PrivacyLevel = 'PUBLIC' | 'PRIVATE' | 'SHARED' | 'RESTRICTED';

export type AccessGrant = {
  id: number;
  roomId: number;
  userId: number;
  accessLevel: AccessLevel;
  grantedBy: number;
  grantedAt: string;
  expiresAt: string | null;
  revokedAt: string | null;
  user: {id: number; username: string; email: string; avatarUrl: string | null};
  grantor: {id: number; username: string};
};

export type AccessCheckResult = {
  allowed: boolean;
  reason?: string;
  accessLevel?: AccessLevel;
};

export const roomAccessApi = {
  getGrants: async (roomId: number): Promise<AccessGrant[]> => {
    const res = await api.get<{success: boolean; data: AccessGrant[]}>(
      `/rooms/${roomId}/access/grants`,
    );
    return res.data ?? [];
  },

  grantAccess: async (
    roomId: number,
    userId: number,
    accessLevel: AccessLevel,
    expiresAt?: string,
  ): Promise<AccessGrant> => {
    const res = await api.post<{success: boolean; data: AccessGrant}>(
      `/rooms/${roomId}/access/grant`,
      {userId, accessLevel, expiresAt},
    );
    return res.data;
  },

  revokeAccess: async (roomId: number, userId: number): Promise<void> => {
    await api.post(`/rooms/${roomId}/access/revoke`, {userId});
  },

  updatePrivacy: async (
    roomId: number,
    privacyLevel: PrivacyLevel,
  ): Promise<void> => {
    await api.put(`/rooms/${roomId}/privacy`, {privacyLevel});
  },

  checkAccess: async (
    roomId: number,
    level?: AccessLevel,
  ): Promise<AccessCheckResult> => {
    const res = await api.get<{success: boolean; data: AccessCheckResult}>(
      `/rooms/${roomId}/access/check`,
      {params: level ? {level} : undefined},
    );
    return res.data;
  },
};
