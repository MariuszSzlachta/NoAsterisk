import { MIN_PRIORITY } from '#model/rules/min-priority';
import type { RuleRecord } from '#model/rules/rule-record';

export const isValidRule = (rule: RuleRecord): boolean =>
  rule.keyword.trim().length > 0 && rule.priority >= MIN_PRIORITY;
