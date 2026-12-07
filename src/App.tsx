import { useCallback, useEffect, useState } from 'react';
import { Gamepad2, Palette } from 'lucide-react';
import { DailyRefreshHero } from './components/DailyRefreshHero';
import { GamesArcade } from './components/GamesArcade';
import { ScrapbookGallery } from './components/ScrapbookGallery';
import { SketchCanvas } from './components/SketchCanvas';
import { SoundGarden } from './components/SoundGarden';
import { StoryAndWordPlay } from './components/StoryAndWordPlay';
import { TopBar } from './components/TopBar';
import { DAILY_SPARKS, getSparkForToday } from './data/creativePrompts';
import {
  ActivityTarget,
  ArcadeGameId,
  DailySpark,
  MoodId,
  ScrapbookItem,
  StarLedger,
  WorkspaceTab,
} from './types/studio';
import { soundEngine } from './utils/soundEngine';

const SCRAPBOOK_STORAGE_KEY = 'paperbloom_scrapbook_v1';
const STREAK_STORAGE_KEY = 'paperbloom_streak_v1';
const STARS_STORAGE_KEY = 'paperbloom_stars_v1';

const STARTER_STORY: ScrapbookItem = {
  id: 'starter-story-1',
  type: 'story',
  title: 'The Bookish Fox in the Treehouse',
  createdAt: new Date().toISOString(),
  storyText:
    'Every afternoon at four o’clock, a small red fox climbed the mossy ladder with a brass pocket key. Inside the cloudtop treehouse, the compass always spun toward whichever story needed to be read next.',
  diceTags: [
    'Bookish Fox',
    'Mossy Treehouse',
    'Brass Pocket Key',
    'Footsteps Make Music',
  ],
};

const DEFAULT_STAR_LEDGER: StarLedger = {
  totalStars: 0,
  byGame: {
    pixel: 0,
    memory: 0,
    echo: 0,
    word: 0,
    bubbles: 0,
  },
};

function loadInitialScrapbook(): ScrapbookItem[] {
  try {
    const raw = localStorage.getItem(SCRAPBOOK_STORAGE_KEY);
    if (!raw) return [STARTER_STORY];
    const parsed = JSON.parse(raw) as ScrapbookItem[];
    return Array.isArray(parsed) ? parsed : [STARTER_STORY];
  } catch {
    return [STARTER_STORY];
  }
}

function loadInitialStars(): StarLedger {
  try {
    const raw = localStorage.getItem(STARS_STORAGE_KEY);
    if (!raw) return DEFAULT_STAR_LEDGER;
    const parsed = JSON.parse(raw) as StarLedger;
    if (typeof parsed?.totalStars === 'number' && parsed?.byGame) {
      return {
        totalStars: parsed.totalStars,
        byGame: {
          pixel: parsed.byGame.pixel || 0,
          memory: parsed.byGame.memory || 0,
          echo: parsed.byGame.echo || 0,
          word: parsed.byGame.word || 0,
          bubbles: parsed.byGame.bubbles || 0,
        },
      };
    }
    return DEFAULT_STAR_LEDGER;
  } catch {
    return DEFAULT_STAR_LEDGER;
  }
}

function loadAndTouchStreak(): number {
  try {
    const todayKey = new Date().toISOString().slice(0, 10);
    const raw = localStorage.getItem(STREAK_STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(
        STREAK_STORAGE_KEY,
        JSON.stringify({ lastDate: todayKey, count: 1 })
      );
      return 1;
    }
    const parsed = JSON.parse(raw) as { lastDate: string; count: number };
    if (parsed.lastDate === todayKey) {
      return Math.max(1, parsed.count || 1);
    }
    const last = new Date(parsed.lastDate);
    const today = new Date(todayKey);
    const diffDays = Math.round(
      (today.getTime() - last.getTime()) / (1000 * 60 * 60 * 24)
    );
    const nextCount = diffDays === 1 ? (parsed.count || 1) + 1 : 1;
    localStorage.setItem(
      STREAK_STORAGE_KEY,
      JSON.stringify({ lastDate: todayKey, count: nextCount })
    );
    return nextCount;
  } catch {
    return 1;
  }
}

export default function App() {
  const [activeSpark, setActiveSpark] = useState<DailySpark>(() =>
    getSparkForToday()
  );
  const [selectedMood, setSelectedMood] = useState<MoodId>('curious');
  const [workspaceTab, setWorkspaceTab] = useState<WorkspaceTab>('arcade');
  const [activeGame, setActiveGame] = useState<ArcadeGameId>('pixel');
  const [isMuted, setIsMuted] = useState(false);
  const [scrapbook, setScrapbook] = useState<ScrapbookItem[]>(
    loadInitialScrapbook
  );
  const [starLedger, setStarLedger] = useState<StarLedger>(loadInitialStars);
  const [streakDays] = useState<number>(loadAndTouchStreak);

  useEffect(() => {
    try {
      localStorage.setItem(SCRAPBOOK_STORAGE_KEY, JSON.stringify(scrapbook));
    } catch {
      // Ignore storage quota errors gracefully
    }
  }, [scrapbook]);

  useEffect(() => {
    try {
      localStorage.setItem(STARS_STORAGE_KEY, JSON.stringify(starLedger));
    } catch {
      // Ignore storage quota errors gracefully
    }
  }, [starLedger]);

  const scrollToSection = (sectionId: string) => {
    window.requestAnimationFrame(() => {
      const el = document.getElementById(sectionId);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  };

  const handleJumpToActivity = (target: ActivityTarget) => {
    if (target === 'arcade') {
      setWorkspaceTab('arcade');
      scrollToSection('workspace-switcher');
      return;
    }
    if (target === 'breathe') {
      scrollToSection('daily-spark');
      return;
    }
    setWorkspaceTab('studio');
    if (target === 'sketch') scrollToSection('sketch-studio');
    else if (target === 'sound') scrollToSection('sound-garden');
    else if (target === 'story') scrollToSection('story-scrapbook');
  };

  const handleShuffleSpark = () => {
    const candidates = DAILY_SPARKS.filter((s) => s.id !== activeSpark.id);
    const pick = candidates[Math.floor(Math.random() * candidates.length)];
    setActiveSpark(pick);
    soundEngine.playMarimbaNote(587.33, 0.3);
    scrollToSection('daily-spark');
  };

  const handleToggleMute = () => {
    setIsMuted((prev) => {
      const next = !prev;
      soundEngine.setMuted(next);
      if (!next) {
        soundEngine.playMarimbaNote(659.25, 0.25);
      }
      return next;
    });
  };

  const handleEarnStar = useCallback((gameId: ArcadeGameId) => {
    setStarLedger((prev) => ({
      totalStars: prev.totalStars + 1,
      byGame: {
        ...prev.byGame,
        [gameId]: (prev.byGame[gameId] || 0) + 1,
      },
    }));
  }, []);

  const handleSaveDrawing = (
    dataUrl: string,
    title: string,
    promptUsed: string
  ) => {
    const newItem: ScrapbookItem = {
      id: `draw-${Date.now()}`,
      type: 'drawing',
      title,
      createdAt: new Date().toISOString(),
      imageDataUrl: dataUrl,
      promptUsed,
    };
    setScrapbook((prev) => [newItem, ...prev]);
  };

  const handleSaveStory = (
    title: string,
    storyText: string,
    diceTags: string[]
  ) => {
    const newItem: ScrapbookItem = {
      id: `story-${Date.now()}`,
      type: 'story',
      title,
      createdAt: new Date().toISOString(),
      storyText,
      diceTags,
    };
    setScrapbook((prev) => [newItem, ...prev]);
  };

  const handleDeleteItem = (id: string) => {
    setScrapbook((prev) => prev.filter((item) => item.id !== id));
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 flex flex-col">
      <TopBar
        onSelectHome={() => scrollToSection('daily-spark')}
        onOpenArcade={() => {
          setWorkspaceTab('arcade');
          scrollToSection('workspace-switcher');
        }}
        onOpenStudio={() => {
          setWorkspaceTab('studio');
          scrollToSection('workspace-switcher');
        }}
        onOpenScrapbook={() => scrollToSection('scrapbook-shelf')}
        onShuffleSpark={handleShuffleSpark}
      />

      <main className="flex-1">
        <DailyRefreshHero
          spark={activeSpark}
          selectedMood={selectedMood}
          onSelectMood={setSelectedMood}
          onShuffleSpark={handleShuffleSpark}
          onJumpToActivity={handleJumpToActivity}
          gentleStars={starLedger.totalStars}
          streakDays={streakDays}
          savedCount={scrapbook.length}
          isMuted={isMuted}
          onToggleMute={handleToggleMute}
          onCompleteBreathSession={() => soundEngine.playSoftChime()}
        />

        {/* Workspace Mode Toggle */}
        <div
          id="workspace-switcher"
          className="max-w-6xl mx-auto px-4 sm:px-6 pt-2 pb-2"
        >
          <div className="bg-white border border-slate-200 rounded-2xl p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="px-2">
              <p className="text-sm font-semibold text-slate-900">
                Choose Your Refreshment Space
              </p>
              <p className="text-xs text-slate-500">
                Switch anytime between five calm mini-games or hands-on art and music tools.
              </p>
            </div>

            <div
              className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl self-start sm:self-auto"
              role="tablist"
              aria-label="Workspace mode"
            >
              <button
                type="button"
                role="tab"
                aria-selected={workspaceTab === 'arcade'}
                onClick={() => setWorkspaceTab('arcade')}
                className={`inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  workspaceTab === 'arcade'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Gamepad2 className="w-4 h-4 text-blue-600" />
                Games Arcade (5 Games)
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={workspaceTab === 'studio'}
                onClick={() => setWorkspaceTab('studio')}
                className={`inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  workspaceTab === 'studio'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Palette className="w-4 h-4 text-emerald-600" />
                Creative Studio
              </button>
            </div>
          </div>
        </div>

        {workspaceTab === 'arcade' ? (
          <GamesArcade
            activeGame={activeGame}
            onSelectGame={setActiveGame}
            starLedger={starLedger}
            onEarnStar={handleEarnStar}
            onSaveDrawing={handleSaveDrawing}
          />
        ) : (
          <>
            <SketchCanvas
              activeSpark={activeSpark}
              onSaveDrawing={handleSaveDrawing}
            />

            <SoundGarden />

            <StoryAndWordPlay onSaveStory={handleSaveStory} />
          </>
        )}

        <ScrapbookGallery
          items={scrapbook}
          onDeleteItem={handleDeleteItem}
          onJumpToSketch={() => {
            setWorkspaceTab('studio');
            scrollToSection('sketch-studio');
          }}
        />
      </main>

      <footer className="border-t border-slate-200 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <span className="font-medium text-slate-700">
            Paperbloom Studio — Made for calm daily creative breaks
          </span>
          <span>Drawings, stories, and gentle stars stay saved privately in your browser</span>
        </div>
      </footer>
    </div>
  );
}
