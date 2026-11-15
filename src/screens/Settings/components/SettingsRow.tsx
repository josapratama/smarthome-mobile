import React from 'react';
import {View, Text, TouchableOpacity, Switch} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import {styles} from '../settings.styles';
import {AppColors} from '@/theme';

type Props = {
  icon: string;
  iconBg: string;
  iconColor: string;
  title: string;
  subtitle?: string;
  colors: AppColors;
  // variants
  type?: 'navigate' | 'toggle' | 'value';
  value?: boolean | string;
  onPress?: () => void;
  onToggle?: (val: boolean) => void;
  isLast?: boolean;
};

export const SettingsRow = ({
  icon,
  iconBg,
  iconColor,
  title,
  subtitle,
  colors,
  type = 'navigate',
  value,
  onPress,
  onToggle,
  isLast,
}: Props) => (
  <>
    <TouchableOpacity
      style={styles.row}
      onPress={onPress}
      activeOpacity={type === 'toggle' ? 1 : 0.7}
      disabled={type === 'toggle'}>
      <View style={[styles.rowIcon, {backgroundColor: iconBg}]}>
        <Icon name={icon} size={20} color={iconColor} />
      </View>
      <View style={styles.rowContent}>
        <Text style={[styles.rowTitle, {color: colors.text}]}>{title}</Text>
        {subtitle ? (
          <Text style={[styles.rowSubtitle, {color: colors.textSecondary}]}>
            {subtitle}
          </Text>
        ) : null}
      </View>
      <View style={styles.rowRight}>
        {type === 'toggle' && (
          <Switch
            value={value as boolean}
            onValueChange={onToggle}
            trackColor={{false: colors.border, true: `${colors.primary}80`}}
            thumbColor={value ? colors.primary : colors.textMuted}
          />
        )}
        {type === 'value' && (
          <>
            <Text style={[styles.rowValue, {color: colors.textSecondary}]}>
              {value as string}
            </Text>
            <Icon name="chevron-right" size={18} color={colors.textMuted} />
          </>
        )}
        {type === 'navigate' && (
          <Icon name="chevron-right" size={18} color={colors.textMuted} />
        )}
      </View>
    </TouchableOpacity>
    {!isLast && (
      <View style={[styles.rowSeparator, {backgroundColor: colors.border}]} />
    )}
  </>
);
