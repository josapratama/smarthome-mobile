import React from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Alert,
} from 'react-native';
import { useRoute, useNavigation } from '@react-navigation/native';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useAppColors } from '@/theme';
import { alarmsApi, type Alarm } from '@/services/alarms';
import { AlarmHero } from './components/AlarmHero';
import { AlarmDetailCard } from './components/AlarmDetailCard';

export const NotificationDetailScreen = () => {
  const colors = useAppColors();
  const route = useRoute<any>();
  const navigation = useNavigation<any>();
  const queryClient = useQueryClient();
  const alarm: Alarm = route.params?.alarm;

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ['alarms'] });
  };

  const ackMutation = useMutation({
    mutationFn: () => alarmsApi.acknowledge(alarm.id, alarm.homeId),
    onSuccess: () => {
      invalidate();
      navigation.goBack();
    },
    onError: () => Alert.alert('Error', 'Gagal mengakui alarm'),
  });

  const resolveMutation = useMutation({
    mutationFn: () => alarmsApi.resolve(alarm.id, alarm.homeId),
    onSuccess: () => {
      invalidate();
      navigation.goBack();
    },
    onError: () => Alert.alert('Error', 'Gagal menyelesaikan alarm'),
  });

  if (!alarm) {
    return (
      <View style={[styles.center, { backgroundColor: colors.background }]}>
        <Text style={{ color: colors.textSecondary }}>
          Data tidak ditemukan
        </Text>
      </View>
    );
  }

  const isOpen = alarm.status === 'OPEN';
  const isAcked = alarm.status === 'ACKED';
  const isPending = ackMutation.isPending || resolveMutation.isPending;

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      showsVerticalScrollIndicator={false}
    >
      <AlarmHero alarm={alarm} colors={colors} />
      <AlarmDetailCard alarm={alarm} colors={colors} />

      {(isOpen || isAcked) && (
        <View style={styles.actions}>
          {isOpen && (
            <TouchableOpacity
              style={[styles.btn, styles.btnAck]}
              onPress={() => ackMutation.mutate()}
              disabled={isPending}
            >
              <Text style={styles.btnAckText}>Akui Alarm</Text>
            </TouchableOpacity>
          )}
          <TouchableOpacity
            style={[styles.btn, styles.btnResolve]}
            onPress={() => resolveMutation.mutate()}
            disabled={isPending}
          >
            <Text style={styles.btnResolveText}>Selesaikan</Text>
          </TouchableOpacity>
        </View>
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  actions: {
    flexDirection: 'row',
    gap: 10,
    margin: 16,
    marginTop: 0,
  },
  btn: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: 'center',
    borderWidth: 1,
  },
  btnAck: { borderColor: '#3b82f6' },
  btnResolve: { borderColor: '#10b981' },
  btnAckText: { color: '#3b82f6', fontWeight: '700', fontSize: 14 },
  btnResolveText: { color: '#10b981', fontWeight: '700', fontSize: 14 },
});
