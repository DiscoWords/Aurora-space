import { Modal } from './Modal';

const SHORTCUTS = [
  { keys: 'Ctrl / Cmd + K', desc: 'Open search' },
  { keys: 'N', desc: 'New task' },
  { keys: 'Shift + N', desc: 'New note' },
  { keys: 'Esc', desc: 'Close overlay' },
  { keys: 'Ctrl / Cmd + /', desc: 'Show this list' },
];

export function ShortcutsSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <Modal open={open} onClose={onClose} maxWidth={380} labelledBy="shortcuts-title">
      <h3 id="shortcuts-title" style={{ fontSize: 19, fontWeight: 600, marginBottom: 16 }}>
        Keyboard shortcuts
      </h3>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {SHORTCUTS.map((s) => (
          <div key={s.keys} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14 }}>
            <span style={{ color: 'var(--color-text-secondary)' }}>{s.desc}</span>
            <kbd
              style={{
                background: 'var(--glass-2)',
                border: '1px solid var(--glass-border-soft)',
                borderRadius: 8,
                padding: '4px 8px',
                fontSize: 12.5,
                fontFamily: 'inherit',
              }}
            >
              {s.keys}
            </kbd>
          </div>
        ))}
      </div>
    </Modal>
  );
}
