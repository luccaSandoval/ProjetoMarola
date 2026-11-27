"use client";

import { useEffect, useState } from "react";
import { descreverReporte, tempoRelativo } from "@/lib/reportes";
import { clienteNavegador } from "@/lib/supabase/navegador";

/** Conta uma visualização por reporte exibido (uma vez por sessão do navegador). */
export function RegistrarVisualizacoes({ ids }: { ids: string[] }) {
  useEffect(() => {
    if (ids.length === 0) return;
    let vistos: string[] = [];
    try {
      vistos = JSON.parse(sessionStorage.getItem("marola:vistos") ?? "[]");
    } catch {}
    const novos = ids.filter((id) => !vistos.includes(id));
    if (novos.length === 0) return;
    void clienteNavegador()
      .rpc("registrar_visualizacoes", { p_ids: novos })
      .then(() => undefined);
    try {
      sessionStorage.setItem("marola:vistos", JSON.stringify([...vistos, ...novos].slice(-200)));
    } catch {}
  }, [ids]);
  return null;
}

type MeuReporte = {
  id: string;
  tipo: string;
  valor: string;
  criado_em: string;
  visualizacoes: number;
};

/** "Seu aviso foi visto por N pessoas" para os reportes do próprio aparelho. */
export function MeusAvisos({ praiaId }: { praiaId: string }) {
  const [itens, setItens] = useState<MeuReporte[]>([]);
  useEffect(() => {
    const sb = clienteNavegador();
    void (async () => {
      const { data: sessao } = await sb.auth.getSession();
      if (!sessao.session) return;
      const { data } = await sb.rpc("meus_reportes");
      setItens(
        ((data ?? []) as (MeuReporte & { praia_id: string })[]).filter(
          (r) => r.praia_id === praiaId,
        ),
      );
    })();
  }, [praiaId]);

  if (itens.length === 0) return null;
  return (
    <ul className="mt-3 flex flex-col gap-1 text-sm">
      {itens.map((r) => (
        <li
          key={r.id}
          className="rabisco bg-blush-claro p-2 text-tinta dark:bg-slate-900 dark:text-slate-100"
        >
          Seu aviso “{descreverReporte(r.tipo, r.valor)}” ({tempoRelativo(r.criado_em)}) foi visto
          por <strong>{r.visualizacoes}</strong> {r.visualizacoes === 1 ? "pessoa" : "pessoas"}.
        </li>
      ))}
    </ul>
  );
}
