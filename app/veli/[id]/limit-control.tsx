"use client";

import { useState, useTransition } from "react";
import { LIMIT_MAX, LIMIT_MIN, LIMIT_STEP } from "@/lib/children";
import { setDailyLimit } from "../actions";

export function LimitControl({ childId, initial }: { childId: string; initial: number }) {
  const [value, setValue] = useState(initial);
  const [error, setError] = useState(false);
  const [pending, startTransition] = useTransition();

  function change(next: number) {
    const prev = value;
    setValue(next);
    setError(false);
    startTransition(async () => {
      const saved = await setDailyLimit(childId, next);
      if (saved === null) {
        setValue(prev);
        setError(true);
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
      {error && <p className="error limit-error">Kaydedilemedi, tekrar deneyin.</p>}
    </div>
  );
}
