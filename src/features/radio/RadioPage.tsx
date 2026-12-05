import { useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Pause, Play, SkipBack, SkipForward, Volume1, Volume2 } from 'lucide-react';
import { STATIONS, getStation, stationIndex, type Station } from './stations';
import { useRadio, type RadioStatus } from './useRadio';
import './RadioPage.css';

export const bgOf = (s: Station) =>
  `radial-gradient(120% 80% at 15% 0%, ${s.colors[0]} 0%, transparent 62%), radial-gradient(100% 80% at 95% 100%, ${s.colors[1]} 0%, transparent 68%), ${s.colors[2]}`;
export const artOf = (s: Station) => `linear-gradient(150deg, ${s.colors[0]} 0%, ${s.colors[1]} 68%, ${s.colors[2]} 130%)`;

const STATUS_TEXT: Record<RadioStatus, string> = {
  idle: 'Tap play to tune in',
  loading: 'Tuning in…',
  playing: 'Live',
  paused: 'Paused',
  error: "Can't reach this station. Try another one.",
};

function Equalizer({ active }: { active: boolean }) {
  return (
    <span className={`eq ${active ? 'eq--on' : ''}`} aria-hidden="true">
      <i />
      <i />
      <i />
      <i />
    </span>
  );
}

export function RadioPage() {
  const { currentId, status, volume, play, toggle, next, prev, setVolume } = useRadio();
  const station = getStation(currentId);
  const idx = stationIndex(currentId);
  const active = status === 'playing' || status === 'loading';

  const prevIdx = useRef(idx);
  const diff = idx - prevIdx.current;
  const dir = diff === 0 ? 1 : Math.abs(diff) > 1 ? (diff > 0 ? -1 : 1) : diff > 0 ? 1 : -1;
  useEffect(() => {
    prevIdx.current = idx;
  }, [idx]);

  return (
    <div className="radio">
      {STATIONS.map((s) => (
        <div key={s.id} className="radio__bg" style={{ background: bgOf(s), opacity: s.id === currentId ? 1 : 0 }} />
      ))}
      <i className="radio__orb" />

      <div className="radio__inner">
        <div className="radio__top">
          <span className="radio__eyebrow">Radio</span>
          <span className={`radio__live ${status === 'playing' ? 'radio__live--on' : ''}`}>
            <i /> {status === 'playing' ? 'Live' : 'Off air'}
          </span>
        </div>

        <div className="radio__stage">
          <AnimatePresence mode="popLayout" initial={false} custom={dir}>
            <motion.div
              key={station.id}
              className="art"
              style={{ background: artOf(station), boxShadow: `0 34px 80px -24px ${station.colors[0]}` }}
              custom={dir}
              variants={{
                enter: (d: number) => ({ opacity: 0, x: d * 70, scale: 0.9 }),
                center: { opacity: 1, x: 0, scale: active ? 1 : 0.93 },
                exit: (d: number) => ({ opacity: 0, x: d * -70, scale: 0.9 }),
              }}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ type: 'spring', stiffness: 260, damping: 28 }}
              drag="x"
              dragConstraints={{ left: 0, right: 0 }}
              dragElastic={0.35}
              onDragEnd={(_, info) => {
                if (info.offset.x < -60) next();
                else if (info.offset.x > 60) prev();
              }}
            >
              <span className="art__kicker">{station.kicker}</span>
              <span className="art__name">{station.name}</span>
              <span className="art__foot">
                <span className="art__mood">{station.mood}</span>
                <Equalizer active={status === 'playing'} />
              </span>
            </motion.div>
          </AnimatePresence>
        </div>

        <div className="radio__meta">
          <h2 className="radio__title">{station.name}</h2>
          <p className="radio__tagline">{station.tagline}</p>
          <p className={`radio__status radio__status--${status}`}>
            {STATUS_TEXT[status]}
            {status === 'error' && ` (${new URL(station.urls[0]).host})`}
          </p>
        </div>

        <div className="radio__controls">
          <motion.button className="rbtn" whileTap={{ scale: 0.88 }} onClick={prev} aria-label="Previous station">
            <SkipBack size={24} fill="currentColor" />
          </motion.button>
          <motion.button
            className={`rbtn rbtn--main ${status === 'loading' ? 'rbtn--loading' : ''}`}
            whileTap={{ scale: 0.92 }}
            onClick={toggle}
            aria-label={active ? 'Pause' : 'Play'}
          >
            {active ? <Pause size={30} fill="currentColor" /> : <Play size={30} fill="currentColor" style={{ marginLeft: 3 }} />}
          </motion.button>
          <motion.button className="rbtn" whileTap={{ scale: 0.88 }} onClick={next} aria-label="Next station">
            <SkipForward size={24} fill="currentColor" />
          </motion.button>
        </div>

        <div className="radio__vol">
          <Volume1 size={16} />
          <input
            type="range"
            min={0}
            max={1}
            step={0.01}
            value={volume}
            onChange={(e) => setVolume(Number(e.target.value))}
            aria-label="Volume"
          />
          <Volume2 size={16} />
        </div>

        <div className="radio__picker" role="listbox" aria-label="Stations">
          {STATIONS.map((s) => (
            <motion.button
              key={s.id}
              className={`tile ${s.id === currentId ? 'tile--on' : ''}`}
              whileTap={{ scale: 0.93 }}
              onClick={() => play(s.id)}
              role="option"
              aria-selected={s.id === currentId}
            >
              <span className="tile__art" style={{ background: artOf(s) }}>
                {s.initials}
              </span>
              <span className="tile__label">{s.mood}</span>
            </motion.button>
          ))}
        </div>
      </div>
    </div>
  );
}
