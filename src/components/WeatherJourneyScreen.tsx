import { useEffect, useRef, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { MEDIA_ASSETS, WEATHER_STAGES } from '../utils/experience';

interface WeatherJourneyScreenProps {
  isActive: boolean;
  stageIndex: number;
  onStageChange: (index: number) => void;
  onFinalReadyChange?: (ready: boolean) => void;
}

interface RainDrop {
  x: number;
  y: number;
  len: number;
  speed: number;
  alpha: number;
}

const SLOW_REVEAL_DELAY_MS = 2650;

export function WeatherJourneyScreen({
  isActive,
  stageIndex,
  onStageChange,
  onFinalReadyChange,
}: WeatherJourneyScreenProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [messageReady, setMessageReady] = useState(false);

  const stage = WEATHER_STAGES[stageIndex];
  const isRaining = stage.mood === 'rain';
  const isFinalStage = stageIndex >= WEATHER_STAGES.length - 1;

  // Reveal the advance arrow only after the slow message fade completes
  useEffect(() => {
    setMessageReady(false);
    if (!isActive) {
      onFinalReadyChange?.(false);
      return;
    }
    onFinalReadyChange?.(false);

    const timer = window.setTimeout(() => {
      setMessageReady(true);
      if (stageIndex >= WEATHER_STAGES.length - 1) {
        onFinalReadyChange?.(true);
      }
    }, SLOW_REVEAL_DELAY_MS);

    return () => window.clearTimeout(timer);
  }, [isActive, stageIndex, onFinalReadyChange]);

  // Smooth diagonal blue rain canvas animation
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let width = 0;
    let height = 0;
    let drops: RainDrop[] = [];

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const count = Math.min(115, Math.max(55, Math.floor(width / 5.5)));
      drops = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        len: 14 + Math.random() * 24,
        speed: 5.5 + Math.random() * 5.2,
        alpha: 0.14 + Math.random() * 0.34,
      }));
    };

    resize();
    window.addEventListener('resize', resize);

    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      if (isRaining) {
        ctx.lineCap = 'round';
        for (const drop of drops) {
          ctx.beginPath();
          ctx.strokeStyle = `rgba(186, 214, 255, ${drop.alpha})`;
          ctx.lineWidth = 1.1;
          ctx.moveTo(drop.x, drop.y);
          ctx.lineTo(drop.x - drop.len * 0.18, drop.y + drop.len);
          ctx.stroke();

          drop.y += drop.speed;
          drop.x -= drop.speed * 0.18;
          if (drop.y > height + 30) {
            drop.y = -30 - Math.random() * 60;
            drop.x = Math.random() * (width + 120);
          }
          if (drop.x < -40) {
            drop.x = width + Math.random() * 40;
          }
        }
      }
      rafId = window.requestAnimationFrame(draw);
    };

    rafId = window.requestAnimationFrame(draw);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [isRaining]);

  const handleAdvanceStage = () => {
    if (stageIndex < WEATHER_STAGES.length - 1) {
      onStageChange(stageIndex + 1);
    }
  };

  return (
    <section
      className="relative flex h-full w-full flex-col items-center justify-center overflow-hidden bg-[#0a1730]"
      aria-label="De la lluvia al sol"
    >
      {/* Layer 1: Melancholic deep stormy blue rain gradient */}
      <div
        className={`absolute inset-0 transition-opacity duration-[1800ms] ease-in-out ${
          stage.mood === 'rain' ? 'opacity-100' : 'opacity-0'
        }`}
        style={{
          background:
            'linear-gradient(180deg, #071226 0%, #10254a 52%, #0a1831 100%)',
        }}
        aria-hidden="true"
      />

      {/* Layer 2: Moonlit beach photograph */}
      <div
        className={`absolute inset-0 transition-opacity duration-[2200ms] ease-in-out ${
          stage.mood === 'moon' ? 'opacity-100' : 'opacity-0'
        }`}
        aria-hidden="true"
      >
        <img
          src={MEDIA_ASSETS.moonBeachNight}
          alt=""
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover object-center scale-[1.03]"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(6,13,30,0.45) 0%, rgba(6,13,30,0.28) 45%, rgba(6,13,30,0.72) 100%)',
          }}
        />
      </div>

      {/* Layer 3: Hopeful sunrise horizon photograph */}
      <div
        className={`absolute inset-0 transition-opacity duration-[2200ms] ease-in-out ${
          stage.mood === 'sunrise' ? 'opacity-100' : 'opacity-0'
        }`}
        aria-hidden="true"
      >
        <img
          src={MEDIA_ASSETS.romanticSunrise}
          alt=""
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover object-center scale-[1.03]"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(22,18,44,0.36) 0%, rgba(22,18,44,0.26) 48%, rgba(24,14,32,0.68) 100%)',
          }}
        />
      </div>

      {/* Layer 4: Final Moto.jpg fullscreen photograph */}
      <div
        className={`absolute inset-0 transition-opacity duration-[2200ms] ease-in-out ${
          stage.mood === 'sun' ? 'opacity-100' : 'opacity-0'
        }`}
        aria-hidden="true"
      >
        <img
          src={MEDIA_ASSETS.motoFinal}
          alt=""
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover object-center"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(10,7,18,0.28) 0%, rgba(10,7,18,0.38) 50%, rgba(10,7,18,0.72) 100%)',
          }}
        />
      </div>

      {/* Canvas rain overlay */}
      <canvas
        ref={canvasRef}
        data-testid="rain-canvas"
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 h-full w-full transition-opacity duration-[1500ms] ${
          isRaining ? 'opacity-100' : 'opacity-0'
        }`}
      />

      {/* Centered slow-revealing poetic message */}
      <div className="relative z-10 mx-auto flex max-w-xl flex-col items-center px-8 text-center">
        <p
          key={stage.id}
          className={`animate-poem-reveal-slow font-romantic text-[30px] leading-[1.32] font-medium text-[#fcf8f0] sm:text-[38px] ${
            isFinalStage
              ? '[text-shadow:0_4px_18px_rgba(0,0,0,0.95),0_2px_6px_rgba(0,0,0,0.98),0_0_28px_rgba(0,0,0,0.85)]'
              : 'drop-shadow-[0_4px_22px_rgba(4,10,24,0.75)]'
          }`}
        >
          {stage.message}
        </p>

        {/* Per-message arrow appears slowly once the message has finished fading in */}
        {!isFinalStage && (
          <div className="mt-10 flex min-h-[52px] items-center justify-center">
            <button
              type="button"
              onClick={handleAdvanceStage}
              disabled={!messageReady}
              aria-hidden={!messageReady}
              aria-label="Siguiente mensaje"
              tabIndex={messageReady ? 0 : -1}
              className={`flex h-12 w-12 items-center justify-center rounded-full border border-[#fcf8f0]/40 bg-[#0b162c]/45 text-[#fcf8f0] shadow-[0_6px_24px_rgba(4,10,24,0.45)] backdrop-blur-md transition-all duration-700 hover:border-[#f6ce68]/80 hover:text-[#f6ce68] active:scale-95 focus-visible:outline-2 focus-visible:outline-[#f6ce68] ${
                messageReady
                  ? 'pointer-events-auto translate-y-0 opacity-100'
                  : 'pointer-events-none translate-y-3 opacity-0'
              }`}
            >
              <ArrowRight className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
