import { Modal } from './Modal';
import { GlassButton } from './Glass';

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  description?: string;
  confirmLabel?: string;
  destructive?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = 'Confirm',
  destructive = true,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  return (
    <Modal open={open} onClose={onCancel} maxWidth={380} labelledBy="confirm-title">
      <h3 id="confirm-title" style={{ fontSize: 19, fontWeight: 600, marginBottom: 8 }}>
        {title}
      </h3>
      {description && (
        <p style={{ color: 'var(--color-text-secondary)', fontSize: 14.5, lineHeight: 1.5, marginBottom: 20 }}>
          {description}
        </p>
      )}
      <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
        <GlassButton variant="ghost" onClick={onCancel}>
          Cancel
        </GlassButton>
        <GlassButton variant={destructive ? 'danger' : 'primary'} onClick={onConfirm}>
          {confirmLabel}
        </GlassButton>
      </div>
    </Modal>
  );
}
