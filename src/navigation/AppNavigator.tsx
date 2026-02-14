import React from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";
import { useAuthStore } from "@/store/authStore";
import { useThemeStore } from "@/store/themeStore";
import { LoginScreen } from "@/screens/LoginScreen";
import { HomeScreen } from "@/screens/HomeScreen";
import { DeviceDetailScreen } from "@/screens/DeviceDetailScreen";
import { SettingsScreen } from "@/screens/SettingsScreen";
import { RoomsScreen } from "@/screens/RoomsScreen";
import { ScenesScreen } from "@/screens/ScenesScreen";
import { AutomationsScreen } from "@/screens/AutomationsScreen";
import { NotificationsScreen } from "@/screens/NotificationsScreen";
import { ProfileScreen } from "@/screens/ProfileScreen";
import { RootStackParamList } from "@/types";

const Stack = createNativeStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator();

const MainTabs = () => {
  const isDark = useThemeStore((state) => state.isDark);

  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: true,
        headerStyle: {
          backgroundColor: isDark ? "#1f2937" : "#ffffff",
          elevation: 2,
          shadowOpacity: 0.1,
        },
        headerTintColor: isDark ? "#f3f4f6" : "#111827",
        headerTitleStyle: {
          fontWeight: "600",
          fontSize: 18,
        },
        tabBarActiveTintColor: "#3b82f6",
        tabBarInactiveTintColor: isDark ? "#9ca3af" : "#6b7280",
        tabBarStyle: {
          backgroundColor: isDark ? "#1f2937" : "#ffffff",
          borderTopColor: isDark ? "#374151" : "#e5e7eb",
        },
      }}
    >
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{
          tabBarLabel: "Home",
          headerTitle: "Smart Home",
          tabBarIcon: ({ color, size }) => (
            <Icon name="home" size={size} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="Rooms"
        component={RoomsScreen}
        options={{
          tabBarLabel: "Rooms",
          headerTitle: "Rooms",
          tabBarIcon: ({ color, size }) => (
            <Icon name="door-open" size={size} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="Scenes"
        component={ScenesScreen}
        options={{
          tabBarLabel: "Scenes",
          headerTitle: "Scenes",
          tabBarIcon: ({ color, size }) => (
            <Icon name="lightbulb-multiple" size={size} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="Automations"
        component={AutomationsScreen}
        options={{
          tabBarLabel: "Auto",
          headerTitle: "Automations",
          tabBarIcon: ({ color, size }) => (
            <Icon name="robot" size={size} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{
          tabBarLabel: "Profile",
          headerTitle: "Profile",
          tabBarIcon: ({ color, size }) => (
            <Icon name="account" size={size} color={color} />
          ),
        }}
      />
    </Tab.Navigator>
  );
};

export const AppNavigator = () => {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const isDark = useThemeStore((state) => state.isDark);

  return (
    <NavigationContainer
      theme={{
        dark: isDark,
        colors: {
          primary: "#3b82f6",
          background: isDark ? "#111827" : "#ffffff",
          card: isDark ? "#1f2937" : "#ffffff",
          text: isDark ? "#f9fafb" : "#111827",
          border: isDark ? "#374151" : "#e5e7eb",
          notification: "#ef4444",
        },
      }}
    >
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {!isAuthenticated ? (
          <Stack.Screen name="Login" component={LoginScreen} />
        ) : (
          <>
            <Stack.Screen name="Main" component={MainTabs} />
            <Stack.Screen
              name="DeviceDetail"
              component={DeviceDetailScreen}
              options={{
                headerShown: true,
                title: "Device Details",
                headerStyle: {
                  backgroundColor: isDark ? "#1f2937" : "#ffffff",
                },
                headerTintColor: isDark ? "#f9fafb" : "#111827",
              }}
            />
            <Stack.Screen
              name="Notifications"
              component={NotificationsScreen}
              options={{
                headerShown: true,
                title: "Notifications",
                headerStyle: {
                  backgroundColor: isDark ? "#1f2937" : "#ffffff",
                },
                headerTintColor: isDark ? "#f9fafb" : "#111827",
              }}
            />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
};
