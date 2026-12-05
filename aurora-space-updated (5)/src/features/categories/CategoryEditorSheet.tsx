import { useEffect, useState } from 'react';
import { Trash2 } from 'lucide-react';
import { BottomSheet } from '@/components/BottomSheet';
import { GlassButton, GlassInput } from '@/components/Glass';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { useStore } from '@/store/useStore';
import { useToast } from '@/components/Toast';
import { CATEGORY_COLOR_KEYS, categoryColorVar } from '@/lib/categoryColors';
import type { Category } from '@/types';

interface CategoryEditorSheetProps {
  open: boolean;
  onClose: () => void;
  category?: Category | null;
}

export function CategoryEditorSheet({ open, onClose, category }: CategoryEditorSheetProps) {
  const addCategory = useStore((s) => s.addCategory);
  const updateCategory = useStore((s) => s.updateCategory);
  const deleteCategory = useStore((s) => s.deleteCategory);
  const { showToast } = useToast();

  const [name, setName] = useState('');
  const [color, setColor] = useState<string>('blue');
  const [confirmOpen, setConfirmOpen] = useState(false);

  useEffect(() => {
    if (open) {
      setName(category?.name ?? '');
      setColor(category?.color ?? 'blue');
    }
  }, [open, category]);

  function handleSave() {
    if (!name.trim()) return;
    if (category) {
      updateCategory(category.id, { name: name.trim(), color });
      showToast('Area updated');
    } else {
      addCategory({ name: name.trim(), color });
      showToast('Area created');
    }
    onClose();
  }

  return (
    <>
      <BottomSheet open={open} onClose={onClose} labelledBy="cat-editor-title">
        <h3 id="cat-editor-title" style={{ fontSize: 19, fontWeight: 600, marginBottom: 18 }}>
          {category ? 'Edit area' : 'New area'}
        </h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <GlassInput label="Name" placeholder="e.g. Travel" value={name} autoFocus onChange={(e) => setName(e.target.value)} />
          <div>
            <p className="glass-input-label" style={{ marginBottom: 8 }}>
              Color
            </p>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              {CATEGORY_COLOR_KEYS.map((key) => (
                <button
                  key={key}
                  aria-label={key}
                  onClick={() => setColor(key)}
                  style={{
                    width: 34,
                    height: 34,
                    borderRadius: '50%',
                    background: categoryColorVar(key),
                    border: color === key ? '3px solid var(--color-text-primary)' : '3px solid transparent',
                  }}
                />
              ))}
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 10, marginTop: 24 }}>
          <GlassButton variant="ghost" style={{ flex: 1 }} onClick={onClose}>
            Cancel
          </GlassButton>
          <GlassButton variant="primary" style={{ flex: 1 }} onClick={handleSave} disabled={!name.trim()}>
            Save
          </GlassButton>
        </div>

        {category && (
          <GlassButton variant="danger" style={{ width: '100%', marginTop: 12 }} onClick={() => setConfirmOpen(true)}>
            <Trash2 size={16} /> Delete area
          </GlassButton>
        )}
      </BottomSheet>

      {category && (
        <ConfirmDialog
          open={confirmOpen}
          title="Delete this area?"
          description="Tasks and notes in this area will become uncategorized. This cannot be undone."
          confirmLabel="Delete"
          onCancel={() => setConfirmOpen(false)}
          onConfirm={() => {
            deleteCategory(category.id);
            setConfirmOpen(false);
            onClose();
            showToast('Area deleted');
          }}
        />
      )}
    </>
  );
}
