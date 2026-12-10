import { Navigate, Outlet } from 'react-router-dom';

import { AppShellSkeleton } from '#app/layouts/AppShell/AppShellSkeleton';
import { ConnectionErrorScreen } from '#app/routing/ConnectionErrorScreen/ConnectionErrorScreen';
import { useAuthBootstrap } from '#app/routing/useAuthBootstrap';

export const RequireAuth = (): React.JSX.Element => {
  const { isAuthenticated, isBootstrapped, connectionError, retry } =
    useAuthBootstrap();

  if (!isBootstrapped) {
    return <AppShellSkeleton />;
  }

  if (connectionError && !isAuthenticated) {
    return <ConnectionErrorScreen onRetry={retry} />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
};
