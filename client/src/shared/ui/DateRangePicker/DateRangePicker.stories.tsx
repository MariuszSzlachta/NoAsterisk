import { useState } from 'react';
import type { DateRange } from 'react-day-picker';
import type { Meta, StoryObj } from '@storybook/react';

import { DateRangePicker } from '#shared/ui/DateRangePicker';
import type { DateRangePreset } from '#shared/ui/DateRangePicker/presets';

const meta: Meta<typeof DateRangePicker> = {
  title: 'shared/ui/DateRangePicker',
  component: DateRangePicker,
};

export default meta;
type Story = StoryObj<typeof DateRangePicker>;

const NO_PRESETS: readonly DateRangePreset[] = [];
const handleDisabledSelection = (): void => {};

const DefaultStory = (): React.JSX.Element => {
  const [selected, setSelected] = useState<DateRange | undefined>(undefined);

  return (
    <div className="flex flex-col gap-4">
      <section>
        <h3 className="mb-3 text-sm font-medium text-muted-foreground">
          Domyślny (z presetami)
        </h3>
        <DateRangePicker selected={selected} onSelect={setSelected} />
        <p className="mt-2 text-xs text-muted-foreground">
          Od: {selected?.from?.toLocaleDateString('pl-PL') ?? '—'}
          {' → '}
          Do: {selected?.to?.toLocaleDateString('pl-PL') ?? '—'}
        </p>
      </section>
    </div>
  );
};

export const Default: Story = {
  render: DefaultStory,
};

const WithSelectionStory = (): React.JSX.Element => {
  const [selected, setSelected] = useState<DateRange | undefined>({
    from: new Date(2026, 6, 1),
    to: new Date(2026, 6, 13),
  });

  return (
    <div className="flex flex-col gap-4">
      <section>
        <h3 className="mb-3 text-sm font-medium text-muted-foreground">
          Z zaznaczonym zakresem
        </h3>
        <DateRangePicker selected={selected} onSelect={setSelected} />
      </section>
    </div>
  );
};

export const WithSelection: Story = {
  render: WithSelectionStory,
};

const CustomPlaceholderStory = (): React.JSX.Element => {
  const [selected, setSelected] = useState<DateRange | undefined>(undefined);

  return (
    <div className="flex flex-col gap-4">
      <section>
        <h3 className="mb-3 text-sm font-medium text-muted-foreground">
          Własny placeholder
        </h3>
        <DateRangePicker
          selected={selected}
          onSelect={setSelected}
          placeholder="Filtruj po dacie"
        />
      </section>
    </div>
  );
};

export const CustomPlaceholder: Story = {
  render: CustomPlaceholderStory,
};

const NoPresetsStory = (): React.JSX.Element => {
  const [selected, setSelected] = useState<DateRange | undefined>(undefined);

  return (
    <div className="flex flex-col gap-4">
      <section>
        <h3 className="mb-3 text-sm font-medium text-muted-foreground">
          Bez presetów
        </h3>
        <DateRangePicker
          selected={selected}
          onSelect={setSelected}
          presets={NO_PRESETS}
        />
      </section>
    </div>
  );
};

export const NoPresets: Story = {
  render: NoPresetsStory,
};

const DisabledStory = (): React.JSX.Element => {
  return (
    <div className="flex flex-col gap-4">
      <section>
        <h3 className="mb-3 text-sm font-medium text-muted-foreground">
          Zablokowany
        </h3>
        <DateRangePicker onSelect={handleDisabledSelection} disabled />
      </section>
    </div>
  );
};

export const Disabled: Story = {
  render: DisabledStory,
};
