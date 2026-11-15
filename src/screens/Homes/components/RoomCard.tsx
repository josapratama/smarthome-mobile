import React from 'react';
import {AppColors} from '@/theme';
import {View, Text, TouchableOpacity, StyleSheet} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import {useQuery} from '@tanstack/react-query';
import {Room} from '@/services/homes';
import {devicesApi} from '@/services/devices';

const ROOM_ICONS: Record<string, string> = {
  'ruang tamu': 'sofa',
  'kamar tidur': 'bed',
  dapur: 'silverware-fork-knife',
  'kamar mandi': 'shower',
  garasi: 'garage',
  taman: 'flower',
};

const getRoomIcon = (name: string) =>
  ROOM_ICONS[name.toLowerCase()] ?? 'door-open';

const ROOM_COLORS = [
  '#3b82f6',
  '#8b5cf6',
  '#f59e0b',
  '#10b981',
  '#ef4444',
  '#06b6d4',
];

type Props = {
  room: Room;
  index: number;
  colors: AppColors;
  onEdit: () => void;
  onDelete: () => void;
  onPress?: () => void;
};

export const RoomCard = ({
  room,
  index,
  colors,
  onEdit,
  onDelete,
  onPress,
}: Props) => {
  const color = ROOM_COLORS[index % ROOM_COLORS.length];

  const {data: devices = []} = useQuery({
    queryKey: ['room-devices', room.id],
    queryFn: () => devicesApi.getByRoom(room.id),
    retry: false,
    staleTime: 1000 * 60 * 2,
  });

  const onlineCount = devices.filter(d => d.status).length;

  return (
    <TouchableOpacity
      style={[
        styles.card,
        {backgroundColor: colors.card, borderColor: colors.cardBorder},
      ]}
      onPress={onPress}
      activeOpacity={onPress ? 0.7 : 1}
      disabled={!onPress}>
      <View style={[styles.iconWrap, {backgroundColor: `${color}15`}]}>
        <Icon name={getRoomIcon(room.name)} size={24} color={color} />
      </View>
      <View style={styles.info}>
        <Text style={[styles.name, {color: colors.text}]} numberOfLines={1}>
          {room.name}
        </Text>
        {devices.length > 0 && (
          <Text style={[styles.deviceCount, {color: colors.textMuted}]}>
            {devices.length} perangkat
            {onlineCount > 0 && (
              <Text style={{color: '#10b981'}}> · {onlineCount} online</Text>
            )}
          </Text>
        )}
      </View>
      <View style={styles.actions}>
        <TouchableOpacity
          onPress={onEdit}
          style={styles.actionBtn}
          hitSlop={{top: 8, bottom: 8, left: 8, right: 8}}>
          <Icon name="pencil" size={16} color={colors.primary} />
        </TouchableOpacity>
        <TouchableOpacity
          onPress={onDelete}
          style={styles.actionBtn}
          hitSlop={{top: 8, bottom: 8, left: 8, right: 8}}>
          <Icon name="delete-outline" size={16} color={colors.error} />
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    marginBottom: 8,
    borderRadius: 14,
    borderWidth: 1,
    gap: 12,
  },
  iconWrap: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  info: {flex: 1},
  name: {fontSize: 15, fontWeight: '600'},
  deviceCount: {fontSize: 12, marginTop: 2},
  actions: {flexDirection: 'row', gap: 4},
  actionBtn: {padding: 6},
});
