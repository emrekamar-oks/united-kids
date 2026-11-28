"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { TIME_UP_SEC } from "@/lib/content";
import { tickScreenTime } from "./time-actions";

const FLUSH_EVERY_MS = 10_000;

// Video ve SimulAI için ortak günlük süre sayacı.
// Kullanılan süre yerelde birikir, ~10 sn'de bir sunucuya bildirilir; kalan
// süreyi sunucu belirler. Süre bitince kapanış ekranına geçer.
export function useScreenTimer(
  childId: string,
  initialRemainingSec: number,
  initialLimitMin: number,
  lang: string = "en", // kapanıştan dönüşte ana ekran aynı dilde açılsın
) {
  const router = useRouter();
  const serverRemaining = useRef(initialRemainingSec);
  const pending = useRef(0);
  const expiredRef = useRef(false);
  const [remainingSec, setRemainingSec] = useState(initialRemainingSec);
  const [limitMin, setLimitMin] = useState(initialLimitMin);

  const goToEnd = useCallback(() => {
    router.replace(`/cocuk/${childId}/bitti?dil=${lang}`);
  }, [router, childId, lang]);

  const sendOnce = useCallback(async () => {
    if (pending.current < 1) return;
    const sending = Math.floor(pending.current);
    const r = await tickScreenTime(childId, sending);
    if (r) {
      pending.current -= sending;
      serverRemaining.current = r.remainingSec;
      setLimitMin(r.dailyLimitMin);
      setRemainingSec(Math.max(0, r.remainingSec - pending.current));
      if (r.remainingSec <= TIME_UP_SEC && !expiredRef.current) {
        expiredRef.current = true;
        goToEnd();
      }
    }
  }, [childId, goToEnd]);

  // Yolda bir bildirim varsa onu bekler, sonra kalan saniyeleri de gönderir
  // (süre biterken hiçbir saniye kaybolmasın).
  const inflight = useRef<Promise<void> | null>(null);
  const flush = useCallback(async () => {
    while (inflight.current) await inflight.current;
    if (pending.current < 1) return;
    const p = sendOnce().finally(() => {
      inflight.current = null;
    });
    inflight.current = p;
    await p;
  }, [sendOnce]);

  // Oynatılan saniyeleri ekler. Süre bittiyse true döner (oynatıcı durmalı).
  const addUsage = useCallback(
    (sec: number) => {
      if (sec <= 0) return expiredRef.current;
      pending.current += sec;
      const left = Math.max(0, serverRemaining.current - pending.current);
      setRemainingSec(left);
      if (left <= TIME_UP_SEC && !expiredRef.current) {
        expiredRef.current = true;
        void flush().finally(goToEnd);
      }
      return expiredRef.current;
    },
    [flush, goToEnd],
  );

  useEffect(() => {
    const id = setInterval(() => void flush(), FLUSH_EVERY_MS);
    const onHide = () => {
      if (document.visibilityState === "hidden") void flush();
    };
    document.addEventListener("visibilitychange", onHide);
    return () => {
      clearInterval(id);
      document.removeEventListener("visibilitychange", onHide);
      void flush(); // sayfadan çıkarken kalanı gönder
    };
  }, [flush]);

  return { remainingSec, limitMin, addUsage, flush, expired: expiredRef };
}
