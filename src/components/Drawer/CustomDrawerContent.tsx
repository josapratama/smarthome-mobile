import React from 'react';
import {View, ScrollView, Alert, StyleSheet} from 'react-native';
import {DrawerContentComponentProps} from '@react-navigation/drawer';
import {useAppColors} from '@/theme';
import {useAuthStore} from '@/store/authStore';
import {DrawerHeader} from './DrawerHeader';
import {DrawerMenuItem} from './DrawerMenuItem';
import {DrawerFooter} from './DrawerFooter';
import {MENU_ITEMS, useDrawerNavigation} from './useDrawerNavigation';

export const CustomDrawerContent = (props: DrawerContentComponentProps) => {
  const colors = useAppColors();
  const logout = useAuthStore(state => state.logout);
  const {isActive, navigate} = useDrawerNavigation(props);

  const handleLogout = () => {
    Alert.alert('Konfirmasi Keluar', 'Apakah Anda yakin ingin keluar?', [
      {text: 'Batal', style: 'cancel'},
      {text: 'Keluar', style: 'destructive', onPress: logout},
    ]);
  };

  return (
    <View style={[styles.container, {backgroundColor: colors.background}]}>
      <DrawerHeader
        colors={colors}
        onClose={() => props.navigation.closeDrawer()}
      />

      <ScrollView style={styles.menu} showsVerticalScrollIndicator={false}>
        <View style={styles.menuList}>
          {MENU_ITEMS.map(item => (
            <DrawerMenuItem
              key={item.screen}
              name={item.name}
              icon={item.icon}
              active={isActive(item.screen)}
              colors={colors}
              onPress={() => {
                navigate(item.screen);
                props.navigation.closeDrawer();
              }}
            />
          ))}
        </View>
      </ScrollView>

      <View style={[styles.divider, {backgroundColor: colors.cardBorder}]} />

      <DrawerFooter
        colors={colors}
        isProfileActive={isActive('Profile')}
        onProfile={() => {
          navigate('Profile');
          props.navigation.closeDrawer();
        }}
        onLogout={handleLogout}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {flex: 1},
  menu: {flex: 1, paddingHorizontal: 12, paddingTop: 12},
  menuList: {gap: 4},
  divider: {height: 1, marginHorizontal: 12},
});
