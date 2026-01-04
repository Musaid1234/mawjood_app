// Custom Text component that automatically translates
// This replaces Text from react-native and react-native-paper
import React, { useState, useEffect } from 'react';
import { Text as RNText, TextProps as RNTextProps, StyleProp, TextStyle } from 'react-native';
import { Text as PaperText } from 'react-native-paper';
import { TranslationContext } from '../TranslationWrapper';
import { translateText } from '../../services/translationService';

// Global cache shared across all instances
const translationCache: { [key: string]: string } = {};

// Helper to determine if we should translate
const shouldTranslate = (text: any, lang: string): boolean => {
  if (!text || typeof text !== 'string') return false;
  if (lang === 'en') return false;
  if (text.trim() === '') return false;
  // Don't translate URLs, emails, numbers, or special strings
  if (text.includes('@') || text.includes('http') || text.startsWith('#') || /^\d+$/.test(text)) return false;
  // Don't translate very short strings (likely icons or symbols)
  if (text.length < 2) return false;
  return true;
};

interface TextProps extends RNTextProps {
  children?: React.ReactNode;
  style?: StyleProp<TextStyle>;
  className?: string;
  usePaper?: boolean;
  variant?: 'displayLarge' | 'displayMedium' | 'displaySmall' | 'headlineLarge' | 'headlineMedium' | 'headlineSmall' | 'titleLarge' | 'titleMedium' | 'titleSmall' | 'bodyLarge' | 'bodyMedium' | 'bodySmall' | 'labelLarge' | 'labelMedium' | 'labelSmall';
}

export const Text: React.FC<TextProps> = ({ 
  children, 
  style, 
  className,
  usePaper = false,
  variant,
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
        const translated = await translateText(String(children), lang, 'en');
        
        if (translated && translated !== children && translated.trim() !== '') {
          translationCache[cacheKey] = translated;
          setTranslatedText(translated);
        } else {
          setTranslatedText(children);
        }
      } catch (error) {
        console.warn('[Text] Translation error:', error);
        setTranslatedText(children);
      }
    };

    translate();
  }, [children, context?.currentLanguage, context?.isReady]);

  // Auto-detect if we should use Paper Text based on variant prop
  const shouldUsePaper = usePaper || !!variant;
  const TextComponent = shouldUsePaper ? PaperText : RNText;
  
  // Prepare props for PaperText
  const paperProps = shouldUsePaper && variant ? { variant } : {};
  
  return (
    <TextComponent 
      style={style} 
      className={className} 
      {...paperProps}
      {...props}
    >
      {translatedText}
    </TextComponent>
  );
};

export default Text;

