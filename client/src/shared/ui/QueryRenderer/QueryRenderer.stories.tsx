import type { Meta, StoryObj } from '@storybook/react';

import type { QueryState } from '#shared/api';
import { QueryRenderer } from '#shared/ui/QueryRenderer/QueryRenderer';
import { Skeleton } from '#shared/ui/Skeleton';

const meta: Meta<typeof QueryRenderer> = {
  title: 'shared/ui/QueryRenderer',
  component: QueryRenderer,
};

export default meta;
type Story = StoryObj<typeof QueryRenderer>;

const loadingState: QueryState<readonly string[]> = { status: 'loading' };
const errorState: QueryState<readonly string[]> = {
  status: 'error',
  error: 'Nie udało się pobrać danych.',
};
const loadedState: QueryState<readonly string[]> = {
  status: 'loaded',
  data: ['BIEDRONKA', 'SPOTIFY', 'UBER'],
};
const SampleWidget = ({
  items,
}: {
  readonly items: readonly string[];
}): React.JSX.Element => (
  <div className="rounded-lg bg-surface p-4">
    <ul className="flex flex-col gap-2">
      {items.map((item) => (
        <li key={item} className="text-sm text-foreground">
          {item}
        </li>
      ))}
    </ul>
  </div>
);

const renderWidget = (data: readonly string[]): React.JSX.Element => (
  <SampleWidget items={data} />
);

export const Loading: Story = {
  render: () => {
    return (
      <QueryRenderer<readonly string[]> state={loadingState}>
        {renderWidget}
      </QueryRenderer>
    );
  },
};

export const Error: Story = {
  render: () => {
    return (
      <QueryRenderer<readonly string[]> state={errorState}>
        {renderWidget}
      </QueryRenderer>
    );
  },
};

export const Loaded: Story = {
  render: () => {
    return (
      <QueryRenderer<readonly string[]> state={loadedState}>
        {renderWidget}
      </QueryRenderer>
    );
  },
};

export const CustomSkeleton: Story = {
  render: () => {
    return (
      <QueryRenderer<readonly string[]>
        state={loadingState}
        skeleton={<Skeleton className="h-24 w-full" />}
      >
        {renderWidget}
      </QueryRenderer>
    );
  },
};
