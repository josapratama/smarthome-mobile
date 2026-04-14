import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { mmkv, storageKeys } from '@/services/storage';
import { Appearance } from 'react-native';

type Theme = 'light' | 'dark' | 'system';

function resolveTheme(theme: Theme): 'light' | 'dark' {
  const scheme = Appearance.getColorScheme();
  if (theme === 'system') {
    return scheme === 'dark' ? 'dark' : 'light';
  }
  return theme as 'light' | 'dark';
}

interface ThemeState {
  theme: Theme;
  resolvedTheme: 'light' | 'dark';
  isDark: boolean;
}

interface ThemeActions {
  setTheme: (theme: Theme) => void;
  toggleTheme: () => void;
  updateResolvedTheme: () => void;
}

export const useThemeStore = create<ThemeState & ThemeActions>()(
  persist(
    (set, get) => ({
      theme: 'system',
      resolvedTheme: resolveTheme('system'),
      isDark: resolveTheme('system') === 'dark',

      setTheme: (theme: Theme) => {
        const resolved = resolveTheme(theme);
        set({ theme, resolvedTheme: resolved, isDark: resolved === 'dark' });
      },

      toggleTheme: () => {
        const current = get().resolvedTheme;
        const newTheme: Theme = current === 'dark' ? 'light' : 'dark';
        const resolved = resolveTheme(newTheme);
        set({
          theme: newTheme,
          resolvedTheme: resolved,
          isDark: resolved === 'dark',
        });
      },

      updateResolvedTheme: () => {
        const { theme } = get();
        if (theme === 'system') {
          const resolved = resolveTheme('system');
          set({
            resolvedTheme: resolved,
            isDark: resolved === 'dark',
          });
        }
      },
    }),
    {
      name: storageKeys.THEME,
      storage: createJSONStorage(() => ({
        getItem: name => mmkv.getString(name) ?? null,
        setItem: (name, value) => mmkv.set(name, value),
        removeItem: name => mmkv.remove(name),
      })),
      onRehydrateStorage: () => state => {
        // Update resolved theme after rehydration in case system theme changed while app was closed
        state?.updateResolvedTheme();
      },
    },
  ),
);

// Listen to system theme changes
Appearance.addChangeListener(() => {
  useThemeStore.getState().updateResolvedTheme();
});
