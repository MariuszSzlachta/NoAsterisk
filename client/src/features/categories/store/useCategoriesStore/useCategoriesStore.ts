import type { CategoryInfo } from '#model/category/types';
import { create } from 'zustand';

interface CategoriesState {
  readonly categories: ReadonlyArray<CategoryInfo>;
  readonly replaceCategories: (categories: ReadonlyArray<CategoryInfo>) => void;
}

export const useCategoriesStore = create<CategoriesState>()((set) => ({
  categories: [],
  replaceCategories: (categories) => {
    set({ categories });
  },
}));
