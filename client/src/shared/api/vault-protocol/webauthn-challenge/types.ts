export interface ChallengeResponse {
  readonly challenge: string;
  readonly expiresAt: string;
  readonly type: 'authentication';
  readonly userVerification: 'required';
}

export interface AuthenticationChallengeRecord {
  readonly encoded: string;
  readonly bytes: Uint8Array<ArrayBuffer>;
}
