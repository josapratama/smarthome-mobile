import React from 'react';
import {Text, TouchableOpacity, StyleSheet} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import {AppColors} from '@/theme';

type Props = {
  count: number;
  colors: AppColors;
  onPress: () => void;
};

export const AlarmBanner = ({count, colors, onPress}: Props) => {
  if (count === 0) return null;
  return (
    <TouchableOpacity
      onPress={onPress}
      style={[
        styles.banner,
        {
          backgroundColor: colors.dangerBg,
          borderColor: `${colors.danger}30`,
        },
      ]}>
      <Icon name="alert-circle" size={18} color={colors.danger} />
      <Text style={[styles.text, {color: colors.danger}]}>
        {count} alarm aktif membutuhkan perhatian
      </Text>
      <Icon name="chevron-right" size={16} color={colors.danger} />
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginHorizontal: 16,
    marginBottom: 16,
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
  },
  text: {flex: 1, fontSize: 13, fontWeight: '600'},
});
