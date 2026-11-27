import { combinarComReportes, nivelVaga, type NivelVaga, type ReporteAtivo } from "@/lib/lotacao";

export type TipoEstacionamento = "rua_gratuito" | "particular_pago" | "pousada_quiosque";

export interface Estacionamento {
  id: string;
  praia_id: string;
  nome: string | null;
  tipo: TipoEstacionamento;
  lat: number;
  lng: number;
  capacidade_aprox: number | null;
  preco_medio: number | null;
  horario: string | null;
  distancia_areia_m: number | null;
  sombra: boolean | null;
  seguranca: boolean | null;
  fonte: "osm" | "manual";
  status_validacao: "a_validar" | "validado";
  ativo: boolean;
  notas_internas?: string | null;
}

export const ROTULO_TIPO: Record<TipoEstacionamento, string> = {
  rua_gratuito: "Rua / gratuito",
  particular_pago: "Estacionamento pago",
  pousada_quiosque: "Pousada / quiosque (cobra)",
};

export const ROTULO_VAGA: Record<NivelVaga, { texto: string; classe: string }> = {
  tem_vaga: { texto: "Tem vaga", classe: "bg-emerald-100 text-emerald-900" },
  pouca_vaga: { texto: "Pouca vaga", classe: "bg-amber-100 text-amber-900" },
  lotado: { texto: "Lotado", classe: "bg-rose-100 text-rose-900" },
};

/** Links "como chegar" que abrem direto no app de navegação. */
export function linksComoChegar(lat: number, lng: number) {
  const ll = `${lat.toFixed(6)},${lng.toFixed(6)}`;
  return {
    googleMaps: `https://www.google.com/maps/dir/?api=1&destination=${ll}&travelmode=driving`,
    waze: `https://waze.com/ul?ll=${ll}&navigate=yes`,
  };
}

/** Caminhada aproximada (80 m/min), arredondada. */
export function minutosCaminhando(distanciaM: number | null): number | null {
  if (distanciaM === null) return null;
  return Math.max(1, Math.round(distanciaM / 80));
}

type ReporteEstac = ReporteAtivo & {
  tipo: string;
  estacionamento_id: string | null;
  preco: number | null;
};

/**
 * Situação de um ponto: parte da lotação estimada do estacionamento da praia e aplica primeiro os
 * reportes gerais da praia (sem ponto) e depois os reportes específicos daquele ponto.
 */
export function situacaoPonto(
  estimativaPraia: number,
  pontoId: string,
  reportes: ReporteEstac[],
  agora: Date = new Date(),
) {
  const vagas = reportes.filter((r) => r.tipo === "vaga_estacionamento");
  const gerais = vagas.filter((r) => r.estacionamento_id === null);
  const doPonto = vagas.filter((r) => r.estacionamento_id === pontoId);
  const base = combinarComReportes(estimativaPraia, gerais, agora);
  const final = combinarComReportes(base.valor, doPonto, agora);
  const precos = reportes
    .filter(
      (r) =>
        r.tipo === "preco_estacionamento" && r.estacionamento_id === pontoId && r.preco !== null,
    )
    .map((r) => r.preco!);
  return {
    nivel: nivelVaga(final.valor),
    valor: final.valor,
    porReportes: doPonto.length > 0,
    /** Mediana dos preços reportados recentemente. */
    precoReportado: precos.length ? mediana(precos) : null,
  };
}

function mediana(v: number[]) {
  const s = [...v].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
}
