import {
  format,
  parseISO,
  isToday,
  isTomorrow,
  isYesterday,
  isPast,
  startOfDay,
} from 'date-fns';
import type { DateFormat } from '@/types';

export function todayStr(): string {
  return format(new Date(), 'yyyy-MM-dd');
}

export function formatDateDisplay(dateStr: string | null, fmt: DateFormat): string {
  if (!dateStr) return '';
  const d = parseISO(dateStr);
  if (isToday(d)) return 'Today';
  if (isTomorrow(d)) return 'Tomorrow';
  if (isYesterday(d)) return 'Yesterday';
  return format(d, fmt);
}

export function formatTimeDisplay(time: string | null): string {
  if (!time) return '';
  const [h, m] = time.split(':').map(Number);
  const d = new Date();
  d.setHours(h, m, 0, 0);
  return format(d, 'h:mm a');
}

export function isOverdue(dateStr: string | null, completed: boolean): boolean {
  if (!dateStr || completed) return false;
  const d = startOfDay(parseISO(dateStr));
  return isPast(d) && !isToday(d);
}

export function isDueToday(dateStr: string | null): boolean {
  if (!dateStr) return false;
  return isToday(parseISO(dateStr));
}

export function isDueTomorrow(dateStr: string | null): boolean {
  if (!dateStr) return false;
  return isTomorrow(parseISO(dateStr));
}

export function greetingForNow(): { label: string; message: string } {
  const hour = new Date().getHours();
  if (hour < 5) return { label: 'Good night', message: 'A quiet hour for quiet thoughts.' };
  if (hour < 12) return { label: 'Good morning', message: "Let's make today count." };
  if (hour < 17) return { label: 'Good afternoon', message: 'Keep the momentum going.' };
  if (hour < 21) return { label: 'Good evening', message: 'A good time to wrap things up.' };
  return { label: 'Good night', message: 'Rest well — tomorrow is ready when you are.' };
}
