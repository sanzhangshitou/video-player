export type LanguageCode = 'zh-Hans' | 'zh-Hant' | 'en' | 'ja' | 'ko';

export interface LanguageOption {
  code: LanguageCode;
  label: string;
}

export const LANGUAGE_OPTIONS: LanguageOption[] = [
  { code: 'zh-Hans', label: '简体中文' },
  { code: 'zh-Hant', label: '繁體中文' },
  { code: 'en', label: 'English' },
  { code: 'ja', label: '日本語' },
  { code: 'ko', label: '한국어' },
];

export function isLanguageCode(value: string): value is LanguageCode {
  return LANGUAGE_OPTIONS.some(option => option.code === value);
}
