"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { listen, speak, speechSupport, stopSpeaking, type Listener } from "@/lib/speech";
import { TimeRing } from "../time-ring";
import { useScreenTimer } from "../use-screen-timer";
import { sendChildMessage, startChat, type ChatResponse } from "./actions";
import { BabyAvatar, type AvatarState } from "./baby-avatar";

const LANG = "tr-TR";

type Phase = "start" | "idle" | "listening" | "thinking" | "speaking";

export function Chat({
  childId,
  friendName,
  remainingSec,
  dailyLimitMin,
}: {
  childId: string;
  friendName: string;
  remainingSec: number;
  dailyLimitMin: number;
}) {
  const router = useRouter();
  const timer = useScreenTimer(childId, remainingSec, dailyLimitMin);
  const [phase, setPhase] = useState<Phase>("start");
  const [bubble, setBubble] = useState<string>("");
  const [hint, setHint] = useState<string>("");
  const [supported, setSupported] = useState({ listen: true, speak: true });
  const listener = useRef<Listener | null>(null);

  // Tarayıcı desteği yalnızca istemcide bilinir.
  useEffect(() => setSupported(speechSupport()), []);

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
    speak(text, LANG, () => setPhase("idle"));
  }

  function handle(res: ChatResponse) {
    if ("expired" in res) {
      stopSpeaking();
      void flush().finally(() => router.replace(`/cocuk/${childId}/bitti`));
      return;
    }
    if ("error" in res) {
      say("Seni tam duyamadım. Bir daha söyler misin?");
      return;
    }
    say(res.reply);
  }

  async function begin() {
    setPhase("thinking");
    handle(await startChat(childId));
  }

  function startListening() {
    if (timer.expired.current) return;
    stopSpeaking();
    setHint("");
    setPhase("listening");
    listener.current = listen({
      lang: LANG,
      onResult: async (text) => {
        setPhase("thinking");
        handle(await sendChildMessage(childId, text));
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
        <Link href={`/cocuk/${childId}`} className="icon-btn" aria-label="Geri">
          ←
        </Link>
        <h1 className="title" style={{ fontSize: 24 }}>{friendName}</h1>
        <TimeRing remainingSec={timer.remainingSec} limitMin={timer.limitMin} />
      </header>

      <BabyAvatar state={avatarState} />

      <div className="bubble" aria-live="polite">
        {phase === "thinking" ? (
          <span className="bubble-dots" aria-label="Düşünüyor">
            <span />
            <span />
            <span />
          </span>
        ) : (
          bubble || `Merhaba! Ben ${friendName}.`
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

      <Link href={`/cocuk/${childId}`} className="btn btn-ghost btn-block">
        Sohbeti bitir
      </Link>
    </>
  );
}
