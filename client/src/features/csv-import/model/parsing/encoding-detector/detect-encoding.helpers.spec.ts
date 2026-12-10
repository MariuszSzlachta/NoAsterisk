import { describe, expect, it } from 'vitest';

import { normalizeEncoding } from '#features/csv-import/model/parsing/encoding-detector/helpers/normalize-encoding';

describe('normalizeEncoding', () => {
  it.each([
    ['windows-1250', 'windows-1250'],
    ['Windows-1250', 'windows-1250'],
    ['WINDOWS_1250', 'windows-1250'],
    ['windows1250', 'windows-1250'],
    ['cp1250', 'windows-1250'],
  ])('normalizes "%s" → "%s" (windows-1250 variants)', (input, expected) => {
    expect(normalizeEncoding(input)).toBe(expected);
  });

  it.each([
    ['windows-1252', 'windows-1250'],
    ['Windows_1252', 'windows-1250'],
  ])(
    'normalizes "%s" → "%s" (windows-1252 mapped to windows-1250 for PL)',
    (input, expected) => {
      expect(normalizeEncoding(input)).toBe(expected);
    },
  );

  it.each([
    ['utf-8', 'utf-8'],
    ['UTF-8', 'utf-8'],
    ['UTF_8', 'utf-8'],
    ['utf8', 'utf-8'],
  ])('normalizes "%s" → "%s" (utf-8 variants)', (input, expected) => {
    expect(normalizeEncoding(input)).toBe(expected);
  });

  it.each([
    ['iso-8859-2', 'iso-8859-2'],
    ['ISO-8859-2', 'iso-8859-2'],
    ['ISO_8859_2', 'iso-8859-2'],
    ['latin2', 'iso-8859-2'],
  ])('normalizes "%s" → "%s" (iso-8859-2 variants)', (input, expected) => {
    expect(normalizeEncoding(input)).toBe(expected);
  });

  it.each([
    ['ascii', 'utf-8'],
    ['ASCII', 'utf-8'],
    ['US-ASCII', 'utf-8'],
    ['us_ascii', 'utf-8'],
  ])(
    'normalizes "%s" → "%s" (ascii variants mapped to utf-8)',
    (input, expected) => {
      expect(normalizeEncoding(input)).toBe(expected);
    },
  );

  it('returns lowercased input for unknown encoding', () => {
    expect(normalizeEncoding('KOI8-R')).toBe('koi8-r');
  });
});
