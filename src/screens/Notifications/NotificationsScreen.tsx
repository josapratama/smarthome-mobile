import React, {useState, useEffect} from 'react';
import {View, StyleSheet} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import {useAppColors} from '@/theme';
import {AlarmStatus} from '@/services/alarms';
import {NotifTab} from './notifications.types';
import {useNotificationsData} from './hooks/useNotificationsData';
import {NotificationsTabBar} from './components/NotificationsTabBar';
import {NotificationsTab} from './components/NotificationsTab';
import {AlarmsTab} from './components/AlarmsTab';

export const NotificationsScreen = () => {
  const colors = useAppColors();
  const navigation = useNavigation<any>();
  const [activeTab, setActiveTab] = useState<NotifTab>('notifications');
  const [alarmFilter, setAlarmFilter] = useState<AlarmStatus | 'ALL'>('ALL');

  const {
    notifications,
    unreadCount,
    notifLoading,
    refetchNotif,
    alarms,
    alarmsLoading,
    refetchAlarms,
    openAlarmsCount,
    markAll,
    markAllOnOpen,
    markOneRead,
    pendingInvites,
    acceptInvite,
    declineInvite,
    isAccepting,
    isDeclining,
  } = useNotificationsData(alarmFilter);

  // Auto mark all read saat screen dibuka
  useEffect(() => {
    markAllOnOpen();
  }, [markAllOnOpen]);

  return (
    <View style={[styles.container, {backgroundColor: colors.background}]}>
      <NotificationsTabBar
        activeTab={activeTab}
        badges={{notifications: unreadCount, alarms: openAlarmsCount}}
        colors={colors}
        onTabChange={setActiveTab}
      />

      {activeTab === 'notifications' && (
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
            navigation.navigate('NotificationDetail', {notification: item});
          }}
        />
      )}

      {activeTab === 'alarms' && (
        <AlarmsTab
          alarms={alarms}
          activeFilter={alarmFilter}
          isLoading={alarmsLoading}
          colors={colors}
          onFilterChange={setAlarmFilter}
          onRefresh={refetchAlarms}
          onPress={alarm => navigation.navigate('NotificationDetail', {alarm})}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {flex: 1},
});
