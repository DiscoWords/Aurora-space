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
    .slice(0, 140);
}

export function NoteCard({ note }: { note: Note }) {
  const navigate = useNavigate();
  const categories = useStore((s) => s.categories);
  const category = categories.find((c) => c.id === note.categoryId);

  return (
    <motion.button
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
      className="glass glass--2 note-card"
      onClick={() => navigate(`/notes/${note.id}`)}
    >
      <div className="note-card__top">
        <h3 className="note-card__title">{note.title || 'Untitled note'}</h3>
        <div className="note-card__badges">
          {note.pinned && <Pin size={13} className="note-card__pin" />}
          {note.favorite && <Star size={13} className="note-card__star" fill="currentColor" />}
        </div>
      </div>
      <p className="note-card__preview">{previewText(note.content) || 'Empty note'}</p>
      <div className="note-card__meta">
        {category && (
          <span className="note-card__cat">
            <span className="note-card__dot" style={{ background: categoryColorVar(category.color) }} />
            {category.name}
          </span>
        )}
        <span>{format(parseISO(note.updatedAt), 'MMM d')}</span>
      </div>
    </motion.button>
  );
}
