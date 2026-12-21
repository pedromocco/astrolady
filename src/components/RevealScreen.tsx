import { ArrowRight } from 'lucide-react';
import { MEDIA_ASSETS } from '../utils/experience';

interface RevealScreenProps {
  revealed: boolean;
  onReveal: () => void;
}

export function RevealScreen({ revealed, onReveal }: RevealScreenProps) {
  return (
    <section
      className="relative flex h-full w-full items-center justify-center overflow-hidden bg-black"
      aria-label="Recuerdo intenso"
    >
      {/* Revealed fullscreen photograph */}
      <div
        className={`absolute inset-0 transition-all duration-[1500ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
          revealed ? 'opacity-100 scale-100' : 'pointer-events-none opacity-0 scale-105'
        }`}
      >
        <img
          src={MEDIA_ASSETS.intenseLoveMemory}
          alt=""
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover object-center"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(10,5,18,0.72) 0%, rgba(10,5,18,0.22) 32%, rgba(0,0,0,0.06) 65%, rgba(10,5,18,0.42) 100%)',
          }}
        />
      </div>

      {/* Initial centered standalone message + separate arrow button */}
      <div
        className={`relative z-10 flex flex-col items-center justify-center gap-8 px-8 text-center transition-all duration-1000 ${
          revealed ? 'pointer-events-none opacity-0 -translate-y-4 blur-sm' : 'opacity-100'
        }`}
      >
        <p className="font-romantic max-w-[340px] text-[30px] leading-[1.3] font-medium italic tracking-wide text-[#fcf8f0] drop-shadow-[0_0_24px_rgba(246,206,104,0.22)] sm:text-[36px]">
          Quien imaginaría que luego de eso…
        </p>

        <button
          type="button"
          onClick={onReveal}
          aria-label="Revelar recuerdo"
          className="flex h-14 w-14 items-center justify-center rounded-full border border-[#f6ce68]/55 bg-[#1a0b2e]/70 text-[#f6ce68] shadow-[0_0_32px_rgba(246,206,104,0.28)] backdrop-blur-md transition-all duration-300 hover:scale-105 hover:border-[#f6ce68]/90 hover:bg-[#311653]/80 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#f6ce68]"
        >
          <ArrowRight className="h-6 w-6" aria-hidden="true" />
        </button>
      </div>

      {/* Revealed top caption */}
      {revealed && (
        <div className="animate-poem-reveal pointer-events-none absolute inset-x-0 top-14 z-10 mx-auto max-w-lg px-7 text-center sm:top-16">
          <p className="font-romantic text-[32px] leading-[1.28] font-medium text-[#fcf8f0] [text-shadow:0_3px_18px_rgba(0,0,0,0.88),0_1px_6px_rgba(0,0,0,0.92)] sm:text-[38px]">
            Marcarías profundamente mi vida
          </p>
        </div>
      )}
    </section>
  );
}
