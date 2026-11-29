import { useRef, useState } from 'react';
import { Download, Upload, Trash2, Keyboard, Info } from 'lucide-react';
import { TopBar } from '@/components/TopBar';
import { GlassButton, GlassInput } from '@/components/Glass';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { useStore } from '@/store/useStore';
import { useToast } from '@/components/Toast';
import { exportAppData, readJsonFile, validateImportedData } from '@/lib/exportImport';
import type { DateFormat, GradientPreset, StartPage, ThemeMode, Priority } from '@/types';
import { categoryColorVar } from '@/lib/categoryColors';
import { SyncSection } from './SyncSection';
import './SettingsPage.css';

const GRADIENT_PRESETS: { key: GradientPreset; label: string }[] = [
  { key: 'aurora', label: 'Aurora' },
  { key: 'ocean', label: 'Ocean' },
  { key: 'sunset', label: 'Sunset' },
  { key: 'midnight', label: 'Midnight' },
  { key: 'minimal', label: 'Minimal' },
  { key: 'custom', label: 'Custom' },
];

export function SettingsPage({ onShowShortcuts }: { onShowShortcuts: () => void }) {
  const settings = useStore((s) => s.settings);
  const categories = useStore((s) => s.categories);
  const updateSettings = useStore((s) => s.updateSettings);
  const resetAllData = useStore((s) => s.resetAllData);
  const replaceAllData = useStore((s) => s.replaceAllData);
  const mergeData = useStore((s) => s.mergeData);
  const fullState = useStore((s) => ({ tasks: s.tasks, notes: s.notes, categories: s.categories, settings: s.settings, schemaVersion: s.schemaVersion, deleted: s.deleted }));
  const { showToast } = useToast();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [resetConfirmOpen, setResetConfirmOpen] = useState(false);
  const [pendingImport, setPendingImport] = useState<any | null>(null);

  async function handleImportFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const raw = await readJsonFile(file);
      const result = validateImportedData(raw);
      if (!result.ok) {
        showToast(result.error ?? 'Import failed.');
        return;
      }
      setPendingImport(result.data);
    } catch {
      showToast('Could not read that file.');
    } finally {
      e.target.value = '';
    }
  }

  return (
    <div className="settings-page">
      <TopBar title="Settings" />

      <section className="settings-section">
        <h3 className="settings-section__title">Personalization</h3>
        <div className="glass glass--2 settings-card">
          <GlassInput
            label="Display name"
            value={settings.displayName}
            onChange={(e) => updateSettings({ displayName: e.target.value })}
          />
        </div>
      </section>

      <section className="settings-section">
        <h3 className="settings-section__title">Appearance</h3>
        <div className="glass glass--2 settings-card">
          <p className="glass-input-label">Theme</p>
          <div className="chip-row" style={{ marginBottom: 18 }}>
            {(['light', 'dark', 'system'] as ThemeMode[]).map((t) => (
              <button
                key={t}
                className={`glass-chip ${settings.theme === t ? 'glass-chip--selected' : ''}`}
                onClick={() => updateSettings({ theme: t })}
              >
                {t[0].toUpperCase() + t.slice(1)}
              </button>
            ))}
          </div>

          <p className="glass-input-label">Gradient preset</p>
          <div className="chip-row" style={{ marginBottom: 18 }}>
            {GRADIENT_PRESETS.map((p) => (
              <button
                key={p.key}
                className={`glass-chip ${settings.gradientPreset === p.key ? 'glass-chip--selected' : ''}`}
                onClick={() => updateSettings({ gradientPreset: p.key })}
              >
                {p.label}
              </button>
            ))}
          </div>

          {settings.gradientPreset === 'custom' && (
            <div className="settings-color-row" style={{ marginBottom: 18 }}>
              {(['primary', 'secondary', 'accent'] as const).map((k) => (
                <label key={k} className="settings-color-swatch">
                  <input
                    type="color"
                    value={settings.gradientColors[k]}
                    onChange={(e) => updateSettings({ gradientColors: { ...settings.gradientColors, [k]: e.target.value } })}
                  />
                  <span>{k}</span>
                </label>
              ))}
            </div>
          )}

          <SliderRow
            label="Background intensity"
            value={settings.backgroundIntensity}
            onChange={(v) => updateSettings({ backgroundIntensity: v })}
          />
          <SliderRow label="Animation speed" value={settings.animationSpeed} onChange={(v) => updateSettings({ animationSpeed: v })} />
          <SliderRow label="Blur intensity" value={settings.blurAmount} onChange={(v) => updateSettings({ blurAmount: v })} />
          <SliderRow label="Glass intensity" value={settings.glassAmount} onChange={(v) => updateSettings({ glassAmount: v })} />
        </div>
      </section>

      <section className="settings-section">
        <h3 className="settings-section__title">Behavior</h3>
        <div className="glass glass--2 settings-card">
          <p className="glass-input-label">Start page</p>
          <div className="chip-row" style={{ marginBottom: 18 }}>
            {(['home', 'tasks', 'notes', 'planner'] as StartPage[]).map((p) => (
              <button
                key={p}
                className={`glass-chip ${settings.startPage === p ? 'glass-chip--selected' : ''}`}
                onClick={() => updateSettings({ startPage: p })}
              >
                {p[0].toUpperCase() + p.slice(1)}
              </button>
            ))}
          </div>

          <p className="glass-input-label">Default category</p>
          <div className="chip-row" style={{ marginBottom: 18 }}>
            <button
              className={`glass-chip ${!settings.defaultCategoryId ? 'glass-chip--selected' : ''}`}
              onClick={() => updateSettings({ defaultCategoryId: null })}
            >
              None
            </button>
            {categories.filter((c) => !c.archived).map((c) => (
              <button
                key={c.id}
                className={`glass-chip ${settings.defaultCategoryId === c.id ? 'glass-chip--selected' : ''}`}
                onClick={() => updateSettings({ defaultCategoryId: c.id })}
              >
                <span className="glass-chip__dot" style={{ background: categoryColorVar(c.color) }} />
                {c.name}
              </button>
            ))}
          </div>

          <p className="glass-input-label">Default priority</p>
          <div className="chip-row" style={{ marginBottom: 18 }}>
            {(['none', 'low', 'medium', 'high', 'urgent'] as Priority[]).map((p) => (
              <button
                key={p}
                className={`glass-chip ${settings.defaultPriority === p ? 'glass-chip--selected' : ''}`}
                onClick={() => updateSettings({ defaultPriority: p })}
              >
                {p[0].toUpperCase() + p.slice(1)}
              </button>
            ))}
          </div>

          <p className="glass-input-label">Date format</p>
          <div className="chip-row" style={{ marginBottom: 18 }}>
            {(['MMM d', 'd MMM', 'yyyy-MM-dd', 'MM/dd/yyyy'] as DateFormat[]).map((f) => (
              <button
                key={f}
                className={`glass-chip ${settings.dateFormat === f ? 'glass-chip--selected' : ''}`}
                onClick={() => updateSettings({ dateFormat: f })}
              >
                {f}
              </button>
            ))}
          </div>

          <p className="glass-input-label">First day of week</p>
          <div className="chip-row">
            <button
              className={`glass-chip ${settings.firstDayOfWeek === 1 ? 'glass-chip--selected' : ''}`}
              onClick={() => updateSettings({ firstDayOfWeek: 1 })}
            >
              Monday
            </button>
            <button
              className={`glass-chip ${settings.firstDayOfWeek === 0 ? 'glass-chip--selected' : ''}`}
              onClick={() => updateSettings({ firstDayOfWeek: 0 })}
            >
              Sunday
            </button>
          </div>
        </div>
      </section>

      <SyncSection />

      <section className="settings-section">
        <h3 className="settings-section__title">Data</h3>
        <div className="glass glass--2 settings-card settings-actions">
          <GlassButton onClick={() => exportAppData(fullState)}>
            <Download size={16} /> Export backup
          </GlassButton>
          <GlassButton onClick={() => fileInputRef.current?.click()}>
            <Upload size={16} /> Import backup
          </GlassButton>
          <input ref={fileInputRef} type="file" accept="application/json" hidden onChange={handleImportFile} />
          <GlassButton variant="danger" onClick={() => setResetConfirmOpen(true)}>
            <Trash2 size={16} /> Clear all data
          </GlassButton>
        </div>
      </section>

      <section className="settings-section">
        <h3 className="settings-section__title">About</h3>
        <div className="glass glass--2 settings-card">
          <div className="settings-about-row">
            <Info size={16} /> Aurora — version 1.0.0
          </div>
          <div className="settings-about-row">
            All your data stays on this device. Nothing is sent anywhere.
          </div>
          <button className="glass-button" style={{ marginTop: 8 }} onClick={onShowShortcuts}>
            <Keyboard size={16} /> Keyboard shortcuts
          </button>
        </div>
      </section>

      <ConfirmDialog
        open={resetConfirmOpen}
        title="Clear all data?"
        description="This permanently deletes every task, note, and area on this device. This cannot be undone."
        confirmLabel="Clear everything"
        onCancel={() => setResetConfirmOpen(false)}
        onConfirm={() => {
          resetAllData();
          setResetConfirmOpen(false);
          showToast('All data cleared');
        }}
      />

      <ConfirmDialog
        open={!!pendingImport}
        title="Import backup?"
        description="Choose to replace all current data, or merge the backup into what you already have."
        confirmLabel="Replace all"
        destructive={false}
        onCancel={() => setPendingImport(null)}
        onConfirm={() => {
          if (pendingImport) replaceAllData(pendingImport);
          setPendingImport(null);
          showToast('Data imported');
        }}
      />
      {pendingImport && (
        <div style={{ position: 'fixed', bottom: 170, left: 0, right: 0, display: 'flex', justifyContent: 'center', zIndex: 950 }}>
          <button
            className="glass-button glass glass--3"
            onClick={() => {
              mergeData(pendingImport);
              setPendingImport(null);
              showToast('Backup merged into existing data');
            }}
          >
            Merge instead
          </button>
        </div>
      )}
    </div>
  );
}

function SliderRow({ label, value, onChange }: { label: string; value: number; onChange: (v: number) => void }) {
  return (
    <div className="settings-slider-row">
      <div className="settings-slider-row__top">
        <span>{label}</span>
        <span className="settings-slider-row__value">{value}%</span>
      </div>
      <input type="range" min={0} max={100} value={value} onChange={(e) => onChange(Number(e.target.value))} />
    </div>
  );
}
