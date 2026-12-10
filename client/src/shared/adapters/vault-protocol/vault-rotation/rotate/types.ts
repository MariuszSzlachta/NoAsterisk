export interface RotateVaultInput {
  readonly recoveryCode: string;
  readonly confirmRecoveryCode: (code: string) => Promise<boolean>;
}
