import { create } from 'zustand';
import { STATIONS, getStation, stationIndex } from './stations';

export type RadioStatus = 'idle' | 'loading' | 'playing' | 'paused' | 'error';

interface RadioState {
  currentId: string;
  status: RadioStatus;
  urlIndex: number;
  volume: number;
  play: (id?: string) => void;
  pause: () => void;
  toggle: () => void;
  next: () => void;
  prev: () => void;
  setVolume: (v: number) => void;
}

const KEY = 'aurora.radio.v1';
function loadPrefs(): { id: string; volume: number } {
  try {
    const p = JSON.parse(localStorage.getItem(KEY) || '{}');
    return { id: getStation(p.id).id, volume: typeof p.volume === 'number' ? p.volume : 0.8 };
  } catch {
    return { id: STATIONS[0].id, volume: 0.8 };
  }
}
const prefs = loadPrefs();
const savePrefs = (id: string, volume: number) => {
  try {
    localStorage.setItem(KEY, JSON.stringify({ id, volume }));
  } catch {
    /* ignore */
  }
};

// One audio element for the whole app, so the music keeps playing while you move between pages.
let audio: HTMLAudioElement | null = null;

export const useRadio = create<RadioState>((set, get) => {
  function el(): HTMLAudioElement {
    if (audio) return audio;
    const a = new Audio();
    a.preload = 'none';
    a.addEventListener('playing', () => set({ status: 'playing' }));
    a.addEventListener('waiting', () => {
      if (get().status === 'playing') set({ status: 'loading' });
    });
    a.addEventListener('pause', () => {
      // paused from outside the app (headphones, lock screen)
      if (a.getAttribute('src') && get().status === 'playing') set({ status: 'paused' });
    });
    a.addEventListener('error', () => {
      if (!a.getAttribute('src')) return;
      const { currentId, urlIndex } = get();
      const urls = getStation(currentId).urls;
      if (urlIndex + 1 < urls.length) {
        set({ urlIndex: urlIndex + 1 });
        start();
      } else {
        set({ status: 'error' });
      }
    });
    audio = a;
    return a;
  }

  function start() {
    const a = el();
    const { currentId, urlIndex, volume } = get();
    const st = getStation(currentId);
    a.src = st.urls[urlIndex];
    a.volume = volume;
    a.play().catch((err: { name?: string }) => {
      if (err?.name === 'NotAllowedError') set({ status: 'paused' });
      else if (err?.name !== 'AbortError') a.dispatchEvent(new Event('error'));
    });
    updateSession();
  }

  function updateSession() {
    if (!('mediaSession' in navigator)) return;
    const st = getStation(get().currentId);
    navigator.mediaSession.metadata = new MediaMetadata({
      title: st.name,
      artist: st.mood,
      album: 'Aurora Radio',
      artwork: [{ src: './icon-512.png', sizes: '512x512', type: 'image/png' }],
    });
    navigator.mediaSession.setActionHandler('play', () => get().play());
    navigator.mediaSession.setActionHandler('pause', () => get().pause());
    navigator.mediaSession.setActionHandler('nexttrack', () => get().next());
    navigator.mediaSession.setActionHandler('previoustrack', () => get().prev());
  }

  const go = (delta: number) => {
    const n = STATIONS.length;
    const id = STATIONS[(stationIndex(get().currentId) + delta + n) % n].id;
    const active = get().status === 'playing' || get().status === 'loading';
    if (active) get().play(id);
    else {
      set({ currentId: id, urlIndex: 0, status: get().status === 'error' ? 'idle' : get().status });
      savePrefs(id, get().volume);
    }
  };

  return {
    currentId: prefs.id,
    status: 'idle',
    urlIndex: 0,
    volume: prefs.volume,

    play: (id) => {
      const sid = id ?? get().currentId;
      set({ currentId: sid, urlIndex: 0, status: 'loading' });
      savePrefs(sid, get().volume);
      start();
    },
    pause: () => {
      const a = el();
      set({ status: 'paused' });
      a.pause();
      a.removeAttribute('src'); // drop the connection; resuming reconnects at the live edge
      a.load();
      if ('mediaSession' in navigator) navigator.mediaSession.playbackState = 'paused';
    },
    toggle: () => {
      const s = get().status;
      if (s === 'playing' || s === 'loading') get().pause();
      else get().play();
    },
    next: () => go(1),
    prev: () => go(-1),
    setVolume: (v) => {
      set({ volume: v });
      if (audio) audio.volume = v;
      savePrefs(get().currentId, v);
    },
  };
});
