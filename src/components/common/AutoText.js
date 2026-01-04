// AutoText - Automatically translates Text components
// This is a drop-in replacement for Text from react-native or react-native-paper
import React, { useState, useEffect } from 'react';
import { Text as RNText } from 'react-native';
import { Text as PaperText } from 'react-native-paper';
import { TranslationContext } from '../TranslationWrapper';
import { translateText } from '../../services/translationService';

// Global cache shared across all instances
const translationCache = {};

// Helper to determine if we should translate
const shouldTranslate = (text, lang) => {
  if (!text || typeof text !== 'string') return false;
  if (lang === 'en') return false;
  if (text.trim() === '') return false;
  // Don't translate URLs, emails, numbers, or special strings
  if (text.includes('@') || text.includes('http') || text.startsWith('#') || /^\d+$/.test(text)) return false;
  // Don't translate very short strings (likely icons or symbols)
  if (text.length < 2) return false;
  return true;
};

export const AutoText = ({ children, style, usePaper = false, ...props }) => {
  const [translatedText, setTranslatedText] = useState(children);
  const context = React.useContext(TranslationContext);

  useEffect(() => {
    const translate = async () => {
      if (!context || !context.isReady) {
        setTranslatedText(children);
        return;
      }

      const lang = context.currentLanguage;
      
      if (!shouldTranslate(children, lang)) {
        setTranslatedText(children);
        return;
      }

      const cacheKey = `${children}_${lang}`;
      
      if (translationCache[cacheKey]) {
        setTranslatedText(translationCache[cacheKey]);
        return;
      }

      try {
        console.log('[AutoText] Translating:', children, 'to', lang);
        const translated = await translateText(children, lang, 'en');
        console.log('[AutoText] Translation result:', translated);
        
        if (translated && translated !== children && translated.trim() !== '') {
          translationCache[cacheKey] = translated;
          setTranslatedText(translated);
        } else {
          setTranslatedText(children);
        }
      } catch (error) {
        console.warn('[AutoText] Translation error:', error);
        setTranslatedText(children);
      }
    };

    translate();
  }, [children, context?.currentLanguage, context?.isReady]);

  const TextComponent = usePaper ? PaperText : RNText;
  
  return (
    <TextComponent style={style} {...props}>
      {translatedText}
    </TextComponent>
  );
};

