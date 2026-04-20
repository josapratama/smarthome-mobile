import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  ActivityIndicator,
  StyleSheet,
  Alert,
  RefreshControl,
  TouchableOpacity,
  TextInput,
  Modal,
} from 'react-native';
import { useRoute, useNavigation } from '@react-navigation/native';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useAppColors } from '@/theme';
import { devicesApi, SensorReading } from '@/services/devices';
import type { Room } from '@/services/rooms';
import { api } from '@/services/api';
import { useFavoriteChannels } from '@/hooks/useFavoriteChannels';
import { ChannelControl } from './components/ChannelControl';
import { EnergyReadingsCard } from './components/EnergyReadingsCard';
import { DEVICE_TYPE_CONFIG, formatLastSeen } from './devices.utils';

export const DeviceDetailScreen = () => {
  const colors = useAppColors();
  const route = useRoute<any>();
  const navigation = useNavigation<any>();
  const queryClient = useQueryClient();
  const deviceId: number = route.params?.deviceId;
  const { isFavorite, toggleFavorite } = useFavoriteChannels(deviceId);

  const [showRename, setShowRename] = useState(false);
  const [newName, setNewName] = useState('');
  const [showRoomPicker, setShowRoomPicker] = useState(false);

  const {
    data: device,
    isLoading: deviceLoading,
    refetch: refetchDevice,
  } = useQuery({
    queryKey: ['device', deviceId],
    queryFn: () => devicesApi.getById(deviceId),
    enabled: !!deviceId,
    retry: false,
  });

  const isEnergyMonitor = device?.deviceType === 'ENERGY_MONITOR';

  const {
    data: channels = [],
    isLoading: channelsLoading,
    refetch: refetchChannels,
  } = useQuery({
    queryKey: ['channels', deviceId],
    queryFn: () => devicesApi.getChannels(deviceId),
    enabled: !!deviceId && !isEnergyMonitor,
    retry: false,
  });

  // For ENERGY_MONITOR: use sensor readings from device detail
  const sensorReadings: SensorReading[] = isEnergyMonitor
    ? device?.sensorReadings ?? []
    : [];

  const { data: rooms = [] } = useQuery({
    queryKey: ['rooms', device?.homeId],
    queryFn: async () => {
      if (!device?.homeId) return [];
      const res = await api.get<{ data: Room[] }>(
        `/homes/${device.homeId}/rooms`,
      );
      return res.data ?? [];
    },
    retry: false,
    enabled: showRoomPicker && !!device?.homeId,
  });

  const controlMutation = useMutation({
    mutationFn: ({ channelId, state }: { channelId: number; state: boolean }) =>
      devicesApi.setChannelState(channelId, { state }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['channels', deviceId] });
      queryClient.invalidateQueries({ queryKey: ['devices'] });
    },
    onError: () => Alert.alert('Error', 'Gagal mengontrol perangkat'),
  });

  const renameMutation = useMutation({
    mutationFn: (name: string) =>
      devicesApi.update(deviceId, { deviceName: name }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['device', deviceId] });
      queryClient.invalidateQueries({ queryKey: ['devices'] });
      setShowRename(false);
    },
    onError: () => Alert.alert('Error', 'Gagal mengubah nama perangkat'),
  });

  const moveRoomMutation = useMutation({
    mutationFn: (roomId: number | null) =>
      devicesApi.update(deviceId, { roomId }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['device', deviceId] });
      queryClient.invalidateQueries({ queryKey: ['devices'] });
      // Invalidate semua room-devices agar tab Perangkat di setiap ruangan ikut refresh
      queryClient.invalidateQueries({ queryKey: ['room-devices'] });
      setShowRoomPicker(false);
    },
    onError: () => Alert.alert('Error', 'Gagal memindahkan perangkat'),
  });

  const deleteMutation = useMutation({
    mutationFn: () => devicesApi.delete(deviceId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['devices'] });
      navigation.goBack();
    },
    onError: () => Alert.alert('Error', 'Gagal menghapus perangkat'),
  });

  const handleRename = () => {
    if (!newName.trim()) return;
    renameMutation.mutate(newName.trim());
  };

  const handleDelete = () => {
    Alert.alert(
      'Hapus Perangkat',
      `Hapus "${device?.deviceName}"? Perangkat tidak akan bisa mengirim data lagi.`,
      [
        { text: 'Batal', style: 'cancel' },
        {
          text: 'Hapus',
          style: 'destructive',
          onPress: () => deleteMutation.mutate(),
        },
      ],
    );
  };

  if (deviceLoading) {
    return (
      <View style={[styles.center, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  if (!device) {
    return (
      <View style={[styles.center, { backgroundColor: colors.background }]}>
        <Icon name="alert-circle" size={48} color={colors.textMuted} />
        <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
          Perangkat tidak ditemukan
        </Text>
      </View>
    );
  }

  const cfg = DEVICE_TYPE_CONFIG[device.deviceType] ?? DEVICE_TYPE_CONFIG.OTHER;

  // Sort: favorites first, then by channelNum
  const sortByFavorite = (a: (typeof channels)[0], b: (typeof channels)[0]) => {
    const aFav = isFavorite(a.id) ? 0 : 1;
    const bFav = isFavorite(b.id) ? 0 : 1;
    if (aFav !== bFav) return aFav - bFav;
    return a.channelNum - b.channelNum;
  };

  const controllableChannels = channels
    .filter(c => c.isEnabled)
    .filter(c => ['RELAY', 'DIMMER', 'RGB_LED'].includes(c.type))
    .sort(sortByFavorite);
  const sensorChannels = channels
    .filter(c => c.isEnabled)
    .filter(c => ['SENSOR', 'ANALOG_IN', 'DIGITAL_IN'].includes(c.type))
    .sort(sortByFavorite);
  const isRefreshing = deviceLoading || channelsLoading;

  return (
    <>
      <ScrollView
        style={[styles.container, { backgroundColor: colors.background }]}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={() => {
              refetchDevice();
              refetchChannels();
            }}
            tintColor={colors.primary}
          />
        }
      >
        {/* Hero */}
        <View
          style={[
            styles.hero,
            {
              backgroundColor: colors.card,
              borderBottomColor: colors.cardBorder,
            },
          ]}
        >
          <View
            style={[styles.heroIcon, { backgroundColor: `${cfg.color}15` }]}
          >
            <Icon name={cfg.icon} size={40} color={cfg.color} />
          </View>
          <Text style={[styles.heroName, { color: colors.text }]}>
            {device.deviceName}
          </Text>
          <Text style={[styles.heroType, { color: colors.textSecondary }]}>
            {cfg.label}
          </Text>
          <View
            style={[
              styles.statusBadge,
              {
                backgroundColor: device.status
                  ? '#10b98120'
                  : `${colors.cardBorder}`,
              },
            ]}
          >
            <View
              style={[
                styles.statusDot,
                {
                  backgroundColor: device.status ? '#10b981' : colors.textMuted,
                },
              ]}
            />
            <Text
              style={[
                styles.statusText,
                { color: device.status ? '#10b981' : colors.textMuted },
              ]}
            >
              {device.status ? 'Online' : 'Offline'}
            </Text>
          </View>
        </View>

        {/* Info */}
        <View
          style={[
            styles.card,
            { backgroundColor: colors.card, borderColor: colors.cardBorder },
          ]}
        >
          <Text style={[styles.sectionLabel, { color: colors.textMuted }]}>
            INFORMASI
          </Text>
          {[
            {
              label: 'Terakhir aktif',
              value: formatLastSeen(device.lastSeenAt),
            },
            { label: 'MQTT Client ID', value: device.mqttClientId ?? '—' },
            { label: 'Home ID', value: `#${device.homeId}` },
          ].map(item => (
            <View
              key={item.label}
              style={[styles.infoRow, { borderBottomColor: colors.cardBorder }]}
            >
              <Text style={[styles.infoLabel, { color: colors.textMuted }]}>
                {item.label}
              </Text>
              <Text style={[styles.infoValue, { color: colors.text }]}>
                {item.value}
              </Text>
            </View>
          ))}
        </View>

        {/* Energy Monitor readings */}
        {isEnergyMonitor && (
          <EnergyReadingsCard readings={sensorReadings} colors={colors} />
        )}

        {/* Controllable channels */}
        {!isEnergyMonitor && controllableChannels.length > 0 && (
          <View
            style={[
              styles.card,
              { backgroundColor: colors.card, borderColor: colors.cardBorder },
            ]}
          >
            <Text style={[styles.sectionLabel, { color: colors.textMuted }]}>
              KONTROL
            </Text>
            {controllableChannels.map(ch => (
              <ChannelControl
                key={ch.id}
                channel={ch}
                colors={colors}
                onToggle={(channel, state) =>
                  controlMutation.mutate({ channelId: channel.id, state })
                }
                isLoading={controlMutation.isPending}
                isFavorite={isFavorite(ch.id)}
                onToggleFavorite={toggleFavorite}
              />
            ))}
          </View>
        )}

        {/* Sensor channels */}
        {!isEnergyMonitor && sensorChannels.length > 0 && (
          <View
            style={[
              styles.card,
              { backgroundColor: colors.card, borderColor: colors.cardBorder },
            ]}
          >
            <Text style={[styles.sectionLabel, { color: colors.textMuted }]}>
              SENSOR
            </Text>
            {sensorChannels.map(ch => (
              <ChannelControl
                key={ch.id}
                channel={ch}
                colors={colors}
                onToggle={() => {}}
                isFavorite={isFavorite(ch.id)}
                onToggleFavorite={toggleFavorite}
              />
            ))}
          </View>
        )}

        {/* Manage */}
        <View
          style={[
            styles.card,
            { backgroundColor: colors.card, borderColor: colors.cardBorder },
          ]}
        >
          <Text style={[styles.sectionLabel, { color: colors.textMuted }]}>
            KELOLA
          </Text>

          <TouchableOpacity
            style={[styles.actionRow, { borderBottomColor: colors.cardBorder }]}
            onPress={() => {
              setNewName(device.deviceName);
              setShowRename(true);
            }}
          >
            <View
              style={[
                styles.actionIcon,
                { backgroundColor: `${colors.primary}15` },
              ]}
            >
              <Icon name="pencil-outline" size={18} color={colors.primary} />
            </View>
            <Text style={[styles.actionLabel, { color: colors.text }]}>
              Ubah Nama
            </Text>
            <Icon name="chevron-right" size={18} color={colors.textMuted} />
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.actionRow, { borderBottomColor: colors.cardBorder }]}
            onPress={() => setShowRoomPicker(true)}
          >
            <View
              style={[
                styles.actionIcon,
                { backgroundColor: `${colors.success}15` },
              ]}
            >
              <Icon name="door-open" size={18} color={colors.success} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.actionLabel, { color: colors.text }]}>
                Pindah Ruangan
              </Text>
              {device.roomId && (
                <Text style={[styles.actionSub, { color: colors.textMuted }]}>
                  Room ID: {device.roomId}
                </Text>
              )}
            </View>
            <Icon name="chevron-right" size={18} color={colors.textMuted} />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionRow}
            onPress={handleDelete}
            disabled={deleteMutation.isPending}
          >
            <View
              style={[
                styles.actionIcon,
                { backgroundColor: `${colors.error}15` },
              ]}
            >
              {deleteMutation.isPending ? (
                <ActivityIndicator size="small" color={colors.error} />
              ) : (
                <Icon name="trash-can-outline" size={18} color={colors.error} />
              )}
            </View>
            <Text style={[styles.actionLabel, { color: colors.error }]}>
              Hapus Perangkat
            </Text>
          </TouchableOpacity>
        </View>

        <View style={{ height: 32 }} />
      </ScrollView>

      {/* Rename Modal */}
      <Modal
        visible={showRename}
        transparent
        animationType="fade"
        onRequestClose={() => setShowRename(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalBox, { backgroundColor: colors.card }]}>
            <Text style={[styles.modalTitle, { color: colors.text }]}>
              Ubah Nama Perangkat
            </Text>
            <TextInput
              style={[
                styles.modalInput,
                {
                  color: colors.text,
                  borderColor: colors.cardBorder,
                  backgroundColor: colors.inputBg,
                },
              ]}
              value={newName}
              onChangeText={setNewName}
              placeholder="Nama perangkat"
              placeholderTextColor={colors.textMuted}
              autoFocus
            />
            <View style={styles.modalActions}>
              <TouchableOpacity
                style={[styles.modalBtn, { borderColor: colors.cardBorder }]}
                onPress={() => setShowRename(false)}
              >
                <Text style={[styles.modalBtnText, { color: colors.text }]}>
                  Batal
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.modalBtn,
                  styles.modalBtnPrimary,
                  { backgroundColor: colors.primary },
                ]}
                onPress={handleRename}
                disabled={renameMutation.isPending}
              >
                <Text style={[styles.modalBtnText, { color: '#fff' }]}>
                  {renameMutation.isPending ? 'Menyimpan...' : 'Simpan'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Room Picker Modal */}
      <Modal
        visible={showRoomPicker}
        transparent
        animationType="slide"
        onRequestClose={() => setShowRoomPicker(false)}
      >
        <View style={styles.pickerOverlay}>
          <View style={[styles.pickerSheet, { backgroundColor: colors.card }]}>
            <View style={styles.pickerHandle} />
            <Text style={[styles.pickerTitle, { color: colors.text }]}>
              Pilih Ruangan
            </Text>

            <ScrollView showsVerticalScrollIndicator={false}>
              {/* Tanpa ruangan */}
              <TouchableOpacity
                style={[
                  styles.roomOption,
                  { borderBottomColor: colors.cardBorder },
                  !device.roomId && {
                    backgroundColor: `${colors.primary}10`,
                  },
                ]}
                onPress={() => moveRoomMutation.mutate(null)}
              >
                <Icon
                  name="minus-circle-outline"
                  size={20}
                  color={colors.textMuted}
                />
                <Text style={[styles.roomOptionText, { color: colors.text }]}>
                  Tanpa Ruangan
                </Text>
                {!device.roomId && (
                  <Icon name="check" size={18} color={colors.primary} />
                )}
              </TouchableOpacity>

              {rooms.map(room => (
                <TouchableOpacity
                  key={room.id}
                  style={[
                    styles.roomOption,
                    { borderBottomColor: colors.cardBorder },
                    device.roomId === room.id && {
                      backgroundColor: `${colors.primary}10`,
                    },
                  ]}
                  onPress={() => moveRoomMutation.mutate(room.id)}
                >
                  <Icon name="door-open" size={20} color={colors.primary} />
                  <Text style={[styles.roomOptionText, { color: colors.text }]}>
                    {room.name}
                  </Text>
                  {device.roomId === room.id && (
                    <Icon name="check" size={18} color={colors.primary} />
                  )}
                </TouchableOpacity>
              ))}
              <View style={{ height: 32 }} />
            </ScrollView>
          </View>
        </View>
      </Modal>
    </>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12 },
  emptyText: { fontSize: 14 },
  hero: { alignItems: 'center', padding: 32, borderBottomWidth: 1, gap: 8 },
  heroIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroName: { fontSize: 20, fontWeight: '700', textAlign: 'center' },
  heroType: { fontSize: 14 },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 12,
  },
  statusDot: { width: 7, height: 7, borderRadius: 4 },
  statusText: { fontSize: 13, fontWeight: '600' },
  card: {
    margin: 16,
    marginBottom: 0,
    borderRadius: 16,
    borderWidth: 1,
    padding: 16,
  },
  sectionLabel: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.8,
    marginBottom: 8,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 10,
    borderBottomWidth: 1,
  },
  infoLabel: { fontSize: 13 },
  infoValue: { fontSize: 13, fontWeight: '600' },
  // Action rows
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 13,
    borderBottomWidth: 1,
  },
  actionIcon: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionLabel: { flex: 1, fontSize: 14, fontWeight: '600' },
  actionSub: { fontSize: 11, marginTop: 1 },
  // Rename modal
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    padding: 24,
  },
  modalBox: { borderRadius: 20, padding: 24, gap: 16 },
  modalTitle: { fontSize: 17, fontWeight: '700' },
  modalInput: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 11,
    fontSize: 15,
  },
  modalActions: { flexDirection: 'row', gap: 10 },
  modalBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
  },
  modalBtnPrimary: { borderWidth: 0 },
  modalBtnText: { fontSize: 14, fontWeight: '700' },
  // Room picker
  pickerOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'flex-end',
  },
  pickerSheet: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '60%',
    paddingBottom: 8,
  },
  pickerHandle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#475569',
    alignSelf: 'center',
    marginTop: 12,
    marginBottom: 4,
  },
  pickerTitle: {
    fontSize: 16,
    fontWeight: '700',
    paddingHorizontal: 20,
    paddingVertical: 14,
  },
  roomOption: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderBottomWidth: 1,
  },
  roomOptionText: { flex: 1, fontSize: 15, fontWeight: '500' },
});
