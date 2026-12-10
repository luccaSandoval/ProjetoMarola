"use client";

import { Traco } from "@/components/ui/Tracos";
import { salvarFavoritos, useFavoritos } from "@/lib/aparelho";
import { alternarFavorito } from "@/lib/preferencias";

/** Coração do topo da página da praia. A lista fica só neste aparelho. */
export function BotaoFavorito({ slug, nome }: { slug: string; nome: string }) {
  const favoritos = useFavoritos();
  const marcado = favoritos?.includes(slug) ?? false;
  return (
    <button
      type="button"
      aria-pressed={marcado}
      aria-label={marcado ? `Tirar ${nome} das favoritas` : `Favoritar ${nome}`}
      title={marcado ? "Favorita (toque para tirar)" : "Favoritar"}
      disabled={favoritos === null}
      onClick={() => salvarFavoritos(alternarFavorito(favoritos ?? [], slug))}
      className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-sand"
    >
      <span className={marcado ? "text-[#f59e8b]" : ""}>
        <Traco nome="coracao" tamanho={20} preenchido={marcado} />
      </span>
    </button>
  );
}

/** Coraçãozinho ao lado do nome, quando a praia é favorita. */
export function MarcaFavorita({ slug }: { slug: string }) {
  const favoritos = useFavoritos();
  if (!favoritos?.includes(slug)) return null;
  return (
    <span className="ml-1 inline-block align-[-2px] text-[#e2725b]" title="Favorita">
      <Traco nome="coracao" tamanho={13} preenchido />
      <span className="sr-only"> (favorita)</span>
    </span>
  );
}
