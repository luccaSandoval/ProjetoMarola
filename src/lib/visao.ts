/**
 * Junta, para uma praia, os números que as telas mostram "agora" (design v4).
 * Sem acesso ao banco: recebe os dados do dia e o resultado do motor.
 */
import {
  horaQueEnche,
  intensidadeVento,
  nivelLotacao,
  tendenciaOndas,
  tipoVento,
  type NivelLotacao,
  type TipoVento,
} from "@/lib/apresentacao";
import { fmtDir, fmtNum } from "@/lib/clima";
import { horaDoDia, horaLocal } from "@/lib/datas";
import type { CondicoesDia } from "@/lib/motor";
import type { DadosPraia } from "@/lib/painel";

export interface Agora {
  ondaM: number | null;
  /** "subindo até 13h", "caindo até 16h" ou "estável hoje". */
  ondaTendencia: string | null;
  /** "SE 11s" */
  swell: string;
  swellM: number | null;
  ventoKmh: number | null;
  ventoDir: string;
  ventoTipo: TipoVento | null;
  ventoIntensidade: string | null;
  aguaC: number | null;
  arC: number | null;
  uv: number | null;
  codigoTempo: number | null;
  lotacao: NivelLotacao;
  /** Hora (a partir de agora) em que a praia deve encher, se encher. */
  encheAs: number | null;
}

export const ROTULO_VENTO: Record<TipoVento, string> = {
  terral: "Terral",
  maral: "Maral",
  lateral: "Lateral",
};

export function agoraNaPraia(d: DadosPraia, c: CondicoesDia, quando = new Date()): Agora {
  const h = d.horas.find((x) => x.t === horaLocal(quando)) ?? null;
  const ventoDirGraus = h?.ventoDir ?? c.ventoDir;
  const ventoKmh = h?.ventoKmh ?? c.ventoKmh;
  return {
    ondaM: c.ondaEfetivaM,
    ondaTendencia: tendenciaOndas(d.horas, horaLocal(quando)),
    swell:
      c.swellDir === null && c.periodoS === null
        ? "—"
        : `${fmtDir(c.swellDir)} ${fmtNum(c.periodoS, 0, "s")}`.trim(),
    swellM: c.swellM,
    ventoKmh,
    ventoDir: fmtDir(ventoDirGraus),
    ventoTipo: tipoVento(d.praia.orientacao_graus, ventoDirGraus),
    ventoIntensidade: intensidadeVento(ventoKmh),
    aguaC: h?.tempAguaC ?? null,
    arC: h?.tempC ?? null,
    uv: h?.uv ?? null,
    codigoTempo: h?.codigoTempo ?? null,
    lotacao: nivelLotacao(d.lotacaoPraia),
    encheAs: horaQueEnche(d.lotacaoPorHora, horaDoDia(quando)),
  };
}
