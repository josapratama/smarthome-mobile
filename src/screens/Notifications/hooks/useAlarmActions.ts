import {Alert} from 'react-native';
import {useMutation, useQueryClient} from '@tanstack/react-query';
import {useNavigation} from '@react-navigation/native';
import {alarmsApi} from '@/services/alarms';

export const useAlarmActions = (alarmId: number) => {
  const queryClient = useQueryClient();
  const navigation = useNavigation();

  const invalidate = () =>
    queryClient.invalidateQueries({queryKey: ['alarms']});

  const ackMutation = useMutation({
    mutationFn: () => alarmsApi.acknowledge(alarmId),
    onSuccess: () => {
      invalidate();
      navigation.goBack();
    },
    onError: () => Alert.alert('Error', 'Gagal mengakui alarm'),
  });

  const resolveMutation = useMutation({
    mutationFn: () => alarmsApi.resolve(alarmId),
    onSuccess: () => {
      invalidate();
      navigation.goBack();
    },
    onError: () => Alert.alert('Error', 'Gagal menyelesaikan alarm'),
  });

  return {
    acknowledge: ackMutation.mutate,
    resolve: resolveMutation.mutate,
    isAcking: ackMutation.isPending,
    isResolving: resolveMutation.isPending,
  };
};
