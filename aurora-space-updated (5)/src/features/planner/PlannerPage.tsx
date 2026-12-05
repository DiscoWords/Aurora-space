import { useMemo, useState } from 'react';
import {
  addMonths,
  subMonths,
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  addDays,
  format,
  isSameMonth,
  isSameDay,
  isToday,
  parseISO,
} from 'date-fns';
import { ChevronLeft, ChevronRight, CalendarDays, List } from 'lucide-react';
import { TopBar } from '@/components/TopBar';
import { EmptyState } from '@/components/EmptyState';
import { TaskItem } from '@/features/tasks/TaskItem';
import { TaskEditorSheet } from '@/features/tasks/TaskEditorSheet';
import { FAB } from '@/components/FAB';
import { useStore } from '@/store/useStore';
import { categoryColorVar } from '@/lib/categoryColors';
import type { Task } from '@/types';
import './PlannerPage.css';

type ViewMode = 'month' | 'agenda';

export function PlannerPage() {
  const tasks = useStore((s) => s.tasks);
  const categories = useStore((s) => s.categories);
  const [view, setView] = useState<ViewMode>('month');
  const [cursor, setCursor] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const firstDayOfWeek = useStore((s) => s.settings.firstDayOfWeek);

  const monthStart = startOfMonth(cursor);
  const monthEnd = endOfMonth(cursor);
  const gridStart = startOfWeek(monthStart, { weekStartsOn: firstDayOfWeek });
  const gridEnd = endOfWeek(monthEnd, { weekStartsOn: firstDayOfWeek });

  const days = useMemo(() => {
    const arr: Date[] = [];
    let d = gridStart;
    while (d <= gridEnd) {
      arr.push(d);
      d = addDays(d, 1);
    }
    return arr;
  }, [gridStart.getTime(), gridEnd.getTime()]);

  const tasksByDate = useMemo(() => {
    const map = new Map<string, Task[]>();
    for (const t of tasks) {
      if (!t.dueDate || t.archived) continue;
      const arr = map.get(t.dueDate) ?? [];
      arr.push(t);
      map.set(t.dueDate, arr);
    }
    return map;
  }, [tasks]);

  const categoryOf = (id: string | null) => categories.find((c) => c.id === id);

  const selectedTasks = (tasksByDate.get(selectedDate) ?? []).sort((a, b) => (a.dueTime ?? '').localeCompare(b.dueTime ?? ''));

  const weekdayLabels = useMemo(() => {
    const base = startOfWeek(new Date(), { weekStartsOn: firstDayOfWeek });
    return Array.from({ length: 7 }, (_, i) => format(addDays(base, i), 'EEEEE'));
  }, [firstDayOfWeek]);

  const agendaDates = Array.from(tasksByDate.keys())
    .filter((d) => !tasksByDate.get(d)!.every((t) => t.completed))
    .sort();

  function openEditorForDate(task: Task | null) {
    setEditingTask(task);
    setEditorOpen(true);
  }

  return (
    <div>
      <TopBar
        title="Planner"
        action={
          <div className="planner__view-toggle glass glass--2">
            <button
              className={view === 'month' ? 'planner__view-btn planner__view-btn--active' : 'planner__view-btn'}
              onClick={() => setView('month')}
              aria-label="Month view"
            >
              <CalendarDays size={16} />
            </button>
            <button
              className={view === 'agenda' ? 'planner__view-btn planner__view-btn--active' : 'planner__view-btn'}
              onClick={() => setView('agenda')}
              aria-label="Agenda view"
            >
              <List size={16} />
            </button>
          </div>
        }
      />

      {view === 'month' ? (
        <>
          <div className="planner__month-header">
            <button className="glass-button glass-button--icon glass glass--1" onClick={() => setCursor((c) => subMonths(c, 1))} aria-label="Previous month">
              <ChevronLeft size={17} />
            </button>
            <h2 className="planner__month-label">{format(cursor, 'MMMM yyyy')}</h2>
            <button className="glass-button glass-button--icon glass glass--1" onClick={() => setCursor((c) => addMonths(c, 1))} aria-label="Next month">
              <ChevronRight size={17} />
            </button>
          </div>

          <div className="glass glass--2 planner__grid-card">
            <div className="planner__weekdays">
              {weekdayLabels.map((w, i) => (
                <span key={i}>{w}</span>
              ))}
            </div>
            <div className="planner__grid">
              {days.map((day) => {
                const key = format(day, 'yyyy-MM-dd');
                const dayTasks = tasksByDate.get(key) ?? [];
                const inMonth = isSameMonth(day, cursor);
                const selected = isSameDay(day, parseISO(selectedDate));
                return (
                  <button
                    key={key}
                    className={`planner__day ${!inMonth ? 'planner__day--muted' : ''} ${selected ? 'planner__day--selected' : ''}`}
                    onClick={() => setSelectedDate(key)}
                  >
                    <span className={`planner__day-num ${isToday(day) ? 'planner__day-num--today' : ''}`}>{format(day, 'd')}</span>
                    {dayTasks.length > 0 && (
                      <span className="planner__day-dots">
                        {dayTasks.slice(0, 3).map((t, i) => (
                          <span
                            key={i}
                            className="planner__day-dot"
                            style={{ background: categoryColorVar(categoryOf(t.categoryId)?.color) }}
                          />
                        ))}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <h3 className="task-section__label" style={{ marginTop: 22 }}>
            {format(parseISO(selectedDate), 'EEEE, MMM d')}
          </h3>
          {selectedTasks.length === 0 ? (
            <EmptyState icon={CalendarDays} title="Your schedule is clear." hint="No tasks are due on this day." />
          ) : (
            <div className="glass glass--2 task-section__card">
              {selectedTasks.map((task) => (
                <TaskItem key={task.id} task={task} onEdit={openEditorForDate} />
              ))}
            </div>
          )}
        </>
      ) : (
        <div className="planner__agenda">
          {agendaDates.length === 0 ? (
            <EmptyState icon={List} title="Your schedule is clear." hint="Nothing upcoming yet." />
          ) : (
            agendaDates.map((dateKey) => (
              <div key={dateKey} className="task-section">
                <h3 className="task-section__label">{format(parseISO(dateKey), 'EEEE, MMM d')}</h3>
                <div className="glass glass--2 task-section__card">
                  {(tasksByDate.get(dateKey) ?? [])
                    .sort((a, b) => (a.dueTime ?? '').localeCompare(b.dueTime ?? ''))
                    .map((task) => (
                      <TaskItem key={task.id} task={task} onEdit={openEditorForDate} />
                    ))}
                </div>
              </div>
            ))
          )}
        </div>
      )}

      <FAB icon={CalendarDays} label="Add task" onClick={() => openEditorForDate(null)} />
      <TaskEditorSheet
        open={editorOpen}
        onClose={() => setEditorOpen(false)}
        task={editingTask}
        defaultDate={selectedDate}
      />
    </div>
  );
}
