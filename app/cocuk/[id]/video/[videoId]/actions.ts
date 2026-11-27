"use server";

import { getChild, getVideo } from "@/lib/child-data";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// Video oynamaya başlayınca bir izleme kaydı açar.
export async function startWatch(childId: string, videoId: string): Promise<{ logId: string } | null> {
  // Sahiplik, velinin oturumu ve RLS ile doğrulanır.
  const [child, video] = await Promise.all([getChild(childId), getVideo(videoId)]);
  if (!child || !video) return null;

  const { data, error } = await createAdminClient()
    .from("watch_log")
    .insert({ child_id: child.id, video_id: video.id })
    .select("id")
    .single();

  if (error || !data) return null;
  return { logId: data.id };
}

export type WatchResult = {
  completed: boolean;
  starsEarned: number;
  totalStars: number;
  newBadges: number[];
};

// İzlenen süreyi bildirir; tamamlanma ve yıldız kararını veritabanı verir.
export async function reportWatch(logId: string, watchedSec: number): Promise<WatchResult | null> {
  if (!UUID_RE.test(logId) || !Number.isFinite(watchedSec)) return null;

  // Kayıt bu velinin çocuğuna mı ait? (RLS: veli yalnız kendi çocuklarının kayıtlarını görür)
  const supabase = await createClient();
  const { data: own } = await supabase.from("watch_log").select("id").eq("id", logId).maybeSingle();
  if (!own) return null;

  const { data, error } = await createAdminClient().rpc("complete_watch", {
    p_log_id: logId,
    p_watched_sec: Math.max(0, Math.floor(watchedSec)),
  });

  const row = Array.isArray(data) ? data[0] : data;
  if (error || !row) return null;

  return {
    completed: Boolean(row.completed),
    starsEarned: Number(row.stars_earned ?? 0),
    totalStars: Number(row.total_stars ?? 0),
    newBadges: ((row.new_badges ?? []) as { threshold: number }[]).map((b) => b.threshold),
  };
}
