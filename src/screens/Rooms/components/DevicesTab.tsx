import React from 'react';
import {
  View,
  Text,
  FlatList,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import type { AppColors } from '@/theme';
import type { Device } from '@/services/devices';
import { styles } from '../roomDetail.styles';
import { ExpandableDeviceCard } from './ExpandableDeviceCard';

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
      contentContainerStyle={[styles.list, { paddingTop: 12 }]}
      refreshControl={
        <RefreshControl
          refreshing={isRefetching}
          onRefresh={refetch}
          tintColor={colors.primary}
        />
      }
      renderItem={({ item }) => (
        <ExpandableDeviceCard
          device={item}
          colors={colors}
          onDevicePress={onDevicePress}
        />
      )}
      ListEmptyComponent={
        <View style={styles.empty}>
          <Icon name="devices" size={56} color={colors.textMuted} />
          <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
            Belum ada perangkat
          </Text>
          <Text style={[styles.emptyHint, { color: colors.textMuted }]}>
            Pindahkan perangkat ke ruangan ini dari menu detail perangkat
          </Text>
        </View>
      }
    />
  );
};
