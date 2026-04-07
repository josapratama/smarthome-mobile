import React from 'react';
import {AppColors} from '@/theme';
import {View, Text, StyleSheet} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import {EnergyPrediction} from '@/services/energy';

type Props = {
  prediction: EnergyPrediction;
  colors: AppColors;
};

export const PredictionCard = ({prediction, colors}: Props) => {
  const confidence = Math.round(prediction.confidence * 100);
  const confColor =
    confidence >= 80 ? '#10b981' : confidence >= 60 ? '#f59e0b' : '#ef4444';

  return (
    <View
      style={[
        styles.card,
        {backgroundColor: colors.card, borderColor: colors.cardBorder},
      ]}>
      <View style={styles.row}>
        <Icon name="robot" size={18} color={colors.primary} />
        <Text style={[styles.name, {color: colors.text}]} numberOfLines={1}>
          {prediction.deviceName}
        </Text>
        <View style={[styles.confBadge, {backgroundColor: `${confColor}20`}]}>
          <Text style={[styles.confText, {color: confColor}]}>
            {confidence}%
          </Text>
        </View>
      </View>
      <View style={styles.bottom}>
        <Text style={[styles.predicted, {color: colors.primary}]}>
          {prediction.predictedUsage.toFixed(2)} kWh
        </Text>
        <Text style={[styles.date, {color: colors.textMuted}]}>
          {new Date(prediction.predictionDate).toLocaleDateString('id-ID', {
            day: 'numeric',
            month: 'short',
          })}
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {borderRadius: 12, borderWidth: 1, padding: 14, marginBottom: 8},
  row: {flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8},
  name: {flex: 1, fontSize: 13, fontWeight: '600'},
  confBadge: {paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8},
  confText: {fontSize: 11, fontWeight: '700'},
  bottom: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  predicted: {fontSize: 16, fontWeight: '700'},
  date: {fontSize: 12},
});
