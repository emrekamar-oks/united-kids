import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";

// E-postadaki giriş bağlantısı Supabase üzerinden buraya ?code=... ile döner.
// Kod, giriş isteğinin yapıldığı tarayıcıdaki çerezle (PKCE) oturuma çevrilir.
export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl;
  const code = searchParams.get("code");

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      return NextResponse.redirect(`${origin}/`);
    }
  }

  return NextResponse.redirect(`${origin}/giris?hata=baglanti`);
}
