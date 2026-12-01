import { Carinha, humorDaNota } from "@/components/ui/Carinha";
import { Estrelas } from "@/components/ui/Estrelas";
import { notaParaEstrelas, rotuloEstrelas } from "@/lib/estrelas";

/** Classe de fundo pela faixa da nota (menta / sol / coral), texto sempre em tinta. */
export function corNota(nota: number) {
  if (nota >= 7.5) return "bg-menta text-tinta";
  if (nota >= 5) return "bg-sol text-tinta";
  return "bg-coral text-tinta";
}

/** Selo de nota: carinha (humor pela nota) + 5 estrelas (com meias). */
export function Nota({ nota, grande = false }: { nota: number; grande?: boolean }) {
  const estrelas = notaParaEstrelas(nota);
  return (
    <span
      title={rotuloEstrelas(estrelas)}
      className={`inline-flex shrink-0 items-center rounded-full bg-papel text-tinta dark:bg-slate-900 ${
        grande ? "flex-col gap-1 rounded-3xl px-3 py-2" : "gap-1 py-1 pr-2 pl-1"
      }`}
      style={{ boxShadow: "var(--sombra-suave)" }}
    >
      <Carinha humor={humorDaNota(nota)} tamanho={grande ? 40 : 22} />
      <Estrelas valor={estrelas} tamanho={grande ? 18 : 12} />
    </span>
  );
}
