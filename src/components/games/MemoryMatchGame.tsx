import { useEffect, useState } from 'react';
import {
  Anchor,
  CloudMoon,
  Compass,
  Feather,
  Flower2,
  Leaf,
  Rocket,
  RotateCcw,
  Star,
  Sun,
} from 'lucide-react';
import { soundEngine } from '../../utils/soundEngine';

interface MemoryMatchGameProps {
  onEarnStar: (gameId: 'memory') => void;
}

interface CardMotif {
  motifId: string;
  label: string;
  colorClass: string;
}

interface DeckCard extends CardMotif {
  uid: string;
  isMatched: boolean;
}

const MOTIFS: CardMotif[] = [
  { motifId: 'sun', label: 'Warm Sun', colorClass: 'text-amber-500' },
  { motifId: 'leaf', label: 'Sprout Leaf', colorClass: 'text-emerald-600' },
  { motifId: 'compass', label: 'Compass', colorClass: 'text-blue-600' },
  { motifId: 'rocket', label: 'Rocket', colorClass: 'text-orange-600' },
  { motifId: 'feather', label: 'Quill', colorClass: 'text-violet-600' },
  { motifId: 'anchor', label: 'Harbor', colorClass: 'text-sky-600' },
  { motifId: 'flower', label: 'Blossom', colorClass: 'text-rose-600' },
  { motifId: 'moon', label: 'Night Cloud', colorClass: 'text-indigo-600' },
];

function MotifGlyph({ motifId, className }: { motifId: string; className: string }) {
  switch (motifId) {
    case 'sun':
      return <Sun className={className} />;
    case 'leaf':
      return <Leaf className={className} />;
    case 'compass':
      return <Compass className={className} />;
    case 'rocket':
      return <Rocket className={className} />;
    case 'feather':
      return <Feather className={className} />;
    case 'anchor':
      return <Anchor className={className} />;
    case 'flower':
      return <Flower2 className={className} />;
    default:
      return <CloudMoon className={className} />;
  }
}

function buildShuffledDeck(pairCount: number): DeckCard[] {
  const chosen = MOTIFS.slice(0, pairCount);
  const doubled = [...chosen, ...chosen].map((motif, idx) => ({
    ...motif,
    uid: `${motif.motifId}-${idx}-${Math.random().toString(36).slice(2, 6)}`,
    isMatched: false,
  }));

  for (let i = doubled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [doubled[i], doubled[j]] = [doubled[j], doubled[i]];
  }
  return doubled;
}

export function MemoryMatchGame({ onEarnStar }: MemoryMatchGameProps) {
  const [pairCount, setPairCount] = useState<6 | 8>(6);
  const [deck, setDeck] = useState<DeckCard[]>(() => buildShuffledDeck(6));
  const [flippedIndices, setFlippedIndices] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [isChecking, setIsChecking] = useState(false);
  const [hasCelebrated, setHasCelebrated] = useState(false);

  const matchedPairs = deck.filter((c) => c.isMatched).length / 2;
  const isComplete = matchedPairs === pairCount;

  useEffect(() => {
    if (isComplete && !hasCelebrated) {
      setHasCelebrated(true);
      soundEngine.playSoftChime();
      onEarnStar('memory');
    }
  }, [isComplete, hasCelebrated, onEarnStar]);

  const startFreshGame = (nextPairs: 6 | 8 = pairCount) => {
    setPairCount(nextPairs);
    setDeck(buildShuffledDeck(nextPairs));
    setFlippedIndices([]);
    setMoves(0);
    setIsChecking(false);
    setHasCelebrated(false);
  };

  const handleCardClick = (index: number) => {
    if (isChecking) return;
    const card = deck[index];
    if (card.isMatched || flippedIndices.includes(index)) return;

    soundEngine.playCardFlip();
    const nextFlipped = [...flippedIndices, index];
    setFlippedIndices(nextFlipped);

    if (nextFlipped.length === 2) {
      setMoves((m) => m + 1);
      const [firstIdx, secondIdx] = nextFlipped;
      const firstCard = deck[firstIdx];
      const secondCard = deck[secondIdx];

      if (firstCard.motifId === secondCard.motifId) {
        soundEngine.playMarimbaNote(659.25, 0.3);
        setDeck((prev) =>
          prev.map((c, idx) =>
            idx === firstIdx || idx === secondIdx ? { ...c, isMatched: true } : c
          )
        );
        setFlippedIndices([]);
      } else {
        setIsChecking(true);
        window.setTimeout(() => {
          setFlippedIndices([]);
          setIsChecking(false);
        }, 650);
      }
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="font-display text-xl sm:text-2xl font-bold text-slate-900">
            Botanical Memory Match
          </h3>
          <p className="text-sm text-slate-600 mt-0.5">
            Flip two cards at your own pace to discover matching studio symbols.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
            <button
              type="button"
              onClick={() => startFreshGame(6)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                pairCount === 6
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              3×4 Relaxed
            </button>
            <button
              type="button"
              onClick={() => startFreshGame(8)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                pairCount === 8
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              4×4 Classic
            </button>
          </div>

          <button
            type="button"
            onClick={() => startFreshGame(pairCount)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 rounded-lg whitespace-nowrap cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            New Shuffle
          </button>
        </div>
      </div>

      {/* Unboxed Stats Row */}
      <div className="flex flex-wrap items-center justify-between gap-4 text-xs sm:text-sm text-slate-600 border-y border-slate-100 py-3">
        <div className="flex items-center gap-3 tabular-nums">
          <span>
            Pairs Found:{' '}
            <strong className="text-slate-900">
              {matchedPairs} / {pairCount}
            </strong>
          </span>
          <span aria-hidden="true">·</span>
          <span>
            Turns Taken: <strong className="text-slate-900">{moves}</strong>
          </span>
        </div>
        <span>Untimed calm focus</span>
      </div>

      {/* Card Grid */}
      <div className="grid grid-cols-3 sm:grid-cols-4 gap-3 max-w-2xl mx-auto">
        {deck.map((card, idx) => {
          const revealed = card.isMatched || flippedIndices.includes(idx);
          return (
            <button
              key={card.uid}
              type="button"
              onClick={() => handleCardClick(idx)}
              aria-label={revealed ? card.label : `Hidden card ${idx + 1}`}
              className={`min-h-[96px] sm:min-h-[110px] rounded-xl border p-3 flex flex-col items-center justify-center gap-2 transition-all duration-150 cursor-pointer ${
                card.isMatched
                  ? 'bg-emerald-50 border-emerald-200'
                  : revealed
                    ? 'bg-white border-blue-300 shadow-sm'
                    : 'bg-slate-100 border-slate-200 hover:bg-slate-200/70'
              }`}
            >
              {revealed ? (
                <>
                  <MotifGlyph
                    motifId={card.motifId}
                    className={`w-8 h-8 ${card.colorClass}`}
                  />
                  <span className="text-xs font-semibold text-slate-800">
                    {card.label}
                  </span>
                </>
              ) : (
                <div className="w-7 h-7 rounded-lg border border-slate-300 bg-white/80 flex items-center justify-center">
                  <span className="w-2 h-2 rounded-full bg-slate-300" />
                </div>
              )}
            </button>
          );
        })}
      </div>

      {isComplete && (
        <div
          className="max-w-2xl mx-auto bg-emerald-50 border border-emerald-200 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
          role="status"
        >
          <div className="flex items-center gap-2.5 text-emerald-900">
            <Star className="w-5 h-5 text-amber-500 fill-amber-400 shrink-0" />
            <p className="text-sm font-semibold">
              All {pairCount} pairs matched in {moves} turns! Earned 1 Gentle Star.
            </p>
          </div>
          <button
            type="button"
            onClick={() => startFreshGame(pairCount)}
            className="px-4 py-2 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
          >
            Play Again
          </button>
        </div>
      )}
    </div>
  );
}
