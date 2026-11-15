import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { mmkv, storageKeys } from '@/services/storage';

type Language = 'id' | 'en' | 'ja' | 'zh' | 'ko';

interface LanguageState {
  language: Language;
}

interface LanguageActions {
  setLanguage: (language: Language) => void;
}

export const useLanguageStore = create<LanguageState & LanguageActions>()(
  persist(
    set => ({
      language: 'id',
      setLanguage: (language: Language) => {
        set({ language });
      },
    }),
    {
      name: storageKeys.LANGUAGE,
      storage: createJSONStorage(() => ({
        getItem: name => mmkv.getString(name) ?? null,
        setItem: (name, value) => mmkv.set(name, value),
        removeItem: name => mmkv.remove(name),
      })),
    },
  ),
);
