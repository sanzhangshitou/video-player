import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import { getLocales } from 'react-native-localize';
import { en, zhHans, zhHant, ja, ko } from './resources';
import { isLanguageCode } from './languages';
import type { LanguageCode } from './languages';

const resources = {
  en: { translation: en },
  'zh-Hans': { translation: zhHans },
  'zh-Hant': { translation: zhHant },
  ja: { translation: ja },
  ko: { translation: ko },
};

function getBestLanguage(): LanguageCode {
  try {
    const locales = getLocales();
    for (const locale of locales) {
      const tag = locale.languageTag;
      if (isLanguageCode(tag)) {
        return tag;
      }
      const lang = locale.languageCode;
      if (lang === 'zh') {
        return tag.includes('Hant') ? 'zh-Hant' : 'zh-Hans';
      }
      if (isLanguageCode(lang)) {
        return lang;
      }
    }
  } catch (e) {
    console.warn(
      '[i18n] Failed to detect device language, falling back to zh-Hans:',
      e,
    );
  }
  return 'zh-Hans';
}

export function setLanguage(code: LanguageCode): Promise<void> {
  return i18n.changeLanguage(code).then(() => undefined);
}

i18n.use(initReactI18next).init({
  compatibilityJSON: 'v4',
  resources,
  lng: getBestLanguage(),
  fallbackLng: 'zh-Hans',
  interpolation: {
    escapeValue: false,
  },
  react: {
    useSuspense: false,
  },
});

export default i18n;
