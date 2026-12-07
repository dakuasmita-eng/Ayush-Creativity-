import { useState } from 'react';
import {
  Anchor,
  BookOpen,
  Bot,
  Cloud,
  Compass,
  Dices,
  Feather,
  Fish,
  Flame,
  HelpCircle,
  Home,
  Key,
  Lamp,
  Lightbulb,
  Music,
  Paintbrush,
  Rainbow,
  Rocket,
  Save,
  Sparkles,
  Trees,
  Umbrella,
  Watch,
  Coffee,
} from 'lucide-react';
import { STORY_DICE_GROUPS, WORD_PUZZLES } from '../data/creativePrompts';
import { StoryDieFace } from '../types/studio';
import { soundEngine } from '../utils/soundEngine';
import { ResilientImage } from './ResilientImage';

interface StoryAndWordPlayProps {
  onSaveStory: (title: string, storyText: string, diceTags: string[]) => void;
}

function DieIcon({ icon }: { icon: StoryDieFace['icon'] }) {
  const cls = 'w-7 h-7 text-blue-700';
  switch (icon) {
    case 'astronaut':
      return <Rocket className={cls} />;
    case 'fox':
      return <Feather className={cls} />;
    case 'robot':
      return <Bot className={cls} />;
    case 'owl':
      return <Feather className={cls} />;
    case 'whale':
      return <Fish className={cls} />;
    case 'wizard':
      return <Flame className={cls} />;
    case 'treehouse':
      return <Trees className={cls} />;
    case 'teacup':
      return <Coffee className={cls} />;
    case 'lighthouse':
      return <Home className={cls} />;
    case 'cloud':
      return <Cloud className={cls} />;
    case 'library':
      return <BookOpen className={cls} />;
    case 'submarine':
      return <Anchor className={cls} />;
    case 'compass':
      return <Compass className={cls} />;
    case 'umbrella':
      return <Umbrella className={cls} />;
    case 'lantern':
      return <Lamp className={cls} />;
    case 'paintbrush':
      return <Paintbrush className={cls} />;
    case 'key':
      return <Key className={cls} />;
    case 'guitar':
      return <Music className={cls} />;
    case 'gravity':
      return <Sparkles className={cls} />;
    case 'rainbow':
      return <Rainbow className={cls} />;
    case 'whisper':
      return <Feather className={cls} />;
    case 'giant':
      return <Home className={cls} />;
    case 'time':
      return <Watch className={cls} />;
    case 'music':
      return <Music className={cls} />;
    default:
      return <Dices className={cls} />;
  }
}

export function StoryAndWordPlay({ onSaveStory }: StoryAndWordPlayProps) {
  const [rolledFaces, setRolledFaces] = useState<StoryDieFace[]>(() =>
    STORY_DICE_GROUPS.map((group) => group.faces[0])
  );
  const [isRolling, setIsRolling] = useState(false);
  const [storyTitle, setStoryTitle] = useState('');
  const [storyText, setStoryText] = useState('');
  const [storySavedMsg, setStorySavedMsg] = useState<string | null>(null);

  // Word Bloom Puzzle state
  const [puzzleIndex, setPuzzleIndex] = useState(0);
  const [guess, setGuess] = useState('');
  const [hintTier, setHintTier] = useState<0 | 1 | 2>(0);
  const [puzzleState, setPuzzleState] = useState<'playing' | 'solved' | 'try-again'>('playing');

  const currentPuzzle = WORD_PUZZLES[puzzleIndex];

  const handleRollDice = () => {
    soundEngine.playDiceClick();
    setIsRolling(true);
    window.setTimeout(() => {
      const next = STORY_DICE_GROUPS.map((group) => {
        const idx = Math.floor(Math.random() * group.faces.length);
        return group.faces[idx];
      });
      setRolledFaces(next);
      setIsRolling(false);
    }, 180);
  };

  const handleSaveStory = () => {
    const trimmed = storyText.trim();
    if (!trimmed) return;
    const finalTitle =
      storyTitle.trim() || `${rolledFaces[0].label} at the ${rolledFaces[1].label}`;
    onSaveStory(
      finalTitle,
      trimmed,
      rolledFaces.map((f) => f.label)
    );
    soundEngine.playSoftChime();
    setStoryTitle('');
    setStoryText('');
    setStorySavedMsg('Story tucked into your Scrapbook');
    window.setTimeout(() => setStorySavedMsg(null), 3000);
  };

  const handleCheckWord = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = guess.trim().toUpperCase();
    if (!cleaned) return;
    if (cleaned === currentPuzzle.answer) {
      setPuzzleState('solved');
      soundEngine.playSoftChime();
    } else {
      setPuzzleState('try-again');
    }
  };

  const handleNextPuzzle = () => {
    setPuzzleIndex((prev) => (prev + 1) % WORD_PUZZLES.length);
    setGuess('');
    setHintTier(0);
    setPuzzleState('playing');
  };

  return (
    <section id="story-scrapbook" className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Story Dice & Micro-Writing Studio */}
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 flex flex-col justify-between gap-6">
          <div className="space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
                  <span>Story Dice</span>
                  <span aria-hidden="true">·</span>
                  <span>2-Minute Micro-Story</span>
                </div>
                <h2 className="font-display text-2xl font-bold text-slate-900">
                  Roll Four Dice, Spin a Tiny Tale
                </h2>
              </div>

              <button
                type="button"
                onClick={handleRollDice}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-orange-600 hover:bg-orange-700 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Dices className="w-4 h-4" />
                Roll Story Dice
              </button>
            </div>

            {/* 4 Tactile Story Dice */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {STORY_DICE_GROUPS.map((group, idx) => {
                const face = rolledFaces[idx];
                return (
                  <div
                    key={group.category}
                    className={`bg-slate-50 border border-slate-200 rounded-xl p-4 flex flex-col items-center text-center gap-2.5 transition-transform duration-150 ${
                      isRolling ? 'scale-95 opacity-70' : 'scale-100 opacity-100'
                    }`}
                  >
                    <span className="text-[11px] font-semibold text-slate-500">
                      {group.category}
                    </span>
                    <div className="w-12 h-12 rounded-xl bg-white border border-slate-200 flex items-center justify-center shadow-xs">
                      <DieIcon icon={face.icon} />
                    </div>
                    <span className="text-xs font-semibold text-slate-900 leading-snug">
                      {face.label}
                    </span>
                  </div>
                );
              })}
            </div>

            {/* Mini-Story Composer */}
            <div className="space-y-3 pt-2">
              <input
                type="text"
                value={storyTitle}
                onChange={(e) => setStoryTitle(e.target.value)}
                placeholder="Give your tiny story a title (optional)"
                className="w-full px-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-blue-600"
              />
              <textarea
                rows={4}
                value={storyText}
                onChange={(e) => setStoryText(e.target.value)}
                placeholder={`Write 2–4 playful sentences connecting your dice: ${rolledFaces[0].label}, ${rolledFaces[1].label}, ${rolledFaces[2].label}, and "${rolledFaces[3].label}"...`}
                className="w-full px-4 py-3 text-sm bg-slate-50 border border-slate-200 rounded-xl text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-blue-600 resize-y"
              />
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="text-xs text-slate-500 tabular-nums">
                  {storyText.trim() ? `${storyText.trim().split(/\s+/).length} words` : 'No word count pressure'}
                </span>
                <button
                  type="button"
                  onClick={handleSaveStory}
                  disabled={!storyText.trim()}
                  className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-emerald-600 hover:bg-emerald-700 disabled:opacity-40 disabled:cursor-not-allowed rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Save className="w-4 h-4" />
                  Save Story
                </button>
              </div>
              {storySavedMsg && (
                <p className="text-xs font-medium text-emerald-700" role="status">
                  {storySavedMsg}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Right Column: Bespoke Story Dice Illustration + Word Bloom Puzzle */}
        <div className="lg:col-span-5 flex flex-col gap-6">
          <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
            <div className="h-44 sm:h-48">
              <ResilientImage
                src="/src/assets/images/card_story_dice_1796612524031.jpg"
                alt="Hand-painted wooden story dice, fountain pen, pocket notebook, and folded paper stars"
                fallbackTitle="Story Dice & Pocket Notebook"
                className="w-full h-full object-cover"
              />
            </div>
          </div>

          <div className="flex-1 bg-white border border-slate-200 rounded-2xl p-6 flex flex-col justify-between gap-5">
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
                  <span>Word Bloom</span>
                  <span aria-hidden="true">·</span>
                  <span>{currentPuzzle.theme}</span>
                </div>
                <span className="font-mono text-xs text-slate-500 tabular-nums">
                  {puzzleIndex + 1} / {WORD_PUZZLES.length}
                </span>
              </div>

              <h3 className="font-display text-xl font-bold text-slate-900">
                Calm Word Unscramble
              </h3>

              {/* Scrambled Letter Tiles */}
              <div className="flex flex-wrap gap-1.5" aria-label="Scrambled letters">
                {currentPuzzle.scrambled.split('').map((ch, idx) => (
                  <span
                    key={`${currentPuzzle.id}-${idx}`}
                    className="w-9 h-10 rounded-lg bg-slate-100 border border-slate-200 flex items-center justify-center font-display text-lg font-bold text-slate-900"
                  >
                    {ch}
                  </span>
                ))}
              </div>

              <p className="text-sm text-slate-600 leading-relaxed">
                {currentPuzzle.clue}
              </p>

              {/* Gentle 2-Tier Hints */}
              {hintTier >= 1 && (
                <p className="text-xs font-medium text-blue-700 bg-blue-50 border border-blue-100 rounded-lg px-3 py-2">
                  Letter clue: Starts with “{currentPuzzle.answer[0]}” and has{' '}
                  {currentPuzzle.answer.length} letters.
                </p>
              )}
              {hintTier >= 2 && (
                <p className="text-xs font-medium text-amber-800 bg-amber-50 border border-amber-100 rounded-lg px-3 py-2">
                  Extra hint: {currentPuzzle.extraHint}
                </p>
              )}
            </div>

            <form onSubmit={handleCheckWord} className="space-y-3">
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={guess}
                  onChange={(e) => {
                    setGuess(e.target.value);
                    if (puzzleState === 'try-again') setPuzzleState('playing');
                  }}
                  placeholder="Type your answer..."
                  className="flex-1 px-3.5 py-2 text-sm uppercase tracking-wider font-semibold bg-slate-50 border border-slate-200 rounded-xl text-slate-900 placeholder:normal-case placeholder:tracking-normal placeholder:font-normal placeholder:text-slate-400 focus:outline-none focus:border-blue-600"
                />
                <button
                  type="submit"
                  className="px-4 py-2 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Check
                </button>
              </div>

              {puzzleState === 'solved' && (
                <p className="text-xs font-semibold text-emerald-700" role="status">
                  Nicely solved — “{currentPuzzle.answer}” is correct.
                </p>
              )}
              {puzzleState === 'try-again' && (
                <p className="text-xs font-semibold text-orange-700" role="status">
                  Not quite yet — try another letter order or open a hint.
                </p>
              )}

              <div className="flex items-center justify-between pt-1">
                <button
                  type="button"
                  onClick={() => setHintTier((t) => (t < 2 ? ((t + 1) as 0 | 1 | 2) : 2))}
                  disabled={hintTier >= 2}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 disabled:opacity-40 cursor-pointer"
                >
                  {hintTier === 0 ? (
                    <>
                      <HelpCircle className="w-3.5 h-3.5" />
                      First Letter Hint
                    </>
                  ) : (
                    <>
                      <Lightbulb className="w-3.5 h-3.5" />
                      {hintTier === 1 ? 'Extra Clue' : 'All Hints Shown'}
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleNextPuzzle}
                  className="text-xs font-semibold text-blue-700 hover:underline cursor-pointer"
                >
                  Next Riddle
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
