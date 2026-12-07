import { useEffect, useMemo, useRef, useState } from 'react';
import { BookmarkPlus, Lightbulb, RotateCcw, Star } from 'lucide-react';
import { FREE_MOSAIC_SWATCHES, PIXEL_PATTERNS } from '../../data/arcadeGamesData';
import { soundEngine } from '../../utils/soundEngine';

interface PixelMosaicGameProps {
  onEarnStar: (gameId: 'pixel') => void;
  onSaveDrawing: (dataUrl: string, title: string, promptUsed: string) => void;
}

type MosaicMode = 'pattern' | 'free';

function createEmptyGrid(defaultColor = '#FFFFFF'): string[][] {
  return Array.from({ length: 8 }, () => Array(8).fill(defaultColor));
}

export function PixelMosaicGame({
  onEarnStar,
  onSaveDrawing,
}: PixelMosaicGameProps) {
  const [mode, setMode] = useState<MosaicMode>('pattern');
  const [patternIdx, setPatternIdx] = useState(0);
  const pattern = PIXEL_PATTERNS[patternIdx];

  const baseBgHex = mode === 'pattern' ? pattern.palette['.'].hex : '#FFFFFF';

  const [grid, setGrid] = useState<string[][]>(() =>
    createEmptyGrid(PIXEL_PATTERNS[0].palette['.'].hex)
  );
  const [activeHex, setActiveHex] = useState<string>(
    PIXEL_PATTERNS[0].palette[
      Object.keys(PIXEL_PATTERNS[0].palette).find((k) => k !== '.') || '.'
    ].hex
  );
  const [completedPatternId, setCompletedPatternId] = useState<string | null>(null);
  const [saveToast, setSaveToast] = useState<string | null>(null);
  const pointerDownRef = useRef(false);

  const paletteList = useMemo(() => {
    if (mode === 'free') return FREE_MOSAIC_SWATCHES;
    return Object.entries(pattern.palette).map(([, val]) => val);
  }, [mode, pattern]);

  // Reset board cleanly when pattern or mode changes
  const selectPattern = (idx: number) => {
    const nextPattern = PIXEL_PATTERNS[idx];
    setPatternIdx(idx);
    setMode('pattern');
    setGrid(createEmptyGrid(nextPattern.palette['.'].hex));
    const firstInk = Object.keys(nextPattern.palette).find((k) => k !== '.');
    setActiveHex(nextPattern.palette[firstInk || '.'].hex);
    setCompletedPatternId(null);
  };

  const switchMode = (nextMode: MosaicMode) => {
    setMode(nextMode);
    if (nextMode === 'free') {
      setGrid(createEmptyGrid('#FFFFFF'));
      setActiveHex(FREE_MOSAIC_SWATCHES[2].hex);
      setCompletedPatternId(null);
    } else {
      selectPattern(patternIdx);
    }
  };

  useEffect(() => {
    const onPointerUp = () => {
      pointerDownRef.current = false;
    };
    window.addEventListener('pointerup', onPointerUp);
    return () => window.removeEventListener('pointerup', onPointerUp);
  }, []);

  const matchStats = useMemo(() => {
    if (mode !== 'pattern') return { matched: 0, total: 64, isComplete: false };
    let matched = 0;
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const key = pattern.rows[r][c];
        const expectedHex = pattern.palette[key].hex;
        if (grid[r][c] === expectedHex) {
          matched++;
        }
      }
    }
    return { matched, total: 64, isComplete: matched === 64 };
  }, [grid, mode, pattern]);

  useEffect(() => {
    if (
      mode === 'pattern' &&
      matchStats.isComplete &&
      completedPatternId !== pattern.id
    ) {
      setCompletedPatternId(pattern.id);
      soundEngine.playSoftChime();
      onEarnStar('pixel');
    }
  }, [mode, matchStats.isComplete, completedPatternId, pattern.id, onEarnStar]);

  const paintTile = (r: number, c: number) => {
    setGrid((prev) => {
      if (prev[r][c] === activeHex) return prev;
      const next = prev.map((row) => [...row]);
      next[r][c] = activeHex;
      return next;
    });
    soundEngine.playMarimbaNote(523.25 + (r + c) * 14, 0.12);
  };

  const handleHintTile = () => {
    if (mode !== 'pattern') return;
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const expectedHex = pattern.palette[pattern.rows[r][c]].hex;
        if (grid[r][c] !== expectedHex) {
          setGrid((prev) => {
            const next = prev.map((row) => [...row]);
            next[r][c] = expectedHex;
            return next;
          });
          soundEngine.playMarimbaNote(659.25, 0.2);
          return;
        }
      }
    }
  };

  const handleClear = () => {
    setGrid(createEmptyGrid(baseBgHex));
    setCompletedPatternId(null);
  };

  const handleSaveMosaic = () => {
    const canvas = document.createElement('canvas');
    canvas.width = 960;
    canvas.height = 540;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = '#F8FAFC';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const tileSize = 52;
    const boardSize = tileSize * 8;
    const startX = (canvas.width - boardSize) / 2;
    const startY = (canvas.height - boardSize) / 2;

    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(startX - 12, startY - 12, boardSize + 24, boardSize + 24);

    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        ctx.fillStyle = grid[r][c];
        ctx.fillRect(startX + c * tileSize, startY + r * tileSize, tileSize - 2, tileSize - 2);
      }
    }

    const title = mode === 'pattern' ? `${pattern.title} Mosaic` : 'Free Pixel Mosaic';
    onSaveDrawing(canvas.toDataURL('image/png'), title, 'Pixel Mosaic Studio');
    soundEngine.playSoftChime();
    setSaveToast('Saved mosaic to your Scrapbook');
    window.setTimeout(() => setSaveToast(null), 2600);
  };

  return (
    <div className="space-y-6">
      {/* Header & Mode Switch */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="font-display text-xl sm:text-2xl font-bold text-slate-900">
            Pixel Mosaic Studio
          </h3>
          <p className="text-sm text-slate-600 mt-0.5">
            {mode === 'pattern'
              ? `Match the ${pattern.title} pattern tile by tile, or switch to Free Mosaic.`
              : 'Create your own 8×8 pixel artwork and save it to your Scrapbook.'}
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg self-start sm:self-auto">
          <button
            type="button"
            onClick={() => switchMode('pattern')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
              mode === 'pattern'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Pattern Match
          </button>
          <button
            type="button"
            onClick={() => switchMode('free')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
              mode === 'free'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Free Mosaic
          </button>
        </div>
      </div>

      {/* Main Grid + Control Deck */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* 8x8 Interactive Pixel Canvas */}
        <div className="lg:col-span-7 flex flex-col items-center bg-slate-50 border border-slate-200 rounded-xl p-4 sm:p-6">
          <div
            className="grid grid-cols-8 gap-1.5 w-full max-w-[400px] select-none touch-none"
            role="grid"
            aria-label="8 by 8 pixel mosaic board"
          >
            {grid.map((row, r) =>
              row.map((cellHex, c) => (
                <button
                  key={`${r}-${c}`}
                  type="button"
                  aria-label={`Row ${r + 1} Column ${c + 1}`}
                  onPointerDown={() => {
                    pointerDownRef.current = true;
                    paintTile(r, c);
                  }}
                  onPointerEnter={() => {
                    if (pointerDownRef.current) paintTile(r, c);
                  }}
                  className="aspect-square min-h-[38px] rounded-md border border-slate-300/80 transition-transform active:scale-95 cursor-pointer"
                  style={{ backgroundColor: cellHex }}
                />
              ))
            )}
          </div>
        </div>

        {/* Right Controls & Pattern Reference */}
        <div className="lg:col-span-5 space-y-5 bg-slate-50 border border-slate-200 rounded-xl p-5">
          {mode === 'pattern' && (
            <>
              <div className="space-y-2">
                <span className="text-xs font-semibold text-slate-700 block">
                  Choose Pattern
                </span>
                <div className="grid grid-cols-2 gap-2">
                  {PIXEL_PATTERNS.map((p, idx) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => selectPattern(idx)}
                      className={`px-3 py-2 text-xs font-semibold rounded-lg border text-left transition-colors whitespace-nowrap truncate cursor-pointer ${
                        idx === patternIdx
                          ? 'bg-blue-600 text-white border-blue-600'
                          : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {p.title}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between gap-4 bg-white border border-slate-200 rounded-xl p-4">
                <div>
                  <p className="text-xs font-semibold text-slate-700">Target Guide</p>
                  <p className="font-mono text-sm font-semibold text-slate-900 tabular-nums mt-1">
                    {matchStats.matched} / {matchStats.total} tiles
                  </p>
                  <p className="text-xs text-slate-500 mt-0.5">{pattern.subtitle}</p>
                </div>

                <div
                  className="grid grid-cols-8 gap-0.5 w-24 h-24 p-1.5 bg-slate-100 border border-slate-200 rounded-lg shrink-0"
                  aria-label={`${pattern.title} target preview`}
                >
                  {pattern.rows.map((rowStr, r) =>
                    rowStr.split('').map((key, c) => (
                      <div
                        key={`ref-${r}-${c}`}
                        className="rounded-[2px]"
                        style={{ backgroundColor: pattern.palette[key].hex }}
                      />
                    ))
                  )}
                </div>
              </div>
            </>
          )}

          {/* Color Palette */}
          <div className="space-y-2">
            <span className="text-xs font-semibold text-slate-700 block">
              Tile Colors
            </span>
            <div className="grid grid-cols-4 gap-2">
              {paletteList.map((swatch) => {
                const selected = activeHex === swatch.hex;
                return (
                  <button
                    key={swatch.hex}
                    type="button"
                    onClick={() => setActiveHex(swatch.hex)}
                    className={`flex items-center gap-2 px-2.5 py-2 rounded-lg border text-xs font-medium transition-all cursor-pointer ${
                      selected
                        ? 'bg-white border-blue-600 ring-2 ring-blue-600/30 text-slate-900'
                        : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <span
                      className="w-4 h-4 rounded border border-slate-300 shrink-0"
                      style={{ backgroundColor: swatch.hex }}
                    />
                    <span className="truncate">{swatch.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {mode === 'pattern' && matchStats.isComplete && (
            <div
              className="bg-emerald-50 border border-emerald-200 rounded-xl p-3.5 flex items-center justify-between gap-3"
              role="status"
            >
              <div className="flex items-center gap-2 text-emerald-900">
                <Star className="w-4 h-4 text-amber-500 fill-amber-400 shrink-0" />
                <span className="text-xs font-semibold">
                  Pattern complete! Earned 1 Gentle Star.
                </span>
              </div>
              <button
                type="button"
                onClick={() => selectPattern((patternIdx + 1) % PIXEL_PATTERNS.length)}
                className="text-xs font-semibold text-emerald-800 hover:underline whitespace-nowrap shrink-0 cursor-pointer"
              >
                Next Pattern
              </button>
            </div>
          )}

          <div className="flex flex-wrap items-center gap-2 pt-1">
            {mode === 'pattern' && (
              <button
                type="button"
                onClick={handleHintTile}
                disabled={matchStats.isComplete}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold bg-white border border-slate-200 text-slate-700 hover:bg-slate-100 disabled:opacity-40 rounded-lg whitespace-nowrap cursor-pointer"
              >
                <Lightbulb className="w-3.5 h-3.5" />
                Hint Tile
              </button>
            )}
            <button
              type="button"
              onClick={handleClear}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold bg-white border border-slate-200 text-slate-700 hover:bg-slate-100 rounded-lg whitespace-nowrap cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset Board
            </button>
            <button
              type="button"
              onClick={handleSaveMosaic}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg whitespace-nowrap cursor-pointer"
            >
              <BookmarkPlus className="w-3.5 h-3.5" />
              Save to Scrapbook
            </button>
          </div>
          {saveToast && (
            <p className="text-xs font-medium text-emerald-700" role="status">
              {saveToast}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
