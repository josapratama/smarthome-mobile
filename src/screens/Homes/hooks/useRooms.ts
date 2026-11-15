import {useState} from 'react';
import {Alert} from 'react-native';
import {useQuery, useMutation, useQueryClient} from '@tanstack/react-query';
import {homesApi, Room} from '@/services/homes';

export const useRooms = (homeId: number) => {
  const queryClient = useQueryClient();
  const [modal, setModal] = useState<{
    type: 'create' | 'edit';
    room?: Room;
  } | null>(null);
  const [formName, setFormName] = useState('');

  const {
    data: rooms = [],
    isLoading,
    refetch,
  } = useQuery({
    queryKey: ['rooms', homeId],
    queryFn: () => homesApi.getRooms(homeId),
    retry: false,
  });

  const invalidate = () =>
    queryClient.invalidateQueries({queryKey: ['rooms', homeId]});

  const createMutation = useMutation({
    mutationFn: (name: string) => homesApi.createRoom(homeId, name),
    onSuccess: () => {
      invalidate();
      closeModal();
    },
    onError: () => Alert.alert('Error', 'Gagal membuat ruangan'),
  });

  const updateMutation = useMutation({
    mutationFn: ({id, name}: {id: number; name: string}) =>
      homesApi.updateRoom(id, name),
    onSuccess: () => {
      invalidate();
      closeModal();
    },
    onError: () => Alert.alert('Error', 'Gagal mengupdate ruangan'),
  });

  const deleteMutation = useMutation({
    mutationFn: homesApi.deleteRoom,
    onSuccess: invalidate,
  });

  const openCreate = () => {
    setFormName('');
    setModal({type: 'create'});
  };
  const openEdit = (room: Room) => {
    setFormName(room.name);
    setModal({type: 'edit', room});
  };
  const closeModal = () => {
    setModal(null);
    setFormName('');
  };

  const handleSubmit = () => {
    if (!formName.trim())
      return Alert.alert('Error', 'Nama ruangan tidak boleh kosong');
    if (modal?.type === 'create') createMutation.mutate(formName.trim());
    else if (modal?.room)
      updateMutation.mutate({id: modal.room.id, name: formName.trim()});
  };

  const handleDelete = (room: Room) => {
    Alert.alert('Hapus Ruangan', `Hapus "${room.name}"?`, [
      {text: 'Batal', style: 'cancel'},
      {
        text: 'Hapus',
        style: 'destructive',
        onPress: () => deleteMutation.mutate(room.id),
      },
    ]);
  };

  return {
    rooms,
    isLoading,
    refetch,
    modal,
    formName,
    setFormName,
    openCreate,
    openEdit,
    closeModal,
    handleSubmit,
    handleDelete,
    isSaving: createMutation.isPending || updateMutation.isPending,
  };
};
