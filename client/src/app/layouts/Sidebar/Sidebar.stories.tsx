import { MemoryRouter } from 'react-router-dom';
import type { Decorator, Meta, StoryObj } from '@storybook/react';

import { Sidebar } from '#app/layouts/Sidebar/Sidebar';

const SIDEBAR_STORY_INITIAL_ENTRIES = ['/dashboard'];

const meta: Meta<typeof Sidebar> = {
  title: 'app/layouts/Sidebar',
  component: Sidebar,
  decorators: [
    ((Story): React.JSX.Element => (
      <MemoryRouter initialEntries={SIDEBAR_STORY_INITIAL_ENTRIES}>
        <div className="h-screen">
          <Story />
        </div>
      </MemoryRouter>
    )) satisfies Decorator,
  ],
};

export default meta;
type Story = StoryObj<typeof Sidebar>;

export const Showcase: Story = {};
