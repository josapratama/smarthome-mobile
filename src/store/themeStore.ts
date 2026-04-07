import {create} from 'zustand';
import {storage, storageKeys} from '@/services/storage';
import {Appearance} from 'react-native';

type Theme = 'light' | 'dark' | 'system';

function resolveTheme(theme: Theme): 'light' | 'dark' {
  const scheme = Appearance.getColorScheme();
  if (theme === 'system') {
    return scheme === 'dark' ? 'dark' : 'light';
  }
  return theme as 'light' | 'dark';
}

// Baca dari memoryCache sync saat module load (jika storage sudah di-init sebelumnya)
// Ini handle kasus hot reload di development
const _savedTheme = (storage.getString(storageKeys.THEME) as Theme) || 'system';
const _resolved = resolveTheme(_savedTheme);

interface ThemeStore {
  theme: Theme;
  resolvedTheme: 'light' | 'dark';
  isDark: boolean;
  setTheme: (theme: Theme) => void;
  toggleTheme: () => void;
  loadTheme: () => Promise<void>;
}

export const useThemeStore = create<ThemeStore>((set, get) => ({
  theme: _savedTheme,
  resolvedTheme: _resolved,
  isDark: _resolved === 'dark',

  setTheme: async (theme: Theme) => {
    await storage.set(storageKeys.THEME, theme);
    const resolved = resolveTheme(theme);
    set({theme, resolvedTheme: resolved, isDark: resolved === 'dark'});
  },

  toggleTheme: async () => {
    const current = get().resolvedTheme;
    const newTheme: Theme = current === 'dark' ? 'light' : 'dark';
    await storage.set(storageKeys.THEME, newTheme);
    set({
      theme: newTheme,
      resolvedTheme: newTheme,
      isDark: newTheme === 'dark',
    });
  },

  // Dipanggil dari authStore.init() setelah storage.init() selesai
  loadTheme: async () => {
    const saved =
      ((await storage.getStringAsync(storageKeys.THEME)) as Theme) || 'system';
    const resolved = resolveTheme(saved);
    set({theme: saved, resolvedTheme: resolved, isDark: resolved === 'dark'});
  },
}));

// Listen to system theme changes
Appearance.addChangeListener(({colorScheme}) => {
  const {theme} = useThemeStore.getState();
  if (theme === 'system') {
    const resolved = colorScheme === 'dark' ? 'dark' : 'light';
    useThemeStore.setState({
      resolvedTheme: resolved,
      isDark: resolved === 'dark',
    });
  }
});
