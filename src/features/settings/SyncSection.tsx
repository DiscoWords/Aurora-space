import { useState } from 'react';
import { Cloud, RefreshCw, Unlink } from 'lucide-react';
import { GlassButton, GlassInput } from '@/components/Glass';
import { adopt, connect, disconnect, syncNow, useSyncStatus } from '@/lib/sync';
import { useStore } from '@/store/useStore';

export function SyncSection() {
  const { state, lastSync, error } = useSyncStatus();
  const counts = useStore((s) => `${s.tasks.length} tasks · ${s.notes.length} notes · ${s.categories.length} areas`);
  const [token, setToken] = useState('');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [pending, setPending] = useState<{ token: string; gistId: string } | null>(null);

  async function handleConnect() {
    setBusy(true);
    setMsg(null);
    try {
      const res = await connect(token);
      if (res.kind === 'exists') setPending({ token: token.trim(), gistId: res.gistId });
      else setToken('');
    } catch (e: any) {
      setMsg(e?.message ?? 'Could not connect.');
    } finally {
      setBusy(false);
    }
  }

  async function choose(mode: 'replace' | 'merge') {
    if (!pending) return;
    setBusy(true);
    try {
      await adopt(pending.token, pending.gistId, mode);
      setPending(null);
      setToken('');
    } catch (e: any) {
      setMsg(e?.message ?? 'Could not connect.');
    } finally {
      setBusy(false);
    }
  }

  const connected = state !== 'off';
  const statusText =
    state === 'syncing'
      ? 'Syncing…'
      : state === 'error'
        ? error
        : lastSync
          ? `Up to date · last synced ${new Date(lastSync).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`
          : 'Connected';

  return (
    <section className="settings-section">
      <h3 className="settings-section__title">Sync across devices</h3>
      <div className="glass glass--2 settings-card settings-actions">
        {connected ? (
          <>
            <p style={{ fontSize: 14, color: state === 'error' ? 'var(--danger)' : 'var(--color-text-secondary)' }}>{statusText}</p>
            <p style={{ fontSize: 13, color: 'var(--color-text-tertiary)' }}>On this device: {counts}</p>
            <GlassButton onClick={() => void syncNow()} disabled={state === 'syncing'}>
              <RefreshCw size={16} /> Sync now
            </GlassButton>
            <GlassButton variant="danger" onClick={disconnect}>
              <Unlink size={16} /> Disconnect this device
            </GlassButton>
          </>
        ) : pending ? (
          <>
            <p style={{ fontSize: 14, lineHeight: 1.5, color: 'var(--color-text-secondary)' }}>
              Synced data already exists in your account. How should this device use it?
            </p>
            <GlassButton variant="primary" disabled={busy} onClick={() => void choose('replace')}>
              Use cloud data (replaces this device)
            </GlassButton>
            <GlassButton disabled={busy} onClick={() => void choose('merge')}>
              Merge both
            </GlassButton>
            <GlassButton variant="ghost" disabled={busy} onClick={() => setPending(null)}>
              Cancel
            </GlassButton>
          </>
        ) : (
          <>
            <p style={{ fontSize: 13.5, lineHeight: 1.55, color: 'var(--color-text-secondary)' }}>
              Your tasks, notes and areas are kept in a private GitHub Gist so every device you connect shows the same data. Create a
              classic token at github.com/settings/tokens with only the <b>gist</b> permission and paste it here. Connect the device that
              has your real data first.
            </p>
            <GlassInput
              label="GitHub token"
              type="password"
              autoComplete="off"
              placeholder="ghp_…"
              value={token}
              onChange={(e) => setToken(e.target.value)}
            />
            {msg && <p style={{ fontSize: 13.5, color: 'var(--danger)' }}>{msg}</p>}
            <GlassButton variant="primary" disabled={busy || !token.trim()} onClick={() => void handleConnect()}>
              <Cloud size={16} /> {busy ? 'Connecting…' : 'Connect'}
            </GlassButton>
          </>
        )}
      </div>
    </section>
  );
}
