import { useTranslation } from 'react-i18next';
import type { StoredTransaction } from '#model/transaction';

import { demoSeedSchema } from '#features/admin/model/demoSeedSchema';
import { useDemoTransactionsTab } from '#features/admin/ui/hooks/useDemoTransactionsTab';
import { Button } from '#shared/ui/Button';
import { Card } from '#shared/ui/Card';
import { Input } from '#shared/ui/Input';
import { Select } from '#shared/ui/Select';

interface DemoTransactionsTabProps {
  readonly saveTransactions: (
    transactions: ReadonlyArray<StoredTransaction>,
  ) => Promise<void>;
}

export const DemoTransactionsTab = ({
  saveTransactions,
}: DemoTransactionsTabProps): React.JSX.Element => {
  const { t } = useTranslation();
  const {
    month,
    year,
    count,
    monthOptions,
    status,
    canSubmit,
    changeMonth,
    changeYear,
    changeCount,
    submit,
  } = useDemoTransactionsTab(saveTransactions);

  return (
    <Card className="max-w-xl">
      <h2 className="text-sm font-semibold text-foreground">
        {t('admin.demo.title')}
      </h2>
      <p className="mt-1 text-sm text-muted-foreground">
        {t('admin.demo.description')}
      </p>
      <form className="mt-4 flex flex-col gap-4" onSubmit={submit}>
        <fieldset
          disabled={status.kind === 'saving'}
          className="grid gap-3 sm:grid-cols-3"
        >
          <div className="flex flex-col gap-1.5">
            <label
              id="demo-month-label"
              htmlFor="demo-month"
              className="text-xs font-medium text-muted-foreground"
            >
              {t('admin.demo.month')}
            </label>
            <Select
              id="demo-month"
              aria-labelledby="demo-month-label"
              value={month}
              options={monthOptions}
              onChange={changeMonth}
            />
          </div>
          <Input
            label={t('admin.demo.year')}
            type="number"
            min={demoSeedSchema.shape.year.minValue ?? undefined}
            max={demoSeedSchema.shape.year.maxValue ?? undefined}
            required
            value={year}
            onChange={changeYear}
          />
          <Input
            label={t('admin.demo.count')}
            type="number"
            min={demoSeedSchema.shape.count.minValue ?? undefined}
            max={demoSeedSchema.shape.count.maxValue ?? undefined}
            required
            value={count}
            onChange={changeCount}
          />
        </fieldset>
        <Button type="submit" className="self-start" disabled={!canSubmit}>
          {t(
            status.kind === 'saving'
              ? 'admin.demo.saving'
              : 'admin.demo.generate',
          )}
        </Button>
        {status.kind === 'success' && (
          <p role="status" className="text-sm text-income">
            {t('admin.demo.success', { count: status.count })}
          </p>
        )}
        {status.kind === 'error' && (
          <p role="alert" className="text-sm text-expense">
            {t('admin.demo.error')}
          </p>
        )}
      </form>
    </Card>
  );
};
