import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { createPortal } from 'react-dom';
import { Search, X, CheckSquare, NotebookPen, Shapes } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { categoryColorVar } from '@/lib/categoryColors';
import '@/components/Overlay.css';
import './SearchOverlay.css';

export function SearchOverlay({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement | null>(null);
  const navigate = useNavigate();

  const tasks = useStore((s) => s.tasks);
  const notes = useStore((s) => s.notes);
  const categories = useStore((s) => s.categories);

  useEffect(() => {
    if (open) {
      setQuery('');
      setTimeout(() => inputRef.current?.focus(), 80);
    }
  }, [open]);

  const q = query.trim().toLowerCase();

  const results = useMemo(() => {
    if (!q) return { tasks: [], notes: [], categories: [] };
    return {
      tasks: tasks.filter((t) => !t.archived && (t.title.toLowerCase().includes(q) || t.tags.some((tag) => tag.toLowerCase().includes(q)))).slice(0, 6),
      notes: notes
        .filter((n) => !n.archived && (n.title.toLowerCase().includes(q) || n.content.toLowerCase().includes(q) || n.tags.some((tag) => tag.toLowerCase().includes(q))))
        .slice(0, 6),
      categories: categories.filter((c) => !c.archived && c.name.toLowerCase().includes(q)).slice(0, 4),
    };
  }, [q, tasks, notes, categories]);

  const hasAny = results.tasks.length + results.notes.length + results.categories.length > 0;

  function go(path: string) {
    navigate(path);
    onClose();
  }

  return createPortal(
    <AnimatePresence>
      {open && (
        <div className="overlay-root">
          <motion.div
            className="overlay-veil"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            onClick={onClose}
          />
          <motion.div
            className="overlay-center search-overlay__center"
            initial={{ opacity: 0, scale: 0.96, y: -8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="glass glass--4 search-overlay__panel">
              <div className="search-overlay__input-row">
                <Search size={18} className="search-overlay__icon" />
                <input
                  ref={inputRef}
                  className="search-overlay__input"
                  placeholder="Search tasks, notes, areas…"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                />
                <button aria-label="Close search" onClick={onClose} className="search-overlay__close">
                  <X size={17} />
                </button>
              </div>

              <div className="search-overlay__results">
                {!q && <p className="search-overlay__hint">Start typing to search everything at once.</p>}
                {q && !hasAny && <p className="search-overlay__hint">No matches for "{query}".</p>}

                {results.tasks.length > 0 && (
                  <div className="search-overlay__group">
                    <p className="search-overlay__group-label">
                      <CheckSquare size={13} /> Tasks
                    </p>
                    {results.tasks.map((t) => (
                      <button key={t.id} className="search-overlay__row" onClick={() => go('/tasks')}>
                        {t.title}
                      </button>
                    ))}
                  </div>
                )}

                {results.notes.length > 0 && (
                  <div className="search-overlay__group">
                    <p className="search-overlay__group-label">
                      <NotebookPen size={13} /> Notes
                    </p>
                    {results.notes.map((n) => (
                      <button key={n.id} className="search-overlay__row" onClick={() => go(`/notes/${n.id}`)}>
                        {n.title || 'Untitled note'}
                      </button>
                    ))}
                  </div>
                )}

                {results.categories.length > 0 && (
                  <div className="search-overlay__group">
                    <p className="search-overlay__group-label">
                      <Shapes size={13} /> Areas
                    </p>
                    {results.categories.map((c) => (
                      <button key={c.id} className="search-overlay__row" onClick={() => go(`/categories/${c.id}`)}>
                        <span className="search-overlay__dot" style={{ background: categoryColorVar(c.color) }} />
                        {c.name}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body
  );
}
