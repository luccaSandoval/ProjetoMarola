import { clienteNavegador } from "@/lib/supabase/navegador";

/** Garante uma sessão (anônima) no Supabase e devolve o cliente do navegador. */
export async function clienteComSessao() {
  const sb = clienteNavegador();
  const { data } = await sb.auth.getSession();
  if (!data.session) {
    const { error } = await sb.auth.signInAnonymously();
    if (error) throw error;
  }
  return sb;
}
