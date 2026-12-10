import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import type { QueryState } from '#shared/api';
import { QueryRenderer } from '#shared/ui/QueryRenderer/QueryRenderer';

const LOADING_STATE = { status: 'loading' } satisfies QueryState<string>;
const NOT_LOADED_STATE = { status: 'notLoaded' } satisfies QueryState<string>;
const ERROR_STATE = {
  status: 'error',
  error: 'Something broke',
} satisfies QueryState<string>;
const LOADED_STATE = {
  status: 'loaded',
  data: 'Hello world',
} satisfies QueryState<string>;

describe('QueryRenderer', () => {
  const renderContent = (data: string): React.JSX.Element => <p>{data}</p>;

  it('renders skeleton when status is loading', () => {
    const { container } = render(
      <QueryRenderer state={LOADING_STATE}>{renderContent}</QueryRenderer>,
    );

    expect(container.querySelector('.animate-pulse')).not.toBeNull();
  });

  it('renders skeleton when status is notLoaded', () => {
    const { container } = render(
      <QueryRenderer state={NOT_LOADED_STATE}>{renderContent}</QueryRenderer>,
    );

    expect(container.querySelector('.animate-pulse')).not.toBeNull();
  });

  it('renders custom skeleton when provided', () => {
    render(
      <QueryRenderer
        state={LOADING_STATE}
        skeleton={<div data-testid="custom-skel" />}
      >
        {renderContent}
      </QueryRenderer>,
    );

    expect(screen.getByTestId('custom-skel')).not.toBeNull();
  });

  it('renders error message when status is error', () => {
    render(<QueryRenderer state={ERROR_STATE}>{renderContent}</QueryRenderer>);

    expect(screen.getByText('Something broke')).not.toBeNull();
  });

  it('renders children with data when status is loaded', () => {
    render(<QueryRenderer state={LOADED_STATE}>{renderContent}</QueryRenderer>);

    expect(screen.getByText('Hello world')).not.toBeNull();
  });
});
