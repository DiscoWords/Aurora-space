export interface Station {
  id: string;
  name: string;
  initials: string;
  kicker: string; // small line on the artwork
  mood: string;
  tagline: string;
  /** Tried in order; the next one is used if a stream fails. Must be https. */
  urls: string[];
  /** [bright, mid, deep] gradient colours */
  colors: [string, string, string];
}

const soma = (id: string) => [`https://ice.somafm.com/${id}`, `https://ice1.somafm.com/${id}-128-mp3`];

export const STATIONS: Station[] = [
  {
    id: 'wumb',
    name: 'WUMB',
    initials: 'WU',
    kicker: '91.9 FM · Boston',
    mood: 'Folk & roots',
    tagline: 'Folk, roots, blues and Americana, hosted live from UMass Boston.',
    urls: ['https://wumb.streamguys1.com/wumb919fast', 'https://wumb.streamguys1.com/wumb919'],
    colors: ['#e58a2f', '#8a3220', '#2a120d'],
  },
  {
    id: 'wdcb',
    name: 'WDCB Jazz',
    initials: 'Jz',
    kicker: '90.9 FM · Chicago',
    mood: 'Jazz',
    tagline: 'A real jazz station with real hosts, from the western suburbs of Chicago.',
    urls: ['https://wdcb-ice.streamguys1.com/wdcb128', 'https://wdcb-ice.streamguys1.com/mobile-AAC'],
    colors: ['#4a7bea', '#1b2c80', '#080a24'],
  },
  {
    id: 'groovesalad',
    name: 'Groove Salad',
    initials: 'Gs',
    kicker: 'SomaFM · San Francisco',
    mood: 'Focus',
    tagline: 'A nicely chilled plate of ambient and downtempo beats.',
    urls: soma('groovesalad'),
    colors: ['#3fcfa9', '#146e68', '#06242a'],
  },
  {
    id: '7soul',
    name: 'Seven Inch Soul',
    initials: '7"',
    kicker: 'SomaFM · Vintage',
    mood: 'Feel-good',
    tagline: 'Vintage soul and R&B from original 45 RPM records.',
    urls: soma('7soul'),
    colors: ['#ffa43f', '#e0442b', '#3a0f14'],
  },
  {
    id: 'poptron',
    name: 'PopTron',
    initials: 'Pt',
    kicker: 'SomaFM · Electropop',
    mood: 'Workout',
    tagline: 'Electropop and indie dance with sparkle. Good for moving.',
    urls: soma('poptron'),
    colors: ['#ff62ac', '#8c3fff', '#220a46'],
  },
  {
    id: 'secretagent',
    name: 'Secret Agent',
    initials: 'Sa',
    kicker: 'SomaFM · Lounge',
    mood: 'Lounge',
    tagline: 'The soundtrack for your stylish, mysterious, dangerous life.',
    urls: soma('secretagent'),
    colors: ['#e65353', '#6e1224', '#14050a'],
  },
  {
    id: 'fluid',
    name: 'Fluid',
    initials: 'Fl',
    kicker: 'SomaFM · Beats',
    mood: 'Beats',
    tagline: 'Instrumental hip-hop, future soul and liquid trap.',
    urls: soma('fluid'),
    colors: ['#72c6ff', '#4a4ad8', '#0b0b3a'],
  },
];

export const getStation = (id: string) => STATIONS.find((s) => s.id === id) ?? STATIONS[0];
export const stationIndex = (id: string) => Math.max(0, STATIONS.findIndex((s) => s.id === id));
