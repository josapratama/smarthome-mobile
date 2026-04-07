import React from 'react';
import {View, Text, ScrollView, StyleSheet} from 'react-native';
import {useRoute} from '@react-navigation/native';
import {useAppColors} from '@/theme';
import {Alarm} from '@/services/alarms';
import {useAlarmActions} from './hooks/useAlarmActions';
import {AlarmHero} from './components/AlarmHero';
import {AlarmDetailCard} from './components/AlarmDetailCard';
import {AlarmActions} from './components/AlarmActions';

export const NotificationDetailScreen = () => {
  const colors = useAppColors();
  const route = useRoute<any>();
  const alarm: Alarm = route.params?.alarm;

  const {acknowledge, resolve, isAcking, isResolving} = useAlarmActions(
    alarm?.id,
  );

  if (!alarm) {
    return (
      <View style={[styles.center, {backgroundColor: colors.background}]}>
        <Text style={{color: colors.textSecondary}}>Data tidak ditemukan</Text>
      </View>
    );
  }

  return (
    <ScrollView
      style={[styles.container, {backgroundColor: colors.background}]}
      showsVerticalScrollIndicator={false}>
      <AlarmHero alarm={alarm} colors={colors} />
      <AlarmDetailCard alarm={alarm} colors={colors} />
      <AlarmActions
        status={alarm.status}
        isAcking={isAcking}
        isResolving={isResolving}
        onAcknowledge={acknowledge}
        onResolve={resolve}
      />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {flex: 1},
  center: {flex: 1, alignItems: 'center', justifyContent: 'center'},
});
