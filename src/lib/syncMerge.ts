import type { Category, Note, Task } from '@/types';

export interface SyncPayload {
  tasks: Task[];
  notes: Note[];
  categories: Category[];
  deleted: Record<string, string>;
}

type Item = { id: string; updatedAt?: string; createdAt?: string };
const stamp = (x: Item) => x.updatedAt ?? x.createdAt ?? '';

function mergeList<T extends Item>(local: T[], remote: T[], deleted: Record<string, string>): T[] {
  const map = new Map<string, T>();
  for (const item of local) map.set(item.id, item);
  for (const item of remote) {
    const mine = map.get(item.id);
    if (!mine || stamp(item) > stamp(mine)) map.set(item.id, item);
  }
  return [...map.values()].filter((item) => {
    const t = deleted[item.id];
    return !t || t < stamp(item);
  });
}

export function mergePayloads(local: SyncPayload, remote: SyncPayload): SyncPayload {
  const deleted: Record<string, string> = { ...remote.deleted };
  for (const [id, t] of Object.entries(local.deleted)) {
    if (!deleted[id] || t > deleted[id]) deleted[id] = t;
  }
  return {
    tasks: mergeList(local.tasks, remote.tasks, deleted),
    notes: mergeList(local.notes, remote.notes, deleted),
    categories: mergeList(local.categories, remote.categories, deleted),
    deleted,
  };
}

/** Stable string for comparing two payloads regardless of array order. */
export function fingerprint(p: SyncPayload): string {
  const by = <T extends { id: string }>(a: T[]) => [...a].sort((x, y) => (x.id < y.id ? -1 : 1));
  const keys = Object.keys(p.deleted).sort();
  return JSON.stringify([by(p.tasks), by(p.notes), by(p.categories), keys.map((k) => [k, p.deleted[k]])]);
}
