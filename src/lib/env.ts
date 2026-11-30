/** Leitura centralizada das variáveis de ambiente. */

/**
 * URL do Supabase usada pelo SERVIDOR. Normalmente é a mesma do navegador; em ambientes como o
 * GitHub Codespaces o navegador acessa o Supabase pelo próprio app (rota /supabase) e o servidor
 * fala direto com o endereço interno (SUPABASE_URL_INTERNA).
 */
export function urlSupabaseServidor() {
  return process.env.SUPABASE_URL_INTERNA || process.env.NEXT_PUBLIC_SUPABASE_URL;
}

/** URL + chave anônima para clientes criados no servidor. */
export function envPublico() {
  const url = urlSupabaseServidor();
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anonKey) {
    throw new Error(
      "Configure NEXT_PUBLIC_SUPABASE_URL e NEXT_PUBLIC_SUPABASE_ANON_KEY no .env.local (veja .env.example).",
    );
  }
  return { url, anonKey };
}
