import { useCallback, useEffect, useRef, useState } from 'react';
import { Play, RotateCcw, Star, Volume2 } from 'lucide-react';
import { soundEngine } from '../../utils/soundEngine';

interface EchoChimesGameProps {
  onEarnStar: (gameId: 'echo') => void;
}

interface ChimePad {
  id: number;
  label: string;
  noteName: string;
  keyHint: string;
  freq: number;
  baseBg: string;
  litBg: string;
}

const CHIME_PADS: ChimePad[] = [
  {
    id: 0,
    label: 'Sky Chime',
    noteName: 'C5',
    keyHint: '1',
    freq: 523.25,
    baseBg: 'bg-blue-600 border-blue-700',
    litBg: 'bg-blue-400 border-blue-300 ring-4 ring-blue-300/60',
  },
  {
    id: 1,
    label: 'Meadow Bell',
    noteName: 'E5',
    keyHint: '2',
    freq: 659.25,
    baseBg: 'bg-emerald-600 border-emerald-700',
    litBg: 'bg-emerald-400 border-emerald-300 ring-4 ring-emerald-300/60',
  },
  {
    id: 2,
    label: 'Sun Gong',
    noteName: 'G5',
    keyHint: '3',
    freq: 783.99,
    baseBg: 'bg-amber-500 border-amber-600',
    litBg: 'bg-amber-300 border-amber-200 ring-4 ring-amber-200/70',
  },
  {
    id: 3,
    label: 'Coral Tone',
    noteName: 'A5',
    keyHint: '4',
    freq: 880.0,
    baseBg: 'bg-orange-600 border-orange-700',
    litBg: 'bg-orange-400 border-orange-300 ring-4 ring-orange-300/60',
  },
];

type EchoState = 'READY' | 'LISTENING' | 'PLAYER_TURN' | 'TRY_AGAIN' | 'SET_COMPLETE';

function buildSequence(length: number): number[] {
  return Array.from({ length }, () => Math.floor(Math.random() * 4));
}

export function EchoChimesGame({ onEarnStar }: EchoChimesGameProps) {
  const [round, setRound] = useState<1 | 2 | 3>(1);
  const [sequence, setSequence] = useState<number[]>(() => buildSequence(3));
  const [playerStep, setPlayerStep] = useState(0);
  const [gameState, setGameState] = useState<EchoState>('READY');
  const [litPad, setLitPad] = useState<number | null>(null);
  const timeoutsRef = useRef<number[]>([]);

  const clearScheduled = useCallback(() => {
    timeoutsRef.current.forEach((id) => window.clearTimeout(id));
    timeoutsRef.current = [];
  }, []);

  useEffect(() => {
    return () => clearScheduled();
  }, [clearScheduled]);

  const playSequence = useCallback(
    (seq: number[]) => {
      clearScheduled();
      setGameState('LISTENING');
      setPlayerStep(0);

      seq.forEach((padId, idx) => {
        const startDelay = 280 + idx * 540;
        const t1 = window.setTimeout(() => {
          setLitPad(padId);
          soundEngine.playMarimbaNote(CHIME_PADS[padId].freq, 0.42);
        }, startDelay);
        const t2 = window.setTimeout(() => {
          setLitPad((curr) => (curr === padId ? null : curr));
        }, startDelay + 320);
        timeoutsRef.current.push(t1, t2);
      });

      const doneDelay = 280 + seq.length * 540 + 120;
      const tDone = window.setTimeout(() => {
        setGameState('PLAYER_TURN');
      }, doneDelay);
      timeoutsRef.current.push(tDone);
    },
    [clearScheduled]
  );

  const startNewSet = () => {
    const firstSeq = buildSequence(3);
    setRound(1);
    setSequence(firstSeq);
    playSequence(firstSeq);
  };

  const handlePadPress = useCallback(
    (padId: number) => {
      soundEngine.playMarimbaNote(CHIME_PADS[padId].freq, 0.42);
      setLitPad(padId);
      window.setTimeout(() => {
        setLitPad((curr) => (curr === padId ? null : curr));
      }, 200);

      if (gameState !== 'PLAYER_TURN' && gameState !== 'TRY_AGAIN') {
        return;
      }

      if (padId === sequence[playerStep]) {
        const nextStep = playerStep + 1;
        if (nextStep === sequence.length) {
          if (round < 3) {
            const nextRound = (round + 1) as 2 | 3;
            const nextSeq = buildSequence(nextRound + 2);
            setRound(nextRound);
            setSequence(nextSeq);
            setGameState('LISTENING');
            const tNext = window.setTimeout(() => {
              playSequence(nextSeq);
            }, 650);
            timeoutsRef.current.push(tNext);
          } else {
            setGameState('SET_COMPLETE');
            const tWin = window.setTimeout(() => {
              soundEngine.playSoftChime();
              onEarnStar('echo');
            }, 250);
            timeoutsRef.current.push(tWin);
          }
        } else {
          setPlayerStep(nextStep);
          setGameState('PLAYER_TURN');
        }
      } else {
        setPlayerStep(0);
        setGameState('TRY_AGAIN');
      }
    },
    [gameState, sequence, playerStep, round, playSequence, onEarnStar]
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable)
      ) {
        return;
      }
      const match = CHIME_PADS.find((p) => p.keyHint === e.key);
      if (match) {
        handlePadPress(match.id);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handlePadPress]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="font-display text-xl sm:text-2xl font-bold text-slate-900">
            Echo Chimes
          </h3>
          <p className="text-sm text-slate-600 mt-0.5">
            Listen to the calm chime melody, then tap the matching pads or press keys 1–4.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {gameState === 'READY' ? (
            <button
              type="button"
              onClick={() => playSequence(sequence)}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl whitespace-nowrap cursor-pointer"
            >
              <Play className="w-4 h-4" />
              Play First Melody
            </button>
          ) : (
            <>
              <button
                type="button"
                onClick={() => playSequence(sequence)}
                disabled={gameState === 'LISTENING'}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 disabled:opacity-40 rounded-lg whitespace-nowrap cursor-pointer"
              >
                <Volume2 className="w-3.5 h-3.5" />
                Replay Melody
              </button>
              <button
                type="button"
                onClick={startNewSet}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 rounded-lg whitespace-nowrap cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                New Set
              </button>
            </>
          )}
        </div>
      </div>

      {/* Status Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm border-y border-slate-100 py-3">
        <div className="flex items-center gap-3 text-slate-600 tabular-nums">
          <span>
            Round: <strong className="text-slate-900">{round} / 3</strong>
          </span>
          <span aria-hidden="true">·</span>
          <span>
            Melody Length: <strong className="text-slate-900">{sequence.length} notes</strong>
          </span>
        </div>

        <span className="font-medium text-slate-700">
          {gameState === 'READY' && 'Press Play First Melody or tap pads freely'}
          {gameState === 'LISTENING' && 'Listen closely...'}
          {gameState === 'PLAYER_TURN' &&
            `Your turn (${playerStep} / ${sequence.length} matched)`}
          {gameState === 'TRY_AGAIN' &&
            'Gentle retry — tap Replay Melody or start from note 1'}
          {gameState === 'SET_COMPLETE' && '3-round melody echoed!'}
        </span>
      </div>

      {/* 4 Harmonic Pads */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 max-w-3xl mx-auto">
        {CHIME_PADS.map((pad) => {
          const isLit = litPad === pad.id;
          return (
            <button
              key={pad.id}
              type="button"
              onClick={() => handlePadPress(pad.id)}
              className={`min-h-[136px] rounded-2xl border-2 text-white p-5 flex flex-col items-center justify-between transition-all duration-150 cursor-pointer select-none ${
                isLit ? `${pad.litBg} scale-95` : `${pad.baseBg} hover:-translate-y-0.5`
              }`}
            >
              <span className="font-mono text-xs bg-white/20 px-2 py-0.5 rounded">
                Key {pad.keyHint}
              </span>
              <span className="font-display text-2xl font-bold">{pad.noteName}</span>
              <span className="text-xs font-medium opacity-90">{pad.label}</span>
            </button>
          );
        })}
      </div>

      {gameState === 'SET_COMPLETE' && (
        <div
          className="max-w-3xl mx-auto bg-emerald-50 border border-emerald-200 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
          role="status"
        >
          <div className="flex items-center gap-2.5 text-emerald-900">
            <Star className="w-5 h-5 text-amber-500 fill-amber-400 shrink-0" />
            <p className="text-sm font-semibold">
              Wonderful listening! You echoed all 3 melodies and earned 1 Gentle Star.
            </p>
          </div>
          <button
            type="button"
            onClick={startNewSet}
            className="px-4 py-2 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
          >
            Play Another Set
          </button>
        </div>
      )}
    </div>
  );
}
