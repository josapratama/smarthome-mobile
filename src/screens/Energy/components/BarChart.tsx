import React, { useState } from 'react';
import { AppColors } from '@/theme';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';

type BarData = { label: string; value: number };

type Props = {
  data: BarData[];
  color: string;
  unit: string;
  colors: AppColors;
  // labelEvery: override label interval (default: auto)
  labelEvery?: number;
};

function formatValue(v: number): string {
  if (v === 0) return '0';
  if (v < 0.01) return v.toFixed(4);
  if (v < 1) return v.toFixed(2);
  return v.toFixed(1);
}

export const BarChart = ({ data, color, unit, colors, labelEvery }: Props) => {
  const [tooltip, setTooltip] = useState<{ index: number } | null>(null);

  if (!data.length) return null;

  const nonZero = data.filter(d => d.value > 0);
  const max = Math.max(...data.map(d => d.value), 0.01);

  const count = data.length;
  // Bar width: wider for fewer bars
  const barWidth = count <= 7 ? 36 : count <= 12 ? 28 : count <= 24 ? 20 : 16;
  // Label interval: auto based on count, or override
  const autoLabelEvery = count <= 7 ? 1 : count <= 12 ? 2 : count <= 24 ? 3 : 5;
  const effectiveLabelEvery = labelEvery ?? autoLabelEvery;

  return (
    <View style={styles.container}>
      {nonZero.length === 0 ? (
        <View style={styles.empty}>
          <Text style={[styles.emptyText, { color: colors.textMuted }]}>
            Tidak ada data untuk periode ini
          </Text>
        </View>
      ) : (
        <>
          {/* Tooltip */}
          {tooltip !== null && data[tooltip.index] && (
            <View
              style={[
                styles.tooltip,
                {
                  backgroundColor: colors.card,
                  borderColor: colors.cardBorder,
                },
              ]}
            >
              <Text
                style={[styles.tooltipLabel, { color: colors.textSecondary }]}
              >
                {data[tooltip.index].label}
              </Text>
              <Text style={[styles.tooltipValue, { color: colors.text }]}>
                {formatValue(data[tooltip.index].value)} {unit}
              </Text>
            </View>
          )}

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.scrollContent}
          >
            <View style={styles.bars}>
              {data.map((item, i) => {
                const heightPct =
                  item.value > 0 ? Math.max((item.value / max) * 100, 4) : 0;
                const showLabel = i % effectiveLabelEvery === 0;
                const isSelected = tooltip?.index === i;
                const barBg =
                  item.value > 0
                    ? isSelected
                      ? colors.primary
                      : color
                    : `${colors.cardBorder}40`;
                const barH = item.value > 0 ? (`${heightPct}%` as any) : 3;

                return (
                  <TouchableOpacity
                    key={i}
                    activeOpacity={0.7}
                    onPress={() => setTooltip(isSelected ? null : { index: i })}
                    style={[styles.barWrap, { width: barWidth }]}
                  >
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
                  </TouchableOpacity>
                );
              })}
            </View>
          </ScrollView>
        </>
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
    height: 140,
    gap: 3,
  },
  barWrap: {
    alignItems: 'center',
    height: '100%',
    justifyContent: 'flex-end',
    gap: 4,
  },
  barTrack: { width: '100%', height: 110, justifyContent: 'flex-end' },
  bar: { width: '100%', borderRadius: 4, minHeight: 3 },
  barLabel: { fontSize: 9, textAlign: 'center' },
  unit: { fontSize: 11, textAlign: 'right', marginTop: 6 },
  empty: { height: 110, alignItems: 'center', justifyContent: 'center' },
  emptyText: { fontSize: 13 },
  tooltip: {
    alignSelf: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
    marginBottom: 8,
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
  },
  tooltipLabel: { fontSize: 12 },
  tooltipValue: { fontSize: 13, fontWeight: '700' },
});
