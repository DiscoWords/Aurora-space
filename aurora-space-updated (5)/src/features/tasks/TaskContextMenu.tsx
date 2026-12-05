import { useState } from 'react';
import { Edit3, Trash2, CheckCircle2, Circle } from 'lucide-react';
import { BottomSheet } from '@/components/BottomSheet';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { GlassButton } from '@/components/Glass';
import { useStore } from '@/store/useStore';
import { useToast } from '@/components/Toast';
import type { Priority, Task } from '@/types';
import { PRIORITY_COLOR_VAR, PRIORITY_LABEL } from '@/lib/categoryColors';

const PRIORITIES: Priority[] = ['none', 'low', 'medium', 'high', 'urgent'];

export function TaskContextMenu({
  open,
  onClose,
  task,
  onEdit,
}: {
  open: boolean;
  onClose: () => void;
  task: Task;
  onEdit: () => void;
}) {
  const updateTask = useStore((s) => s.updateTask);
  const toggleTaskCompleted = useStore((s) => s.toggleTaskCompleted);
  const deleteTask = useStore((s) => s.deleteTask);
  const restoreTask = useStore((s) => s.restoreTask);
  const { showToast } = useToast();
  const [confirmOpen, setConfirmOpen] = useState(false);

  return (
    <>
      <BottomSheet open={open} onClose={onClose} labelledBy="task-menu-title">
        <h3 id="task-menu-title" style={{ fontSize: 17, fontWeight: 600, marginBottom: 4 }}>
          {task.title}
        </h3>
        <p style={{ fontSize: 13, color: 'var(--color-text-tertiary)', marginBottom: 18 }}>Manage this task</p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 18 }}>
          <button className="glass-button" style={{ justifyContent: 'flex-start' }} onClick={() => { onEdit(); onClose(); }}>
            <Edit3 size={17} /> Edit task
          </button>
          <button
            className="glass-button"
            style={{ justifyContent: 'flex-start' }}
            onClick={() => {
              toggleTaskCompleted(task.id);
              onClose();
            }}
          >
            {task.completed ? <Circle size={17} /> : <CheckCircle2 size={17} />}
            {task.completed ? 'Mark as not done' : 'Mark as complete'}
          </button>
        </div>

        <p className="glass-input-label" style={{ marginBottom: 8 }}>
          Priority
        </p>
        <div style={{ display: 'flex', gap: 8, marginBottom: 20, flexWrap: 'wrap' }}>
          {PRIORITIES.map((p) => (
            <button
              key={p}
              className="glass-chip"
              style={{
                borderColor: task.priority === p ? 'var(--glass-border)' : undefined,
                background: task.priority === p ? 'var(--glass-2)' : undefined,
              }}
              onClick={() => updateTask(task.id, { priority: p })}
            >
              {p !== 'none' && <span className="glass-chip__dot" style={{ background: PRIORITY_COLOR_VAR[p] }} />}
              {PRIORITY_LABEL[p]}
            </button>
          ))}
        </div>

        <GlassButton
          variant="danger"
          style={{ width: '100%' }}
          onClick={() => setConfirmOpen(true)}
        >
          <Trash2 size={16} /> Delete task
        </GlassButton>
      </BottomSheet>

      <ConfirmDialog
        open={confirmOpen}
        title="Delete this task?"
        description="You can undo this from the toast that appears after deleting."
        confirmLabel="Delete"
        onCancel={() => setConfirmOpen(false)}
        onConfirm={() => {
          deleteTask(task.id);
          setConfirmOpen(false);
          onClose();
          showToast('Task deleted', { actionLabel: 'Undo', onAction: () => restoreTask(task) });
        }}
      />
    </>
  );
}
