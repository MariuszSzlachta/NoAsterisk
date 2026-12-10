import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { QueryProvider } from '#app/providers/QueryProvider';

describe('QueryProvider', () => {
  it('renders its children inside the query client provider', () => {
    render(
      <QueryProvider>
        <span>Query content</span>
      </QueryProvider>,
    );

    expect(screen.getByText('Query content')).toBeInTheDocument();
  });
});
