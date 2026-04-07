import {useQuery, useMutation, useQueryClient} from '@tanstack/react-query';
import {alarmsApi, AlarmStatus} from '@/services/alarms';
import {notificationsApi} from '@/services/notifications';
import {homesApi} from '@/services/homes';

export const useNotificationsData = (alarmFilter: AlarmStatus | 'ALL') => {
  const queryClient = useQueryClient();

  const {
    data: notifData,
    isLoading: notifLoading,
    refetch: refetchNotif,
  } = useQuery({
    queryKey: ['my-notifications'],
    queryFn: () => notificationsApi.list({limit: 50}),
    retry: false,
  });

  const {
    data: alarms = [],
    isLoading: alarmsLoading,
    refetch: refetchAlarms,
  } = useQuery({
    queryKey: ['alarms', alarmFilter],
    queryFn: () =>
      alarmsApi.list({
        status: alarmFilter === 'ALL' ? undefined : alarmFilter,
        limit: 100,
      }),
    retry: false,
  });

  const {data: pendingInvites = [], refetch: refetchInvites} = useQuery({
    queryKey: ['pending-invites'],
    queryFn: homesApi.getPendingInvites,
    retry: false,
  });

  const markAllMutation = useMutation({
    mutationFn: notificationsApi.markAllRead,
    onSuccess: () => {
      queryClient.invalidateQueries({queryKey: ['my-notifications']});
      // Set badge ke jumlah pending invites saja (notif sudah dibaca semua)
      queryClient.setQueryData(
        ['notifications-unread-count'],
        pendingInvites.length,
      );
    },
  });

  const markOneRead = (id: number) => {
    notificationsApi.markOneRead(id).catch(() => {});
    // Update cache optimistically
    queryClient.setQueryData(['my-notifications'], (old: any) => {
      if (!old) return old;
      const updated = old.notifications.map((n: any) =>
        n.id === id ? {...n, isRead: true} : n,
      );
      const newUnread = updated.filter((n: any) => !n.isRead).length;
      // Badge = unread notif + pending invites
      queryClient.setQueryData(
        ['notifications-unread-count'],
        newUnread + pendingInvites.length,
      );
      return {...old, notifications: updated, unreadCount: newUnread};
    });
  };

  // Mark all read saat screen dibuka (auto-clear badge)
  const markAllOnOpen = () => {
    const unread = notifData?.unreadCount ?? 0;
    if (unread > 0) {
      markAllMutation.mutate();
    }
  };

  const acceptInvite = useMutation({
    mutationFn: (homeId: number) => homesApi.acceptInvite(homeId),
    onSuccess: () => {
      queryClient.invalidateQueries({queryKey: ['pending-invites']});
      queryClient.invalidateQueries({queryKey: ['homes']});
    },
  });

  const declineInvite = useMutation({
    mutationFn: (homeId: number) => homesApi.declineInvite(homeId),
    onSuccess: () => {
      queryClient.invalidateQueries({queryKey: ['pending-invites']});
    },
  });

  const refetchAll = () => {
    refetchNotif();
    refetchInvites();
  };

  return {
    notifications: notifData?.notifications ?? [],
    unreadCount: notifData?.unreadCount ?? 0,
    notifLoading,
    refetchNotif: refetchAll,
    alarms,
    alarmsLoading,
    refetchAlarms,
    openAlarmsCount: alarms.filter(a => a.status === 'OPEN').length,
    markAll: markAllMutation.mutate,
    markAllOnOpen,
    markOneRead,
    pendingInvites,
    acceptInvite: acceptInvite.mutate,
    declineInvite: declineInvite.mutate,
    isAccepting: acceptInvite.isPending,
    isDeclining: declineInvite.isPending,
  };
};
