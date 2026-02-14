import React, { useEffect } from "react";
import { StatusBar, useColorScheme, View } from "react-native";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { AppNavigator } from "@/navigation/AppNavigator";
import { useThemeStore } from "@/store/themeStore";
import { useAuthStore } from "@/store/authStore";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      staleTime: 5 * 60 * 1000, // 5 minutes
    },
  },
});

const App = () => {
  const systemColorScheme = useColorScheme();
  const { theme, isDark, setTheme } = useThemeStore();
  const initAuth = useAuthStore((state) => state.init);

  useEffect(() => {
    // Initialize auth from storage
    initAuth();
  }, [initAuth]);

  useEffect(() => {
    // Apply system theme if set to system
    if (theme === "system" && systemColorScheme) {
      setTheme("system");
    }
  }, [systemColorScheme, theme, setTheme]);

  return (
    <View style={{ flex: 1 }}>
      <QueryClientProvider client={queryClient}>
        <StatusBar
          barStyle={isDark ? "light-content" : "dark-content"}
          backgroundColor={isDark ? "#111827" : "#ffffff"}
        />
        <AppNavigator />
      </QueryClientProvider>
    </View>
  );
};

export default App;
