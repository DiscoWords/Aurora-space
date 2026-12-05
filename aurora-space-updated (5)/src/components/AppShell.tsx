import { useEffect, useRef, useState } from 'react';
import { Routes, Route, useLocation, useNavigate } from 'react-router-dom';
import { useStore } from '@/store/useStore';
import { GradientBackground } from './GradientBackground';
import { TabBar } from './TabBar';
import { startAutoSync } from '@/lib/sync';
import { PageTransition } from './PageTransition';
import { useApplySettings } from '@/hooks/useApplySettings';
import { useKeyboardShortcuts } from '@/hooks/useKeyboardShortcuts';
import { HomePage } from '@/features/home/HomePage';
import { TasksPage } from '@/features/tasks/TasksPage';
import { NotesPage } from '@/features/notes/NotesPage';
import { NoteEditorPage } from '@/features/notes/NoteEditorPage';
import { PlannerPage } from '@/features/planner/PlannerPage';
import { CategoriesPage } from '@/features/categories/CategoriesPage';
import { CategoryDetailPage } from '@/features/categories/CategoryDetailPage';
import { SettingsPage } from '@/features/settings/SettingsPage';
import { SearchOverlay } from '@/features/search/SearchOverlay';
import { TaskEditorSheet } from '@/features/tasks/TaskEditorSheet';
import { ShortcutsSheet } from './ShortcutsSheet';
import { RadioPage } from '@/features/radio/RadioPage';
import { MiniPlayer } from '@/features/radio/MiniPlayer';

export function AppShell() {
  useApplySettings();
  const location = useLocation();
  const navigate = useNavigate();
  const [searchOpen, setSearchOpen] = useState(false);
  const [quickTaskOpen, setQuickTaskOpen] = useState(false);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);
  const startPage = useStore((s) => s.settings.startPage);
  const didRedirect = useRef(false);

  useEffect(() => {
    if (!didRedirect.current && location.pathname === '/' && startPage !== 'home') {
      didRedirect.current = true;
      navigate(`/${startPage}`, { replace: true });
    }
  }, [startPage, location.pathname, navigate]);

  useEffect(() => {
    startAutoSync();
  }, []);

  useEffect(() => {
    const open = () => setSearchOpen(true);
    window.addEventListener('aurora:search', open);
    return () => window.removeEventListener('aurora:search', open);
  }, []);

  useKeyboardShortcuts({
    onSearch: () => setSearchOpen(true),
    onNewTask: () => setQuickTaskOpen(true),
    onNewNote: () => navigate('/notes/new'),
    onEscape: () => {
      setSearchOpen(false);
      setQuickTaskOpen(false);
      setShortcutsOpen(false);
    },
    onShowHelp: () => setShortcutsOpen(true),
  });

  return (
    <>
      <div className="app-scroll">
        <GradientBackground />
        <div className="container" style={{ paddingBottom: 150, position: 'relative', zIndex: 1 }}>
            <Routes location={location} key={location.pathname}>
              <Route path="/" element={<PageTransition><HomePage onOpenSearch={() => setSearchOpen(true)} /></PageTransition>} />
              <Route path="/tasks" element={<PageTransition><TasksPage /></PageTransition>} />
              <Route path="/notes" element={<PageTransition><NotesPage /></PageTransition>} />
              <Route path="/notes/:id" element={<PageTransition><NoteEditorPage /></PageTransition>} />
              <Route path="/planner" element={<PageTransition><PlannerPage /></PageTransition>} />
              <Route path="/categories" element={<PageTransition><CategoriesPage /></PageTransition>} />
              <Route path="/categories/:id" element={<PageTransition><CategoryDetailPage /></PageTransition>} />
              <Route path="/radio" element={<PageTransition><RadioPage /></PageTransition>} />
              <Route path="/settings" element={<PageTransition><SettingsPage onShowShortcuts={() => setShortcutsOpen(true)} /></PageTransition>} />
              <Route path="*" element={<PageTransition><HomePage onOpenSearch={() => setSearchOpen(true)} /></PageTransition>} />
            </Routes>
        </div>
      </div>

      <MiniPlayer />
      <TabBar />
      <SearchOverlay open={searchOpen} onClose={() => setSearchOpen(false)} />
      <TaskEditorSheet open={quickTaskOpen} onClose={() => setQuickTaskOpen(false)} />
      <ShortcutsSheet open={shortcutsOpen} onClose={() => setShortcutsOpen(false)} />
    </>
  );
}
