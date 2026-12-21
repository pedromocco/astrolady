import { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { LockScreen } from './components/LockScreen';
import { MessengerScreen } from './components/MessengerScreen';
import { RevealScreen } from './components/RevealScreen';
import { SolarSystemScreen } from './components/SolarSystemScreen';
import { WeatherJourneyScreen } from './components/WeatherJourneyScreen';
import { LetterScreen } from './components/LetterScreen';
import { VideoScreen } from './components/VideoScreen';
import { ProposalScreen } from './components/ProposalScreen';
import { audioEngine } from './utils/audioEngine';
import {
  disposePreloadedAudio,
  preloadAllImages,
  preloadRemixAudio,
} from './utils/preload';
import {
  clampScreenIndex,
  SCREEN_INDEX,
  TOTAL_SCREENS,
  WEATHER_STAGES,
  YOUTUBE_VIDEO_ID,
} from './utils/experience';

interface YTPlayerInstance {
  playVideo: () => void;
  pauseVideo: () => void;
  mute: () => void;
  unMute: () => void;
  getCurrentTime: () => number;
  getDuration: () => number;
  destroy: () => void;
}

declare global {
  interface Window {
    YT?: {
      Player: new (
        el: HTMLElement | string,
        opts: {
          videoId: string;
          playerVars?: Record<string, string | number>;
          events?: {
            onReady?: () => void;
            onStateChange?: (event: { data: number }) => void;
            onError?: () => void;
          };
        }
      ) => YTPlayerInstance;
      PlayerState?: {
        ENDED: number;
        PLAYING: number;
        PAUSED: number;
      };
    };
    onYouTubeIframeAPIReady?: () => void;
  }
}

export default function App() {
  const [currentScreen, setCurrentScreen] = useState<number>(SCREEN_INDEX.LOCKSCREEN);
  const [exitingScreen, setExitingScreen] = useState<number | null>(null);
  const [direction, setDirection] = useState<'next' | 'prev'>('next');
  const [ytReady, setYtReady] = useState(false);
  const [ytPlaying, setYtPlaying] = useState(false);
  const [revealOpened, setRevealOpened] = useState(false);
  const [weatherStage, setWeatherStage] = useState(0);
  const [weatherFinalReady, setWeatherFinalReady] = useState(false);
  const [letterOpened, setLetterOpened] = useState(false);
  const [nextReady, setNextReady] = useState(false);
  const [messengerInteracted, setMessengerInteracted] = useState(false);
  const [preloadedAudioUrl, setPreloadedAudioUrl] = useState<string | null>(null);

  const ytMountRef = useRef<HTMLDivElement | null>(null);
  const ytPlayerRef = useRef<YTPlayerInstance | null>(null);
  const transitionTimerRef = useRef<number | null>(null);
  const currentScreenRef = useRef<number>(SCREEN_INDEX.LOCKSCREEN);
  currentScreenRef.current = currentScreen;

  // Preload images, MP3 audio blob, and Web Audio reverb buffer silently on boot
  useEffect(() => {
    let active = true;
    audioEngine.preload();
    preloadAllImages().catch(() => {});
    preloadRemixAudio().then((objectUrl) => {
      if (active && objectUrl) {
        setPreloadedAudioUrl(objectUrl);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  // Keep audio engine cleanly synchronized with current screen
  useEffect(() => {
    audioEngine.setScreen(currentScreen);
  }, [currentScreen]);

  // Clean up audio engine and blob cache on unmount
  useEffect(() => {
    return () => {
      if (transitionTimerRef.current !== null) {
        window.clearTimeout(transitionTimerRef.current);
      }
      audioEngine.dispose();
      disposePreloadedAudio();
    };
  }, []);

  const navigateTo = useCallback(
    (targetIndex: number) => {
      const clamped = clampScreenIndex(targetIndex);
      if (clamped === currentScreenRef.current) return;

      const dir = clamped > currentScreenRef.current ? 'next' : 'prev';
      setDirection(dir);
      setExitingScreen(currentScreenRef.current);
      setCurrentScreen(clamped);

      if (transitionTimerRef.current !== null) {
        window.clearTimeout(transitionTimerRef.current);
      }
      transitionTimerRef.current = window.setTimeout(() => {
        setExitingScreen(null);
      }, 1050);
    },
    []
  );

  const goNext = useCallback(() => {
    audioEngine.unlockAndStart(currentScreenRef.current);
    navigateTo(currentScreenRef.current + 1);
  }, [navigateTo]);

  const goPrev = useCallback(() => {
    audioEngine.unlockAndStart(currentScreenRef.current);
    navigateTo(currentScreenRef.current - 1);
  }, [navigateTo]);

  const handleUnlock = useCallback(() => {
    audioEngine.unlockAndStart(SCREEN_INDEX.MESSENGER);
    navigateTo(SCREEN_INDEX.MESSENGER);
  }, [navigateTo]);

  const handleMessengerAudioInteract = useCallback(() => {
    setMessengerInteracted(true);
  }, []);

  // Context-aware interactive readiness for the bottom "Siguiente" arrow
  useEffect(() => {
    let timer: number | null = null;

    if (currentScreen === SCREEN_INDEX.MESSENGER) {
      if (messengerInteracted) {
        setNextReady(true);
      } else {
        setNextReady(false);
        timer = window.setTimeout(() => setNextReady(true), 2200);
      }
    } else if (currentScreen === SCREEN_INDEX.REVEAL) {
      if (!revealOpened) {
        setNextReady(false);
      } else {
        setNextReady(false);
        timer = window.setTimeout(() => setNextReady(true), 1400);
      }
    } else if (currentScreen === SCREEN_INDEX.SOLAR_SYSTEM) {
      setNextReady(false);
      timer = window.setTimeout(() => setNextReady(true), 3000);
    } else if (currentScreen === SCREEN_INDEX.WEATHER_JOURNEY) {
      setNextReady(weatherStage === WEATHER_STAGES.length - 1 && weatherFinalReady);
    } else if (currentScreen === SCREEN_INDEX.LETTER) {
      if (!letterOpened) {
        setNextReady(false);
      } else {
        setNextReady(false);
        timer = window.setTimeout(() => setNextReady(true), 2400);
      }
    } else {
      setNextReady(false);
    }

    return () => {
      if (timer !== null) window.clearTimeout(timer);
    };
  }, [
    currentScreen,
    messengerInteracted,
    revealOpened,
    weatherStage,
    weatherFinalReady,
    letterOpened,
  ]);

  // Preload YouTube IFrame Player API early so Screen 6 plays instantaneously
  useEffect(() => {
    let cancelled = false;

    const initPlayer = () => {
      if (cancelled || !ytMountRef.current || !window.YT?.Player || ytPlayerRef.current) return;

      ytPlayerRef.current = new window.YT.Player(ytMountRef.current, {
        videoId: YOUTUBE_VIDEO_ID,
        playerVars: {
          autoplay: 0,
          controls: 1,
          modestbranding: 1,
          rel: 0,
          playsinline: 1,
          enablejsapi: 1,
        },
        events: {
          onReady: () => {
            if (!cancelled) {
              setYtReady(true);
            }
          },
          onStateChange: (event) => {
            if (cancelled) return;
            const playingState = window.YT?.PlayerState?.PLAYING ?? 1;
            const endedState = window.YT?.PlayerState?.ENDED ?? 0;

            if (event.data === playingState) {
              setYtPlaying(true);
            } else if (event.data === endedState) {
              setYtPlaying(false);
              if (currentScreenRef.current === SCREEN_INDEX.VIDEO) {
                navigateTo(SCREEN_INDEX.PROPOSAL);
              }
            } else {
              setYtPlaying(false);
            }
          },
          onError: () => {
            if (!cancelled) {
              setYtPlaying(false);
              setYtReady(false);
            }
          },
        },
      });
    };

    if (window.YT?.Player) {
      initPlayer();
    } else {
      const prevCallback = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = () => {
        prevCallback?.();
        initPlayer();
      };

      const existingScript = document.querySelector(
        'script[src="https://www.youtube.com/iframe_api"]'
      );
      if (!existingScript) {
        const script = document.createElement('script');
        script.src = 'https://www.youtube.com/iframe_api';
        script.async = true;
        document.body.appendChild(script);
      }
    }

    return () => {
      cancelled = true;
      if (ytPlayerRef.current) {
        try {
          ytPlayerRef.current.destroy();
        } catch {
          // ignore cleanup failure
        }
        ytPlayerRef.current = null;
      }
    };
  }, [navigateTo]);

  // Autoplay video on entering Screen 6; keep playing into Screen 7 (Proposal); pause if navigating back earlier
  useEffect(() => {
    const player = ytPlayerRef.current;
    if (!player || !ytReady) return;

    if (currentScreen === SCREEN_INDEX.VIDEO) {
      try {
        player.unMute();
        player.playVideo();
      } catch {
        // Fallback manual play button stays visible
      }
    } else if (currentScreen < SCREEN_INDEX.VIDEO) {
      try {
        player.pauseVideo();
      } catch {
        // ignore pause failure
      }
      setYtPlaying(false);
    }
  }, [currentScreen, ytReady]);

  // Transition softly to the final Proposal screen while the closing section of the song keeps playing
  useEffect(() => {
    if (currentScreen !== SCREEN_INDEX.VIDEO || !ytPlaying) return;
    const poller = window.setInterval(() => {
      const player = ytPlayerRef.current;
      if (!player) return;
      try {
        const duration = player.getDuration();
        const current = player.getCurrentTime();
        const leadOutSec = duration > 30 ? 20 : 2.5;
        if (duration > 10 && current >= duration - leadOutSec) {
          navigateTo(SCREEN_INDEX.PROPOSAL);
        }
      } catch {
        // ignore polling error
      }
    }, 1000);

    return () => window.clearInterval(poller);
  }, [currentScreen, ytPlaying, navigateTo]);

  const handleManualVideoPlay = useCallback(() => {
    const player = ytPlayerRef.current;
    if (!player) return;
    try {
      player.unMute();
      player.playVideo();
    } catch {
      // ignore error
    }
  }, []);

  const renderScreen = (index: number) => {
    switch (index) {
      case SCREEN_INDEX.LOCKSCREEN:
        return <LockScreen onUnlock={handleUnlock} />;
      case SCREEN_INDEX.MESSENGER:
        return (
          <MessengerScreen
            isActive={currentScreen === SCREEN_INDEX.MESSENGER}
            onAudioInteract={handleMessengerAudioInteract}
            preloadedAudioUrl={preloadedAudioUrl}
          />
        );
      case SCREEN_INDEX.REVEAL:
        return (
          <RevealScreen
            revealed={revealOpened}
            onReveal={() => setRevealOpened(true)}
          />
        );
      case SCREEN_INDEX.SOLAR_SYSTEM:
        return <SolarSystemScreen />;
      case SCREEN_INDEX.WEATHER_JOURNEY:
        return (
          <WeatherJourneyScreen
            isActive={currentScreen === SCREEN_INDEX.WEATHER_JOURNEY}
            stageIndex={weatherStage}
            onStageChange={setWeatherStage}
            onFinalReadyChange={setWeatherFinalReady}
          />
        );
      case SCREEN_INDEX.LETTER:
        return (
          <LetterScreen
            opened={letterOpened}
            onOpen={() => setLetterOpened(true)}
          />
        );
      case SCREEN_INDEX.VIDEO:
        return (
          <VideoScreen
            isActive={currentScreen === SCREEN_INDEX.VIDEO}
            isReady={ytReady}
            isPlaying={ytPlaying}
            onManualPlay={handleManualVideoPlay}
            onSkipToProposal={() => navigateTo(SCREEN_INDEX.PROPOSAL)}
          />
        );
      case SCREEN_INDEX.PROPOSAL:
        return <ProposalScreen />;
      default:
        return null;
    }
  };

  const isVideoScreen = currentScreen === SCREEN_INDEX.VIDEO;
  const showPrevButton =
    currentScreen > SCREEN_INDEX.MESSENGER && !isVideoScreen;
  const showNextButton =
    currentScreen > SCREEN_INDEX.LOCKSCREEN &&
    currentScreen < TOTAL_SCREENS - 1 &&
    !isVideoScreen &&
    nextReady;
  const mountNavigation = currentScreen > SCREEN_INDEX.LOCKSCREEN && !isVideoScreen;

  return (
    <main
      className="relative h-dvh w-full overflow-hidden bg-[#140921]"
      data-screen-index={currentScreen}
    >
      {/* Preloaded YouTube player kept invisibly mounted so audio plays seamlessly through Screen 6 and Screen 7 */}
      <div
        className="pointer-events-none fixed inset-0 -z-10 flex items-center justify-center bg-black opacity-0"
        aria-hidden="true"
      >
        <div
          ref={ytMountRef}
          className="h-full w-full"
          style={{ maxWidth: '100vw', maxHeight: '100dvh' }}
        />
      </div>

      {/* Exiting screen drifting away with the wind */}
      {exitingScreen !== null && exitingScreen !== currentScreen && (
        <div
          key={`exit-${exitingScreen}`}
          className={`pointer-events-none fixed inset-0 z-10 ${
            direction === 'next' ? 'wind-exit-next' : 'wind-exit-prev'
          }`}
        >
          {renderScreen(exitingScreen)}
        </div>
      )}

      {/* Active screen drifting softly in */}
      <div
        key={`active-${currentScreen}`}
        className={`fixed inset-0 z-15 ${
          exitingScreen !== null
            ? direction === 'next'
              ? 'wind-enter-next'
              : 'wind-enter-prev'
            : ''
        }`}
      >
        <div className="pointer-events-auto h-full w-full">
          {renderScreen(currentScreen)}
        </div>
      </div>

      {/* Contextual interactive navigation arrows */}
      {mountNavigation && (
        <nav
          aria-label="Navegación entre pantallas"
          className="pointer-events-none fixed inset-x-0 bottom-5 z-40 flex items-center justify-between px-5"
        >
          <button
            type="button"
            onClick={goPrev}
            disabled={!showPrevButton}
            aria-hidden={!showPrevButton}
            aria-label="Pantalla anterior"
            tabIndex={showPrevButton ? 0 : -1}
            className={`flex h-12 w-12 items-center justify-center rounded-full border border-[#fcf8f0]/25 bg-[#1b0c2e]/62 text-[#fcf8f0] backdrop-blur-md transition-all duration-700 hover:border-[#f6ce68]/60 hover:bg-[#2a1246]/82 active:scale-95 focus-visible:outline-2 focus-visible:outline-[#f6ce68] ${
              showPrevButton
                ? 'pointer-events-auto translate-y-0 opacity-100'
                : 'pointer-events-none translate-y-3 opacity-0'
            }`}
          >
            <ChevronLeft className="h-5 w-5" />
          </button>

          <button
            type="button"
            onClick={goNext}
            disabled={!showNextButton}
            aria-hidden={!showNextButton}
            aria-label="Siguiente pantalla"
            tabIndex={showNextButton ? 0 : -1}
            className={`flex h-12 w-12 items-center justify-center rounded-full border border-[#f6ce68]/50 bg-[#2a1246]/76 text-[#f6ce68] shadow-[0_6px_24px_rgba(20,9,33,0.45)] backdrop-blur-md transition-all duration-700 hover:border-[#f6ce68]/90 hover:bg-[#3c1a63]/88 active:scale-95 focus-visible:outline-2 focus-visible:outline-[#f6ce68] ${
              showNextButton
                ? 'pointer-events-auto translate-y-0 opacity-100'
                : 'pointer-events-none translate-y-3 opacity-0'
            }`}
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </nav>
      )}
    </main>
  );
}
