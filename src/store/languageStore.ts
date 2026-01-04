import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Using Google language codes (as per react-native-translator)
export type Language = 'en' | 'ar' | 'hi' | 'fr' | 'es' | 'de' | 'ja' | 'ko' | 'ru' | 'tr' | 'ur' | 'zh-TW' | 'it' | 'pt' | 'nl' | 'id' | 'vi' | 'th';

const LANGUAGE_STORAGE_KEY = '@mawjood_language';

interface LanguageState {
  language: Language;
  setLanguage: (lang: Language) => Promise<void>;
  initializeLanguage: () => Promise<void>;
}

export const useLanguageStore = create<LanguageState>((set) => ({
  language: 'en',

  initializeLanguage: async () => {
    try {
      const savedLanguage = await AsyncStorage.getItem(LANGUAGE_STORAGE_KEY);
      if (savedLanguage) {
        set({ language: savedLanguage as Language });
      }
    } catch (error) {
      console.error('Error loading language:', error);
    }
  },

  setLanguage: async (lang: Language) => {
    try {
      await AsyncStorage.setItem(LANGUAGE_STORAGE_KEY, lang);
      set({ language: lang });
    } catch (error) {
      console.error('Error saving language:', error);
    }
  },
}));

