import jschardet from 'jschardet';

import type { EncodingDetectionResult } from '#shared/adapters/encoding/detect-charset/types';

export const detectCharset = (binaryString: string): EncodingDetectionResult =>
  jschardet.detect(binaryString);
