import React from 'react';
import {View, Text} from 'react-native';
import {styles} from '../settings.styles';
import {AppColors} from '@/theme';

type Props = {
  label: string;
  colors: AppColors;
  children: React.ReactNode;
};

export const SettingsSection = ({label, colors, children}: Props) => (
  <View style={styles.section}>
    <Text style={[styles.sectionLabel, {color: colors.textMuted}]}>
      {label}
    </Text>
    <View
      style={[
        styles.card,
        {backgroundColor: colors.card, borderColor: colors.border},
      ]}>
      {children}
    </View>
  </View>
);
