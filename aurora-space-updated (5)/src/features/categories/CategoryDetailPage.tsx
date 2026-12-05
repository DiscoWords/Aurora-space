import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Edit3 } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { categoryColorVar } from '@/lib/categoryColors';
import { TaskItem } from '@/features/tasks/TaskItem';
import { TaskEditorSheet } from '@/features/tasks/TaskEditorSheet';
import { NoteCard } from '@/features/notes/NoteCard';
import { CategoryEditorSheet } from './CategoryEditorSheet';
import { EmptyState } from '@/components/EmptyState';
import { Inbox } from 'lucide-react';
import type { Task } from '@/types';

export function CategoryDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const categories = useStore((s) => s.categories);
  const tasks = useStore((s) => s.tasks);
  const notes = useStore((s) => s.notes);
  const [editOpen, setEditOpen] = useState(false);
  const [taskEditorOpen, setTaskEditorOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);

  const category = categories.find((c) => c.id === id);
  if (!category) {
    return (
      <div style={{ paddingTop: 100, textAlign: 'center', color: 'var(--color-text-secondary)' }}>
        This area no longer exists.
      </div>
    );
  }

  const catTasks = tasks.filter((t) => t.categoryId === category.id && !t.archived && !t.completed);
  const catNotes = notes.filter((n) => n.categoryId === category.id && !n.archived);

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingTop: 24, marginBottom: 20 }}>
        <button className="glass-button glass-button--icon glass glass--2" onClick={() => navigate('/categories')} aria-label="Back">
          <ArrowLeft size={18} />
        </button>
        <button className="glass-button glass-button--icon glass glass--2" onClick={() => setEditOpen(true)} aria-label="Edit area">
          <Edit3 size={17} />
        </button>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 8 }}>
        <span style={{ width: 16, height: 16, borderRadius: '50%', background: categoryColorVar(category.color) }} />
        <h1 style={{ fontSize: 26, fontWeight: 700 }}>{category.name}</h1>
      </div>
      <p style={{ color: 'var(--color-text-secondary)', fontSize: 14, marginBottom: 26 }}>
        {catTasks.length} active tasks · {catNotes.length} notes
      </p>

      <h3 className="task-section__label">Tasks</h3>
      {catTasks.length === 0 ? (
        <EmptyState icon={Inbox} title="No open tasks here." />
      ) : (
        <div className="glass glass--2 task-section__card" style={{ marginBottom: 26 }}>
          {catTasks.map((task) => (
            <TaskItem
              key={task.id}
              task={task}
              onEdit={(t) => {
                setEditingTask(t);
                setTaskEditorOpen(true);
              }}
            />
          ))}
        </div>
      )}

      <h3 className="task-section__label">Notes</h3>
      {catNotes.length === 0 ? (
        <EmptyState icon={Inbox} title="No notes in this area yet." />
      ) : (
        <div className="notes-page__grid">
          {catNotes.map((note) => (
            <NoteCard key={note.id} note={note} />
          ))}
        </div>
      )}

      <CategoryEditorSheet open={editOpen} onClose={() => setEditOpen(false)} category={category} />
      <TaskEditorSheet open={taskEditorOpen} onClose={() => setTaskEditorOpen(false)} task={editingTask} />
    </div>
  );
}
