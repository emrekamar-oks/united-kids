import Link from "next/link";
import { notFound } from "next/navigation";
import { getCategoryVideos, getChild } from "@/lib/child-data";
import { findCategory, parseLanguage } from "@/lib/content";
import { requireTimeLeft } from "@/lib/screen-time";

function formatDuration(sec: number) {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

// Kategori: videoların listesi
export default async function CategoryPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string; kategori: string }>;
  searchParams: Promise<{ dil?: string }>;
}) {
  const { id, kategori } = await params;
  const lang = parseLanguage((await searchParams).dil);
  const category = findCategory(kategori);
  if (!category) notFound();

  const child = await getChild(id);
  if (!child) notFound();
  await requireTimeLeft(child.id, lang);

  const { videos, watched } = await getCategoryVideos(child.id, category.key, lang);

  return (
    <main className="screen">
      <header className="home-top">
        <Link href={`/cocuk/${child.id}?dil=${lang}`} className="icon-btn" aria-label="Geri">
          ←
        </Link>
        <h1 className="title" style={{ fontSize: 24 }}>{category.label}</h1>
        <span />
      </header>

      {videos.length === 0 ? (
        <div className="card empty-state">
          <span className="category-icon big" style={{ background: category.bg }} aria-hidden>
            {category.emoji}
          </span>
          <p className="muted">Videolar çok yakında burada.</p>
        </div>
      ) : (
        <ul className="video-list">
          {videos.map((v) => (
            <li key={v.id}>
              <Link href={`/cocuk/${child.id}/video/${v.id}?dil=${lang}`} className="video-item">
                <span className="category-icon" style={{ background: category.bg }} aria-hidden>
                  {watched.has(v.id) ? "⭐" : "▶"}
                </span>
                <span className="video-item-title">{v.title}</span>
                <span className="muted">{formatDuration(v.duration_sec)}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
