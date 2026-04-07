import React from 'react';
import {View, Text, StyleSheet} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import {AppColors} from '@/theme';
import {DeviceEnergy} from '@/services/energy';
import {DeviceEnergyCard} from './DeviceEnergyCard';

type Props = {
  devices: DeviceEnergy[];
  costPerKwh: number;
  colors: AppColors;
};

export const DevicesTab = ({devices, costPerKwh, colors}: Props) => {
  if (devices.length === 0) {
    return (
      <View style={styles.empty}>
        <Icon
          name="lightning-bolt-outline"
          size={64}
          color={colors.textMuted}
        />
        <Text style={[styles.emptyText, {color: colors.textSecondary}]}>
          Belum ada data energi
        </Text>
      </View>
    );
  }

  return (
    <>
      {devices.map(d => (
        <DeviceEnergyCard
          key={d.deviceId}
          device={d}
          colors={colors}
          costPerKwh={costPerKwh}
        />
      ))}
    </>
  );
};

const styles = StyleSheet.create({
  empty: {alignItems: 'center', paddingVertical: 64, gap: 12},
  emptyText: {fontSize: 15},
});
