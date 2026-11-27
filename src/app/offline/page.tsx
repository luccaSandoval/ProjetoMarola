import Link from "next/link";
import { Carinha } from "@/components/ui/Carinha";

export const metadata = { title: "Sem conexão" };

export default function Offline() {
  return (
    <main className="mx-auto w-full max-w-xl flex-1 px-4 py-16 text-center">
      <div className="flex justify-center">
        <Carinha humor="triste" tamanho={96} />
      </div>
      <h1 className="mt-4 text-4xl">Sem conexão</h1>
      <p className="mt-2 text-slate-600 dark:text-slate-400">
        Parece que o sinal sumiu (normal em algumas praias de Ubatuba). As páginas que você já abriu
        continuam disponíveis.
      </p>
      <Link href="/" className="botao mt-6">
        Tentar de novo
      </Link>
    </main>
  );
}
