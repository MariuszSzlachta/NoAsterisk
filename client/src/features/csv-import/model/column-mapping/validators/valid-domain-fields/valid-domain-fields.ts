import { ALL_DOMAIN_FIELDS } from '#features/csv-import/model/column-mapping/validators/all-domain-fields';

export const VALID_DOMAIN_FIELDS: ReadonlySet<string> = new Set(
  ALL_DOMAIN_FIELDS,
);
