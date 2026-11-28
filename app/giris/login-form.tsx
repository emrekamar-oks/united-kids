"use client";

import { useActionState } from "react";
import { loginAction, type LoginState } from "./actions";

const initial: LoginState = { step: "email", email: "" };

export function LoginForm({ linkError }: { linkError?: boolean }) {
  const [state, action, pending] = useActionState(loginAction, initial);

  if (state.step === "sent") {
    return (
      <form action={action} className="stack" key="sent">
        <p className="muted">
          <strong>{state.email}</strong> adresine bir e-posta gönderdik. İçindeki{" "}
          <strong>6 haneli kodu</strong> buraya yazın. E-posta gelmediyse gereksiz (spam)
          klasörüne bakın.
        </p>
        <input type="hidden" name="email" value={state.email} />
        <label className="field">
          <span>Kod</span>
          <input
            name="token"
            inputMode="numeric"
            autoComplete="one-time-code"
            pattern="[0-9 ]*"
            maxLength={12}
            autoFocus
          />
        </label>
        {state.error && <p className="error">{state.error}</p>}
        <button className="btn btn-primary" name="intent" value="verify" disabled={pending}>
          {pending ? "Kontrol ediliyor…" : "Giriş yap"}
        </button>
        <p className="muted small">
          E-postada kod yerine bağlantı varsa, bağlantıya bu cihazda ve bu tarayıcıda dokunun.
        </p>
        <button className="btn btn-ghost" name="intent" value="reset" disabled={pending} formNoValidate>
          Başka e-posta kullan
        </button>
      </form>
    );
  }

  return (
    <form action={action} className="stack" key="email">
      {linkError && !state.error && (
        <p className="error">
          Bağlantı geçersiz ya da süresi dolmuş. Yeni bir bağlantı isteyin ve aynı tarayıcıda açın.
        </p>
      )}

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
        {pending ? "Gönderiliyor…" : "Giriş bağlantısı gönder"}
      </button>
    </form>
  );
}
