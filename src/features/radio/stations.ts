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
    id: 'kexp',
    name: 'KEXP',
    initials: 'KX',
    kicker: '90.3 FM · Seattle',
    mood: 'Indie',
    tagline: 'Where the music matters. Indie, alternative and world sounds with DJs.',
    urls: ['https://kexp.streamguys1.com/kexp160.aac', 'https://kexp-mp3-128.streamguys1.com/kexp128.mp3'],
    colors: ['#ffc93f', '#d4631f', '#2b1208'],
  },
  {
    id: 'kcrw',
    name: 'KCRW',
    initials: 'Kc',
    kicker: '89.9 FM · Santa Monica',
    mood: 'Eclectic',
    tagline: 'Eclectic music from Santa Monica. Mellow, global and always fresh.',
    urls: [
      'https://kcrw.streamguys1.com/kcrw_192k_mp3_e24_internet_radio',
      'http://kcrw.streamguys1.com/kcrw_192k_mp3_e24_internet_radio',
    ],
    colors: ['#ff7a6b', '#a02f5a', '#2a0d22'],
  },
  {
    id: 'paradise',
    name: 'Radio Paradise',
    initials: 'RP',
    kicker: 'Listener-supported · USA',
    mood: 'Feel-good',
    tagline: 'A hand-made blend of rock, soul, world and ambient. No ads.',
    urls: ['https://stream.radioparadise.com/aac-128', 'https://stream.radioparadise.com/mp3-128'],
    colors: ['#46d3a2', '#1c7a8c', '#06252e'],
  },
  {
    id: 'chill',
    name: 'Chillout',
    initials: 'Ch',
    kicker: 'Hirschmilch · Germany',
    mood: 'Focus',
    tagline: 'Soft electronic and downtempo, steady enough to work to.',
    urls: ['https://hirschmilch.de:7000/chillout.aac', ...soma('groovesalad')],
    colors: ['#7fb5ff', '#4a4ad8', '#0b0b3a'],
  },
  {
    id: 'move',
    name: 'Move',
    initials: 'Mv',
    kicker: 'Hirschmilch · Prog house',
    mood: 'Workout',
    tagline: 'Driving progressive house to keep your pace up.',
    urls: ['https://hirschmilch.de:7000/prog-house.aac', 'https://hirschmilch.de:7000/progressive.aac', ...soma('poptron')],
    colors: ['#ff62ac', '#8c3fff', '#220a46'],
  },
];

export const getStation = (id: string) => STATIONS.find((s) => s.id === id) ?? STATIONS[0];
export const stationIndex = (id: string) => Math.max(0, STATIONS.findIndex((s) => s.id === id));
