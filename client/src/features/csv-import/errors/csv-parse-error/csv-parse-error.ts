export class CsvParseError extends Error {
  readonly code: string;

  override get name(): string {
    return 'CsvParseError';
  }

  constructor(message: string, code: string) {
    super(message);
    this.code = code;
  }
}
