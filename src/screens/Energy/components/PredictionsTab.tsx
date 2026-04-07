import React from 'react';
import {View, Text, StyleSheet} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import {AppColors} from '@/theme';
import {EnergyPrediction} from '@/services/energy';
import {PredictionCard} from './PredictionCard';

type Props = {
  predictions: EnergyPrediction[];
  colors: AppColors;
};

export const PredictionsTab = ({predictions, colors}: Props) => (
  <>
    <View
      style={[
        styles.aiInfo,
        {
          backgroundColor: `${colors.primary}10`,
          borderColor: `${colors.primary}20`,
        },
      ]}>
      <Icon name="robot" size={18} color={colors.primary} />
      <Text style={[styles.aiInfoText, {color: colors.textSecondary}]}>
        Prediksi dihasilkan oleh AI berdasarkan pola penggunaan historis
      </Text>
    </View>

    {predictions.length === 0 ? (
      <View style={styles.empty}>
        <Icon name="robot-outline" size={64} color={colors.textMuted} />
        <Text style={[styles.emptyText, {color: colors.textSecondary}]}>
          Belum ada prediksi AI
        </Text>
      </View>
    ) : (
      predictions.map(p => (
        <PredictionCard key={p.id} prediction={p} colors={colors} />
      ))
    )}
  </>
);

const styles = StyleSheet.create({
  aiInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
  },
  aiInfoText: {flex: 1, fontSize: 12, lineHeight: 18},
  empty: {alignItems: 'center', paddingVertical: 64, gap: 12},
  emptyText: {fontSize: 15},
});
