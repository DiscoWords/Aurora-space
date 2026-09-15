import type { AppData } from '@/types';
import { format } from 'date-fns';

export function exportAppData(data: AppData): void {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `aurora-backup-${format(new Date(), 'yyyy-MM-dd')}.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export interface ImportResult {
  ok: boolean;
  data?: AppData;
  error?: string;
}

export function validateImportedData(raw: any): ImportResult {
  if (!raw || typeof raw !== 'object') {
    return { ok: false, error: 'This file is not a valid Aurora backup.' };
  }
  const hasShape =
    Array.isArray(raw.tasks) &&
    Array.isArray(raw.notes) &&
    Array.isArray(raw.categories) &&
    raw.settings &&
    typeof raw.settings === 'object';
  if (!hasShape) {
    return { ok: false, error: 'This file is missing required data. Nothing was changed.' };
  }
  return { ok: true, data: raw as AppData };
}

export function readJsonFile(file: File): Promise<any> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        resolve(JSON.parse(String(reader.result)));
      } catch (e) {
        reject(e);
      }
    };
    reader.onerror = () => reject(reader.error);
    reader.readAsText(file);
  });
}
