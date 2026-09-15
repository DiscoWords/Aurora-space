export const CATEGORY_COLOR_KEYS = ['blue', 'mint', 'purple', 'coral', 'amber', 'gray', 'pink', 'cyan'] as const;
export type CategoryColorKey = (typeof CATEGORY_COLOR_KEYS)[number];

export function categoryColorVar(key: string | undefined): string {
  const k = (key ?? 'gray') as CategoryColorKey;
  return `var(--cat-${CATEGORY_COLOR_KEYS.includes(k) ? k : 'gray'})`;
}

export const PRIORITY_COLOR_VAR: Record<string, string> = {
  none: 'transparent',
  low: 'var(--priority-low)',
  medium: 'var(--priority-medium)',
  high: 'var(--priority-high)',
  urgent: 'var(--priority-urgent)',
};

export const PRIORITY_LABEL: Record<string, string> = {
  none: 'No priority',
  low: 'Low',
  medium: 'Medium',
  high: 'High',
  urgent: 'Urgent',
};
