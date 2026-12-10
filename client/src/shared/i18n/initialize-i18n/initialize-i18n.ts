import { initReactI18next } from 'react-i18next';

import { getPersistedLanguage } from '#shared/i18n/get-persisted-language';
import { i18n } from '#shared/i18n/i18n-instance';
import en from '#shared/i18n/locales/en.json';
import pl from '#shared/i18n/locales/pl.json';

export const i18nReady = i18n.use(initReactI18next).init({
  resources: {
    pl: { translation: pl },
    en: { translation: en },
  },
  lng: getPersistedLanguage(),
  fallbackLng: 'en',
  interpolation: {
    escapeValue: false,
  },
});
