export interface StoredWebauthnCredential {
  readonly id: string;
  readonly userId: string;
  readonly credentialId: string;
  readonly publicKey: Uint8Array<ArrayBuffer>;
  readonly counter: number;
  readonly transports: ReadonlyArray<string>;
  readonly supportsPrf: boolean;
  readonly credentialDeviceType?: 'singleDevice' | 'multiDevice';
  readonly credentialBackedUp?: boolean;
  readonly revokedAt?: Date;
}

export interface CreateWebauthnCredential {
  readonly userId: string;
  readonly credentialId: string;
  readonly publicKey: Uint8Array<ArrayBuffer>;
  readonly counter: number;
  readonly transports: ReadonlyArray<string>;
  readonly supportsPrf: boolean;
  readonly credentialDeviceType?: 'singleDevice' | 'multiDevice';
  readonly credentialBackedUp?: boolean;
}
