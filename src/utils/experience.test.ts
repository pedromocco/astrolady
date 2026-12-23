import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildWhatsAppUrl,
  clampScreenIndex,
  computeAudioMixForScreen,
  computeDodgePosition,
  formatAudioTime,
  isPinDigitCorrect,
  LOCKSCREEN_ERROR_HINT,
  MEDIA_ASSETS,
  PROPOSAL_ACCEPTED_TEXT,
  PROPOSAL_TEXT,
  SCREEN_INDEX,
  SOLAR_MESSAGES,
  TOTAL_SCREENS,
  validatePin,
  WEATHER_STAGES,
} from './experience';

test('validatePin accepts 050622 and returns exact updated hint on wrong code', () => {
  assert.deepEqual(validatePin('050622'), { valid: true, hint: null });
  const wrong = validatePin('123456');
  assert.equal(wrong.valid, false);
  assert.equal(wrong.hint, LOCKSCREEN_ERROR_HINT);
  assert.equal(
    wrong.hint,
    '¿Cual fue la fecha en el que conociste un ser de <<Otro planeta>>?'
  );
});

test('isPinDigitCorrect matches sequential digits of 050622 only', () => {
  assert.equal(isPinDigitCorrect('', '0'), true);
  assert.equal(isPinDigitCorrect('', '5'), false);
  assert.equal(isPinDigitCorrect('0', '5'), true);
  assert.equal(isPinDigitCorrect('05062', '2'), true);
  assert.equal(isPinDigitCorrect('05062', '9'), false);
  assert.equal(isPinDigitCorrect('9', '5'), false);
  assert.equal(isPinDigitCorrect('050622', '0'), false);
});

test('clampScreenIndex keeps navigation inside the 8 requested screens', () => {
  assert.equal(TOTAL_SCREENS, 8);
  assert.equal(clampScreenIndex(-3), 0);
  assert.equal(clampScreenIndex(0), 0);
  assert.equal(clampScreenIndex(4), 4);
  assert.equal(clampScreenIndex(12), 7);
});

test('computeAudioMixForScreen increases gain & filter cutoff, decreases reverb, then mutes for video', () => {
  const s0 = computeAudioMixForScreen(0);
  const s2 = computeAudioMixForScreen(2);
  const s5 = computeAudioMixForScreen(SCREEN_INDEX.LETTER);
  const s6 = computeAudioMixForScreen(SCREEN_INDEX.VIDEO);
  const s7 = computeAudioMixForScreen(SCREEN_INDEX.PROPOSAL);

  assert.ok(s0.gain >= 0.15);
  assert.ok(s5.gain >= 0.45);
  assert.ok(s0.gain < s2.gain && s2.gain < s5.gain);
  assert.ok(s0.filterHz < s2.filterHz && s2.filterHz < s5.filterHz);
  assert.ok(s0.reverbWet > s2.reverbWet && s2.reverbWet > s5.reverbWet);

  assert.equal(s6.gain, 0);
  assert.equal(s6.reverbWet, 0);
  assert.equal(s7.gain, 0);
});

test('computeDodgePosition moves button meaningfully within bounds', () => {
  const next = computeDodgePosition({ x: 0, y: 0 }, 110, 90, () => 0.92);
  assert.ok(Math.abs(next.x) <= 110);
  assert.ok(Math.abs(next.y) <= 90);
  assert.ok(Math.hypot(next.x, next.y) > 40);
});

test('exact content counts, proposal text, solar messages, and uploaded media paths match specification', () => {
  assert.equal(SOLAR_MESSAGES.length, 6);
  assert.equal(SOLAR_MESSAGES[0], 'Fuiste la primera en demostrarme amor inocente');
  assert.equal(
    SOLAR_MESSAGES[5],
    'No siempre fui bueno con las palabras, pero exactamente en este momento, mataría por volver a sentirte conmigo durmiendo debajo de las sábanas'
  );
  assert.equal(WEATHER_STAGES.length, 5);
  const expectedWaUrl = `https://wa.me/584141857541?text=${encodeURIComponent(
    'Había hecho esto antes de haber tomado mi decisión.\n\nJoseris, tu tiempo es tuyo; y mi cariño también. Si algún día decides amar, espero que me encuentres.'
  )}`;
  assert.equal(buildWhatsAppUrl(), expectedWaUrl);
  assert.equal(buildWhatsAppUrl('584141857541', ''), 'https://wa.me/584141857541');
  assert.equal(
    PROPOSAL_TEXT,
    'Dejemos el pasado atrás… ¿Quieres un 2027 donde solamente seamos tú y yo?'
  );
  assert.equal(PROPOSAL_ACCEPTED_TEXT, 'Sabia que dirias que si ❤️');
  assert.equal(MEDIA_ASSETS.pedroAvatar, '/assets/aistudio/foto_de_perfil_pantalla_1_0a6907b2.jpg');
  assert.equal(MEDIA_ASSETS.ganasRemixAudio, '/assets/aistudio/Ganas_remix_c37d4a8d.mp3');
  assert.equal(MEDIA_ASSETS.intenseLoveMemory, '/assets/aistudio/Beso_b382d7c8.jpg');
  assert.equal(MEDIA_ASSETS.collarBg, '/assets/aistudio/Collar_3648cec8.jpg');
  assert.equal(MEDIA_ASSETS.juntosBg, '/assets/aistudio/Juntos_a5c037dd.jpg');
  assert.equal(MEDIA_ASSETS.mordidaBg, '/assets/aistudio/Mordida_1fdc1e96.jpg');
  assert.equal(MEDIA_ASSETS.motoFinal, '/assets/aistudio/Moto_c6ff3169.jpg');
  assert.equal(formatAudioTime(28), '0:28');
  assert.equal(formatAudioTime(65), '1:05');
});
