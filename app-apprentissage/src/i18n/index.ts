/**
 * Traductions de l'interface (i18next).
 *
 * - fr : langue de référence (complète) ; en : complète.
 * - de / es : prévues ; tant que leurs fichiers n'existent pas, on affiche l'anglais.
 * - Le contenu des leçons est traduit à part (content/<langue>/).
 */
import { getLocales } from 'expo-localization';
import { createInstance } from 'i18next';
import { initReactI18next } from 'react-i18next';

import { BRAND } from '@/config/brand';

import en from './en.json';
import fr from './fr.json';

export const SUPPORTED_LANGUAGES = ['fr', 'en', 'de', 'es'] as const;
export type Language = (typeof SUPPORTED_LANGUAGES)[number];
export type LanguageSetting = Language | 'auto';

export const LANGUAGE_NAMES: Record<Language, string> = { fr: 'Français', en: 'English', de: 'Deutsch', es: 'Español' };

export function deviceLanguage(): Language {
  const code = getLocales()[0]?.languageCode ?? 'fr';
  return (SUPPORTED_LANGUAGES as readonly string[]).includes(code) ? (code as Language) : 'fr';
}

export function resolveLanguage(setting: LanguageSetting): Language {
  return setting === 'auto' ? deviceLanguage() : setting;
}

const i18n = createInstance();

void i18n.use(initReactI18next).init({
  resources: { fr: { translation: fr }, en: { translation: en } },
  lng: deviceLanguage(),
  fallbackLng: { de: ['en'], es: ['en'], default: ['fr'] },
  interpolation: { escapeValue: false, defaultVariables: { mascot: BRAND.mascot, brand: BRAND.name } },
  returnNull: false,
});

export default i18n;
