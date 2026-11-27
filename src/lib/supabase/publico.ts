import "server-only";
import { createClient } from "@supabase/supabase-js";
import { envPublico } from "@/lib/env";

/** Cliente anônimo sem sessão, para leituras públicas em Server Components. */
export function clientePublico() {
  const { url, anonKey } = envPublico();
  return createClient(url, anonKey, { auth: { persistSession: false, autoRefreshToken: false } });
}
