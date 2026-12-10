export interface ServerShareResponse {
  readonly serverShare: string;
  readonly expiresAt: string;
}

export interface ServerShareContract {
  readonly byteLength: number;
  readonly base64Length: number;
}
