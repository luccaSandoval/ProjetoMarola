import { createClient } from "@supabase/supabase-js";

/**
 * Cliente com a service role: ignora RLS. Use SOMENTE em scripts e rotas de cron no servidor.
 * Nunca importe em componentes de cliente.
 */
export function clienteServico() {
  const url = process.env.SUPABASE_URL_INTERNA || process.env.NEXT_PUBLIC_SUPABASE_URL;
  const chave = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !chave) {
    throw new Error("Configure NEXT_PUBLIC_SUPABASE_URL e SUPABASE_SERVICE_ROLE_KEY.");
  }
  return createClient(url, chave, { auth: { persistSession: false, autoRefreshToken: false } });
}
