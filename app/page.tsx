// Gün 1 / Adım 1: yer tutucu. Profil seçimi ekranı Adım 3'te gelecek.
export default function Home() {
  return (
    <main
      style={{
        maxWidth: 390,
        margin: "0 auto",
        minHeight: "100dvh",
        padding: 24,
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        gap: 12,
        textAlign: "center",
      }}
    >
      <h1 style={{ fontWeight: 800, fontSize: 28 }}>Bugün kim oynuyor?</h1>
      <p style={{ color: "var(--muted)" }}>Çok yakında burada.</p>
    </main>
  );
}
