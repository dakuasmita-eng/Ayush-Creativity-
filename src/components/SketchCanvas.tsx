import { useCallback, useEffect, useRef, useState } from 'react';
import {
  BookmarkPlus,
  Download,
  Eraser,
  Highlighter,
  Paintbrush,
  Rainbow,
  Stamp,
  Trash2,
  Undo2,
} from 'lucide-react';
import { DailySpark } from '../types/studio';
import { soundEngine } from '../utils/soundEngine';

type DrawTool = 'brush' | 'rainbow' | 'marker' | 'eraser' | 'stamp';
type PaperStyle = 'blank' | 'dots' | 'grid' | 'sky';
type StampKind = 'star' | 'leaf' | 'cloud' | 'flower' | 'sun' | 'rocket' | 'note' | 'heart';

interface SketchCanvasProps {
  activeSpark: DailySpark;
  onSaveDrawing: (dataUrl: string, title: string, promptUsed: string) => void;
}

const STUDIO_COLORS = [
  { name: 'Ink Slate', value: '#0F172A' },
  { name: 'Cobalt Blue', value: '#2563EB' },
  { name: 'Sky Cyan', value: '#0284C7' },
  { name: 'Meadow Green', value: '#059669' },
  { name: 'Sun Marigold', value: '#D97706' },
  { name: 'Coral Orange', value: '#EA580C' },
  { name: 'Berry Rose', value: '#DB2777' },
  { name: 'Plum Violet', value: '#7C3AED' },
  { name: 'Terracotta', value: '#B45309' },
  { name: 'Cloud Mist', value: '#94A3B8' },
];

const STAMPS: { id: StampKind; label: string }[] = [
  { id: 'star', label: 'Star' },
  { id: 'sun', label: 'Sun' },
  { id: 'cloud', label: 'Cloud' },
  { id: 'flower', label: 'Flower' },
  { id: 'leaf', label: 'Leaf' },
  { id: 'rocket', label: 'Rocket' },
  { id: 'note', label: 'Note' },
  { id: 'heart', label: 'Heart' },
];

const CANVAS_W = 960;
const CANVAS_H = 540;

export function SketchCanvas({ activeSpark, onSaveDrawing }: SketchCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const isDrawingRef = useRef(false);
  const lastPointRef = useRef<{ x: number; y: number } | null>(null);
  const rainbowHueRef = useRef(195);
  const historyRef = useRef<ImageData[]>([]);

  const [tool, setTool] = useState<DrawTool>('brush');
  const [color, setColor] = useState(STUDIO_COLORS[1].value);
  const [brushSize, setBrushSize] = useState(10);
  const [paper, setPaper] = useState<PaperStyle>('dots');
  const [activeStamp, setActiveStamp] = useState<StampKind>('star');
  const [undoCount, setUndoCount] = useState(0);
  const [artworkTitle, setArtworkTitle] = useState('');
  const [saveNotice, setSaveNotice] = useState<string | null>(null);

  const pushHistory = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const snapshot = ctx.getImageData(0, 0, CANVAS_W, CANVAS_H);
    historyRef.current = [...historyRef.current.slice(-24), snapshot];
    setUndoCount(historyRef.current.length);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);
    historyRef.current = [];
    setUndoCount(0);
  }, []);

  const getCanvasPoint = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * CANVAS_W,
      y: ((e.clientY - rect.top) / rect.height) * CANVAS_H,
    };
  };

  const drawStampAt = (
    ctx: CanvasRenderingContext2D,
    kind: StampKind,
    x: number,
    y: number,
    size: number,
    fillColor: string
  ) => {
    const r = Math.max(18, size * 2.2);
    ctx.save();
    ctx.globalCompositeOperation = 'source-over';
    ctx.translate(x, y);
    ctx.fillStyle = fillColor;
    ctx.strokeStyle = fillColor;
    ctx.lineWidth = Math.max(2, r * 0.12);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    if (kind === 'star') {
      ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const radius = i % 2 === 0 ? r : r * 0.45;
        const angle = (Math.PI / 5) * i - Math.PI / 2;
        const px = Math.cos(angle) * radius;
        const py = Math.sin(angle) * radius;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
    } else if (kind === 'sun') {
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.52, 0, Math.PI * 2);
      ctx.fill();
      for (let i = 0; i < 8; i++) {
        const angle = (Math.PI / 4) * i;
        ctx.beginPath();
        ctx.moveTo(Math.cos(angle) * r * 0.7, Math.sin(angle) * r * 0.7);
        ctx.lineTo(Math.cos(angle) * r, Math.sin(angle) * r);
        ctx.stroke();
      }
    } else if (kind === 'cloud') {
      ctx.beginPath();
      ctx.arc(-r * 0.35, r * 0.1, r * 0.36, 0, Math.PI * 2);
      ctx.arc(0, -r * 0.12, r * 0.46, 0, Math.PI * 2);
      ctx.arc(r * 0.38, r * 0.12, r * 0.34, 0, Math.PI * 2);
      ctx.fillRect(-r * 0.45, r * 0.08, r * 0.9, r * 0.38);
      ctx.fill();
    } else if (kind === 'flower') {
      for (let i = 0; i < 6; i++) {
        const angle = (Math.PI / 3) * i;
        ctx.beginPath();
        ctx.arc(
          Math.cos(angle) * r * 0.48,
          Math.sin(angle) * r * 0.48,
          r * 0.34,
          0,
          Math.PI * 2
        );
        ctx.fill();
      }
      ctx.fillStyle = '#FACC15';
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.3, 0, Math.PI * 2);
      ctx.fill();
    } else if (kind === 'leaf') {
      ctx.beginPath();
      ctx.moveTo(0, -r);
      ctx.quadraticCurveTo(r * 0.85, -r * 0.15, 0, r);
      ctx.quadraticCurveTo(-r * 0.85, -r * 0.15, 0, -r);
      ctx.fill();
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = Math.max(1.5, r * 0.08);
      ctx.beginPath();
      ctx.moveTo(0, -r * 0.65);
      ctx.lineTo(0, r * 0.75);
      ctx.stroke();
    } else if (kind === 'rocket') {
      ctx.beginPath();
      ctx.moveTo(0, -r);
      ctx.quadraticCurveTo(r * 0.55, -r * 0.2, r * 0.38, r * 0.55);
      ctx.lineTo(-r * 0.38, r * 0.55);
      ctx.quadraticCurveTo(-r * 0.55, -r * 0.2, 0, -r);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(-r * 0.36, r * 0.22);
      ctx.lineTo(-r * 0.68, r * 0.68);
      ctx.lineTo(-r * 0.25, r * 0.55);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(r * 0.36, r * 0.22);
      ctx.lineTo(r * 0.68, r * 0.68);
      ctx.lineTo(r * 0.25, r * 0.55);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(0, -r * 0.12, r * 0.2, 0, Math.PI * 2);
      ctx.fill();
    } else if (kind === 'note') {
      ctx.beginPath();
      ctx.ellipse(-r * 0.2, r * 0.45, r * 0.28, r * 0.2, -0.35, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(r * 0.02, r * 0.4);
      ctx.lineTo(r * 0.02, -r * 0.72);
      ctx.lineTo(r * 0.55, -r * 0.48);
      ctx.stroke();
    } else if (kind === 'heart') {
      ctx.beginPath();
      ctx.moveTo(0, r * 0.75);
      ctx.bezierCurveTo(-r * 1.1, r * 0.05, -r * 0.85, -r * 0.85, 0, -r * 0.3);
      ctx.bezierCurveTo(r * 0.85, -r * 0.85, r * 1.1, r * 0.05, 0, r * 0.75);
      ctx.fill();
    }

    ctx.restore();
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.setPointerCapture(e.pointerId);
    const point = getCanvasPoint(e);
    pushHistory();

    if (tool === 'stamp') {
      drawStampAt(ctx, activeStamp, point.x, point.y, brushSize, color);
      soundEngine.playMarimbaNote(659.25, 0.2);
      return;
    }

    isDrawingRef.current = true;
    lastPointRef.current = point;

    ctx.save();
    if (tool === 'eraser') {
      ctx.globalCompositeOperation = 'destination-out';
      ctx.fillStyle = 'rgba(0,0,0,1)';
    } else {
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = tool === 'marker' ? 0.55 : 1;
      ctx.fillStyle =
        tool === 'rainbow' ? `hsl(${rainbowHueRef.current}, 82%, 52%)` : color;
    }
    ctx.beginPath();
    ctx.arc(point.x, point.y, brushSize / 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current || tool === 'stamp') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const point = getCanvasPoint(e);
    const last = lastPointRef.current ?? point;

    ctx.save();
    ctx.lineCap = tool === 'marker' ? 'square' : 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = tool === 'marker' ? brushSize * 1.45 : brushSize;

    if (tool === 'eraser') {
      ctx.globalCompositeOperation = 'destination-out';
      ctx.strokeStyle = 'rgba(0,0,0,1)';
    } else {
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = tool === 'marker' ? 0.45 : 1;
      if (tool === 'rainbow') {
        rainbowHueRef.current = (rainbowHueRef.current + 4) % 360;
        ctx.strokeStyle = `hsl(${rainbowHueRef.current}, 82%, 52%)`;
      } else {
        ctx.strokeStyle = color;
      }
    }

    ctx.beginPath();
    ctx.moveTo(last.x, last.y);
    ctx.lineTo(point.x, point.y);
    ctx.stroke();
    ctx.restore();

    lastPointRef.current = point;
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (canvas && canvas.hasPointerCapture(e.pointerId)) {
      canvas.releasePointerCapture(e.pointerId);
    }
    isDrawingRef.current = false;
    lastPointRef.current = null;
  };

  const handleUndo = () => {
    const canvas = canvasRef.current;
    if (!canvas || historyRef.current.length === 0) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const previous = historyRef.current[historyRef.current.length - 1];
    historyRef.current = historyRef.current.slice(0, -1);
    ctx.putImageData(previous, 0, 0);
    setUndoCount(historyRef.current.length);
  };

  const handleClear = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    pushHistory();
    ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);
  };

  const buildCompositedDataUrl = (): string | null => {
    const drawingCanvas = canvasRef.current;
    if (!drawingCanvas) return null;

    const exportCanvas = document.createElement('canvas');
    exportCanvas.width = CANVAS_W;
    exportCanvas.height = CANVAS_H;
    const ctx = exportCanvas.getContext('2d');
    if (!ctx) return null;

    // Paper base
    ctx.fillStyle = paper === 'sky' ? '#EFF6FF' : '#FFFFFF';
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

    if (paper === 'dots') {
      ctx.fillStyle = '#CBD5E1';
      for (let x = 24; x < CANVAS_W; x += 28) {
        for (let y = 24; y < CANVAS_H; y += 28) {
          ctx.beginPath();
          ctx.arc(x, y, 1.5, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    } else if (paper === 'grid') {
      ctx.strokeStyle = '#E2E8F0';
      ctx.lineWidth = 1;
      for (let x = 32; x < CANVAS_W; x += 32) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, CANVAS_H);
        ctx.stroke();
      }
      for (let y = 32; y < CANVAS_H; y += 32) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(CANVAS_W, y);
        ctx.stroke();
      }
    }

    ctx.drawImage(drawingCanvas, 0, 0);
    return exportCanvas.toDataURL('image/png');
  };

  const handleDownload = () => {
    const dataUrl = buildCompositedDataUrl();
    if (!dataUrl) return;
    const link = document.createElement('a');
    link.download = `paperbloom-sketch-${Date.now()}.png`;
    link.href = dataUrl;
    link.click();
    soundEngine.playSoftChime();
  };

  const handleSave = () => {
    const dataUrl = buildCompositedDataUrl();
    if (!dataUrl) return;
    const finalTitle = artworkTitle.trim() || `${activeSpark.title} Sketch`;
    onSaveDrawing(dataUrl, finalTitle, activeSpark.title);
    soundEngine.playSoftChime();
    setArtworkTitle('');
    setSaveNotice('Saved to your Scrapbook below');
    window.setTimeout(() => setSaveNotice(null), 3000);
  };

  const paperSurfaceStyle =
    paper === 'dots'
      ? {
          backgroundColor: '#FFFFFF',
          backgroundImage: 'radial-gradient(#CBD5E1 1.3px, transparent 1.3px)',
          backgroundSize: '24px 24px',
        }
      : paper === 'grid'
        ? {
            backgroundColor: '#FFFFFF',
            backgroundImage:
              'linear-gradient(to right, #E2E8F0 1px, transparent 1px), linear-gradient(to bottom, #E2E8F0 1px, transparent 1px)',
            backgroundSize: '28px 28px',
          }
        : paper === 'sky'
          ? { backgroundColor: '#EFF6FF' }
          : { backgroundColor: '#FFFFFF' };

  return (
    <section id="sketch-studio" className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
      <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-6">
        {/* Header Row */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
              <span>Sketch &amp; Stamp Studio</span>
              <span aria-hidden="true">·</span>
              <span>Idea: {activeSpark.title}</span>
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
              Freehand Drawing &amp; Sticker Canvas
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleUndo}
              disabled={undoCount === 0}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Undo2 className="w-3.5 h-3.5" />
              Undo
            </button>
            <button
              type="button"
              onClick={handleClear}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Clear Paper
            </button>
            <button
              type="button"
              onClick={handleDownload}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              Download PNG
            </button>
          </div>
        </div>

        {/* Workspace Toolbar + Canvas Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Tool Palette Column */}
          <div className="lg:col-span-4 space-y-5 bg-slate-50 border border-slate-200 rounded-xl p-5">
            {/* Drawing Modes */}
            <div className="space-y-2">
              <span className="text-xs font-semibold text-slate-700 block">
                Studio Tools
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-2 gap-2">
                {[
                  { id: 'brush' as DrawTool, label: 'Paint Brush', Icon: Paintbrush },
                  { id: 'rainbow' as DrawTool, label: 'Rainbow Pen', Icon: Rainbow },
                  { id: 'marker' as DrawTool, label: 'Chisel Marker', Icon: Highlighter },
                  { id: 'stamp' as DrawTool, label: 'Sticker Stamp', Icon: Stamp },
                  { id: 'eraser' as DrawTool, label: 'Paper Eraser', Icon: Eraser },
                ].map(({ id, label, Icon }) => {
                  const active = tool === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setTool(id)}
                      className={`inline-flex items-center gap-2 px-3 py-2 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap cursor-pointer ${
                        active
                          ? 'bg-blue-600 text-white border-blue-600'
                          : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5 shrink-0" />
                      <span className="truncate">{label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Stamp Picker when Stamp Tool Active */}
            {tool === 'stamp' && (
              <div className="space-y-2 pt-2 border-t border-slate-200">
                <span className="text-xs font-semibold text-slate-700 block">
                  Choose Stamp Shape (click canvas to stamp)
                </span>
                <div className="grid grid-cols-4 gap-1.5">
                  {STAMPS.map((st) => (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => setActiveStamp(st.id)}
                      className={`px-2 py-2 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap cursor-pointer ${
                        activeStamp === st.id
                          ? 'bg-slate-900 text-white border-slate-900'
                          : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {st.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Color Swatches */}
            <div className="space-y-2 pt-2 border-t border-slate-200">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-700">Crayon &amp; Ink Colors</span>
                <span className="text-slate-500">
                  {STUDIO_COLORS.find((c) => c.value === color)?.name ?? 'Custom'}
                </span>
              </div>
              <div className="grid grid-cols-5 gap-2">
                {STUDIO_COLORS.map((swatch) => {
                  const selected = color === swatch.value && tool !== 'eraser';
                  return (
                    <button
                      key={swatch.value}
                      type="button"
                      aria-label={swatch.name}
                      title={swatch.name}
                      onClick={() => {
                        setColor(swatch.value);
                        if (tool === 'eraser' || tool === 'rainbow') {
                          setTool('brush');
                        }
                      }}
                      className={`h-9 rounded-lg border transition-transform cursor-pointer ${
                        selected
                          ? 'ring-2 ring-offset-2 ring-blue-600 scale-95 border-slate-900'
                          : 'border-slate-300 hover:scale-105'
                      }`}
                      style={{ backgroundColor: swatch.value }}
                    />
                  );
                })}
              </div>
            </div>

            {/* Brush Size Slider */}
            <div className="space-y-2 pt-2 border-t border-slate-200">
              <div className="flex items-center justify-between text-xs">
                <label htmlFor="brush-size-slider" className="font-semibold text-slate-700">
                  {tool === 'stamp' ? 'Stamp Size' : 'Stroke Width'}
                </label>
                <span className="font-mono font-medium text-slate-800 tabular-nums">
                  {brushSize} px
                </span>
              </div>
              <input
                id="brush-size-slider"
                type="range"
                min={4}
                max={36}
                value={brushSize}
                onChange={(e) => setBrushSize(Number(e.target.value))}
                className="w-full accent-blue-600 cursor-pointer"
              />
            </div>

            {/* Paper Texture Switcher */}
            <div className="space-y-2 pt-2 border-t border-slate-200">
              <span className="text-xs font-semibold text-slate-700 block">
                Paper Surface
              </span>
              <div className="grid grid-cols-4 gap-1 p-1 bg-slate-200/70 rounded-lg">
                {(
                  [
                    { id: 'blank', label: 'Blank' },
                    { id: 'dots', label: 'Dots' },
                    { id: 'grid', label: 'Grid' },
                    { id: 'sky', label: 'Sky' },
                  ] as { id: PaperStyle; label: string }[]
                ).map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setPaper(p.id)}
                    className={`py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                      paper === p.id
                        ? 'bg-white text-slate-900 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Interactive Drawing Sheet */}
          <div className="lg:col-span-8 space-y-4">
            <div
              className="w-full aspect-[16/9] rounded-xl border border-slate-300 overflow-hidden touch-none select-none shadow-sm"
              style={paperSurfaceStyle}
            >
              <canvas
                ref={canvasRef}
                width={CANVAS_W}
                height={CANVAS_H}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerCancel={handlePointerUp}
                className="w-full h-full block cursor-crosshair"
              />
            </div>

            {/* Save Artwork Bar */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-1">
              <input
                type="text"
                value={artworkTitle}
                onChange={(e) => setArtworkTitle(e.target.value)}
                placeholder={`Name your creation (optional, e.g. ${activeSpark.title})`}
                className="flex-1 px-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-blue-600"
              />
              <button
                type="button"
                onClick={handleSave}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <BookmarkPlus className="w-4 h-4" />
                Save to Scrapbook
              </button>
            </div>
            {saveNotice && (
              <p className="text-xs font-medium text-emerald-700" role="status">
                {saveNotice}
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
