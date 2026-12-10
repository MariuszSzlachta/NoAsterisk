import { canDiscloseDataAccessPackage } from '@privacy/application/policies/can-disclose-data-access-package';
import type { DataAccessRequest } from '@privacy/domain/aggregates/data-access-request';
import type { SubjectDataSection } from '@privacy/domain/ports/subject-data-repository/types';
import type { PrepareDataAccessPackageCommand } from '@privacy/application/commands/prepare-data-access-package/types';
import { PrivacyWorkflowError } from '@privacy/application/errors/privacy-workflow-error';

export const serializeDataAccessPackage = (
  request: DataAccessRequest,
  command: PrepareDataAccessPackageCommand,
  sections: readonly SubjectDataSection[],
): string => {
  const { receivedAt, scope, assessments } = request.record;
  const refused = command.decision.kind === 'Refused';
  if (!canDiscloseDataAccessPackage(assessments, command)) {
    throw new PrivacyWorkflowError('Conflict');
  }

  return JSON.stringify(
    {
      title: 'NoAsterisk response to your request for access to personal data',
      referenceDate: receivedAt,
      scope,
      decision: command.decision,
      processing: command.disclosure,
      languageNote:
        'Dates are shown in ISO 8601 format. Database fields that can change are shown as held at the time of collection.',
      limitations: refused
        ? []
        : [
            'The backend holds encrypted budget content. Use an authorized device and the local export to access a readable copy. Never share a vault recovery key or password.',
            'This copy excludes reusable invitations, password verifiers, authentication tokens, key shares and unrelated people’s data.',
          ],
      sourceChecks: refused
        ? []
        : assessments.map(
            ({
              source,
              outcome,
              searchedFrom,
              searchedThrough,
              limitation,
            }) => ({
              source,
              outcome,
              searchedFrom,
              searchedThrough,
              limitation,
            }),
          ),
      data: sections,
      externalData: command.extracts,
    },
    null,
    2,
  );
};
