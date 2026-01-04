// Script to fix react-native-translator papago languageCode bug
const fs = require('fs');
const path = require('path');

const papagoDir = path.join(
  __dirname,
  '..',
  'node_modules',
  'react-native-translator',
  'dist',
  'translators',
  'papago'
);

const papagoLanguageCodePath = path.join(papagoDir, 'languageCode.js');
const papagoIndexPath = path.join(papagoDir, 'index.js');

const languageCodesContent = `// Language codes for Papago (fix for missing file bug)
// Using same codes as Google translator since we're using Google type
const lanaugeCodes = [
    'af', 'ga', 'sq', 'it', 'ar', 'ja', 'az', 'kn', 'eu', 'ko', 'bn', 'la', 'be', 'lv', 'bg', 'lt',
    'ca', 'mk', 'zh-CN', 'ms', 'zh-TW', 'mt', 'hr', 'no', 'cs', 'fa', 'da', 'pl', 'nl', 'pt', 'en',
    'ro', 'eo', 'ru', 'et', 'sr', 'tl', 'sk', 'fi', 'sl', 'fr', 'es', 'gl', 'sw', 'ka', 'sv', 'de',
    'ta', 'el', 'te', 'gu', 'th', 'ht', 'tr', 'iw', 'uk', 'hi', 'ur', 'hu', 'vi', 'is', 'cy', 'id', 'yi'
];
module.exports = lanaugeCodes;`;

const papagoIndexContent = `// Patched papago translator - bypassed to prevent import errors
// This translator is disabled and will fallback to Google
import Translator from '../../classes/translator';

// Create a dummy language codes array to prevent import errors
const lanaugeCodes = ['en', 'ar', 'hi', 'fr', 'es', 'de', 'ja', 'ko', 'ru', 'tr', 'ur', 'zh-TW', 'it', 'pt', 'nl', 'id', 'vi', 'th'];

// Create a dummy translator that will never be used
const papagoTranslator = new Translator({
    lanaugeCodes,
    selector: '#txtTarget',
    toUrl: (from, to, value) => \`https://papago.naver.com/?sk=\${from}&tk=\${to}&hn=0&st=\${encodeURI(value)}\`,
}, {
    userAgent: 'Mozilla/5.0 (X11; U; Linux i686; en-US; rv:1.9.0.4) Gecko/20100101 Firefox/4.0',
});

export default papagoTranslator;`;

try {
  // Create directory if it doesn't exist
  if (!fs.existsSync(papagoDir)) {
    fs.mkdirSync(papagoDir, { recursive: true });
    console.log('✅ Created papago translator directory');
  }
  
  // Create or update the languageCode.js file
  if (!fs.existsSync(papagoLanguageCodePath) || fs.readFileSync(papagoLanguageCodePath, 'utf8').trim() === '') {
    fs.writeFileSync(papagoLanguageCodePath, languageCodesContent);
    console.log('✅ Fixed react-native-translator papago languageCode.js');
  } else {
    console.log('✅ react-native-translator papago languageCode.js already exists');
  }
  
  // Patch the index.js to not require languageCode import
  if (fs.existsSync(papagoIndexPath)) {
    fs.writeFileSync(papagoIndexPath, papagoIndexContent);
    console.log('✅ Patched react-native-translator papago index.js');
  }
} catch (error) {
  console.error('❌ Error fixing translator:', error);
  process.exit(1);
}
