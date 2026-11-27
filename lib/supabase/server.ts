import "server-only";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { supabaseKey, supabaseUrl } from "./env";

// Sunucu bileşenleri, server action'lar ve route handler'lar için.
// Her istekte yeni istemci oluşturulmalı.
export async function createClient() {
  const cookieStore = await cookies();

  return createServerClient(supabaseUrl(), supabaseKey(), {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options),
          );
        } catch {
          // Sunucu bileşeninden çağrıldığında çerez yazılamaz;
          // oturum yenilemeyi middleware üstlenir.
        }
      },
    },
  });
}
