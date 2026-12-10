import { useLoaderData } from 'react-router-dom';

type LogoutStatus = 'done' | 'failed';

export const LogoutPage = (): React.JSX.Element => {
  const status = useLoaderData<LogoutStatus>();

  const messageByStatus = {
    done: 'Wylogowano z tej przeglądarki.',
    failed:
      'Sesja lokalna została wyczyszczona. Nie udało się potwierdzić wylogowania na serwerze.',
  } satisfies Record<LogoutStatus, string>;
  const message = messageByStatus[status];

  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-4 text-foreground">
      <section className="w-full max-w-md rounded-xl border border-border bg-surface p-8 shadow-sm">
        <p className="text-xs font-semibold tracking-[0.24em] text-primary">
          NOASTERISK
        </p>
        <h1 className="mt-4 text-2xl font-semibold">Wylogowanie</h1>
        <p
          className="mt-3 text-sm text-subtle"
          role="status"
          aria-live="polite"
        >
          {message}
        </p>
        <a
          className="mt-6 inline-block text-sm text-primary underline"
          href="/login"
        >
          Przejdź do logowania
        </a>
      </section>
    </main>
  );
};
