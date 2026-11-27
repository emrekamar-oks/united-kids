import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

// Ebeveyn kapısı geçildiğinde yazılan kısa ömürlü işaret. Bu bir güvenlik
// önlemi değildir (asıl koruma veli oturumu + RLS); çocuğun veli alanına
// geri tuşuyla ya da yanlışlıkla girmesini engeller.
export const GATE_COOKIE = "uk_veli_kapi";
export const GATE_TTL_SEC = 10 * 60;

export async function requireParentGate() {
  const store = await cookies();
  if (store.get(GATE_COOKIE)?.value !== "1") redirect("/");
}
