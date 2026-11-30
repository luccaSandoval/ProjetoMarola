import Link from "next/link";
import { Bloco, type NomeIcone } from "@/components/ui/Icone";
import type { PerfilUsuario } from "@/lib/motor";

export const ROTULO_PERFIL: Record<
  PerfilUsuario,
  { nome: string; emoji: string; icone: NomeIcone }
> = {
  familia: { nome: "Família", emoji: "👨‍👩‍👧", icone: "familia" },
  surf: { nome: "Surf", emoji: "🏄", icone: "surf" },
  sossego: { nome: "Sossego", emoji: "🌴", icone: "sossego" },
};

const FUNDO = { familia: "coral", surf: "sol", sossego: "menta" } as const;

/** Perfis como "categorias" redondas com ícone, no estilo das referências. */
export function SeletorPerfil({ atual, base = "/" }: { atual: PerfilUsuario; base?: string }) {
  return (
    <nav aria-label="Perfil" className="flex gap-3">
      {(Object.keys(ROTULO_PERFIL) as PerfilUsuario[]).map((p) => {
        const ativo = p === atual;
        return (
          <Link
            key={p}
            href={`${base}?perfil=${p}`}
            aria-current={ativo ? "page" : undefined}
            className={`flex flex-1 items-center gap-2 rounded-2xl p-2 pr-3 text-sm font-bold transition ${
              ativo
                ? "bg-oceano text-white"
                : "bg-white text-slate-600 dark:bg-slate-900 dark:text-slate-300"
            }`}
            style={{ boxShadow: "var(--sombra-suave)" }}
          >
            <Bloco nome={ROTULO_PERFIL[p].icone} fundo={FUNDO[p]} tamanho={36} />
            {ROTULO_PERFIL[p].nome}
          </Link>
        );
      })}
    </nav>
  );
}

export function lerPerfil(valor: unknown): PerfilUsuario {
  return valor === "surf" || valor === "sossego" ? valor : "familia";
}
