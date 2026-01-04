// components/TranslationWrapper.js
import React, { useState, useEffect } from 'react';
import { Text } from 'react-native';
import { translateText } from '../services/translationService';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Global language state
let globalLanguage = 'en';
let translationCache = {};

// Translation context
export const TranslationContext = React.createContext();

export const TranslationWrapper = ({ children }) => {
  const [currentLanguage, setCurrentLanguage] = useState('en');
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    console.log('[TranslationWrapper] Component mounted, loading language...');
    loadLanguage();
  }, []);

  const loadLanguage = async () => {
    try {
      console.log('[TranslationWrapper] Loading language from storage...');
      const saved = await AsyncStorage.getItem('preferredLanguage');
      console.log('[TranslationWrapper] Saved language:', saved);
      if (saved) {
        changeLanguage(saved);
      } else {
        console.log('[TranslationWrapper] No saved language, using default: en');
        setIsReady(true);
      }
    } catch (error) {
      console.error('[TranslationWrapper] Error loading language:', error);
      setIsReady(true);
    }
  };

  const changeLanguage = async (lang) => {
    console.log('[TranslationWrapper] Changing language to:', lang);
    globalLanguage = lang;
    setCurrentLanguage(lang);
    translationCache = {}; // Clear cache on language change
    setIsReady(true);
    try {
      await AsyncStorage.setItem('preferredLanguage', lang);
      console.log('[TranslationWrapper] Language saved to storage:', lang);
    } catch (error) {
      console.error('[TranslationWrapper] Error saving language:', error);
    }
  };

  // Force re-render when language changes by adding a key
  return (
    <TranslationContext.Provider value={{ currentLanguage, changeLanguage, isReady }}>
      <React.Fragment key={currentLanguage}>
        {children}
      </React.Fragment>
    </TranslationContext.Provider>
  );
};

// Enhanced Text component that auto-translates
export const TranslatedText = ({ children, style, ...props }) => {
  const [translatedText, setTranslatedText] = useState(children);
  const context = React.useContext(TranslationContext);

  useEffect(() => {
    const translate = async () => {
      console.log('[TranslatedText] useEffect triggered:', { 
        hasContext: !!context, 
        isReady: context?.isReady, 
        currentLanguage: context?.currentLanguage,
        children 
      });
      
      if (!context || !context.isReady) {
        console.log('[TranslatedText] Context not ready, using original text');
        setTranslatedText(children);
        return;
      }

      const lang = context.currentLanguage;
      console.log('[TranslatedText] Current language:', lang);
      
      if (lang === 'en') {
        console.log('[TranslatedText] Language is English, using original text');
        setTranslatedText(children);
        return;
      }

      if (typeof children === 'string' && children.trim() !== '') {
        const cacheKey = `${children}_${lang}`;
        console.log('[TranslatedText] Cache key:', cacheKey);
        
        if (translationCache[cacheKey]) {
          console.log('[TranslatedText] Found in cache:', translationCache[cacheKey]);
          setTranslatedText(translationCache[cacheKey]);
          return;
        }

        try {
          console.log('[TranslatedText] Translating:', children);
          const translated = await translateText(children, lang, 'en');
          console.log('[TranslatedText] Translation result:', translated);
          
          if (translated && translated !== children) {
            translationCache[cacheKey] = translated;
            setTranslatedText(translated);
            console.log('[TranslatedText] Translation saved to cache and state');
          } else {
            console.log('[TranslatedText] Translation same as original or empty, using original');
            setTranslatedText(children);
          }
        } catch (error) {
          console.warn('[TranslatedText] Translation error:', error);
          setTranslatedText(children);
        }
      } else {
        console.log('[TranslatedText] Children is not a string, using as-is');
        setTranslatedText(children);
      }
    };

    translate();
  }, [children, context?.currentLanguage, context?.isReady]);

  return (
    <Text style={style} {...props}>
      {translatedText}
    </Text>
  );
};

export const useTranslation = () => {
  const context = React.useContext(TranslationContext);
  if (!context) {
    throw new Error('useTranslation must be used within TranslationWrapper');
  }
  return context;
};

export const languages = [
  { code: 'en', name: 'English', flag: '🇬🇧' },
  { code: 'hi', name: 'हिंदी', flag: '🇮🇳' },
  { code: 'es', name: 'Español', flag: '🇪🇸' },
  { code: 'fr', name: 'Français', flag: '🇫🇷' },
  { code: 'de', name: 'Deutsch', flag: '🇩🇪' },
  { code: 'ar', name: 'العربية', flag: '🇸🇦' },
  { code: 'zh-TW', name: '中文', flag: '🇨🇳' },
  { code: 'ja', name: '日本語', flag: '🇯🇵' },
  { code: 'ko', name: '한국어', flag: '🇰🇷' },
  { code: 'ru', name: 'Русский', flag: '🇷🇺' },
  { code: 'tr', name: 'Türkçe', flag: '🇹🇷' },
  { code: 'ur', name: 'اردو', flag: '🇵🇰' },
  { code: 'it', name: 'Italiano', flag: '🇮🇹' },
  { code: 'pt', name: 'Português', flag: '🇵🇹' },
  { code: 'nl', name: 'Nederlands', flag: '🇳🇱' },
  { code: 'id', name: 'Bahasa Indonesia', flag: '🇮🇩' },
  { code: 'vi', name: 'Tiếng Việt', flag: '🇻🇳' },
  { code: 'th', name: 'ไทย', flag: '🇹🇭' },
];

