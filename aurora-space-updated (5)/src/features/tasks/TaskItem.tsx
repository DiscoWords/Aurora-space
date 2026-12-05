import { useState } from 'react';
import { motion } from 'framer-motion';
import { Clock, MoreHorizontal } from 'lucide-react';
import type { Task } from '@/types';
import { useStore } from '@/store/useStore';
import { categoryColorVar, PRIORITY_COLOR_VAR } from '@/lib/categoryColors';
import { formatTimeDisplay } from '@/lib/date';
import { TaskContextMenu } from './TaskContextMenu';
import './TaskItem.css';

export function TaskItem({ task, onEdit }: { task: Task; onEdit: (task: Task) => void }) {
  const toggle = useStore((s) => s.toggleTaskCompleted);
  const categories = useStore((s) => s.categories);
  const category = categories.find((c) => c.id === task.categoryId);
  const [menuOpen, setMenuOpen] = useState(false);

  const subtaskDone = task.subtasks.filter((s) => s.completed).length;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, height: 0, marginBottom: 0 }}
      transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
      className="task-item"
    >
      <motion.button
        className={`task-item__check ${task.completed ? 'task-item__check--done' : ''}`}
        style={{ '--check': category ? categoryColorVar(category.color) : 'var(--accent)' } as React.CSSProperties}
        onClick={() => {
          if (!task.completed) navigator.vibrate?.(10);
          toggle(task.id);
        }}
        whileTap={{ scale: 0.82 }}
        aria-label={task.completed ? 'Mark incomplete' : 'Mark complete'}
        aria-pressed={task.completed}
      >
        <motion.span
          className="task-item__fill"
          initial={false}
          animate={{ scale: task.completed ? 1 : 0 }}
          transition={{ type: 'spring', stiffness: 420, damping: 24 }}
        />
        <svg viewBox="0 0 24 24" className="task-item__tick" aria-hidden="true">
          <motion.path
            d="M5.5 12.5l4.2 4.2L18.5 8"
            fill="none"
            stroke="white"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={false}
            animate={{ pathLength: task.completed ? 1 : 0, opacity: task.completed ? 1 : 0 }}
            transition={{ duration: 0.28, delay: task.completed ? 0.08 : 0 }}
          />
        </svg>
      </motion.button>

      <button className="task-item__body" onClick={() => onEdit(task)}>
        <span className={`task-item__title ${task.completed ? 'task-item__title--done' : ''}`}>{task.title}</span>
        <span className="task-item__meta">
          {category && (
            <span className="task-item__meta-dot" style={{ background: categoryColorVar(category.color) }} />
          )}
          {category && <span>{category.name}</span>}
          {task.dueTime && (
            <span className="task-item__time">
              <Clock size={11} /> {formatTimeDisplay(task.dueTime)}
            </span>
          )}
          {task.subtasks.length > 0 && (
            <span>
              {subtaskDone}/{task.subtasks.length}
            </span>
          )}
          {task.priority !== 'none' && (
            <span className="task-item__priority-dot" style={{ background: PRIORITY_COLOR_VAR[task.priority] }} />
          )}
        </span>
      </button>

      <button className="task-item__more" onClick={() => setMenuOpen(true)} aria-label="More options">
        <MoreHorizontal size={17} />
      </button>

      <TaskContextMenu open={menuOpen} onClose={() => setMenuOpen(false)} task={task} onEdit={() => onEdit(task)} />
    </motion.div>
  );
}
