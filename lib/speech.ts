"use client";

// Ses katmanı: konuşmayı metne çevirme (STT) ve metni seslendirme (TTS).
// Demoda tarayıcının Web Speech API'si kullanılır. 3–4 yaş konuşmasında kalite
// yetmezse yalnızca bu dosyanın içi harici bir ses servisine çevrilir; sohbet
// ekranı aynı arayüzü kullanmaya devam eder.

// stop(): "konuşmam bitti" — o ana kadar duyulan gönderilir.
// abort(): iptal — hiçbir şey gönderilmez (ekrandan çıkış, dil değişimi).
export type Listener = { stop: () => void; abort: () => void };

export type ListenOptions = {
  lang: string;
  onResult: (text: string) => void;
  onEnd: () => void;
  onError: (reason: "not-allowed" | "no-speech" | "unsupported" | "other") => void;
};

// Web Speech API'nin TypeScript tanımları her ortamda yok; ihtiyacımız olan kadarı:
type RecognitionResultEvent = { results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal: boolean }> };
type RecognitionErrorEvent = { error: string };
type Recognition = {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  maxAlternatives: number;
  onresult: ((e: RecognitionResultEvent) => void) | null;
  onerror: ((e: RecognitionErrorEvent) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
};
type RecognitionCtor = new () => Recognition;

function recognitionCtor(): RecognitionCtor | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as { SpeechRecognition?: RecognitionCtor; webkitSpeechRecognition?: RecognitionCtor };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

export function speechSupport() {
  return {
    listen: recognitionCtor() !== null,
    speak: typeof window !== "undefined" && "speechSynthesis" in window,
  };
}

// Çocuğu bir kez dinler; cümle bitince onResult çağrılır.
export function listen(opts: ListenOptions): Listener {
  const Ctor = recognitionCtor();
  if (!Ctor) {
    opts.onError("unsupported");
    opts.onEnd();
    return { stop: () => {}, abort: () => {} };
  }
  const rec = new Ctor();
  rec.lang = opts.lang;
  rec.interimResults = false;
  rec.continuous = false;
  rec.maxAlternatives = 1;

  let delivered = false;
  let aborted = false;
  rec.onresult = (e) => {
    if (aborted) return;
    const parts: string[] = [];
    for (let i = 0; i < e.results.length; i++) parts.push(e.results[i][0]?.transcript ?? "");
    const text = parts.join(" ").trim();
    if (text && !delivered) {
      delivered = true;
      opts.onResult(text);
    }
  };
  rec.onerror = (e) => {
    if (aborted) return;
    const reason =
      e.error === "not-allowed" || e.error === "service-not-allowed"
        ? "not-allowed"
        : e.error === "no-speech"
          ? "no-speech"
          : "other";
    opts.onError(reason);
  };
  rec.onend = () => opts.onEnd();

  try {
    rec.start();
  } catch {
    opts.onError("other");
    opts.onEnd();
  }
  return {
    stop: () => rec.stop(),
    abort: () => {
      aborted = true;
      try {
        rec.abort();
      } catch {
        // zaten kapanmış
      }
    },
  };
}

// iPhone Safari sesi yalnızca bir dokunuşun içinde başlatılan konuşmayla açar.
// Dokunuş anında boş ve sessiz bir cümle okutarak sonraki (beklemeli) cevapların
// çalmasını sağlar.
export function unlockSpeech() {
  if (!speechSupport().speak) return;
  const u = new SpeechSynthesisUtterance(" ");
  u.volume = 0;
  window.speechSynthesis.speak(u);
}

function pickVoice(lang: string): SpeechSynthesisVoice | undefined {
  const voices = window.speechSynthesis.getVoices();
  const base = lang.slice(0, 2).toLowerCase();
  return (
    voices.find((v) => v.lang.toLowerCase() === lang.toLowerCase()) ??
    voices.find((v) => v.lang.toLowerCase().startsWith(base))
  );
}

// Metni sesli okur; bitince (ya da hata olursa) onEnd çağrılır.
export function speak(text: string, lang: string, onEnd: () => void) {
  if (!speechSupport().speak) {
    onEnd();
    return;
  }
  const synth = window.speechSynthesis;
  synth.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = lang;
  const voice = pickVoice(lang);
  if (voice) u.voice = voice;
  u.rate = 0.95; // çocuk için biraz yavaş
  u.pitch = 1.15; // biraz daha tatlı/ince
  let done = false;
  const finish = () => {
    if (!done) {
      done = true;
      onEnd();
    }
  };
  u.onend = finish;
  u.onerror = finish;
  synth.speak(u);
}

export function stopSpeaking() {
  if (speechSupport().speak) window.speechSynthesis.cancel();
}
