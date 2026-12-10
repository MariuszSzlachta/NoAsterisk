import { demoTransactionDescriptions } from '#features/admin/model/demoTransactionSamples/demoTransactionDescriptions';
import { demoTransactionVariantCount } from '#features/admin/model/demoTransactionSamples/demoTransactionVariantCount';

export const demoTransactionSamples = Array.from(
  { length: demoTransactionVariantCount },
  (_, variant) =>
    demoTransactionDescriptions.map(({ title, amount, variation }) => ({
      title: `[DEMO] ${title}`,
      amount: (amount + variation * variant).toFixed(2),
    })),
).flat();
