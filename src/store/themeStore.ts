import { create } from "zustand";
import { storage, storageKeys } from "@/services/storage";
import { Appearance } from "react-native";

type Theme = "light" | "dark" | "system";

interface ThemeStore {
  theme: Theme;
  resolvedTheme: "light" | "dark";
  isDark: boolean;
  setTheme: (theme: Theme) => void;
  loadTheme: () => void;
}

export const useThemeStore = create<ThemeStore>((set, get) => ({
  theme: "system",
  resolvedTheme: "light",
  isDark: false,

  setTheme: async (theme: Theme) => {
    await storage.set(storageKeys.THEME, theme);

    const resolved =
      theme === "system" ? Appearance.getColorScheme() || "light" : theme;

    set({ theme, resolvedTheme: resolved, isDark: resolved === "dark" });
  },

  loadTheme: async () => {
    const savedTheme =
      ((await storage.getStringAsync(storageKeys.THEME)) as Theme) || "system";
    const resolved =
      savedTheme === "system"
        ? Appearance.getColorScheme() || "light"
        : savedTheme;

    set({
      theme: savedTheme,
      resolvedTheme: resolved,
      isDark: resolved === "dark",
    });
  },
}));

// Listen to system theme changes
Appearance.addChangeListener(({ colorScheme }) => {
  const { theme } = useThemeStore.getState();
  if (theme === "system") {
    const resolved = colorScheme || "light";
    useThemeStore.setState({
      resolvedTheme: resolved,
      isDark: resolved === "dark",
    });
  }
});
