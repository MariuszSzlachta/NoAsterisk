interface CategoryDonutWidgetConfig {
  readonly height: number;
  readonly colors: readonly string[];
}

export const CATEGORY_DONUT_WIDGET_CONFIG: CategoryDonutWidgetConfig = {
  height: 180,
  colors: [
    'var(--cat-groceries)',
    'var(--cat-transport)',
    'var(--cat-subscriptions)',
    'var(--cat-dining)',
    'var(--cat-bills)',
    'var(--cat-entertainment)',
    'var(--fg-subtle)',
  ],
};
