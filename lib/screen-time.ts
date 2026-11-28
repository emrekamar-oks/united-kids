import "server-only";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { TIME_UP_SEC, todayInIstanbul } from "@/lib/content";

export type TimeStatus = { dailyLimitMin: number; usedSec: number; remainingSec: number };

// Bugünkü kalan süre (Türkiye saatine göre). RLS: yalnız velinin kendi çocuğu.
export async function getTimeStatus(childId: string): Promise<TimeStatus> {
  const supabase = await createClient();
  const [settingsRes, timeRes] = await Promise.all([
    supabase.from("settings").select("daily_limit_min").eq("child_id", childId).maybeSingle(),
    supabase
      .from("screen_time")
      .select("seconds_used")
      .eq("child_id", childId)
      .eq("date", todayInIstanbul())
      .maybeSingle(),
  ]);
  const dailyLimitMin = settingsRes.data?.daily_limit_min ?? 30;
  const usedSec = timeRes.data?.seconds_used ?? 0;
  return { dailyLimitMin, usedSec, remainingSec: Math.max(0, dailyLimitMin * 60 - usedSec) };
}

export function isTimeUp(remainingSec: number) {
  return remainingSec <= TIME_UP_SEC;
}

// Süre dolduysa çocuk ekranları yerine kapanış ekranına gönderir (dil korunur).
export async function requireTimeLeft(childId: string, lang?: string): Promise<TimeStatus> {
  const status = await getTimeStatus(childId);
  if (isTimeUp(status.remainingSec)) redirect(`/cocuk/${childId}/bitti${lang ? `?dil=${lang}` : ""}`);
  return status;
}
