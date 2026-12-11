import Link from "next/link";
import { Traco, type NomeTraco } from "@/components/ui/Tracos";

export type AbaNav = "hoje" | "mapa" | "reportar" | "perfil";

const ITENS: { chave: AbaNav; rotulo: string; icone: NomeTraco; href: string }[] = [
  { chave: "hoje", rotulo: "Hoje", icone: "sol", href: "/" },
  { chave: "mapa", rotulo: "Mapa", icone: "mapa", href: "/mapa" },
  { chave: "reportar", rotulo: "Reportar", icone: "reportar", href: "/reportar" },
  { chave: "perfil", rotulo: "Perfil", icone: "perfil", href: "/perfil" },
];

/** Tab bar fixa (84 px): Hoje, Mapa, Reportar, Perfil. Mantém o perfil escolhido nos links. */
export function NavInferior({ ativo, perfil }: { ativo: AbaNav; perfil?: string }) {
  return (
    <nav
      aria-label="Navegação principal"
      className="fixed inset-x-0 bottom-0 z-[1000] border-t border-[#e8e3d8] bg-white print:hidden dark:border-slate-800 dark:bg-slate-900"
      style={{ paddingBottom: "max(18px, env(safe-area-inset-bottom))" }}
    >
      <div className="mx-auto grid h-[66px] max-w-xl grid-cols-4">
        {ITENS.map((i) => {
          const on = i.chave === ativo;
          const q = perfil && i.chave !== "perfil" ? `?perfil=${perfil}` : "";
          return (
            <Link
              key={i.chave}
              href={`${i.href}${q}`}
              aria-current={on ? "page" : undefined}
              className={`flex flex-col items-center justify-center gap-1 text-[11px] ${
                on
                  ? "font-bold text-ink dark:text-foam"
                  : "font-semibold text-muted hover:text-ink dark:text-slate-400 dark:hover:text-slate-100"
              }`}
            >
              <Traco nome={i.icone} />
              {i.rotulo}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
