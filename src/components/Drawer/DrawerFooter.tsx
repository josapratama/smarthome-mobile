import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { AppColors } from '@/theme';

type Props = {
  colors: AppColors;
  onLogout: () => void;
};

export const DrawerFooter = ({ colors, onLogout }: Props) => (
  <View style={[styles.container, { borderTopColor: colors.cardBorder }]}>
    <TouchableOpacity
      style={[
        styles.logoutBtn,
        {
          backgroundColor: `${colors.error}10`,
          borderColor: `${colors.error}25`,
        },
      ]}
      onPress={onLogout}
      activeOpacity={0.8}
    >
      <View
        style={[styles.logoutIcon, { backgroundColor: `${colors.error}15` }]}
      >
        <Icon name="logout" size={18} color={colors.error} />
      </View>
      <Text style={[styles.logoutText, { color: colors.error }]}>Keluar</Text>
    </TouchableOpacity>
  </View>
);

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderTopWidth: 1,
  },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 12,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
  },
  logoutIcon: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoutText: { fontSize: 14, fontWeight: '700' },
});
