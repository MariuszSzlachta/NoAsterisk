import type {
  SubjectDataLookup,
  SubjectDataSection,
} from '@privacy/domain/ports/subject-data-repository/types';

export interface SubjectDataRepositoryPort {
  read(lookup: SubjectDataLookup): Promise<readonly SubjectDataSection[]>;
}
