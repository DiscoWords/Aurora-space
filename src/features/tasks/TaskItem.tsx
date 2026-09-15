import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, Clock, MoreHorizontal } from 'lucide-react';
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
      layout
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, height: 0, marginBottom: 0 }}
      transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
      className="task-item"
    >
      <button
        className={`task-item__check ${task.completed ? 'task-item__check--done' : ''}`}
        style={{ borderColor: category ? categoryColorVar(category.color) : 'var(--glass-border)' }}
        onClick={() => toggle(task.id)}
        aria-label={task.completed ? 'Mark incomplete' : 'Mark complete'}
        aria-pressed={task.completed}
      >
        <AnimatePresence>
          {task.completed && (
            <motion.span
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 500, damping: 22 }}
              className="task-item__checkmark"
            >
              <Check size={13} strokeWidth={3} />
            </motion.span>
          )}
        </AnimatePresence>
      </button>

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
