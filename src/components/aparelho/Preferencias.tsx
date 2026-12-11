"use client";

import Link from "next/link";
import { useState } from "react";
import {
  esquecerLocal,
  MENSAGEM_ERRO_LOCAL,
  pedirLocal,
  salvarAppNavegacao,
  useAppNavegacao,
  useFavoritos,
  useLocal,
  type ErroLocal,
} from "@/lib/aparelho";
import { estimarCarro, fmtCarro } from "@/lib/geo";
import { APPS_NAVEGACAO, ROTULO_APP } from "@/lib/preferencias";

/** Escolha do app que abre no "Ir agora". */
export function EscolhaNavegacao() {
  const app = useAppNavegacao();
  return (
    <div role="group" aria-label="App de navegação" className="mt-3 flex flex-wrap gap-2">
      {APPS_NAVEGACAO.map((a) => (
        <button
          key={a}
          type="button"
          aria-pressed={a === app}
          onClick={() => salvarAppNavegacao(a)}
          className="chip"
        >
          {ROTULO_APP[a]}
        </button>
      ))}
    </div>
  );
}

/** Usar ou esquecer o local aproximado (só neste aparelho). */
export function AcaoLocal() {
  const local = useLocal();
  const [erro, setErro] = useState<string | null>(null);
  const [buscando, setBuscando] = useState(false);

  async function usar() {
    setBuscando(true);
    setErro(null);
    try {
      await pedirLocal();
    } catch (e) {
      setErro(MENSAGEM_ERRO_LOCAL[e as ErroLocal]);
    } finally {
      setBuscando(false);
    }
  }

  return (
    <div className="flex shrink-0 flex-col items-end gap-1">
      {local ? (
        <button
          type="button"
          onClick={esquecerLocal}
          className="botao-sec min-h-10 rounded-xl px-4 text-sm"
        >
          Esquecer
        </button>
      ) : (
        <button
          type="button"
          onClick={usar}
          disabled={buscando}
          className="botao-sec min-h-10 rounded-xl px-4 text-sm"
        >
          {buscando ? "Buscando…" : "Usar"}
        </button>
      )}
      {erro && (
        <span role="status" className="max-w-40 text-right text-[11px] text-rose-700">
          {erro}
        </span>
      )}
    </div>
  );
}

/** Lista das praias favoritas guardadas neste aparelho. */
export function ListaFavoritas({
  praias,
}: {
  praias: { slug: string; nome: string; regiao: string; lat: number; lng: number }[];
}) {
  const favoritos = useFavoritos();
  const local = useLocal();
  if (favoritos === null) return null;
  const lista = praias.filter((p) => favoritos.includes(p.slug));
  if (lista.length === 0)
    return (
      <p className="cartao p-4 text-sm text-muted dark:text-slate-400">
        Nenhuma ainda. Toque no coração na página de uma praia para guardar aqui.
      </p>
    );
  return (
    <ul className="flex flex-col gap-2">
      {lista.map((p) => (
        <li key={p.slug}>
          <Link
            href={`/praia/${p.slug}`}
            className="cartao-link flex items-center justify-between gap-3 p-4"
          >
            <span className="min-w-0">
              <span className="block truncate text-[15px] font-semibold">{p.nome}</span>
              <span className="block text-xs text-muted dark:text-slate-400">
                {p.regiao}
                {local && ` · ${fmtCarro(estimarCarro(local, p))}`}
              </span>
            </span>
            <span aria-hidden className="text-teal dark:text-foam">
              →
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
