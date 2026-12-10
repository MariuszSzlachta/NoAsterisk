export interface CsvParseOptions {
  readonly delimiter: string;
  readonly header: boolean;
  readonly skipEmptyLines: boolean;
}

export interface CsvParseResult<TRow> {
  readonly data: readonly TRow[];
  readonly meta: { readonly fields?: readonly string[] };
  readonly errors: ReadonlyArray<{
    readonly type: string;
    readonly row?: number;
  }>;
}
