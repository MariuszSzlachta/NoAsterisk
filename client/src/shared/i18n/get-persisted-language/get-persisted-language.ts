import { isJsonObject } from '#shared/lib/is-json-object';
import { parseJsonValue } from '#shared/lib/parse-json-value';

export const getPersistedLanguage = (): string => {
  try {
    const stored = localStorage.getItem('budget-preferences');
    if (stored) {
      const parsed = parseJsonValue(stored);
      if (
        isJsonObject(parsed) &&
        'state' in parsed &&
        typeof parsed.state === 'object' &&
        parsed.state !== null &&
        !Array.isArray(parsed.state) &&
        'language' in parsed.state &&
        typeof parsed.state.language === 'string'
      ) {
        return parsed.state.language;
      }
    }
  } catch {
    // Ignore parse errors and fall back to the default language.
  }

  return 'pl';
};
