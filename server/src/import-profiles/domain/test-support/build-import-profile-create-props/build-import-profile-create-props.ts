import { ImportProfile } from '@import-profiles/domain/import-profile.entity';
import { buildAnonymizationConfig } from '@import-profiles/domain/test-support/build-anonymization-config';
import { buildColumnMapping } from '@import-profiles/domain/test-support/build-column-mapping';
import { buildParserConfig } from '@import-profiles/domain/test-support/build-parser-config';

export const buildCreateProps = (): Parameters<
  typeof ImportProfile.create
>[0] => ({
  workspaceId: 'ws-1',
  name: 'My Bank Profile',
  columnMappings: [buildColumnMapping()],
  parserConfig: buildParserConfig(),
  anonymizationConfig: buildAnonymizationConfig(),
});
