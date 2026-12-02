export interface PackageGenerationLockPort {
  isActive(caseId: string, version: number): Promise<boolean>;

  // The callback runs exclusively for a case version. Undefined means another
  // request holds the lock. A completed or failed callback releases the lock.
  run<TResult extends object>(
    caseId: string,
    version: number,
    generate: () => Promise<TResult>,
  ): Promise<TResult | undefined>;
}
