import {api} from './api';

export type Home = {
  id: number;
  name: string;
  ownerUserId: number;
  addressText: string | null;
  city: string | null;
  postalCode: string | null;
  latitude: number | null;
  longitude: number | null;
  createdAt: string;
  updatedAt: string;
};

export type Room = {
  id: number;
  homeId: number;
  name: string;
  createdAt: string;
  deletedAt: string | null;
};

export type HomeMember = {
  homeId: number;
  userId: number;
  roleInHome: 'OWNER' | 'MEMBER' | 'GUEST';
  status: 'INVITED' | 'ACTIVE' | 'REVOKED';
  invitedAt: string;
  joinedAt: string | null;
  userName: string | null;
  userEmail: string | null;
  userAvatarUrl: string | null;
};

export type PendingInvite = {
  homeId: number;
  homeName: string;
  inviterName: string;
  inviterEmail: string;
  roleInHome: 'MEMBER' | 'GUEST';
  invitedAt: string;
  status: 'INVITED';
};

export const homesApi = {
  list: async (): Promise<Home[]> => {
    const res = await api.get<{data: Home[]}>('/homes');
    return res.data ?? [];
  },

  getById: async (id: number): Promise<Home> => {
    const res = await api.get<{data: Home}>(`/homes/${id}`);
    return res.data;
  },

  create: async (data: {
    name: string;
    ownerUserId: number;
    city?: string;
    addressText?: string;
    postalCode?: string;
    latitude?: number;
    longitude?: number;
  }): Promise<Home> => {
    const res = await api.post<{data: Home}>('/homes', data);
    return res.data;
  },

  update: async (
    id: number,
    data: Partial<{
      name: string;
      city: string;
      addressText: string;
      postalCode: string;
      latitude: number;
      longitude: number;
    }>,
  ): Promise<Home> => {
    const res = await api.patch<{data: Home}>(`/homes/${id}`, data);
    return res.data;
  },

  delete: async (id: number): Promise<void> => {
    await api.delete(`/homes/${id}`);
  },

  getRooms: async (homeId: number): Promise<Room[]> => {
    const res = await api.get<{data: Room[]}>(`/homes/${homeId}/rooms`);
    return res.data ?? [];
  },

  createRoom: async (homeId: number, name: string): Promise<Room> => {
    const res = await api.post<{data: Room}>(`/homes/${homeId}/rooms`, {name});
    return res.data;
  },

  updateRoom: async (roomId: number, name: string): Promise<Room> => {
    const res = await api.patch<{data: Room}>(`/rooms/${roomId}`, {name});
    return res.data;
  },

  deleteRoom: async (roomId: number): Promise<void> => {
    await api.delete(`/rooms/${roomId}`);
  },

  getMembers: async (homeId: number): Promise<HomeMember[]> => {
    const res = await api.get<{data: HomeMember[]; nextCursor: number | null}>(
      `/homes/${homeId}/members`,
    );
    return res.data ?? [];
  },

  inviteMember: async (
    homeId: number,
    email: string,
    role: 'MEMBER' | 'GUEST',
  ): Promise<void> => {
    await api.post(`/homes/${homeId}/members`, {email, roleInHome: role});
  },

  removeMember: async (homeId: number, userId: number): Promise<void> => {
    await api.delete(`/homes/${homeId}/members/${userId}`);
  },

  updateMemberRole: async (
    homeId: number,
    userId: number,
    role: 'MEMBER' | 'GUEST',
  ): Promise<void> => {
    await api.patch(`/homes/${homeId}/members/${userId}`, {roleInHome: role});
  },

  acceptInvite: async (homeId: number): Promise<void> => {
    await api.post(`/homes/${homeId}/members/accept`);
  },

  declineInvite: async (homeId: number): Promise<void> => {
    await api.post(`/homes/${homeId}/members/decline`);
  },

  getPendingInvites: async (): Promise<PendingInvite[]> => {
    const res = await api.get<{data: PendingInvite[]}>('/user/pending-invites');
    return res.data ?? [];
  },

  transferOwnership: async (
    homeId: number,
    newOwnerUserId: number,
  ): Promise<void> => {
    await api.post(`/homes/${homeId}/transfer-ownership`, {newOwnerUserId});
  },
};
