import { MEDIA_ASSETS } from './experience';

const IMAGE_URLS: readonly string[] = [
  MEDIA_ASSETS.lockscreenBg,
  MEDIA_ASSETS.pedroAvatar,
  MEDIA_ASSETS.intenseLoveMemory,
  MEDIA_ASSETS.collarBg,
  MEDIA_ASSETS.juntosBg,
  MEDIA_ASSETS.mordidaBg,
  MEDIA_ASSETS.moonBeachNight,
  MEDIA_ASSETS.romanticSunrise,
  MEDIA_ASSETS.motoFinal,
];

// Strong references prevent mobile browsers from evicting decoded bitmaps
const retainedImages: HTMLImageElement[] = [];
let imagesPreloaded = false;
let cachedAudioObjectUrl: string | null = null;
let audioFetchPromise: Promise<string | null> | null = null;

/**
 * Decodes every image in the experience ahead of time in the background
 * so screen transitions never hitch or flash unloaded photos.
 */
export function preloadAllImages(): Promise<void> {
  if (typeof window === 'undefined' || imagesPreloaded) {
    return Promise.resolve();
  }
  imagesPreloaded = true;

  const tasks = IMAGE_URLS.map((url) => {
    const img = new Image();
    img.decoding = 'async';
    img.referrerPolicy = 'no-referrer';
    img.src = url;
    retainedImages.push(img);

    if (typeof img.decode === 'function') {
      return img.decode().catch(() => {
        // Ignore individual decode errors so one image never blocks the rest
      });
    }
    return new Promise<void>((resolve) => {
      img.onload = () => resolve();
      img.onerror = () => resolve();
    });
  });

  return Promise.all(tasks).then(() => undefined);
}

/**
 * Fetches the Messenger MP3 into memory as a Blob object URL so playback
 * starts instantaneously when tapped without network buffering stalls.
 */
export function preloadRemixAudio(): Promise<string | null> {
  if (typeof window === 'undefined') {
    return Promise.resolve(null);
  }
  if (cachedAudioObjectUrl) {
    return Promise.resolve(cachedAudioObjectUrl);
  }
  if (audioFetchPromise) {
    return audioFetchPromise;
  }

  audioFetchPromise = fetch(MEDIA_ASSETS.ganasRemixAudio, { cache: 'force-cache' })
    .then((res) => {
      if (!res.ok) throw new Error('Audio preload failed');
      return res.blob();
    })
    .then((blob) => {
      const objectUrl = URL.createObjectURL(blob);
      cachedAudioObjectUrl = objectUrl;
      return objectUrl;
    })
    .catch(() => {
      // Fallback to direct URL if fetch fails or is cancelled
      return null;
    });

  return audioFetchPromise;
}

export function disposePreloadedAudio(): void {
  if (cachedAudioObjectUrl) {
    URL.revokeObjectURL(cachedAudioObjectUrl);
    cachedAudioObjectUrl = null;
    audioFetchPromise = null;
  }
}
