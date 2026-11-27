import Link from "next/link";
import { notFound } from "next/navigation";
import { getCategoryVideos, getChild, getChildHome, getVideo } from "@/lib/child-data";
import { findCategory, parseLanguage } from "@/lib/content";
import { signPlayback } from "@/lib/mux";
import { TimeRing } from "../../time-ring";
import { VideoPlayer } from "./player";

// Ekran 3: Video izleme
export default async function VideoPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string; videoId: string }>;
  searchParams: Promise<{ dil?: string }>;
}) {
  const { id, videoId } = await params;
  const lang = parseLanguage((await searchParams).dil);

  const [child, video] = await Promise.all([getChild(id), getVideo(videoId)]);
  if (!child || !video) notFound();

  const category = findCategory(video.category);
  if (!category) notFound();

  const [home, { videos }, tokens] = await Promise.all([
    getChildHome(child.id, lang),
    getCategoryVideos(child.id, category.key, lang),
    signPlayback(video.mux_playback_id),
  ]);

  const idx = videos.findIndex((v) => v.id === video.id);
  const next = idx >= 0 ? videos[idx + 1] : undefined;
  const backHref = `/cocuk/${child.id}/kategori/${category.key}?dil=${lang}`;

  return (
    <main className="screen watch">
      <header className="home-top">
        <Link href={backHref} className="icon-btn" aria-label="Geri">
          ←
        </Link>
        <h1 className="title" style={{ fontSize: 22 }}>{category.label}</h1>
        {home && <TimeRing remainingSec={home.remainingSec} limitMin={home.dailyLimitMin} />}
      </header>

      <VideoPlayer playbackId={video.mux_playback_id} tokens={tokens} title={video.title} />

      <p className="video-title">{video.title}</p>

      <div className="card star-hint">
        <span aria-hidden>⭐</span>
        <span>Videoyu bitir, yıldız kazan</span>
      </div>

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
