import Link from "next/link";
import { notFound } from "next/navigation";
import { findCategory, parseLanguage } from "@/lib/content";

// Yer tutucu: video listesi ve oynatma Gün 1 / Adım 4'te gelecek.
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

  return (
    <main className="screen">
      <header className="home-top">
        <Link href={`/cocuk/${id}?dil=${lang}`} className="icon-btn" aria-label="Geri">
          ←
        </Link>
        <h1 className="title" style={{ fontSize: 24 }}>{category.label}</h1>
        <span />
      </header>
      <div className="card empty-state">
        <span className="category-icon big" style={{ background: category.bg }} aria-hidden>
          {category.emoji}
        </span>
        <p className="muted">Videolar çok yakında burada.</p>
      </div>
    </main>
  );
}
