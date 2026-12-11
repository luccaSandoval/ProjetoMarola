import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { FormularioEstacionamento } from "@/components/admin/FormularioEstacionamento";
import { exigirAdmin } from "@/lib/admin";
import type { Estacionamento } from "@/lib/estacionamento";
import { removerEstacionamento, salvarEstacionamento } from "../../acoes";

export const metadata: Metadata = { title: "Estacionamento · admin" };

export default async function EditarEstacionamento({
  params,
  searchParams,
}: PageProps<"/admin/estacionamentos/[id]">) {
  const { id } = await params;
  const { praia } = await searchParams;
  const { supabase } = await exigirAdmin();
  const { data: praias } = await supabase.from("praias").select("id, nome").order("nome");

  if (id === "novo") {
    return (
      <section>
        <Link href="/admin/estacionamentos" className="text-sm hover:underline">
          ← Estacionamentos
        </Link>
        <h1 className="mt-2 text-xl font-bold">Novo ponto de estacionamento</h1>
        <div className="mt-4">
          <FormularioEstacionamento
            praias={praias ?? []}
            praiaPadrao={typeof praia === "string" ? praia : undefined}
            acao={salvarEstacionamento.bind(null, null)}
          />
        </div>
      </section>
    );
  }

  const { data } = await supabase.from("estacionamentos").select("*").eq("id", id).maybeSingle();
  if (!data) notFound();
  const e = data as Estacionamento;

  return (
    <section>
      <Link href="/admin/estacionamentos" className="text-sm hover:underline">
        ← Estacionamentos
      </Link>
      <h1 className="mt-2 text-xl font-bold">{e.nome ?? "Ponto sem nome"}</h1>
      <p className="text-xs text-slate-500">
        Fonte: {e.fonte === "osm" ? "OpenStreetMap" : "manual"}
      </p>
      <div className="mt-4">
        <FormularioEstacionamento
          estacionamento={e}
          praias={praias ?? []}
          acao={salvarEstacionamento.bind(null, e.id)}
        />
      </div>
      <form action={removerEstacionamento.bind(null, e.id)} className="mt-6">
        <button className="text-sm text-red-700 hover:underline">Excluir este ponto</button>
      </form>
    </section>
  );
}
