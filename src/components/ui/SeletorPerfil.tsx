import Link from "next/link";
import type { PerfilUsuario } from "@/lib/motor";

export const ROTULO_PERFIL: Record<PerfilUsuario, { nome: string }> = {
  surf: { nome: "Surf" },
  familia: { nome: "Família" },
  sossego: { nome: "Sossego" },
  snorkel: { nome: "Snorkel" },
};

/** Ordem dos chips no design: Surf, Família, Sossego, Snorkel. */
export const ORDEM_PERFIS: PerfilUsuario[] = ["surf", "familia", "sossego", "snorkel"];

/** Chips de perfil (seleção única). O perfil muda o cálculo da nota. */
export function SeletorPerfil({ atual, base = "/" }: { atual: PerfilUsuario; base?: string }) {
  return (
    <nav aria-label="Perfil" className="sem-barra flex gap-2 overflow-x-auto">
      {ORDEM_PERFIS.map((p) => (
        <Link
          key={p}
          href={`${base}?perfil=${p}`}
          aria-current={p === atual ? "page" : undefined}
          className="chip"
        >
          {ROTULO_PERFIL[p].nome}
        </Link>
      ))}
    </nav>
  );
}

export function lerPerfil(valor: unknown): PerfilUsuario {
  return valor === "surf" || valor === "sossego" || valor === "snorkel" ? valor : "familia";
}
