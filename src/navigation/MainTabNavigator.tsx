import React from 'react';
import { Platform} from 'react-native';
import {createBottomTabNavigator} from '@react-navigation/bottom-tabs';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import {useAppColors} from '@/theme';
import {DashboardScreen} from '@/screens/Dashboard';
import {DevicesScreen} from '@/screens/Devices';
import {HomesScreen} from '@/screens/Homes';
import {EnergyScreen} from '@/screens/Energy';
import {ProfileScreen} from '@/screens/Profile';
import {NotificationButton} from './NotificationButton';
import {DrawerToggleButton} from './DrawerToggleButton';
import {EnergyMenuButton} from '@/screens/Energy/components/EnergyMenuButton';

const Tab = createBottomTabNavigator();

const tabIcon =
  (name: string) =>
  ({color, focused}: {color: string; focused: boolean}) => (
    <Icon name={name} size={focused ? 26 : 24} color={color} />
  );

export const MainTabNavigator = () => {
  const colors = useAppColors();
  const insets = useSafeAreaInsets();

  const sharedOptions = {
    headerStyle: {
      backgroundColor: colors.card,
      elevation: 2,
      shadowOpacity: 0.1,
    },
    headerTintColor: colors.text,
    headerTitleStyle: {fontWeight: '700' as const, fontSize: 18},
    headerLeft: () => <DrawerToggleButton />,
    headerRight: () => null, // default: tidak ada icon di kanan
  };

  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: true,
        ...sharedOptions,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarStyle: {
          backgroundColor: colors.card,
          borderTopColor: colors.cardBorder,
          borderTopWidth: 1,
          height: Platform.OS === 'android' ? 70 : 85,
          paddingBottom: Platform.OS === 'android' ? 10 : insets.bottom,
          paddingTop: 10,
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '600',
          paddingBottom: 5,
        },
        tabBarIconStyle: {
          marginBottom: 2,
        },
        tabBarHideOnKeyboard: true,
      }}>
      {/* ── Visible tabs ─────────────────────────────────────────── */}
      <Tab.Screen
        name="Dashboard"
        component={DashboardScreen}
        options={{
          title: 'Dashboard',
          tabBarLabel: 'Home',
          tabBarIcon: tabIcon('view-dashboard'),
          // Bell notifikasi hanya di Dashboard — entry point utama
          headerRight: () => <NotificationButton />,
        }}
      />
      <Tab.Screen
        name="Devices"
        component={DevicesScreen}
        options={{
          title: 'Perangkat',
          tabBarLabel: 'Perangkat',
          tabBarIcon: tabIcon('devices'),
          // headerRight di-set via useLayoutEffect di DevicesScreen
        }}
      />
      <Tab.Screen
        name="Homes"
        component={HomesScreen}
        options={{
          title: 'Rumah',
          tabBarLabel: 'Rumah',
          tabBarIcon: tabIcon('home-outline'),
          // headerRight di-set via useLayoutEffect di HomesScreen
        }}
      />
      <Tab.Screen
        name="Energy"
        component={EnergyScreen}
        options={{
          title: 'Energi',
          tabBarLabel: 'Energi',
          tabBarIcon: tabIcon('lightning-bolt'),
          headerRight: () => <EnergyMenuButton />,
        }}
      />
      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{
          title: 'Profil',
          tabBarLabel: 'Profil',
          tabBarIcon: tabIcon('account-outline'),
          // Tidak ada icon — profil tidak butuh aksi di header
        }}
      />
    </Tab.Navigator>
  );
};
