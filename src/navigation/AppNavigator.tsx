import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useAuthStore } from '@/store/authStore';
import { useAppColors } from '@/theme';
import { OnboardingScreen } from '@/screens/Onboarding';
import {
  LoginScreen,
  RegisterScreen,
  ForgotPasswordScreen,
} from '@/screens/auth';
import { DeviceDetailScreen } from '@/screens/Devices';
import { NotificationDetailScreen } from '@/screens/Notifications';
import { SplashScreen } from '@/screens/Splash/SplashScreen';
import {
  DirectChatScreen,
  HomeChatScreen,
  MessagingScreen,
} from '@/screens/Messaging';
import { HomeDetailScreen } from '@/screens/Homes';
import { RoomDetailScreen } from '@/screens/Rooms';
import { NotificationsScreen } from '@/screens/Notifications';
import { AutomationsScreen } from '@/screens/Automations';
import { FAQScreen } from '@/screens/FAQ';
import { ChatScreen } from '@/screens/Chat';
import { AppInfoScreen } from '@/screens/AppInfo';
import { SettingsScreen } from '@/screens/Settings';
import { DrawerNavigator } from './DrawerNavigator';
import { AlarmsScreen } from '@/screens/Alarms';

const Stack = createNativeStackNavigator();

type Props = {
  navigationRef?: React.MutableRefObject<any>;
};

export const AppNavigator = ({ navigationRef }: Props) => {
  const isAuthenticated = useAuthStore(state => state.isAuthenticated);
  const isInitializing = useAuthStore(state => state.isInitializing);
  const colors = useAppColors();

  // Tampilkan splash screen selama init — cegah flash Onboarding
  if (isInitializing) {
    return <SplashScreen />;
  }

  const navTheme = {
    dark: colors.isDark,
    colors: {
      primary: colors.primary,
      background: colors.background,
      card: colors.card,
      text: colors.text,
      border: colors.cardBorder,
      notification: colors.error,
    },
    fonts: {
      regular: { fontFamily: 'sans-serif', fontWeight: 'normal' as const },
      medium: { fontFamily: 'sans-serif-medium', fontWeight: '500' as const },
      bold: { fontFamily: 'sans-serif', fontWeight: 'bold' as const },
      heavy: { fontFamily: 'sans-serif', fontWeight: '900' as const },
    },
  };

  const commonScreenOptions = {
    headerShown: true,
    headerStyle: { backgroundColor: colors.card },
    headerTintColor: colors.text,
    headerTitleStyle: { fontWeight: '700' as const },
    headerShadowVisible: false, // Modern flat look
  };

  return (
    <NavigationContainer theme={navTheme} ref={navigationRef}>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {!isAuthenticated ? (
          <>
            <Stack.Screen name="Onboarding" component={OnboardingScreen} />
            <Stack.Screen name="Login" component={LoginScreen} />
            <Stack.Screen name="Register" component={RegisterScreen} />
            <Stack.Screen
              name="ForgotPassword"
              component={ForgotPasswordScreen}
            />
          </>
        ) : (
          <>
            <Stack.Screen name="Root" component={DrawerNavigator} />
            <Stack.Screen
              name="DeviceDetail"
              component={DeviceDetailScreen}
              options={{
                ...commonScreenOptions,
                title: 'Detail Perangkat',
              }}
            />
            <Stack.Screen
              name="NotificationDetail"
              component={NotificationDetailScreen}
              options={{
                ...commonScreenOptions,
                title: 'Detail Alarm',
              }}
            />
            <Stack.Screen
              name="DirectChat"
              component={DirectChatScreen}
              options={({ route }: any) => ({
                ...commonScreenOptions,
                title: route.params?.recipientName ?? 'Pesan',
              })}
            />
            <Stack.Screen
              name="HomeChat"
              component={HomeChatScreen}
              options={({ route }: any) => ({
                ...commonScreenOptions,
                title: route.params?.homeName ?? 'Chat Rumah',
              })}
            />
            <Stack.Screen
              name="Notifications"
              component={NotificationsScreen}
              options={{
                ...commonScreenOptions,
                title: 'Notifikasi',
              }}
            />
            <Stack.Screen
              name="Automations"
              component={AutomationsScreen}
              options={{
                ...commonScreenOptions,
                title: 'Otomasi AI',
              }}
            />
            <Stack.Screen
              name="FAQ"
              component={FAQScreen}
              options={{
                ...commonScreenOptions,
                title: 'FAQ',
              }}
            />
            <Stack.Screen
              name="Chat"
              component={ChatScreen}
              options={{
                ...commonScreenOptions,
                title: 'Bantuan AI',
              }}
            />
            <Stack.Screen
              name="AppInfo"
              component={AppInfoScreen}
              options={{
                ...commonScreenOptions,
                title: 'Info Aplikasi',
              }}
            />
            <Stack.Screen
              name="Settings"
              component={SettingsScreen}
              options={{
                ...commonScreenOptions,
                title: 'Pengaturan',
              }}
            />
            <Stack.Screen
              name="HomeDetail"
              component={HomeDetailScreen}
              options={({ route }: any) => ({
                ...commonScreenOptions,
                title: route.params?.homeName ?? 'Detail Rumah',
              })}
            />
            <Stack.Screen
              name="RoomDetail"
              component={RoomDetailScreen}
              options={({ route }: any) => ({
                ...commonScreenOptions,
                title: route.params?.roomName ?? 'Detail Ruangan',
              })}
            />
            <Stack.Screen
              name="Alarms"
              component={AlarmsScreen}
              options={{
                ...commonScreenOptions,
                title: 'Alarm',
              }}
            />
            <Stack.Screen
              name="Messaging"
              component={MessagingScreen}
              options={{
                ...commonScreenOptions,
                title: 'Pesan',
              }}
            />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
};
