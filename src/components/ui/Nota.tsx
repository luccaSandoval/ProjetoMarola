import { Carinha, humorDaNota } from "@/components/ui/Carinha";

export const fmtNota = (n: number) => n.toFixed(1).replace(".", ",");

/** Classe de fundo pela faixa da nota (menta / sol / coral), texto sempre em tinta. */
export function corNota(nota: number) {
  if (nota >= 7.5) return "bg-menta text-tinta";
  if (nota >= 5) return "bg-sol text-tinta";
  return "bg-coral text-tinta";
}

/** Nota com a carinha: o humor do mascote mostra se a praia está boa. */
export function Nota({ nota, grande = false }: { nota: number; grande?: boolean }) {
  return (
    <span
      className="flex shrink-0 flex-col items-center"
      aria-label={`Nota ${fmtNota(nota)} de 10`}
      role="img"
    >
      <Carinha humor={humorDaNota(nota)} tamanho={grande ? 72 : 46} />
      <span className={`font-mao leading-none ${grande ? "mt-1 text-3xl" : "mt-0.5 text-xl"}`}>
        {fmtNota(nota)}
      </span>
    </span>
  );
}
