import React from 'react';
import {View, Text, StyleSheet} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import {AppColors} from '@/theme';
import {Alarm} from '@/services/alarms';
import {
  getSeverityColor,
  getSeverityIcon,
  getStatusBadge,
  formatRelativeTime,
} from '../notifications.utils';

type Props = {
  alarm: Alarm;
  colors: AppColors;
};

export const AlarmHero = ({alarm, colors}: Props) => {
  const color = getSeverityColor(alarm.severity);
  const icon = getSeverityIcon(alarm.severity);
  const badge = getStatusBadge(alarm.status);

  return (
    <View
      style={[
        styles.container,
        {backgroundColor: `${color}12`, borderBottomColor: `${color}30`},
      ]}>
      <View style={[styles.iconWrap, {backgroundColor: `${color}20`}]}>
        <Icon name={icon} size={36} color={color} />
      </View>
      <Text style={[styles.title, {color: colors.text}]}>
        {alarm.type.replace(/_/g, ' ')}
      </Text>
      <View style={[styles.badge, {backgroundColor: `${badge.color}20`}]}>
        <View style={[styles.badgeDot, {backgroundColor: badge.color}]} />
        <Text style={[styles.badgeText, {color: badge.color}]}>
          {badge.label}
        </Text>
      </View>
      <View style={styles.timeRow}>
        <Icon name="clock-outline" size={13} color={colors.textMuted} />
        <Text style={[styles.timeText, {color: colors.textMuted}]}>
          {formatRelativeTime(alarm.triggeredAt)}
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    paddingVertical: 32,
    paddingHorizontal: 24,
    borderBottomWidth: 1,
    gap: 10,
  },
  iconWrap: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    textAlign: 'center',
    textTransform: 'capitalize',
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  badgeDot: {width: 6, height: 6, borderRadius: 3},
  badgeText: {fontSize: 12, fontWeight: '700'},
  timeRow: {flexDirection: 'row', alignItems: 'center', gap: 4},
  timeText: {fontSize: 12},
});
