import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { TrustedDeviceApproval } from '#features/user-settings/ui/TrustedDeviceApproval/TrustedDeviceApproval';

describe('TrustedDeviceApproval', () => {
  it('renders an explicit approval action and explanation', () => {
    render(<TrustedDeviceApproval />);
    expect(
      screen.getByText('settings.vault.trustedDeviceTitle'),
    ).toBeInTheDocument();
    expect(screen.getByRole('button')).toHaveTextContent(
      'settings.vault.trustedDeviceApprove',
    );
  });
});
