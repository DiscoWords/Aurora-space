import { categoryColorVar } from '@/lib/categoryColors';
import type { Category } from '@/types';
import './CategoryPill.css';

export function CategoryPill({ category, compact }: { category: Category | null | undefined; compact?: boolean }) {
  if (!category) return null;
  return (
    <span className={`category-pill ${compact ? 'category-pill--compact' : ''}`}>
      <span className="category-pill__dot" style={{ background: categoryColorVar(category.color) }} />
      {category.name}
    </span>
  );
}
