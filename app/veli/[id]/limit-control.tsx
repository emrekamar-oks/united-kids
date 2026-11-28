"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { LIMIT_MAX, LIMIT_MIN, LIMIT_STEP } from "@/lib/children";
import { setDailyLimit } from "../actions";

export function LimitControl({ childId, initial }: { childId: string; initial: number }) {
  const [value, setValue] = useState(initial);
  const [error, setError] = useState<"" | "kayit" | "kapi">("");
  const [pending, startTransition] = useTransition();

  function change(next: number) {
    const prev = value;
    setValue(next);
    setError("");
    startTransition(async () => {
      const saved = await setDailyLimit(childId, next);
      if (saved === "kapi") {
        setValue(prev);
        setError("kapi");
      } else if (saved === null) {
        setValue(prev);
        setError("kayit");
      } else {
        setValue(saved);
      }
    });
  }

  return (
    <div className="limit">
      <button
        className="limit-btn"
        aria-label={`${LIMIT_STEP} dakika azalt`}
        disabled={pending || value - LIMIT_STEP < LIMIT_MIN}
        onClick={() => change(value - LIMIT_STEP)}
      >
        −
      </button>
      <div className="limit-value" aria-live="polite">
        <strong>{value}</strong>
        <span className="muted">dakika / gün</span>
      </div>
      <button
        className="limit-btn"
        aria-label={`${LIMIT_STEP} dakika artır`}
        disabled={pending || value + LIMIT_STEP > LIMIT_MAX}
        onClick={() => change(value + LIMIT_STEP)}
      >
        +
      </button>
      {error === "kayit" && <p className="error limit-error">Kaydedilemedi, tekrar deneyin.</p>}
      {error === "kapi" && (
        <p className="error limit-error">
          Güvenlik sorusunun süresi doldu (10 dk). <Link href="/">Profillere dönüp</Link> &quot;Veli
          girişi&quot;nden tekrar girin.
        </p>
      )}
    </div>
  );
}
