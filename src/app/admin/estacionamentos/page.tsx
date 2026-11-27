import type { Metadata } from "next";
import Link from "next/link";
import { exigirAdmin } from "@/lib/admin";
import { ROTULO_TIPO, type Estacionamento } from "@/lib/estacionamento";

export const metadata: Metadata = { title: "Estacionamentos · admin" };

export default async function AdminEstacionamentos({
  searchParams,
}: PageProps<"/admin/estacionamentos">) {
  const { praia } = await searchParams;
  const { supabase } = await exigirAdmin();
  const { data: praias } = await supabase.from("praias").select("id, nome").order("nome");
  let consulta = supabase.from("estacionamentos").select("*").order("praia_id");
  if (typeof praia === "string" && praia) consulta = consulta.eq("praia_id", praia);
  const { data } = await consulta;
  const itens = (data ?? []) as Estacionamento[];
  const nomePraia = new Map((praias ?? []).map((p) => [p.id, p.nome]));

  return (
    <section>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-xl font-bold">Estacionamentos ({itens.length})</h1>
        <Link
          href={`/admin/estacionamentos/novo${typeof praia === "string" ? `?praia=${praia}` : ""}`}
          className="botao"
        >
          Novo ponto
        </Link>
      </div>
      <form className="mt-3 flex gap-2">
        <select
          name="praia"
          defaultValue={typeof praia === "string" ? praia : ""}
          className="campo"
        >
          <option value="">Todas as praias</option>
          {(praias ?? []).map((p) => (
            <option key={p.id} value={p.id}>
              {p.nome}
            </option>
          ))}
        </select>
        <button className="rounded border px-3 text-sm">Filtrar</button>
      </form>
      <p className="mt-2 text-xs text-slate-500">
        Pontos vindos do OpenStreetMap entram como &quot;a validar&quot;. Para importar:{" "}
        <code>npm run ingerir -- estacionamentos</code> ou a tela Dados públicos.
      </p>
      <div className="mt-4 overflow-x-auto">
        <table className="tabela">
          <thead>
            <tr>
              <th>Praia</th>
              <th>Nome / tipo</th>
              <th>Preço</th>
              <th>Fonte</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {itens.map((e) => (
              <tr key={e.id} className={e.ativo ? "" : "opacity-50"}>
                <td>{nomePraia.get(e.praia_id)}</td>
                <td>
                  <Link
                    href={`/admin/estacionamentos/${e.id}`}
                    className="font-medium hover:underline"
                  >
                    {e.nome ?? "(sem nome)"}
                  </Link>
                  <br />
                  <span className="text-xs text-slate-500">{ROTULO_TIPO[e.tipo]}</span>
                </td>
                <td>{e.preco_medio !== null ? `R$ ${Number(e.preco_medio).toFixed(2)}` : "—"}</td>
                <td>{e.fonte === "osm" ? "OSM" : "Manual"}</td>
                <td>
                  {e.status_validacao === "validado" ? (
                    <span className="selo-ok">Validado</span>
                  ) : (
                    <span className="selo-alerta">A validar</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {itens.length === 0 && (
          <p className="mt-4 text-sm text-slate-500">Nenhum ponto cadastrado.</p>
        )}
      </div>
    </section>
  );
}
