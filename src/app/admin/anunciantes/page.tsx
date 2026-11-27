import type { Metadata } from "next";
import Link from "next/link";
import { exigirAdmin } from "@/lib/admin";
import { dataLocal } from "@/lib/datas";
import {
  resumirMetricas,
  ROTULO_CATEGORIA,
  type Anunciante,
  type MetricaDia,
} from "@/lib/anunciantes";

export const metadata: Metadata = { title: "Anunciantes · admin" };

export default async function AdminAnunciantes() {
  const { supabase } = await exigirAdmin();
  const [{ data: anunciantes }, { data: praias }, { data: eventos }] = await Promise.all([
    supabase.from("anunciantes").select("*").order("fim", { ascending: false }),
    supabase.from("praias").select("id, nome"),
    supabase.from("eventos_anuncio").select("anunciante_id, dia, visualizacoes, cliques"),
  ]);
  const nomePraia = new Map((praias ?? []).map((p) => [p.id, p.nome]));
  const hoje = dataLocal();
  const porAnunciante = new Map<string, MetricaDia[]>();
  for (const e of (eventos ?? []) as (MetricaDia & { anunciante_id: string })[]) {
    const l = porAnunciante.get(e.anunciante_id) ?? [];
    l.push(e);
    porAnunciante.set(e.anunciante_id, l);
  }

  return (
    <section>
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold">Anunciantes</h1>
        <Link href="/admin/anunciantes/novo" className="botao">
          Novo anunciante
        </Link>
      </div>
      <div className="mt-4 overflow-x-auto">
        <table className="tabela">
          <thead>
            <tr>
              <th>Anunciante</th>
              <th>Praia</th>
              <th>Período</th>
              <th>Visualizações</th>
              <th>Cliques</th>
              <th>CTR</th>
            </tr>
          </thead>
          <tbody>
            {((anunciantes ?? []) as Anunciante[]).map((a) => {
              const m = resumirMetricas(porAnunciante.get(a.id) ?? []);
              const vigente = a.ativo && a.inicio <= hoje && hoje <= a.fim;
              return (
                <tr key={a.id}>
                  <td>
                    <Link
                      href={`/admin/anunciantes/${a.id}`}
                      className="font-medium hover:underline"
                    >
                      {a.nome}
                    </Link>
                    <br />
                    <span className="text-xs text-slate-500">{ROTULO_CATEGORIA[a.categoria]}</span>
                  </td>
                  <td>{nomePraia.get(a.praia_id)}</td>
                  <td className="whitespace-nowrap">
                    {a.inicio.split("-").reverse().join("/")} –{" "}
                    {a.fim.split("-").reverse().join("/")}
                    <br />
                    {vigente ? (
                      <span className="selo-ok">no ar</span>
                    ) : (
                      <span className="selo-alerta">fora do ar</span>
                    )}
                  </td>
                  <td>{m.visualizacoes}</td>
                  <td>{m.cliques}</td>
                  <td>{m.ctr.toFixed(1).replace(".", ",")}%</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
