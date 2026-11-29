import type { AppData } from '@/types';
import { createInitialAppData, SCHEMA_VERSION } from './seed';

const STORAGE_KEY = 'aurora.appData.v1';

function migrate(data: any): AppData {
  // Placeholder migration chain. If schemaVersion is missing or older,
  // fall back gracefully instead of crashing. Extend this switch as the
  // schema evolves.
  if (!data || typeof data !== 'object') return createInitialAppData();

  const version = data.schemaVersion ?? 1;
  if (version < SCHEMA_VERSION) {
    data.schemaVersion = SCHEMA_VERSION;
  }

  const safe: AppData = {
    schemaVersion: SCHEMA_VERSION,
    tasks: Array.isArray(data.tasks) ? data.tasks : [],
    notes: Array.isArray(data.notes) ? data.notes : [],
    categories: Array.isArray(data.categories) ? data.categories : [],
    settings: { ...createInitialAppData().settings, ...(data.settings ?? {}) },
    deleted: data.deleted && typeof data.deleted === 'object' ? data.deleted : {},
  };
  return safe;
}

export function loadAppData(): AppData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialAppData();
    const parsed = JSON.parse(raw);
    return migrate(parsed);
  } catch (err) {
    console.warn('Aurora: failed to load local data, starting fresh.', err);
    return createInitialAppData();
  }
}

export function saveAppData(data: AppData): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch (err) {
    console.warn('Aurora: failed to save local data.', err);
  }
}

export function clearAppData(): void {
  localStorage.removeItem(STORAGE_KEY);
}
