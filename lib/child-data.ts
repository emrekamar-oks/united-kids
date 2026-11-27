import "server-only";
import { createClient } from "@/lib/supabase/server";
import { CATEGORIES, todayInIstanbul, type CategoryKey, type LanguageKey } from "@/lib/content";
import type { Child } from "@/lib/children";

export type CategoryProgress = { key: CategoryKey; watched: number; total: number };

export type ChildHome = {
  child: Child;
  totalStars: number;
  dailyLimitMin: number;
  remainingSec: number;
  categories: CategoryProgress[];
};

// Ana ekran verisi. RLS sayesinde yalnızca giriş yapan velinin çocuğu döner;
// başkasının çocuğu istenirse null olur.
export async function getChildHome(childId: string, lang: LanguageKey): Promise<ChildHome | null> {
  if (!/^[0-9a-f-]{36}$/i.test(childId)) return null;

  const supabase = await createClient();
  const today = todayInIstanbul();

  const [childRes, statsRes, settingsRes, timeRes, videosRes, watchedRes] = await Promise.all([
    supabase.from("children").select("id, display_name, age, avatar_color").eq("id", childId).maybeSingle(),
    supabase.from("child_stats").select("total_stars").eq("child_id", childId).maybeSingle(),
    supabase.from("settings").select("daily_limit_min").eq("child_id", childId).maybeSingle(),
    supabase.from("screen_time").select("seconds_used").eq("child_id", childId).eq("date", today).maybeSingle(),
    supabase.from("videos").select("id, category").eq("language", lang),
    supabase
      .from("watch_log")
      .select("video_id, videos!inner(category, language)")
      .eq("child_id", childId)
      .eq("completed", true)
      .eq("videos.language", lang),
  ]);

  if (!childRes.data) return null;

  const dailyLimitMin = settingsRes.data?.daily_limit_min ?? 30;
  const usedSec = timeRes.data?.seconds_used ?? 0;

  const totals = new Map<string, number>();
  for (const v of videosRes.data ?? []) {
    totals.set(v.category, (totals.get(v.category) ?? 0) + 1);
  }

  const watchedSets = new Map<string, Set<string>>();
  for (const w of watchedRes.data ?? []) {
    const video = (Array.isArray(w.videos) ? w.videos[0] : w.videos) as { category: string } | null;
    if (!video) continue;
    const set = watchedSets.get(video.category) ?? new Set<string>();
    set.add(w.video_id);
    watchedSets.set(video.category, set);
  }

  return {
    child: childRes.data as Child,
    totalStars: statsRes.data?.total_stars ?? 0,
    dailyLimitMin,
    remainingSec: Math.max(0, dailyLimitMin * 60 - usedSec),
    categories: CATEGORIES.map((c) => ({
      key: c.key,
      watched: watchedSets.get(c.key)?.size ?? 0,
      total: totals.get(c.key) ?? 0,
    })),
  };
}
