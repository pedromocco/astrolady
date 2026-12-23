import { useCallback, useEffect, useRef, useState } from 'react';
import { Heart, MessageCircle } from 'lucide-react';
import {
  buildWhatsAppUrl,
  computeDodgePosition,
  Point2D,
  PROPOSAL_ACCEPTED_TEXT,
  PROPOSAL_TEXT,
} from '../utils/experience';
import { RomanticBackdrop } from './RomanticBackdrop';

interface HeartParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  rot: number;
  vRot: number;
  alpha: number;
  color: string;
}

export function ProposalScreen() {
  const [accepted, setAccepted] = useState(false);
  const [noOffset, setNoOffset] = useState<Point2D>({ x: 0, y: 0 });
  const stageRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const waLinkRef = useRef<HTMLAnchorElement | null>(null);
  const particlesRef = useRef<HeartParticle[]>([]);
  const rafRef = useRef<number>(0);

  const whatsAppUrl = buildWhatsAppUrl();

  const dodgeNoButton = useCallback(() => {
    const stage = stageRef.current;
    const maxX = stage ? Math.min(120, Math.floor(stage.clientWidth * 0.34)) : 100;
    const maxY = stage ? Math.min(120, Math.floor(stage.clientHeight * 0.28)) : 95;
    setNoOffset((prev) => computeDodgePosition(prev, maxX, maxY));
  }, []);

  const spawnHeartBurst = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    const colors = ['#f6ce68', '#ffdf85', '#c084fc', '#e9d5ff', '#f472b6', '#fcf8f0'];

    const burst: HeartParticle[] = Array.from({ length: 48 }, (_, i) => {
      const angle = (Math.PI * 2 * i) / 48 + (Math.random() - 0.5) * 0.4;
      const speed = 3.8 + Math.random() * 6.8;
      const radius = 56 + Math.random() * 52;
      return {
        x: width * 0.5 + Math.cos(angle) * radius,
        y: height * 0.52 + Math.sin(angle) * radius,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 3.0,
        size: 10 + Math.random() * 14,
        rot: (Math.random() - 0.5) * 0.8,
        vRot: (Math.random() - 0.5) * 0.06,
        alpha: 0.62,
        color: colors[i % colors.length],
      };
    });

    particlesRef.current = [...particlesRef.current, ...burst];
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(canvas.clientWidth * dpr);
      canvas.height = Math.floor(canvas.clientHeight * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    const drawHeart = (x: number, y: number, size: number, rot: number, color: string, alpha: number) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rot);
      ctx.globalAlpha = Math.max(0, alpha);
      ctx.fillStyle = color;
      ctx.beginPath();
      const topCurveHeight = size * 0.3;
      ctx.moveTo(0, topCurveHeight);
      ctx.bezierCurveTo(0, 0, -size / 2, 0, -size / 2, topCurveHeight);
      ctx.bezierCurveTo(-size / 2, (size + topCurveHeight) / 2, 0, (size + topCurveHeight) / 1.3, 0, size);
      ctx.bezierCurveTo(0, (size + topCurveHeight) / 1.3, size / 2, (size + topCurveHeight) / 2, size / 2, topCurveHeight);
      ctx.bezierCurveTo(size / 2, 0, 0, 0, 0, topCurveHeight);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    };

    const tick = () => {
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      ctx.clearRect(0, 0, width, height);

      const active: HeartParticle[] = [];
      for (const p of particlesRef.current) {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.085;
        p.vx *= 0.992;
        p.rot += p.vRot;
        p.alpha -= 0.0085;

        if (p.alpha > 0.02 && p.y < height + 50) {
          drawHeart(p.x, p.y, p.size, p.rot, p.color, p.alpha);
          active.push(p);
        }
      }
      particlesRef.current = active;
      rafRef.current = window.requestAnimationFrame(tick);
    };

    rafRef.current = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(rafRef.current);
      window.removeEventListener('resize', resize);
    };
  }, []);

  const handleYes = () => {
    setAccepted(true);
    spawnHeartBurst();
    window.setTimeout(spawnHeartBurst, 420);
    window.setTimeout(spawnHeartBurst, 900);

    // Open WhatsApp link smoothly without window.open popup blocking pitfalls
    window.setTimeout(() => {
      waLinkRef.current?.click();
    }, 1500);
  };

  return (
    <section
      ref={stageRef}
      className="relative flex h-full w-full flex-col items-center justify-center overflow-hidden px-6 py-20"
      aria-label="Pregunta final"
    >
      <RomanticBackdrop variant="candle" />

      {/* Hearts burst canvas behind text and buttons so nothing is obscured */}
      <canvas
        ref={canvasRef}
        data-testid="hearts-canvas"
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[5] h-full w-full"
      />

      {/* Romantic centerpiece */}
      <div className="relative z-10 flex w-full max-w-md flex-col items-center text-center">
        <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-full border border-[#f6ce68]/45 bg-[#36175c]/55 shadow-[0_0_38px_rgba(246,206,104,0.32)] backdrop-blur-md">
          <Heart className="h-7 w-7 fill-[#f6ce68] text-[#f6ce68]" aria-hidden="true" />
        </div>

        <h1 className="font-romantic text-[32px] leading-[1.32] font-medium text-[#fcf8f0] text-balance drop-shadow-[0_4px_24px_rgba(14,5,26,0.55)] sm:text-[38px]">
          {PROPOSAL_TEXT}
        </h1>

        {!accepted ? (
          <div className="relative mt-12 flex min-h-[120px] w-full items-center justify-center gap-6">
            <button
              type="button"
              onClick={handleYes}
              className="z-10 min-h-[54px] min-w-[126px] rounded-full bg-gradient-to-r from-[#f6ce68] via-[#f8da85] to-[#e4ab2d] px-9 py-3.5 text-[16px] font-semibold tracking-wide text-[#220e38] shadow-[0_14px_38px_rgba(246,206,104,0.42)] transition-transform duration-200 hover:scale-105 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#fcf8f0]"
            >
              Si
            </button>

            <button
              type="button"
              onClick={dodgeNoButton}
              onMouseEnter={dodgeNoButton}
              onTouchStart={(e) => {
                e.preventDefault();
                dodgeNoButton();
              }}
              style={{
                transform: `translate3d(${noOffset.x}px, ${noOffset.y}px, 0)`,
              }}
              className="min-h-[54px] min-w-[116px] rounded-full border border-[#fcf8f0]/35 bg-[#2a1247]/70 px-8 py-3.5 text-[16px] font-medium text-[#fcf8f0] backdrop-blur-md transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#f6ce68]"
            >
              No
            </button>
          </div>
        ) : (
          <div className="animate-poem-reveal mt-10 flex flex-col items-center gap-6">
            <p className="font-romantic text-[28px] leading-[1.3] font-medium text-[#f6ce68] [text-shadow:0_2px_18px_rgba(14,5,26,0.92),0_0_16px_rgba(246,206,104,0.35)] sm:text-[32px]">
              {PROPOSAL_ACCEPTED_TEXT}
            </p>
            <a
              ref={waLinkRef}
              href={whatsAppUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[54px] min-w-[204px] items-center justify-center gap-2.5 rounded-full border border-[#fff2c2]/55 bg-gradient-to-r from-[#f6ce68] via-[#f8da85] to-[#e4ab2d] px-8 py-3.5 text-[16px] leading-none font-semibold tracking-wide whitespace-nowrap text-[#220e38] shadow-[0_12px_32px_rgba(246,206,104,0.38),inset_0_1px_0_rgba(255,255,255,0.55)] transition-transform duration-200 hover:scale-[1.03] active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#fcf8f0]"
            >
              <MessageCircle className="h-5 w-5 shrink-0" strokeWidth={2.2} aria-hidden="true" />
              <span>Presiona aquí</span>
            </a>
          </div>
        )}
      </div>

      {/* Hidden anchor fallback so programmatic trigger always points accurately */}
      {!accepted && (
        <a
          ref={waLinkRef}
          href={whatsAppUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="hidden"
          aria-hidden="true"
          tabIndex={-1}
        >
          Presiona aquí
        </a>
      )}
    </section>
  );
}
