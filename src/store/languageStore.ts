import {create} from 'zustand';
import {storage, storageKeys} from '@/services/storage';

type Language = 'id' | 'en' | 'ja' | 'zh' | 'ko';

interface LanguageState {
  language: Language;
  setLanguage: (language: Language) => Promise<void>;
  loadLanguage: () => Promise<void>;
}

export const useLanguageStore = create<LanguageState>(set => ({
  language: 'id',
  setLanguage: async (language: Language) => {
    try {
      await storage.set(storageKeys.LANGUAGE, language);
      set({language});
    } catch (error) {
      console.error('Failed to save language:', error);
    }
  },
  loadLanguage: async () => {
    try {
      const savedLanguage = await storage.getStringAsync(storageKeys.LANGUAGE);
      if (savedLanguage) {
        set({language: savedLanguage as Language});
      }
    } catch (error) {
      console.error('Failed to load language:', error);
    }
  },
}));
