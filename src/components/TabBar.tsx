import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useLocation, useNavigate } from 'react-router-dom';
import { Home, CheckCircle2, NotebookPen, CalendarDays, Radio, SlidersHorizontal } from 'lucide-react';
import './TabBar.css';

const TABS = [
  { path: '/', label: 'Home', icon: Home },
  { path: '/tasks', label: 'Tasks', icon: CheckCircle2 },
  { path: '/notes', label: 'Notes', icon: NotebookPen },
  { path: '/planner', label: 'Planner', icon: CalendarDays },
  { path: '/radio', label: 'Radio', icon: Radio },
  { path: '/settings', label: 'You', icon: SlidersHorizontal },
];

function isActive(path: string, pathname: string) {
  return path === '/' ? pathname === '/' : pathname.startsWith(path);
}

export function TabBar() {
  const location = useLocation();
  const navigate = useNavigate();
  const [hidden, setHidden] = useState(false);

  // Hide while scrolling down, show again on scroll up.
  useEffect(() => {
    const el = document.querySelector('.app-scroll');
    if (!el) return;
    let last = el.scrollTop;
    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        const y = el.scrollTop;
        const dy = y - last;
        if (dy > 10 && y > 120) setHidden(true);
        else if (dy < -10 || y < 60) setHidden(false);
        if (Math.abs(dy) > 10) last = y;
        ticking = false;
      });
    };
    el.addEventListener('scroll', onScroll, { passive: true });
    return () => el.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => setHidden(false), [location.pathname]);

  return (
    <div className="tabbar-anchor">
      <motion.nav
        className="tabbar"
        aria-label="Main"
        animate={{ y: hidden ? 120 : 0, opacity: hidden ? 0 : 1 }}
        transition={{ type: 'spring', stiffness: 380, damping: 34 }}
      >
        {TABS.map((tab) => {
          const active = isActive(tab.path, location.pathname);
          const Icon = tab.icon;
          return (
            <motion.button
              key={tab.path}
              className="tabbar__item"
              aria-current={active ? 'page' : undefined}
              onClick={() => navigate(tab.path)}
              whileTap={{ scale: 0.9 }}
            >
              {active && (
                <motion.span
                  layoutId="tabbar-pill"
                  className="tabbar__pill"
                  transition={{ type: 'spring', stiffness: 480, damping: 36 }}
                />
              )}
              <motion.span className="tabbar__icon" animate={{ scale: active ? 1.1 : 1, y: active ? -1 : 0 }}>
                <Icon size={20} strokeWidth={active ? 2.2 : 1.8} />
              </motion.span>
              <span className="tabbar__label">{tab.label}</span>
            </motion.button>
          );
        })}
      </motion.nav>
    </div>
  );
}
