import type { RuleRecord } from '#model/rules/rule-record';

export interface RulesState {
  readonly rules: ReadonlyArray<RuleRecord>;
  readonly addRule: (rule: Omit<RuleRecord, 'id' | 'createdAt'>) => void;
  readonly updateRule: (
    id: string,
    updates: Partial<
      Pick<RuleRecord, 'keyword' | 'matcherType' | 'categoryId' | 'priority'>
    >,
  ) => void;
  readonly deleteRule: (id: string) => void;
}
