import { TITLE_MAX_LENGTH } from '#features/transactions/model/create-transaction/validate-transaction/constants/title-max-length';

export const validateTitle = (title: string): string | undefined => {
  const trimmed = title.trim();
  if (!trimmed) {
    return 'Tytuł jest wymagany';
  }

  if (trimmed.length > TITLE_MAX_LENGTH) {
    return `Maksymalnie ${String(TITLE_MAX_LENGTH)} znaków`;
  }

  return undefined;
};
