export const formatFileSize = (bytes: number): string => {
  if (bytes < 1024) {
    return `${String(bytes)} B`;
  }

  const kb = bytes / 1024;
  if (kb < 1024) {
    return `${String(Math.round(kb))} KB`;
  }

  const mb = kb / 1024;
  return `${mb.toFixed(1)} MB`;
};
