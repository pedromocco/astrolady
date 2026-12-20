import { useEffect, useRef, useState } from 'react';
import { MEDIA_ASSETS, SOLAR_MESSAGES } from '../utils/experience';
import { RomanticBackdrop } from './RomanticBackdrop';

const BG_MEMORIES = [
  { src: MEDIA_ASSETS.collarBg, angleDeg: 0 },
  { src: MEDIA_ASSETS.juntosBg, angleDeg: 120 },
  { src: MEDIA_ASSETS.mordidaBg, angleDeg: 240 },
] as const;

interface OrbitSlot {
  ring: 'inner' | 'outer';
  baseAngleRad: number;
  isGold: boolean;
}

const ORBIT_SLOTS: readonly OrbitSlot[] = SOLAR_MESSAGES.map((_, index) => ({
  ring: index % 2 === 0 ? 'outer' : 'inner',
  baseAngleRad: (index * Math.PI) / 3,
  isGold: index % 2 === 0,
}));

export function SolarSystemScreen() {
  const [focusedIndex, setFocusedIndex] = useState<number | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const nodeRefs = useRef<(HTMLDivElement | null)[]>([]);
  const pausedRef = useRef(false);
  const angleRef = useRef(-Math.PI / 6);

  pausedRef.current = focusedIndex !== null;

  useEffect(() => {
    let rafId = 0;
    let lastTime = performance.now();

    const updatePositions = (time: number) => {
      const dt = Math.min(0.05, (time - lastTime) / 1000);
      lastTime = time;

      if (!pausedRef.current) {
        angleRef.current += dt * 0.14; // Serene, unified solar drift — zero collisions
      }

      const stage = stageRef.current;
      if (stage) {
        const w = stage.clientWidth;
        const h = stage.clientHeight;
        // Bound horizontally so 134px-wide message cards never clip past viewport edges
        const rxBase = Math.max(94, Math.min(185, w / 2 - 70));
        const ryBase = Math.max(204, Math.min(246, h / 2 - 38));

        ORBIT_SLOTS.forEach((slot, idx) => {
          const el = nodeRefs.current[idx];
          if (!el) return;

          const theta = slot.baseAngleRad + angleRef.current;
          const ringScale = slot.ring === 'outer' ? 1.0 : 0.8;
          const x = Math.cos(theta) * rxBase * ringScale;
          const y = Math.sin(theta) * ryBase * ringScale;
          const depth = (Math.sin(theta) + 1) / 2;
          const scale = 0.94 + depth * 0.08;

          el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) scale(${scale.toFixed(3)})`;
          el.style.zIndex = `${Math.round(12 + depth * 12)}`;
        });
      }

      rafId = window.requestAnimationFrame(updatePositions);
    };

    rafId = window.requestAnimationFrame(updatePositions);
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  return (
    <section
      className="relative flex h-full w-full flex-col items-center justify-center overflow-hidden px-3 py-16"
      aria-label="Sistema solar de recuerdos"
    >
      <RomanticBackdrop variant="cosmos" />

      {/* Slowly rotating transparent background photos (Collar, Juntos, Mordida) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 flex items-center justify-center overflow-hidden"
      >
        <div
          className="relative flex h-[540px] w-[540px] items-center justify-center sm:h-[680px] sm:w-[680px]"
          style={{ animation: 'orbitSpin 52s linear infinite' }}
        >
          {BG_MEMORIES.map((photo) => (
            <div
              key={photo.src}
              className="absolute h-[230px] w-[230px] overflow-hidden rounded-full opacity-[0.26] shadow-[0_0_60px_rgba(76,35,124,0.45)] sm:h-[270px] sm:w-[270px]"
              style={{
                transform: `rotate(${photo.angleDeg}deg) translateY(-150px) rotate(-${photo.angleDeg}deg)`,
              }}
            >
              <img
                src={photo.src}
                alt=""
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover object-center blur-[0.4px]"
                style={{ animation: 'orbitCounterSpin 52s linear infinite' }}
              />
            </div>
          ))}
        </div>
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at center, rgba(20,9,33,0.22) 0%, rgba(20,9,33,0.52) 65%, rgba(20,9,33,0.82) 100%)',
          }}
        />
      </div>

      {/* Centered responsive elliptical solar system stage */}
      <div
        ref={stageRef}
        className="relative z-10 flex h-[540px] w-full max-w-[540px] items-center justify-center sm:h-[580px] sm:max-w-[580px]"
      >
        {/* Subtle inner & outer elliptical orbital tracks */}
        <svg
          aria-hidden="true"
          viewBox="0 0 400 540"
          className="pointer-events-none absolute inset-0 h-full w-full"
          preserveAspectRatio="xMidYMid meet"
        >
          <ellipse
            cx="200"
            cy="270"
            rx="112"
            ry="152"
            fill="none"
            stroke="rgba(252,248,240,0.14)"
            strokeWidth="1"
            strokeDasharray="3 6"
          />
          <ellipse
            cx="200"
            cy="270"
            rx="148"
            ry="224"
            fill="none"
            stroke="rgba(246,206,104,0.14)"
            strokeWidth="1"
          />
        </svg>

        {/* Radiant golden sun at the center */}
        <div
          aria-hidden="true"
          className="absolute h-20 w-20 rounded-full sm:h-24 sm:w-24"
          style={{
            background:
              'radial-gradient(circle at 36% 32%, #fff8dc 0%, #f6ce68 48%, #c98a18 100%)',
            boxShadow:
              '0 0 46px rgba(246, 206, 104, 0.55), 0 0 92px rgba(139, 92, 246, 0.35)',
            animation: 'sunPulse 6s ease-in-out infinite',
          }}
        />

        {/* Orbiting message planets */}
        {SOLAR_MESSAGES.map((message, index) => {
          const slot = ORBIT_SLOTS[index];
          const isFocused = focusedIndex === index;

          return (
            <div
              key={message}
              ref={(el) => {
                nodeRefs.current[index] = el;
              }}
              className="pointer-events-none absolute will-change-transform"
              style={{
                transform: 'translate3d(0, 0, 0)',
              }}
            >
              <button
                type="button"
                onClick={() => setFocusedIndex(isFocused ? null : index)}
                className={`pointer-events-auto flex w-[126px] flex-col items-center rounded-2xl border px-2 py-2 text-center backdrop-blur-md transition-all duration-300 focus-visible:outline-2 focus-visible:outline-[#f6ce68] sm:w-[152px] sm:px-3 ${
                  isFocused
                    ? 'scale-110 border-[#f6ce68] bg-[#2a1246]/95 shadow-[0_12px_36px_rgba(246,206,104,0.34)]'
                    : slot.isGold
                      ? 'border-[#f6ce68]/42 bg-[#23103a]/82 hover:border-[#f6ce68]/80'
                      : 'border-[#d5b8f0]/38 bg-[#1b0d2d]/82 hover:border-[#e9dcf7]/75'
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`mb-1 h-1.5 w-1.5 rounded-full ${
                    slot.isGold ? 'bg-[#f6ce68]' : 'bg-[#d5b8f0]'
                  }`}
                />
                <span className="font-romantic text-[14.5px] leading-[1.2] font-medium text-[#fcf8f0] sm:text-[16px]">
                  {message}
                </span>
              </button>
            </div>
          );
        })}
      </div>
    </section>
  );
}
