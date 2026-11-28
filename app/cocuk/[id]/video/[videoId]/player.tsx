"use client";

import MuxPlayer from "@mux/mux-player-react";
import Link from "next/link";
import { useRef, useState } from "react";
import type { PlaybackTokens } from "@/lib/mux";
import { TimeRing } from "../../time-ring";
import { useScreenTimer } from "../../use-screen-timer";
import { reportWatch, startWatch, type WatchResult } from "./actions";

// Video izleme ekranının canlı kısmı: üst çubuk (kalan süre), oynatıcı, yıldız kartı.
// Oynatıcı yalnızca gerçekten oynayan süreyi sayar (ileri sarma sayılmaz).
// Bu süre hem yıldız için hem günlük sayaç için kullanılır; kararları sunucu verir.
export function VideoWatch({
  childId,
  videoId,
  playbackId,
  tokens,
  title,
  durationSec,
  categoryLabel,
  backHref,
  remainingSec: initialRemaining,
  dailyLimitMin,
  lang,
}: {
  childId: string;
  videoId: string;
  playbackId: string;
  tokens: PlaybackTokens;
  title: string;
  durationSec: number;
  categoryLabel: string;
  backHref: string;
  remainingSec: number;
  dailyLimitMin: number;
  lang: string;
}) {
  const timer = useScreenTimer(childId, initialRemaining, dailyLimitMin, lang);

  const logPromise = useRef<Promise<string | null> | null>(null);
  const watched = useRef(0);
  const lastTime = useRef<number | null>(null);
  const reporting = useRef(false);
  const done = useRef(false);
  const thresholdReported = useRef(false);
  const [result, setResult] = useState<WatchResult | null>(null);

  const threshold = Math.ceil(durationSec * 0.9);
  const playerEl = useRef<EventTarget | null>(null);

  // Tarayıcının tuttuğu "oynatılan aralıklar" toplamı (ileri sarılan kısımlar hariç).
  // timeupdate sayımı telefonlarda birkaç saniye kaçırabildiği için asıl ölçü budur.
  function playedSeconds(): number {
    const el = playerEl.current as {
      media?: { played?: TimeRanges; nativeEl?: { played?: TimeRanges } } | null;
    } | null;
    const ranges = el?.media?.played ?? el?.media?.nativeEl?.played;
    if (!ranges) return 0;
    let sum = 0;
    for (let i = 0; i < ranges.length; i++) sum += ranges.end(i) - ranges.start(i);
    return sum;
  }

  function watchedNow() {
    return Math.max(watched.current, playedSeconds());
  }

  function ensureLog() {
    if (!logPromise.current) {
      logPromise.current = startWatch(childId, videoId).then((r) => r?.logId ?? null);
    }
    return logPromise.current;
  }

  async function report() {
    if (done.current || reporting.current) return;
    reporting.current = true;
    try {
      const logId = await ensureLog();
      if (!logId) return;
      const r = await reportWatch(logId, watchedNow());
      if (r?.completed) {
        done.current = true;
        setResult(r);
      }
    } finally {
      reporting.current = false;
    }
  }

  return (
    <>
      <header className="home-top">
        <Link href={backHref} className="icon-btn" aria-label="Geri">
          ←
        </Link>
        <h1 className="title" style={{ fontSize: 22 }}>{categoryLabel}</h1>
        <TimeRing remainingSec={timer.remainingSec} limitMin={timer.limitMin} />
      </header>

      <MuxPlayer
        className="player"
        playbackId={playbackId}
        tokens={tokens}
        title={title}
        streamType="on-demand"
        // Çocuk ekranında üçüncü taraf takip yok: Mux Data ve çerezler kapalı.
        disableTracking
        disableCookies
        playsInline
        accentColor="#F59E0B"
        primaryColor="#FFFFFF"
        nohotkeys
        // Çocuk ekranında hız menüsü yok (1x); yıldız ve süre kuralları normal hızla hesaplanır.
        playbackRates={[1]}
        style={{ ["--playback-rate-button" as string]: "none" }}
        onPlay={(e) => {
          playerEl.current = e.target;
          if (timer.expired.current) {
            (e.target as HTMLMediaElement).pause();
            return;
          }
          void ensureLog();
        }}
        onPause={() => void timer.flush()}
        onSeeked={(e) => {
          lastTime.current = (e.target as HTMLMediaElement).currentTime;
        }}
        onTimeUpdate={(e) => {
          playerEl.current = e.target;
          const media = e.target as HTMLMediaElement;
          const t = media.currentTime;
          const prev = lastTime.current;
          lastTime.current = t;
          // İlk olayda baştan bu yana oynayan kısmı da say (ör. 0 → 0.6 sn).
          const delta = prev === null ? (t < 1.5 ? t : 0) : t - prev;
          // Normal oynatmada timeupdate ~0.25 sn aralıkla gelir; büyük sıçrama = sarma.
          if (!(delta > 0 && delta < 1.5)) return;

          watched.current += delta;
          // Ekran süresi gerçek geçen süredir: hızlı oynatmada medya süresini hıza böl.
          if (timer.addUsage(delta / (media.playbackRate || 1))) {
            media.pause();
            return;
          }

          // %90'a gelince bir kez bildir; olmazsa video bitince tekrar denenir.
          if (!thresholdReported.current && watchedNow() >= threshold) {
            thresholdReported.current = true;
            void report();
          }
        }}
        onEnded={(e) => {
          playerEl.current = e.target;
          void timer.flush();
          void report();
        }}
      />

      <p className="video-title">{title}</p>

      <StarCard result={result} />
    </>
  );
}

function StarCard({ result }: { result: WatchResult | null }) {
  if (!result) {
    return (
      <div className="card star-hint">
        <span aria-hidden>⭐</span>
        <span>Videoyu bitir, yıldız kazan</span>
      </div>
    );
  }

  if (result.starsEarned > 0) {
    return (
      <div className="card star-hint celebrate" role="status">
        <span aria-hidden className="star-pop">⭐</span>
        <span>
          Harika! +1 yıldız
          <small className="muted"> · Toplam {result.totalStars}</small>
          {result.newBadges.length > 0 && (
            <span className="badge-line">🏅 Yeni rozet: {result.newBadges.at(-1)} yıldız!</span>
          )}
        </span>
      </div>
    );
  }

  return (
    <div className="card star-hint" role="status">
      <span aria-hidden>👏</span>
      <span>Aferin! Bu videonun yıldızını bugün almıştın.</span>
    </div>
  );
}
