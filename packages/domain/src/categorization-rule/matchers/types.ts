export interface CategorizationMatcher {
  matches(description: string, keyword: string): boolean;
}
