import { motion } from 'framer-motion';
import { Pause, Play } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import { getStation } from './stations';
import { useRadio } from './useRadio';
import { artOf } from './RadioPage';
import './MiniPlayer.css';

export function MiniPlayer() {
  const { currentId, status, toggle } = useRadio();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const visible = pathname !== '/radio' && (status === 'playing' || status === 'loading' || status === 'paused');
  if (!visible) return null;
  const st = getStation(currentId);
  const on = status === 'playing' || status === 'loading';
  return (
    <motion.div
      className="mini"
      initial={{ opacity: 0, y: 20, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ type: 'spring', stiffness: 380, damping: 30 }}
    >
      <button className="mini__main" onClick={() => navigate('/radio')} aria-label="Open radio">
        <span className="mini__art" style={{ background: artOf(st) }} />
        <span className="mini__text">
          <span className="mini__name">{st.name}</span>
          <span className="mini__sub">{status === 'loading' ? 'Tuning in…' : status === 'paused' ? 'Paused' : `Live · ${st.mood}`}</span>
        </span>
      </button>
      <motion.button className="mini__btn" whileTap={{ scale: 0.88 }} onClick={toggle} aria-label={on ? 'Pause' : 'Play'}>
        {on ? <Pause size={18} fill="currentColor" /> : <Play size={18} fill="currentColor" style={{ marginLeft: 2 }} />}
      </motion.button>
    </motion.div>
  );
}
