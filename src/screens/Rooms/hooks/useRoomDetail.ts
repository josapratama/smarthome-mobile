import {useState} from 'react';
import {Alert} from 'react-native';
import {useQuery, useMutation, useQueryClient} from '@tanstack/react-query';
import {useAuthStore} from '@/store/authStore';
import {devicesApi} from '@/services/devices';
import {homesApi} from '@/services/homes';
import {roomAccessApi} from '@/services/roomAccess';
import type {AccessLevel, PrivacyLevel} from '@/services/roomAccess';

export const useRoomDetail = (roomId: number, homeId?: number) => {
  const qc = useQueryClient();
  const user = useAuthStore(s => s.user);

  const [showPrivacySheet, setShowPrivacySheet] = useState(false);
  const [showGrantSheet, setShowGrantSheet] = useState(false);

  // ── Queries ────────────────────────────────────────────────────────────────

  const devicesQuery = useQuery({
    queryKey: ['room-devices', roomId],
    queryFn: () => devicesApi.getByRoom(roomId),
  });

  const grantsQuery = useQuery({
    queryKey: ['room-grants', roomId],
    queryFn: () => roomAccessApi.getGrants(roomId),
  });

  const membersQuery = useQuery({
    queryKey: ['members', homeId],
    queryFn: () => homesApi.getMembers(homeId!),
    enabled: !!homeId,
  });

  // ── Mutations ──────────────────────────────────────────────────────────────

  const revokeMutation = useMutation({
    mutationFn: (userId: number) => roomAccessApi.revokeAccess(roomId, userId),
    onSuccess: () => qc.invalidateQueries({queryKey: ['room-grants', roomId]}),
    onError: () => Alert.alert('Error', 'Gagal mencabut akses'),
  });

  const privacyMutation = useMutation({
    mutationFn: (level: PrivacyLevel) =>
      roomAccessApi.updatePrivacy(roomId, level),
    onSuccess: () => {
      setShowPrivacySheet(false);
      Alert.alert('Berhasil', 'Privasi ruangan diperbarui');
    },
    onError: () => Alert.alert('Error', 'Gagal memperbarui privasi'),
  });

  const grantMutation = useMutation({
    mutationFn: ({userId, level}: {userId: number; level: AccessLevel}) =>
      roomAccessApi.grantAccess(roomId, userId, level),
    onSuccess: () => {
      setShowGrantSheet(false);
      qc.invalidateQueries({queryKey: ['room-grants', roomId]});
    },
    onError: () => Alert.alert('Error', 'Gagal memberikan akses'),
  });

  // ── Derived data ───────────────────────────────────────────────────────────

  const devices = devicesQuery.data ?? [];
  const grants = grantsQuery.data ?? [];
  const members = membersQuery.data ?? [];
  const onlineCount = devices.filter(d => d.status).length;

  const grantedUserIds = new Set(grants.map(g => g.userId));
  const availableMembers = members.filter(
    m =>
      m.status === 'ACTIVE' &&
      !grantedUserIds.has(m.userId) &&
      m.userId !== user?.id,
  );

  // ── Handlers ───────────────────────────────────────────────────────────────

  const handleRevoke = (userId: number) => {
    Alert.alert('Cabut Akses', 'Cabut akses user ini dari ruangan?', [
      {text: 'Batal', style: 'cancel'},
      {
        text: 'Cabut',
        style: 'destructive',
        onPress: () => revokeMutation.mutate(userId),
      },
    ]);
  };

  const handleSetPrivacy = (level: PrivacyLevel) => {
    privacyMutation.mutate(level);
  };

  const handleGrant = (userId: number, level: AccessLevel) => {
    grantMutation.mutate({userId, level});
  };

  return {
    // Queries
    devicesQuery,
    grantsQuery,
    // Data
    devices,
    grants,
    availableMembers,
    onlineCount,
    // Sheet visibility
    showPrivacySheet,
    setShowPrivacySheet,
    showGrantSheet,
    setShowGrantSheet,
    // Handlers
    handleRevoke,
    handleSetPrivacy,
    handleGrant,
    // Loading states
    isSavingPrivacy: privacyMutation.isPending,
    isSavingGrant: grantMutation.isPending,
  };
};
