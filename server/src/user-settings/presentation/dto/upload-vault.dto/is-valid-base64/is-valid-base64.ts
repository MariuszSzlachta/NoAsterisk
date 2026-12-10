import { BASE64_VALIDATION_PATTERNS } from '@user-settings/presentation/dto/upload-vault.dto/base64-pattern';

export const isValidBase64 = (value: string): boolean => {
  const prefixLength =
    Math.floor(
      Math.max(0, value.length - 4) / BASE64_VALIDATION_PATTERNS.chunkLength,
    ) * BASE64_VALIDATION_PATTERNS.chunkLength;
  const chunkCount = prefixLength / BASE64_VALIDATION_PATTERNS.chunkLength;
  const chunkOffsets = Array.from(
    { length: chunkCount },
    (_, index) => index * BASE64_VALIDATION_PATTERNS.chunkLength,
  );
  const isPrefixValid = chunkOffsets.every((offset) =>
    BASE64_VALIDATION_PATTERNS.chunk.test(
      value.slice(offset, offset + BASE64_VALIDATION_PATTERNS.chunkLength),
    ),
  );

  return (
    isPrefixValid &&
    BASE64_VALIDATION_PATTERNS.complete.test(value.slice(prefixLength))
  );
};
