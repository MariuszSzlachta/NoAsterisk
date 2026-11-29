import { useTranslation } from 'react-i18next';

import { Button } from '#shared/ui/Button';

export const ConnectionErrorScreen = ({
  onRetry,
  network = true,
}: {
  readonly onRetry: () => void;
  readonly network?: boolean;
}): React.JSX.Element => {
  const { t } = useTranslation();
  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-4">
      <section className="w-full max-w-md rounded-2xl border border-border bg-surface p-8">
        <h1 className="text-xl font-semibold text-foreground">
          {t('connectionError.title')}
        </h1>
        <p role="alert" className="mt-3 text-sm text-muted-foreground">
          {t(
            network
              ? 'connectionError.description'
              : 'connectionError.profileFailed',
          )}
        </p>
        <Button type="button" className="mt-6 w-full" onClick={onRetry}>
          {t('connectionError.retry')}
        </Button>
      </section>
    </main>
  );
};
