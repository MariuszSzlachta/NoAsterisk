import type { MatcherType } from '#model/rules/matcher-type';

interface FormValues {
  readonly keyword: string;
  readonly matcherType: MatcherType;
  readonly categoryId: string;
  readonly priority: number | '';
}

export const DEFAULT_FORM_VALUES: FormValues = {
  keyword: '',
  matcherType: 'Contains',
  categoryId: '',
  priority: 1,
};
