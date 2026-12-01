import Link from "next/link";
import { Icone, type NomeIcone } from "@/components/ui/Icone";
import type { PerfilUsuario } from "@/lib/motor";

export const ROTULO_PERFIL: Record<
  PerfilUsuario,
  { nome: string; emoji: string; icone: NomeIcone }
> = {
  familia: { nome: "Família", emoji: "👨‍👩‍👧", icone: "familia" },
  surf: { nome: "Surf", emoji: "🏄", icone: "surf" },
  sossego: { nome: "Sossego", emoji: "🌴", icone: "sossego" },
};

/** Perfis como controle segmentado em pílulas (estilo da referência). */
export function SeletorPerfil({ atual, base = "/" }: { atual: PerfilUsuario; base?: string }) {
  return (
    <nav aria-label="Perfil" className="flex gap-1 rounded-full bg-slate-100 p-1 dark:bg-slate-800">
      {(Object.keys(ROTULO_PERFIL) as PerfilUsuario[]).map((p) => {
        const ativo = p === atual;
        return (
          <Link
            key={p}
            href={`${base}?perfil=${p}`}
            aria-current={ativo ? "page" : undefined}
            className={`flex flex-1 items-center justify-center gap-1.5 rounded-full px-3 py-2 text-sm font-bold transition ${
              ativo ? "bg-oceano text-white shadow-md" : "text-slate-500 hover:text-tinta"
            }`}
          >
            <Icone nome={ROTULO_PERFIL[p].icone} tamanho={20} />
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
