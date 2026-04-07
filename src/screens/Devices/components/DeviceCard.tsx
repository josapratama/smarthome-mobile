import React from 'react';
import {AppColors} from '@/theme';
import {View, Text, TouchableOpacity, StyleSheet} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import {Device} from '@/services/devices';
import {DEVICE_TYPE_CONFIG, formatLastSeen} from '../devices.utils';

type Props = {
  device: Device;
  colors: AppColors;
  onPress: () => void;
};

export const DeviceCard = ({device, colors, onPress}: Props) => {
  const cfg = DEVICE_TYPE_CONFIG[device.deviceType] ?? DEVICE_TYPE_CONFIG.OTHER;

  return (
    <TouchableOpacity
      activeOpacity={0.75}
      onPress={onPress}
      style={[
        styles.card,
        {backgroundColor: colors.card, borderColor: colors.cardBorder},
      ]}>
      <View style={[styles.iconWrap, {backgroundColor: `${cfg.color}15`}]}>
        <Icon name={cfg.icon} size={26} color={cfg.color} />
      </View>

      <View style={styles.info}>
        <Text style={[styles.name, {color: colors.text}]} numberOfLines={1}>
          {device.deviceName}
        </Text>
        <Text style={[styles.type, {color: colors.textSecondary}]}>
          {cfg.label}
        </Text>
        <Text style={[styles.lastSeen, {color: colors.textMuted}]}>
          {formatLastSeen(device.lastSeenAt)}
        </Text>
      </View>

      <View style={styles.right}>
        <View
          style={[
            styles.statusBadge,
            {
              backgroundColor: device.status
                ? '#10b98120'
                : `${colors.cardBorder}`,
            },
          ]}>
          <View
            style={[
              styles.statusDot,
              {backgroundColor: device.status ? '#10b981' : colors.textMuted},
            ]}
          />
          <Text
            style={[
              styles.statusText,
              {color: device.status ? '#10b981' : colors.textMuted},
            ]}>
            {device.status ? 'Online' : 'Offline'}
          </Text>
        </View>
        <Icon
          name="chevron-right"
          size={16}
          color={colors.textMuted}
          style={{marginTop: 8}}
        />
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    marginBottom: 10,
    borderRadius: 16,
    borderWidth: 1,
    gap: 14,
  },
  iconWrap: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
  },
  info: {flex: 1, gap: 2},
  name: {fontSize: 15, fontWeight: '700'},
  type: {fontSize: 12},
  lastSeen: {fontSize: 11},
  right: {alignItems: 'flex-end'},
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 10,
  },
  statusDot: {width: 6, height: 6, borderRadius: 3},
  statusText: {fontSize: 11, fontWeight: '600'},
});
