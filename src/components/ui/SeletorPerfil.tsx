import Link from "next/link";
import type { PerfilUsuario } from "@/lib/motor";

export const ROTULO_PERFIL: Record<PerfilUsuario, { nome: string; emoji: string }> = {
  familia: { nome: "Família", emoji: "👨‍👩‍👧" },
  surf: { nome: "Surf", emoji: "🏄" },
  sossego: { nome: "Sossego", emoji: "🌴" },
};

export function SeletorPerfil({ atual, base = "/" }: { atual: PerfilUsuario; base?: string }) {
  return (
    <nav aria-label="Perfil" className="flex gap-2">
      {(Object.keys(ROTULO_PERFIL) as PerfilUsuario[]).map((p) => {
        const ativo = p === atual;
        return (
          <Link
            key={p}
            href={`${base}?perfil=${p}`}
            aria-current={ativo ? "page" : undefined}
            className={`flex-1 rounded-full border px-3 py-2 text-center text-sm font-medium transition ${
              ativo
                ? "border-cyan-700 bg-cyan-700 text-white"
                : "border-slate-300 bg-white text-slate-700 hover:border-cyan-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
            }`}
          >
            <span aria-hidden>{ROTULO_PERFIL[p].emoji}</span> {ROTULO_PERFIL[p].nome}
          </Link>
        );
      })}
    </nav>
  );
}

export function lerPerfil(valor: unknown): PerfilUsuario {
  return valor === "surf" || valor === "sossego" ? valor : "familia";
}
