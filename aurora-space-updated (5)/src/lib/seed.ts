import { createId } from './id';
import { format, addDays, subDays } from 'date-fns';
import type { AppData, Category, Note, Task } from '@/types';

const CURRENT_SCHEMA = 1;

function d(offset: number): string {
  return format(addDays(new Date(), offset), 'yyyy-MM-dd');
}

export function createDefaultCategories(): Category[] {
  const now = new Date().toISOString();
  const defs: { name: string; color: string; icon: string }[] = [
    { name: 'Project', color: 'blue', icon: 'Briefcase' },
    { name: 'Study', color: 'mint', icon: 'BookOpen' },
    { name: 'Personal', color: 'purple', icon: 'Sparkles' },
    { name: 'Health', color: 'coral', icon: 'HeartPulse' },
    { name: 'Finance', color: 'amber', icon: 'Wallet' },
    { name: 'Other', color: 'gray', icon: 'Circle' },
  ];
  return defs.map((c, i) => ({
    id: createId('cat'),
    name: c.name,
    color: c.color,
    icon: c.icon,
    createdAt: now,
    order: i,
    archived: false,
  }));
}

export function createSeedData(categories: Category[]): { tasks: Task[]; notes: Note[] } {
  const now = new Date().toISOString();
  const byName = (n: string) => categories.find((c) => c.name === n)?.id ?? null;

  const taskDefs: Array<Partial<Task> & { title: string }> = [
    {
      title: 'Finish project draft',
      categoryId: byName('Project'),
      dueDate: d(0),
      dueTime: '17:00',
      priority: 'high',
    },
    {
      title: 'Review lecture notes',
      categoryId: byName('Study'),
      dueDate: d(0),
      priority: 'medium',
    },
    {
      title: 'Prepare presentation',
      categoryId: byName('Project'),
      dueDate: d(1),
      dueTime: '10:30',
      priority: 'medium',
    },
    {
      title: 'Read research paper',
      categoryId: byName('Study'),
      dueDate: d(2),
      priority: 'low',
    },
    {
      title: 'Buy groceries',
      categoryId: byName('Personal'),
      dueDate: d(0),
      priority: 'none',
    },
    {
      title: 'Morning run',
      categoryId: byName('Health'),
      dueDate: d(-1),
      priority: 'low',
      completed: true,
    },
    {
      title: 'Pay electricity bill',
      categoryId: byName('Finance'),
      dueDate: d(-2),
      priority: 'urgent',
    },
    {
      title: 'Sketch new idea',
      categoryId: byName('Personal'),
      dueDate: null,
      priority: 'none',
    },
  ];

  const tasks: Task[] = taskDefs.map((t, i) => ({
    id: createId('task'),
    title: t.title,
    description: '',
    categoryId: t.categoryId ?? null,
    createdAt: now,
    updatedAt: now,
    dueDate: t.dueDate ?? null,
    dueTime: t.dueTime ?? null,
    priority: t.priority ?? 'none',
    completed: !!t.completed,
    completedAt: t.completed ? subDays(new Date(), 1).toISOString() : null,
    tags: [],
    subtasks: [],
    recurrence: 'none',
    archived: false,
    order: i,
  }));

  const noteDefs: Array<{ title: string; content: string; categoryId: string | null; pinned?: boolean; tags?: string[] }> = [
    {
      title: 'Research ideas',
      content:
        '# Research ideas\n\n- Look into flood depth uncertainty models\n- Compare two calibration approaches\n- Draft a short methods outline\n\nSomething to revisit before the next meeting.',
      categoryId: byName('Study'),
      pinned: true,
      tags: ['research'],
    },
    {
      title: 'Project meeting notes',
      content:
        '## Meeting — Kickoff\n\nDiscussed scope and timeline.\n\n- [ ] Share draft with team\n- [ ] Confirm deadline\n- [x] Set up shared folder',
      categoryId: byName('Project'),
      tags: ['meeting'],
    },
    {
      title: 'Exam summary',
      content: '## Key concepts\n\n1. Definitions\n2. Core formulas\n3. Worked examples\n\nReview twice before the exam.',
      categoryId: byName('Study'),
      tags: ['exam'],
    },
    {
      title: 'Random thoughts',
      content: 'Just a quiet space for whatever comes to mind. No pressure to organize this one.',
      categoryId: byName('Personal'),
      tags: [],
    },
  ];

  const notes: Note[] = noteDefs.map((n) => ({
    id: createId('note'),
    title: n.title,
    content: n.content,
    categoryId: n.categoryId,
    createdAt: now,
    updatedAt: now,
    tags: n.tags ?? [],
    pinned: !!n.pinned,
    favorite: false,
    archived: false,
  }));

  return { tasks, notes };
}

export function createInitialAppData(): AppData {
  const categories = createDefaultCategories();
  const { tasks, notes } = createSeedData(categories);
  return {
    schemaVersion: CURRENT_SCHEMA,
    tasks,
    notes,
    categories,
    settings: {
      schemaVersion: CURRENT_SCHEMA,
      displayName: 'there',
      greetingStyle: 'time-aware',
      theme: 'system',
      gradientPreset: 'aurora',
      gradientColors: { primary: '#ff5f1f', secondary: '#ff9d8a', accent: '#ffd3b3' },
      backgroundIntensity: 60,
      animationSpeed: 55,
      blurAmount: 60,
      glassAmount: 60,
      startPage: 'home',
      defaultCategoryId: categories.find((c) => c.name === 'Other')?.id ?? null,
      defaultPriority: 'none',
      completedBehavior: 'keep-in-place',
      dateFormat: 'MMM d',
      firstDayOfWeek: 1,
    },
  };
}

export const SCHEMA_VERSION = CURRENT_SCHEMA;
