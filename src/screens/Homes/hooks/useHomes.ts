import {useState} from 'react';
import {Alert} from 'react-native';
import {useQuery, useMutation, useQueryClient} from '@tanstack/react-query';
import {homesApi, Home} from '@/services/homes';
import {HomeFormData} from '../components/HomeFormModal';

export const useHomes = (ownerUserId: number) => {
  const queryClient = useQueryClient();
  const [modal, setModal] = useState<{
    type: 'create' | 'edit';
    home?: Home;
  } | null>(null);

  const {
    data: homes = [],
    isLoading,
    refetch,
  } = useQuery({
    queryKey: ['homes'],
    queryFn: homesApi.list,
    retry: false,
  });

  const {data: pendingInvites = []} = useQuery({
    queryKey: ['pending-invites'],
    queryFn: homesApi.getPendingInvites,
    retry: false,
  });

  const invalidateHomes = () =>
    queryClient.invalidateQueries({queryKey: ['homes']});
  const invalidateInvites = () =>
    queryClient.invalidateQueries({queryKey: ['pending-invites']});

  const createMutation = useMutation({
    mutationFn: (data: HomeFormData) =>
      homesApi.create({
        name: data.name.trim(),
        ownerUserId,
        addressText: data.addressText.trim() || undefined,
        city: data.city.trim() || undefined,
        postalCode: data.postalCode.trim() || undefined,
        latitude: data.latitude ? parseFloat(data.latitude) : undefined,
        longitude: data.longitude ? parseFloat(data.longitude) : undefined,
      }),
    onSuccess: () => {
      invalidateHomes();
      setModal(null);
    },
    onError: () => Alert.alert('Error', 'Gagal membuat home'),
  });

  const updateMutation = useMutation({
    mutationFn: ({id, data}: {id: number; data: HomeFormData}) =>
      homesApi.update(id, {
        name: data.name.trim(),
        addressText: data.addressText.trim() || undefined,
        city: data.city.trim() || undefined,
        postalCode: data.postalCode.trim() || undefined,
        latitude: data.latitude ? parseFloat(data.latitude) : undefined,
        longitude: data.longitude ? parseFloat(data.longitude) : undefined,
      }),
    onSuccess: () => {
      invalidateHomes();
      setModal(null);
    },
    onError: () => Alert.alert('Error', 'Gagal mengupdate home'),
  });

  const deleteMutation = useMutation({
    mutationFn: homesApi.delete,
    onSuccess: invalidateHomes,
  });

  const acceptMutation = useMutation({
    mutationFn: homesApi.acceptInvite,
    onSuccess: () => {
      invalidateHomes();
      invalidateInvites();
    },
    onError: () => Alert.alert('Error', 'Gagal menerima undangan'),
  });

  const declineMutation = useMutation({
    mutationFn: homesApi.declineInvite,
    onSuccess: invalidateInvites,
    onError: () => Alert.alert('Error', 'Gagal menolak undangan'),
  });

  const openCreate = () => setModal({type: 'create' as const});
  const openEdit = (home: Home) => setModal({type: 'edit' as const, home});
  const closeModal = () => setModal(null);

  const handleSubmit = (data: HomeFormData) => {
    if (modal?.type === 'create') createMutation.mutate(data);
    else if (modal?.home) updateMutation.mutate({id: modal.home.id, data});
  };

  const handleDelete = (home: Home) => {
    Alert.alert(
      'Hapus Home',
      `Hapus "${home.name}"? Semua ruangan dan data terkait akan dihapus.`,
      [
        {text: 'Batal', style: 'cancel'},
        {
          text: 'Hapus',
          style: 'destructive',
          onPress: () => deleteMutation.mutate(home.id),
        },
      ],
    );
  };

  return {
    homes,
    isLoading,
    refetch,
    pendingInvites,
    modal,
    openCreate,
    openEdit,
    closeModal,
    handleSubmit,
    handleDelete,
    isSaving: createMutation.isPending || updateMutation.isPending,
    acceptInvite: acceptMutation.mutate,
    declineInvite: declineMutation.mutate,
    isAccepting: acceptMutation.isPending,
    isDeclining: declineMutation.isPending,
  };
};
