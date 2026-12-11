import "server-only";
import { createClient } from "@supabase/supabase-js";
import { envPublico } from "@/lib/env";

/**
 * Cliente anônimo sem sessão, para leituras públicas em Server Components.
 *
 * O Next reaproveita GETs iguais na mesma renderização. Com `semMemo`, cada leitura vai ao
 * banco de novo (ex.: reler a previsão logo depois de atualizá-la).
 */
export function clientePublico({ semMemo = false } = {}) {
  const { url, anonKey } = envPublico();
  return createClient(url, anonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
    ...(semMemo && {
      global: {
        fetch: (entrada: RequestInfo | URL, init?: RequestInit) =>
          fetch(entrada, { ...init, signal: init?.signal ?? new AbortController().signal }),
      },
    }),
  });
}
