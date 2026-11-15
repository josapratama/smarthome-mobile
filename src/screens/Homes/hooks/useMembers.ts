import {useState} from 'react';
import {Alert} from 'react-native';
import {useQuery, useMutation, useQueryClient} from '@tanstack/react-query';
import {homesApi, HomeMember} from '@/services/homes';

export const useMembers = (homeId: number, currentUserId?: number) => {
  const queryClient = useQueryClient();
  const [showInvite, setShowInvite] = useState(false);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState<'MEMBER' | 'GUEST'>('MEMBER');

  const {
    data: members = [],
    isLoading,
    refetch,
  } = useQuery({
    queryKey: ['members', homeId],
    queryFn: () => homesApi.getMembers(homeId),
  });

  const {data: homeDetail} = useQuery({
    queryKey: ['home', homeId],
    queryFn: () => homesApi.getById(homeId),
  });

  const invalidate = () =>
    queryClient.invalidateQueries({queryKey: ['members', homeId]});

  const inviteMutation = useMutation({
    mutationFn: () =>
      homesApi.inviteMember(homeId, inviteEmail.trim(), inviteRole),
    onSuccess: () => {
      invalidate();
      setShowInvite(false);
      setInviteEmail('');
      Alert.alert('Berhasil', 'Undangan berhasil dikirim');
    },
    onError: (error: any) => {
      const msg = error.message?.includes('USER_NOT_FOUND')
        ? 'Email tidak terdaftar di sistem'
        : error.message?.includes('FORBIDDEN')
          ? 'Anda tidak memiliki izin mengundang anggota'
          : 'Gagal mengirim undangan';
      Alert.alert('Error', msg);
    },
  });

  const removeMutation = useMutation({
    mutationFn: (userId: number) => homesApi.removeMember(homeId, userId),
    onSuccess: invalidate,
    onError: () => Alert.alert('Error', 'Gagal menghapus anggota'),
  });

  const updateRoleMutation = useMutation({
    mutationFn: ({userId, role}: {userId: number; role: 'MEMBER' | 'GUEST'}) =>
      homesApi.updateMemberRole(homeId, userId, role),
    onSuccess: invalidate,
    onError: () => Alert.alert('Error', 'Gagal mengubah role anggota'),
  });

  const handleRemove = (member: HomeMember) => {
    Alert.alert('Hapus Anggota', 'Hapus anggota ini dari home?', [
      {text: 'Batal', style: 'cancel'},
      {
        text: 'Hapus',
        style: 'destructive',
        onPress: () => removeMutation.mutate(member.userId),
      },
    ]);
  };

  const handleUpdateRole = (userId: number, role: 'MEMBER' | 'GUEST') => {
    updateRoleMutation.mutate({userId, role});
  };

  const transferMutation = useMutation({
    mutationFn: (newOwnerUserId: number) =>
      homesApi.transferOwnership(homeId, newOwnerUserId),
    onSuccess: () => {
      queryClient.invalidateQueries({queryKey: ['members', homeId]});
      queryClient.invalidateQueries({queryKey: ['home', homeId]});
      queryClient.invalidateQueries({queryKey: ['homes']});
      Alert.alert('Berhasil', 'Kepemilikan berhasil ditransfer');
    },
    onError: () => Alert.alert('Error', 'Gagal transfer kepemilikan'),
  });

  const handleTransferOwnership = (newOwnerUserId: number) => {
    Alert.alert(
      'Konfirmasi',
      'Anda yakin ingin mentransfer kepemilikan? Anda tidak akan menjadi pemilik lagi.',
      [
        {text: 'Batal', style: 'cancel'},
        {
          text: 'Transfer',
          style: 'destructive',
          onPress: () => transferMutation.mutate(newOwnerUserId),
        },
      ],
    );
  };

  const isOwner = homeDetail?.ownerUserId === currentUserId;
  const activeCount = members.filter(m => m.status === 'ACTIVE').length;

  return {
    members,
    isLoading,
    refetch,
    isOwner,
    activeCount,
    showInvite,
    setShowInvite,
    inviteEmail,
    setInviteEmail,
    inviteRole,
    setInviteRole,
    handleInvite: inviteMutation.mutate,
    isInviting: inviteMutation.isPending,
    handleRemove,
    handleUpdateRole,
    handleTransferOwnership,
  };
};
