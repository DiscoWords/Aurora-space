import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { format } from 'date-fns';
import { CheckSquare, NotebookPen, CalendarDays, Search, Flame } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { greetingForNow, isDueToday, isOverdue } from '@/lib/date';
import { TaskItem } from '@/features/tasks/TaskItem';
import { TaskEditorSheet } from '@/features/tasks/TaskEditorSheet';
import { EmptyState } from '@/components/EmptyState';
import { NoteCard } from '@/features/notes/NoteCard';
import type { Task } from '@/types';
import './HomePage.css';

export function HomePage({ onOpenSearch }: { onOpenSearch: () => void }) {
  const tasks = useStore((s) => s.tasks);
  const notes = useStore((s) => s.notes);
  const settings = useStore((s) => s.settings);
  const navigate = useNavigate();
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);

  const { label, message } = useMemo(() => greetingForNow(), []);

  const todayTasks = useMemo(
    () => tasks.filter((t) => !t.archived && !t.completed && (isDueToday(t.dueDate) || isOverdue(t.dueDate, t.completed))).sort((a, b) => (a.dueTime ?? '').localeCompare(b.dueTime ?? '')),
    [tasks]
  );

  const upcomingTasks = useMemo(
    () =>
      tasks
        .filter((t) => !t.archived && !t.completed && t.dueDate && !isDueToday(t.dueDate) && !isOverdue(t.dueDate, t.completed))
        .sort((a, b) => (a.dueDate ?? '').localeCompare(b.dueDate ?? ''))
        .slice(0, 3),
    [tasks]
  );

  const recentNotes = useMemo(
    () => notes.filter((n) => !n.archived).sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()).slice(0, 3),
    [notes]
  );

  const completedToday = tasks.filter((t) => t.completed && t.completedAt && isDueToday(t.completedAt.slice(0, 10))).length;
  const totalToday = todayTasks.length + completedToday;

  function openEditor(task: Task | null) {
    setEditingTask(task);
    setEditorOpen(true);
  }

  return (
    <div className="home-page">
      <div className="home-page__greeting">
        <p className="home-page__date">{format(new Date(), 'EEEE, MMMM d')}</p>
        <h1 className="home-page__hello">
          {label}{settings.displayName ? `, ${settings.displayName}` : ''}.
        </h1>
        <p className="home-page__message">{message}</p>
      </div>

      <div className="home-page__quick-row">
        <QuickAction icon={CheckSquare} label="New task" onClick={() => openEditor(null)} />
        <QuickAction icon={NotebookPen} label="New note" onClick={() => navigate('/notes')} />
        <QuickAction icon={CalendarDays} label="Planner" onClick={() => navigate('/planner')} />
        <QuickAction icon={Search} label="Search" onClick={onOpenSearch} />
      </div>

      <div className="home-page__section-head">
        <h2 className="home-page__section-title">Today's focus</h2>
        {totalToday > 0 && (
          <span className="home-page__progress">
            {completedToday}/{totalToday}
          </span>
        )}
      </div>

      {todayTasks.length === 0 ? (
        <EmptyState icon={CheckSquare} title="Nothing scheduled for today." hint="Enjoy the quiet, or add something new." />
      ) : (
        <div className="glass glass--2 task-section__card">
          {todayTasks.map((task) => (
            <TaskItem key={task.id} task={task} onEdit={openEditor} />
          ))}
        </div>
      )}

      {upcomingTasks.length > 0 && (
        <>
          <h2 className="home-page__section-title" style={{ marginTop: 24 }}>
            Upcoming
          </h2>
          <div className="glass glass--2 task-section__card">
            {upcomingTasks.map((task) => (
              <TaskItem key={task.id} task={task} onEdit={openEditor} />
            ))}
          </div>
        </>
      )}

      {recentNotes.length > 0 && (
        <>
          <h2 className="home-page__section-title" style={{ marginTop: 24 }}>
            Recently edited notes
          </h2>
          <div className="notes-page__grid">
            {recentNotes.map((n) => (
              <NoteCard key={n.id} note={n} />
            ))}
          </div>
        </>
      )}

      <div className="glass glass--1 home-page__stats">
        <Flame size={16} />
        <span>
          {completedToday} completed today · {tasks.filter((t) => t.completed).length} completed in total
        </span>
      </div>

      <TaskEditorSheet open={editorOpen} onClose={() => setEditorOpen(false)} task={editingTask} />
    </div>
  );
}

function QuickAction({ icon: Icon, label, onClick }: { icon: any; label: string; onClick: () => void }) {
  return (
    <button className="glass glass--2 home-page__quick-action" onClick={onClick}>
      <span className="home-page__quick-icon">
        <Icon size={19} strokeWidth={1.8} />
      </span>
      <span>{label}</span>
    </button>
  );
}
