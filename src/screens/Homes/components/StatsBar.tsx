import React from 'react';
import {View, Text} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import {AppColors} from '@/theme';
import {styles} from '../homeDetail.styles';

type Props = {
  roomCount: number;
  memberCount: number;
  colors: AppColors;
};

export const StatsBar = ({roomCount, memberCount, colors}: Props) => (
  <View
    style={[
      styles.statsBar,
      {borderBottomColor: colors.cardBorder, backgroundColor: colors.card},
    ]}>
    <View style={styles.statItem}>
      <Icon name="door-open" size={14} color={colors.textMuted} />
      <Text style={[styles.statText, {color: colors.textMuted}]}>
        {roomCount} ruangan
      </Text>
    </View>
    <View style={[styles.statDivider, {backgroundColor: colors.cardBorder}]} />
    <View style={styles.statItem}>
      <Icon name="account-group" size={14} color={colors.textMuted} />
      <Text style={[styles.statText, {color: colors.textMuted}]}>
        {memberCount} anggota
      </Text>
    </View>
  </View>
);
