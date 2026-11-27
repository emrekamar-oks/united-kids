import "server-only";
import { createClient } from "@/lib/supabase/server";
import { findCategory, todayInIstanbul } from "@/lib/content";
import type { Child } from "@/lib/children";

// Türkiye saati sabit UTC+3 (yaz saati yok).
const TR_OFFSET = "+03:00";

function istanbulMidnight(date: string) {
  return `${date}T00:00:00${TR_OFFSET}`;
}

// Bu haftanın pazartesi günü (Türkiye saatiyle), YYYY-MM-DD
function weekStartInIstanbul(): string {
  const today = todayInIstanbul();
  const d = new Date(`${today}T12:00:00Z`);
  const dow = (d.getUTCDay() + 6) % 7; // pazartesi = 0
  d.setUTCDate(d.getUTCDate() - dow);
  return d.toISOString().slice(0, 10);
}

export type RecentWatch = {
  id: string;
  title: string;
  categoryLabel: string;
  language: string;
  startedAt: string;
  completed: boolean;
  stars: number;
};

export type ChatLine = { id: string; role: "child" | "assistant"; text: string; createdAt: string };

export type ParentDashboard = {
  child: Child;
  todayMin: number;
  dailyLimitMin: number;
  weekVideos: number;
  totalStars: number;
  newBadgesThisWeek: number[];
  recent: RecentWatch[];
  chats: ChatLine[];
};

export async function getParentDashboard(childId: string): Promise<ParentDashboard | null> {
  const supabase = await createClient();
  const today = todayInIstanbul();
  const weekStart = weekStartInIstanbul();

  const [childRes, statsRes, settingsRes, timeRes, weekRes, recentRes, chatRes] = await Promise.all([
    supabase.from("children").select("id, display_name, age, avatar_color").eq("id", childId).maybeSingle(),
    supabase.from("child_stats").select("total_stars, badges").eq("child_id", childId).maybeSingle(),
    supabase.from("settings").select("daily_limit_min").eq("child_id", childId).maybeSingle(),
    supabase.from("screen_time").select("seconds_used").eq("child_id", childId).eq("date", today).maybeSingle(),
    supabase
      .from("watch_log")
      .select("video_id")
      .eq("child_id", childId)
      .eq("completed", true)
      .gte("started_at", istanbulMidnight(weekStart)),
    supabase
      .from("watch_log")
      .select("id, started_at, completed, stars_earned, videos(title, category, language)")
      .eq("child_id", childId)
      .order("started_at", { ascending: false })
      .limit(10),
    supabase
      .from("chat_log")
      .select("id, role, text, created_at")
      .eq("child_id", childId)
      .order("created_at", { ascending: false })
      .limit(30),
  ]);

  if (!childRes.data) return null;

  const badges = (statsRes.data?.badges ?? []) as { threshold: number; earned_at: string }[];
  const weekStartMs = Date.parse(istanbulMidnight(weekStart));

  return {
    child: childRes.data as Child,
    todayMin: Math.round((timeRes.data?.seconds_used ?? 0) / 60),
    dailyLimitMin: settingsRes.data?.daily_limit_min ?? 30,
    // Bu hafta tamamlanan farklı videolar
    weekVideos: new Set((weekRes.data ?? []).map((w) => w.video_id)).size,
    totalStars: statsRes.data?.total_stars ?? 0,
    newBadgesThisWeek: badges
      .filter((b) => Date.parse(b.earned_at) >= weekStartMs)
      .map((b) => b.threshold),
    recent: (recentRes.data ?? []).map((w) => {
      const v = (Array.isArray(w.videos) ? w.videos[0] : w.videos) as
        | { title: string; category: string; language: string }
        | null;
      return {
        id: w.id,
        title: v?.title ?? "—",
        categoryLabel: (v && findCategory(v.category)?.label) ?? "",
        language: v?.language ?? "",
        startedAt: w.started_at,
        completed: w.completed,
        stars: w.stars_earned,
      };
    }),
    // Eskiden yeniye sırala (okuması kolay)
    chats: (chatRes.data ?? [])
      .map((c) => ({ id: c.id, role: c.role as ChatLine["role"], text: c.text, createdAt: c.created_at }))
      .reverse(),
  };
}

export type ChildSummary = Child & { todayMin: number; dailyLimitMin: number; totalStars: number };

// Veli paneli girişi: tüm çocukların bugünkü özeti
export async function getChildrenSummary(): Promise<ChildSummary[]> {
  const supabase = await createClient();
  const today = todayInIstanbul();
  const [kidsRes, statsRes, settingsRes, timeRes] = await Promise.all([
    supabase.from("children").select("id, display_name, age, avatar_color").order("created_at"),
    supabase.from("child_stats").select("child_id, total_stars"),
    supabase.from("settings").select("child_id, daily_limit_min"),
    supabase.from("screen_time").select("child_id, seconds_used").eq("date", today),
  ]);
  const stars = new Map((statsRes.data ?? []).map((s) => [s.child_id, s.total_stars]));
  const limits = new Map((settingsRes.data ?? []).map((s) => [s.child_id, s.daily_limit_min]));
  const used = new Map((timeRes.data ?? []).map((s) => [s.child_id, s.seconds_used]));
  return ((kidsRes.data ?? []) as Child[]).map((c) => ({
    ...c,
    todayMin: Math.round((used.get(c.id) ?? 0) / 60),
    dailyLimitMin: limits.get(c.id) ?? 30,
    totalStars: stars.get(c.id) ?? 0,
  }));
}

// "Ada" -> "Ada'nın", "Mert" -> "Mert'in" (Türkçe ilgi hâli eki)
export function possessive(name: string): string {
  const lower = name.toLocaleLowerCase("tr");
  const vowels = "aeıioöuü";
  const lastVowel = [...lower].reverse().find((ch) => vowels.includes(ch));
  const suffix =
    lastVowel === "a" || lastVowel === "ı"
      ? "ın"
      : lastVowel === "o" || lastVowel === "u"
        ? "un"
        : lastVowel === "ö" || lastVowel === "ü"
          ? "ün"
          : "in";
  const endsWithVowel = vowels.includes(lower.at(-1) ?? "");
  return `${name}'${endsWithVowel ? "n" : ""}${suffix}`;
}
