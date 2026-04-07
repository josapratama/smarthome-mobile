import React from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import type {AppColors} from '@/theme';
import type {Device} from '@/services/devices';
import {
  DEVICE_TYPE_CONFIG,
  formatLastSeen,
} from '@/screens/Devices/devices.utils';
import {styles} from '../roomDetail.styles';

type Props = {
  devices: Device[];
  isLoading: boolean;
  isRefetching: boolean;
  refetch: () => void;
  colors: AppColors;
  onDevicePress: (deviceId: number) => void;
};

export const DevicesTab = ({
  devices,
  isLoading,
  isRefetching,
  refetch,
  colors,
  onDevicePress,
}: Props) => {
  if (isLoading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <FlatList
      data={devices}
      keyExtractor={item => String(item.id)}
      contentContainerStyle={styles.list}
      refreshControl={
        <RefreshControl
          refreshing={isRefetching}
          onRefresh={refetch}
          tintColor={colors.primary}
        />
      }
      renderItem={({item}) => {
        const cfg =
          DEVICE_TYPE_CONFIG[item.deviceType] ?? DEVICE_TYPE_CONFIG.OTHER;
        return (
          <TouchableOpacity
            style={[
              styles.deviceCard,
              {backgroundColor: colors.card, borderColor: colors.cardBorder},
            ]}
            onPress={() => onDevicePress(item.id)}
            activeOpacity={0.7}>
            <View
              style={[styles.deviceIcon, {backgroundColor: `${cfg.color}15`}]}>
              <Icon name={cfg.icon} size={22} color={cfg.color} />
            </View>
            <View style={styles.deviceInfo}>
              <Text
                style={[styles.deviceName, {color: colors.text}]}
                numberOfLines={1}>
                {item.deviceName}
              </Text>
              <Text style={[styles.deviceMeta, {color: colors.textMuted}]}>
                {cfg.label} · {formatLastSeen(item.lastSeenAt)}
              </Text>
            </View>
            <View
              style={[
                styles.statusDot,
                {
                  backgroundColor: item.status ? '#10b981' : colors.textMuted,
                },
              ]}
            />
          </TouchableOpacity>
        );
      }}
      ListEmptyComponent={
        <View style={styles.empty}>
          <Icon name="devices" size={56} color={colors.textMuted} />
          <Text style={[styles.emptyText, {color: colors.textSecondary}]}>
            Belum ada perangkat
          </Text>
          <Text style={[styles.emptyHint, {color: colors.textMuted}]}>
            Pindahkan perangkat ke ruangan ini dari menu detail perangkat
          </Text>
        </View>
      }
    />
  );
};
