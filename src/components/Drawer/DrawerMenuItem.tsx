import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { AppColors } from '@/theme';

type Props = {
  name: string;
  icon: string;
  active: boolean;
  colors: AppColors;
  badge?: number;
  onPress: () => void;
};

export const DrawerMenuItem = ({
  name,
  icon,
  active,
  colors,
  badge,
  onPress,
}: Props) => (
  <TouchableOpacity
    style={[
      styles.item,
      active
        ? { backgroundColor: `${colors.primary}15` }
        : { backgroundColor: 'transparent' },
    ]}
    onPress={onPress}
    activeOpacity={0.7}
  >
    <View
      style={[
        styles.iconWrap,
        {
          backgroundColor: active
            ? `${colors.primary}20`
            : `${colors.textMuted}12`,
        },
      ]}
    >
      <Icon
        name={icon}
        size={18}
        color={active ? colors.primary : colors.textSecondary}
      />
    </View>
    <Text
      style={[styles.label, { color: active ? colors.primary : colors.text }]}
    >
      {name}
    </Text>
    {badge != null && badge > 0 && (
      <View style={[styles.badge, { backgroundColor: colors.error }]}>
        <Text style={styles.badgeText}>{badge > 99 ? '99+' : badge}</Text>
      </View>
    )}
    {active && (
      <View style={[styles.activeBar, { backgroundColor: colors.primary }]} />
    )}
  </TouchableOpacity>
);

const styles = StyleSheet.create({
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 12,
    paddingVertical: 11,
    borderRadius: 12,
  },
  iconWrap: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: { flex: 1, fontSize: 14, fontWeight: '600' },
  badge: {
    minWidth: 20,
    height: 20,
    borderRadius: 10,
    paddingHorizontal: 5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: { color: '#fff', fontSize: 10, fontWeight: '800' },
  activeBar: {
    width: 3,
    height: 18,
    borderRadius: 2,
  },
});
