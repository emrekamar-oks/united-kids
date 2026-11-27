"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

// Onay metni hukuki destekle netleşene kadar sürüm etiketiyle kaydedilir.
const CONSENT_VERSION = "taslak-1";
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export type LoginState = {
  step: "email" | "code";
  email: string;
  error?: string;
};

export async function loginAction(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const intent = String(formData.get("intent") ?? "");
  const email = String(formData.get("email") ?? "").trim().toLowerCase();

  if (intent === "reset") {
    return { step: "email", email };
  }

  if (intent === "verify") {
    const token = String(formData.get("token") ?? "").replace(/\s/g, "");
    if (!/^\d{6,10}$/.test(token)) {
      return { step: "code", email, error: "E-postadaki kodu yazın." };
    }
    const supabase = await createClient();
    const { error } = await supabase.auth.verifyOtp({ email, token, type: "email" });
    if (error) {
      return { step: "code", email, error: "Kod hatalı ya da süresi dolmuş." };
    }
    redirect("/");
  }

  // intent === "send"
  if (!EMAIL_RE.test(email)) {
    return { step: "email", email, error: "Geçerli bir e-posta adresi yazın." };
  }
  if (formData.get("consent") !== "on") {
    return { step: "email", email, error: "Devam etmek için bilgilendirmeyi onaylayın." };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithOtp({
    email,
    options: {
      shouldCreateUser: true,
      // Yalnızca ilk kayıtta kullanıcı kaydına yazılır.
      data: { consent_version: CONSENT_VERSION, consent_at: new Date().toISOString() },
    },
  });

  if (error) {
    const msg =
      error.status === 429
        ? "Çok fazla deneme yapıldı. Birkaç dakika sonra tekrar deneyin."
        : "Kod gönderilemedi. Lütfen tekrar deneyin.";
    return { step: "email", email, error: msg };
  }

  return { step: "code", email };
}
