import type { ReactNode } from 'react';
import { format } from 'date-fns';
import { Search } from 'lucide-react';
import './TopBar.css';

export function openSearch() {
  window.dispatchEvent(new Event('aurora:search'));
}

export function TopBar({ title, action, eyebrow }: { title: string; action?: ReactNode; eyebrow?: string }) {
  return (
    <div className="topbar rise">
      <div className="topbar__text">
        <span className="topbar__eyebrow">{eyebrow ?? format(new Date(), 'EEE, MMM d')}</span>
        <h1 className="topbar__title">{title}</h1>
      </div>
      <div className="topbar__actions">
        {action}
        <button className="topbar__round glass glass--2" onClick={openSearch} aria-label="Search">
          <Search size={18} />
        </button>
      </div>
    </div>
  );
}
