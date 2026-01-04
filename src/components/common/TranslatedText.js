// TranslatedText - Drop-in replacement for Text that auto-translates
// Use this instead of Text from react-native or react-native-paper
import React, { useState, useEffect } from 'react';
import { Text as RNText } from 'react-native';
import { Text as PaperText } from 'react-native-paper';
import { TranslationContext } from '../TranslationWrapper';
import { translateText } from '../../services/translationService';

// Global cache
const translationCache = {};

// Helper to determine if we should translate
const shouldTranslate = (text, lang) => {
  if (!text || typeof text !== 'string') return false;
  if (lang === 'en') return false;
  if (text.trim() === '') return false;
  // Don't translate URLs, emails, or special strings
  if (text.includes('@') || text.includes('http') || text.startsWith('#')) return false;
  return true;
};

export const TranslatedText = ({ 
  children, 
  style, 
  usePaper = false,
  ...props 
}) => {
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
        console.log('[TranslatedText] Translating:', children, 'to', lang);
        const translated = await translateText(children, lang, 'en');
        console.log('[TranslatedText] Translation result:', translated);
        
        if (translated && translated !== children && translated.trim() !== '') {
          translationCache[cacheKey] = translated;
          setTranslatedText(translated);
        } else {
          setTranslatedText(children);
        }
      } catch (error) {
        console.warn('[TranslatedText] Translation error:', error);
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

// Export as default Text replacement
export default TranslatedText;

