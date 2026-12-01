import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { VAULT_CHECKPOINT_MAX_BYTES } from '#features/user-settings/model/vault-checkpoint-qr';
import { useVaultCheckpointRecovery } from '#features/user-settings/ui/hooks/useVaultCheckpointRecovery';
import { Button } from '#shared/ui/Button';
import { Card, CardHeader } from '#shared/ui/Card';
import { TrustedDeviceQrScanner } from '#shared/ui/TrustedDeviceQrScanner';

interface VaultCheckpointRecoveryProps {
  readonly required: boolean;
  readonly disabled: boolean;
  readonly onRestored: () => void;
}

export const VaultCheckpointRecovery = ({
  required,
  disabled,
  onRestored,
}: VaultCheckpointRecoveryProps): React.JSX.Element => {
  const { t } = useTranslation();
  const {
    phase,
    error,
    startRecovery,
    startSharing,
    submitCode,
    exportLocalChanges,
    restore,
    cancel,
  } = useVaultCheckpointRecovery(onRestored);
  const [isScanning, setScanning] = useState(false);
  const [scanFailed, setScanFailed] = useState(false);
  const [input, setInput] = useState('');
  const resetInput = (): void => {
    setScanning(false);
    setScanFailed(false);
    setInput('');
  };
  const submit = (value: string): void => {
    resetInput();
    submitCode(value);
  };
  const handleStartRecovery = (): void => {
    resetInput();
    startRecovery();
  };
  const handleStartSharing = (): void => {
    resetInput();
    startSharing();
  };
  const handleToggleScanner = (): void => {
    setScanFailed(false);
    setScanning(!isScanning);
  };
  const handleCancel = (): void => {
    resetInput();
    cancel();
  };
  const code =
    phase.kind === 'request'
      ? phase.pending.code
      : phase.kind === 'shared'
        ? phase.code
        : undefined;
  const acceptsInput = phase.kind === 'request' || phase.kind === 'sharing';

  return (
    <Card>
      <CardHeader
        title={t('settings.vault.checkpoint.title')}
        subtitle={t('settings.vault.checkpoint.description')}
      />
      <div className="space-y-3 text-sm">
        {phase.kind === 'idle' && (
          <div className="flex flex-wrap gap-2">
            {required && (
              <Button disabled={disabled} onClick={handleStartRecovery}>
                {t('settings.vault.checkpoint.start')}
              </Button>
            )}
            <Button
              variant="secondary"
              disabled={disabled}
              onClick={handleStartSharing}
            >
              {t('settings.vault.checkpoint.share')}
            </Button>
          </div>
        )}
        {phase.kind === 'request' && (
          <p>{t('settings.vault.checkpoint.requestInstructions')}</p>
        )}
        {phase.kind === 'sharing' && (
          <p>{t('settings.vault.checkpoint.shareInstructions')}</p>
        )}
        {phase.kind === 'shared' && (
          <p>{t('settings.vault.checkpoint.responseInstructions')}</p>
        )}
        {code !== undefined && (
          <div className="space-y-2">
            <img
              className="h-auto w-full max-w-64 rounded-md"
              width={384}
              height={384}
              src={code.imageUrl}
              alt={t(
                phase.kind === 'request'
                  ? 'settings.vault.checkpoint.requestQr'
                  : 'settings.vault.checkpoint.responseQr',
              )}
            />
            <details>
              <summary className="cursor-pointer text-muted-foreground">
                {t('settings.vault.checkpoint.textCode')}
              </summary>
              <textarea
                className="mt-2 w-full rounded-md border border-border bg-surface-2 p-2 text-xs"
                readOnly
                value={code.text}
                aria-label={t('settings.vault.checkpoint.textCode')}
              />
            </details>
          </div>
        )}
        {acceptsInput && (
          <div className="max-w-sm space-y-2">
            {isScanning && (
              <TrustedDeviceQrScanner
                active
                onScan={submit}
                onError={() => {
                  setScanning(false);
                  setScanFailed(true);
                }}
              />
            )}
            {scanFailed && (
              <p role="alert" className="text-destructive">
                {t('settings.vault.checkpoint.cameraUnavailable')}
              </p>
            )}
            <Button variant="secondary" onClick={handleToggleScanner}>
              {t(
                isScanning
                  ? 'settings.vault.checkpoint.stopCamera'
                  : 'settings.vault.checkpoint.scan',
              )}
            </Button>
            <form
              className="space-y-2"
              onSubmit={(event) => {
                event.preventDefault();
                submit(input);
              }}
            >
              <label className="block text-muted-foreground">
                {t('settings.vault.checkpoint.enterCode')}
                <textarea
                  className="mt-1 block w-full rounded-md border border-border bg-surface-2 p-2 text-xs"
                  rows={2}
                  maxLength={VAULT_CHECKPOINT_MAX_BYTES}
                  value={input}
                  onChange={(event) => setInput(event.currentTarget.value)}
                />
              </label>
              <Button
                type="submit"
                variant="secondary"
                disabled={input.length === 0}
              >
                {t('settings.vault.checkpoint.useCode')}
              </Button>
            </form>
          </div>
        )}
        {phase.kind === 'review' && (
          <div className="space-y-2">
            <p>
              {t('settings.vault.checkpoint.confirm', {
                revision: phase.response.revision,
              })}
            </p>
            {phase.pending.isDirty && (
              <>
                <p>{t('settings.vault.checkpoint.exportFirst')}</p>
                <Button variant="secondary" onClick={exportLocalChanges}>
                  {t('settings.vault.checkpoint.export')}
                </Button>
              </>
            )}
            <Button
              onClick={restore}
              disabled={disabled || (phase.pending.isDirty && !phase.exported)}
            >
              {t('settings.vault.checkpoint.restore')}
            </Button>
          </div>
        )}
        {(phase.kind === 'generating' || phase.kind === 'restoring') && (
          <p role="status">{t('settings.vault.checkpoint.working')}</p>
        )}
        {phase.kind !== 'idle' && (
          <Button variant="secondary" onClick={handleCancel}>
            {t('settings.vault.checkpoint.cancel')}
          </Button>
        )}
        {error !== undefined && (
          <p role="alert" className="text-destructive">
            {t(
              error === 'expired'
                ? 'settings.vault.checkpoint.expired'
                : 'settings.vault.checkpoint.failed',
            )}
          </p>
        )}
      </div>
    </Card>
  );
};
