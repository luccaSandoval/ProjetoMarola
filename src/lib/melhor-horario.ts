/**
 * "Melhor horário" de uma praia: a janela de 2 horas do dia com menos gente, menos chuva,
 * menos vento e o mar mais adequado ao perfil. Regras simples e transparentes, sem banco.
 */
import { PESOS_PADRAO, type PesosMotor } from "@/config/motor";
import { tipoVento } from "@/lib/apresentacao";
import type { HoraPrevisao } from "@/lib/fontes/openMeteo";
import { fatorExposicao, type PerfilUsuario, type PraiaMotor } from "@/lib/motor";

/** Quanto cada perfil se importa com a lotação (pontos tirados com a praia lotada). */
const PESO_LOTACAO: Record<PerfilUsuario, number> = {
  familia: 2.5,
  surf: 1.5,
  sossego: 4,
  snorkel: 2,
};

/** Primeira e última hora em que a janela pode começar (a de 16h vai até 18h). */
const PRIMEIRA = 7;
const ULTIMA = 16;
const DURACAO = 2;

export interface JanelaHorario {
  inicio: number;
  fim: number;
  /** Por que essa janela, em frases curtas ("menos gente", "vento fraco"...). */
  motivos: string[];
}

interface Hora {
  hora: number;
  pontos: number;
  lotacao: number;
  chuva: number | null;
  vento: number | null;
  terral: boolean;
  onda: number | null;
  uv: number | null;
}

function media(v: (number | null)[]): number | null {
  const n = v.filter((x): x is number => x !== null);
  return n.length ? n.reduce((s, x) => s + x, 0) / n.length : null;
}

function pontosDaHora(
  perfil: PerfilUsuario,
  lotacao: number,
  h: HoraPrevisao | undefined,
  praia: PraiaMotor,
  pesos: PesosMotor,
): Omit<Hora, "hora"> {
  let pontos = 10 - PESO_LOTACAO[perfil] * lotacao;
  const chuva = h?.chuvaProb ?? null;
  const vento = h?.ventoKmh ?? null;
  const uv = h?.uv ?? null;
  const dir = h?.swellDir ?? h?.ondaDir ?? null;
  const altura = h?.swellM ?? h?.ondaM ?? null;
  const onda = altura === null || dir === null ? null : altura * fatorExposicao(praia, dir, pesos);
  const terral = tipoVento(praia.orientacao_graus, h?.ventoDir ?? null) === "terral";

  if (chuva !== null) {
    pontos -= (chuva / 100) * 3;
    if (chuva >= pesos.geral.chuvaProbAlta) pontos -= 1;
  }
  if (vento !== null) {
    const fator = perfil === "snorkel" ? 2 : 1;
    if (vento >= pesos.geral.ventoForteKmh) pontos -= 2 * fator;
    else if (vento >= 15) pontos -= 0.8 * fator;
    if (perfil === "surf" && vento >= 8) pontos += terral ? 1 : -1;
  }
  if (onda !== null) {
    if (perfil === "surf") {
      if (onda >= pesos.surf.ondaIdealMinM && onda <= pesos.surf.ondaIdealMaxM) pontos += 1.5;
      else if (onda < pesos.surf.ondaMinimaM) pontos -= 2;
    } else if (onda > pesos.familia.ondaTranquilaM) {
      pontos -= Math.min(3, (onda - pesos.familia.ondaTranquilaM) * 3);
    }
  }
  if (uv !== null) {
    if (perfil === "familia" && uv >= 8) pontos -= 1.5;
    else if (uv >= 10) pontos -= 0.5;
  }
  return { pontos, lotacao, chuva, vento, terral, onda, uv };
}

/**
 * A melhor janela de 2 h do dia `data` a partir da hora `desde` (para hoje, a hora atual).
 * Devolve null se não sobra janela no dia ou se não há previsão.
 */
export function melhorHorario(e: {
  praia: PraiaMotor;
  perfil: PerfilUsuario;
  horas: HoraPrevisao[];
  data: string;
  lotacaoPorHora: { hora: number; valor: number }[];
  desde?: number;
  pesos?: PesosMotor;
}): JanelaHorario | null {
  const pesos = e.pesos ?? PESOS_PADRAO;
  const desde = Math.max(PRIMEIRA, e.desde ?? PRIMEIRA);
  const porHora = new Map(e.horas.filter((h) => h.t.startsWith(e.data)).map((h) => [h.t, h]));
  if (porHora.size === 0) return null;

  const horas: Hora[] = [];
  for (let hora = PRIMEIRA; hora < ULTIMA + DURACAO; hora++) {
    const h = porHora.get(`${e.data}T${String(hora).padStart(2, "0")}:00`);
    const lot = e.lotacaoPorHora.find((x) => x.hora === hora)?.valor ?? 0;
    horas.push({ hora, ...pontosDaHora(e.perfil, lot, h, e.praia, pesos) });
  }

  let melhor: { inicio: number; pontos: number } | null = null;
  for (let inicio = desde; inicio <= ULTIMA; inicio++) {
    const bloco = horas.filter((h) => h.hora >= inicio && h.hora < inicio + DURACAO);
    const pontos = bloco.reduce((s, h) => s + h.pontos, 0) / bloco.length;
    // Empate: fica a mais cedo (chegar cedo também garante vaga).
    if (!melhor || pontos > melhor.pontos + 0.05) melhor = { inicio, pontos };
  }
  if (!melhor) return null;

  const janela = horas.filter((h) => h.hora >= melhor.inicio && h.hora < melhor.inicio + DURACAO);
  const resto = horas.filter((h) => h.hora >= desde && !janela.includes(h));
  return {
    inicio: melhor.inicio,
    fim: melhor.inicio + DURACAO,
    motivos: explicar(e.perfil, janela, resto, pesos),
  };
}

function explicar(perfil: PerfilUsuario, janela: Hora[], resto: Hora[], pesos: PesosMotor) {
  const motivos: string[] = [];
  const j = (f: (h: Hora) => number | null) => media(janela.map(f));
  const r = (f: (h: Hora) => number | null) => media(resto.map(f));

  const lotJ = j((h) => h.lotacao) ?? 0;
  const lotR = r((h) => h.lotacao);
  if (lotR !== null && lotJ < lotR - 0.08) motivos.push("menos gente");

  const chuvaJ = j((h) => h.chuva);
  const chuvaR = r((h) => h.chuva);
  if (chuvaJ !== null && chuvaR !== null && chuvaJ < chuvaR - 10)
    motivos.push("menos chance de chuva");
  else if (chuvaJ !== null && chuvaJ < 20 && (chuvaR ?? 0) >= 20)
    motivos.push("sem chuva prevista");

  const ventoJ = j((h) => h.vento);
  const ventoR = r((h) => h.vento);
  if (perfil === "surf" && janela.every((h) => h.terral) && (ventoJ ?? 0) >= 8) {
    motivos.push("vento terral");
  } else if (ventoJ !== null && ventoJ < 15 && (ventoR ?? 0) >= 15) {
    motivos.push("vento mais fraco");
  } else if (ventoJ !== null && ventoR !== null && ventoJ < ventoR - 5) {
    motivos.push("menos vento");
  }

  const ondaJ = j((h) => h.onda);
  const ondaR = r((h) => h.onda);
  if (ondaJ !== null && ondaR !== null) {
    if (perfil === "surf" && ondaJ > ondaR + 0.1 && ondaJ >= pesos.surf.ondaMinimaM) {
      motivos.push("ondas maiores");
    } else if (perfil !== "surf" && ondaJ < ondaR - 0.1) {
      motivos.push("mar mais calmo");
    }
  }

  const uvJ = j((h) => h.uv);
  const uvR = r((h) => h.uv);
  if (perfil === "familia" && uvJ !== null && uvR !== null && uvJ < 8 && uvR >= 8) {
    motivos.push("sol mais fraco");
  }

  if (motivos.length === 0)
    motivos.push(resto.length ? "condições parecidas o dia todo" : "o que sobra do dia");
  return motivos;
}

/** "entre 8h e 10h" */
export function fmtJanela(j: Pick<JanelaHorario, "inicio" | "fim">): string {
  return `entre ${j.inicio}h e ${j.fim}h`;
}
