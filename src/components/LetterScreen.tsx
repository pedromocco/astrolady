import { Heart } from 'lucide-react';
import { LETTER_TEXT } from '../utils/experience';
import { RomanticBackdrop } from './RomanticBackdrop';

interface LetterScreenProps {
  opened: boolean;
  onOpen: () => void;
}

export function LetterScreen({ opened, onOpen }: LetterScreenProps) {
  return (
    <section
      className="relative flex h-full w-full items-center justify-center overflow-hidden px-5 py-16 pb-20"
      aria-label="Carta"
    >
      <RomanticBackdrop variant="letter" />

      <div className="relative z-10 flex w-full max-w-[430px] flex-col items-center justify-center">
        {!opened ? (
          /* Tactile sealed romantic envelope */
          <button
            type="button"
            onClick={onOpen}
            aria-label="Abrir carta"
            className="envelope-perspective group relative flex h-[230px] w-full max-w-[330px] items-center justify-center transition-transform duration-500 hover:-translate-y-1.5 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-8 focus-visible:outline-[#f6ce68]"
          >
            {/* Envelope shadow body */}
            <div className="relative h-full w-full overflow-hidden rounded-[22px] border border-[#f6ce68]/35 bg-gradient-to-br from-[#fcf6e8] via-[#f6e8c8] to-[#ebd4a6] shadow-[0_30px_70px_rgba(12,4,24,0.62)]">
              {/* Subtle left/right fold lines */}
              <svg
                className="pointer-events-none absolute inset-0 h-full w-full"
                viewBox="0 0 330 230"
                preserveAspectRatio="none"
                aria-hidden="true"
              >
                <polygon
                  points="0,0 165,128 330,0"
                  fill="#edd9af"
                  stroke="rgba(120, 74, 30, 0.14)"
                  strokeWidth="1"
                />
                <polygon
                  points="0,230 165,112 330,230"
                  fill="#f4e4c2"
                  stroke="rgba(120, 74, 30, 0.12)"
                  strokeWidth="1"
                />
                <line
                  x1="0"
                  y1="0"
                  x2="165"
                  y2="128"
                  stroke="rgba(120, 74, 30, 0.18)"
                  strokeWidth="1"
                />
                <line
                  x1="330"
                  y1="0"
                  x2="165"
                  y2="128"
                  stroke="rgba(120, 74, 30, 0.18)"
                  strokeWidth="1"
                />
              </svg>

              {/* Center wax seal */}
              <div className="absolute top-[52%] left-1/2 flex h-16 w-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-[#f6ce68]/70 bg-gradient-to-br from-[#6d28a6] via-[#4a1c78] to-[#2e1050] shadow-[0_10px_24px_rgba(40,12,72,0.5)] transition-transform duration-300 group-hover:scale-108">
                <Heart className="h-7 w-7 fill-[#f6ce68] text-[#f6ce68]" />
              </div>
            </div>
          </button>
        ) : (
          /* Unfolded letter paper with exact text */
          <article className="animate-poem-reveal relative flex max-h-[78dvh] w-full flex-col overflow-hidden rounded-[26px] border border-[#f6ce68]/40 bg-gradient-to-b from-[#fdf9f0] via-[#faf2e1] to-[#f4e6ca] shadow-[0_32px_90px_rgba(12,4,24,0.68)]">
            <div className="pointer-events-none absolute top-0 inset-x-0 h-1.5 bg-gradient-to-r from-[#5b2b8a] via-[#f6ce68] to-[#5b2b8a]" />

            <div className="letter-scroll overflow-y-auto px-6 py-7 sm:px-8 sm:py-9">
              <p className="font-romantic text-[19.5px] leading-[1.48] font-medium text-[#231237] sm:text-[22px] sm:leading-[1.55]">
                {LETTER_TEXT}
              </p>

              <div className="mt-5 flex justify-center">
                <Heart className="h-4 w-4 fill-[#6d28a6]/75 text-[#6d28a6]" aria-hidden="true" />
              </div>
            </div>
          </article>
        )}
      </div>
    </section>
  );
}
