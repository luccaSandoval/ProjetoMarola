import "server-only";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { envPublico } from "@/lib/env";

/** Cliente Supabase para Server Components / Server Actions, com a sessão do usuário (RLS aplica). */
export async function criarClienteServidor() {
  const { url, anonKey } = envPublico();
  const cookieStore = await cookies();
  return createServerClient(url, anonKey, {
    cookies: {
      getAll: () => cookieStore.getAll(),
      setAll: (lista) => {
        try {
          lista.forEach(({ name, value, options }) => cookieStore.set(name, value, options));
        } catch {
          // Chamado de um Server Component: o proxy cuida de renovar a sessão.
        }
      },
    },
  });
}
