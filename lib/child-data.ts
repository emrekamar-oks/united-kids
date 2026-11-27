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

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export type Video = {
  id: string;
  title: string;
  category: string;
  language: string;
  mux_playback_id: string;
  duration_sec: number;
  sort_order: number;
};

const VIDEO_COLS = "id, title, category, language, mux_playback_id, duration_sec, sort_order";

export async function getChild(childId: string): Promise<Child | null> {
  if (!UUID_RE.test(childId)) return null;
  const supabase = await createClient();
  const { data } = await supabase
    .from("children")
    .select("id, display_name, age, avatar_color")
    .eq("id", childId)
    .maybeSingle();
  return (data as Child) ?? null;
}

// Bir kategorideki videolar ve çocuğun bunlardan tamamladıkları.
export async function getCategoryVideos(childId: string, category: CategoryKey, lang: LanguageKey) {
  const supabase = await createClient();
  const { data: videos } = await supabase
    .from("videos")
    .select(VIDEO_COLS)
    .eq("category", category)
    .eq("language", lang)
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: true });

  const list = (videos ?? []) as Video[];
  const watched = new Set<string>();
  if (list.length > 0) {
    const { data: logs } = await supabase
      .from("watch_log")
      .select("video_id")
      .eq("child_id", childId)
      .eq("completed", true)
      .in(
        "video_id",
        list.map((v) => v.id),
      );
    for (const l of logs ?? []) watched.add(l.video_id);
  }
  return { videos: list, watched };
}

export async function getVideo(videoId: string): Promise<Video | null> {
  if (!UUID_RE.test(videoId)) return null;
  const supabase = await createClient();
  const { data } = await supabase.from("videos").select(VIDEO_COLS).eq("id", videoId).maybeSingle();
  return (data as Video) ?? null;
}

// Ana ekran verisi. RLS sayesinde yalnızca giriş yapan velinin çocuğu döner;
// başkasının çocuğu istenirse null olur.
export async function getChildHome(childId: string, lang: LanguageKey): Promise<ChildHome | null> {
  if (!UUID_RE.test(childId)) return null;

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
