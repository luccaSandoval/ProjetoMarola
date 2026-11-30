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
        className="flex w-full max-w-sm items-center justify-around rounded-full bg-white p-1.5 dark:bg-slate-900"
        style={{ boxShadow: "0 12px 30px -10px rgba(15,42,74,.35)" }}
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
              className={`flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-bold ${
                on ? "bg-oceano text-white" : "text-slate-400 hover:text-oceano"
              }`}
            >
              <Icone nome={i.icone} tamanho={20} />
              {on && i.rotulo}
              {!on && <span className="sr-only">{i.rotulo}</span>}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
