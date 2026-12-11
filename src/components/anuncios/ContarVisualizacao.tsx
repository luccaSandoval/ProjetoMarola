"use client";

import { useEffect } from "react";
import { clienteNavegador } from "@/lib/supabase/navegador";

/** Conta uma visualização do anúncio por sessão do navegador. */
export function ContarVisualizacao({ id }: { id: string }) {
  useEffect(() => {
    const chave = `marola:anuncio:${id}`;
    try {
      if (sessionStorage.getItem(chave)) return;
      sessionStorage.setItem(chave, "1");
    } catch {}
    void clienteNavegador()
      .rpc("registrar_evento_anuncio", { p_id: id, p_tipo: "visualizacao" })
      .then(() => undefined);
  }, [id]);
  return null;
}
