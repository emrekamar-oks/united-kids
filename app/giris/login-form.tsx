"use client";

import { useActionState } from "react";
import { loginAction, type LoginState } from "./actions";

const initial: LoginState = { step: "email", email: "" };

export function LoginForm() {
  const [state, action, pending] = useActionState(loginAction, initial);

  if (state.step === "code") {
    return (
      <form action={action} className="stack" key="code">
        <p className="muted">
          <strong>{state.email}</strong> adresine bir kod gönderdik. Kodu buraya yazın.
        </p>
        <input type="hidden" name="email" value={state.email} />
        <label className="field">
          <span>Kod</span>
          <input
            name="token"
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={10}
            required
            autoFocus
          />
        </label>
        {state.error && <p className="error">{state.error}</p>}
        <button className="btn btn-primary" name="intent" value="verify" disabled={pending}>
          {pending ? "Kontrol ediliyor…" : "Giriş yap"}
        </button>
        <button
          className="btn btn-ghost"
          name="intent"
          value="reset"
          formNoValidate
          disabled={pending}
        >
          Başka e-posta kullan
        </button>
      </form>
    );
  }

  return (
    <form action={action} className="stack" key="email">
      <label className="field">
        <span>Veli e-postası</span>
        <input
          name="email"
          type="email"
          autoComplete="email"
          defaultValue={state.email}
          required
        />
      </label>

      {/* YER TUTUCU: Bilgilendirme ve açık rıza metni hukuki destekle netleşecek. */}
      <label className="consent">
        <input type="checkbox" name="consent" required />
        <span>
          Çocuğumun izlediği videoların ve sesli sohbet kayıtlarının bu uygulamada
          saklanacağını ve yalnızca benim görebileceğimi okudum, onaylıyorum.
          <em> (Taslak metin)</em>
        </span>
      </label>

      {state.error && <p className="error">{state.error}</p>}
      <button className="btn btn-primary" name="intent" value="send" disabled={pending}>
        {pending ? "Gönderiliyor…" : "Kod gönder"}
      </button>
    </form>
  );
}
