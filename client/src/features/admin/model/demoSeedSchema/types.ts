import type { z } from 'zod';

import type { demoSeedSchema } from '#features/admin/model/demoSeedSchema';

export type DemoSeedInput = z.infer<typeof demoSeedSchema>;
