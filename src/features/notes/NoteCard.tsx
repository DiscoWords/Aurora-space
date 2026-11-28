import { motion } from 'framer-motion';
import { Pin, Star } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import type { Note } from '@/types';
import { useStore } from '@/store/useStore';
import { categoryColorVar } from '@/lib/categoryColors';
import { format, parseISO } from 'date-fns';
import './NoteCard.css';

function previewText(content: string): string {
  return content
    .replace(/^#+\s*/gm, '')
    .replace(/[*_`>-]/g, '')
    .replace(/\n+/g, ' ')
    .trim()
    .slice(0, 120);
}

export function NoteCard({ note }: { note: Note }) {
  const navigate = useNavigate();
  const categories = useStore((s) => s.categories);
  const category = categories.find((c) => c.id === note.categoryId);
  const tint = category ? categoryColorVar(category.color) : 'var(--accent)';

  return (
    <motion.button
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96 }}
      whileTap={{ scale: 0.975 }}
      transition={{ type: 'spring', stiffness: 320, damping: 30 }}
      className="note-card"
      style={{ '--nc': tint } as React.CSSProperties}
      onClick={() => navigate(`/notes/${note.id}`)}
    >
      <div className="note-card__top">
        <span className="note-card__badge">
          {category ? category.name : 'Note'} · {format(parseISO(note.updatedAt), 'MMM d')}
        </span>
        <span className="note-card__flags">
          {note.pinned && <Pin size={13} />}
          {note.favorite && <Star size={13} fill="currentColor" />}
        </span>
      </div>
      <p className="note-card__preview">{previewText(note.content) || 'Empty note'}</p>
      <span className="note-card__word">{note.title || 'Untitled'}</span>
    </motion.button>
  );
}
