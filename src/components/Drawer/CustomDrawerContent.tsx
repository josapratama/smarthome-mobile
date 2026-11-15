import React from 'react';
import { View, Text, ScrollView, Alert, StyleSheet } from 'react-native';
import { DrawerContentComponentProps } from '@react-navigation/drawer';
import { useAppColors } from '@/theme';
import { useAuthStore } from '@/store/authStore';
import { DrawerHeader } from './DrawerHeader';
import { DrawerMenuItem } from './DrawerMenuItem';
import { DrawerFooter } from './DrawerFooter';
import { MENU_GROUPS, useDrawerNavigation } from './useDrawerNavigation';

export const CustomDrawerContent = (props: DrawerContentComponentProps) => {
  const colors = useAppColors();
  const logout = useAuthStore(state => state.logout);
  const { isActive, navigate } = useDrawerNavigation(props);

  const close = () => props.navigation.closeDrawer();

  const handleNavigate = (screen: string) => {
    navigate(screen);
    close();
  };

  const handleLogout = () => {
    Alert.alert('Konfirmasi Keluar', 'Apakah Anda yakin ingin keluar?', [
      { text: 'Batal', style: 'cancel' },
      { text: 'Keluar', style: 'destructive', onPress: logout },
    ]);
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header — user card */}
      <DrawerHeader
        colors={colors}
        onClose={close}
        onProfilePress={() => handleNavigate('Profile')}
      />

      {/* Menu groups */}
      <ScrollView
        style={styles.scroll}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {MENU_GROUPS.map((group, gi) => (
          <View
            key={group.label}
            style={gi > 0 ? styles.groupSpaced : undefined}
          >
            {/* Group label */}
            <Text style={[styles.groupLabel, { color: colors.textMuted }]}>
              {group.label.toUpperCase()}
            </Text>

            {/* Items */}
            <View style={styles.groupItems}>
              {group.items.map(item => (
                <DrawerMenuItem
                  key={item.screen}
                  name={item.name}
                  icon={item.icon}
                  active={isActive(item.screen)}
                  badge={item.badge}
                  colors={colors}
                  onPress={() => handleNavigate(item.screen)}
                />
              ))}
            </View>
          </View>
        ))}
      </ScrollView>

      {/* Footer — logout */}
      <DrawerFooter colors={colors} onLogout={handleLogout} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { flex: 1 },
  scrollContent: {
    paddingHorizontal: 12,
    paddingTop: 16,
    paddingBottom: 8,
    gap: 4,
  },
  groupSpaced: { marginTop: 20 },
  groupLabel: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1,
    paddingHorizontal: 12,
    marginBottom: 6,
  },
  groupItems: { gap: 2 },
});
