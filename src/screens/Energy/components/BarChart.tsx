import React from 'react';
import { AppColors } from '@/theme';
import { View, Text, StyleSheet, ScrollView } from 'react-native';

type BarData = { label: string; value: number };

type Props = {
  data: BarData[];
  color: string;
  unit: string;
  colors: AppColors;
};

export const BarChart = ({ data, color, unit, colors }: Props) => {
  if (!data.length) return null;

  const nonZero = data.filter(d => d.value > 0);
  const max = Math.max(...data.map(d => d.value), 0.01);

  // Determine bar width and label skip based on data count
  const count = data.length;
  const barWidth = count <= 12 ? 28 : count <= 24 ? 18 : 14;
  // Show label every N bars to avoid overlap
  const labelEvery = count <= 12 ? 1 : count <= 24 ? 2 : 5;

  return (
    <View style={styles.container}>
      {nonZero.length === 0 ? (
        <View style={styles.empty}>
          <Text style={[styles.emptyText, { color: colors.textMuted }]}>
            Tidak ada data untuk periode ini
          </Text>
        </View>
      ) : (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          <View style={styles.bars}>
            {data.map((item, i) => {
              const heightPct = Math.max(
                (item.value / max) * 100,
                item.value > 0 ? 3 : 0,
              );
              const showLabel = i % labelEvery === 0;
              const barBg = item.value > 0 ? color : 'transparent';
              const barH = `${heightPct}%` as any;
              return (
                <View key={i} style={[styles.barWrap, { width: barWidth }]}>
                  {item.value > 0 && (
                    <Text
                      style={[styles.barValue, { color: colors.textSecondary }]}
                    >
                      {item.value < 1
                        ? item.value.toFixed(3)
                        : item.value.toFixed(1)}
                    </Text>
                  )}
                  <View style={styles.barTrack}>
                    <View
                      style={[
                        styles.bar,
                        { height: barH, backgroundColor: barBg },
                      ]}
                    />
                  </View>
                  {showLabel ? (
                    <Text
                      style={[styles.barLabel, { color: colors.textMuted }]}
                    >
                      {item.label}
                    </Text>
                  ) : (
                    <Text style={styles.barLabel}>{''}</Text>
                  )}
                </View>
              );
            })}
          </View>
        </ScrollView>
      )}
      <Text style={[styles.unit, { color: colors.textMuted }]}>{unit}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { paddingTop: 8 },
  scrollContent: { paddingBottom: 4 },
  bars: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    height: 160,
    gap: 3,
  },
  barWrap: {
    alignItems: 'center',
    height: '100%',
    justifyContent: 'flex-end',
    gap: 4,
  },
  barValue: { fontSize: 8, fontWeight: '600' },
  barTrack: { width: '100%', height: 120, justifyContent: 'flex-end' },
  bar: { width: '100%', borderRadius: 3, minHeight: 4 },
  barLabel: { fontSize: 8, textAlign: 'center' },
  unit: { fontSize: 11, textAlign: 'right', marginTop: 6 },
  empty: { height: 120, alignItems: 'center', justifyContent: 'center' },
  emptyText: { fontSize: 13 },
});
