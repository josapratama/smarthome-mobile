import React, { useEffect } from 'react';
import { View, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useAppColors } from '@/theme';
import { useNotificationsData } from './hooks/useNotificationsData';
import { NotificationsTab } from './components/NotificationsTab';

export const NotificationsScreen = () => {
  const colors = useAppColors();
  const navigation = useNavigation<any>();

  const {
    notifications,
    unreadCount,
    notifLoading,
    refetchNotif,
    markAll,
    markAllOnOpen,
    markOneRead,
    pendingInvites,
    acceptInvite,
    declineInvite,
    isAccepting,
    isDeclining,
  } = useNotificationsData();

  // Auto mark all read saat screen dibuka
  useEffect(() => {
    markAllOnOpen();
  }, [markAllOnOpen]);

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <NotificationsTab
        notifications={notifications}
        unreadCount={unreadCount}
        isLoading={notifLoading}
        colors={colors}
        onMarkAll={markAll}
        onRefresh={refetchNotif}
        pendingInvites={pendingInvites}
        onAcceptInvite={acceptInvite}
        onDeclineInvite={declineInvite}
        isAccepting={isAccepting}
        isDeclining={isDeclining}
        onPress={item => {
          markOneRead(item.id);
          navigation.navigate('NotificationDetail', { notification: item });
        }}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
});
