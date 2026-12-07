import { useEffect, useState } from 'react';
import {
  ArrowRight,
  Gamepad2,
  Pause,
  Play,
  RefreshCw,
  RotateCcw,
  Star,
  Volume2,
  VolumeX,
  Wind,
} from 'lucide-react';
import { MOOD_OPTIONS } from '../data/creativePrompts';
import { ActivityTarget, DailySpark, MoodId } from '../types/studio';
import { soundEngine } from '../utils/soundEngine';
import { ResilientImage } from './ResilientImage';

interface DailyRefreshHeroProps {
  spark: DailySpark;
  selectedMood: MoodId;
  onSelectMood: (mood: MoodId) => void;
  onShuffleSpark: () => void;
  onJumpToActivity: (target: ActivityTarget) => void;
  gentleStars: number;
  streakDays: number;
  savedCount: number;
  isMuted: boolean;
  onToggleMute: () => void;
  onCompleteBreathSession: () => void;
}

type BreathPhase = 'inhale' | 'hold' | 'exhale';

export function DailyRefreshHero({
  spark,
  selectedMood,
  onSelectMood,
  onShuffleSpark,
  onJumpToActivity,
  gentleStars,
  streakDays,
  savedCount,
  isMuted,
  onToggleMute,
  onCompleteBreathSession,
}: DailyRefreshHeroProps) {
  const [breathOpen, setBreathOpen] = useState(false);
  const [breathRunning, setBreathRunning] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(120);
  const [breathPhase, setBreathPhase] = useState<BreathPhase>('inhale');
  const [, setPhaseTick] = useState(0);

  const activeMood =
    MOOD_OPTIONS.find((m) => m.id === selectedMood) ?? MOOD_OPTIONS[0];

  const todayFormatted = new Intl.DateTimeFormat('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  }).format(new Date());

  useEffect(() => {
    if (!breathRunning) return;

    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setBreathRunning(false);
          soundEngine.playSoftChime();
          onCompleteBreathSession();
          return 0;
        }
        return prev - 1;
      });

      setPhaseTick((prev) => {
        const next = (prev + 1) % 12;
        if (next === 0) {
          setBreathPhase('inhale');
          soundEngine.playBreathCue('inhale');
        } else if (next === 4) {
          setBreathPhase('hold');
          soundEngine.playBreathCue('hold');
        } else if (next === 8) {
          setBreathPhase('exhale');
          soundEngine.playBreathCue('exhale');
        }
        return next;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [breathRunning, onCompleteBreathSession]);

  const startOrToggleBreath = () => {
    if (!breathOpen) {
      setBreathOpen(true);
    }
    if (secondsLeft === 0) {
      setSecondsLeft(120);
      setPhaseTick(0);
      setBreathPhase('inhale');
    }
    const nextRunning = !breathRunning;
    setBreathRunning(nextRunning);
    if (nextRunning) {
      soundEngine.playBreathCue('inhale');
    }
  };

  const resetBreath = () => {
    setBreathRunning(false);
    setSecondsLeft(120);
    setPhaseTick(0);
    setBreathPhase('inhale');
  };

  const formatClock = (totalSec: number) => {
    const mins = Math.floor(totalSec / 60);
    const secs = totalSec % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const phaseInstruction =
    breathPhase === 'inhale'
      ? 'Breathe in slowly'
      : breathPhase === 'hold'
        ? 'Rest gently'
        : 'Breathe out softly';

  const pebbleScaleClass =
    !breathRunning
      ? 'scale-100'
      : breathPhase === 'inhale'
        ? 'scale-115'
        : breathPhase === 'hold'
          ? 'scale-115'
          : 'scale-95';

  return (
    <section
      id="daily-spark"
      className="max-w-6xl mx-auto px-4 sm:px-6 pt-8 pb-6 space-y-6"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left Dominant Creative Spark & Refresh Column */}
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 flex flex-col justify-between gap-6">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-xs sm:text-sm font-medium text-slate-500">
                <span>{todayFormatted}</span>
                <span aria-hidden="true">·</span>
                <span>{spark.category} Prompt</span>
                <span aria-hidden="true">·</span>
                <span>{spark.durationLabel}</span>
              </div>
              <button
                type="button"
                onClick={onShuffleSpark}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 hover:text-blue-800 px-2.5 py-1.5 rounded-lg hover:bg-blue-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Shuffle Prompt
              </button>
            </div>

            <div className="space-y-2.5">
              <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 leading-tight">
                {spark.title}
              </h1>
              <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-2xl">
                {spark.prompt}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => onJumpToActivity(spark.recommendedTarget)}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Open {spark.category} Studio
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onJumpToActivity('arcade')}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-slate-800 bg-slate-100 hover:bg-slate-200/80 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Gamepad2 className="w-4 h-4 text-blue-600" />
                Play Mini-Games
              </button>
              <button
                type="button"
                onClick={() => setBreathOpen((prev) => !prev)}
                className={`inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-xl border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  breathOpen
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                    : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                }`}
              >
                <Wind className="w-4 h-4" />
                {breathOpen ? 'Hide Breathing' : '2-Min Breathing'}
              </button>
            </div>
          </div>

          {/* Expandable Mindful Breathing Pebble */}
          {breathOpen && (
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 flex flex-col sm:flex-row items-center justify-between gap-5">
              <div className="flex items-center gap-4">
                <div
                  className={`w-16 h-16 rounded-full bg-emerald-100 border border-emerald-300 flex items-center justify-center transition-transform duration-1000 ease-in-out shrink-0 ${pebbleScaleClass}`}
                >
                  <div className="w-8 h-8 rounded-full bg-emerald-600/80" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-900">
                    {secondsLeft === 0
                      ? 'Brain break complete'
                      : breathRunning
                        ? phaseInstruction
                        : 'Guided 4-4-4 Breathing'}
                  </p>
                  <p className="text-xs text-slate-600 mt-0.5">
                    Rest your eyes from study notes for two calm minutes.
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 shrink-0">
                <span className="font-mono text-lg font-medium text-slate-900 tabular-nums px-2">
                  {formatClock(secondsLeft)}
                </span>
                <button
                  type="button"
                  onClick={startOrToggleBreath}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {breathRunning ? (
                    <>
                      <Pause className="w-3.5 h-3.5" />
                      Pause
                    </>
                  ) : (
                    <>
                      <Play className="w-3.5 h-3.5" />
                      {secondsLeft === 0 ? 'Restart' : 'Start'}
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={resetBreath}
                  aria-label="Reset breathing timer"
                  className="p-2 text-slate-600 hover:text-slate-900 bg-white border border-slate-200 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* Mood Check-in Selector */}
          <div className="pt-4 border-t border-slate-100 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold text-slate-700">
                How does your mind feel right now?
              </span>
              <span className="text-xs text-slate-500">
                {activeMood.shortNote}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-100 rounded-xl">
              {MOOD_OPTIONS.map((mood) => {
                const active = mood.id === selectedMood;
                return (
                  <button
                    key={mood.id}
                    type="button"
                    onClick={() => {
                      onSelectMood(mood.id);
                      soundEngine.playMarimbaNote(523.25, 0.25);
                    }}
                    className={`flex-1 min-w-[84px] px-3 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                      active
                        ? 'bg-white text-slate-900 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {mood.label}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-slate-600">
              <p>{activeMood.suggestionText}</p>
              <button
                type="button"
                onClick={() => {
                  if (activeMood.suggestedTarget === 'breathe') {
                    setBreathOpen(true);
                  } else {
                    onJumpToActivity(activeMood.suggestedTarget);
                  }
                }}
                className="text-blue-700 font-semibold hover:underline whitespace-nowrap shrink-0 self-start sm:self-auto cursor-pointer"
              >
                Try this break
              </button>
            </div>
          </div>
        </div>

        {/* Right Editorial Studio Illustration */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl overflow-hidden flex flex-col">
          <div className="relative flex-1 min-h-[260px]">
            <ResilientImage
              src="/src/assets/images/hero_creative_desk_1796612524494.jpg"
              alt="Sunlit student creative desk with sketchbooks, colorful markers, origami paper boats, and potted plants"
              fallbackTitle="Sunlit Creative Studio Desk"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="px-5 py-3.5 bg-white border-t border-slate-100 flex items-center justify-between gap-4 text-xs text-slate-600">
            <span className="font-medium text-slate-800">
              Your quiet corner for screen-friendly play
            </span>
            <span className="whitespace-nowrap shrink-0">No timers or grades</span>
          </div>
        </div>
      </div>

      {/* Full-width 4-Column Studio Rhythm Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <button
          type="button"
          onClick={() => onJumpToActivity('arcade')}
          className="bg-white border border-slate-200 rounded-xl px-5 py-4 text-left hover:bg-slate-50 transition-colors cursor-pointer flex items-center justify-between gap-3"
        >
          <div>
            <p className="text-xs font-medium text-slate-500">Gentle Stars</p>
            <p className="font-display text-2xl font-bold text-slate-900 tabular-nums mt-1">
              {gentleStars} {gentleStars === 1 ? 'star' : 'stars'}
            </p>
          </div>
          <Star className="w-5 h-5 text-amber-500 fill-amber-400 shrink-0" />
        </button>

        <div className="bg-white border border-slate-200 rounded-xl px-5 py-4">
          <p className="text-xs font-medium text-slate-500">Refresh Streak</p>
          <p className="font-display text-2xl font-bold text-slate-900 tabular-nums mt-1">
            {streakDays} {streakDays === 1 ? 'day' : 'days'}
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl px-5 py-4">
          <p className="text-xs font-medium text-slate-500">Scrapbook Works</p>
          <p className="font-display text-2xl font-bold text-slate-900 tabular-nums mt-1">
            {savedCount} {savedCount === 1 ? 'creation' : 'creations'}
          </p>
        </div>

        <button
          type="button"
          onClick={onToggleMute}
          className="bg-white border border-slate-200 rounded-xl px-5 py-4 text-left hover:bg-slate-50 transition-colors cursor-pointer flex items-center justify-between gap-3"
        >
          <div>
            <p className="text-xs font-medium text-slate-500">Studio Audio</p>
            <p className="font-display text-lg font-bold text-slate-900 mt-1">
              {isMuted ? 'Sound Muted' : 'Chimes Active'}
            </p>
          </div>
          <div className="w-9 h-9 rounded-lg bg-slate-100 flex items-center justify-center text-slate-700 shrink-0">
            {isMuted ? (
              <VolumeX className="w-4 h-4" />
            ) : (
              <Volume2 className="w-4 h-4 text-blue-600" />
            )}
          </div>
        </button>
      </div>
    </section>
  );
}
