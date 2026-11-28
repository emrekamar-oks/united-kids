"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { CHAT_LANGUAGES, type ChatLanguageKey, type LanguageKey } from "@/lib/content";
import { listen, speak, speechSupport, stopSpeaking, type Listener } from "@/lib/speech";
import { TimeRing } from "../time-ring";
import { useScreenTimer } from "../use-screen-timer";
import { sendChildMessage, startChat, type ChatResponse } from "./actions";
import { BabyAvatar, type AvatarState } from "./baby-avatar";

type Phase = "start" | "idle" | "listening" | "thinking" | "speaking";

const noSubscribe = () => () => {};

const NOT_HEARD: Record<ChatLanguageKey, string> = {
  tr: "Seni tam duyamadım. Bir daha söyler misin?",
  en: "I didn't hear you well. Can you say it again?",
  fr: "Je n'ai pas bien entendu. Tu peux répéter ?",
};

export function Chat({
  childId,
  friendName,
  remainingSec,
  dailyLimitMin,
  initialLang,
  homeLang,
}: {
  childId: string;
  friendName: string;
  remainingSec: number;
  dailyLimitMin: number;
  initialLang: ChatLanguageKey;
  homeLang: LanguageKey;
}) {
  const router = useRouter();
  const timer = useScreenTimer(childId, remainingSec, dailyLimitMin);
  const [lang, setLang] = useState<ChatLanguageKey>(initialLang);
  const speechLang = CHAT_LANGUAGES.find((l) => l.key === lang)!.speech;
  const homeHref = `/cocuk/${childId}?dil=${homeLang}`;
  const [phase, setPhase] = useState<Phase>("start");
  const [bubble, setBubble] = useState<string>("");
  const [hint, setHint] = useState<string>("");
  // Tarayıcı desteği yalnızca istemcide bilinir (sunucuda "destekleniyor" varsayılır).
  const canListen = useSyncExternalStore(
    noSubscribe,
    () => speechSupport().listen,
    () => true,
  );
  const supported = { listen: canListen };
  const listener = useRef<Listener | null>(null);

  // Sohbet ekranı açık ve görünürken geçen süre sayaçtan düşer.
  const { addUsage, flush } = timer;
  useEffect(() => {
    const id = setInterval(() => {
      if (document.visibilityState === "visible") addUsage(1);
    }, 1000);
    return () => clearInterval(id);
  }, [addUsage]);

  // Ekrandan çıkarken sesi ve mikrofonu kapat.
  useEffect(
    () => () => {
      listener.current?.stop();
      stopSpeaking();
    },
    [],
  );

  function say(text: string) {
    setBubble(text);
    setPhase("speaking");
    speak(text, speechLang, () => setPhase("idle"));
  }

  // Dil değişince sohbet yeni dilde baştan başlar (👋 ile selam).
  function changeLang(next: ChatLanguageKey) {
    if (next === lang) return;
    listener.current?.stop();
    stopSpeaking();
    setLang(next);
    setBubble("");
    setHint("");
    setPhase("start");
  }

  function handle(res: ChatResponse) {
    if ("expired" in res) {
      stopSpeaking();
      void flush().finally(() => router.replace(`/cocuk/${childId}/bitti`));
      return;
    }
    if ("error" in res) {
      say(NOT_HEARD[lang]);
      return;
    }
    say(res.reply);
  }

  async function begin() {
    setPhase("thinking");
    handle(await startChat(childId, lang));
  }

  function startListening() {
    if (timer.expired.current) return;
    stopSpeaking();
    setHint("");
    setPhase("listening");
    listener.current = listen({
      lang: speechLang,
      onResult: async (text) => {
        setPhase("thinking");
        handle(await sendChildMessage(childId, text, lang));
      },
      onError: (reason) => {
        if (reason === "not-allowed") setHint("Mikrofon izni gerekiyor. Bir büyüğünden izin vermesini iste.");
        else if (reason === "no-speech") setHint("Seni duyamadım, tekrar dokun ve konuş.");
        else if (reason === "unsupported") setHint("Bu tarayıcı konuşmayı anlamıyor.");
      },
      onEnd: () => setPhase((p) => (p === "listening" ? "idle" : p)),
    });
  }

  function onMic() {
    if (phase === "start") void begin();
    else if (phase === "listening") listener.current?.stop();
    else if (phase === "idle" || phase === "speaking") startListening();
  }

  const avatarState: AvatarState =
    phase === "listening" ? "listening" : phase === "thinking" ? "thinking" : phase === "speaking" ? "speaking" : "idle";

  const micLabel =
    phase === "start"
      ? `${friendName} ile tanış`
      : phase === "listening"
        ? "Dinliyorum…"
        : phase === "thinking"
          ? "Düşünüyor…"
          : "Konuşmak için dokun";

  return (
    <>
      <header className="home-top">
        <Link href={homeHref} className="icon-btn" aria-label="Geri">
          ←
        </Link>
        <h1 className="title" style={{ fontSize: 24 }}>{friendName}</h1>
        <TimeRing remainingSec={timer.remainingSec} limitMin={timer.limitMin} />
      </header>

      <nav className="lang-toggle lang-toggle-3" aria-label="Sohbet dili">
        {CHAT_LANGUAGES.map((l) => (
          <button
            key={l.key}
            className={l.key === lang ? "lang active" : "lang"}
            aria-pressed={l.key === lang}
            onClick={() => changeLang(l.key)}
            disabled={phase === "thinking"}
          >
            {l.label}
          </button>
        ))}
      </nav>

      <BabyAvatar state={avatarState} />

      <div className="bubble" aria-live="polite">
        {phase === "thinking" ? (
          <span className="bubble-dots" aria-label="Düşünüyor">
            <span />
            <span />
            <span />
          </span>
        ) : (
          bubble || (lang === "tr" ? `Merhaba! Ben ${friendName}.` : lang === "en" ? "Hello! I am Pitir." : "Bonjour ! Je suis Pitir.")
        )}
      </div>

      {!supported.listen && (
        <p className="error small" style={{ textAlign: "center" }}>
          Bu tarayıcı konuşmayı anlamıyor. Telefonda Safari ya da Chrome deneyin.
        </p>
      )}
      {hint && <p className="muted small" style={{ textAlign: "center" }}>{hint}</p>}

      <div className="mic-area">
        <button
          className={`mic-btn${phase === "listening" ? " listening" : ""}`}
          onClick={onMic}
          disabled={phase === "thinking" || (phase !== "start" && !supported.listen)}
          aria-label={micLabel}
        >
          {phase === "start" ? "👋" : "🎤"}
        </button>
        <span className="mic-label">{micLabel}</span>
      </div>

      <Link href={homeHref} className="btn btn-ghost btn-block">
        Sohbeti bitir
      </Link>
    </>
  );
}
