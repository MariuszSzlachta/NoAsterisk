import { Permission } from '@auth/domain/permission';
import { mapPermissionRowToDomain } from '@auth/infrastructure/persistence/map-permission-row-to-domain';
import { permissions } from '@shared/infrastructure/database/schema';

describe('mapPermissionRowToDomain', () => {
  const row = {
    id: '00000000-0000-0000-0000-000000000001',
    userId: '00000000-0000-0000-0000-000000000002',
    resourceType: 'workspace',
    resourceId: '00000000-0000-0000-0000-000000000003',
    actions: ['read', 'write'],
    createdAt: new Date('2026-01-01T00:00:00.000Z'),
  } satisfies typeof permissions.$inferSelect;

  it('maps a valid row to a permission', () => {
    expect(mapPermissionRowToDomain(row)).toEqual(
      new Permission(
        row.id,
        row.userId,
        'workspace',
        row.resourceId,
        ['read', 'write'],
        row.createdAt,
      ),
    );
  });

  it('returns undefined for a missing row', () => {
    expect(mapPermissionRowToDomain(undefined)).toBeUndefined();
  });

  it('rejects invalid resource types with the existing error', () => {
    const invalidRow = { ...row, resourceType: 'unknown' };

    expect(() => mapPermissionRowToDomain(invalidRow)).toThrow(
      "Corrupted DB data: invalid permission resource 'unknown'",
    );
  });

  it('rejects invalid actions with the existing error', () => {
    const invalidRow = { ...row, actions: ['read', 'unknown'] };

    expect(() => mapPermissionRowToDomain(invalidRow)).toThrow(
      'Corrupted DB data: invalid permission actions',
    );
  });
});
