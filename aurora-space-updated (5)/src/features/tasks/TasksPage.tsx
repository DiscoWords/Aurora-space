import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ListChecks, ArrowUpDown } from 'lucide-react';
import { TopBar } from '@/components/TopBar';
import { TaskItem } from './TaskItem';
import { TaskEditorSheet } from './TaskEditorSheet';
import { EmptyState } from '@/components/EmptyState';
import { FAB } from '@/components/FAB';
import { useStore } from '@/store/useStore';
import { categoryColorVar } from '@/lib/categoryColors';
import { isOverdue, isDueToday, isDueTomorrow } from '@/lib/date';
import { stagger } from '@/lib/ui';
import type { Task } from '@/types';
import './TasksPage.css';

type SortMode = 'date' | 'priority' | 'created' | 'alpha' | 'manual';
const PRIORITY_WEIGHT: Record<string, number> = { none: 0, low: 1, medium: 2, high: 3, urgent: 4 };

export function TasksPage() {
  const tasks = useStore((s) => s.tasks);
  const categories = useStore((s) => s.categories);
  const [categoryFilter, setCategoryFilter] = useState<string | 'all'>('all');
  const [sortMode, setSortMode] = useState<SortMode>('manual');
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [showCompleted, setShowCompleted] = useState(false);

  const activeCategories = categories.filter((c) => !c.archived);

  const visibleTasks = useMemo(() => {
    let list = tasks.filter((t) => !t.archived);
    if (categoryFilter !== 'all') list = list.filter((t) => t.categoryId === categoryFilter);

    const sorter = (a: Task, b: Task) => {
      switch (sortMode) {
        case 'priority':
          return PRIORITY_WEIGHT[b.priority] - PRIORITY_WEIGHT[a.priority];
        case 'alpha':
          return a.title.localeCompare(b.title);
        case 'created':
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        case 'date':
          if (!a.dueDate && !b.dueDate) return 0;
          if (!a.dueDate) return 1;
          if (!b.dueDate) return -1;
          return a.dueDate.localeCompare(b.dueDate);
        default:
          return a.order - b.order;
      }
    };

    return list.sort(sorter);
  }, [tasks, categoryFilter, sortMode]);

  const groups = useMemo(() => {
    const overdue: Task[] = [];
    const today: Task[] = [];
    const tomorrow: Task[] = [];
    const upcoming: Task[] = [];
    const noDate: Task[] = [];
    const completed: Task[] = [];

    for (const t of visibleTasks) {
      if (t.completed) {
        completed.push(t);
        continue;
      }
      if (isOverdue(t.dueDate, t.completed)) overdue.push(t);
      else if (isDueToday(t.dueDate)) today.push(t);
      else if (isDueTomorrow(t.dueDate)) tomorrow.push(t);
      else if (t.dueDate) upcoming.push(t);
      else noDate.push(t);
    }
    return { overdue, today, tomorrow, upcoming, noDate, completed };
  }, [visibleTasks]);

  function openEditor(task: Task | null) {
    setEditingTask(task);
    setEditorOpen(true);
  }

  const totalActive = tasks.filter((t) => !t.completed && !t.archived).length;

  const sections: { key: string; label: string; items: Task[] }[] = [
    { key: 'overdue', label: 'Overdue', items: groups.overdue },
    { key: 'today', label: 'Today', items: groups.today },
    { key: 'tomorrow', label: 'Tomorrow', items: groups.tomorrow },
    { key: 'upcoming', label: 'Upcoming', items: groups.upcoming },
    { key: 'noDate', label: 'No date', items: groups.noDate },
  ];

  return (
    <div>
      <TopBar
        title="Tasks"
        action={
          <button
            className="glass-button glass-button--icon glass glass--2"
            aria-label="Change sort order"
            onClick={() =>
              setSortMode((m) =>
                m === 'manual' ? 'date' : m === 'date' ? 'priority' : m === 'priority' ? 'alpha' : m === 'alpha' ? 'created' : 'manual'
              )
            }
            title={`Sort: ${sortMode}`}
          >
            <ArrowUpDown size={17} />
          </button>
        }
      />

      <p className="tasks-page__summary">{totalActive} task{totalActive === 1 ? '' : 's'} in progress</p>

      <div className="tasks-page__filters" role="tablist" aria-label="Filter by category">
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

      {visibleTasks.length === 0 ? (
        <EmptyState icon={ListChecks} title="Nothing scheduled for today." hint="Tap the + button to add your first task." />
      ) : (
        <div className="tasks-page__list">
          {sections
            .filter((s) => s.items.length > 0)
            .map((section, si) => (
              <div key={section.key} className="task-section rise" style={stagger(si + 1)}>
                <h3 className="task-section__label">{section.label}</h3>
                <div className="glass glass--2 task-section__card">
                  <AnimatePresence initial={false}>
                    {section.items.map((task) => (
                      <TaskItem key={task.id} task={task} onEdit={openEditor} />
                    ))}
                  </AnimatePresence>
                </div>
              </div>
            ))}

          {groups.completed.length > 0 && (
            <div className="task-section">
              <button className="task-section__toggle" onClick={() => setShowCompleted((v) => !v)}>
                Completed ({groups.completed.length}) {showCompleted ? '−' : '+'}
              </button>
              {showCompleted && (
                <div className="glass glass--2 task-section__card">
                  <AnimatePresence initial={false}>
                    {groups.completed.map((task) => (
                      <TaskItem key={task.id} task={task} onEdit={openEditor} />
                    ))}
                  </AnimatePresence>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      <motion.div />
      <FAB icon={ListChecks} label="Add task" onClick={() => openEditor(null)} />
      <TaskEditorSheet open={editorOpen} onClose={() => setEditorOpen(false)} task={editingTask} />
    </div>
  );
}
