"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

// Onay metni hukuki destekle netleşene kadar sürüm etiketiyle kaydedilir.
const CONSENT_VERSION = "taslak-1";
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export type LoginState = {
  step: "email" | "sent";
  email: string;
  error?: string;
};

export async function loginAction(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const intent = String(formData.get("intent") ?? "");
  const email = String(formData.get("email") ?? "").trim().toLowerCase();

  if (intent === "reset") {
    return { step: "email", email };
  }

  // E-postadaki 6 haneli kod: her cihazda, her tarayıcıda ve ana ekrandaki
  // uygulamada çalışır (bağlantı yalnız istendiği tarayıcıda çalışır).
  if (intent === "verify") {
    const token = String(formData.get("token") ?? "").replace(/\D/g, "");
    if (token.length < 6 || token.length > 10) {
      return { step: "sent", email, error: "E-postadaki kodu yazın." };
    }
    const supabase = await createClient();
    const { error } = await supabase.auth.verifyOtp({ email, token, type: "email" });
    if (error) {
      return { step: "sent", email, error: "Kod hatalı ya da süresi dolmuş. Yeni kod isteyebilirsiniz." };
    }
    redirect("/");
  }

  if (!EMAIL_RE.test(email)) {
    return { step: "email", email, error: "Geçerli bir e-posta adresi yazın." };
  }
  if (formData.get("consent") !== "on") {
    return { step: "email", email, error: "Devam etmek için bilgilendirmeyi onaylayın." };
  }

  // Bağlantı, isteğin geldiği adrese döner (canlı veya localhost).
  // Supabase yalnızca "Redirect URLs" listesindeki adreslere izin verir.
  const origin = (await headers()).get("origin");
  if (!origin) {
    return { step: "email", email, error: "Bağlantı oluşturulamadı. Sayfayı yenileyin." };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithOtp({
    email,
    options: {
      shouldCreateUser: true,
      emailRedirectTo: `${origin}/auth/callback`,
      // Yalnızca ilk kayıtta kullanıcı kaydına yazılır.
      data: { consent_version: CONSENT_VERSION, consent_at: new Date().toISOString() },
    },
  });

  if (error) {
    const msg =
      error.status === 429
        ? "Çok fazla deneme yapıldı. Birkaç dakika sonra tekrar deneyin."
        : "Bağlantı gönderilemedi. Lütfen tekrar deneyin.";
    return { step: "email", email, error: msg };
  }

  return { step: "sent", email };
}
