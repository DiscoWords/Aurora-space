import { create } from 'zustand';
import type { AppData, Category, Note, Priority, Settings, Subtask, Task } from '@/types';
import { createId } from '@/lib/id';
import { loadAppData, saveAppData, clearAppData } from '@/lib/storage';
import { createInitialAppData } from '@/lib/seed';
import { nextOccurrence } from '@/lib/recurrence';
import type { SyncPayload } from '@/lib/syncMerge';

interface StoreState extends AppData {
  deleted: Record<string, string>;
  applySynced: (p: SyncPayload) => void;
  // task actions
  addTask: (input: Partial<Task> & { title: string }) => Task;
  updateTask: (id: string, patch: Partial<Task>) => void;
  toggleTaskCompleted: (id: string) => void;
  deleteTask: (id: string) => void;
  restoreTask: (task: Task) => void;
  reorderTasks: (orderedIds: string[]) => void;
  addSubtask: (taskId: string, title: string) => void;
  toggleSubtask: (taskId: string, subtaskId: string) => void;
  removeSubtask: (taskId: string, subtaskId: string) => void;

  // note actions
  addNote: (input?: Partial<Note>) => Note;
  updateNote: (id: string, patch: Partial<Note>) => void;
  deleteNote: (id: string) => void;
  restoreNote: (note: Note) => void;
  duplicateNote: (id: string) => void;

  // category actions
  addCategory: (input: Partial<Category> & { name: string }) => Category;
  updateCategory: (id: string, patch: Partial<Category>) => void;
  deleteCategory: (id: string) => void;
  reorderCategories: (orderedIds: string[]) => void;

  // settings
  updateSettings: (patch: Partial<Settings>) => void;

  // data management
  replaceAllData: (data: AppData) => void;
  mergeData: (data: AppData) => void;
  resetAllData: () => void;
}

function persist(get: () => StoreState) {
  const { tasks, notes, categories, settings, schemaVersion, deleted } = get();
  saveAppData({ tasks, notes, categories, settings, schemaVersion, deleted });
}

const initial = loadAppData();

const nowIso = () => new Date().toISOString();

export const useStore = create<StoreState>((set, get) => ({
  ...initial,
  deleted: initial.deleted ?? {},

  applySynced: (p) => {
    set(() => ({ tasks: p.tasks, notes: p.notes, categories: p.categories, deleted: p.deleted }));
    persist(get);
  },

  addTask: (input) => {
    const now = new Date().toISOString();
    const maxOrder = get().tasks.reduce((m, t) => Math.max(m, t.order), -1);
    const task: Task = {
      id: createId('task'),
      title: input.title,
      description: input.description ?? '',
      categoryId: input.categoryId ?? get().settings.defaultCategoryId,
      createdAt: now,
      updatedAt: now,
      dueDate: input.dueDate ?? null,
      dueTime: input.dueTime ?? null,
      priority: input.priority ?? get().settings.defaultPriority,
      completed: false,
      completedAt: null,
      tags: input.tags ?? [],
      subtasks: input.subtasks ?? [],
      recurrence: input.recurrence ?? 'none',
      archived: false,
      order: maxOrder + 1,
    };
    set((s) => ({ tasks: [...s.tasks, task] }));
    persist(get);
    return task;
  },

  updateTask: (id, patch) => {
    set((s) => ({
      tasks: s.tasks.map((t) => (t.id === id ? { ...t, ...patch, updatedAt: new Date().toISOString() } : t)),
    }));
    persist(get);
  },

  toggleTaskCompleted: (id) => {
    const target = get().tasks.find((t) => t.id === id);
    if (!target) return;
    const now = nowIso();
    const completing = !target.completed;
    let spawned: Task | null = null;

    // Repeating task: completing it creates the next occurrence.
    if (completing && target.recurrence !== 'none') {
      const next = nextOccurrence(target);
      if (next) {
        const dup = get().tasks.some(
          (t) => t.id !== id && !t.archived && !t.completed && t.title === target.title && t.recurrence === target.recurrence && t.dueDate === next
        );
        if (!dup) {
          const maxOrder = get().tasks.reduce((m, t) => Math.max(m, t.order), -1);
          spawned = {
            ...target,
            id: createId('task'),
            createdAt: now,
            updatedAt: now,
            dueDate: next,
            completed: false,
            completedAt: null,
            subtasks: target.subtasks.map((sub) => ({ ...sub, id: createId('sub'), completed: false })),
            order: maxOrder + 1,
          };
        }
      }
    }

    set((s) => ({
      tasks: [
        ...s.tasks.map((t) => (t.id === id ? { ...t, completed: completing, completedAt: completing ? now : null, updatedAt: now } : t)),
        ...(spawned ? [spawned] : []),
      ],
    }));
    persist(get);
  },

  deleteTask: (id) => {
    set((s) => ({ tasks: s.tasks.filter((t) => t.id !== id), deleted: { ...s.deleted, [id]: nowIso() } }));
    persist(get);
  },

  restoreTask: (task) => {
    set((s) => {
      const { [task.id]: _gone, ...rest } = s.deleted;
      return { tasks: [...s.tasks, { ...task, updatedAt: nowIso() }], deleted: rest };
    });
    persist(get);
  },

  reorderTasks: (orderedIds) => {
    set((s) => {
      const map = new Map(orderedIds.map((id, i) => [id, i]));
      return {
        tasks: s.tasks.map((t) =>
          map.has(t.id) && t.order !== map.get(t.id)! ? { ...t, order: map.get(t.id)!, updatedAt: nowIso() } : t
        ),
      };
    });
    persist(get);
  },

  addSubtask: (taskId, title) => {
    const sub: Subtask = { id: createId('sub'), title, completed: false };
    set((s) => ({
      tasks: s.tasks.map((t) => (t.id === taskId ? { ...t, subtasks: [...t.subtasks, sub], updatedAt: nowIso() } : t)),
    }));
    persist(get);
  },

  toggleSubtask: (taskId, subtaskId) => {
    set((s) => ({
      tasks: s.tasks.map((t) =>
        t.id === taskId
          ? {
              ...t,
              subtasks: t.subtasks.map((sub) => (sub.id === subtaskId ? { ...sub, completed: !sub.completed } : sub)),
              updatedAt: nowIso(),
            }
          : t
      ),
    }));
    persist(get);
  },

  removeSubtask: (taskId, subtaskId) => {
    set((s) => ({
      tasks: s.tasks.map((t) => (t.id === taskId ? { ...t, subtasks: t.subtasks.filter((sub) => sub.id !== subtaskId), updatedAt: nowIso() } : t)),
    }));
    persist(get);
  },

  addNote: (input) => {
    const now = new Date().toISOString();
    const note: Note = {
      id: createId('note'),
      title: input?.title ?? '',
      content: input?.content ?? '',
      categoryId: input?.categoryId ?? null,
      createdAt: now,
      updatedAt: now,
      tags: input?.tags ?? [],
      pinned: false,
      favorite: false,
      archived: false,
    };
    set((s) => ({ notes: [note, ...s.notes] }));
    persist(get);
    return note;
  },

  updateNote: (id, patch) => {
    set((s) => ({
      notes: s.notes.map((n) => (n.id === id ? { ...n, ...patch, updatedAt: new Date().toISOString() } : n)),
    }));
    persist(get);
  },

  deleteNote: (id) => {
    set((s) => ({ notes: s.notes.filter((n) => n.id !== id), deleted: { ...s.deleted, [id]: nowIso() } }));
    persist(get);
  },

  restoreNote: (note) => {
    set((s) => {
      const { [note.id]: _gone, ...rest } = s.deleted;
      return { notes: [{ ...note, updatedAt: nowIso() }, ...s.notes], deleted: rest };
    });
    persist(get);
  },

  duplicateNote: (id) => {
    const note = get().notes.find((n) => n.id === id);
    if (!note) return;
    const now = new Date().toISOString();
    const copy: Note = { ...note, id: createId('note'), title: `${note.title} (copy)`, createdAt: now, updatedAt: now, pinned: false };
    set((s) => ({ notes: [copy, ...s.notes] }));
    persist(get);
  },

  addCategory: (input) => {
    const maxOrder = get().categories.reduce((m, c) => Math.max(m, c.order), -1);
    const cat: Category = {
      id: createId('cat'),
      name: input.name,
      color: input.color ?? 'blue',
      icon: input.icon ?? 'Circle',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      order: maxOrder + 1,
      archived: false,
    };
    set((s) => ({ categories: [...s.categories, cat] }));
    persist(get);
    return cat;
  },

  updateCategory: (id, patch) => {
    set((s) => ({ categories: s.categories.map((c) => (c.id === id ? { ...c, ...patch, updatedAt: nowIso() } : c)) }));
    persist(get);
  },

  deleteCategory: (id) => {
    set((s) => ({
      categories: s.categories.filter((c) => c.id !== id),
      tasks: s.tasks.map((t) => (t.categoryId === id ? { ...t, categoryId: null, updatedAt: nowIso() } : t)),
      notes: s.notes.map((n) => (n.categoryId === id ? { ...n, categoryId: null, updatedAt: nowIso() } : n)),
      deleted: { ...s.deleted, [id]: nowIso() },
    }));
    persist(get);
  },

  reorderCategories: (orderedIds) => {
    set((s) => {
      const map = new Map(orderedIds.map((id, i) => [id, i]));
      return { categories: s.categories.map((c) => (map.has(c.id) && c.order !== map.get(c.id)! ? { ...c, order: map.get(c.id)!, updatedAt: nowIso() } : c)) };
    });
    persist(get);
  },

  updateSettings: (patch) => {
    set((s) => ({ settings: { ...s.settings, ...patch } }));
    persist(get);
  },

  replaceAllData: (data) => {
    set((s) => ({ ...data, deleted: { ...s.deleted, ...(data.deleted ?? {}) } }));
    persist(get);
  },

  mergeData: (data) => {
    set((s) => ({
      tasks: [...s.tasks, ...data.tasks.map((t) => ({ ...t, id: createId('task') }))],
      notes: [...s.notes, ...data.notes.map((n) => ({ ...n, id: createId('note') }))],
      categories: [...s.categories, ...data.categories.map((c) => ({ ...c, id: createId('cat') }))],
    }));
    persist(get);
  },

  resetAllData: () => {
    clearAppData();
    set((s) => {
      // tombstone everything that existed so a connected sync doesn't bring it back
      const deleted = { ...s.deleted };
      const t = nowIso();
      for (const x of [...s.tasks, ...s.notes, ...s.categories]) deleted[x.id] = t;
      return { ...createInitialAppData(), deleted };
    });
    persist(get);
  },
}));

export function usePriorityWeight(p: Priority): number {
  return { none: 0, low: 1, medium: 2, high: 3, urgent: 4 }[p];
}
