export const createPackageGenerationLockKey = (
  caseId: string,
  version: number,
): string => `privacy:package:${caseId.toLowerCase()}:${String(version)}`;
