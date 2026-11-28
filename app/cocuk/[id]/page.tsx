import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getChildHome } from "@/lib/child-data";
import { CATEGORIES, LANGUAGES, parseLanguage } from "@/lib/content";
import { isTimeUp } from "@/lib/screen-time";
import { TimeRing } from "./time-ring";

// Ekran 2: Çocuğun ana ekranı
export default async function ChildHomePage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ dil?: string }>;
}) {
  const { id } = await params;
  const lang = parseLanguage((await searchParams).dil);
  const data = await getChildHome(id, lang);
  if (!data) notFound();
  if (isTimeUp(data.remainingSec)) redirect(`/cocuk/${id}/bitti?dil=${lang}`);

  const { child, totalStars, dailyLimitMin, remainingSec, categories } = data;

  return (
    <main className="screen home">
      <header className="home-top">
        <Link href="/" className="icon-btn" aria-label="Profil değiştir">
          ←
        </Link>
        <div className="stars" aria-label={`${totalStars} yıldız`}>
          <span aria-hidden>⭐</span>
          <strong>{totalStars}</strong>
        </div>
        <TimeRing remainingSec={remainingSec} limitMin={dailyLimitMin} />
      </header>

      <h1 className="title">Merhaba {child.display_name}!</h1>

      <nav className="lang-toggle" aria-label="Dil">
        {LANGUAGES.map((l) => (
          <Link
            key={l.key}
            href={`/cocuk/${child.id}?dil=${l.key}`}
            className={l.key === lang ? "lang active" : "lang"}
            aria-current={l.key === lang ? "true" : undefined}
            replace
          >
            {l.label}
          </Link>
        ))}
      </nav>

      <ul className="categories">
        {CATEGORIES.map((c) => {
          const p = categories.find((x) => x.key === c.key)!;
          return (
            <li key={c.key}>
              <Link href={`/cocuk/${child.id}/kategori/${c.key}?dil=${lang}`} className="category">
                <span className="category-icon" style={{ background: c.bg }} aria-hidden>
                  {c.emoji}
                </span>
                <span className="category-name">{c.label}</span>
                <span className="muted category-progress">
                  {p.total > 0 ? `${p.watched} / ${p.total} video` : "Yakında"}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>

      <Link href={`/cocuk/${child.id}/sohbet?dil=${lang}`} className="btn btn-primary talk-btn">
        <span aria-hidden>🎤</span> Arkadaşla konuş
      </Link>
    </main>
  );
}
