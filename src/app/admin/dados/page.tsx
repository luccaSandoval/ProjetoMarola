import type { Metadata } from "next";
import { exigirAdmin } from "@/lib/admin";
import { FONTES } from "@/lib/ingestao";
import { rodarIngestao } from "../acoes";

export const metadata: Metadata = { title: "Dados públicos · admin" };

type Ingestao = {
  id: number;
  fonte: string;
  iniciado_em: string;
  finalizado_em: string | null;
  sucesso: boolean | null;
  mensagem: string | null;
};

const ROTULO: Record<string, string> = {
  previsao: "Mar e tempo (Open-Meteo)",
  balneabilidade: "Balneabilidade (CETESB)",
  estacionamentos: "Estacionamentos (OpenStreetMap)",
};

export default async function AdminDados() {
  const { supabase } = await exigirAdmin();
  const { data } = await supabase
    .from("ingestoes")
    .select("*")
    .order("iniciado_em", { ascending: false })
    .limit(30);
  const ingestoes = (data ?? []) as Ingestao[];

  return (
    <section>
      <h1 className="text-xl font-bold">Dados públicos</h1>
      <p className="mt-1 text-sm text-slate-500">
        Em produção, rode <code>npm run ingerir:agendado</code> (ou um cron chamando{" "}
        <code>/api/cron/todas</code>). Aqui você pode forçar uma atualização.
      </p>
      <div className="mt-4 flex flex-wrap gap-2">
        {FONTES.map((f) => (
          <form key={f} action={rodarIngestao.bind(null, f)}>
            <button className="botao">Atualizar {ROTULO[f]}</button>
          </form>
        ))}
      </div>
      <div className="mt-6 overflow-x-auto">
        <table className="tabela">
          <thead>
            <tr>
              <th>Quando</th>
              <th>Fonte</th>
              <th>Resultado</th>
            </tr>
          </thead>
          <tbody>
            {ingestoes.map((i) => (
              <tr key={i.id}>
                <td className="whitespace-nowrap">
                  {new Date(i.iniciado_em).toLocaleString("pt-BR", {
                    timeZone: "America/Sao_Paulo",
                  })}
                </td>
                <td>{ROTULO[i.fonte] ?? i.fonte}</td>
                <td>
                  {i.sucesso === null ? (
                    <span className="selo-alerta">em andamento</span>
                  ) : i.sucesso ? (
                    <span className="selo-ok">ok</span>
                  ) : (
                    <span className="rounded bg-red-100 px-2 py-0.5 text-xs text-red-800">
                      falhou
                    </span>
                  )}{" "}
                  <span className="text-xs text-slate-500">{i.mensagem}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
