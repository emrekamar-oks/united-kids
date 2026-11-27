import Link from "next/link";
import { getChildrenSummary } from "@/lib/parent-data";
import { requireParentGate } from "@/lib/parent-gate";
import { signOut } from "../actions";
import { leaveParentArea } from "./actions";

export const metadata = { title: "Veli paneli · United Kids" };

// Veli alanı girişi: çocuk seçimi ve çıkış
export default async function ParentHomePage() {
  await requireParentGate();
  const kids = await getChildrenSummary();

  return (
    <main className="screen parent">
      <header className="home-top">
        <form action={leaveParentArea}>
          <button className="icon-btn" aria-label="Çocuk ekranına dön">
            ←
          </button>
        </form>
        <h1 className="title" style={{ fontSize: 24 }}>Veli paneli</h1>
        <span />
      </header>

      {kids.length === 0 ? (
        <p className="muted">Henüz çocuk profili yok.</p>
      ) : (
        <ul className="profiles">
          {kids.map((c) => (
            <li key={c.id}>
              <Link href={`/veli/${c.id}`} className="profile">
                <span
                  className="avatar"
                  style={{
                    background: c.avatar_color,
                    color: c.avatar_color === "#1B2B5A" ? "#fff" : "var(--navy)",
                  }}
                  aria-hidden
                >
                  {c.display_name.charAt(0).toLocaleUpperCase("tr")}
                </span>
                <span>
                  <span className="profile-name block">{c.display_name}</span>
                  <span className="muted small">
                    Bugün {c.todayMin} / {c.dailyLimitMin} dk · ⭐ {c.totalStars}
                  </span>
                </span>
                <span aria-hidden className="muted">›</span>
              </Link>
            </li>
          ))}
        </ul>
      )}

      <footer className="footer">
        <form action={signOut}>
          <button className="btn btn-ghost btn-block">Çıkış yap</button>
        </form>
      </footer>
    </main>
  );
}
