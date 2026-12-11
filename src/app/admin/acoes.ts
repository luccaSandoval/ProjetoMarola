"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { exigirAdmin } from "@/lib/admin";
import { executarIngestao, type Fonte } from "@/lib/ingestao";
import { clienteServico } from "@/lib/supabase/servico";
import { lerFormularioAnunciante } from "@/lib/anunciantes";
import { lerPeriodoCalendario, validarPesos } from "@/lib/admin-validacao";
import { lerFormularioEstacionamento } from "@/lib/estacionamento/formulario";
import { lerFormularioPraia } from "@/lib/praias/formulario";
import { criarClienteServidor } from "@/lib/supabase/server";

export async function entrar(form: FormData) {
  const supabase = await criarClienteServidor();
  const { error } = await supabase.auth.signInWithPassword({
    email: String(form.get("email") ?? ""),
    password: String(form.get("senha") ?? ""),
  });
  if (error) redirect("/admin/login?erro=credenciais");
  redirect("/admin");
}

export async function sair() {
  const supabase = await criarClienteServidor();
  await supabase.auth.signOut();
  redirect("/admin/login");
}

function errosPorCampo(issues: { path: PropertyKey[]; message: string }[]) {
  const erros: Record<string, string[]> = {};
  for (const issue of issues) {
    const campo = String(issue.path[0] ?? "geral");
    (erros[campo] ??= []).push(issue.message);
  }
  return erros;
}

export type EstadoFormulario = { erro?: string; erros?: Record<string, string[]>; ok?: boolean };

export async function salvarPraia(
  id: string | null,
  _estado: EstadoFormulario,
  form: FormData,
): Promise<EstadoFormulario> {
  const { supabase } = await exigirAdmin();
  const r = lerFormularioPraia(form);
  if (!r.success)
    return { erro: "Corrija os campos destacados.", erros: errosPorCampo(r.error.issues) };
  const consulta = id
    ? supabase.from("praias").update(r.data).eq("id", id).select("id").single()
    : supabase.from("praias").insert(r.data).select("id").single();
  const { data, error } = await consulta;
  if (error) return { erro: `Não foi possível salvar: ${error.message}` };
  revalidatePath("/", "layout");
  if (!id) redirect(`/admin/praias/${data.id}`);
  return { ok: true };
}

export async function rodarIngestao(fonte: Fonte) {
  await exigirAdmin();
  // A escrita usa a service role (as tabelas de cache não aceitam escrita via RLS).
  await executarIngestao(clienteServico(), fonte);
  revalidatePath("/", "layout");
}

export async function salvarEstacionamento(
  id: string | null,
  _estado: EstadoFormulario,
  form: FormData,
): Promise<EstadoFormulario> {
  const { supabase } = await exigirAdmin();
  const r = lerFormularioEstacionamento(form);
  if (!r.success)
    return { erro: "Corrija os campos destacados.", erros: errosPorCampo(r.error.issues) };
  const consulta = id
    ? supabase.from("estacionamentos").update(r.data).eq("id", id).select("id").single()
    : supabase
        .from("estacionamentos")
        .insert({ ...r.data, fonte: "manual" })
        .select("id")
        .single();
  const { data, error } = await consulta;
  if (error) return { erro: `Não foi possível salvar: ${error.message}` };
  revalidatePath("/", "layout");
  if (!id) redirect(`/admin/estacionamentos/${data.id}`);
  return { ok: true };
}

export async function removerEstacionamento(id: string) {
  const { supabase } = await exigirAdmin();
  await supabase.from("estacionamentos").delete().eq("id", id);
  revalidatePath("/", "layout");
  redirect("/admin/estacionamentos");
}

export async function salvarAnunciante(
  id: string | null,
  _estado: EstadoFormulario,
  form: FormData,
): Promise<EstadoFormulario> {
  const { supabase } = await exigirAdmin();
  const r = lerFormularioAnunciante(form);
  if (!r.success)
    return { erro: "Corrija os campos destacados.", erros: errosPorCampo(r.error.issues) };
  const consulta = id
    ? supabase.from("anunciantes").update(r.data).eq("id", id).select("id").single()
    : supabase.from("anunciantes").insert(r.data).select("id").single();
  const { data, error } = await consulta;
  if (error) return { erro: `Não foi possível salvar: ${error.message}` };
  revalidatePath("/", "layout");
  if (!id) redirect(`/admin/anunciantes/${data.id}`);
  return { ok: true };
}

export async function adicionarPeriodo(
  _estado: EstadoFormulario,
  form: FormData,
): Promise<EstadoFormulario> {
  const { supabase } = await exigirAdmin();
  const r = lerPeriodoCalendario(form);
  if (!r.success)
    return { erro: "Corrija os campos destacados.", erros: errosPorCampo(r.error.issues) };
  const { error } = await supabase.from("calendario").insert(r.data);
  if (error) return { erro: `Não foi possível salvar: ${error.message}` };
  revalidatePath("/", "layout");
  return { ok: true };
}

export async function removerPeriodo(id: number) {
  const { supabase } = await exigirAdmin();
  await supabase.from("calendario").delete().eq("id", id);
  revalidatePath("/", "layout");
}

export async function salvarPesos(
  _estado: EstadoFormulario,
  form: FormData,
): Promise<EstadoFormulario> {
  const { supabase } = await exigirAdmin();
  const r = validarPesos(String(form.get("pesos") ?? ""));
  if (!r.ok) return { erro: r.erro };
  const { error } = await supabase.from("config_motor").update({ pesos: r.pesos }).eq("id", 1);
  if (error) return { erro: `Não foi possível salvar: ${error.message}` };
  revalidatePath("/", "layout");
  return { ok: true };
}

export async function corrigirBalneabilidade(praiaId: string, form: FormData) {
  await exigirAdmin();
  const status = String(form.get("status"));
  if (!["propria", "impropria", "sem_dados"].includes(status)) return;
  // Correção manual: vale até a próxima ingestão da CETESB.
  await clienteServico().from("balneabilidade").upsert({
    praia_id: praiaId,
    status,
    fonte: "manual",
    atualizado_em: new Date().toISOString(),
  });
  revalidatePath("/", "layout");
}
