"use client";

import { useLocal } from "@/lib/aparelho";
import { estimarCarro } from "@/lib/geo";
import { fmtHora } from "@/lib/por-do-sol";

/** Folga para estacionar e chegar na areia antes do sol se pôr. */
const FOLGA_MIN = 15;

/**
 * "saia às 18:10": hora de sair de onde a pessoa está para ver o pôr do sol, calculada no
 * aparelho. Sem localização, não mostra nada.
 */
export function HoraDeSair({
  lat,
  lng,
  porIso,
  agoraIso,
}: {
  lat: number;
  lng: number;
  porIso: string;
  /** Momento em que a página foi gerada (o componente não lê o relógio durante a renderização). */
  agoraIso: string;
}) {
  const local = useLocal();
  if (!local) return null;
  const { minutos } = estimarCarro(local, { lat, lng });
  const saida = new Date(Date.parse(porIso) - (minutos + FOLGA_MIN) * 60_000);
  const jaPassou = saida.getTime() <= Date.parse(agoraIso);
  return (
    <span className="shrink-0 text-xs font-semibold text-teal dark:text-foam">
      {jaPassou ? "saia agora" : `saia às ${fmtHora(saida)}`}
    </span>
  );
}
