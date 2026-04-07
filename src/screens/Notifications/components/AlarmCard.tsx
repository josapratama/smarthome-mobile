import React from 'react';
import {View, Text, TouchableOpacity, StyleSheet} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import {Alarm} from '@/services/alarms';
import {
  getSeverityColor,
  getSeverityIcon,
  getStatusBadge,
  formatRelativeTime,
} from '../notifications.utils';
import {AppColors} from '@/theme';

type Props = {
  alarm: Alarm;
  colors: AppColors;
  onPress: () => void;
};

export const AlarmCard = ({alarm, colors, onPress}: Props) => {
  const color = getSeverityColor(alarm.severity);
  const icon = getSeverityIcon(alarm.severity);
  const badge = getStatusBadge(alarm.status);
  const isUnread = alarm.status === 'OPEN';

  return (
    <TouchableOpacity
      activeOpacity={0.75}
      onPress={onPress}
      style={[
        styles.card,
        {
          backgroundColor: isUnread ? `${color}08` : colors.card,
          borderColor: isUnread ? `${color}40` : colors.cardBorder,
          borderLeftColor: color,
        },
      ]}>
      <View style={[styles.iconWrap, {backgroundColor: `${color}15`}]}>
        <Icon name={icon} size={22} color={color} />
      </View>

      <View style={styles.body}>
        <View style={styles.row}>
          <Text style={[styles.title, {color: colors.text}]} numberOfLines={1}>
            {alarm.type.replace(/_/g, ' ')}
          </Text>
          <View style={[styles.badge, {backgroundColor: `${badge.color}20`}]}>
            <Text style={[styles.badgeText, {color: badge.color}]}>
              {badge.label}
            </Text>
          </View>
        </View>
        <Text
          style={[styles.message, {color: colors.textSecondary}]}
          numberOfLines={2}>
          {alarm.message}
        </Text>
        <View style={styles.footer}>
          <Icon name="clock-outline" size={12} color={colors.textMuted} />
          <Text style={[styles.time, {color: colors.textMuted}]}>
            {formatRelativeTime(alarm.triggeredAt)}
          </Text>
          <Text style={[styles.source, {color: colors.textMuted}]}>
            · {alarm.source}
          </Text>
        </View>
      </View>

      <Icon name="chevron-right" size={18} color={colors.textMuted} />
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
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: {flex: 1, gap: 4},
  row: {flexDirection: 'row', alignItems: 'center', gap: 8},
  title: {
    flex: 1,
    fontSize: 14,
    fontWeight: '700',
    textTransform: 'capitalize',
  },
  badge: {paddingHorizontal: 8, paddingVertical: 2, borderRadius: 8},
  badgeText: {fontSize: 11, fontWeight: '700'},
  message: {fontSize: 13, lineHeight: 18},
  footer: {flexDirection: 'row', alignItems: 'center', gap: 4},
  time: {fontSize: 11},
  source: {fontSize: 11},
});
