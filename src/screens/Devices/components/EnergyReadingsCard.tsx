import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { AppColors } from '@/theme';
import { SensorReading } from '@/services/devices';

type Props = {
  readings: SensorReading[];
  colors: AppColors;
};

type MetricConfig = {
  icon: string;
  label: string;
  color: string;
  format: (v: number) => string;
};

const METRIC_CONFIG: Record<string, MetricConfig> = {
  voltage: {
    icon: 'sine-wave',
    label: 'Tegangan',
    color: '#3b82f6',
    format: v => `${v.toFixed(1)} V`,
  },
  current_a: {
    icon: 'current-ac',
    label: 'Arus',
    color: '#8b5cf6',
    format: v => `${v.toFixed(3)} A`,
  },
  power: {
    icon: 'lightning-bolt',
    label: 'Daya',
    color: '#f97316',
    format: v => `${v.toFixed(1)} W`,
  },
  energy: {
    icon: 'meter-electric',
    label: 'Energi',
    color: '#10b981',
    format: v => `${v.toFixed(3)} kWh`,
  },
  frequency: {
    icon: 'waveform',
    label: 'Frekuensi',
    color: '#06b6d4',
    format: v => `${v.toFixed(1)} Hz`,
  },
  power_factor: {
    icon: 'angle-acute',
    label: 'Faktor Daya',
    color: '#f59e0b',
    format: v => v.toFixed(2),
  },
};

const METRIC_ORDER = [
  'voltage',
  'current_a',
  'power',
  'energy',
  'frequency',
  'power_factor',
];

export const EnergyReadingsCard = ({ readings, colors }: Props) => {
  if (!readings.length) {
    return (
      <View
        style={[
          styles.empty,
          { backgroundColor: colors.card, borderColor: colors.cardBorder },
        ]}
      >
        <Icon
          name="meter-electric-outline"
          size={32}
          color={colors.textMuted}
        />
        <Text style={[styles.emptyText, { color: colors.textMuted }]}>
          Belum ada data sensor
        </Text>
      </View>
    );
  }

  // Latest reading per metric
  const latestByMetric = new Map<string, SensorReading>();
  for (const r of readings) {
    if (!latestByMetric.has(r.metric)) {
      latestByMetric.set(r.metric, r);
    }
  }

  const items = METRIC_ORDER.filter(m => latestByMetric.has(m)).map(m => ({
    metric: m,
    reading: latestByMetric.get(m)!,
  }));

  return (
    <View
      style={[
        styles.card,
        { backgroundColor: colors.card, borderColor: colors.cardBorder },
      ]}
    >
      <Text style={[styles.sectionLabel, { color: colors.textMuted }]}>
        PEMBACAAN SENSOR
      </Text>
      {items.map(({ metric, reading }, i) => {
        const cfg = METRIC_CONFIG[metric] ?? {
          icon: 'gauge',
          label: metric,
          color: colors.primary,
          format: (v: number) => `${v} ${reading.unit ?? ''}`,
        };
        const isLast = i === items.length - 1;
        return (
          <View
            key={metric}
            style={[
              styles.row,
              !isLast && {
                borderBottomWidth: 1,
                borderBottomColor: colors.cardBorder,
              },
            ]}
          >
            <View
              style={[styles.iconWrap, { backgroundColor: `${cfg.color}15` }]}
            >
              <Icon name={cfg.icon} size={18} color={cfg.color} />
            </View>
            <Text style={[styles.label, { color: colors.textSecondary }]}>
              {cfg.label}
            </Text>
            <Text style={[styles.value, { color: colors.text }]}>
              {reading.valueNum !== null ? cfg.format(reading.valueNum) : '—'}
            </Text>
          </View>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    margin: 16,
    marginBottom: 0,
    borderRadius: 16,
    borderWidth: 1,
    padding: 16,
  },
  sectionLabel: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.8,
    marginBottom: 8,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    gap: 12,
  },
  iconWrap: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: { flex: 1, fontSize: 13 },
  value: { fontSize: 15, fontWeight: '700' },
  empty: {
    margin: 16,
    marginBottom: 0,
    borderRadius: 16,
    borderWidth: 1,
    padding: 24,
    alignItems: 'center',
    gap: 8,
  },
  emptyText: { fontSize: 13 },
});
