import type { SourceAssessment } from '@privacy/domain/aggregates/data-access-request/types';
import type { PrepareDataAccessPackageCommand } from '@privacy/application/commands/prepare-data-access-package/types';
import { isBackendDataSource } from '@privacy/application/policies/is-backend-data-source';

export const canDiscloseDataAccessPackage = (
  assessments: readonly SourceAssessment[],
  {
    decision,
    disclosure,
    extracts,
  }: Pick<
    PrepareDataAccessPackageCommand,
    'decision' | 'disclosure' | 'extracts'
  >,
): boolean => {
  if (decision.kind === 'Refused') {
    return extracts.length === 0;
  }

  const sourcesWithData = assessments.filter(
    ({ outcome }) => outcome === 'Found',
  );
  const foundExternalSources = new Set(
    sourcesWithData
      .map(({ source }) => source)
      .filter((source) => !isBackendDataSource(source)),
  );
  const extractsMatchSources =
    extracts.every(({ source }) => foundExternalSources.has(source)) &&
    [...foundExternalSources].every((source) =>
      extracts.some((extract) => extract.source === source),
    );
  const isConfirmationConsistent =
    disclosure.confirmation !== 'DoesNotProcessData' ||
    sourcesWithData.length === 0;
  return extractsMatchSources && isConfirmationConsistent;
};
