"use client";

import { useActionState } from "react";
import { loginAction, type LoginState } from "./actions";

const initial: LoginState = { step: "email", email: "" };

export function LoginForm({ linkError }: { linkError?: boolean }) {
  const [state, action, pending] = useActionState(loginAction, initial);

  if (state.step === "sent") {
    return (
      <form action={action} className="stack" key="sent">
        <div className="card stack">
          <p>
            <strong>{state.email}</strong> adresine bir giriş bağlantısı gönderdik.
          </p>
          <p className="muted">
            E-postadaki bağlantıya bu cihazda, bu tarayıcıda dokunun. E-posta gelmediyse
            gereksiz (spam) klasörüne bakın.
          </p>
        </div>
        <input type="hidden" name="email" value={state.email} />
        <button className="btn btn-ghost" name="intent" value="reset" disabled={pending}>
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
