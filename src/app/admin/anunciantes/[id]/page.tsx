import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { FormularioAnunciante } from "@/components/admin/FormularioAnunciante";
import { exigirAdmin } from "@/lib/admin";
import { resumirMetricas, type Anunciante, type MetricaDia } from "@/lib/anunciantes";
import { salvarAnunciante } from "../../acoes";

export const metadata: Metadata = { title: "Anunciante · admin" };

export default async function EditarAnunciante({ params }: PageProps<"/admin/anunciantes/[id]">) {
  const { id } = await params;
  const { supabase } = await exigirAdmin();
  const [{ data: praias }, { data: estacionamentos }] = await Promise.all([
    supabase.from("praias").select("id, nome").order("nome"),
    supabase.from("estacionamentos").select("id, praia_id, nome").order("nome"),
  ]);
  const comum = { praias: praias ?? [], estacionamentos: estacionamentos ?? [] };

  if (id === "novo") {
    return (
      <section>
        <Link href="/admin/anunciantes" className="text-sm hover:underline">
          ← Anunciantes
        </Link>
        <h1 className="mt-2 text-xl font-bold">Novo anunciante</h1>
        <div className="mt-4">
          <FormularioAnunciante {...comum} acao={salvarAnunciante.bind(null, null)} />
        </div>
      </section>
    );
  }

  const [{ data }, { data: eventos }] = await Promise.all([
    supabase.from("anunciantes").select("*").eq("id", id).maybeSingle(),
    supabase
      .from("eventos_anuncio")
      .select("dia, visualizacoes, cliques")
      .eq("anunciante_id", id)
      .order("dia"),
  ]);
  if (!data) notFound();
  const a = data as Anunciante;
  const dias = (eventos ?? []) as MetricaDia[];
  const m = resumirMetricas(dias);

  return (
    <section>
      <Link href="/admin/anunciantes" className="text-sm hover:underline">
        ← Anunciantes
      </Link>
      <h1 className="mt-2 text-xl font-bold">{a.nome}</h1>
      <div className="mt-3 grid grid-cols-3 gap-2 text-center">
        {[
          ["Visualizações", m.visualizacoes.toLocaleString("pt-BR")],
          ["Cliques", m.cliques.toLocaleString("pt-BR")],
          ["CTR", `${m.ctr.toFixed(1).replace(".", ",")}%`],
        ].map(([r, v]) => (
          <div key={r} className="rounded-lg bg-slate-100 p-3 dark:bg-slate-800">
            <p className="text-xs text-slate-500">{r}</p>
            <p className="text-xl font-bold">{v}</p>
          </div>
        ))}
      </div>
      {dias.length > 0 && (
        <details className="mt-3 text-sm">
          <summary className="cursor-pointer">Por dia (para enviar ao cliente)</summary>
          <table className="tabela mt-2">
            <thead>
              <tr>
                <th>Dia</th>
                <th>Visualizações</th>
                <th>Cliques</th>
              </tr>
            </thead>
            <tbody>
              {dias.map((d) => (
                <tr key={d.dia}>
                  <td>{d.dia.split("-").reverse().join("/")}</td>
                  <td>{d.visualizacoes}</td>
                  <td>{d.cliques}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </details>
      )}
      <div className="mt-6">
        <FormularioAnunciante anunciante={a} {...comum} acao={salvarAnunciante.bind(null, a.id)} />
      </div>
    </section>
  );
}
