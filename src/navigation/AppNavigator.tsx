import React from 'react';
import {NavigationContainer} from '@react-navigation/native';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import {useAuthStore} from '@/store/authStore';
import {useAppColors} from '@/theme';
import {OnboardingScreen} from '@/screens/Onboarding';
import {
  LoginScreen,
  RegisterScreen,
  ForgotPasswordScreen,
} from '@/screens/auth';
import {DeviceDetailScreen} from '@/screens/Devices';
import {NotificationDetailScreen} from '@/screens/Notifications';
import {SplashScreen} from '@/screens/Splash/SplashScreen';
import {DirectChatScreen, HomeChatScreen} from '@/screens/Messaging';
import {HomeDetailScreen} from '@/screens/Homes';
import {RoomDetailScreen} from '@/screens/Rooms';
import {NotificationsScreen} from '@/screens/Notifications';
import {AutomationsScreen} from '@/screens/Automations';
import {FAQScreen} from '@/screens/FAQ';
import {ChatScreen} from '@/screens/Chat';
import {AppInfoScreen} from '@/screens/AppInfo';
import {SettingsScreen} from '@/screens/Settings';
import {DrawerNavigator} from './DrawerNavigator';

const Stack = createNativeStackNavigator();

type Props = {
  navigationRef?: React.MutableRefObject<any>;
};

export const AppNavigator = ({navigationRef}: Props) => {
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
      regular: {fontFamily: 'sans-serif', fontWeight: 'normal' as const},
      medium: {fontFamily: 'sans-serif-medium', fontWeight: '500' as const},
      bold: {fontFamily: 'sans-serif', fontWeight: 'bold' as const},
      heavy: {fontFamily: 'sans-serif', fontWeight: '900' as const},
    },
  };

  return (
    <NavigationContainer theme={navTheme} ref={navigationRef}>
      <Stack.Navigator screenOptions={{headerShown: false}}>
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
                headerShown: true,
                title: 'Detail Perangkat',
                headerStyle: {backgroundColor: colors.card},
                headerTintColor: colors.text,
                headerTitleStyle: {fontWeight: '700'},
              }}
            />
            <Stack.Screen
              name="NotificationDetail"
              component={NotificationDetailScreen}
              options={{
                headerShown: true,
                title: 'Detail Alarm',
                headerStyle: {backgroundColor: colors.card},
                headerTintColor: colors.text,
                headerTitleStyle: {fontWeight: '700'},
              }}
            />
            <Stack.Screen
              name="DirectChat"
              component={DirectChatScreen}
              options={({route}: any) => ({
                headerShown: true,
                title: route.params?.recipientName ?? 'Pesan',
                headerStyle: {backgroundColor: colors.card},
                headerTintColor: colors.text,
                headerTitleStyle: {fontWeight: '700'},
              })}
            />
            <Stack.Screen
              name="HomeChat"
              component={HomeChatScreen}
              options={({route}: any) => ({
                headerShown: true,
                title: route.params?.homeName ?? 'Chat Rumah',
                headerStyle: {backgroundColor: colors.card},
                headerTintColor: colors.text,
                headerTitleStyle: {fontWeight: '700'},
              })}
            />
            {/* ── Screens moved from Hidden Tabs ────────────────────────── */}
            <Stack.Screen
              name="Notifications"
              component={NotificationsScreen}
              options={{
                headerShown: true,
                title: 'Notifikasi',
                headerStyle: {backgroundColor: colors.card},
                headerTintColor: colors.text,
                headerTitleStyle: {fontWeight: '700'},
              }}
            />
            <Stack.Screen
              name="Automations"
              component={AutomationsScreen}
              options={{
                headerShown: true,
                title: 'Otomasi AI',
                headerStyle: {backgroundColor: colors.card},
                headerTintColor: colors.text,
                headerTitleStyle: {fontWeight: '700'},
              }}
            />
            <Stack.Screen
              name="FAQ"
              component={FAQScreen}
              options={{
                headerShown: true,
                title: 'FAQ',
                headerStyle: {backgroundColor: colors.card},
                headerTintColor: colors.text,
                headerTitleStyle: {fontWeight: '700'},
              }}
            />
            <Stack.Screen
              name="Chat"
              component={ChatScreen}
              options={{
                headerShown: true,
                title: 'Bantuan AI',
                headerStyle: {backgroundColor: colors.card},
                headerTintColor: colors.text,
                headerTitleStyle: {fontWeight: '700'},
              }}
            />
            <Stack.Screen
              name="AppInfo"
              component={AppInfoScreen}
              options={{
                headerShown: true,
                title: 'Info Aplikasi',
                headerStyle: {backgroundColor: colors.card},
                headerTintColor: colors.text,
                headerTitleStyle: {fontWeight: '700'},
              }}
            />
            <Stack.Screen
              name="Settings"
              component={SettingsScreen}
              options={{
                headerShown: true,
                title: 'Pengaturan',
                headerStyle: {backgroundColor: colors.card},
                headerTintColor: colors.text,
                headerTitleStyle: {fontWeight: '700'},
              }}
            />
            <Stack.Screen
              name="HomeDetail"
              component={HomeDetailScreen}
              options={({route}: any) => ({
                headerShown: true,
                title: route.params?.homeName ?? 'Detail Rumah',
                headerStyle: {backgroundColor: colors.card},
                headerTintColor: colors.text,
                headerTitleStyle: {fontWeight: '700'},
              })}
            />
            <Stack.Screen
              name="RoomDetail"
              component={RoomDetailScreen}
              options={({route}: any) => ({
                headerShown: true,
                title: route.params?.roomName ?? 'Detail Ruangan',
                headerStyle: {backgroundColor: colors.card},
                headerTintColor: colors.text,
                headerTitleStyle: {fontWeight: '700'},
              })}
            />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
};
