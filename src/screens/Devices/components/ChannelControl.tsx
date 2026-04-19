import React from 'react';
import { AppColors } from '@/theme';
import { View, Text, Switch, TouchableOpacity, StyleSheet } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { Channel } from '@/services/devices';
import { CHANNEL_TYPE_CONFIG } from '../devices.utils';

type Props = {
  channel: Channel;
  colors: AppColors;
  onToggle: (channel: Channel, state: boolean) => void;
  isLoading?: boolean;
  isFavorite?: boolean;
  onToggleFavorite?: (channelId: number) => void;
};

export const ChannelControl = ({
  channel,
  colors,
  onToggle,
  isLoading,
  isFavorite = false,
  onToggleFavorite,
}: Props) => {
  const cfg = CHANNEL_TYPE_CONFIG[channel.type] ?? {
    icon: 'toggle-switch',
    label: channel.type,
  };
  const isControllable = ['RELAY', 'DIMMER', 'RGB_LED'].includes(channel.type);
  const isSensor = ['SENSOR', 'ANALOG_IN', 'DIGITAL_IN'].includes(channel.type);

  return (
    <View style={[styles.row, { borderBottomColor: colors.cardBorder }]}>
      {/* Favorite star */}
      {onToggleFavorite && (
        <TouchableOpacity
          onPress={() => onToggleFavorite(channel.id)}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          style={styles.starBtn}
        >
          <Icon
            name={isFavorite ? 'star' : 'star-outline'}
            size={18}
            color={isFavorite ? '#f59e0b' : colors.textMuted}
          />
        </TouchableOpacity>
      )}

      <View
        style={[styles.iconWrap, { backgroundColor: `${colors.primary}15` }]}
      >
        <Icon
          name={channel.icon ?? cfg.icon}
          size={18}
          color={colors.primary}
        />
      </View>

      <View style={styles.info}>
        <Text style={[styles.name, { color: colors.text }]}>
          {channel.name}
        </Text>
        <Text style={[styles.type, { color: colors.textMuted }]}>
          {cfg.label}
          {channel.unit ? ` · ${channel.unit}` : ''}
        </Text>
      </View>

      <View style={styles.control}>
        {isSensor && (
          <Text style={[styles.sensorValue, { color: colors.text }]}>
            {channel.value !== null
              ? `${channel.value}${channel.unit ?? ''}`
              : '—'}
          </Text>
        )}
        {isControllable && (
          <Switch
            value={channel.state}
            onValueChange={val => onToggle(channel, val)}
            disabled={isLoading || !channel.isEnabled}
            trackColor={{
              false: colors.cardBorder,
              true: `${colors.primary}80`,
            }}
            thumbColor={channel.state ? colors.primary : colors.textMuted}
          />
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    borderBottomWidth: 1,
    gap: 10,
  },
  starBtn: {
    padding: 2,
  },
  iconWrap: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  info: { flex: 1 },
  name: { fontSize: 14, fontWeight: '600' },
  type: { fontSize: 12, marginTop: 2 },
  control: { alignItems: 'flex-end' },
  sensorValue: { fontSize: 15, fontWeight: '700' },
});
