import { LoginForm } from "./login-form";

export const metadata = { title: "Veli girişi · United Kids" };

export default function LoginPage() {
  return (
    <main className="screen">
      <h1 className="title">Veli girişi</h1>
      <p className="muted">E-postanıza gelen kodla giriş yapın. İlk girişte hesabınız açılır.</p>
      <LoginForm />
    </main>
  );
}
