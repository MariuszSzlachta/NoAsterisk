import { useCallback, useMemo, useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';

import {
  SelectionToolbar,
  type SelectionAction,
} from '#shared/ui/SelectionToolbar';

const noop = (): void => {};

const meta: Meta = {
  title: 'shared/ui/SelectionToolbar',
};

export default meta;
type Story = StoryObj;

const ShowcaseRender = (): React.JSX.Element => {
  const [count, setCount] = useState(3);
  const clear = useCallback((): void => {
    setCount(0);
  }, []);
  const increment = useCallback((): void => {
    setCount((currentCount) => currentCount + 1);
  }, []);
  const actions = useMemo(
    () =>
      [
        { label: 'Zmień kategorię', onClick: noop },
        { label: 'Eksportuj', onClick: noop },
        { label: 'Archiwizuj', onClick: noop, disabled: true },
        { label: 'Usuń', onClick: noop, variant: 'danger' },
      ] satisfies readonly SelectionAction[],
    [],
  );

  return (
    <div className="flex flex-col items-center gap-4 p-8">
      <div className="flex gap-2">
        <button
          className="rounded-md bg-surface-3 px-3 py-1.5 text-xs text-foreground"
          onClick={increment}
        >
          + Zaznacz
        </button>
        <button
          className="rounded-md bg-surface-3 px-3 py-1.5 text-xs text-foreground"
          onClick={clear}
        >
          Wyczyść
        </button>
      </div>
      <p className="text-xs text-muted-foreground">Zaznaczono: {count}</p>
      <SelectionToolbar count={count} onClear={clear} actions={actions} />
    </div>
  );
};

export const Showcase: Story = {
  render: () => <ShowcaseRender />,
};
