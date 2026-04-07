import {id, Translations} from './id';
import {en} from './en';
import {ja} from './ja';
import {zh} from './zh';
import {ko} from './ko';
import {useLanguageStore} from '@/store/languageStore';

const translations: Record<string, Translations> = {
  id,
  en,
  ja,
  zh,
  ko,
};

export const t = (key: string): string => {
  const language = useLanguageStore.getState().language;
  const keys = key.split('.');
  let value: any = translations[language] || translations.id;

  for (const k of keys) {
    if (value && typeof value === 'object' && k in value) {
      value = value[k];
    } else {
      return key;
    }
  }

  return typeof value === 'string' ? value : key;
};

export {id, en, ja, zh, ko};
