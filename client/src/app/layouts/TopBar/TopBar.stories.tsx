import { MemoryRouter } from 'react-router-dom';
import type { Decorator, Meta, StoryObj } from '@storybook/react';
import { action } from 'storybook/actions';

import { TopBar } from '#app/layouts/TopBar/TopBar';
import { ThemeProvider } from '#app/providers/ThemeProvider';

const meta: Meta<typeof TopBar> = {
  title: 'app/layouts/TopBar',
  component: TopBar,
  decorators: [
    ((Story): React.JSX.Element => (
      <MemoryRouter>
        <ThemeProvider>
          <Story />
        </ThemeProvider>
      </MemoryRouter>
    )) satisfies Decorator,
  ],
};

export default meta;
type Story = StoryObj<typeof TopBar>;

export const Showcase: Story = {
  render: () => (
    <div className="flex flex-col gap-4">
      <TopBar
        breadcrumb="Pulpit"
        title="Pulpit"
        onMenuOpen={action('open mobile menu')}
      />
      <TopBar
        breadcrumb="Transakcje"
        title="Transakcje"
        onMenuOpen={action('open mobile menu')}
      />
    </div>
  ),
};
