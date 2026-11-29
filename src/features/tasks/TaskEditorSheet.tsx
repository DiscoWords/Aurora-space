import { useEffect, useState } from 'react';
import { Plus, X } from 'lucide-react';
import { BottomSheet } from '@/components/BottomSheet';
import { GlassButton, GlassInput, GlassTextarea } from '@/components/Glass';
import { useStore } from '@/store/useStore';
import { useToast } from '@/components/Toast';
import type { Priority, Recurrence, Subtask, Task } from '@/types';
import { categoryColorVar, PRIORITY_COLOR_VAR, PRIORITY_LABEL } from '@/lib/categoryColors';
import { createId } from '@/lib/id';
import { firstMatchingDate } from '@/lib/recurrence';
import './TaskEditorSheet.css';

// Week shown Saturday-first; values are JS getDay() numbers (0 = Sunday)
const WEEK_DAYS = [
  { d: 6, label: 'Sat' },
  { d: 0, label: 'Sun' },
  { d: 1, label: 'Mon' },
  { d: 2, label: 'Tue' },
  { d: 3, label: 'Wed' },
  { d: 4, label: 'Thu' },
  { d: 5, label: 'Fri' },
];

const PRIORITIES: Priority[] = ['none', 'low', 'medium', 'high', 'urgent'];
const RECURRENCES: { value: Recurrence; label: string }[] = [
  { value: 'none', label: 'Never' },
  { value: 'daily', label: 'Daily' },
  { value: 'weekly', label: 'Weekly' },
  { value: 'weekdays', label: 'Specific days' },
  { value: 'monthly', label: 'Monthly' },
];

interface TaskEditorSheetProps {
  open: boolean;
  onClose: () => void;
  task?: Task | null;
  defaultDate?: string | null;
}

export function TaskEditorSheet({ open, onClose, task, defaultDate }: TaskEditorSheetProps) {
  const categories = useStore((s) => s.categories);
  const settings = useStore((s) => s.settings);
  const addTask = useStore((s) => s.addTask);
  const updateTask = useStore((s) => s.updateTask);
  const { showToast } = useToast();

  const [title, setTitle] = useState('');
  const [categoryId, setCategoryId] = useState<string | null>(null);
  const [dueDate, setDueDate] = useState('');
  const [dueTime, setDueTime] = useState('');
  const [priority, setPriority] = useState<Priority>('none');
  const [tagsInput, setTagsInput] = useState('');
  const [notes, setNotes] = useState('');
  const [recurrence, setRecurrence] = useState<Recurrence>('none');
  const [repeatDays, setRepeatDays] = useState<number[]>([]);
  const [subtasks, setSubtasks] = useState<Subtask[]>([]);
  const [subtaskInput, setSubtaskInput] = useState('');

  useEffect(() => {
    if (open) {
      if (task) {
        setTitle(task.title);
        setCategoryId(task.categoryId);
        setDueDate(task.dueDate ?? '');
        setDueTime(task.dueTime ?? '');
        setPriority(task.priority);
        setTagsInput(task.tags.join(', '));
        setNotes(task.description);
        setRecurrence(task.recurrence);
        setRepeatDays(task.repeatDays ?? []);
        setSubtasks(task.subtasks);
      } else {
        setTitle('');
        setCategoryId(settings.defaultCategoryId);
        setDueDate(defaultDate ?? '');
        setDueTime('');
        setPriority(settings.defaultPriority);
        setTagsInput('');
        setNotes('');
        setRecurrence('none');
        setRepeatDays([]);
        setSubtasks([]);
      }
      setSubtaskInput('');
    }
  }, [open, task, defaultDate, settings.defaultCategoryId, settings.defaultPriority]);

  function handleSave() {
    if (!title.trim()) return;
    if (recurrence === 'weekdays' && repeatDays.length === 0) {
      showToast('Pick at least one day to repeat on');
      return;
    }
    const tags = tagsInput
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);

    const payload = {
      title: title.trim(),
      categoryId,
      dueDate: dueDate || (recurrence === 'weekdays' ? firstMatchingDate(repeatDays) : null),
      dueTime: dueTime || null,
      priority,
      tags,
      description: notes,
      recurrence,
      repeatDays: recurrence === 'weekdays' ? repeatDays : [],
      subtasks,
    };

    if (task) {
      updateTask(task.id, payload);
      showToast('Task updated');
    } else {
      addTask(payload);
      showToast('Task added');
    }
    onClose();
  }

  function addSubtask() {
    if (!subtaskInput.trim()) return;
    setSubtasks((s) => [...s, { id: createId('sub'), title: subtaskInput.trim(), completed: false }]);
    setSubtaskInput('');
  }

  return (
    <BottomSheet open={open} onClose={onClose} labelledBy="task-editor-title">
      <h3 id="task-editor-title" style={{ fontSize: 19, fontWeight: 600, marginBottom: 18 }}>
        {task ? 'Edit task' : 'New task'}
      </h3>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <GlassInput
          label="Title"
          placeholder="What needs doing?"
          value={title}
          autoFocus
          onChange={(e) => setTitle(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) handleSave();
          }}
        />

        <div>
          <p className="glass-input-label" style={{ marginBottom: 8 }}>
            Category
          </p>
          <div className="chip-row">
            <button
              className="glass-chip"
              style={{ background: categoryId === null ? 'var(--glass-2)' : undefined }}
              onClick={() => setCategoryId(null)}
            >
              None
            </button>
            {categories
              .filter((c) => !c.archived)
              .map((c) => (
                <button
                  key={c.id}
                  className={`glass-chip ${categoryId === c.id ? 'glass-chip--selected' : ''}`}
                  onClick={() => setCategoryId(c.id)}
                >
                  <span className="glass-chip__dot" style={{ background: categoryColorVar(c.color) }} />
                  {c.name}
                </button>
              ))}
          </div>
        </div>

        <div style={{ display: 'flex', gap: 12 }}>
          <GlassInput label="Date" type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
          <GlassInput label="Time" type="time" value={dueTime} onChange={(e) => setDueTime(e.target.value)} />
        </div>

        <div>
          <p className="glass-input-label" style={{ marginBottom: 8 }}>
            Priority
          </p>
          <div className="chip-row">
            {PRIORITIES.map((p) => (
              <button
                key={p}
                className={`glass-chip ${priority === p ? 'glass-chip--selected' : ''}`}
                onClick={() => setPriority(p)}
              >
                {p !== 'none' && <span className="glass-chip__dot" style={{ background: PRIORITY_COLOR_VAR[p] }} />}
                {PRIORITY_LABEL[p]}
              </button>
            ))}
          </div>
        </div>

        <GlassInput label="Tags" placeholder="e.g. work, urgent" value={tagsInput} onChange={(e) => setTagsInput(e.target.value)} />

        <div>
          <p className="glass-input-label" style={{ marginBottom: 8 }}>
            Subtasks
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginBottom: 8 }}>
            {subtasks.map((s) => (
              <div key={s.id} className="subtask-row">
                <span>{s.title}</span>
                <button
                  aria-label="Remove subtask"
                  onClick={() => setSubtasks((cur) => cur.filter((x) => x.id !== s.id))}
                >
                  <X size={14} />
                </button>
              </div>
            ))}
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <input
              className="glass-input"
              placeholder="Add a subtask"
              value={subtaskInput}
              onChange={(e) => setSubtaskInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  addSubtask();
                }
              }}
            />
            <GlassButton variant="icon" onClick={addSubtask} aria-label="Add subtask">
              <Plus size={18} />
            </GlassButton>
          </div>
        </div>

        <div>
          <p className="glass-input-label" style={{ marginBottom: 8 }}>
            Repeat
          </p>
          <div className="chip-row">
            {RECURRENCES.map((r) => (
              <button
                key={r.value}
                className={`glass-chip ${recurrence === r.value ? 'glass-chip--selected' : ''}`}
                onClick={() => setRecurrence(r.value)}
              >
                {r.label}
              </button>
            ))}
          </div>
          {recurrence === 'weekdays' && (
            <div className="chip-row" style={{ marginTop: 10 }}>
              {WEEK_DAYS.map(({ d, label }) => (
                <button
                  key={d}
                  className={`glass-chip ${repeatDays.includes(d) ? 'glass-chip--selected' : ''}`}
                  onClick={() => setRepeatDays((cur) => (cur.includes(d) ? cur.filter((x) => x !== d) : [...cur, d]))}
                >
                  {label}
                </button>
              ))}
            </div>
          )}
        </div>

        <GlassTextarea label="Notes" placeholder="Any extra detail" value={notes} onChange={(e) => setNotes(e.target.value)} />
      </div>

      <div style={{ display: 'flex', gap: 10, marginTop: 22 }}>
        <GlassButton variant="ghost" style={{ flex: 1 }} onClick={onClose}>
          Cancel
        </GlassButton>
        <GlassButton variant="primary" style={{ flex: 1 }} onClick={handleSave} disabled={!title.trim()}>
          Save
        </GlassButton>
      </div>
    </BottomSheet>
  );
}
