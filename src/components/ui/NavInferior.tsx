import Link from "next/link";
import { Icone, type NomeIcone } from "@/components/ui/Icone";

const ITENS: { href: string; rotulo: string; icone: NomeIcone; chave: string }[] = [
  { href: "/", rotulo: "Praias", icone: "inicio", chave: "inicio" },
  { href: "/#mapa", rotulo: "Mapa", icone: "mapa", chave: "mapa" },
  { href: "/boletim", rotulo: "Boletim", icone: "boletim", chave: "boletim" },
];

/** Barra de navegação inferior flutuante (estilo app). */
export function NavInferior({
  ativo,
  perfil,
}: {
  ativo: "inicio" | "mapa" | "boletim";
  perfil?: string;
}) {
  return (
    <nav
      aria-label="Navegação principal"
      className="fixed inset-x-0 bottom-0 z-[1000] flex justify-center px-4 print:hidden"
      style={{ paddingBottom: "max(12px, env(safe-area-inset-bottom))" }}
    >
      <div
        className="flex w-full max-w-sm items-center justify-around rounded-[1.75rem] bg-papel p-1.5 dark:bg-slate-900"
        style={{ boxShadow: "0 12px 30px -10px rgba(18,52,59,.35)" }}
      >
        {ITENS.map((i) => {
          const on = i.chave === ativo;
          const q = perfil ? `?perfil=${perfil}` : "";
          const href = i.chave === "inicio" ? `/${q}` : i.chave === "mapa" ? `/${q}#mapa` : i.href;
          return (
            <Link
              key={i.chave}
              href={href}
              aria-current={on ? "page" : undefined}
              className={`flex flex-1 flex-col items-center gap-0.5 rounded-full px-3 py-1.5 text-[11px] font-bold ${
                on ? "text-oceano" : "text-slate-400 hover:text-oceano"
              }`}
            >
              <span
                className={`flex h-8 w-12 items-center justify-center rounded-full ${on ? "bg-oceano-claro dark:bg-cyan-950" : ""}`}
              >
                <Icone nome={i.icone} tamanho={20} />
              </span>
              {i.rotulo}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
