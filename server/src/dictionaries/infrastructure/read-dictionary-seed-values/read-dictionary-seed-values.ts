import { readFileSync } from 'fs';
import { parseJsonValue } from '@shared/application/parse-json-value';
import { z } from 'zod';

export const readDictionarySeedValues = (
  filePath: string,
): readonly string[] | undefined => {
  try {
    const raw = readFileSync(filePath, 'utf-8');
    const parsed = parseJsonValue(raw);
    return z.array(z.string()).parse(parsed);
  } catch {
    return undefined;
  }
};
