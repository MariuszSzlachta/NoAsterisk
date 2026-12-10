export interface BulkImportCommand {
  readonly type: string;
  readonly values: readonly string[];
}
