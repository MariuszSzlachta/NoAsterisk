import { act, renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { useFieldAssignmentRow } from '#features/csv-import/ui/FieldAssignmentRow/useFieldAssignmentRow/useFieldAssignmentRow';

describe('useFieldAssignmentRow', () => {
  it('associates the changed value with its CSV column', () => {
    const onFieldChange = vi.fn<(column: string, value: string) => void>();
    const { result } = renderHook(() =>
      useFieldAssignmentRow('merchant_name', onFieldChange),
    );

    act(() => {
      result.current.handleChange('description');
    });

    expect(onFieldChange).toHaveBeenCalledWith('merchant_name', 'description');
  });
});
