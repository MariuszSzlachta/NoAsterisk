import { MAX_DECIMAL_PLACES } from '#features/transactions/model/create-transaction/validate-transaction/constants/maximum-decimal-places';
import { MAX_TRANSACTION_AMOUNT } from '#features/transactions/model/create-transaction/validate-transaction/constants/maximum-transaction-amount';

/** Amount input uses dot-decimal notation, as provided by HTML number inputs. */
export const validateAmount = (amount: string): string | undefined => {
  const trimmed = amount.trim();
  if (!trimmed) {
    return 'Kwota jest wymagana';
  }

  const parsed = Number(trimmed);
  if (Number.isNaN(parsed) || parsed <= 0) {
    return 'Kwota musi być liczbą większą od 0';
  }

  if (parsed > MAX_TRANSACTION_AMOUNT) {
    return 'Kwota jest zbyt duża';
  }

  const decimalParts = trimmed.split('.');
  const decimalPart = decimalParts[1];
  if (decimalPart !== undefined && decimalPart.length > MAX_DECIMAL_PLACES) {
    return 'Maksymalnie 2 miejsca po przecinku';
  }

  return undefined;
};
