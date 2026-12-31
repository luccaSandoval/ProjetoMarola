/**
 * Pôr do sol: horário, direção em que o sol se põe e quais praias têm vista para ele.
 * Uma praia "vê" o pôr do sol quando está virada para o lado em que o sol se põe (orientação
 * cadastrada da praia × azimute do pôr do sol no dia). É uma estimativa: morros e ilhas na frente
 * não entram na conta.
 */
import * as SunCalc from "suncalc";
import { diferencaAngular } from "@/lib/geo";

const FMT = new Intl.DateTimeFormat("pt-BR", {
  timeZone: "America/Sao_Paulo",
  hour: "2-digit",
  minute: "2-digit",
});

export const fmtHora = (d: Date) => FMT.format(d);

/** Até esta diferença (graus) o sol se põe no mar, na frente da praia. */
export const VISTA_MAR_GRAUS = 50;
/** Até esta, dá para ver de lado (sobre o costão). */
export const VISTA_LATERAL_GRAUS = 90;

/** Horário e azimute (graus, 0 = norte, sentido horário) do pôr do sol num dia (AAAA-MM-DD). */
export function porDoSol(
  data: string,
  lat: number,
  lng: number,
): { quando: Date; azimute: number } {
  const ref = new Date(`${data}T12:00:00-03:00`);
  // Em Ubatuba sempre há pôr do sol; o fallback só satisfaz a tipagem (regiões polares).
  const quando = SunCalc.getTimes(ref, lat, lng).sunset ?? new Date(`${data}T18:30:00-03:00`);
  // No suncalc 2.x o azimute já vem em graus a partir do norte, no sentido horário.
  const az = SunCalc.getPosition(quando, lat, lng).azimuth;
  return { quando, azimute: ((az % 360) + 360) % 360 };
}

export type VistaPorDoSol = "mar" | "lateral";

export function vistaPorDoSol(orientacaoPraia: number, azimute: number): VistaPorDoSol | null {
  const d = diferencaAngular(orientacaoPraia, azimute);
  return d <= VISTA_MAR_GRAUS ? "mar" : d <= VISTA_LATERAL_GRAUS ? "lateral" : null;
}

export const ROTULO_VISTA: Record<VistaPorDoSol, string> = {
  mar: "Sol se põe no mar",
  lateral: "Vista de lado, sobre o costão",
};

type Hora = { t: string; codigoTempo: number | null; chuvaProb: number | null };

/** Como deve estar o céu na hora do pôr do sol (pela hora cheia anterior). */
export function ceuNoPorDoSol(horas: Hora[], quando: Date): string | null {
  const iso = new Intl.DateTimeFormat("sv-SE", {
    timeZone: "America/Sao_Paulo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    hour12: false,
  })
    .format(quando)
    .replace(" ", "T");
  const h = horas.find((x) => x.t === `${iso}:00`);
  if (!h || h.codigoTempo === null) return null;
  if ((h.chuvaProb ?? 0) >= 60 || h.codigoTempo >= 51) return "chance de chuva";
  if (h.codigoTempo <= 1) return "céu aberto";
  if (h.codigoTempo === 2) return "poucas nuvens, boa chance de cor";
  return "nublado, pode não aparecer";
}

export interface PraiaPorDoSol {
  slug: string;
  nome: string;
  vista: VistaPorDoSol;
  /** Diferença entre a direção da praia e a do pôr do sol (menor = melhor). */
  diferenca: number;
}

/** Praias com vista para o pôr do sol, da melhor para a pior. */
export function praiasPorDoSol(
  praias: { slug: string; nome: string; orientacao_graus: number }[],
  azimute: number,
): PraiaPorDoSol[] {
  return praias
    .flatMap((p) => {
      const vista = vistaPorDoSol(p.orientacao_graus, azimute);
      return vista
        ? [
            {
              slug: p.slug,
              nome: p.nome,
              vista,
              diferenca: diferencaAngular(p.orientacao_graus, azimute),
            },
          ]
        : [];
    })
    .sort((a, b) => a.diferenca - b.diferenca);
}
