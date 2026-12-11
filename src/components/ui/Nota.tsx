import { faixaNota, fmtNota } from "@/lib/apresentacao";

const CORES = {
  alta: "bg-teal text-white",
  media: "bg-teal-soft text-ink",
  baixa: "bg-sand-dark text-ink dark:bg-slate-700 dark:text-slate-100",
} as const;

const TAMANHOS = {
  p: "h-8 w-8 rounded-[10px] text-[13px]",
  m: "h-10 w-10 rounded-xl text-base",
  g: "h-[52px] w-[52px] rounded-2xl text-xl",
} as const;

/**
 * Nota (0–10) num quadradinho colorido pela faixa: ≥ 8 teal, 6,5–8 teal claro, < 6,5 areia.
 * `sobreEscuro`: versão "foam" para o cartão de destaque (fundo ink), com o rótulo NOTA.
 */
export function Nota({
  nota,
  tamanho = "m",
  sobreEscuro = false,
}: {
  nota: number;
  tamanho?: keyof typeof TAMANHOS;
  sobreEscuro?: boolean;
}) {
  const cor = sobreEscuro ? "bg-foam text-ink" : CORES[faixaNota(nota)];
  return (
    <span
      title={`Nota ${fmtNota(nota)} de 10`}
      aria-label={`Nota ${fmtNota(nota)} de 10`}
      role="img"
      className={`inline-flex shrink-0 flex-col items-center justify-center font-[family-name:var(--font-titulo)] leading-none font-extrabold ${TAMANHOS[tamanho]} ${cor}`}
    >
      {fmtNota(nota)}
      {sobreEscuro && tamanho === "g" && (
        <span className="mt-0.5 font-sans text-[9px] font-bold tracking-[0.04em]">NOTA</span>
      )}
    </span>
  );
}
