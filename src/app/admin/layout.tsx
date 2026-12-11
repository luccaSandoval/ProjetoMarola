import Link from "next/link";
import { BotaoTema } from "@/components/tema/BotaoTema";
import { Logo } from "@/components/ui/Carinha";
import { sair } from "./acoes";

const LINKS = [
  { href: "/admin/praias", rotulo: "Praias" },
  { href: "/admin/estacionamentos", rotulo: "Estacionamentos" },
  { href: "/admin/anunciantes", rotulo: "Anunciantes" },
  { href: "/admin/calendario", rotulo: "Calendário" },
  { href: "/admin/motor", rotulo: "Pesos do motor" },
  { href: "/admin/dados", rotulo: "Dados públicos" },
];

export default function LayoutAdmin({ children }: LayoutProps<"/admin">) {
  return (
    <div className="flex flex-1 flex-col">
      <header className="border-b-2 border-tinta bg-white px-4 py-3 dark:border-slate-800 dark:bg-slate-900">
        <nav className="mx-auto flex max-w-5xl flex-wrap items-center gap-4 text-sm">
          <Link href="/admin" className="flex items-center gap-2">
            <Logo tamanho={26} /> <span className="text-xs text-slate-500">admin</span>
          </Link>
          {LINKS.map((l) => (
            <Link key={l.href} href={l.href} className="hover:underline">
              {l.rotulo}
            </Link>
          ))}
          <BotaoTema className="ml-auto" />
          <form action={sair}>
            <button className="text-slate-500 hover:underline">Sair</button>
          </form>
        </nav>
      </header>
      <div className="mx-auto w-full max-w-5xl flex-1 px-4 py-6">{children}</div>
    </div>
  );
}
