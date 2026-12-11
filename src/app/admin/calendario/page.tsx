import type { Metadata } from "next";
import { FormularioPeriodo } from "@/components/admin/FormularioPeriodo";
import { exigirAdmin } from "@/lib/admin";
import { dataLocal } from "@/lib/datas";
import { adicionarPeriodo, removerPeriodo } from "../acoes";

export const metadata: Metadata = { title: "Calendário · admin" };

type Periodo = {
  id: number;
  inicio: string;
  fim: string;
  tipo: string;
  nome: string;
  multiplicador: number;
};
const br = (d: string) => d.split("-").reverse().join("/");

export default async function AdminCalendario() {
  const { supabase } = await exigirAdmin();
  const { data } = await supabase.from("calendario").select("*").order("inicio");
  const hoje = dataLocal();
  const periodos = (data ?? []) as Periodo[];

  return (
    <section className="grid gap-6">
      <div>
        <h1 className="text-xl font-bold">Calendário de feriados e temporada</h1>
        <p className="mt-1 text-sm text-slate-500">
          Usado na lotação estimada. Feriados/eventos substituem o fator de fim de semana;
          temporadas multiplicam por cima.
        </p>
      </div>
      <FormularioPeriodo acao={adicionarPeriodo} />
      <div className="overflow-x-auto">
        <table className="tabela">
          <thead>
            <tr>
              <th>Período</th>
              <th>Nome</th>
              <th>Tipo</th>
              <th>Mult.</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {periodos.map((p) => (
              <tr key={p.id} className={p.fim < hoje ? "opacity-50" : ""}>
                <td className="whitespace-nowrap">
                  {br(p.inicio)}
                  {p.fim !== p.inicio && ` – ${br(p.fim)}`}
                  {p.inicio <= hoje && hoje <= p.fim && <span className="selo-ok ml-2">hoje</span>}
                </td>
                <td>{p.nome}</td>
                <td>{p.tipo}</td>
                <td>{Number(p.multiplicador).toFixed(2).replace(".", ",")}</td>
                <td>
                  <form action={removerPeriodo.bind(null, p.id)}>
                    <button className="text-xs text-red-700 hover:underline">remover</button>
                  </form>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
