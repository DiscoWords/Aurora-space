import { create } from 'zustand';
import { useStore } from '@/store/useStore';
import { fingerprint, mergePayloads, type SyncPayload } from './syncMerge';

const CFG_KEY = 'aurora.sync.v1';
const FILE = 'aurora-space-sync.json';
const API = 'https://api.github.com';

interface SyncConfig {
  token: string;
  gistId: string;
}

export type SyncState = 'off' | 'idle' | 'syncing' | 'error';
interface SyncStatus {
  state: SyncState;
  lastSync: string | null;
  error: string | null;
  set: (p: Partial<SyncStatus>) => void;
}

export function getConfig(): SyncConfig | null {
  try {
    const raw = localStorage.getItem(CFG_KEY);
    return raw ? (JSON.parse(raw) as SyncConfig) : null;
  } catch {
    return null;
  }
}
function saveConfig(cfg: SyncConfig) {
  localStorage.setItem(CFG_KEY, JSON.stringify(cfg));
}

export const useSyncStatus = create<SyncStatus>((set) => ({
  state: getConfig() ? 'idle' : 'off',
  lastSync: localStorage.getItem('aurora.sync.last'),
  error: null,
  set: (p) => set(p),
}));

async function gh(token: string, path: string, init: RequestInit = {}) {
  let res: Response;
  try {
    res = await fetch(API + path, {
      ...init,
      cache: 'no-store',
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: 'application/vnd.github+json',
        ...(init.body ? { 'Content-Type': 'application/json' } : {}),
      },
    });
  } catch {
    throw new Error('Could not reach GitHub. Check your internet connection, or turn off any VPN / ad-blocker for api.github.com.');
  }
  if (res.status === 401) throw new Error('GitHub rejected the token. Check that it is correct and not expired.');
  if (res.status === 403 || res.status === 429) throw new Error('GitHub is limiting requests right now. Try again in a minute.');
  if (!res.ok) throw new Error(`GitHub error (${res.status}).`);
  return res;
}

function localPayload(): SyncPayload {
  const s = useStore.getState();
  return { tasks: s.tasks, notes: s.notes, categories: s.categories, deleted: s.deleted ?? {} };
}

function parseRemote(text: string): SyncPayload {
  const raw = JSON.parse(text);
  return {
    tasks: Array.isArray(raw.tasks) ? raw.tasks : [],
    notes: Array.isArray(raw.notes) ? raw.notes : [],
    categories: Array.isArray(raw.categories) ? raw.categories : [],
    deleted: raw.deleted && typeof raw.deleted === 'object' ? raw.deleted : {},
  };
}

async function readGist(cfg: SyncConfig): Promise<SyncPayload> {
  const res = await gh(cfg.token, `/gists/${cfg.gistId}`);
  const json = await res.json();
  const file = json.files?.[FILE];
  if (!file) throw new Error('The sync file was not found in your gist.');
  let content: string = file.content;
  if (file.truncated && file.raw_url) content = await (await fetch(file.raw_url, { cache: 'no-store' })).text();
  return parseRemote(content);
}

async function writeGist(cfg: SyncConfig, payload: SyncPayload) {
  await gh(cfg.token, `/gists/${cfg.gistId}`, {
    method: 'PATCH',
    body: JSON.stringify({ files: { [FILE]: { content: JSON.stringify(payload) } } }),
  });
}

async function findGist(token: string): Promise<string | null> {
  for (let page = 1; page <= 5; page++) {
    const res = await gh(token, `/gists?per_page=100&page=${page}`);
    const list = (await res.json()) as any[];
    const hit = list.find((g) => g.files && g.files[FILE]);
    if (hit) return hit.id;
    if (list.length < 100) break;
  }
  return null;
}

let applying = false;
function apply(p: SyncPayload) {
  applying = true;
  useStore.getState().applySynced(p);
  applying = false;
}

function markOk() {
  const now = new Date().toISOString();
  localStorage.setItem('aurora.sync.last', now);
  useSyncStatus.getState().set({ state: 'idle', lastSync: now, error: null });
}

let running = false;
let queued = false;

export async function syncNow(): Promise<void> {
  const cfg = getConfig();
  if (!cfg) return;
  if (running) {
    queued = true;
    return;
  }
  running = true;
  useSyncStatus.getState().set({ state: 'syncing', error: null });
  try {
    const remote = await readGist(cfg);
    const local = localPayload(); // snapshot after the network read, applied synchronously
    const merged = mergePayloads(local, remote);
    const mergedFp = fingerprint(merged);
    if (mergedFp !== fingerprint(local)) apply(merged);
    if (mergedFp !== fingerprint(remote)) await writeGist(cfg, merged);
    markOk();
  } catch (e: any) {
    const offline = typeof navigator !== 'undefined' && !navigator.onLine;
    useSyncStatus.getState().set({
      state: 'error',
      error: offline ? 'You are offline. Changes will sync when you are back online.' : e?.message ?? 'Sync failed.',
    });
  } finally {
    running = false;
    if (queued) {
      queued = false;
      void syncNow();
    }
  }
}

export type ConnectResult = { kind: 'created' } | { kind: 'exists'; gistId: string };

/** Step 1: verify the token and look for an existing sync gist. */
export async function connect(token: string): Promise<ConnectResult> {
  token = token.trim();
  if (!token) throw new Error('Paste your GitHub token first.');
  const me = await gh(token, '/user');
  const scopes = me.headers.get('x-oauth-scopes');
  if (scopes !== null && !scopes.split(',').map((s) => s.trim()).includes('gist')) {
    throw new Error('This token does not have the "gist" permission. Create a classic token and tick "gist".');
  }
  const existing = await findGist(token);
  if (existing) return { kind: 'exists', gistId: existing };

  const res = await gh(token, '/gists', {
    method: 'POST',
    body: JSON.stringify({
      description: 'Aurora Space sync data (managed by the app, please do not edit)',
      public: false,
      files: { [FILE]: { content: JSON.stringify(localPayload()) } },
    }),
  });
  const json = await res.json();
  saveConfig({ token, gistId: json.id });
  markOk();
  return { kind: 'created' };
}

/** Step 2 (only when cloud data already exists): choose how to combine it with this device. */
export async function adopt(token: string, gistId: string, mode: 'replace' | 'merge'): Promise<void> {
  const cfg = { token: token.trim(), gistId };
  const remote = await readGist(cfg);
  // safety copy of this device's data before touching anything
  try {
    localStorage.setItem('aurora.appData.backup', localStorage.getItem('aurora.appData.v1') ?? '');
  } catch {
    /* ignore */
  }
  saveConfig(cfg);
  if (mode === 'replace') {
    apply(remote);
    markOk();
  } else {
    const merged = mergePayloads(localPayload(), remote);
    apply(merged);
    await writeGist(cfg, merged);
    markOk();
  }
}

export function disconnect() {
  localStorage.removeItem(CFG_KEY);
  localStorage.removeItem('aurora.sync.last');
  useSyncStatus.getState().set({ state: 'off', lastSync: null, error: null });
}

let started = false;
export function startAutoSync() {
  if (started) return;
  started = true;

  let timer: number | undefined;
  const schedule = () => {
    if (!getConfig()) return;
    window.clearTimeout(timer);
    timer = window.setTimeout(() => void syncNow(), 2500);
  };

  useStore.subscribe((s, prev) => {
    if (applying) return;
    if (s.tasks !== prev.tasks || s.notes !== prev.notes || s.categories !== prev.categories || s.deleted !== prev.deleted) {
      schedule();
    }
  });

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') void syncNow();
  });
  window.addEventListener('online', () => void syncNow());
  window.setInterval(() => {
    if (document.visibilityState === 'visible' && navigator.onLine) void syncNow();
  }, 60000);

  void syncNow();
}
