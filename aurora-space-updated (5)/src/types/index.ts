export type Priority = 'none' | 'low' | 'medium' | 'high' | 'urgent';

export type Recurrence = 'none' | 'daily' | 'weekly' | 'weekdays' | 'monthly';

export interface Subtask {
  id: string;
  title: string;
  completed: boolean;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  categoryId: string | null;
  createdAt: string;
  updatedAt: string;
  dueDate: string | null; // 'yyyy-MM-dd'
  dueTime: string | null; // 'HH:mm'
  priority: Priority;
  completed: boolean;
  completedAt: string | null;
  tags: string[];
  subtasks: Subtask[];
  recurrence: Recurrence;
  repeatDays?: number[]; // 0 = Sunday ... 6 = Saturday, used when recurrence = 'weekdays'
  archived: boolean;
  order: number;
}

export interface Note {
  id: string;
  title: string;
  content: string;
  categoryId: string | null;
  createdAt: string;
  updatedAt: string;
  tags: string[];
  pinned: boolean;
  favorite: boolean;
  archived: boolean;
}

export interface Category {
  id: string;
  name: string;
  color: string; // token key, e.g. 'blue'
  icon: string; // lucide icon name
  createdAt: string;
  updatedAt?: string;
  order: number;
  archived: boolean;
}

export type ThemeMode = 'light' | 'dark' | 'system';
export type GradientPreset = 'aurora' | 'ocean' | 'sunset' | 'midnight' | 'minimal' | 'custom';
export type StartPage = 'home' | 'tasks' | 'notes' | 'planner';
export type DateFormat = 'MMM d' | 'd MMM' | 'yyyy-MM-dd' | 'MM/dd/yyyy';

export interface GradientColors {
  primary: string;
  secondary: string;
  accent: string;
}

export interface Settings {
  schemaVersion: number;
  displayName: string;
  greetingStyle: 'time-aware' | 'simple';
  theme: ThemeMode;
  gradientPreset: GradientPreset;
  gradientColors: GradientColors;
  backgroundIntensity: number; // 0-100
  animationSpeed: number; // 0-100 (0 = reduced)
  blurAmount: number; // 0-100
  glassAmount: number; // 0-100
  startPage: StartPage;
  defaultCategoryId: string | null;
  defaultPriority: Priority;
  completedBehavior: 'keep-in-place' | 'move-to-bottom';
  dateFormat: DateFormat;
  firstDayOfWeek: 0 | 1; // 0 = Sunday, 1 = Monday
}

export interface AppData {
  schemaVersion: number;
  tasks: Task[];
  notes: Note[];
  categories: Category[];
  settings: Settings;
  deleted?: Record<string, string>; // id -> deletion time (for sync)
}
