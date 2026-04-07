import React from 'react';
import {AppColors} from '@/theme';
import {View, Text, StyleSheet} from 'react-native';

type BarData = {label: string; value: number};

type Props = {
  data: BarData[];
  color: string;
  unit: string;
  colors: AppColors;
};

export const BarChart = ({data, color, unit, colors}: Props) => {
  if (!data.length) return null;
  const max = Math.max(...data.map(d => d.value), 0.01);

  return (
    <View style={styles.container}>
      <View style={styles.bars}>
        {data.map((item, i) => {
          const heightPct = Math.max((item.value / max) * 100, 3);
          return (
            <View key={i} style={styles.barWrap}>
              {item.value > 0 && (
                <Text style={[styles.barValue, {color: colors.textSecondary}]}>
                  {item.value.toFixed(1)}
                </Text>
              )}
              <View style={styles.barTrack}>
                <View
                  style={[
                    styles.bar,
                    {height: `${heightPct}%` as any, backgroundColor: color},
                  ]}
                />
              </View>
              <Text style={[styles.barLabel, {color: colors.textMuted}]}>
                {item.label}
              </Text>
            </View>
          );
        })}
      </View>
      <Text style={[styles.unit, {color: colors.textMuted}]}>{unit}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {paddingTop: 8},
  bars: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    height: 160,
    gap: 6,
  },
  barWrap: {
    flex: 1,
    alignItems: 'center',
    height: '100%',
    justifyContent: 'flex-end',
    gap: 4,
  },
  barValue: {fontSize: 9, fontWeight: '600'},
  barTrack: {width: '100%', height: 120, justifyContent: 'flex-end'},
  bar: {width: '100%', borderRadius: 4, minHeight: 4},
  barLabel: {fontSize: 9, textAlign: 'center'},
  unit: {fontSize: 11, textAlign: 'right', marginTop: 6},
});
