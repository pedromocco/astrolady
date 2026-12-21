import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, Pause, Phone, Play, Video } from 'lucide-react';
import { audioEngine } from '../utils/audioEngine';
import { formatAudioTime, MEDIA_ASSETS } from '../utils/experience';
import { RomanticBackdrop } from './RomanticBackdrop';

interface MessengerScreenProps {
  isActive: boolean;
  onAudioInteract?: () => void;
  preloadedAudioUrl?: string | null;
}

const WAVE_BARS = [
  14, 24, 18, 32, 22, 36, 28, 16, 30, 38, 24, 18, 34, 26, 20, 32, 28, 14, 22, 30, 18, 12,
];

export function MessengerScreen({
  isActive,
  onAudioInteract,
  preloadedAudioUrl,
}: MessengerScreenProps) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [duration, setDuration] = useState(0);

  useEffect(() => {
    if (!isActive) {
      const el = audioRef.current;
      if (el && !el.paused) {
        el.pause();
      }
      setIsPlaying(false);
      audioEngine.setDucked(false);
    }
  }, [isActive]);

  useEffect(() => {
    return () => {
      const el = audioRef.current;
      if (el && !el.paused) {
        el.pause();
      }
      audioEngine.setDucked(false);
    };
  }, []);

  const togglePlay = () => {
    const el = audioRef.current;
    if (!el) return;

    onAudioInteract?.();

    if (el.paused) {
      audioEngine.setDucked(true);
      el.play()
        .then(() => {
          setIsPlaying(true);
        })
        .catch(() => {
          audioEngine.setDucked(false);
          setIsPlaying(false);
        });
    } else {
      el.pause();
      setIsPlaying(false);
      audioEngine.setDucked(false);
    }
  };

  const progressRatio = duration > 0 ? Math.min(1, elapsed / duration) : 0;
  const displayTime =
    isPlaying || elapsed > 0
      ? formatAudioTime(elapsed)
      : duration > 0
        ? formatAudioTime(duration)
        : '0:00';

  return (
    <section
      className="relative flex h-full w-full items-center justify-center overflow-hidden px-4 py-16 sm:px-6"
      aria-label="Chat de Messenger con Pedro Mocco"
    >
      <RomanticBackdrop variant="default" />

      <audio
        ref={audioRef}
        src={preloadedAudioUrl || MEDIA_ASSETS.ganasRemixAudio}
        preload="auto"
        onLoadedMetadata={(e) => {
          const d = e.currentTarget.duration;
          if (Number.isFinite(d) && d > 0) setDuration(d);
        }}
        onDurationChange={(e) => {
          const d = e.currentTarget.duration;
          if (Number.isFinite(d) && d > 0) setDuration(d);
        }}
        onTimeUpdate={(e) => {
          setElapsed(e.currentTarget.currentTime);
        }}
        onPlay={() => {
          setIsPlaying(true);
          audioEngine.setDucked(true);
        }}
        onPause={() => {
          setIsPlaying(false);
          audioEngine.setDucked(false);
        }}
        onEnded={() => {
          setIsPlaying(false);
          setElapsed(0);
          if (audioRef.current) audioRef.current.currentTime = 0;
          audioEngine.setDucked(false);
        }}
      />

      {/* Facebook Messenger window frame */}
      <div className="relative z-10 flex w-full max-w-[430px] flex-col overflow-hidden rounded-[28px] border border-[#fcf8f0]/15 bg-[#ffffff] shadow-[0_28px_80px_rgba(12,4,24,0.62)]">
        {/* Messenger header */}
        <header className="flex h-[68px] items-center justify-between border-b border-slate-100 bg-white px-4">
          <div className="flex min-w-0 items-center gap-3">
            <ChevronLeft className="h-6 w-6 shrink-0 text-[#0084ff]" aria-hidden="true" />
            <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-full bg-purple-100">
              <img
                src={MEDIA_ASSETS.pedroAvatar}
                alt="Pedro Mocco"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
            </div>
            <h1 className="truncate text-[16px] font-semibold tracking-tight text-slate-900">
              Pedro Mocco
            </h1>
          </div>

          <div className="flex items-center gap-4 text-[#0084ff]" aria-hidden="true">
            <Phone className="h-5 w-5" />
            <Video className="h-5 w-5" />
          </div>
        </header>

        {/* Chat conversation body */}
        <div className="flex min-h-[380px] flex-col justify-end gap-3 bg-white px-4 py-6">
          {/* Received message 1 */}
          <div className="flex items-end gap-2.5">
            <div className="h-7 w-7 shrink-0 overflow-hidden rounded-full bg-purple-100">
              <img
                src={MEDIA_ASSETS.pedroAvatar}
                alt=""
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
            </div>
            <div className="max-w-[82%] rounded-[20px] rounded-bl-[6px] bg-[#f0f2f5] px-4 py-3 text-[15px] leading-[1.45] text-[#050505]">
              Se que no me conoces de nada, pero escuché tu canción y me gustó mucho. Decidí
              hacerle un remix, espero que te guste
            </div>
          </div>

          {/* Received message 2: Playable Ganas remix.mp3 Audio */}
          <div className="flex items-end gap-2.5">
            <div className="h-7 w-7 shrink-0 overflow-hidden rounded-full bg-purple-100">
              <img
                src={MEDIA_ASSETS.pedroAvatar}
                alt=""
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
            </div>

            <div className="flex w-[80%] max-w-[290px] items-center gap-3 rounded-[22px] rounded-bl-[6px] bg-gradient-to-r from-[#0084ff] to-[#6a35e8] px-3.5 py-3 text-white shadow-sm">
              <button
                type="button"
                onClick={togglePlay}
                aria-label={isPlaying ? 'Pausar audio' : 'Reproducir audio'}
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white text-[#5b2ee0] shadow transition-transform active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                {isPlaying ? (
                  <Pause className="h-4 w-4 fill-current" />
                ) : (
                  <Play className="ml-0.5 h-4 w-4 fill-current" />
                )}
              </button>

              <div className="flex flex-1 items-center gap-[3px] h-10" aria-hidden="true">
                {WAVE_BARS.map((height, idx) => {
                  const barRatio = idx / WAVE_BARS.length;
                  const played = elapsed > 0 && barRatio <= progressRatio;
                  return (
                    <span
                      key={idx}
                      className="w-[3px] flex-1 rounded-full transition-colors duration-200"
                      style={{
                        height: `${height}px`,
                        backgroundColor: played ? '#f6ce68' : 'rgba(255,255,255,0.45)',
                        animation: isPlaying
                          ? `wavePulse ${0.6 + (idx % 5) * 0.14}s ease-in-out ${idx * 0.05}s infinite`
                          : 'none',
                      }}
                    />
                  );
                })}
              </div>

              <span className="shrink-0 text-[12px] font-medium tabular-nums text-white/95">
                {displayTime}
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
