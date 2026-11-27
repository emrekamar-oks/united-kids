import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import type { Child } from "@/lib/children";
import { AddChildForm } from "./add-child-form";
import { ParentGate } from "./parent-gate";
import { signOut } from "./actions";

// Ekran 1: Profil seçimi
export default async function ProfilesPage() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("children")
    .select("id, display_name, age, avatar_color")
    .order("created_at", { ascending: true });

  const children = (data ?? []) as Child[];

  return (
    <main className="screen">
      <h1 className="title">Bugün kim oynuyor?</h1>

      {error && <p className="error">Profiller yüklenemedi.</p>}

      <ul className="profiles">
        {children.map((c) => (
          <li key={c.id}>
            <Link href={`/cocuk/${c.id}`} className="profile">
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
            <span className="profile-name">{c.display_name}</span>
            <span className="muted">{c.age} yaş</span>
            </Link>
          </li>
        ))}
      </ul>

      {children.length === 0 && !error && (
        <p className="muted">Henüz çocuk profili yok. Bir tane ekleyin.</p>
      )}

      <AddChildForm />

      <footer className="footer">
        <ParentGate label="Veli girişi">
          <div className="stack">
            <Link href="/veli" className="btn btn-primary btn-block">
              Veli paneli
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
