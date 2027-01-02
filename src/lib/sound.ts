import { getProgress } from "@/lib/storage";

type WebkitWindow = Window & {
  webkitAudioContext?: typeof AudioContext;
};

let audioCtx: AudioContext | null = null;
let cachedSpanishVoice: SpeechSynthesisVoice | null = null;
let voiceListenerRegistered = false;

function canPlaySfx(): boolean {
  const p = getProgress();
  return !p.muted && p.sfxEnabled;
}

function canSpeak(): boolean {
  const p = getProgress();
  return !p.muted && p.voiceEnabled;
}

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;

  if (!audioCtx) {
    const AudioCtxClass =
      window.AudioContext || (window as WebkitWindow).webkitAudioContext;
    if (!AudioCtxClass) return null;
    try {
      audioCtx = new AudioCtxClass();
    } catch {
      return null;
    }
  }

  if (audioCtx.state === "suspended") {
    void audioCtx.resume().catch(() => undefined);
  }

  return audioCtx;
}

function playTone(
  frequency: number,
  duration: number,
  options: {
    type?: OscillatorType;
    volume?: number;
    delay?: number;
    endFrequency?: number;
  } = {}
): void {
  if (!canPlaySfx()) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const {
    type = "sine",
    volume = 0.22,
    delay = 0,
    endFrequency,
  } = options;

  const startTime = ctx.currentTime + delay;
  const endTime = startTime + duration;

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(frequency, startTime);
  if (endFrequency !== undefined) {
    osc.frequency.exponentialRampToValueAtTime(
      Math.max(40, endFrequency),
      endTime
    );
  }

  gain.gain.setValueAtTime(0.0001, startTime);
  gain.gain.linearRampToValueAtTime(volume, startTime + Math.min(0.02, duration * 0.25));
  gain.gain.exponentialRampToValueAtTime(0.0001, endTime);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(startTime);
  osc.stop(endTime + 0.02);
}

/** Sonido alegre y suave al pulsar un botón */
export function playTap(): void {
  playTone(523.25, 0.09, { type: "triangle", volume: 0.2, endFrequency: 659.25 });
}

/** Sonido mágico al voltear una carta */
export function playFlip(): void {
  playTone(392, 0.1, { type: "sine", volume: 0.18, endFrequency: 587.33 });
}

/** Explosión divertida de burbuja */
export function playPop(): void {
  playTone(320, 0.09, { type: "sine", volume: 0.25, endFrequency: 960 });
  playTone(740, 0.07, { type: "triangle", volume: 0.14, delay: 0.05, endFrequency: 1120 });
}

/** Arpegio alegre al acertar una pareja o burbuja */
export function playSuccess(): void {
  const notes = [523.25, 659.25, 783.99, 1046.5];
  notes.forEach((freq, idx) => {
    playTone(freq, 0.18, {
      type: "triangle",
      volume: 0.2,
      delay: idx * 0.075,
    });
  });
}

/** Fanfarria musical al completar un tablero o reto */
export function playVictory(): void {
  const melody: Array<{ freq: number; delay: number; duration: number }> = [
    { freq: 523.25, delay: 0, duration: 0.14 },
    { freq: 659.25, delay: 0.12, duration: 0.14 },
    { freq: 783.99, delay: 0.24, duration: 0.14 },
    { freq: 1046.5, delay: 0.36, duration: 0.28 },
    { freq: 783.99, delay: 0.56, duration: 0.12 },
    { freq: 1046.5, delay: 0.68, duration: 0.42 },
  ];
  melody.forEach((note) => {
    playTone(note.freq, note.duration, {
      type: "triangle",
      volume: 0.22,
      delay: note.delay,
    });
  });
}

/** Sonido suave, amable y cero frustrante al intentar otra vez */
export function playGentleTryAgain(): void {
  playTone(330, 0.14, { type: "sine", volume: 0.15, endFrequency: 262 });
}

/** Sonido divertido de borrado de pizarra */
export function playErase(): void {
  playTone(620, 0.18, { type: "sine", volume: 0.18, endFrequency: 210 });
}

/** Nota musical pentatónica al seleccionar un color en la pizarra */
export function playColorNote(index: number): void {
  const scale = [
    261.63, // Do
    293.66, // Re
    329.63, // Mi
    392.0,  // Sol
    440.0,  // La
    523.25, // Do5
    587.33, // Re5
    659.25, // Mi5
    783.99, // Sol5
  ];
  const freq = scale[Math.abs(index) % scale.length];
  playTone(freq, 0.22, { type: "triangle", volume: 0.2 });
}

/** Brillo mágico para modo arcoíris o recompensa de estrella */
export function playSparkle(): void {
  const freqs = [659.25, 880, 1174.66, 1567.98];
  freqs.forEach((freq, idx) => {
    playTone(freq, 0.14, {
      type: "sine",
      volume: 0.16,
      delay: idx * 0.055,
    });
  });
}

/** Nota cálida y cristalina tipo xilófono real (fundamental + armónico suave) */
export function playXylophoneNote(frequency: number): void {
  playTone(frequency, 0.48, {
    type: "sine",
    volume: 0.28,
  });
  playTone(frequency * 2, 0.18, {
    type: "triangle",
    volume: 0.1,
  });
  playTone(frequency * 3, 0.08, {
    type: "sine",
    volume: 0.05,
  });
}

/** Sonido realista de obturador de cámara (¡CLIC-CHAK!) */
export function playShutter(): void {
  if (!canPlaySfx()) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  // Primer clic mecánico
  playTone(1200, 0.035, { type: "square", volume: 0.12, endFrequency: 320 });
  // Segundo clic del cierre
  playTone(900, 0.045, {
    type: "triangle",
    volume: 0.16,
    delay: 0.055,
    endFrequency: 240,
  });

  // Pequeño soplo de ruido blanco para textura fotográfica
  try {
    const bufferSize = Math.floor(ctx.sampleRate * 0.06);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.35));
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.14, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.06);
    noise.connect(gain);
    gain.connect(ctx.destination);
    noise.start();
  } catch {
    // Ignore
  }
}

/** Pitido alegre para cuenta atrás 3, 2, 1... ¡PATATA! */
export function playCountdownBeep(isFinal = false): void {
  if (isFinal) {
    playTone(880, 0.22, { type: "triangle", volume: 0.24, endFrequency: 1174.66 });
  } else {
    playTone(587.33, 0.12, { type: "sine", volume: 0.2 });
  }
}

/** Doble pitido realista de enfoque automático de cámara (AF-LOCK) */
export function playFocusLock(): void {
  playTone(1760, 0.055, { type: "sine", volume: 0.11 });
  playTone(2093, 0.075, { type: "sine", volume: 0.11, delay: 0.075 });
}

/** Sonido crujiente al pegar una pegatina de vinilo sobre una foto */
export function playStickerStamp(): void {
  playTone(440, 0.07, { type: "triangle", volume: 0.2, endFrequency: 780 });
  playTone(987.77, 0.09, { type: "sine", volume: 0.14, delay: 0.045 });
}

/** Sonido divertido de morder / comer (ñam ñam) para el unicornio */
export function playMunch(): void {
  playTone(340, 0.07, { type: "triangle", volume: 0.22, endFrequency: 210 });
  playTone(420, 0.07, { type: "triangle", volume: 0.2, delay: 0.11, endFrequency: 240 });
  playTone(520, 0.08, { type: "sine", volume: 0.18, delay: 0.22, endFrequency: 660 });
}

/** Nana suave tipo cajita de música para dormir al unicornio */
export function playLullaby(): void {
  const notes = [523.25, 659.25, 783.99, 659.25, 587.33, 523.25];
  notes.forEach((freq, idx) => {
    playTone(freq, 0.36, {
      type: "sine",
      volume: 0.14,
      delay: idx * 0.22,
    });
  });
}

/** Arpa mágica ascendente al acariciar o transformar al unicornio */
export function playUnicornMagic(): void {
  const harp = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1318.5];
  harp.forEach((freq, idx) => {
    playTone(freq, 0.24, {
      type: "sine",
      volume: 0.14,
      delay: idx * 0.045,
    });
  });
}

/** Sonido cristalino suave al trazar un bloque o rampa de hielo */
export function playIceDraw(): void {
  playTone(698.46, 0.08, { type: "sine", volume: 0.14, endFrequency: 880 });
  playTone(1046.5, 0.09, { type: "triangle", volume: 0.09, delay: 0.04 });
}

/** Sonido elástico divertido al rebotar una bola de nieve */
export function playSnowBounce(): void {
  playTone(260, 0.16, { type: "sine", volume: 0.22, endFrequency: 620 });
}

/** Acorde mágico invernal al unir dos bolas de nieve */
export function playSnowMerge(): void {
  const notes = [587.33, 739.99, 880, 1174.66];
  notes.forEach((freq, idx) => {
    playTone(freq, 0.22, {
      type: "sine",
      volume: 0.18,
      delay: idx * 0.055,
    });
  });
}

function pickBestSpanishVoice(): SpeechSynthesisVoice | null {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) {
    return null;
  }

  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return null;

  const esES = voices.filter((v) => v.lang.toLowerCase().startsWith("es-es"));
  const anyEs = voices.filter((v) => v.lang.toLowerCase().startsWith("es"));
  const pool = esES.length > 0 ? esES : anyEs;

  if (!pool.length) return null;

  const preferredKeywords = ["google", "monica", "mónica", "helena", "elena", "jorge", "lucia", "lucía", "natural"];
  for (const kw of preferredKeywords) {
    const match = pool.find((v) => v.name.toLowerCase().includes(kw));
    if (match) return match;
  }

  return pool[0];
}

function ensureVoiceLoaded(): void {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
  cachedSpanishVoice = pickBestSpanishVoice();

  if (!voiceListenerRegistered) {
    voiceListenerRegistered = true;
    window.speechSynthesis.addEventListener?.("voiceschanged", () => {
      cachedSpanishVoice = pickBestSpanishVoice();
    });
  }
}

/** Detiene cualquier locución en curso */
export function stopSpeaking(): void {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
  try {
    window.speechSynthesis.cancel();
  } catch {
    // Ignore
  }
}

/**
 * Garantiza que el nombre "Dani" aparezca como máximo una vez en cada frase hablada,
 * eliminando cualquier repetición adicional junto con su coma o espacio adyacente.
 */
function deduplicateDaniName(text: string): string {
  let seen = false;
  const cleaned = text.replace(
    /(?:,\s*|\s+)?\bDani\b(?:\s*,)?/gi,
    (match) => {
      if (!seen) {
        seen = true;
        return match;
      }
      const hasLeadingComma = match.trimStart().startsWith(",");
      const hasTrailingComma = match.trimEnd().endsWith(",");
      if (hasLeadingComma && hasTrailingComma) return ",";
      return "";
    }
  );
  return cleaned
    .replace(/\s+([!¡?¿.,;:])/g, "$1")
    .replace(/([¡¿])\s+/g, "$1")
    .replace(/\s{2,}/g, " ")
    .trim();
}

/**
 * Lee en voz alta una palabra o frase en español (es-ES)
 * optimizada para niños de 4 años (ritmo claro y tono alegre).
 */
export function speak(
  text: string,
  options: {
    interrupt?: boolean;
    rate?: number;
    pitch?: number;
  } = {}
): void {
  if (!canSpeak()) return;
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return;

  const normalizedText = deduplicateDaniName(text);
  if (!normalizedText) return;

  const { interrupt = true, rate = 0.94, pitch = 1.08 } = options;

  try {
    ensureVoiceLoaded();

    if (interrupt) {
      window.speechSynthesis.cancel();
    }

    const utterance = new SpeechSynthesisUtterance(normalizedText);
    utterance.lang = "es-ES";
    utterance.rate = rate;
    utterance.pitch = pitch;
    utterance.volume = 1;

    if (cachedSpanishVoice) {
      utterance.voice = cachedSpanishVoice;
    }

    window.speechSynthesis.speak(utterance);
  } catch {
    // Gracefully ignore synthesis errors on unsupported browsers
  }
}

const DANI_GREETINGS = [
  "¡Hola Dani! ¿A qué jugamos hoy?",
  "¡Hola Dani, campeón! ¡Elige tu juego favorito!",
  "¡Vamos Dani! ¡A conseguir muchas estrellas!",
  "¡Qué alegría verte, Dani! ¿Jugamos?",
];

const DANI_VICTORY_PHRASES = [
  (level: number) => `¡Bravo, Dani! ¡Has superado el nivel ${level}!`,
  (level: number) => `¡Eres un campeón, Dani! ¡Nivel ${level} conseguido!`,
  (level: number) => `¡Qué bien lo has hecho, Dani! ¡Nivel ${level} completado!`,
  (level: number) => `¡Fantástico, Dani! ¡Superaste el nivel ${level}!`,
];

/** Saludo aleatorio y cariñoso llamando a Dani por su nombre */
export function speakDaniGreeting(): void {
  const phrase =
    DANI_GREETINGS[Math.floor(Math.random() * DANI_GREETINGS.length)];
  speak(phrase);
}

/** Celebración por voz con el nombre de Dani al completar un nivel */
export function speakDaniLevelWin(
  level: number,
  extra?: string,
  totalLevels = 1000
): void {
  if (level >= totalLevels) {
    speak("¡Súper campeón, Dani! ¡Has completado los mil niveles! ¡Bravo!");
    return;
  }
  if (level % 100 === 0) {
    speak(`¡Súper logro, Dani! ¡Has completado el capítulo ${level / 100}! ¡Eres increíble!`);
    return;
  }
  if (level % 10 === 0) {
    speak(`¡Increíble, Dani! ¡Has completado el mundo ${level / 10}! ¡Eres un campeón!`);
    return;
  }
  const builder =
    DANI_VICTORY_PHRASES[level % DANI_VICTORY_PHRASES.length];
  const base = builder(level);
  speak(extra ? `${extra} ${base}` : base);
}
