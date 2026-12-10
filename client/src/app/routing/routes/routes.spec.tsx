import { matchRoutes } from 'react-router-dom';
import { describe, expect, it } from 'vitest';

import { router } from '#app/routing/routes';

const ROUTE_PATHS: ReadonlyArray<string> = [
  '/admin',
  '/admin/rules',
  '/dashboard',
  '/login',
  '/logout',
  '/privacy',
  '/register',
  '/settings',
  '/terms',
];

describe('router', () => {
  it.each(ROUTE_PATHS)('matches the %s route', (path) => {
    expect(matchRoutes(router.routes, path)).not.toBeNull();
  });
});
