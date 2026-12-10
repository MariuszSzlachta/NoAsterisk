import { decodeBuffer } from '#features/csv-import/model/parsing/encoding-detector/decode-buffer';
import { countReplacementChars } from '#features/csv-import/model/parsing/encoding-detector/helpers/count-replacement-chars';
import type { DecodeWarning } from '#features/csv-import/model/parsing/types/decode-warning';

export const decodeBufferWithWarning = (
  buffer: ArrayBuffer,
  encoding: string,
): { readonly text: string; readonly warning: DecodeWarning | undefined } => {
  const text = decodeBuffer(buffer, encoding);
  const replacementCharCount = countReplacementChars(text);

  if (replacementCharCount === 0) {
    return { text, warning: undefined };
  }

  return {
    text,
    warning: {
      replacementCharCount,
      message: `Detected ${String(replacementCharCount)} unreadable character(s). The file encoding may be incorrect (detected: ${encoding}).`,
    },
  };
};
