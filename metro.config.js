const {getDefaultConfig, mergeConfig} = require('@react-native/metro-config');
const path = require('path');
const fs = require('fs');

// Fix for react-native-translator papago languageCode bug
const papagoLanguageCodePath = path.join(__dirname, 'node_modules', 'react-native-translator', 'dist', 'translators', 'papago', 'languageCode.js');
if (!fs.existsSync(papagoLanguageCodePath) || fs.statSync(papagoLanguageCodePath).size === 0) {
  const papagoDir = path.dirname(papagoLanguageCodePath);
  if (!fs.existsSync(papagoDir)) {
    fs.mkdirSync(papagoDir, { recursive: true });
  }
  const languageCodesContent = `// Language codes for Papago (fix for missing file bug)
// Using same codes as Google translator since we're using Google type
const lanaugeCodes = [
    'af', 'ga', 'sq', 'it', 'ar', 'ja', 'az', 'kn', 'eu', 'ko', 'bn', 'la', 'be', 'lv', 'bg', 'lt',
    'ca', 'mk', 'zh-CN', 'ms', 'zh-TW', 'mt', 'hr', 'no', 'cs', 'fa', 'da', 'pl', 'nl', 'pt', 'en',
    'ro', 'eo', 'ru', 'et', 'sr', 'tl', 'sk', 'fi', 'sl', 'fr', 'es', 'gl', 'sw', 'ka', 'sv', 'de',
    'ta', 'el', 'te', 'gu', 'th', 'ht', 'tr', 'iw', 'uk', 'hi', 'ur', 'hu', 'vi', 'is', 'cy', 'id', 'yi'
];
module.exports = lanaugeCodes;`;
  fs.writeFileSync(papagoLanguageCodePath, languageCodesContent);
}

/**
 * Metro configuration
 * https://reactnative.dev/docs/metro
 *
 * @type {import('@react-native/metro-config').MetroConfig}
 */
const config = {};

module.exports = mergeConfig(getDefaultConfig(__dirname), config);
