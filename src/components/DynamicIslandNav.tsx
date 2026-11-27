import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  Home as HomeIcon,
  CheckSquare,
  NotebookPen,
  CalendarDays,
  Shapes,
  Search,
  Settings as SettingsIcon,
} from 'lucide-react';
import './DynamicIslandNav.css';

const NAV_ITEMS = [
  { path: '/', label: 'Home', icon: HomeIcon },
  { path: '/tasks', label: 'Tasks', icon: CheckSquare },
  { path: '/notes', label: 'Notes', icon: NotebookPen },
  { path: '/planner', label: 'Planner', icon: CalendarDays },
  { path: '/categories', label: 'Areas', icon: Shapes },
];

interface DynamicIslandNavProps {
  onOpenSearch: () => void;
}

export function DynamicIslandNav({ onOpenSearch }: DynamicIslandNavProps) {
  const [expanded, setExpanded] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const active = NAV_ITEMS.find((i) => i.path === location.pathname) ?? NAV_ITEMS[0];
  const ActiveIcon = active.icon;

  function goTo(path: string) {
    navigate(path);
    setExpanded(false);
  }

  return (
    <>
      <AnimatePresence>
        {expanded && (
          <motion.div
            className="dyn-veil"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            onClick={() => setExpanded(false)}
          />
        )}
      </AnimatePresence>

      <div className="dyn-anchor">
        <motion.div
          layout
          style={{ borderRadius: 30 }}
          className={`glass glass--4 dyn-island ${expanded ? 'dyn-island--expanded' : ''}`}
          transition={{ type: 'spring', damping: 26, stiffness: 300 }}
          onClick={() => !expanded && setExpanded(true)}
          role="button"
          aria-expanded={expanded}
          aria-label="Open navigation"
        >
          <AnimatePresence mode="wait" initial={false}>
            {!expanded ? (
              <motion.div
                key="collapsed"
                className="dyn-island__collapsed"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.16 }}
              >
                <span className="dyn-island__active-dot" />
                <ActiveIcon size={18} strokeWidth={1.8} />
                <span className="dyn-island__active-label">{active.label}</span>
                <button
                  className="dyn-island__search-btn"
                  aria-label="Search"
                  onClick={(e) => {
                    e.stopPropagation();
                    onOpenSearch();
                  }}
                >
                  <Search size={17} strokeWidth={1.8} />
                </button>
              </motion.div>
            ) : (
              <motion.div
                key="expanded"
                className="dyn-island__expanded"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 6 }}
                transition={{ duration: 0.2, delay: 0.05 }}
              >
                <div className="dyn-island__grid">
                  {NAV_ITEMS.map((item) => {
                    const Icon = item.icon;
                    const isActive = item.path === location.pathname;
                    return (
                      <button
                        key={item.path}
                        className={`dyn-island__item ${isActive ? 'dyn-island__item--active' : ''}`}
                        onClick={() => goTo(item.path)}
                      >
                        <span className="dyn-island__item-icon">
                          <Icon size={19} strokeWidth={1.8} />
                        </span>
                        <span>{item.label}</span>
                      </button>
                    );
                  })}
                </div>
                <div className="dyn-island__row">
                  <button
                    className="dyn-island__item dyn-island__item--wide"
                    onClick={() => {
                      setExpanded(false);
                      onOpenSearch();
                    }}
                  >
                    <span className="dyn-island__item-icon">
                      <Search size={18} strokeWidth={1.8} />
                    </span>
                    <span>Search</span>
                  </button>
                  <button
                    className={`dyn-island__item dyn-island__item--wide ${
                      location.pathname === '/settings' ? 'dyn-island__item--active' : ''
                    }`}
                    onClick={() => goTo('/settings')}
                  >
                    <span className="dyn-island__item-icon">
                      <SettingsIcon size={18} strokeWidth={1.8} />
                    </span>
                    <span>Settings</span>
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </>
  );
}
