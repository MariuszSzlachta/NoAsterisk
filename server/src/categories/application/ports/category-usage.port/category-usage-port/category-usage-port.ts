export interface CategoryUsagePort {
  isCategoryInUse(categoryId: string): Promise<boolean>;
}
