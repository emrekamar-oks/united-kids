"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { GATE_COOKIE } from "@/lib/parent-gate";
import { createClient } from "@/lib/supabase/server";
import { AVATAR_COLORS, MAX_AGE, MIN_AGE } from "@/lib/children";

export type AddChildState = { error?: string; ok?: boolean };

export async function addChild(_prev: AddChildState, formData: FormData): Promise<AddChildState> {
  const displayName = String(formData.get("display_name") ?? "").trim();
  const age = Number(formData.get("age"));
  const color = String(formData.get("avatar_color") ?? "");

  if (displayName.length < 1 || displayName.length > 30) {
    return { error: "Takma ad 1–30 karakter olmalı." };
  }
  if (!Number.isInteger(age) || age < MIN_AGE || age > MAX_AGE) {
    return { error: "Yaşı seçin." };
  }
  if (!(AVATAR_COLORS as readonly string[]).includes(color)) {
    return { error: "Bir renk seçin." };
  }

  const supabase = await createClient();
  // parent_id veritabanında auth.uid() ile dolar; RLS başkası adına eklemeyi engeller.
  const { error } = await supabase
    .from("children")
    .insert({ display_name: displayName, age, avatar_color: color });

  if (error) {
    return { error: "Kaydedilemedi. Lütfen tekrar deneyin." };
  }

  revalidatePath("/");
  return { ok: true };
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  (await cookies()).delete(GATE_COOKIE);
  redirect("/giris");
}
