export class NetworkError extends Error {
  // Fetch may reject with any JavaScript value; preserve that original cause.
  override get name(): string {
    return 'NetworkError';
  }

  constructor(cause: ErrorOptions['cause']) {
    super('Unable to reach the server', { cause });
  }
}
