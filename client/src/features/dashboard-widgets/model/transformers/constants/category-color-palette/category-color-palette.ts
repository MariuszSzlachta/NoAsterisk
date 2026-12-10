export const CATEGORY_COLOR_PALETTE: {
  readonly categories: Readonly<Record<string, string>>;
  readonly fallback: string;
} = {
  categories: {
    Zakupy: 'var(--cat-groceries)',
    Transport: 'var(--cat-transport)',
    Subskrypcje: 'var(--cat-subscriptions)',
    Jedzenie: 'var(--cat-dining)',
    Rachunki: 'var(--cat-bills)',
    Rozrywka: 'var(--cat-entertainment)',
  },
  fallback: 'var(--fg-subtle)',
};
