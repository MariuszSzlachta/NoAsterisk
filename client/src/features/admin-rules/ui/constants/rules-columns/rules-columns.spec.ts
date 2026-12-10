import { expectTypeOf, it } from 'vitest';

import { buildRulesColumns } from '#features/admin-rules/ui/constants/rules-columns';

it('exposes the typed rules-column builder', () => {
  expectTypeOf(buildRulesColumns).toBeFunction();
});
