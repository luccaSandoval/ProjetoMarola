import { Carinha, humorDaNota } from "@/components/ui/Carinha";

export const fmtNota = (n: number) => n.toFixed(1).replace(".", ",");

/** Classe de fundo pela faixa da nota (menta / sol / coral), texto sempre em tinta. */
export function corNota(nota: number) {
  if (nota >= 7.5) return "bg-menta text-tinta";
  if (nota >= 5) return "bg-sol text-tinta";
  return "bg-coral text-tinta";
}

/** Selo de nota: carinha (humor pela nota) + número. */
export function Nota({ nota, grande = false }: { nota: number; grande?: boolean }) {
  return (
    <span
      role="img"
      aria-label={`Nota ${fmtNota(nota)} de 10`}
      className={`inline-flex shrink-0 items-center rounded-full bg-white font-extrabold text-tinta dark:bg-slate-900 dark:text-slate-100 ${
        grande ? "gap-2 py-1.5 pr-4 pl-1.5 text-2xl" : "gap-1 py-1 pr-2.5 pl-1 text-sm"
      }`}
      style={{ boxShadow: "var(--sombra-suave)" }}
    >
      <Carinha humor={humorDaNota(nota)} tamanho={grande ? 40 : 24} />
      {fmtNota(nota)}
    </span>
  );
}
