import React from 'react';
import {AppColors} from '@/theme';
import {View, Text} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import {authStyles} from '../auth.styles';

type Props = {
  icon: string;
  title: string;
  subtitle: string;
  withBack?: boolean;
  colors: AppColors;
};

export const AuthHeader = ({
  icon,
  title,
  subtitle,
  withBack,
  colors,
}: Props) => (
  <View style={withBack ? authStyles.headerWithBack : authStyles.header}>
    <View
      style={[
        authStyles.iconContainer,
        {backgroundColor: `${colors.primary}15`},
      ]}>
      <Icon name={icon} size={48} color={colors.primary} />
    </View>
    <Text style={[authStyles.title, {color: colors.text}]}>{title}</Text>
    <Text style={[authStyles.subtitle, {color: colors.textSecondary}]}>
      {subtitle}
    </Text>
  </View>
);
