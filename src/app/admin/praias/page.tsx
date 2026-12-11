import type { Metadata } from "next";
import Link from "next/link";
import { exigirAdmin } from "@/lib/admin";
import { ROTULOS, type Praia } from "@/lib/tipos";

export const metadata: Metadata = { title: "Praias · admin" };

export default async function AdminPraias() {
  const { supabase } = await exigirAdmin();
  const { data, error } = await supabase
    .from("praias")
    .select("id, slug, nome, regiao, abrigo, status_validacao, campos_a_validar, ativo")
    .order("nome");
  const praias = (data ?? []) as Pick<
    Praia,
    "id" | "slug" | "nome" | "regiao" | "abrigo" | "status_validacao" | "campos_a_validar" | "ativo"
  >[];

  return (
    <section>
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold">Praias ({praias.length})</h1>
        <Link href="/admin/praias/nova" className="botao">
          Nova praia
        </Link>
      </div>
      {error && <p className="mt-4 text-red-700">Erro: {error.message}</p>}
      <div className="mt-4 overflow-x-auto">
        <table className="tabela">
          <thead>
            <tr>
              <th>Nome</th>
              <th>Região</th>
              <th>Abrigo</th>
              <th>Validação</th>
            </tr>
          </thead>
          <tbody>
            {praias.map((p) => (
              <tr key={p.id} className={p.ativo ? "" : "opacity-50"}>
                <td>
                  <Link href={`/admin/praias/${p.id}`} className="font-medium hover:underline">
                    {p.nome}
                  </Link>
                </td>
                <td>{ROTULOS.regiao[p.regiao]}</td>
                <td>{ROTULOS.abrigo[p.abrigo]}</td>
                <td>
                  {p.status_validacao === "validado" ? (
                    <span className="selo-ok">Validado</span>
                  ) : (
                    <span className="selo-alerta" title={p.campos_a_validar.join(", ")}>
                      A validar ({p.campos_a_validar.length})
                    </span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
