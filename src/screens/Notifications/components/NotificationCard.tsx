import React from 'react';
import {View, Text, TouchableOpacity, StyleSheet} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import {MyNotification} from '@/services/notifications';
import {formatRelativeTime} from '../notifications.utils';
import {AppColors} from '@/theme';

const TYPE_CONFIG: Record<string, {icon: string; color: string}> = {
  ALARM_FIRE: {icon: 'fire', color: '#ef4444'},
  ALARM_GAS_LEAK: {icon: 'gas-cylinder', color: '#f59e0b'},
  ALARM_TRASH_FULL: {icon: 'delete-alert', color: '#8b5cf6'},
  ALARM_ANOMALY: {icon: 'chart-line-variant', color: '#06b6d4'},
  DEVICE_OFFLINE: {icon: 'wifi-off', color: '#ef4444'},
  DEVICE_ONLINE: {icon: 'wifi', color: '#10b981'},
  INVITE_MEMBER: {icon: 'account-plus', color: '#3b82f6'},
  FORGOT_PASSWORD: {icon: 'lock-reset', color: '#f59e0b'},
  CUSTOM: {icon: 'bell', color: '#64748b'},
};

type Props = {
  notification: MyNotification;
  colors: AppColors;
  onPress: () => void;
};

export const NotificationCard = ({notification, colors, onPress}: Props) => {
  const cfg = TYPE_CONFIG[notification.type] ?? TYPE_CONFIG.CUSTOM;
  const isUnread = !notification.isRead;

  return (
    <TouchableOpacity
      activeOpacity={0.75}
      onPress={onPress}
      style={[
        styles.card,
        {
          backgroundColor: isUnread ? `${cfg.color}08` : colors.card,
          borderColor: isUnread ? `${cfg.color}30` : colors.cardBorder,
          borderLeftColor: cfg.color,
        },
      ]}>
      <View style={[styles.iconWrap, {backgroundColor: `${cfg.color}15`}]}>
        <Icon name={cfg.icon} size={20} color={cfg.color} />
      </View>

      <View style={styles.body}>
        <View style={styles.row}>
          <Text style={[styles.title, {color: colors.text}]} numberOfLines={1}>
            {notification.title ?? notification.type.replace(/_/g, ' ')}
          </Text>
          {isUnread && (
            <View style={[styles.unreadDot, {backgroundColor: cfg.color}]} />
          )}
        </View>
        {notification.body && (
          <Text
            style={[styles.body2, {color: colors.textSecondary}]}
            numberOfLines={2}>
            {notification.body}
          </Text>
        )}
        <View style={styles.footer}>
          <Icon name="clock-outline" size={11} color={colors.textMuted} />
          <Text style={[styles.time, {color: colors.textMuted}]}>
            {formatRelativeTime(notification.createdAt)}
          </Text>
          <Text style={[styles.channel, {color: colors.textMuted}]}>
            · {notification.channel}
          </Text>
        </View>
      </View>

      <Icon name="chevron-right" size={16} color={colors.textMuted} />
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    marginBottom: 10,
    borderRadius: 14,
    borderWidth: 1,
    borderLeftWidth: 4,
    gap: 12,
  },
  iconWrap: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: {flex: 1, gap: 3},
  row: {flexDirection: 'row', alignItems: 'center', gap: 6},
  title: {
    flex: 1,
    fontSize: 14,
    fontWeight: '700',
    textTransform: 'capitalize',
  },
  unreadDot: {width: 7, height: 7, borderRadius: 4},
  body2: {fontSize: 13, lineHeight: 18},
  footer: {flexDirection: 'row', alignItems: 'center', gap: 4},
  time: {fontSize: 11},
  channel: {fontSize: 11},
});
