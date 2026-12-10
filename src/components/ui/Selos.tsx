import { ROTULO_LOTACAO, type NivelLotacao } from "@/lib/apresentacao";

const CORES_LOTACAO: Record<NivelLotacao, string> = {
  vazia: "bg-emerald-100 text-emerald-900",
  moderada: "bg-amber-100 text-amber-900",
  cheia: "bg-rose-100 text-rose-800",
};

export const COR_PONTO_LOTACAO: Record<NivelLotacao, string> = {
  vazia: "bg-foam",
  moderada: "bg-amber-500",
  cheia: "bg-rose-600",
};

/** Selo de lotação: sempre com o nome por escrito, não só a cor. */
export function SeloLotacao({
  nivel,
  sufixo = "",
  ponto = false,
}: {
  nivel: NivelLotacao;
  sufixo?: string;
  ponto?: boolean;
}) {
  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${CORES_LOTACAO[nivel]}`}
    >
      {ponto && (
        <span aria-hidden className={`h-[7px] w-[7px] rounded-full ${COR_PONTO_LOTACAO[nivel]}`} />
      )}
      {ROTULO_LOTACAO[nivel]}
      {sufixo}
    </span>
  );
}
