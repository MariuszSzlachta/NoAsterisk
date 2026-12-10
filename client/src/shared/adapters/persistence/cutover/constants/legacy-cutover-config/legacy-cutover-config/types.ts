export interface LegacyCutoverConfig {
  readonly markerKeyPrefix: string;
  readonly marker: string;
  readonly v2DatabaseNamePrefix: string;
  readonly protectedStorageKeyPrefixes: ReadonlyArray<string>;
  readonly protectedStorageKeys: ReadonlyArray<string>;
}
