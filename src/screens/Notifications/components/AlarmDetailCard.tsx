import React from 'react';
import {View, Text, StyleSheet} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import {AppColors} from '@/theme';
import {Alarm} from '@/services/alarms';
import {getSeverityColor, formatFullTime} from '../notifications.utils';

type Props = {
  alarm: Alarm;
  colors: AppColors;
};

export const AlarmDetailCard = ({alarm, colors}: Props) => {
  const color = getSeverityColor(alarm.severity);

  const metaItems = [
    {label: 'Tingkat', value: alarm.severity, color},
    {label: 'Sumber', value: alarm.source, color: colors.primary},
    {
      label: 'Device ID',
      value: `#${alarm.deviceId}`,
      color: colors.textSecondary,
    },
    {label: 'Home ID', value: `#${alarm.homeId}`, color: colors.textSecondary},
  ];

  return (
    <View
      style={[
        styles.card,
        {backgroundColor: colors.card, borderColor: colors.cardBorder},
      ]}>
      {/* Message */}
      <View style={styles.section}>
        <Text style={[styles.sectionLabel, {color: colors.textMuted}]}>
          PESAN
        </Text>
        <Text style={[styles.sectionValue, {color: colors.text}]}>
          {alarm.message}
        </Text>
      </View>

      <View style={[styles.divider, {backgroundColor: colors.cardBorder}]} />

      {/* Meta grid */}
      <View style={styles.metaGrid}>
        {metaItems.map(item => (
          <View key={item.label} style={styles.metaItem}>
            <Text style={[styles.metaLabel, {color: colors.textMuted}]}>
              {item.label}
            </Text>
            <Text style={[styles.metaValue, {color: item.color}]}>
              {item.value}
            </Text>
          </View>
        ))}
      </View>

      <View style={[styles.divider, {backgroundColor: colors.cardBorder}]} />

      {/* Timestamps */}
      <View style={styles.section}>
        <Text style={[styles.sectionLabel, {color: colors.textMuted}]}>
          WAKTU
        </Text>
        <View style={styles.timeRow}>
          <Icon name="bell-ring-outline" size={14} color={colors.textMuted} />
          <Text style={[styles.timeText, {color: colors.textSecondary}]}>
            Dipicu: {formatFullTime(alarm.triggeredAt)}
          </Text>
        </View>
        {alarm.acknowledgedAt && (
          <View style={styles.timeRow}>
            <Icon name="check" size={14} color="#f59e0b" />
            <Text style={[styles.timeText, {color: colors.textSecondary}]}>
              Diakui: {formatFullTime(alarm.acknowledgedAt)}
            </Text>
          </View>
        )}
        {alarm.resolvedAt && (
          <View style={styles.timeRow}>
            <Icon name="check-all" size={14} color="#10b981" />
            <Text style={[styles.timeText, {color: colors.textSecondary}]}>
              Selesai: {formatFullTime(alarm.resolvedAt)}
            </Text>
          </View>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {margin: 16, borderRadius: 16, borderWidth: 1, padding: 20, gap: 16},
  section: {gap: 8},
  sectionLabel: {fontSize: 11, fontWeight: '700', letterSpacing: 0.8},
  sectionValue: {fontSize: 15, lineHeight: 22},
  divider: {height: 1},
  metaGrid: {flexDirection: 'row', flexWrap: 'wrap', gap: 16},
  metaItem: {width: '45%', gap: 4},
  metaLabel: {fontSize: 11, fontWeight: '600'},
  metaValue: {fontSize: 14, fontWeight: '700'},
  timeRow: {flexDirection: 'row', alignItems: 'center', gap: 8},
  timeText: {fontSize: 13},
});
