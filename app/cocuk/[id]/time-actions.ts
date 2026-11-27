"use server";

import { getChild } from "@/lib/child-data";
import { createAdminClient } from "@/lib/supabase/admin";

export type TickResult = { remainingSec: number; dailyLimitMin: number };

// Oynatma (ve ileride SimulAI) sırasında kullanılan süreyi günlük sayaçtan düşer.
// Hesap veritabanında yapılır; istemcinin değeri sınırlanır.
export async function tickScreenTime(childId: string, seconds: number): Promise<TickResult | null> {
  if (!Number.isFinite(seconds)) return null;
  const child = await getChild(childId); // sahiplik: veli oturumu + RLS
  if (!child) return null;

  const { data, error } = await createAdminClient().rpc("add_screen_time", {
    p_child_id: child.id,
    p_seconds: Math.max(0, Math.round(seconds)),
  });
  const row = Array.isArray(data) ? data[0] : data;
  if (error || !row) return null;

  return { remainingSec: Number(row.remaining_sec), dailyLimitMin: Number(row.daily_limit_min) };
}
