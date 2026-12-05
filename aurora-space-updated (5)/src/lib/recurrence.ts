import { addDays, addMonths, format, getDay, parseISO, startOfDay } from 'date-fns';
import type { Task } from '@/types';

/** Next due date (yyyy-MM-dd) after completing a repeating task. */
export function nextOccurrence(task: Task): string | null {
  if (task.recurrence === 'none') return null;
  const today = startOfDay(new Date());
  let base = task.dueDate ? startOfDay(parseISO(task.dueDate)) : today;
  if (base < today) base = today; // overdue: continue from today

  switch (task.recurrence) {
    case 'daily':
      return format(addDays(base, 1), 'yyyy-MM-dd');
    case 'weekly':
      return format(addDays(base, 7), 'yyyy-MM-dd');
    case 'monthly':
      return format(addMonths(base, 1), 'yyyy-MM-dd');
    case 'weekdays': {
      const days = task.repeatDays ?? [];
      if (!days.length) return null;
      for (let i = 1; i <= 7; i++) {
        const d = addDays(base, i);
        if (days.includes(getDay(d))) return format(d, 'yyyy-MM-dd');
      }
      return null;
    }
    default:
      return null;
  }
}

/** First date from today (inclusive) that falls on one of the chosen weekdays. */
export function firstMatchingDate(days: number[]): string | null {
  const today = startOfDay(new Date());
  for (let i = 0; i < 7; i++) {
    const d = addDays(today, i);
    if (days.includes(getDay(d))) return format(d, 'yyyy-MM-dd');
  }
  return null;
}
