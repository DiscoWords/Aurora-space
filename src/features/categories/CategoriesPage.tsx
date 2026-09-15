import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Shapes, ChevronRight, ArrowUp, ArrowDown, Plus } from 'lucide-react';
import { TopBar } from '@/components/TopBar';
import { EmptyState } from '@/components/EmptyState';
import { useStore } from '@/store/useStore';
import { categoryColorVar } from '@/lib/categoryColors';
import { CategoryEditorSheet } from './CategoryEditorSheet';
import './CategoriesPage.css';

export function CategoriesPage() {
  const categories = useStore((s) => s.categories);
  const tasks = useStore((s) => s.tasks);
  const notes = useStore((s) => s.notes);
  const reorderCategories = useStore((s) => s.reorderCategories);
  const navigate = useNavigate();
  const [editorOpen, setEditorOpen] = useState(false);

  const sorted = [...categories.filter((c) => !c.archived)].sort((a, b) => a.order - b.order);

  function move(index: number, dir: -1 | 1) {
    const next = [...sorted];
    const target = index + dir;
    if (target < 0 || target >= next.length) return;
    [next[index], next[target]] = [next[target], next[index]];
    reorderCategories(next.map((c) => c.id));
  }

  return (
    <div>
      <TopBar
        title="Areas"
        action={
          <button className="glass-button glass-button--icon glass glass--2" onClick={() => setEditorOpen(true)} aria-label="New category">
            <Plus size={18} />
          </button>
        }
      />
      <p className="notes-page__summary">Areas of life and work — organize tasks and notes by what they belong to.</p>

      {sorted.length === 0 ? (
        <EmptyState icon={Shapes} title="No areas yet." hint="Create your first area to start organizing." />
      ) : (
        <div className="categories-list">
          <AnimatePresence initial={false}>
            {sorted.map((cat, i) => {
              const taskCount = tasks.filter((t) => t.categoryId === cat.id && !t.archived).length;
              const noteCount = notes.filter((n) => n.categoryId === cat.id && !n.archived).length;
              return (
                <motion.div
                  key={cat.id}
                  layout
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="glass glass--2 category-row"
                >
                  <button className="category-row__main" onClick={() => navigate(`/categories/${cat.id}`)}>
                    <span className="category-row__dot" style={{ background: categoryColorVar(cat.color) }} />
                    <span className="category-row__name">{cat.name}</span>
                    <span className="category-row__counts">
                      {taskCount} tasks · {noteCount} notes
                    </span>
                    <ChevronRight size={16} className="category-row__chevron" />
                  </button>
                  <div className="category-row__reorder">
                    <button aria-label="Move up" onClick={() => move(i, -1)} disabled={i === 0}>
                      <ArrowUp size={14} />
                    </button>
                    <button aria-label="Move down" onClick={() => move(i, 1)} disabled={i === sorted.length - 1}>
                      <ArrowDown size={14} />
                    </button>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      )}

      <CategoryEditorSheet open={editorOpen} onClose={() => setEditorOpen(false)} />
    </div>
  );
}
