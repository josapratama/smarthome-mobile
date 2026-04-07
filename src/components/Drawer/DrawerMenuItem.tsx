import React from 'react';
import {Text, TouchableOpacity, StyleSheet} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import {AppColors} from '@/theme';

type Props = {
  name: string;
  icon: string;
  active: boolean;
  colors: AppColors;
  onPress: () => void;
};

export const DrawerMenuItem = ({
  name,
  icon,
  active,
  colors,
  onPress,
}: Props) => (
  <TouchableOpacity
    style={[
      styles.item,
      {backgroundColor: active ? colors.primary : 'transparent'},
    ]}
    onPress={onPress}>
    <Icon name={icon} size={20} color={active ? '#ffffff' : colors.text} />
    <Text style={[styles.label, {color: active ? '#ffffff' : colors.text}]}>
      {name}
    </Text>
  </TouchableOpacity>
);

const styles = StyleSheet.create({
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 12,
    paddingVertical: 12,
    borderRadius: 8,
  },
  label: {fontSize: 14, fontWeight: '600'},
});
