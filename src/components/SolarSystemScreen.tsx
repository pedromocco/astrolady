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
  // Place index 5 (the longest message) cleanly at top center (-PI/2)
  baseAngleRad: -Math.PI / 2 + ((index + 1) % 6) * (Math.PI / 3),
  isGold: index % 2 === 0,
}));

export function SolarSystemScreen() {
  const [focusedIndex, setFocusedIndex] = useState<number | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const nodeRefs = useRef<(HTMLDivElement | null)[]>([]);
  const pausedRef = useRef(false);
  const angleRef = useRef(0);

  pausedRef.current = focusedIndex !== null;

  useEffect(() => {
    let rafId = 0;
    let lastTime = performance.now();

    const updatePositions = (time: number) => {
      const dt = Math.min(0.05, (time - lastTime) / 1000);
      lastTime = time;

      if (!pausedRef.current) {
        angleRef.current += dt * 0.06; // Gentle, readable solar orbit — zero overlap
      }

      const stage = stageRef.current;
      if (stage) {
        const w = stage.clientWidth;
        const h = stage.clientHeight;
        // Tall mobile-friendly ellipse so top/bottom and left/right cards never overlap
        const rxBase = Math.max(102, Math.min(188, w / 2 - 74));
        const ryBase = Math.max(236, Math.min(276, h / 2 - 34));

        ORBIT_SLOTS.forEach((slot, idx) => {
          const el = nodeRefs.current[idx];
          if (!el) return;

          const theta = slot.baseAngleRad + angleRef.current;
          const x = Math.cos(theta) * rxBase;
          const y = Math.sin(theta) * ryBase;
          const depth = (Math.sin(theta) + 1) / 2;
          const scale = 0.96 + depth * 0.06;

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
        className="relative z-10 flex h-[600px] w-full max-w-[540px] items-center justify-center sm:h-[640px] sm:max-w-[580px]"
      >
        {/* Subtle inner & outer elliptical orbital tracks */}
        <svg
          aria-hidden="true"
          viewBox="0 0 400 600"
          className="pointer-events-none absolute inset-0 h-full w-full"
          preserveAspectRatio="xMidYMid meet"
        >
          <ellipse
            cx="200"
            cy="300"
            rx="96"
            ry="184"
            fill="none"
            stroke="rgba(252,248,240,0.14)"
            strokeWidth="1"
            strokeDasharray="3 6"
          />
          <ellipse
            cx="200"
            cy="300"
            rx="126"
            ry="252"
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
          const isLong = message.length > 75;

          return (
            <div
              key={message}
              ref={(el) => {
                nodeRefs.current[index] = el;
              }}
              className="pointer-events-none absolute will-change-transform"
              style={{
                transform: 'translate3d(0, 0, 0)',
                zIndex: isFocused ? 50 : undefined,
              }}
            >
              <button
                type="button"
                onClick={() => setFocusedIndex(isFocused ? null : index)}
                className={`pointer-events-auto flex flex-col items-center rounded-2xl border px-2.5 py-2 text-center backdrop-blur-md transition-all duration-300 focus-visible:outline-2 focus-visible:outline-[#f6ce68] ${
                  isLong ? 'w-[228px] sm:w-[264px]' : 'w-[146px] sm:w-[172px]'
                } ${
                  isFocused
                    ? 'scale-110 border-[#f6ce68] bg-[#2a1246]/96 shadow-[0_14px_40px_rgba(246,206,104,0.38)]'
                    : slot.isGold
                      ? 'border-[#f6ce68]/42 bg-[#23103a]/86 hover:border-[#f6ce68]/80'
                      : 'border-[#d5b8f0]/38 bg-[#1b0d2d]/86 hover:border-[#e9dcf7]/75'
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`mb-1 h-1.5 w-1.5 shrink-0 rounded-full ${
                    slot.isGold ? 'bg-[#f6ce68]' : 'bg-[#d5b8f0]'
                  }`}
                />
                <span
                  className={`font-romantic font-medium text-[#fcf8f0] ${
                    isLong
                      ? 'text-[11px] leading-[1.2] sm:text-[13px]'
                      : 'text-[12.5px] leading-[1.2] sm:text-[14.5px]'
                  }`}
                >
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
