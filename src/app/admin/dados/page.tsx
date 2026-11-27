import type { Metadata } from "next";
import { exigirAdmin } from "@/lib/admin";
import { FONTES } from "@/lib/ingestao";
import { corrigirBalneabilidade, rodarIngestao } from "../acoes";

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
  const { data: aguas } = await supabase
    .from("praias")
    .select("id, nome, balneabilidade(status, data_amostra, fonte)")
    .order("nome");
  type LinhaAgua = {
    id: string;
    nome: string;
    balneabilidade: { status: string; data_amostra: string | null; fonte: string } | null;
  };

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
      <h2 className="mt-8 font-semibold">Balneabilidade (correção manual)</h2>
      <p className="text-xs text-slate-500">
        Uma correção manual vale até a próxima importação da CETESB.
      </p>
      <div className="mt-2 overflow-x-auto">
        <table className="tabela">
          <tbody>
            {((aguas ?? []) as unknown as LinhaAgua[]).map((p) => (
              <tr key={p.id}>
                <td>{p.nome}</td>
                <td className="text-xs text-slate-500">
                  {p.balneabilidade?.fonte ?? "—"}
                  {p.balneabilidade?.data_amostra && ` · ${p.balneabilidade.data_amostra}`}
                </td>
                <td>
                  <form action={corrigirBalneabilidade.bind(null, p.id)} className="flex gap-2">
                    <select
                      name="status"
                      defaultValue={p.balneabilidade?.status ?? "sem_dados"}
                      className="campo"
                    >
                      <option value="propria">Própria</option>
                      <option value="impropria">Imprópria</option>
                      <option value="sem_dados">Sem dados</option>
                    </select>
                    <button className="rounded border px-2 text-xs">Salvar</button>
                  </form>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h2 className="mt-8 font-semibold">Histórico de importações</h2>
      <div className="mt-2 overflow-x-auto">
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
