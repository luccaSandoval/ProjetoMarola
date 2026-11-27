import Link from "next/link";
import type { PerfilUsuario } from "@/lib/motor";

export const ROTULO_PERFIL: Record<PerfilUsuario, { nome: string; emoji: string }> = {
  familia: { nome: "Família", emoji: "👨‍👩‍👧" },
  surf: { nome: "Surf", emoji: "🏄" },
  sossego: { nome: "Sossego", emoji: "🌴" },
};

export function SeletorPerfil({ atual, base = "/" }: { atual: PerfilUsuario; base?: string }) {
  return (
    <nav aria-label="Perfil" className="grid grid-cols-3 gap-2">
      {(Object.keys(ROTULO_PERFIL) as PerfilUsuario[]).map((p) => (
        <Link
          key={p}
          href={`${base}?perfil=${p}`}
          aria-current={p === atual ? "page" : undefined}
          className="chip"
        >
          <span aria-hidden>{ROTULO_PERFIL[p].emoji}</span> {ROTULO_PERFIL[p].nome}
        </Link>
      ))}
    </nav>
  );
}

export function lerPerfil(valor: unknown): PerfilUsuario {
  return valor === "surf" || valor === "sossego" ? valor : "familia";
}
