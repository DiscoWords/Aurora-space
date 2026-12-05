import { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Bold,
  Italic,
  List,
  ListOrdered,
  CheckSquare,
  Heading2,
  Link as LinkIcon,
  Code,
  Pin,
  Star,
  Copy,
  Archive,
  Trash2,
  MoreHorizontal,
} from 'lucide-react';
import { useStore } from '@/store/useStore';
import { useToast } from '@/components/Toast';
import { BottomSheet } from '@/components/BottomSheet';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { GlassButton } from '@/components/Glass';
import { categoryColorVar } from '@/lib/categoryColors';
import './NoteEditorPage.css';

export function NoteEditorPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const notes = useStore((s) => s.notes);
  const categories = useStore((s) => s.categories);
  const updateNote = useStore((s) => s.updateNote);
  const deleteNote = useStore((s) => s.deleteNote);
  const restoreNote = useStore((s) => s.restoreNote);
  const duplicateNote = useStore((s) => s.duplicateNote);
  const { showToast } = useToast();

  const note = notes.find((n) => n.id === id);

  const [title, setTitle] = useState(note?.title ?? '');
  const [content, setContent] = useState(note?.content ?? '');
  const [saveState, setSaveState] = useState<'idle' | 'saving' | 'saved'>('idle');
  const [menuOpen, setMenuOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const saveTimer = useRef<number | null>(null);

  useEffect(() => {
    if (note) {
      setTitle(note.title);
      setContent(note.content);
    }
  }, [note?.id]);

  useEffect(() => {
    if (!note) return;
    setSaveState('saving');
    if (saveTimer.current) window.clearTimeout(saveTimer.current);
    saveTimer.current = window.setTimeout(() => {
      updateNote(note.id, { title, content });
      setSaveState('saved');
    }, 500);
    return () => {
      if (saveTimer.current) window.clearTimeout(saveTimer.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [title, content]);

  if (!note) {
    return (
      <div className="note-editor__missing">
        <p>This note no longer exists.</p>
        <GlassButton variant="primary" onClick={() => navigate('/notes')}>
          Back to notes
        </GlassButton>
      </div>
    );
  }

  const category = categories.find((c) => c.id === note.categoryId);

  function wrapSelection(before: string, after = before) {
    const el = textareaRef.current;
    if (!el) return;
    const start = el.selectionStart;
    const end = el.selectionEnd;
    const selected = content.slice(start, end);
    const next = content.slice(0, start) + before + selected + after + content.slice(end);
    setContent(next);
    requestAnimationFrame(() => {
      el.focus();
      el.selectionStart = start + before.length;
      el.selectionEnd = start + before.length + selected.length;
    });
  }

  function insertLinePrefix(prefix: string) {
    const el = textareaRef.current;
    if (!el) return;
    const start = el.selectionStart;
    const lineStart = content.lastIndexOf('\n', start - 1) + 1;
    const next = content.slice(0, lineStart) + prefix + content.slice(lineStart);
    setContent(next);
    requestAnimationFrame(() => {
      el.focus();
      el.selectionStart = el.selectionEnd = start + prefix.length;
    });
  }

  return (
    <div className="note-editor">
      <div className="note-editor__header">
        <button className="glass-button glass-button--icon glass glass--2" onClick={() => navigate('/notes')} aria-label="Back">
          <ArrowLeft size={18} />
        </button>
        <div className="note-editor__save-state">{saveState === 'saving' ? 'Saving…' : saveState === 'saved' ? 'Saved' : ''}</div>
        <button className="glass-button glass-button--icon glass glass--2" onClick={() => setMenuOpen(true)} aria-label="Note options">
          <MoreHorizontal size={18} />
        </button>
      </div>

      {category && (
        <span className="note-editor__cat">
          <span className="note-editor__dot" style={{ background: categoryColorVar(category.color) }} />
          {category.name}
        </span>
      )}

      <input
        className="note-editor__title"
        placeholder="Untitled note"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
      />

      <textarea
        ref={textareaRef}
        className="note-editor__content"
        placeholder="Start writing…"
        value={content}
        onChange={(e) => setContent(e.target.value)}
      />

      <div className="note-editor__toolbar glass glass--3">
        <button aria-label="Heading" onClick={() => insertLinePrefix('## ')}>
          <Heading2 size={17} />
        </button>
        <button aria-label="Bold" onClick={() => wrapSelection('**')}>
          <Bold size={17} />
        </button>
        <button aria-label="Italic" onClick={() => wrapSelection('_')}>
          <Italic size={17} />
        </button>
        <button aria-label="Bulleted list" onClick={() => insertLinePrefix('- ')}>
          <List size={17} />
        </button>
        <button aria-label="Numbered list" onClick={() => insertLinePrefix('1. ')}>
          <ListOrdered size={17} />
        </button>
        <button aria-label="Checklist" onClick={() => insertLinePrefix('- [ ] ')}>
          <CheckSquare size={17} />
        </button>
        <button aria-label="Link" onClick={() => wrapSelection('[', '](url)')}>
          <LinkIcon size={17} />
        </button>
        <button aria-label="Code" onClick={() => wrapSelection('`')}>
          <Code size={17} />
        </button>
      </div>

      <BottomSheet open={menuOpen} onClose={() => setMenuOpen(false)} labelledBy="note-menu-title">
        <h3 id="note-menu-title" style={{ fontSize: 17, fontWeight: 600, marginBottom: 16 }}>
          Note options
        </h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 16 }}>
          <button
            className="glass-button"
            style={{ justifyContent: 'flex-start' }}
            onClick={() => updateNote(note.id, { pinned: !note.pinned })}
          >
            <Pin size={17} /> {note.pinned ? 'Unpin note' : 'Pin note'}
          </button>
          <button
            className="glass-button"
            style={{ justifyContent: 'flex-start' }}
            onClick={() => updateNote(note.id, { favorite: !note.favorite })}
          >
            <Star size={17} /> {note.favorite ? 'Remove favorite' : 'Add to favorites'}
          </button>
          <button
            className="glass-button"
            style={{ justifyContent: 'flex-start' }}
            onClick={() => {
              duplicateNote(note.id);
              showToast('Note duplicated');
              setMenuOpen(false);
            }}
          >
            <Copy size={17} /> Duplicate
          </button>
          <button
            className="glass-button"
            style={{ justifyContent: 'flex-start' }}
            onClick={() => {
              updateNote(note.id, { archived: true });
              showToast('Note archived');
              navigate('/notes');
            }}
          >
            <Archive size={17} /> Archive
          </button>
        </div>
        <div>
          <p className="glass-input-label" style={{ marginBottom: 8 }}>
            Category
          </p>
          <div className="chip-row">
            <button
              className={`glass-chip ${!note.categoryId ? 'glass-chip--selected' : ''}`}
              onClick={() => updateNote(note.id, { categoryId: null })}
            >
              None
            </button>
            {categories
              .filter((c) => !c.archived)
              .map((c) => (
                <button
                  key={c.id}
                  className={`glass-chip ${note.categoryId === c.id ? 'glass-chip--selected' : ''}`}
                  onClick={() => updateNote(note.id, { categoryId: c.id })}
                >
                  <span className="glass-chip__dot" style={{ background: categoryColorVar(c.color) }} />
                  {c.name}
                </button>
              ))}
          </div>
        </div>
        <GlassButton variant="danger" style={{ width: '100%', marginTop: 18 }} onClick={() => setConfirmOpen(true)}>
          <Trash2 size={16} /> Delete note
        </GlassButton>
      </BottomSheet>

      <ConfirmDialog
        open={confirmOpen}
        title="Delete this note?"
        description="You can undo this from the toast that appears after deleting."
        confirmLabel="Delete"
        onCancel={() => setConfirmOpen(false)}
        onConfirm={() => {
          deleteNote(note.id);
          setConfirmOpen(false);
          setMenuOpen(false);
          navigate('/notes');
          showToast('Note deleted', { actionLabel: 'Undo', onAction: () => restoreNote(note) });
        }}
      />
    </div>
  );
}
