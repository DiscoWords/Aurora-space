import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, animate, motion } from 'framer-motion';
import { addDays, format, isSameDay, startOfWeek } from 'date-fns';
import { ArrowUpRight, NotebookPen, Plus, Search, Sparkles } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { formatDateDisplay, formatTimeDisplay, greetingForNow, isOverdue, todayStr } from '@/lib/date';
import { categoryColorVar } from '@/lib/categoryColors';
import { stagger } from '@/lib/ui';
import { TaskItem } from '@/features/tasks/TaskItem';
import { TaskEditorSheet } from '@/features/tasks/TaskEditorSheet';
import { NoteCard } from '@/features/notes/NoteCard';
import type { Task } from '@/types';
import './HomePage.css';

function Counter({ value }: { value: number }) {
  const [n, setN] = useState(0);
  const from = useRef(0);
  useEffect(() => {
    const controls = animate(from.current, value, {
      duration: 0.9,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (v) => setN(Math.round(v)),
    });
    from.current = value;
    return () => controls.stop();
  }, [value]);
  return <>{n}</>;
}

export function HomePage({ onOpenSearch }: { onOpenSearch: () => void }) {
  const tasks = useStore((s) => s.tasks);
  const notes = useStore((s) => s.notes);
  const categories = useStore((s) => s.categories);
  const settings = useStore((s) => s.settings);
  const addNote = useStore((s) => s.addNote);
  const navigate = useNavigate();
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [sel, setSel] = useState(() => new Date());

  const { label, message } = useMemo(() => greetingForNow(), []);
  const today = todayStr();
  const selStr = format(sel, 'yyyy-MM-dd');
  const selIsToday = selStr === today;

  const weekDays = useMemo(() => {
    const start = startOfWeek(new Date(), { weekStartsOn: settings.firstDayOfWeek });
    return Array.from({ length: 7 }, (_, i) => addDays(start, i));
  }, [settings.firstDayOfWeek]);

  const openByDay = useMemo(() => {
    const map: Record<string, number> = {};
    for (const t of tasks) {
      if (!t.archived && !t.completed && t.dueDate) map[t.dueDate] = (map[t.dueDate] ?? 0) + 1;
    }
    return map;
  }, [tasks]);

  const dayTasks = useMemo(
    () =>
      tasks
        .filter(
          (t) =>
            !t.archived &&
            (t.dueDate === selStr || (selIsToday && !t.completed && isOverdue(t.dueDate, t.completed)))
        )
        .sort((a, b) => Number(a.completed) - Number(b.completed) || (a.dueTime ?? '99').localeCompare(b.dueTime ?? '99')),
    [tasks, selStr, selIsToday]
  );

  const done = dayTasks.filter((t) => t.completed).length;
  const total = dayTasks.length;
  const pct = total ? Math.round((done / total) * 100) : 0;

  const upNext = useMemo(
    () =>
      tasks
        .filter((t) => !t.archived && !t.completed && t.dueDate && t.dueDate > selStr)
        .sort((a, b) => `${a.dueDate}${a.dueTime ?? ''}`.localeCompare(`${b.dueDate}${b.dueTime ?? ''}`))[0],
    [tasks, selStr]
  );
  const upNextCat = categories.find((c) => c.id === upNext?.categoryId);

  const areas = useMemo(
    () =>
      categories
        .filter((c) => !c.archived)
        .map((c) => ({ c, count: tasks.filter((t) => !t.archived && !t.completed && t.categoryId === c.id).length })),
    [categories, tasks]
  );

  const recentNotes = useMemo(
    () =>
      notes
        .filter((n) => !n.archived)
        .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
        .slice(0, 3),
    [notes]
  );

  function openEditor(task: Task | null) {
    setEditingTask(task);
    setEditorOpen(true);
  }
  function newNote() {
    const n = addNote({ categoryId: null });
    navigate(`/notes/${n.id}`);
  }

  return (
    <div className="home">
      <div className="home__top rise">
        <span className="home__hello">
          {label}
          {settings.displayName ? `, ${settings.displayName}` : ''}
        </span>
        <button className="home__round glass glass--2" onClick={onOpenSearch} aria-label="Search">
          <Search size={18} />
        </button>
      </div>

      <div className="home__title rise" style={stagger(1)} aria-live="polite">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.div
            key={selStr}
            initial={{ opacity: 0, y: 36 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -36 }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
          >
            <span className="home__day">{format(sel, 'EEE')}</span>
            <span className="home__date">{format(sel, 'do')}</span>
          </motion.div>
        </AnimatePresence>
      </div>
      <p className="home__message rise" style={stagger(2)}>
        {selIsToday ? message : format(sel, 'EEEE, MMMM d')}
      </p>

      <div className="week rise" style={stagger(3)} role="tablist" aria-label="Pick a day">
        {weekDays.map((d) => {
          const key = format(d, 'yyyy-MM-dd');
          const active = isSameDay(d, sel);
          return (
            <motion.button
              key={key}
              role="tab"
              aria-selected={active}
              className={`week__day ${active ? 'week__day--active' : ''}`}
              whileTap={{ scale: 0.92 }}
              onClick={() => setSel(d)}
            >
              {active && (
                <motion.span layoutId="week-pill" className="week__pill" transition={{ type: 'spring', stiffness: 460, damping: 34 }} />
              )}
              <span className="week__name">{format(d, 'EEE')}</span>
              <span className="week__num">{format(d, 'd')}</span>
              <span className={`week__dot ${openByDay[key] ? 'week__dot--on' : ''}`} />
            </motion.button>
          );
        })}
      </div>

      <div className="glass glass--2 progress rise" style={stagger(4)}>
        <div className="progress__row">
          <div>
            <div className="progress__title">{selIsToday ? "Today's progress" : 'Day progress'}</div>
            <div className="progress__sub">
              {total ? `${done} out of ${total} task${total === 1 ? '' : 's'} completed` : 'Nothing planned yet'}
            </div>
          </div>
          <div className="progress__pct">
            <Counter value={pct} />
            <span>%</span>
          </div>
        </div>
        <div className="progress__track">
          <motion.div
            className="progress__fill"
            initial={false}
            animate={{ width: `${pct}%` }}
            transition={{ type: 'spring', stiffness: 120, damping: 20 }}
          />
        </div>
      </div>

      <div className="actions rise" style={stagger(5)}>
        <motion.button className="cta" whileTap={{ scale: 0.96 }} onClick={() => openEditor(null)}>
          <span>New task</span>
          <span className="cta__icon">
            <Plus size={18} />
          </span>
        </motion.button>
        <motion.button className="cta cta--ghost glass glass--2" whileTap={{ scale: 0.96 }} onClick={newNote}>
          <NotebookPen size={17} />
          <span>New note</span>
        </motion.button>
      </div>

      <h2 className="home__h2 rise" style={stagger(6)}>
        {selIsToday ? 'Focus' : 'Plan'}
      </h2>
      {dayTasks.length === 0 ? (
        <div className="empty-day rise" style={stagger(7)}>
          <Sparkles size={20} />
          <p>A clear page. Add something, or enjoy the quiet.</p>
        </div>
      ) : (
        <div className="glass glass--2 list-card rise" style={stagger(7)}>
          {dayTasks.map((task) => (
            <TaskItem key={task.id} task={task} onEdit={openEditor} />
          ))}
        </div>
      )}

      {upNext && (
        <motion.button className="upnext rise" style={stagger(8)} whileTap={{ scale: 0.98 }} onClick={() => openEditor(upNext)}>
          <span className="upnext__eyebrow">Up next · {formatDateDisplay(upNext.dueDate, settings.dateFormat)}</span>
          <span className="upnext__title">{upNext.title}</span>
          <span className="upnext__foot">
            <span>
              {upNextCat ? upNextCat.name : ''}
              {upNextCat && upNext.dueTime ? ' · ' : ''}
              {upNext.dueTime ? formatTimeDisplay(upNext.dueTime) : ''}
            </span>
            <span className="upnext__go">
              Open <ArrowUpRight size={16} />
            </span>
          </span>
        </motion.button>
      )}

      {areas.length > 0 && (
        <>
          <h2 className="home__h2 rise" style={stagger(9)}>
            Areas
          </h2>
          <div className="areas rise" style={stagger(10)}>
            {areas.map(({ c, count }) => (
              <motion.button
                key={c.id}
                className="glass glass--2 area"
                whileTap={{ scale: 0.95 }}
                onClick={() => navigate(`/categories/${c.id}`)}
              >
                <span className="area__orb" style={{ background: categoryColorVar(c.color) }} />
                <span className="area__name">{c.name}</span>
                <span className="area__count">{count} open</span>
              </motion.button>
            ))}
            <button className="area area--all" onClick={() => navigate('/categories')}>
              Manage
              <ArrowUpRight size={15} />
            </button>
          </div>
        </>
      )}

      {recentNotes.length > 0 && (
        <>
          <h2 className="home__h2 rise" style={stagger(11)}>
            Recent notes
          </h2>
          <div className="home__notes">
            {recentNotes.map((n) => (
              <NoteCard key={n.id} note={n} />
            ))}
          </div>
        </>
      )}

      <TaskEditorSheet open={editorOpen} onClose={() => setEditorOpen(false)} task={editingTask} />
    </div>
  );
}
