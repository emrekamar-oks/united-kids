import Link from "next/link";
import { notFound } from "next/navigation";
import { getParentDashboard, possessive } from "@/lib/parent-data";
import { requireParentGate } from "@/lib/parent-gate";
import { LimitControl } from "./limit-control";

export const metadata = { title: "Veli paneli · United Kids" };

const timeFmt = new Intl.DateTimeFormat("tr-TR", {
  timeZone: "Europe/Istanbul",
  day: "numeric",
  month: "short",
  hour: "2-digit",
  minute: "2-digit",
});

const LANG_LABEL: Record<string, string> = { en: "English", fr: "Français" };

// Ekran 5: Veli paneli (ebeveyn kapısının arkasında)
export default async function ParentChildPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await requireParentGate();
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const d = await getParentDashboard(id);
  if (!d) notFound();

  return (
    <main className="screen parent">
      <header className="home-top">
        <Link href="/veli" className="icon-btn" aria-label="Veli paneli">
          ←
        </Link>
        <h1 className="title" style={{ fontSize: 24 }}>{possessive(d.child.display_name)} bugünü</h1>
        <span />
      </header>

      <section className="stats" aria-label="Özet">
        <div className="stat">
          <strong>{d.weekVideos}</strong>
          <span className="muted">bu hafta video</span>
        </div>
        <div className="stat">
          <strong>{d.todayMin}</strong>
          <span className="muted">bugün dk</span>
        </div>
        <div className="stat">
          <strong>{d.newBadgesThisWeek.length > 0 ? `🏅 ${d.newBadgesThisWeek.length}` : "—"}</strong>
          <span className="muted">yeni rozet</span>
        </div>
      </section>
      <p className="muted small">Toplam ⭐ {d.totalStars} yıldız</p>

      <section className="stack">
        <h2 className="subtitle">Günlük ekran süresi</h2>
        <div className="card">
          <LimitControl childId={d.child.id} initial={d.dailyLimitMin} />
          <p className="muted small">Video ve sesli sohbet aynı süreden düşer. Bugün {d.todayMin} dk kullanıldı.</p>
        </div>
      </section>

      <section className="stack">
        <h2 className="subtitle">Son izlenenler</h2>
        {d.recent.length === 0 ? (
          <p className="muted">Henüz video izlenmedi.</p>
        ) : (
          <ul className="card plain-list">
            {d.recent.map((r) => (
              <li key={r.id} className="recent">
                <span aria-hidden>{r.stars > 0 ? "⭐" : r.completed ? "✅" : "▶"}</span>
                <span>
                  <strong>{r.title}</strong>
                  <span className="muted small block">
                    {r.categoryLabel} · {LANG_LABEL[r.language] ?? r.language} ·{" "}
                    {r.completed ? "tamamlandı" : "yarım kaldı"}
                  </span>
                </span>
                <span className="muted small">{timeFmt.format(new Date(r.startedAt))}</span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="stack">
        <h2 className="subtitle">SimulAI konuşmaları</h2>
        {d.chats.length === 0 ? (
          <p className="muted">Henüz konuşma yok.</p>
        ) : (
          <ul className="card plain-list chat">
            {d.chats.map((c) => (
              <li key={c.id} className={c.role === "child" ? "chat-child" : "chat-ai"}>
                <span className="muted small">
                  {c.role === "child" ? d.child.display_name : "Arkadaş"} · {timeFmt.format(new Date(c.createdAt))}
                </span>
                <span>{c.text}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}
