import type { ReactNode } from 'react';
import './TopBar.css';

export function TopBar({ title, action }: { title: string; action?: ReactNode }) {
  return (
    <div className="topbar">
      <h1 className="topbar__title">{title}</h1>
      {action && <div className="topbar__action">{action}</div>}
    </div>
  );
}
