export { parseVaultPayload } from '#features/user-settings/model/parse-vault-payload';
export { VaultDecryptionError } from '#features/user-settings/model/vault-decryption-error';
export { VaultPayloadError } from '#features/user-settings/model/vault-payload-error';
export type { VaultPayload } from '#features/user-settings/model/vault-payload';
export { digestVaultRecords } from '#features/user-settings/api/digest-vault-records';
export {
  createVaultPayload,
  serializeVaultPayload,
} from '#features/user-settings/model/vault-payload';
export { isVaultPayload } from '#features/user-settings/model/vault-payload';
export { createValidatedVaultPayload } from '#features/user-settings/model/create-validated-vault-payload';
export type {
  DecryptedVaultPayload,
  LegacyVaultPayload,
  VaultRecords,
} from '#features/user-settings/model/vault-payload';
export { restoreVaultPayload } from '#features/user-settings/ui/hooks/restore-vault-payload';
export { captureVaultRestoreScope } from '#features/user-settings/ui/hooks/capture-vault-restore-scope';
export { createVaultRestorePlan } from '#features/user-settings/model/create-vault-restore-plan';
export {
  MAX_ENCRYPTED_VAULT_LENGTH,
  MAX_PLAINTEXT_VAULT_LENGTH,
} from '#features/user-settings/model/vault-limits';
export { isPasswordFormValid } from '#features/user-settings/model/is-password-form-valid';
export { validateDisplayName } from '#features/user-settings/model/validate-display-name';
export type { DisplayNameError } from '#features/user-settings/model/validate-display-name/display-name-error';
export { validatePasswordForm } from '#features/user-settings/model/validate-password-form';
export { computeVaultStatus } from '#features/user-settings/model/compute-vault-status';
export { estimateSizeKb } from '#features/user-settings/model/estimate-size-kb';
export { formatSyncDate } from '#features/user-settings/model/format-sync-date';
export type { DataStats } from '#features/user-settings/model/types/data-stats';
export type { PasswordFormValues } from '#features/user-settings/model/types/password-form-values';
export type { PasswordValidationRules } from '#features/user-settings/model/types/password-validation-rules';
export type { PreferencesValues } from '#features/user-settings/model/types/preferences-values';
export type { ProfileData } from '#features/user-settings/model/types/profile-data';
export type { UserRole } from '#features/user-settings/model/types/user-role';
export type { VaultInfo } from '#features/user-settings/model/types/vault-info';
export type { VaultCollectionBridge } from '#features/user-settings/model/vault-collection-bridge';
export type { RestorableVaultPayload } from '#features/user-settings/model/vault-payload';
export type { VaultSyncStatus } from '#features/user-settings/model/types/vault-sync-status';
export { usePreferencesStore } from '#features/user-settings/store/usePreferencesStore';
export { useProfileQuery } from '#features/user-settings/api/useProfileQuery';
export { ConfirmDialog } from '#features/user-settings/ui/ConfirmDialog';
export { DangerSection } from '#features/user-settings/ui/DangerSection';
export { PreferencesSection } from '#features/user-settings/ui/PreferencesSection';
export { ProfileSection } from '#features/user-settings/ui/ProfileSection';
export { RestoreOnLoginGuard } from '#features/user-settings/ui/RestoreOnLoginGuard';
export { SecuritySection } from '#features/user-settings/ui/SecuritySection';
export { UserMenu } from '#features/user-settings/ui/UserMenu';
export { useUserMenu } from '#features/user-settings/ui/hooks/useUserMenu';
export { VaultSection } from '#features/user-settings/ui/VaultSection';
