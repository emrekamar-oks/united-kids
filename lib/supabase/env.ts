// NEXT_PUBLIC_ değişkenleri derleme sırasında koda gömülür; bu yüzden
// process.env.X biçiminde doğrudan okunmalılar (dinamik anahtar çalışmaz).

export function supabaseUrl(): string {
  const v = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!v) throw new Error("NEXT_PUBLIC_SUPABASE_URL tanımlı değil (.env.local)");
  return v;
}

export function supabaseKey(): string {
  const v = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!v) throw new Error("NEXT_PUBLIC_SUPABASE_ANON_KEY tanımlı değil (.env.local)");
  return v;
}
