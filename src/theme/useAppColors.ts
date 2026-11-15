import {useThemeStore} from '@/store/themeStore';
import {palette} from './colors';

/**
 * Hook untuk mendapatkan semua warna berdasarkan tema aktif.
 * Gunakan ini di semua screen sebagai pengganti mendefinisikan colors object sendiri.
 *
 * @example
 * const colors = useAppColors();
 * <View style={{backgroundColor: colors.background}} />
 */
export const useAppColors = () => {
  const {isDark} = useThemeStore();
  const surface = isDark ? palette.dark : palette.light;

  return {
    // Surfaces
    background: surface.background,
    card: surface.card,
    cardBorder: surface.border,
    border: surface.border,

    // Text
    text: surface.text,
    textSecondary: surface.textSec,
    textMuted: surface.textMuted,

    // Inputs
    inputBg: surface.inputBg,
    inputBorder: surface.border,

    // Semantic
    primary: palette.primary,
    success: palette.success,
    warning: palette.warning,
    error: palette.error,
    danger: palette.error,
    purple: palette.purple,
    info: palette.cyan,

    // Danger backgrounds
    dangerBg: surface.dangerBg,
    infoBg: surface.infoBg,

    // Chip/filter
    chip: surface.card,
    chipBorder: surface.border,

    // Misc
    isDark,
  };
};

export type AppColors = ReturnType<typeof useAppColors>;
