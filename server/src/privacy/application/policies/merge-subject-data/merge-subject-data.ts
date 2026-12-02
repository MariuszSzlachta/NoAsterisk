import type { SubjectDataSection } from '@privacy/domain/ports/subject-data-repository/types';

export const mergeSubjectData = (
  fresh: readonly SubjectDataSection[],
  retained: readonly SubjectDataSection[],
): readonly SubjectDataSection[] =>
  fresh.map((section) => {
    const prior = retained.find(({ source }) => source === section.source);
    const items = new Map(
      [...section.values, ...(prior?.values ?? [])].map((value) => [
        JSON.stringify(value),
        value,
      ]),
    );
    return {
      source: section.source,
      outcome: items.size > 0 ? 'Found' : 'NoMatch',
      values: [...items.values()],
    };
  });
