import React from 'react';
import {AppColors} from '@/theme';
import {View, Text} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import {styles} from '../dashboard.styles';

type StatItem = {
  id: number;
  label: string;
  value: string;
  icon: string;
  color: string;
};

type Props = {
  stats: StatItem[];
  colors: AppColors;
};

export const StatsGrid = ({stats, colors}: Props) => (
  <View style={styles.statsGrid}>
    {stats.map(stat => (
      <View
        key={stat.id}
        style={[
          styles.statCard,
          {backgroundColor: colors.card, borderColor: colors.cardBorder},
        ]}>
        <View
          style={[
            styles.statIconContainer,
            {backgroundColor: `${stat.color}15`},
          ]}>
          <Icon name={stat.icon} size={24} color={stat.color} />
        </View>
        <Text style={[styles.statValue, {color: colors.text}]}>
          {stat.value}
        </Text>
        <Text style={[styles.statLabel, {color: colors.textSecondary}]}>
          {stat.label}
        </Text>
      </View>
    ))}
  </View>
);
