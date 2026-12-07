import { DailySpark, MoodOption, StoryDieFace, WordPuzzle } from '../types/studio';

export const DAILY_SPARKS: DailySpark[] = [
  {
    id: 'spark-treehouse',
    title: 'Cloudtop Treehouse Library',
    prompt: 'Sketch a cozy treehouse library high in the branches where fluffy clouds drift right past the reading windows.',
    category: 'Sketch',
    durationLabel: '4 min refresh',
    recommendedTarget: 'sketch',
  },
  {
    id: 'spark-turtle-song',
    title: 'Springtime Turtle Melody',
    prompt: 'Compose a gentle 8-beat xylophone loop for a sleepy pond turtle waking up to warm morning sunlight.',
    category: 'Sound',
    durationLabel: '3 min refresh',
    recommendedTarget: 'sound',
  },
  {
    id: 'spark-pencil-secret',
    title: 'The Secret Life of a Pencil',
    prompt: 'Roll the story dice and write three playful sentences about an ordinary desk pencil that draws real doorways.',
    category: 'Story',
    durationLabel: '4 min refresh',
    recommendedTarget: 'story',
  },
  {
    id: 'spark-paper-boat',
    title: 'Origami Fleet After the Rain',
    prompt: 'Draw a tiny paper boat sailing down a sidewalk puddle toward an imaginary island made of autumn leaves.',
    category: 'Sketch',
    durationLabel: '5 min refresh',
    recommendedTarget: 'sketch',
  },
  {
    id: 'spark-starlight-chime',
    title: 'Midnight Observatory Loop',
    prompt: 'Layer bell chimes and soft woodblock taps in the Sound Garden to mimic stars blinking above a quiet rooftop.',
    category: 'Sound',
    durationLabel: '3 min refresh',
    recommendedTarget: 'sound',
  },
  {
    id: 'spark-tea-dragon',
    title: 'Teacup Stowaway',
    prompt: 'Imagine a creature smaller than a teaspoon living inside a warm mug of chamomile tea. Tell their morning routine.',
    category: 'Story',
    durationLabel: '4 min refresh',
    recommendedTarget: 'story',
  },
  {
    id: 'spark-garden-map',
    title: 'Backyard Explorer Map',
    prompt: 'Use dot-grid paper in the Sketch Studio to map out a secret garden path using flower, leaf, and star stamps.',
    category: 'Sketch',
    durationLabel: '5 min refresh',
    recommendedTarget: 'sketch',
  },
];

export const MOOD_OPTIONS: MoodOption[] = [
  {
    id: 'curious',
    label: 'Curious',
    shortNote: 'Ready to explore',
    suggestedTarget: 'story',
    suggestionText: 'Roll the Story Dice for an unexpected mini-adventure or solve today’s Word Bloom riddle.',
  },
  {
    id: 'sleepy',
    label: 'Sleepy',
    shortNote: 'Need a gentle lift',
    suggestedTarget: 'sound',
    suggestionText: 'Wake up your ears in the Sound Garden with bright pentatonic marimba keys and Sunny Recess beats.',
  },
  {
    id: 'restless',
    label: 'Restless',
    shortNote: 'Busy mind',
    suggestedTarget: 'breathe',
    suggestionText: 'Try a 2-minute Breathing Pebble reset first, then paint with the Rainbow Ribbon brush.',
  },
  {
    id: 'focused',
    label: 'Focused',
    shortNote: 'Between lessons',
    suggestedTarget: 'sketch',
    suggestionText: 'Take a clean 4-minute Sketch Studio break on dot-grid paper to rest your analytical brain.',
  },
  {
    id: 'playful',
    label: 'Playful',
    shortNote: 'Full of ideas',
    suggestedTarget: 'sketch',
    suggestionText: 'Stamp stars, rockets, and botanicals onto the canvas or layer a custom 4-track melody.',
  },
];

export const STORY_DICE_GROUPS: { category: string; faces: StoryDieFace[] }[] = [
  {
    category: 'Hero',
    faces: [
      { id: 'h-astronaut', label: 'Tiny Astronaut', icon: 'astronaut' },
      { id: 'h-fox', label: 'Bookish Fox', icon: 'fox' },
      { id: 'h-robot', label: 'Clockwork Robot', icon: 'robot' },
      { id: 'h-owl', label: 'Sleepy Owl', icon: 'owl' },
      { id: 'h-whale', label: 'Flying Whale', icon: 'whale' },
      { id: 'h-wizard', label: 'Apprentice Baker', icon: 'wizard' },
    ],
  },
  {
    category: 'Setting',
    faces: [
      { id: 's-treehouse', label: 'Mossy Treehouse', icon: 'treehouse' },
      { id: 's-teacup', label: 'Porcelain Teacup', icon: 'teacup' },
      { id: 's-lighthouse', label: 'Cloud Lighthouse', icon: 'lighthouse' },
      { id: 's-cloud', label: 'Floating Island', icon: 'cloud' },
      { id: 's-library', label: 'Midnight Library', icon: 'library' },
      { id: 's-submarine', label: 'Glass Submarine', icon: 'submarine' },
    ],
  },
  {
    category: 'Treasure',
    faces: [
      { id: 't-compass', label: 'Spinning Compass', icon: 'compass' },
      { id: 't-umbrella', label: 'Starry Umbrella', icon: 'umbrella' },
      { id: 't-lantern', label: 'Firefly Lantern', icon: 'lantern' },
      { id: 't-paintbrush', label: 'Living Paintbrush', icon: 'paintbrush' },
      { id: 't-key', label: 'Brass Pocket Key', icon: 'key' },
      { id: 't-guitar', label: 'Mini Ukulele', icon: 'guitar' },
    ],
  },
  {
    category: 'Twist',
    faces: [
      { id: 'w-gravity', label: 'Gravity Reverses', icon: 'gravity' },
      { id: 'w-rainbow', label: 'Colors Taste Sweet', icon: 'rainbow' },
      { id: 'w-whisper', label: 'Shadows Speak', icon: 'whisper' },
      { id: 'w-giant', label: 'Everything Shrinks', icon: 'giant' },
      { id: 'w-time', label: 'Clocks Run Backward', icon: 'time' },
      { id: 'w-music', label: 'Footsteps Make Music', icon: 'music' },
    ],
  },
];

export const WORD_PUZZLES: WordPuzzle[] = [
  {
    id: 'wp-origami',
    theme: 'Paper Craft',
    scrambled: 'GORIAMI',
    answer: 'ORIGAMI',
    clue: 'The Japanese art of folding flat paper into cranes, boats, and stars without scissors.',
    extraHint: 'Starts with O and ends with I (7 letters).',
  },
  {
    id: 'wp-firefly',
    theme: 'Summer Night',
    scrambled: 'LYFFIRE',
    answer: 'FIREFLY',
    clue: 'A tiny summer beetle that carries its own soft golden lantern at dusk.',
    extraHint: 'Two short words joined together: something warm + something that wings through air.',
  },
  {
    id: 'wp-compass',
    theme: 'Exploration',
    scrambled: 'SPAMCOS',
    answer: 'COMPASS',
    clue: 'A pocket navigator whose needle always points patiently toward North.',
    extraHint: 'Starts with C and has a double S at the end.',
  },
  {
    id: 'wp-xylophone',
    theme: 'Sound Garden',
    scrambled: 'LONEXOPYH',
    answer: 'XYLOPHONE',
    clue: 'A wooden percussion instrument played with mallets for bright, cheerful melodies.',
    extraHint: 'Famous for starting with the letter X.',
  },
  {
    id: 'wp-sunbeam',
    theme: 'Morning Light',
    scrambled: 'MAEBUNS',
    answer: 'SUNBEAM',
    clue: 'A warm golden ray of light streaming across your desk on a clear morning.',
    extraHint: 'Starts with SUN and ends with BEAM.',
  },
  {
    id: 'wp-watercolor',
    theme: 'Art Studio',
    scrambled: 'ROWLACREET',
    answer: 'WATERCOLOR',
    clue: 'Translucent paint that blooms softly across textured paper when mixed with a wet brush.',
    extraHint: 'WATER + COLOR.',
  },
];

export function getSparkForToday(): DailySpark {
  const now = new Date();
  const dayOfYear = Math.floor(
    (now.getTime() - new Date(now.getFullYear(), 0, 0).getTime()) / (1000 * 60 * 60 * 24)
  );
  return DAILY_SPARKS[dayOfYear % DAILY_SPARKS.length];
}
