import type { PiiType } from '#features/csv-import/model/anonymization/types/pii-type';

export interface DetectionSpan {
  readonly start: number;
  readonly end: number;
  readonly type: PiiType;
  readonly confidence: number;
  readonly original: string;
  readonly detectorId: string;
  readonly metadata?: Readonly<{
    readonly anyFirstNameInDict?: boolean;
    readonly anySurnameInDict?: boolean;
    readonly hasContext?: boolean;
    readonly checksumValid?: boolean;
    readonly format?: 'full' | 'compact' | 'masked' | 'bare_pl';
  }>;
}
