import { LoginForm } from "./login-form";

export const metadata = { title: "Veli girişi · United Kids" };

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ hata?: string }>;
}) {
  const { hata } = await searchParams;

  return (
    <main className="screen">
      <h1 className="title">Veli girişi</h1>
      <p className="muted">
        E-postanıza gelen bağlantıyla giriş yapın. İlk girişte hesabınız açılır.
      </p>
      <LoginForm linkError={hata === "baglanti"} />
    </main>
  );
}
