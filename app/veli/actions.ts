"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { GATE_COOKIE, GATE_TTL_SEC } from "@/lib/parent-gate";
import { LIMIT_MAX, LIMIT_MIN, LIMIT_STEP } from "@/lib/children";
import { createClient } from "@/lib/supabase/server";

// Ebeveyn kapısı geçildi: veli alanını kısa süreliğine aç.
export async function unlockParentArea() {
  const store = await cookies();
  store.set(GATE_COOKIE, "1", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: GATE_TTL_SEC,
  });
}

// Veli alanından çocuk ekranına dönerken kapıyı kapat.
export async function leaveParentArea() {
  const store = await cookies();
  store.delete(GATE_COOKIE);
  redirect("/");
}

// Günlük ekran süresi limitini değiştirir (veli). RLS: yalnız kendi çocuğu.
// Dönüş: kaydedilen dakika; "kapi" = ebeveyn kapısının süresi doldu; null = kaydedilemedi.
export async function setDailyLimit(childId: string, minutes: number): Promise<number | "kapi" | null> {
  const store = await cookies();
  if (store.get(GATE_COOKIE)?.value !== "1") return "kapi";

  if (!Number.isInteger(minutes) || minutes < LIMIT_MIN || minutes > LIMIT_MAX || minutes % LIMIT_STEP !== 0) {
    return null;
  }
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("settings")
    .update({ daily_limit_min: minutes })
    .eq("child_id", childId)
    .select("daily_limit_min")
    .maybeSingle();
  if (error || !data) return null;

  revalidatePath(`/veli/${childId}`);
  return data.daily_limit_min;
}
