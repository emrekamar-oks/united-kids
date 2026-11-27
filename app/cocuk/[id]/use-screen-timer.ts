"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { tickScreenTime } from "./time-actions";

const FLUSH_EVERY_MS = 10_000;

// Video ve SimulAI için ortak günlük süre sayacı.
// Kullanılan süre yerelde birikir, ~10 sn'de bir sunucuya bildirilir; kalan
// süreyi sunucu belirler. Süre bitince kapanış ekranına geçer.
export function useScreenTimer(childId: string, initialRemainingSec: number, initialLimitMin: number) {
  const router = useRouter();
  const serverRemaining = useRef(initialRemainingSec);
  const pending = useRef(0);
  const flushing = useRef(false);
  const expiredRef = useRef(false);
  const [remainingSec, setRemainingSec] = useState(initialRemainingSec);
  const [limitMin, setLimitMin] = useState(initialLimitMin);

  const goToEnd = useCallback(() => {
    router.replace(`/cocuk/${childId}/bitti`);
  }, [router, childId]);

  const flush = useCallback(async () => {
    if (flushing.current || pending.current < 1) return;
    flushing.current = true;
    const sending = Math.floor(pending.current);
    try {
      const r = await tickScreenTime(childId, sending);
      if (r) {
        pending.current -= sending;
        serverRemaining.current = r.remainingSec;
        setLimitMin(r.dailyLimitMin);
        setRemainingSec(Math.max(0, r.remainingSec - pending.current));
        if (r.remainingSec <= 0 && !expiredRef.current) {
          expiredRef.current = true;
          goToEnd();
        }
      }
    } finally {
      flushing.current = false;
    }
  }, [childId, goToEnd]);

  // Oynatılan saniyeleri ekler. Süre bittiyse true döner (oynatıcı durmalı).
  const addUsage = useCallback(
    (sec: number) => {
      if (sec <= 0) return expiredRef.current;
      pending.current += sec;
      const left = Math.max(0, serverRemaining.current - pending.current);
      setRemainingSec(left);
      if (left <= 0 && !expiredRef.current) {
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
