// services/translationService.js
import axios from 'axios';

// API 1: MyMemory
const translateWithMyMemory = async (text, targetLang, sourceLang = 'en') => {
  try {
    const response = await axios.get('https://api.mymemory.translated.net/get', {
      params: {
        q: text,
        langpair: `${sourceLang}|${targetLang}`,
        de: 'youremail@example.com'
      },
      timeout: 5000
    });
    
    if (response.data.responseStatus === 200 || response.data.responseData) {
      return response.data.responseData.translatedText;
    }
    throw new Error('MyMemory failed');
  } catch (error) {
    throw error;
  }
};

// API 2: Lingva
const translateWithLingva = async (text, targetLang, sourceLang = 'en') => {
  try {
    const url = `https://lingva.ml/api/v1/${sourceLang}/${targetLang}/${encodeURIComponent(text)}`;
    const response = await axios.get(url, { timeout: 5000 });
    
    if (response.data && response.data.translation) {
      return response.data.translation;
    }
    throw new Error('Lingva failed');
  } catch (error) {
    throw error;
  }
};

// API 3: LibreTranslate
const translateWithLibre = async (text, targetLang, sourceLang = 'en') => {
  try {
    const response = await axios.post(
      'https://libretranslate.com/translate',
      {
        q: text,
        source: sourceLang,
        target: targetLang,
        format: 'text',
        api_key: ''
      },
      { timeout: 5000 }
    );
    
    if (response.data && response.data.translatedText) {
      return response.data.translatedText;
    }
    throw new Error('LibreTranslate failed');
  } catch (error) {
    throw error;
  }
};

// API 4: Argos
const translateWithArgos = async (text, targetLang, sourceLang = 'en') => {
  try {
    const response = await axios.post(
      'https://translate.argosopentech.com/translate',
      {
        q: text,
        source: sourceLang,
        target: targetLang,
        format: 'text'
      },
      { timeout: 5000 }
    );
    
    if (response.data && response.data.translatedText) {
      return response.data.translatedText;
    }
    throw new Error('Argos failed');
  } catch (error) {
    throw error;
  }
};

// Main translation with fallback
export const translateText = async (text, targetLang, sourceLang = 'en') => {
  console.log('[TranslationService] translateText called:', { text, targetLang, sourceLang });
  
  if (!text || typeof text !== 'string') {
    console.log('[TranslationService] Invalid text, returning as-is');
    return text;
  }
  
  if (targetLang === sourceLang) {
    console.log('[TranslationService] Same language, returning as-is');
    return text;
  }

  const apis = [
    { name: 'MyMemory', fn: translateWithMyMemory },
    { name: 'Lingva', fn: translateWithLingva },
    { name: 'LibreTranslate', fn: translateWithLibre },
    { name: 'Argos', fn: translateWithArgos }
  ];

  for (const api of apis) {
    try {
      console.log(`[TranslationService] Trying ${api.name}...`);
      const translated = await api.fn(text, targetLang, sourceLang);
      console.log(`[TranslationService] ${api.name} result:`, translated);
      
      if (translated && translated !== text && translated.trim() !== '') {
        console.log(`[TranslationService] Success with ${api.name}:`, translated);
        return translated;
      }
    } catch (error) {
      console.log(`[TranslationService] ${api.name} failed:`, error.message);
      continue;
    }
  }

  console.log('[TranslationService] All APIs failed, returning original text');
  return text;
};

