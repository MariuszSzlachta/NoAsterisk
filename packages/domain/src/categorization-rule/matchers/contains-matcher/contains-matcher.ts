import type { CategorizationMatcher } from '#domain/categorization-rule/matchers';
export class ContainsMatcher implements CategorizationMatcher {
  matches(description: string, keyword: string): boolean {
    if (!keyword) {
      return false;
    }

    return description.toLowerCase().includes(keyword.toLowerCase());
  }
}
