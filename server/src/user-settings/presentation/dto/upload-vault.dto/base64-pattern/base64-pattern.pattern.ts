export const BASE64_VALIDATION_PATTERNS = Object.freeze({
  complete: /^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/,
  chunk: /^[A-Za-z0-9+/]{4096}$/,
  chunkLength: 4096,
});
