import Link from "next/link";
import { notFound } from "next/navigation";
import { getCategoryVideos, getChild, getVideo } from "@/lib/child-data";
import { findCategory, parseLanguage } from "@/lib/content";
import { signPlayback } from "@/lib/mux";
import { requireTimeLeft } from "@/lib/screen-time";
import { VideoWatch } from "./player";

// Ekran 3: Video izleme
export default async function VideoPage({
  params,
}: {
  params: Promise<{ id: string; videoId: string }>;
}) {
  const { id, videoId } = await params;

  const [child, video] = await Promise.all([getChild(id), getVideo(videoId)]);
  if (!child || !video) notFound();

  const category = findCategory(video.category);
  if (!category) notFound();
  // Dil videonun kendisinden gelir (adres çubuğundaki ?dil eksik ya da yanlış olabilir).
  const lang = parseLanguage(video.language);

  // Süre dolduysa kapanış ekranına gider; imzalı token hiç üretilmez.
  const time = await requireTimeLeft(child.id, lang);

  const [{ videos }, tokens] = await Promise.all([
    getCategoryVideos(child.id, category.key, lang),
    signPlayback(video.mux_playback_id),
  ]);

  const idx = videos.findIndex((v) => v.id === video.id);
  const next = idx >= 0 ? videos[idx + 1] : undefined;
  const backHref = `/cocuk/${child.id}/kategori/${category.key}?dil=${lang}`;

  return (
    <main className="screen watch">
      <VideoWatch
        childId={child.id}
        videoId={video.id}
        playbackId={video.mux_playback_id}
        tokens={tokens}
        title={video.title}
        durationSec={video.duration_sec}
        categoryLabel={category.label}
        backHref={backHref}
        remainingSec={time.remainingSec}
        dailyLimitMin={time.dailyLimitMin}
        lang={lang}
      />

      {next && (
        <Link href={`/cocuk/${child.id}/video/${next.id}?dil=${lang}`} className="card next-card">
          <span className="muted">Sıradaki</span>
          <strong>{next.title}</strong>
          <span aria-hidden className="next-arrow">→</span>
        </Link>
      )}
    </main>
  );
}
