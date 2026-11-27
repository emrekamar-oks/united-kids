"use client";

import { useActionState, useState } from "react";
import { addChild, type AddChildState } from "./actions";
import { AGE_OPTIONS, AVATAR_COLORS } from "@/lib/children";

export function AddChildForm() {
  const [open, setOpen] = useState(false);
  const [state, action, pending] = useActionState(
    async (prev: AddChildState, fd: FormData) => {
      const res = await addChild(prev, fd);
      if (res.ok) setOpen(false);
      return res;
    },
    {},
  );

  if (!open) {
    return (
      <button className="btn btn-outline" onClick={() => setOpen(true)}>
        + Yeni çocuk ekle
      </button>
    );
  }

  return (
    <form action={action} className="card stack">
      <label className="field">
        <span>Takma ad</span>
        <input name="display_name" maxLength={30} required autoFocus placeholder="ör. Minik Ayı" />
      </label>
      <p className="hint">Gerçek ad yerine bir takma ad kullanın.</p>

      <fieldset className="field">
        <legend>Yaş</legend>
        <div className="choices">
          {AGE_OPTIONS.map((a, i) => (
            <label key={a} className="choice">
              <input type="radio" name="age" value={a} defaultChecked={i === 1} />
              <span>{a}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset className="field">
        <legend>Renk</legend>
        <div className="choices">
          {AVATAR_COLORS.map((c, i) => (
            <label key={c} className="choice">
              <input type="radio" name="avatar_color" value={c} defaultChecked={i === 0} />
              <span className="swatch" style={{ background: c }} aria-label={c} />
            </label>
          ))}
        </div>
      </fieldset>

      {state.error && <p className="error">{state.error}</p>}
      <div className="row">
        <button type="button" className="btn btn-ghost" onClick={() => setOpen(false)}>
          Vazgeç
        </button>
        <button className="btn btn-primary" disabled={pending}>
          {pending ? "Kaydediliyor…" : "Kaydet"}
        </button>
      </div>
    </form>
  );
}
