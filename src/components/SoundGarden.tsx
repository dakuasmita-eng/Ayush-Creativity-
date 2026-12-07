import { useEffect, useState } from 'react';
import { Music, Pause, Play, Trash2 } from 'lucide-react';
import { soundEngine } from '../utils/soundEngine';
import { ResilientImage } from './ResilientImage';

interface MarimbaKey {
  note: string;
  keyLabel: string;
  keyboardKey: string;
  freq: number;
  barHeight: string;
  accentBg: string;
}

const MARIMBA_KEYS: MarimbaKey[] = [
  { note: 'C4', keyLabel: 'A', keyboardKey: 'a', freq: 261.63, barHeight: 'h-40', accentBg: 'bg-blue-600' },
  { note: 'D4', keyLabel: 'S', keyboardKey: 's', freq: 293.66, barHeight: 'h-38', accentBg: 'bg-sky-600' },
  { note: 'E4', keyLabel: 'D', keyboardKey: 'd', freq: 329.63, barHeight: 'h-36', accentBg: 'bg-emerald-600' },
  { note: 'G4', keyLabel: 'F', keyboardKey: 'f', freq: 392.0, barHeight: 'h-34', accentBg: 'bg-amber-500' },
  { note: 'A4', keyLabel: 'G', keyboardKey: 'g', freq: 440.0, barHeight: 'h-32', accentBg: 'bg-orange-600' },
  { note: 'C5', keyLabel: 'H', keyboardKey: 'h', freq: 523.25, barHeight: 'h-30', accentBg: 'bg-rose-600' },
  { note: 'D5', keyLabel: 'J', keyboardKey: 'j', freq: 587.33, barHeight: 'h-28', accentBg: 'bg-violet-600' },
  { note: 'E5', keyLabel: 'K', keyboardKey: 'k', freq: 659.25, barHeight: 'h-26', accentBg: 'bg-blue-700' },
];

type VoiceId = 'bell' | 'woodblock' | 'bass' | 'shaker';

const SEQUENCER_TRACKS: { id: VoiceId; label: string; activeColor: string }[] = [
  { id: 'bell', label: 'Bell Chime', activeColor: 'bg-blue-600 border-blue-600' },
  { id: 'woodblock', label: 'Woodblock', activeColor: 'bg-amber-500 border-amber-500' },
  { id: 'bass', label: 'Warm Bass', activeColor: 'bg-emerald-600 border-emerald-600' },
  { id: 'shaker', label: 'Soft Shaker', activeColor: 'bg-orange-600 border-orange-600' },
];

const PRESET_PATTERNS: Record<string, Record<VoiceId, boolean[]>> = {
  sunny: {
    bell: [true, false, false, true, false, true, false, false],
    woodblock: [false, false, true, false, false, false, true, false],
    bass: [true, false, false, false, true, false, false, false],
    shaker: [false, true, false, true, false, true, false, true],
  },
  rain: {
    bell: [true, false, true, false, false, true, false, true],
    woodblock: [false, false, false, true, false, false, true, false],
    bass: [true, false, false, false, false, false, true, false],
    shaker: [true, true, false, true, true, false, true, false],
  },
  campfire: {
    bell: [false, true, false, false, true, false, true, false],
    woodblock: [true, false, true, false, true, false, false, true],
    bass: [true, false, false, true, false, false, true, false],
    shaker: [false, false, true, false, false, false, true, false],
  },
};

export function SoundGarden() {
  const [activeNote, setActiveNote] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [bpm, setBpm] = useState(104);
  const [currentStep, setCurrentStep] = useState<number>(-1);
  const [grid, setGrid] = useState<Record<VoiceId, boolean[]>>(PRESET_PATTERNS.sunny);

  const triggerMarimba = (key: MarimbaKey) => {
    soundEngine.playMarimbaNote(key.freq, 0.55);
    setActiveNote(key.note);
    window.setTimeout(() => {
      setActiveNote((prev) => (prev === key.note ? null : prev));
    }, 180);
  };

  // Keyboard play support when user isn't typing in an input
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
      const match = MARIMBA_KEYS.find((k) => k.keyboardKey === e.key.toLowerCase());
      if (match) {
        triggerMarimba(match);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Sequencer loop
  useEffect(() => {
    if (!isPlaying) {
      setCurrentStep(-1);
      return;
    }

    const stepMs = (60 / bpm / 2) * 1000;
    let step = 0;

    const tick = () => {
      setCurrentStep(step);
      SEQUENCER_TRACKS.forEach((track) => {
        if (grid[track.id][step]) {
          soundEngine.playPercussion(track.id, step);
        }
      });
      step = (step + 1) % 8;
    };

    tick();
    const timer = window.setInterval(tick, stepMs);
    return () => window.clearInterval(timer);
  }, [isPlaying, bpm, grid]);

  const toggleCell = (voice: VoiceId, stepIdx: number) => {
    setGrid((prev) => {
      const updated = [...prev[voice]];
      updated[stepIdx] = !updated[stepIdx];
      if (updated[stepIdx]) {
        soundEngine.playPercussion(voice, stepIdx);
      }
      return { ...prev, [voice]: updated };
    });
  };

  const loadPreset = (presetKey: 'sunny' | 'rain' | 'campfire') => {
    setGrid({
      bell: [...PRESET_PATTERNS[presetKey].bell],
      woodblock: [...PRESET_PATTERNS[presetKey].woodblock],
      bass: [...PRESET_PATTERNS[presetKey].bass],
      shaker: [...PRESET_PATTERNS[presetKey].shaker],
    });
  };

  const clearGrid = () => {
    setIsPlaying(false);
    setGrid({
      bell: Array(8).fill(false),
      woodblock: Array(8).fill(false),
      bass: Array(8).fill(false),
      shaker: Array(8).fill(false),
    });
  };

  return (
    <section id="sound-garden" className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
      <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-8">
        {/* Top Editorial Intro with Bespoke Xylophone Art */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-7 space-y-2">
            <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
              <span>Sound Garden</span>
              <span aria-hidden="true">·</span>
              <span>Pentatonic Scale (every note blends warmly)</span>
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
              Playable Marimba &amp; 8-Beat Loop Maker
            </h2>
            <p className="text-sm sm:text-base text-slate-600 max-w-2xl">
              Tap the colorful wooden bars or press keys A through K on your keyboard. Build a gentle rhythmic backdrop using the 8-step beat garden below.
            </p>
          </div>

          <div className="lg:col-span-5 rounded-xl overflow-hidden border border-slate-200 h-44 sm:h-48">
            <ResilientImage
              src="/src/assets/images/card_sound_garden_1796612524493.jpg"
              alt="Hand-painted gouache illustration of a wooden xylophone surrounded by botanical leaves and paper birds"
              fallbackTitle="Sound Garden Xylophone"
              className="w-full h-full object-cover"
            />
          </div>
        </div>

        {/* Pentatonic Marimba Keyboard */}
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700">
              <Music className="w-4 h-4 text-blue-600" />
              Tap a bar or press keys A – K
            </span>
            <span className="text-xs text-slate-500">
              {activeNote ? `Playing note ${activeNote}` : 'C Major Pentatonic'}
            </span>
          </div>

          <div className="grid grid-cols-4 sm:grid-cols-8 gap-2.5 items-end pt-2">
            {MARIMBA_KEYS.map((k) => {
              const pressed = activeNote === k.note;
              return (
                <button
                  key={k.note}
                  type="button"
                  onClick={() => triggerMarimba(k)}
                  className={`${k.barHeight} ${k.accentBg} rounded-xl text-white flex flex-col items-center justify-between py-3 px-2 shadow-sm transition-transform duration-100 cursor-pointer select-none ${
                    pressed ? 'scale-95 brightness-110' : 'hover:-translate-y-0.5'
                  }`}
                >
                  <span className="w-2.5 h-2.5 rounded-full bg-white/60" />
                  <div className="text-center">
                    <span className="block font-display text-base font-bold">
                      {k.note}
                    </span>
                    <span className="block font-mono text-[11px] opacity-85 mt-0.5">
                      Key {k.keyLabel}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* 8-Step Loop Sequencer */}
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setIsPlaying((prev) => !prev)}
                className={`inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isPlaying
                    ? 'bg-slate-900 text-white hover:bg-slate-800'
                    : 'bg-blue-600 text-white hover:bg-blue-700'
                }`}
              >
                {isPlaying ? (
                  <>
                    <Pause className="w-4 h-4" />
                    Stop Loop
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4" />
                    Play Beat Loop
                  </>
                )}
              </button>

              <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
                <button
                  type="button"
                  onClick={() => loadPreset('sunny')}
                  className="px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-white rounded-md transition-colors whitespace-nowrap cursor-pointer"
                >
                  Sunny Recess
                </button>
                <button
                  type="button"
                  onClick={() => loadPreset('rain')}
                  className="px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-white rounded-md transition-colors whitespace-nowrap cursor-pointer"
                >
                  Morning Rain
                </button>
                <button
                  type="button"
                  onClick={() => loadPreset('campfire')}
                  className="px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-white rounded-md transition-colors whitespace-nowrap cursor-pointer"
                >
                  Starlight
                </button>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2.5">
                <label htmlFor="bpm-slider" className="text-xs font-semibold text-slate-700 whitespace-nowrap">
                  Tempo
                </label>
                <input
                  id="bpm-slider"
                  type="range"
                  min={75}
                  max={145}
                  value={bpm}
                  onChange={(e) => setBpm(Number(e.target.value))}
                  className="w-24 sm:w-32 accent-blue-600 cursor-pointer"
                />
                <span className="font-mono text-xs font-medium text-slate-800 tabular-nums w-16">
                  {bpm} BPM
                </span>
              </div>

              <button
                type="button"
                onClick={clearGrid}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 border border-slate-200 rounded-lg hover:bg-slate-50 whitespace-nowrap cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Clear
              </button>
            </div>
          </div>

          <div className="overflow-x-auto pb-1">
            <div className="min-w-[540px] space-y-2">
              {SEQUENCER_TRACKS.map((track) => (
                <div
                  key={track.id}
                  className="grid grid-cols-10 gap-2 items-center"
                >
                  <span className="col-span-2 text-xs font-semibold text-slate-700 truncate pr-2">
                    {track.label}
                  </span>
                  {grid[track.id].map((isActive, stepIdx) => {
                    const isCurrent = currentStep === stepIdx;
                    return (
                      <button
                        key={stepIdx}
                        type="button"
                        aria-label={`${track.label} step ${stepIdx + 1}`}
                        onClick={() => toggleCell(track.id, stepIdx)}
                        className={`h-11 rounded-lg border transition-all cursor-pointer ${
                          isActive
                            ? `${track.activeColor} text-white`
                            : 'bg-slate-50 border-slate-200 hover:bg-slate-100'
                        } ${isCurrent ? 'ring-2 ring-slate-900 ring-offset-1 scale-[0.97]' : ''}`}
                      >
                        <span className="font-mono text-[11px] tabular-nums opacity-75">
                          {stepIdx + 1}
                        </span>
                      </button>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
