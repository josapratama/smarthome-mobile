import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { AppColors } from '@/theme';
import { EnergyStats } from '@/services/energy';
import { EnergyFilter, ENERGY_PERIODS } from '../energy.types';
import { BarChart } from './BarChart';

type StatItem = { icon: string; label: string; value: string; color: string };

type Props = {
  stats: EnergyStats | undefined;
  chartData: { label: string; value: number }[];
  costPerKwh: number;
  filter: EnergyFilter;
  colors: AppColors;
};

export const OverviewTab = ({
  stats,
  chartData,
  costPerKwh,
  filter,
  colors,
}: Props) => {
  const statItems: StatItem[] = [
    {
      icon: 'calendar-today',
      label: 'Hari Ini',
      value: `${stats?.totalUsageToday?.toFixed(2) ?? '—'} kWh`,
      color: colors.primary,
    },
    {
      icon: 'devices',
      label: 'Perangkat',
      value: String(stats?.totalDevices ?? '—'),
      color: colors.success,
    },
    {
      icon: 'robot',
      label: 'Prediksi AI',
      value: String(stats?.activePredictions ?? '—'),
      color: '#8b5cf6',
    },
    {
      icon: 'currency-usd',
      label: 'Tarif/kWh',
      value: `Rp${costPerKwh.toLocaleString('id-ID')}`,
      color: colors.warning,
    },
  ];

  const getChartTitle = () => {
    const periodLabel =
      ENERGY_PERIODS.find(p => p.key === filter.period)?.label || 'Periode';
    const deviceLabel =
      filter.deviceIds.length === 0
        ? 'Semua Perangkat'
        : filter.deviceIds.length === 1
        ? '1 Perangkat'
        : `${filter.deviceIds.length} Perangkat`;
    return `Konsumsi Energi - ${periodLabel} (${deviceLabel})`;
  };

  const totalUsage = chartData.reduce((sum, item) => sum + item.value, 0);
  const estimatedCost = totalUsage * costPerKwh;

  return (
    <>
      {/* Hero card */}
      <View
        style={[
          styles.heroCard,
          {
            backgroundColor: `${colors.warning}15`,
            borderColor: `${colors.warning}30`,
          },
        ]}
      >
        <View
          style={[styles.heroIcon, { backgroundColor: `${colors.warning}20` }]}
        >
          <Icon name="lightning-bolt" size={32} color={colors.warning} />
        </View>
        <Text style={[styles.heroValue, { color: colors.text }]}>
          {totalUsage.toFixed(2)} kWh
        </Text>
        <Text style={[styles.heroLabel, { color: colors.textSecondary }]}>
          {getChartTitle()}
        </Text>
        <Text style={[styles.heroCost, { color: colors.warning }]}>
          ≈ Rp{Math.round(estimatedCost).toLocaleString('id-ID')}
        </Text>
      </View>

      {/* Stats grid */}
      <View style={styles.statsGrid}>
        {statItems.map(item => (
          <View
            key={item.label}
            style={[
              styles.statCard,
              { backgroundColor: colors.card, borderColor: colors.cardBorder },
            ]}
          >
            <Icon name={item.icon} size={20} color={item.color} />
            <Text style={[styles.statValue, { color: colors.text }]}>
              {item.value}
            </Text>
            <Text style={[styles.statLabel, { color: colors.textMuted }]}>
              {item.label}
            </Text>
          </View>
        ))}
      </View>

      {/* Bar chart */}
      {chartData.length > 0 && (
        <View
          style={[
            styles.chartCard,
            { backgroundColor: colors.card, borderColor: colors.cardBorder },
          ]}
        >
          <Text style={[styles.chartTitle, { color: colors.text }]}>
            Grafik Konsumsi Energi
          </Text>
          <BarChart
            data={chartData}
            color={colors.primary}
            unit="kWh"
            colors={colors}
          />
        </View>
      )}
    </>
  );
};

const styles = StyleSheet.create({
  heroCard: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 24,
    alignItems: 'center',
    gap: 6,
  },
  heroIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroValue: { fontSize: 36, fontWeight: '700' },
  heroLabel: { fontSize: 14 },
  heroCost: { fontSize: 16, fontWeight: '700' },
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  statCard: {
    width: '47%',
    padding: 16,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: 'center',
    gap: 6,
  },
  statValue: { fontSize: 16, fontWeight: '700' },
  statLabel: { fontSize: 11, textAlign: 'center' },
  chartCard: { borderRadius: 16, borderWidth: 1, padding: 16 },
  chartTitle: { fontSize: 14, fontWeight: '700', marginBottom: 12 },
});
