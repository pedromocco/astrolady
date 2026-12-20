import { useMemo } from 'react';

interface RomanticBackdropProps {
  variant?: 'default' | 'cosmos' | 'candle' | 'letter';
}

export function RomanticBackdrop({ variant = 'default' }: RomanticBackdropProps) {
  const motes = useMemo(
    () =>
      Array.from({ length: 14 }, (_, i) => ({
        id: i,
        size: 3 + (i % 4) * 2.2,
        top: `${(i * 19 + 8) % 92}%`,
        delay: `${(i * -1.9).toFixed(1)}s`,
        duration: `${16 + (i % 5) * 3.5}s`,
        isGold: i % 2 === 0,
      })),
    []
  );

  const bgGradient =
    variant === 'cosmos'
      ? 'radial-gradient(circle at 50% 48%, rgba(246,206,104,0.16) 0%, rgba(76,35,124,0.45) 36%, rgba(16,7,28,1) 78%)'
      : variant === 'candle'
        ? 'radial-gradient(ellipse at 50% 30%, rgba(246,206,104,0.22) 0%, rgba(92,40,145,0.48) 42%, rgba(20,9,33,1) 85%)'
        : variant === 'letter'
          ? 'radial-gradient(ellipse at 70% 20%, rgba(246,206,104,0.24) 0%, rgba(82,36,130,0.62) 45%, rgba(20,9,33,1) 90%)'
          : 'radial-gradient(ellipse at 20% 15%, rgba(246,206,104,0.2) 0%, rgba(76,35,124,0.58) 45%, rgba(20,9,33,1) 88%)';

  return (
    <div
      className="pointer-events-none absolute inset-0 overflow-hidden"
      style={{ background: bgGradient }}
      aria-hidden="true"
    >
      {/* Soft ambient purple & yellow light washes */}
      <div
        className="animate-slow-float absolute -top-24 -left-24 h-80 w-80 rounded-full opacity-35 blur-3xl"
        style={{ background: 'radial-gradient(circle, #6d28d9 0%, transparent 72%)' }}
      />
      <div
        className="animate-slow-float absolute -right-20 -bottom-24 h-96 w-96 rounded-full opacity-30 blur-3xl"
        style={{
          background: 'radial-gradient(circle, #f6ce68 0%, transparent 70%)',
          animationDelay: '-4s',
        }}
      />

      {/* Subtle wind-carried golden & lavender motes */}
      {motes.map((mote) => (
        <span
          key={mote.id}
          className="animate-wind-petal absolute rounded-full"
          style={
            {
              top: mote.top,
              left: 0,
              width: `${mote.size}px`,
              height: `${mote.size}px`,
              backgroundColor: mote.isGold
                ? 'rgba(246, 206, 104, 0.52)'
                : 'rgba(220, 194, 248, 0.42)',
              boxShadow: mote.isGold
                ? '0 0 10px rgba(246, 206, 104, 0.45)'
                : '0 0 8px rgba(213, 184, 240, 0.35)',
              '--petal-delay': mote.delay,
              '--petal-duration': mote.duration,
            } as React.CSSProperties
          }
        />
      ))}
    </div>
  );
}
