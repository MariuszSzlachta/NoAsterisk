import type { DetectionSpan } from '#features/csv-import/model/anonymization/types/detection-span';

export const validateSpanInvariants = (
  spans: readonly DetectionSpan[],
  textLength: number,
): void => {
  spans.forEach((span, i) => {
    if (span.start < 0 || span.end > textLength || span.start >= span.end) {
      throw new Error(
        `[pii.masker] Span out of bounds at index ${String(i)}: [${String(span.start)}, ${String(span.end)}) in text of length ${String(textLength)}`,
      );
    }

    const prev = spans[i - 1];
    if (prev !== undefined && span.start < prev.end) {
      throw new Error(
        `[pii.masker] Overlapping spans at index ${String(i)}: prev.end=${String(prev.end)}, current.start=${String(span.start)}`,
      );
    }
  });
};
