import {
  Brain,
  CircleDot,
  Grid2x2,
  HelpCircle,
  Music,
  Star,
} from 'lucide-react';
import { ArcadeGameId, StarLedger } from '../types/studio';
import { BubblePopGame } from './games/BubblePopGame';
import { EchoChimesGame } from './games/EchoChimesGame';
import { MemoryMatchGame } from './games/MemoryMatchGame';
import { PixelMosaicGame } from './games/PixelMosaicGame';
import { RiddleWordGame } from './games/RiddleWordGame';

interface GamesArcadeProps {
  activeGame: ArcadeGameId;
  onSelectGame: (gameId: ArcadeGameId) => void;
  starLedger: StarLedger;
  onEarnStar: (gameId: ArcadeGameId) => void;
  onSaveDrawing: (dataUrl: string, title: string, promptUsed: string) => void;
}

const ARCADE_GAMES: {
  id: ArcadeGameId;
  label: string;
  genre: string;
  Icon: typeof Grid2x2;
}[] = [
  { id: 'pixel', label: 'Pixel Mosaic', genre: 'Art & Pattern', Icon: Grid2x2 },
  { id: 'memory', label: 'Memory Match', genre: 'Visual Pairs', Icon: Brain },
  { id: 'echo', label: 'Echo Chimes', genre: 'Musical Ear', Icon: Music },
  { id: 'word', label: 'Riddles & Words', genre: 'Brain Teasers', Icon: HelpCircle },
  { id: 'bubbles', label: 'Bubble Pop', genre: 'Calm Physics', Icon: CircleDot },
];

export function GamesArcade({
  activeGame,
  onSelectGame,
  starLedger,
  onEarnStar,
  onSaveDrawing,
}: GamesArcadeProps) {
  return (
    <section id="games-arcade" className="max-w-6xl mx-auto px-4 sm:px-6 py-6">
      <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-6">
        {/* Arcade Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
              <span>Games Arcade</span>
              <span aria-hidden="true">·</span>
              <span>Five Relaxed Mini-Games</span>
              <span aria-hidden="true">·</span>
              <span>No Timers</span>
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
              Playful Mind Refreshers
            </h2>
          </div>

          <div className="flex items-center gap-2 text-sm font-semibold text-slate-800 tabular-nums">
            <Star className="w-4 h-4 text-amber-500 fill-amber-400 shrink-0" />
            <span>{starLedger.totalStars} Gentle Stars Collected</span>
          </div>
        </div>

        {/* 5-Game Selector Tabs */}
        <div
          className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5"
          role="tablist"
          aria-label="Choose a mini-game"
        >
          {ARCADE_GAMES.map(({ id, label, genre, Icon }) => {
            const active = activeGame === id;
            const gameStars = starLedger.byGame[id] || 0;
            return (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onSelectGame(id)}
                className={`p-3.5 rounded-xl border text-left transition-colors cursor-pointer flex flex-col justify-between gap-2 ${
                  active
                    ? 'bg-blue-600 text-white border-blue-600'
                    : 'bg-slate-50 text-slate-800 border-slate-200 hover:bg-slate-100'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <Icon
                    className={`w-4 h-4 shrink-0 ${
                      active ? 'text-white' : 'text-blue-600'
                    }`}
                  />
                  <span
                    className={`font-mono text-xs tabular-nums ${
                      active ? 'text-blue-100' : 'text-slate-500'
                    }`}
                  >
                    {gameStars} ★
                  </span>
                </div>
                <div>
                  <span className="block text-sm font-semibold whitespace-nowrap truncate">
                    {label}
                  </span>
                  <span
                    className={`block text-[11px] mt-0.5 truncate ${
                      active ? 'text-blue-100' : 'text-slate-500'
                    }`}
                  >
                    {genre}
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Active Game Stage */}
        <div className="pt-2 border-t border-slate-100">
          {activeGame === 'pixel' && (
            <PixelMosaicGame
              onEarnStar={onEarnStar}
              onSaveDrawing={onSaveDrawing}
            />
          )}
          {activeGame === 'memory' && (
            <MemoryMatchGame onEarnStar={onEarnStar} />
          )}
          {activeGame === 'echo' && <EchoChimesGame onEarnStar={onEarnStar} />}
          {activeGame === 'word' && <RiddleWordGame onEarnStar={onEarnStar} />}
          {activeGame === 'bubbles' && (
            <BubblePopGame onEarnStar={onEarnStar} />
          )}
        </div>
      </div>
    </section>
  );
}
