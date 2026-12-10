import { CARD_DETECTOR_ID } from '#features/csv-import/model/anonymization/detectors/card-detector/constants/card-detector-id';
import type { DetectionSpan } from '#features/csv-import/model/anonymization/types/detection-span';

export const toCardSpan = (
  match: RegExpMatchArray,
  confidence: number,
  metadata: NonNullable<DetectionSpan['metadata']>,
): DetectionSpan => ({
  start: match.index ?? 0,
  end: (match.index ?? 0) + match[0].length,
  type: 'card',
  confidence,
  original: match[0],
  detectorId: CARD_DETECTOR_ID,
  metadata,
});
