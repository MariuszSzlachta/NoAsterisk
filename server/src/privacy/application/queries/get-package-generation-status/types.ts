export type PackageGenerationStatus =
  | { readonly status: 'Preparing' | 'NotStarted'; readonly version: number }
  | {
      readonly status: 'Ready';
      readonly version: number;
      readonly revision: number;
    };
