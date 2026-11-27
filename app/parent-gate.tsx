"use client";

import { useState } from "react";
import { unlockParentArea } from "./veli/actions";

// Ebeveyn kapısı: çocuğun veli alanını yanlışlıkla açmasını önleyen basit
// yetişkin sorusu. Güvenlik önlemi değildir; asıl koruma veli oturumu ve RLS'tir.
function newQuestion() {
  const a = 6 + Math.floor(Math.random() * 4); // 6–9
  const b = 6 + Math.floor(Math.random() * 4);
  return { a, b };
}

export function ParentGate({ label, children }: { label: string; children: React.ReactNode }) {
  const [state, setState] = useState<"closed" | "asking" | "open">("closed");
  const [q, setQ] = useState(newQuestion);
  const [answer, setAnswer] = useState("");
  const [wrong, setWrong] = useState(false);

  if (state === "open") return <>{children}</>;

  if (state === "closed") {
    return (
      <button className="btn btn-link" onClick={() => setState("asking")}>
        {label}
      </button>
    );
  }

  return (
    <form
      className="card stack"
      onSubmit={async (e) => {
        e.preventDefault();
        if (Number(answer) === q.a * q.b) {
          await unlockParentArea();
          setState("open");
        } else {
          setWrong(true);
          setAnswer("");
          setQ(newQuestion());
        }
      }}
    >
      <label className="field">
        <span>Yetişkin sorusu: {q.a} × {q.b} kaç eder?</span>
        <input
          inputMode="numeric"
          value={answer}
          onChange={(e) => setAnswer(e.target.value)}
          autoFocus
          required
        />
      </label>
      {wrong && <p className="error">Olmadı, yeni soruyu deneyin.</p>}
      <div className="row">
        <button type="button" className="btn btn-ghost" onClick={() => setState("closed")}>
          Vazgeç
        </button>
        <button className="btn btn-primary">Devam</button>
      </div>
    </form>
  );
}
