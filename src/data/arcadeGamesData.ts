import { PixelPattern, RiddleItem } from '../types/studio';

export const PIXEL_PATTERNS: PixelPattern[] = [
  {
    id: 'sunflower',
    title: 'Sunny Sunflower',
    subtitle: 'Golden petals and a leafy stem',
    palette: {
      '.': { label: 'Sky Paper', hex: '#FFFFFF' },
      Y: { label: 'Marigold', hex: '#FACC15' },
      B: { label: 'Cocoa', hex: '#78350F' },
      G: { label: 'Meadow', hex: '#10B981' },
    },
    rows: [
      '..YYYY..',
      '.YBBBBY.',
      'YBBBBBBY',
      'YBBBBBBY',
      '.YBBBBY.',
      '..YYYY..',
      '.GG.G...',
      '...GG...',
    ],
  },
  {
    id: 'frog',
    title: 'Pond Frog',
    subtitle: 'A cheerful frog resting on a lily pad',
    palette: {
      '.': { label: 'Paper', hex: '#FFFFFF' },
      G: { label: 'Emerald', hex: '#10B981' },
      D: { label: 'Slate Ink', hex: '#0F172A' },
      P: { label: 'Blush', hex: '#FB7185' },
      B: { label: 'Pond Blue', hex: '#38BDF8' },
    },
    rows: [
      '.GD..DG.',
      '.GGGGGG.',
      'GGGGGGGG',
      'GPGGGGPG',
      'GGGGGGGG',
      '.G.GG.G.',
      'BBBBBBBB',
      '.BBBBBB.',
    ],
  },
  {
    id: 'rocket',
    title: 'Starlight Rocket',
    subtitle: 'Ready for a calm cosmic daydream',
    palette: {
      '.': { label: 'Night Sky', hex: '#0F172A' },
      W: { label: 'White', hex: '#FFFFFF' },
      R: { label: 'Coral', hex: '#EA580C' },
      C: { label: 'Sky Blue', hex: '#38BDF8' },
      Y: { label: 'Star Gold', hex: '#FACC15' },
    },
    rows: [
      '...RR...',
      '..WWWW..',
      '..WCCW..',
      '..WWWW..',
      '.RWWWWR.',
      'RR.WW.RR',
      '...YY...',
      '..Y..Y..',
    ],
  },
  {
    id: 'teacup',
    title: 'Warm Teacup',
    subtitle: 'Cozy steam curls above cobalt porcelain',
    palette: {
      '.': { label: 'Paper', hex: '#FFFFFF' },
      S: { label: 'Steam Mist', hex: '#CBD5E1' },
      B: { label: 'Cobalt', hex: '#2563EB' },
      A: { label: 'Amber Tea', hex: '#D97706' },
    },
    rows: [
      '..S..S..',
      '...S..S.',
      '..AAAA..',
      '.BBBBBB.',
      '.BBBBBBB',
      '.BBBBBB.',
      '..BBBB..',
      '.BBBBBB.',
    ],
  },
];

export const FREE_MOSAIC_SWATCHES = [
  { label: 'Paper', hex: '#FFFFFF' },
  { label: 'Ink Slate', hex: '#0F172A' },
  { label: 'Cobalt', hex: '#2563EB' },
  { label: 'Sky Blue', hex: '#38BDF8' },
  { label: 'Emerald', hex: '#10B981' },
  { label: 'Marigold', hex: '#FACC15' },
  { label: 'Coral', hex: '#EA580C' },
  { label: 'Rose', hex: '#FB7185' },
];

export const RIDDLE_BANK: RiddleItem[] = [
  {
    id: 'riddle-map',
    theme: 'Explorer Riddle',
    question:
      'I have cities, but no houses. I have mountains, but no trees. I have water, but no fish. What am I?',
    options: ['A Globe or Map', 'A Cloud', 'A Sandcastle', 'A Library Book'],
    answerIndex: 0,
    explanation: 'Maps show cities, mountains, and oceans drawn on paper without any buildings or fish inside.',
  },
  {
    id: 'riddle-echo',
    theme: 'Sound Riddle',
    question:
      'I speak without a mouth and hear without ears. I have no body, yet I come alive whenever wind or voices bounce. What am I?',
    options: ['A Flute', 'An Echo', 'A Whisper', 'A Shadow'],
    answerIndex: 1,
    explanation: 'An echo bounces sound waves back across canyons, halls, and quiet hills.',
  },
  {
    id: 'riddle-pencil',
    theme: 'Desk Riddle',
    question:
      'I wear a wooden coat, leave colorful tracks behind me, and grow shorter the harder I work. What am I?',
    options: ['A Ruler', 'A Paintbrush', 'A Pencil', 'A Bookmark'],
    answerIndex: 2,
    explanation: 'Every time you sharpen a pencil to sketch or write, it gets a tiny bit shorter.',
  },
  {
    id: 'riddle-shadow',
    theme: 'Sunlight Riddle',
    question:
      'I follow you all afternoon in the sun, shrink at noon, and disappear as soon as the lights go out. What am I?',
    options: ['A Kite', 'Your Shadow', 'A Firefly', 'A Breeze'],
    answerIndex: 1,
    explanation: 'Shadows only appear when something blocks light, changing shape as the sun moves.',
  },
  {
    id: 'riddle-piano',
    theme: 'Music Riddle',
    question:
      'I have eighty-eight keys, yet I cannot open a single door. What am I?',
    options: ['A Typewriter', 'A Piano', 'A Treasure Chest', 'A Xylophone'],
    answerIndex: 1,
    explanation: 'A standard piano has 88 ivory and ebony keys made for music rather than locks.',
  },
  {
    id: 'riddle-compass',
    theme: 'Adventure Riddle',
    question:
      'I carry a tiny needle that never sews a stitch, yet I keep travelers from getting lost. What am I?',
    options: ['A Sewing Kit', 'A Compass', 'A Pocket Watch', 'A Telescope'],
    answerIndex: 1,
    explanation: 'A magnetic compass needle aligns with Earth’s magnetic field to point North.',
  },
];
