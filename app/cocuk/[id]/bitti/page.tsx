import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getChild } from "@/lib/child-data";
import { parseLanguage } from "@/lib/content";
import { getTimeStatus, isTimeUp } from "@/lib/screen-time";
import { ParentGate } from "../../../parent-gate";
import { signOut } from "../../../actions";

// Süre dolunca açılan nazik kapanış. Buradan yalnızca ebeveyn kapısıyla çıkılır.
export default async function TimeUpPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ dil?: string }>;
}) {
  const { id } = await params;
  const lang = parseLanguage((await searchParams).dil);
  const child = await getChild(id);
  if (!child) notFound();

  // Veli limiti artırdıysa çocuk kaldığı yerden (aynı dilde) devam edebilir.
  const time = await getTimeStatus(child.id);
  if (!isTimeUp(time.remainingSec)) redirect(`/cocuk/${child.id}?dil=${lang}`);

  return (
    <main className="screen time-up">
      <div className="time-up-body">
        <span className="time-up-moon" aria-hidden>🌙</span>
        <h1 className="title">Bugünlük bu kadar, {child.display_name}!</h1>
        <p className="muted time-up-text">Çok güzel izledin. Yarın yeni videolar seni bekliyor.</p>
        <span className="time-up-stars" aria-hidden>⭐ ⭐ ⭐</span>
      </div>

      <footer className="footer">
        <ParentGate label="Veli girişi">
          <div className="stack">
            <Link href={`/veli/${child.id}`} className="btn btn-primary btn-block">
              Veli paneli (süreyi ayarla)
            </Link>
            <Link href="/" className="btn btn-outline btn-block">
              Profillere dön
            </Link>
            <form action={signOut}>
              <button className="btn btn-ghost btn-block">Çıkış yap</button>
            </form>
          </div>
        </ParentGate>
      </footer>
    </main>
  );
}
