import { useEffect } from 'react';

interface ShortcutHandlers {
  onSearch?: () => void;
  onNewTask?: () => void;
  onNewNote?: () => void;
  onEscape?: () => void;
  onShowHelp?: () => void;
}

function isTypingTarget(el: EventTarget | null): boolean {
  if (!(el instanceof HTMLElement)) return false;
  const tag = el.tagName.toLowerCase();
  return tag === 'input' || tag === 'textarea' || el.isContentEditable;
}

export function useKeyboardShortcuts(handlers: ShortcutHandlers) {
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      const cmdK = (e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k';
      const cmdSlash = (e.metaKey || e.ctrlKey) && e.key === '/';

      if (cmdK) {
        e.preventDefault();
        handlers.onSearch?.();
        return;
      }
      if (cmdSlash) {
        e.preventDefault();
        handlers.onShowHelp?.();
        return;
      }
      if (e.key === 'Escape') {
        handlers.onEscape?.();
        return;
      }
      if (isTypingTarget(e.target)) return;

      if (e.key === 'n' && !e.metaKey && !e.ctrlKey && !e.shiftKey) {
        handlers.onNewTask?.();
      } else if (e.key === 'N' && e.shiftKey) {
        handlers.onNewNote?.();
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handlers]);
}
