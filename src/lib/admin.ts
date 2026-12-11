import "server-only";
import { redirect } from "next/navigation";
import { criarClienteServidor } from "@/lib/supabase/server";

/** Garante que o usuário logado é admin; caso contrário, redireciona para o login. */
export async function exigirAdmin() {
  const supabase = await criarClienteServidor();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user || user.is_anonymous) redirect("/admin/login");
  const { data: ehAdmin } = await supabase.rpc("eh_admin");
  if (!ehAdmin) redirect("/admin/login?erro=sem-permissao");
  return { supabase, user };
}
