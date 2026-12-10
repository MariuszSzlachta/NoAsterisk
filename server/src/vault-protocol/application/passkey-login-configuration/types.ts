export interface PasskeyLoginConfiguration {
  readonly deviceId: string;
  getOrigin(): string;
  getRpId(): string;
}
