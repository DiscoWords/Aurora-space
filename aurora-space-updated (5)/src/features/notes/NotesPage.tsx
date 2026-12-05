import { useMemo, useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { NotebookPen } from 'lucide-react';
import { TopBar } from '@/components/TopBar';
import { EmptyState } from '@/components/EmptyState';
import { FAB } from '@/components/FAB';
import { NoteCard } from './NoteCard';
import { useStore } from '@/store/useStore';
import { categoryColorVar } from '@/lib/categoryColors';
import './NotesPage.css';

export function NotesPage() {
  const notes = useStore((s) => s.notes);
  const categories = useStore((s) => s.categories);
  const addNote = useStore((s) => s.addNote);
  const navigate = useNavigate();
  const [categoryFilter, setCategoryFilter] = useState<string | 'all'>('all');

  const activeCategories = categories.filter((c) => !c.archived);

  const visibleNotes = useMemo(() => {
    let list = notes.filter((n) => !n.archived);
    if (categoryFilter !== 'all') list = list.filter((n) => n.categoryId === categoryFilter);
    return list.sort((a, b) => {
      if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
      return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
    });
  }, [notes, categoryFilter]);

  function handleNewNote() {
    const note = addNote({ categoryId: categoryFilter !== 'all' ? categoryFilter : null });
    navigate(`/notes/${note.id}`);
  }

  return (
    <div>
      <TopBar title="Notes" />
      <p className="notes-page__summary">
        {notes.filter((n) => !n.archived).length} note{notes.length === 1 ? '' : 's'} · your ideas have room to grow.
      </p>

      <div className="tasks-page__filters">
        <button
          className={`glass-chip ${categoryFilter === 'all' ? 'glass-chip--selected' : ''}`}
          onClick={() => setCategoryFilter('all')}
        >
          All
        </button>
        {activeCategories.map((c) => (
          <button
            key={c.id}
            className={`glass-chip ${categoryFilter === c.id ? 'glass-chip--selected' : ''}`}
            onClick={() => setCategoryFilter(c.id)}
          >
            <span className="glass-chip__dot" style={{ background: categoryColorVar(c.color) }} />
            {c.name}
          </button>
        ))}
      </div>

      {visibleNotes.length === 0 ? (
        <EmptyState icon={NotebookPen} title="Your ideas have room to grow." hint="Tap + to write your first note." />
      ) : (
        <div className="notes-page__grid">
          <AnimatePresence initial={false}>
            {visibleNotes.map((note) => (
              <NoteCard key={note.id} note={note} />
            ))}
          </AnimatePresence>
        </div>
      )}

      <FAB icon={NotebookPen} label="Add note" onClick={handleNewNote} />
    </div>
  );
}
