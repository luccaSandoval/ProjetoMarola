"use client";

import { useState } from "react";
import { Traco } from "@/components/ui/Tracos";
import { MENSAGEM_ERRO_LOCAL, pedirLocal, useLocal, type ErroLocal } from "@/lib/aparelho";

/**
 * Pílula do topo da Home. Sem local guardado, oferece "Ver distâncias"; com local, mostra a
 * cidade. O local é usado só no aparelho para calcular distância e tempo de carro.
 */
export function BotaoLocal() {
  const local = useLocal();
  const [estado, setEstado] = useState<"parado" | "buscando" | ErroLocal>("parado");

  async function usar() {
    setEstado("buscando");
    try {
      await pedirLocal();
      setEstado("parado");
    } catch (e) {
      setEstado(e as ErroLocal);
    }
  }

  const erro = estado !== "parado" && estado !== "buscando" ? MENSAGEM_ERRO_LOCAL[estado] : null;
  return (
    <button
      type="button"
      onClick={usar}
      disabled={estado === "buscando"}
      title={
        erro ??
        (local
          ? "Atualizar sua localização (fica só neste aparelho)"
          : "Mostrar distância e tempo de carro até cada praia. Sua localização fica só neste aparelho.")
      }
      className={`inline-flex h-11 items-center gap-1.5 rounded-full border px-3.5 text-[13px] font-semibold ${local ? "border-borda bg-white dark:border-slate-700 dark:bg-slate-900" : "border-teal bg-teal-soft text-teal-escuro dark:border-foam dark:bg-slate-900 dark:text-foam"}`}
    >
      <Traco nome="local" tamanho={16} />
      {estado === "buscando"
        ? "Buscando…"
        : erro
          ? "Sem localização"
          : local
            ? "Ubatuba"
            : "Ver distâncias"}
    </button>
  );
}
