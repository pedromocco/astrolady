import { useEffect, useState } from 'react';
import { ChevronRight, Play } from 'lucide-react';
import { YOUTUBE_VIDEO_ID } from '../utils/experience';
import { RomanticBackdrop } from './RomanticBackdrop';

interface VideoScreenProps {
  isActive: boolean;
  isReady: boolean;
  isPlaying: boolean;
  onManualPlay: () => void;
  onSkipToProposal: () => void;
}

const SKIP_ARROW_DELAY_PLAYING_MS = 4500;
const SKIP_ARROW_DELAY_PAUSED_MS = 5500;

export function VideoScreen({
  isActive,
  isReady,
  isPlaying,
  onManualPlay,
  onSkipToProposal,
}: VideoScreenProps) {
  const [showSkipArrow, setShowSkipArrow] = useState(false);

  useEffect(() => {
    if (!isActive) {
      setShowSkipArrow(false);
      return;
    }

    const delayMs = isPlaying ? SKIP_ARROW_DELAY_PLAYING_MS : SKIP_ARROW_DELAY_PAUSED_MS;
    const timer = window.setTimeout(() => {
      setShowSkipArrow(true);
    }, delayMs);

    return () => window.clearTimeout(timer);
  }, [isActive, isPlaying]);

  return (
    <section
      className="relative flex h-full w-full flex-col items-center justify-center overflow-hidden bg-[#0c0514] px-8 text-center"
      aria-label="Vida pasada"
    >
      <RomanticBackdrop variant="candle" />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at center, rgba(16,7,28,0.42) 0%, rgba(7,3,13,0.88) 78%)',
        }}
      />

      <div className="relative z-10 flex max-w-md flex-col items-center gap-8">
        <p className="animate-poem-reveal-slow font-romantic text-[32px] leading-[1.32] font-medium italic text-[#fcf8f0] drop-shadow-[0_4px_26px_rgba(246,206,104,0.28)] sm:text-[38px]">
          Cierra los ojos y escucha esto conmigo.
        </p>

        {/* Manual play trigger only when browser blocks unmuted autoplay or playback is paused */}
        {!isPlaying && (
          <div className="flex flex-col items-center gap-4">
            <button
              type="button"
              onClick={onManualPlay}
              aria-label="Reproducir audio"
              className="flex h-16 w-16 items-center justify-center rounded-full border border-[#f6ce68]/60 bg-[#23103a]/75 text-[#f6ce68] shadow-[0_0_40px_rgba(246,206,104,0.3)] backdrop-blur-md transition-transform hover:scale-105 active:scale-95 focus-visible:outline-2 focus-visible:outline-[#f6ce68]"
            >
              <Play className="ml-1 h-7 w-7 fill-current" />
            </button>

            {!isReady && (
              <a
                href={`https://youtu.be/${YOUTUBE_VIDEO_ID}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs font-medium text-[#fcf8f0]/65 underline underline-offset-4 hover:text-[#f6ce68]"
              >
                YouTube
              </a>
            )}
          </div>
        )}
      </div>

      {/* Skip arrow fades in smoothly a few seconds after the video starts */}
      <div className="pointer-events-none fixed inset-x-0 bottom-5 z-40 flex items-center justify-end px-5">
        <button
          type="button"
          onClick={onSkipToProposal}
          disabled={!showSkipArrow}
          aria-hidden={!showSkipArrow}
          aria-label="Omitir video"
          tabIndex={showSkipArrow ? 0 : -1}
          className={`flex h-12 w-12 items-center justify-center rounded-full border border-[#f6ce68]/50 bg-[#2a1246]/76 text-[#f6ce68] shadow-[0_6px_24px_rgba(20,9,33,0.45)] backdrop-blur-md transition-all duration-700 hover:border-[#f6ce68]/90 hover:bg-[#3c1a63]/88 active:scale-95 focus-visible:outline-2 focus-visible:outline-[#f6ce68] ${
            showSkipArrow
              ? 'pointer-events-auto translate-y-0 opacity-100'
              : 'pointer-events-none translate-y-3 opacity-0'
          }`}
        >
          <ChevronRight className="h-5 w-5" />
        </button>
      </div>
    </section>
  );
}
