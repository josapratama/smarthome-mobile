import React from 'react';
import {createDrawerNavigator} from '@react-navigation/drawer';
import {useAppColors} from '@/theme';
import {CustomDrawerContent} from '@/components/CustomDrawerContent';
import {MainTabNavigator} from './MainTabNavigator';

const Drawer = createDrawerNavigator();

export const DrawerNavigator = () => {
  const colors = useAppColors();

  return (
    <Drawer.Navigator
      drawerContent={props => <CustomDrawerContent {...props} />}
      screenOptions={{
        headerShown: false, // MainTabNavigator handles its own headers
        drawerStyle: {backgroundColor: colors.background, width: 280},
      }}>
      <Drawer.Screen name="MainTabs" component={MainTabNavigator} />
    </Drawer.Navigator>
  );
};
