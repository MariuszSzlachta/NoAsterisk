import { useEffect, useRef, useState } from 'react';

import { encryptedPersistence } from '#shared/adapters/persistence';
import { passkeyUnlockHandoff } from '#shared/adapters/webauthn/passkey-unlock-handoff';
import { authTokens } from '#shared/api/auth-tokens';

type LogoutStatus = 'working' | 'done' | 'failed';

export const LogoutPage = (): React.JSX.Element => {
  const started = useRef(false);
  const [status, setStatus] = useState<LogoutStatus>('working');

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    let mounted = true;

    void (async () => {
      let succeeded = false;
      try {
        const refresh = await fetch('/api/auth/refresh', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          cache: 'no-store',
          body: '{}',
        });
        if (!refresh.ok) throw new Error('Session refresh failed');
        const body: unknown = await refresh.json();
        if (
          typeof body !== 'object' ||
          body === null ||
          !('accessToken' in body) ||
          typeof body.accessToken !== 'string'
        )
          throw new Error('Session refresh returned no access token');

        const response = await fetch('/api/users/me/logout', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${body.accessToken}`,
          },
          credentials: 'include',
          cache: 'no-store',
          body: '{}',
        });
        if (!response.ok) throw new Error('Server logout failed');
        succeeded = true;
      } catch {
        succeeded = false;
      } finally {
        try {
          encryptedPersistence.lock();
        } catch {
          // Continue clearing the browser session even if vault locking fails.
        }
        passkeyUnlockHandoff.clear();
        authTokens.clear();
        if (mounted) setStatus(succeeded ? 'done' : 'failed');
      }
    })();

    return () => {
      mounted = false;
    };
  }, []);

  const message =
    status === 'working'
      ? 'Wylogowywanie…'
      : status === 'done'
        ? 'Wylogowano z tej przeglądarki.'
        : 'Sesja lokalna została wyczyszczona. Nie udało się potwierdzić wylogowania na serwerze.';

  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-4 text-foreground">
      <section className="w-full max-w-md rounded-xl border border-border bg-surface p-8 shadow-sm">
        <p className="text-xs font-semibold tracking-[0.24em] text-primary">
          NOASTERISK
        </p>
        <h1 className="mt-4 text-2xl font-semibold">Wylogowanie</h1>
        <p className="mt-3 text-sm text-subtle" role="status" aria-live="polite">
          {message}
        </p>
        {status !== 'working' && (
          <a className="mt-6 inline-block text-sm text-primary underline" href="/login">
            Przejdź do logowania
          </a>
        )}
      </section>
    </main>
  );
};
