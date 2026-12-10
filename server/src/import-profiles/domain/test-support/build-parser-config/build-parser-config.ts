import { ParserConfig } from '@import-profiles/domain/value-objects/parser-config';

export const buildParserConfig = (): ParserConfig =>
  new ParserConfig(',', true, 'YYYY-MM-DD', 'utf-8');
