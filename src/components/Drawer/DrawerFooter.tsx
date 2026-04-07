import React from 'react';
import {View, Text, TouchableOpacity, StyleSheet} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import {AppColors} from '@/theme';

type Props = {
  colors: AppColors;
  isProfileActive: boolean;
  onProfile: () => void;
  onLogout: () => void;
};

export const DrawerFooter = ({
  colors,
  isProfileActive,
  onProfile,
  onLogout,
}: Props) => (
  <View style={styles.container}>
    <TouchableOpacity
      style={[
        styles.item,
        {backgroundColor: isProfileActive ? colors.primary : 'transparent'},
      ]}
      onPress={onProfile}>
      <Icon
        name="account"
        size={20}
        color={isProfileActive ? '#ffffff' : colors.text}
      />
      <Text
        style={[
          styles.label,
          {color: isProfileActive ? '#ffffff' : colors.text},
        ]}>
        Profil
      </Text>
    </TouchableOpacity>

    <TouchableOpacity
      style={[styles.logoutBtn, {backgroundColor: colors.dangerBg}]}
      onPress={onLogout}>
      <Icon name="logout" size={20} color={colors.danger} />
      <Text style={[styles.label, {color: colors.danger}]}>Keluar</Text>
    </TouchableOpacity>
  </View>
);

const styles = StyleSheet.create({
  container: {paddingHorizontal: 12, paddingVertical: 12, gap: 8},
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 12,
    paddingVertical: 12,
    borderRadius: 8,
  },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 12,
    paddingVertical: 12,
    borderRadius: 8,
  },
  label: {fontSize: 14, fontWeight: '600'},
});
