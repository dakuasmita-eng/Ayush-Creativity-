import { useState } from 'react';
import { HelpCircle, Lightbulb, Star } from 'lucide-react';
import { RIDDLE_BANK } from '../../data/arcadeGamesData';
import { WORD_PUZZLES } from '../../data/creativePrompts';
import { soundEngine } from '../../utils/soundEngine';

interface RiddleWordGameProps {
  onEarnStar: (gameId: 'word') => void;
}

type WordMode = 'riddle' | 'scramble';

export function RiddleWordGame({ onEarnStar }: RiddleWordGameProps) {
  const [mode, setMode] = useState<WordMode>('riddle');

  // Riddle state
  const [riddleIdx, setRiddleIdx] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [solvedRiddles, setSolvedRiddles] = useState<Record<string, boolean>>({});

  // Scramble state
  const [wordIdx, setWordIdx] = useState(0);
  const [guess, setGuess] = useState('');
  const [hintTier, setHintTier] = useState<0 | 1 | 2>(0);
  const [wordStatus, setWordStatus] = useState<'playing' | 'solved' | 'retry'>('playing');
  const [solvedWords, setSolvedWords] = useState<Record<string, boolean>>({});

  const currentRiddle = RIDDLE_BANK[riddleIdx];
  const currentWord = WORD_PUZZLES[wordIdx];

  const handleChooseOption = (optionIdx: number) => {
    setSelectedOption(optionIdx);
    if (optionIdx === currentRiddle.answerIndex) {
      soundEngine.playSoftChime();
      if (!solvedRiddles[currentRiddle.id]) {
        setSolvedRiddles((prev) => ({ ...prev, [currentRiddle.id]: true }));
        onEarnStar('word');
      }
    } else {
      soundEngine.playPercussion('woodblock', 1);
    }
  };

  const handleNextRiddle = () => {
    setRiddleIdx((prev) => (prev + 1) % RIDDLE_BANK.length);
    setSelectedOption(null);
  };

  const handleCheckWord = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = guess.trim().toUpperCase();
    if (!cleaned) return;
    if (cleaned === currentWord.answer) {
      setWordStatus('solved');
      soundEngine.playSoftChime();
      if (!solvedWords[currentWord.id]) {
        setSolvedWords((prev) => ({ ...prev, [currentWord.id]: true }));
        onEarnStar('word');
      }
    } else {
      setWordStatus('retry');
    }
  };

  const handleNextWord = () => {
    setWordIdx((prev) => (prev + 1) % WORD_PUZZLES.length);
    setGuess('');
    setHintTier(0);
    setWordStatus('playing');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="font-display text-xl sm:text-2xl font-bold text-slate-900">
            Riddle &amp; Word Grove
          </h3>
          <p className="text-sm text-slate-600 mt-0.5">
            Playful brain teasers and calm word scrambles with friendly hints whenever you want them.
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg self-start sm:self-auto">
          <button
            type="button"
            onClick={() => setMode('riddle')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
              mode === 'riddle'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Riddle Match
          </button>
          <button
            type="button"
            onClick={() => setMode('scramble')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
              mode === 'scramble'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Word Unscramble
          </button>
        </div>
      </div>

      {mode === 'riddle' ? (
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-6 max-w-3xl mx-auto space-y-5">
          <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
            <span className="font-medium">{currentRiddle.theme}</span>
            <span className="font-mono tabular-nums">
              Riddle {riddleIdx + 1} / {RIDDLE_BANK.length}
            </span>
          </div>

          <p className="font-display text-lg sm:text-xl font-bold text-slate-900 leading-snug">
            {currentRiddle.question}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {currentRiddle.options.map((opt, idx) => {
              const isSelected = selectedOption === idx;
              const isCorrect = idx === currentRiddle.answerIndex;
              let cardStyle =
                'bg-white border-slate-200 text-slate-800 hover:bg-slate-100';
              if (isSelected && isCorrect) {
                cardStyle = 'bg-emerald-50 border-emerald-400 text-emerald-900';
              } else if (isSelected && !isCorrect) {
                cardStyle = 'bg-orange-50 border-orange-300 text-orange-900';
              }

              return (
                <button
                  key={opt}
                  type="button"
                  onClick={() => handleChooseOption(idx)}
                  className={`min-h-[48px] px-4 py-3 rounded-xl border text-left text-sm font-semibold transition-colors cursor-pointer ${cardStyle}`}
                >
                  {opt}
                </button>
              );
            })}
          </div>

          {selectedOption !== null && (
            <div className="pt-2 space-y-3" role="status">
              {selectedOption === currentRiddle.answerIndex ? (
                <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 flex items-start gap-2.5 text-emerald-900">
                  <Star className="w-4 h-4 text-amber-500 fill-amber-400 mt-0.5 shrink-0" />
                  <div className="text-xs sm:text-sm space-y-1">
                    <p className="font-semibold">Spot on! Earned 1 Gentle Star.</p>
                    <p className="text-emerald-800">{currentRiddle.explanation}</p>
                  </div>
                </div>
              ) : (
                <p className="text-xs sm:text-sm font-medium text-orange-800 bg-orange-50 border border-orange-200 rounded-xl px-4 py-3">
                  Good guess! Try another card to crack this riddle.
                </p>
              )}
            </div>
          )}

          <div className="flex justify-end pt-1">
            <button
              type="button"
              onClick={handleNextRiddle}
              className="px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl transition-colors cursor-pointer"
            >
              Next Riddle
            </button>
          </div>
        </div>
      ) : (
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-6 max-w-3xl mx-auto space-y-5">
          <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
            <span className="font-medium">{currentWord.theme}</span>
            <span className="font-mono tabular-nums">
              Puzzle {wordIdx + 1} / {WORD_PUZZLES.length}
            </span>
          </div>

          <div className="flex flex-wrap gap-2" aria-label="Scrambled letters">
            {currentWord.scrambled.split('').map((ch, idx) => (
              <span
                key={`${currentWord.id}-${idx}`}
                className="w-11 h-12 rounded-xl bg-white border border-slate-200 flex items-center justify-center font-display text-xl font-bold text-slate-900 shadow-xs"
              >
                {ch}
              </span>
            ))}
          </div>

          <p className="text-sm sm:text-base text-slate-700 leading-relaxed">
            {currentWord.clue}
          </p>

          {hintTier >= 1 && (
            <p className="text-xs font-medium text-blue-700 bg-blue-50 border border-blue-100 rounded-lg px-3.5 py-2.5">
              First letter clue: Starts with “{currentWord.answer[0]}” ({currentWord.answer.length} letters).
            </p>
          )}
          {hintTier >= 2 && (
            <p className="text-xs font-medium text-amber-800 bg-amber-50 border border-amber-100 rounded-lg px-3.5 py-2.5">
              Extra clue: {currentWord.extraHint}
            </p>
          )}

          <form onSubmit={handleCheckWord} className="space-y-3">
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
              <input
                type="text"
                value={guess}
                onChange={(e) => {
                  setGuess(e.target.value);
                  if (wordStatus === 'retry') setWordStatus('playing');
                }}
                placeholder="Type your unscrambled word..."
                className="flex-1 px-4 py-2.5 text-sm uppercase tracking-wider font-semibold bg-white border border-slate-200 rounded-xl text-slate-900 placeholder:normal-case placeholder:tracking-normal placeholder:font-normal placeholder:text-slate-400 focus:outline-none focus:border-blue-600"
              />
              <button
                type="submit"
                className="px-5 py-2.5 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl whitespace-nowrap cursor-pointer"
              >
                Check Word
              </button>
            </div>

            {wordStatus === 'solved' && (
              <div
                className="bg-emerald-50 border border-emerald-200 rounded-xl px-4 py-3 flex items-center gap-2 text-xs sm:text-sm font-semibold text-emerald-900"
                role="status"
              >
                <Star className="w-4 h-4 text-amber-500 fill-amber-400 shrink-0" />
                <span>
                  Nicely solved — “{currentWord.answer}”! Earned 1 Gentle Star.
                </span>
              </div>
            )}
            {wordStatus === 'retry' && (
              <p className="text-xs sm:text-sm font-medium text-orange-800" role="status">
                Not quite yet — shuffle the letters mentally or peek at a hint.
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
                onClick={handleNextWord}
                className="text-xs font-semibold text-blue-700 hover:underline cursor-pointer"
              >
                Next Word
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
