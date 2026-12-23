export const LOCKSCREEN_PIN = '050622';
export const LOCKSCREEN_ERROR_HINT =
  '¿Cual fue la fecha en el que conociste un ser de <<Otro planeta>>?';
export const PROPOSAL_ACCEPTED_TEXT = 'Sabia que dirias que si ❤️';

export const WHATSAPP_PHONE = '584141857541';
export const YOUTUBE_VIDEO_ID = 'yGhUD1dKb-I';

export const TOTAL_SCREENS = 8;

export const SCREEN_INDEX = {
  LOCKSCREEN: 0,
  MESSENGER: 1,
  REVEAL: 2,
  SOLAR_SYSTEM: 3,
  WEATHER_JOURNEY: 4,
  LETTER: 5,
  VIDEO: 6,
  PROPOSAL: 7,
} as const;

export const MEDIA_ASSETS = {
  lockscreenBg: '/src/assets/images/lockscreen_romantic_bg_1797780576998.jpg',
  pedroAvatar: '/assets/aistudio/foto_de_perfil_pantalla_1_0a6907b2.jpg',
  ganasRemixAudio: '/assets/aistudio/Ganas_remix_c37d4a8d.mp3',
  intenseLoveMemory: '/assets/aistudio/Beso_b382d7c8.jpg',
  collarBg: '/assets/aistudio/Collar_3648cec8.jpg',
  juntosBg: '/assets/aistudio/Juntos_a5c037dd.jpg',
  mordidaBg: '/assets/aistudio/Mordida_1fdc1e96.jpg',
  moonBeachNight: '/src/assets/images/moon_beach_night_1797780578031.jpg',
  romanticSunrise: '/src/assets/images/romantic_sunrise_horizon_1797780578794.jpg',
  motoFinal: '/assets/aistudio/Moto_c6ff3169.jpg',
} as const;

export const SOLAR_MESSAGES = [
  'Fuiste la primera en demostrarme amor inocente',
  'Realmente sentí que me amaste con todas tus fuerzas',
  'Eres el dominio de mi hipocampo entero',
  'Aún te tengo en mis brazos y verte dormida en mi pecho',
  'Tengo tatuado como asoman tus frenillos cuando entreabres los labios',
  'No siempre fui bueno con las palabras, pero exactamente en este momento, mataría por volver a sentirte conmigo durmiendo debajo de las sábanas',
] as const;

export interface WeatherStage {
  id: number;
  mood: 'rain' | 'moon' | 'sunrise' | 'sun';
  message: string;
  durationMs: number;
}

export const WEATHER_STAGES: readonly WeatherStage[] = [
  {
    id: 0,
    mood: 'rain',
    message: 'No sabía lo que tenía…',
    durationMs: 5000,
  },
  {
    id: 1,
    mood: 'rain',
    message: 'Tuve tantas ganas de cortarme las manos, porque te dejé ir…',
    durationMs: 6500,
  },
  {
    id: 2,
    mood: 'moon',
    message:
      'El dolor causado sé que jamás se borrará… Me di cuenta tan tarde que eras todo lo que quería',
    durationMs: 7500,
  },
  {
    id: 3,
    mood: 'sunrise',
    message:
      'Siempre estuve seguro que estabas destinada a la grandeza y que eras capaz de lograr cualquier cosa que te propondrías. Lo recuerdas?',
    durationMs: 8000,
  },
  {
    id: 4,
    mood: 'sun',
    message:
      'A pesar de todo, lograste brillar otra vez. Te vi como poco a poco volvías a brillar.',
    durationMs: 7000,
  },
] as const;

export const LETTER_TEXT =
  'Tal vez no sea tan fácil para ti dejar el pasado atrás, pero quiero que mires hacia adelante conmigo porque para mí 2027 quiero que estés a mi lado. Te daré la paciencia que necesitas, la ternura y el cariño que te calentará y el amor tan puro que te arropará el corazón y te protegerá. Haberte conocido fue una de las experiencias más intensas que he tenido y realmente amarte es un privilegio para mí. Puedes decir lo que quieras de ti pero para mí no te hace falta más nada. Te amo un mundo y me siento muy enamorado de ti';

export const PROPOSAL_TEXT =
  'Dejemos el pasado atrás… ¿Quieres un 2027 donde solamente seamos tú y yo?';

export interface PinCheckResult {
  valid: boolean;
  hint: string | null;
}

export function validatePin(input: string): PinCheckResult {
  if (input === LOCKSCREEN_PIN) {
    return { valid: true, hint: null };
  }
  return { valid: false, hint: LOCKSCREEN_ERROR_HINT };
}

export function isPinDigitCorrect(currentPin: string, nextDigit: string): boolean {
  if (currentPin.length >= LOCKSCREEN_PIN.length) return false;
  return (
    LOCKSCREEN_PIN.startsWith(currentPin) &&
    LOCKSCREEN_PIN[currentPin.length] === nextDigit
  );
}

export function clampScreenIndex(index: number): number {
  if (index < 0) return 0;
  if (index >= TOTAL_SCREENS) return TOTAL_SCREENS - 1;
  return Math.floor(index);
}

export interface AudioMixParams {
  gain: number;
  filterHz: number;
  reverbWet: number;
  dryGain: number;
}

/**
 * Progressive mixing curve from Screen 0 (quiet, muffled, drenched in reverb)
 * to Screen 5 (brighter, closer, fuller volume), then completely silent from
 * Screen 6 (YouTube video) onward.
 */
export function computeAudioMixForScreen(screenIndex: number): AudioMixParams {
  if (screenIndex >= SCREEN_INDEX.VIDEO) {
    return {
      gain: 0,
      filterHz: 2400,
      reverbWet: 0,
      dryGain: 0,
    };
  }

  const clamped = Math.max(0, Math.min(SCREEN_INDEX.LETTER, screenIndex));
  const progress = clamped / SCREEN_INDEX.LETTER; // 0 .. 1

  const gain = Number((0.16 + progress * 0.30).toFixed(3));
  const filterHz = Math.round(420 + Math.pow(progress, 1.35) * 7400);
  const reverbWet = Number((0.86 - progress * 0.68).toFixed(3));
  const dryGain = Number((0.32 + progress * 0.64).toFixed(3));

  return { gain, filterHz, reverbWet, dryGain };
}

export interface Point2D {
  x: number;
  y: number;
}

/**
 * Computes a safe new offset for the dodging "No" button inside a container
 * so it remains clearly visible and moves substantially away from its last spot.
 */
export function computeDodgePosition(
  current: Point2D,
  maxOffsetX: number,
  maxOffsetY: number,
  rng: () => number = Math.random
): Point2D {
  const safeX = Math.max(24, maxOffsetX);
  const safeY = Math.max(24, maxOffsetY);

  let best: Point2D = { x: -current.x * 0.7, y: -current.y * 0.7 };
  let bestDist = 0;

  for (let i = 0; i < 8; i++) {
    const candidateX = Math.round((rng() * 2 - 1) * safeX);
    const candidateY = Math.round((rng() * 2 - 1) * safeY);
    const dist = Math.hypot(candidateX - current.x, candidateY - current.y);
    if (dist > bestDist) {
      bestDist = dist;
      best = { x: candidateX, y: candidateY };
    }
    if (dist >= Math.min(safeX, safeY) * 0.9) {
      return { x: candidateX, y: candidateY };
    }
  }

  return best;
}

export const WHATSAPP_MESSAGE =
  'Había hecho esto antes de haber tomado mi decisión.\n\nJoseris, tu tiempo es tuyo; y mi cariño también. Si algún día decides amar, espero que me encuentres.';

export function buildWhatsAppUrl(
  phone: string = WHATSAPP_PHONE,
  message: string = WHATSAPP_MESSAGE
): string {
  const digits = phone.replace(/[^\d]/g, '');
  const trimmed = message.trim();
  if (!trimmed) {
    return `https://wa.me/${digits}`;
  }
  return `https://wa.me/${digits}?text=${encodeURIComponent(trimmed)}`;
}

export function formatAudioTime(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}
