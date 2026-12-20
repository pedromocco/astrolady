import { useCallback, useEffect, useRef, useState } from 'react';
import { Delete, Lock, LockOpen } from 'lucide-react';
import { audioEngine } from '../utils/audioEngine';
import {
  isPinDigitCorrect,
  LOCKSCREEN_PIN,
  MEDIA_ASSETS,
  validatePin,
} from '../utils/experience';

interface LockScreenProps {
  onUnlock: () => void;
}

const KEYPAD_BUTTONS: readonly { digit: string; letters?: string }[] = [
  { digit: '1' },
  { digit: '2', letters: 'ABC' },
  { digit: '3', letters: 'DEF' },
  { digit: '4', letters: 'GHI' },
  { digit: '5', letters: 'JKL' },
  { digit: '6', letters: 'MNO' },
  { digit: '7', letters: 'PQRS' },
  { digit: '8', letters: 'TUV' },
  { digit: '9', letters: 'WXYZ' },
];

export function LockScreen({ onUnlock }: LockScreenProps) {
  const [pin, setPin] = useState('');
  const [hint, setHint] = useState<string | null>(null);
  const [shaking, setShaking] = useState(false);
  const [unlocked, setUnlocked] = useState(false);
  const [now, setNow] = useState(() => new Date());
  const pinRef = useRef('');
  pinRef.current = pin;

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 15000);
    return () => window.clearInterval(timer);
  }, []);

  const handleDigit = useCallback(
    (digit: string) => {
      if (unlocked) return;
      const prev = pinRef.current;
      if (prev.length >= LOCKSCREEN_PIN.length) return;

      if (isPinDigitCorrect(prev, digit)) {
        audioEngine.playUnlockKeyNote(prev.length);
      }

      const next = prev + digit;
      pinRef.current = next;
      setPin(next);

      if (next.length === LOCKSCREEN_PIN.length) {
        const result = validatePin(next);
        if (result.valid) {
          setHint(null);
          setUnlocked(true);
          window.setTimeout(() => {
            onUnlock();
          }, 460);
        } else {
          setHint(result.hint);
          setShaking(true);
          window.setTimeout(() => {
            setShaking(false);
            pinRef.current = '';
            setPin('');
          }, 520);
        }
      } else if (hint) {
        setHint(null);
      }
    },
    [hint, onUnlock, unlocked]
  );

  const handleDelete = useCallback(() => {
    if (unlocked) return;
    const next = pinRef.current.slice(0, -1);
    pinRef.current = next;
    setPin(next);
  }, [unlocked]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key >= '0' && event.key <= '9') {
        handleDigit(event.key);
      } else if (event.key === 'Backspace') {
        handleDelete();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleDelete, handleDigit]);

  const timeString = now.toLocaleTimeString('es-VE', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });

  const rawDateString = now.toLocaleDateString('es-ES', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });
  const dateString = rawDateString.charAt(0).toUpperCase() + rawDateString.slice(1);

  return (
    <section
      className="relative flex h-full w-full flex-col items-center justify-between overflow-hidden px-6 pt-12 pb-10 select-none"
      aria-label="Pantalla de bloqueo"
    >
      {/* Romantic purple & yellow wallpaper */}
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <img
          src={MEDIA_ASSETS.lockscreenBg}
          alt=""
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover object-center scale-105"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(19,8,32,0.58) 0%, rgba(36,15,61,0.52) 48%, rgba(16,7,28,0.82) 100%)',
          }}
        />
      </div>

      {/* Top iPhone-style lock indicator, date, and clock */}
      <div className="relative z-10 flex w-full max-w-sm flex-col items-center text-center">
        <div className="mb-3 flex h-7 w-7 items-center justify-center text-[#fcf8f0]/90">
          {unlocked ? (
            <LockOpen className="h-5 w-5 text-[#f6ce68] transition-transform duration-300 scale-110" />
          ) : (
            <Lock className="h-5 w-5" />
          )}
        </div>

        <p className="text-[15px] font-medium tracking-wide text-[#fcf8f0]/88 drop-shadow-sm">
          {dateString}
        </p>

        <time
          className="mt-1 text-[72px] leading-none font-normal tracking-tight text-[#fcf8f0] tabular-nums drop-shadow-[0_4px_24px_rgba(20,9,33,0.45)] sm:text-[82px]"
          dateTime={now.toISOString()}
        >
          {timeString}
        </time>
      </div>

      {/* Middle passcode dots and error hint */}
      <div className="relative z-10 flex w-full max-w-xs flex-col items-center">
        <div
          className={`flex items-center gap-4 ${shaking ? 'animate-pin-shake' : ''}`}
          role="status"
          aria-label={`Dígitos ingresados: ${pin.length} de ${LOCKSCREEN_PIN.length}`}
        >
          {Array.from({ length: LOCKSCREEN_PIN.length }, (_, idx) => {
            const filled = idx < pin.length;
            return (
              <span
                key={idx}
                className={`h-3.5 w-3.5 rounded-full border transition-all duration-200 ${
                  unlocked
                    ? 'border-[#f6ce68] bg-[#f6ce68] scale-110'
                    : filled
                      ? 'border-[#f6ce68] bg-[#f6ce68] shadow-[0_0_12px_rgba(246,206,104,0.65)]'
                      : 'border-[#fcf8f0]/75 bg-transparent'
                }`}
              />
            );
          })}
        </div>

        <div className="mt-4 flex min-h-[54px] items-center justify-center px-2 text-center">
          {hint && (
            <p
              className="animate-poem-reveal rounded-2xl bg-[#1a0b2e]/75 px-4 py-2.5 text-[13px] leading-snug font-medium text-[#f6ce68] backdrop-blur-md"
              role="alert"
            >
              {hint}
            </p>
          )}
        </div>
      </div>

      {/* Bottom iPhone circular glass numeric keypad */}
      <div className="relative z-10 w-full max-w-[292px]">
        <div className="grid grid-cols-3 justify-items-center gap-x-5 gap-y-4">
          {KEYPAD_BUTTONS.map(({ digit, letters }) => (
            <button
              key={digit}
              type="button"
              onClick={() => handleDigit(digit)}
              aria-label={`Número ${digit}`}
              className="flex h-[74px] w-[74px] flex-col items-center justify-center rounded-full border border-[#fcf8f0]/20 bg-[#fcf8f0]/14 text-[#fcf8f0] backdrop-blur-md transition-all duration-150 hover:bg-[#fcf8f0]/24 active:scale-95 active:bg-[#f6ce68]/35 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f6ce68]"
            >
              <span className="text-[30px] leading-none font-normal tabular-nums">{digit}</span>
              {letters && (
                <span className="mt-0.5 text-[9px] font-medium tracking-[0.22em] text-[#fcf8f0]/75">
                  {letters}
                </span>
              )}
            </button>
          ))}

          {/* Bottom-left spacer */}
          <div aria-hidden="true" className="h-[74px] w-[74px]" />

          {/* Zero button */}
          <button
            type="button"
            onClick={() => handleDigit('0')}
            aria-label="Número 0"
            className="flex h-[74px] w-[74px] flex-col items-center justify-center rounded-full border border-[#fcf8f0]/20 bg-[#fcf8f0]/14 text-[#fcf8f0] backdrop-blur-md transition-all duration-150 hover:bg-[#fcf8f0]/24 active:scale-95 active:bg-[#f6ce68]/35 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f6ce68]"
          >
            <span className="text-[30px] leading-none font-normal tabular-nums">0</span>
          </button>

          {/* Delete button */}
          <button
            type="button"
            onClick={handleDelete}
            aria-label="Borrar"
            className={`flex h-[74px] w-[74px] items-center justify-center rounded-full text-[#fcf8f0]/90 transition-all duration-150 hover:bg-[#fcf8f0]/12 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f6ce68] ${
              pin.length === 0 ? 'opacity-40' : 'opacity-100'
            }`}
          >
            <Delete className="h-6 w-6" />
          </button>
        </div>
      </div>
    </section>
  );
}
