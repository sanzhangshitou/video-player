import AsyncStorage from '@react-native-async-storage/async-storage';
import { isLanguageCode } from './languages';
import type { LanguageCode } from './languages';

const LANGUAGE_STORAGE_KEY = '@noir/language';

export async function loadSavedLanguage(): Promise<LanguageCode | null> {
  try {
    const saved = await AsyncStorage.getItem(LANGUAGE_STORAGE_KEY);
    return saved && isLanguageCode(saved) ? saved : null;
  } catch (e) {
    console.warn('[i18n] Failed to load saved language:', e);
    return null;
  }
}

export async function saveLanguage(code: LanguageCode): Promise<void> {
  try {
    await AsyncStorage.setItem(LANGUAGE_STORAGE_KEY, code);
  } catch (e) {
    console.warn('[i18n] Failed to save language:', e);
  }
}
