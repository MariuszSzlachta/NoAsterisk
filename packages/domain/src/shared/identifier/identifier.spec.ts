import { describe, it, expect } from 'vitest';
import { generateId } from '#domain/shared/identifier';
import { uuidV4Pattern } from '#domain/shared/identifier/uuid-v4.pattern';
describe('generateId', () => {
  it('generates distinct UUID v4 identities for new aggregates', () => {
    const first = generateId();
    const second = generateId();
    expect(first).toMatch(uuidV4Pattern);
    expect(second).toMatch(uuidV4Pattern);
    expect(first).not.toBe(second);
  });
});
