import type { JsonValue } from '#shared/types/json-value';

export class ApiError extends Error {
  readonly status: number;
  readonly body: JsonValue | undefined;
  readonly code?: string;

  override get name(): string {
    return 'ApiError';
  }

  constructor(message: string, status: number, body?: JsonValue) {
    super(message);
    this.status = status;
    this.body = body;
    this.code =
      typeof body === 'object' &&
      body !== null &&
      'code' in body &&
      typeof body.code === 'string'
        ? body.code
        : undefined;
  }
}
