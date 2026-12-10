import { describe, expect, it } from 'vitest';

import { renderRecoveryQr } from '#shared/adapters/vault-protocol/recovery-qr/render';

describe('renderRecoveryQr', () => {
  it('renders a legacy recovery code as an SVG', async () => {
    const svg = await renderRecoveryQr('a'.repeat(72));

    expect(svg).toContain('<svg');
  });
});
