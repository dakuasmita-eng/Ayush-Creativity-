import { useEffect, useRef, useState } from 'react';
import { RotateCcw, Star } from 'lucide-react';
import { soundEngine } from '../../utils/soundEngine';

interface BubblePopGameProps {
  onEarnStar: (gameId: 'bubbles') => void;
}

type BubbleMode = 'zen' | 'harmony';

interface BubbleColorOption {
  id: string;
  label: string;
  fill: string;
  stroke: string;
  freq: number;
}

const BUBBLE_COLORS: BubbleColorOption[] = [
  {
    id: 'sky',
    label: 'Sky Blue',
    fill: 'rgba(56, 189, 248, 0.34)',
    stroke: '#0284C7',
    freq: 523.25,
  },
  {
    id: 'meadow',
    label: 'Meadow Green',
    fill: 'rgba(52, 211, 153, 0.34)',
    stroke: '#059669',
    freq: 587.33,
  },
  {
    id: 'sun',
    label: 'Marigold',
    fill: 'rgba(250, 204, 21, 0.34)',
    stroke: '#D97706',
    freq: 659.25,
  },
  {
    id: 'coral',
    label: 'Soft Coral',
    fill: 'rgba(251, 146, 60, 0.34)',
    stroke: '#EA580C',
    freq: 783.99,
  },
];

interface BubbleEntity {
  id: number;
  x: number;
  y: number;
  radius: number;
  vy: number;
  swayPhase: number;
  swaySpeed: number;
  color: BubbleColorOption;
}

interface RippleEntity {
  x: number;
  y: number;
  radius: number;
  alpha: number;
  stroke: string;
}

const CANVAS_W = 900;
const CANVAS_H = 420;

export function BubblePopGame({ onEarnStar }: BubblePopGameProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const bubblesRef = useRef<BubbleEntity[]>([]);
  const ripplesRef = useRef<RippleEntity[]>([]);
  const nextIdRef = useRef(1);

  const [mode, setMode] = useState<BubbleMode>('zen');
  const [targetColorIdx, setTargetColorIdx] = useState(0);
  const [popCount, setPopCount] = useState(0);
  const [starNotice, setStarNotice] = useState(false);

  const modeRef = useRef(mode);
  const targetIdxRef = useRef(targetColorIdx);
  modeRef.current = mode;
  targetIdxRef.current = targetColorIdx;

  const spawnBubble = (startAtBottom: boolean): BubbleEntity => {
    const color = BUBBLE_COLORS[Math.floor(Math.random() * BUBBLE_COLORS.length)];
    const radius = 26 + Math.random() * 22;
    return {
      id: nextIdRef.current++,
      x: radius + 16 + Math.random() * (CANVAS_W - radius * 2 - 32),
      y: startAtBottom
        ? CANVAS_H + radius + Math.random() * 60
        : radius + Math.random() * (CANVAS_H - radius * 2),
      radius,
      vy: 0.45 + Math.random() * 0.55,
      swayPhase: Math.random() * Math.PI * 2,
      swaySpeed: 0.015 + Math.random() * 0.015,
      color,
    };
  };

  useEffect(() => {
    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const speedScale = reducedMotion ? 0.35 : 1;

    bubblesRef.current = Array.from({ length: 14 }, () => spawnBubble(false));
    ripplesRef.current = [];

    let animId = 0;

    const renderFrame = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      // Soft sunlit skywash backdrop
      const grad = ctx.createLinearGradient(0, 0, 0, CANVAS_H);
      grad.addColorStop(0, '#F0F9FF');
      grad.addColorStop(1, '#F8FAFC');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

      // Update & draw bubbles
      const updatedBubbles: BubbleEntity[] = [];
      for (const b of bubblesRef.current) {
        b.y -= b.vy * speedScale;
        b.swayPhase += b.swaySpeed * speedScale;
        b.x += Math.sin(b.swayPhase) * 0.45 * speedScale;

        // Soft wall bounce
        if (b.x < b.radius + 8) b.x = b.radius + 8;
        if (b.x > CANVAS_W - b.radius - 8) b.x = CANVAS_W - b.radius - 8;

        if (b.y + b.radius < -10) {
          updatedBubbles.push(spawnBubble(true));
        } else {
          updatedBubbles.push(b);
        }

        // Draw translucent watercolor bubble
        ctx.save();
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.radius, 0, Math.PI * 2);
        ctx.fillStyle = b.color.fill;
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = b.color.stroke;
        ctx.stroke();

        // Crisp subtle highlight arc
        ctx.beginPath();
        ctx.arc(
          b.x - b.radius * 0.3,
          b.y - b.radius * 0.3,
          b.radius * 0.28,
          Math.PI * 1.1,
          Math.PI * 1.65
        );
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
        ctx.lineWidth = 2.5;
        ctx.lineCap = 'round';
        ctx.stroke();
        ctx.restore();
      }
      bubblesRef.current = updatedBubbles;

      // Update & draw expanding ripples
      const nextRipples: RippleEntity[] = [];
      for (const r of ripplesRef.current) {
        r.radius += 2.2;
        r.alpha -= 0.035;
        if (r.alpha > 0.02) {
          ctx.save();
          ctx.globalAlpha = r.alpha;
          ctx.beginPath();
          ctx.arc(r.x, r.y, r.radius, 0, Math.PI * 2);
          ctx.strokeStyle = r.stroke;
          ctx.lineWidth = 2;
          ctx.stroke();
          ctx.restore();
          nextRipples.push(r);
        }
      }
      ripplesRef.current = nextRipples;

      animId = window.requestAnimationFrame(renderFrame);
    };

    animId = window.requestAnimationFrame(renderFrame);
    return () => window.cancelAnimationFrame(animId);
  }, []);

  const handleCanvasPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const px = ((e.clientX - rect.left) / rect.width) * CANVAS_W;
    const py = ((e.clientY - rect.top) / rect.height) * CANVAS_H;

    // Check top-most bubble under pointer
    const list = bubblesRef.current;
    for (let i = list.length - 1; i >= 0; i--) {
      const b = list[i];
      const dist = Math.hypot(px - b.x, py - b.y);
      if (dist <= b.radius + 8) {
        soundEngine.playBubblePop(b.color.freq);
        ripplesRef.current.push({
          x: b.x,
          y: b.y,
          radius: b.radius * 0.6,
          alpha: 0.9,
          stroke: b.color.stroke,
        });

        // Replace popped bubble from bottom
        list.splice(i, 1);
        list.push(spawnBubble(true));

        const countsForHarmony =
          modeRef.current === 'zen' ||
          b.color.id === BUBBLE_COLORS[targetIdxRef.current].id;

        if (countsForHarmony) {
          setPopCount((prev) => {
            const next = prev + 1;
            if (next % 15 === 0) {
              soundEngine.playSoftChime();
              onEarnStar('bubbles');
              setStarNotice(true);
              window.setTimeout(() => setStarNotice(false), 3200);
            }
            return next;
          });

          if (modeRef.current === 'harmony') {
            setTargetColorIdx((prev) => (prev + 1) % BUBBLE_COLORS.length);
          }
        }
        return;
      }
    }

    // Soft ripple even on open water tap
    ripplesRef.current.push({
      x: px,
      y: py,
      radius: 8,
      alpha: 0.55,
      stroke: '#94A3B8',
    });
  };

  const handleReset = () => {
    setPopCount(0);
    setStarNotice(false);
    bubblesRef.current = Array.from({ length: 14 }, () => spawnBubble(false));
    ripplesRef.current = [];
  };

  const targetColor = BUBBLE_COLORS[targetColorIdx];
  const popsTowardNextStar = popCount % 15;

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="font-display text-xl sm:text-2xl font-bold text-slate-900">
            Calm Bubble &amp; Ripple Pop
          </h3>
          <p className="text-sm text-slate-600 mt-0.5">
            {mode === 'zen'
              ? 'Pop drifting bubbles at your own pace for gentle ripples and pentatonic chimes.'
              : `Pop ${targetColor.label} bubbles for harmony chimes — every 15 pops earns 1 Gentle Star.`}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
            <button
              type="button"
              onClick={() => setMode('zen')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                mode === 'zen'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Free Pop Zen
            </button>
            <button
              type="button"
              onClick={() => setMode('harmony')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                mode === 'harmony'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Color Harmony
            </button>
          </div>

          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 rounded-lg whitespace-nowrap cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset
          </button>
        </div>
      </div>

      {/* Live Counter & Target Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm border-y border-slate-100 py-3">
        <div className="flex items-center gap-3 text-slate-600 tabular-nums">
          <span>
            Calm Pops: <strong className="text-slate-900">{popCount}</strong>
          </span>
          <span aria-hidden="true">·</span>
          <span>
            Next Star: <strong className="text-slate-900">{popsTowardNextStar} / 15</strong>
          </span>
        </div>

        {mode === 'harmony' ? (
          <div className="flex items-center gap-2 font-semibold text-slate-800">
            <span>Target Color:</span>
            <span
              className="w-4 h-4 rounded-full border-2 inline-block"
              style={{
                backgroundColor: targetColor.fill,
                borderColor: targetColor.stroke,
              }}
            />
            <span>{targetColor.label}</span>
          </div>
        ) : (
          <span className="text-slate-500">Every 15 pops awards 1 Gentle Star</span>
        )}
      </div>

      {starNotice && (
        <div
          className="bg-emerald-50 border border-emerald-200 rounded-xl px-4 py-3 flex items-center gap-2 text-xs sm:text-sm font-semibold text-emerald-900"
          role="status"
        >
          <Star className="w-4 h-4 text-amber-500 fill-amber-400 shrink-0" />
          <span>15 peaceful pops reached — earned 1 Gentle Star!</span>
        </div>
      )}

      <div className="w-full aspect-[900/420] rounded-2xl border border-slate-200 overflow-hidden touch-none select-none shadow-xs">
        <canvas
          ref={canvasRef}
          width={CANVAS_W}
          height={CANVAS_H}
          onPointerDown={handleCanvasPointerDown}
          className="w-full h-full block cursor-pointer"
        />
      </div>
    </div>
  );
}
