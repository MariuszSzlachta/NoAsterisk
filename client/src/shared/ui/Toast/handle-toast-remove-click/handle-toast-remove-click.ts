import type { MouseEvent } from 'react';

import { useToast } from '#shared/hooks/useToast';

export const handleToastRemoveClick = (
  event: MouseEvent<HTMLButtonElement>,
): void => {
  const toastId = event.currentTarget.dataset.toastId;

  if (toastId) {
    useToast.getState().removeToast(toastId);
  }
};
