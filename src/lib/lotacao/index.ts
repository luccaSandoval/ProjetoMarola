import { CONFIG_LOTACAO } from "@/config/lotacao";

export interface PeriodoCalendario {
  inicio: string; // AAAA-MM-DD
  fim: string;
  tipo: "feriado" | "temporada" | "evento";
  nome: string;
  multiplicador: number;
}

export interface ContextoLotacao {
  popularidade: number; // 1..5
  data: string; // AAAA-MM-DD local
  hora: number; // 0..23
  periodos: PeriodoCalendario[];
  clima?: { chuvaProb: number | null; tempC: number | null };
}

export type RotuloLotacao = "vazia" | "ok" | "lotada";

const limitar = (v: number) => Math.min(1, Math.max(0, v));

export function periodosAtivos(periodos: PeriodoCalendario[], data: string) {
  return periodos.filter((p) => p.inicio <= data && data <= p.fim);
}

function diaSemana(data: string) {
  return new Date(`${data}T12:00:00-03:00`).getUTCDay();
}

/** Multiplicador do dia: feriado/evento substitui o fim de semana; temporada multiplica. */
export function multiplicadorDoDia(
  data: string,
  periodos: PeriodoCalendario[],
  cfg = CONFIG_LOTACAO,
) {
  const ativos = periodosAtivos(periodos, data);
  const dow = diaSemana(data);
  const fds =
    dow === 6 ? cfg.diaSemana.sabado : dow === 0 ? cfg.diaSemana.domingo : cfg.diaSemana.util;
  const especiais = ativos.filter((p) => p.tipo !== "temporada").map((p) => p.multiplicador);
  const temporada = ativos.filter((p) => p.tipo === "temporada").map((p) => p.multiplicador);
  const dia = especiais.length ? Math.max(fds, ...especiais) : fds;
  return dia * (temporada.length ? Math.max(...temporada) : 1);
}

/** Lotação estimada da praia (0 = vazia, 1 = lotada) numa hora. */
export function estimarLotacao(ctx: ContextoLotacao, cfg = CONFIG_LOTACAO): number {
  const pop = Math.min(5, Math.max(1, ctx.popularidade));
  const base = cfg.base.min + ((pop - 1) / 4) * (cfg.base.max - cfg.base.min);
  const hora = cfg.curvaHoraria[ctx.hora] ?? cfg.fatorForaDoHorario;
  let clima = 1;
  if (ctx.clima) {
    const { chuvaProb, tempC } = ctx.clima;
    if (chuvaProb !== null && chuvaProb >= cfg.clima.chuvaProbAlta) clima *= cfg.clima.fatorChuva;
    if (tempC !== null && tempC < cfg.clima.tempFria) clima *= cfg.clima.fatorFrio;
    else if (tempC !== null && tempC >= cfg.clima.tempCalor) clima *= cfg.clima.fatorCalor;
  }
  return limitar(base * multiplicadorDoDia(ctx.data, ctx.periodos, cfg) * hora * clima);
}

export function rotuloLotacao(v: number, cfg = CONFIG_LOTACAO): RotuloLotacao {
  return v < cfg.rotulos.vazia ? "vazia" : v < cfg.rotulos.lotada ? "ok" : "lotada";
}

export type NivelVaga = "tem_vaga" | "pouca_vaga" | "lotado";

export function lotacaoEstacionamento(lotacaoPraia: number, cfg = CONFIG_LOTACAO) {
  return limitar(lotacaoPraia * cfg.estacionamento.fatorSobrePraia);
}

export function nivelVaga(v: number, cfg = CONFIG_LOTACAO): NivelVaga {
  return v >= cfg.estacionamento.lotado
    ? "lotado"
    : v >= cfg.estacionamento.pouca
      ? "pouca_vaga"
      : "tem_vaga";
}

/**
 * Dica de horário de chegada: primeira hora em que o estacionamento estimado passa do limite de
 * "lotado". Retorna null se não lota no dia.
 */
export function dicaChegada(
  ctx: Omit<ContextoLotacao, "hora">,
  cfg = CONFIG_LOTACAO,
): string | null {
  for (let h = 6; h <= 15; h++) {
    const est = lotacaoEstacionamento(estimarLotacao({ ...ctx, hora: h }, cfg), cfg);
    if (est >= cfg.estacionamento.lotado) {
      const ativos = periodosAtivos(ctx.periodos, ctx.data).filter((p) => p.tipo !== "temporada");
      const quando = ativos.length ? `Em ${ativos[0].nome.toLowerCase()}, ` : "Hoje ";
      return `${quando}o estacionamento costuma lotar por volta das ${h}h: chegue antes das ${Math.max(6, h - 1)}h.`;
    }
  }
  return null;
}

// ---------------------------------------------------------------------------
// Reportes colaborativos
// ---------------------------------------------------------------------------

export interface ReporteAtivo {
  valor: string;
  peso: number;
  criado_em: string;
}

/**
 * Combina reportes ativos com a estimativa. Cada reporte pesa (confiabilidade × frescor);
 * com peso total suficiente, os reportes substituem a estimativa; abaixo disso, misturam.
 */
export function combinarComReportes(
  estimativa: number,
  reportes: ReporteAtivo[],
  agora: Date = new Date(),
  cfg = CONFIG_LOTACAO,
): { valor: number; fonte: "estimativa" | "reportes" | "misto"; pesoReportes: number } {
  const validadeMs = cfg.reportes.validadeMin * 60_000;
  let soma = 0;
  let pesoTotal = 0;
  for (const r of reportes) {
    const v = cfg.reportes.valores[r.valor];
    if (v === undefined) continue;
    const idade = agora.getTime() - new Date(r.criado_em).getTime();
    if (idade < 0 || idade > validadeMs) continue;
    const frescor = 1 - (0.5 * idade) / validadeMs; // 1 → 0,5 ao longo da validade
    const w = r.peso * frescor;
    soma += v * w;
    pesoTotal += w;
  }
  if (pesoTotal === 0) return { valor: estimativa, fonte: "estimativa", pesoReportes: 0 };
  const media = soma / pesoTotal;
  const confianca = Math.min(1, pesoTotal / cfg.reportes.pesoParaSubstituir);
  return {
    valor: limitar(estimativa * (1 - confianca) + media * confianca),
    fonte: confianca >= 1 ? "reportes" : "misto",
    pesoReportes: Math.round(pesoTotal * 100) / 100,
  };
}

/** Alertas reportados com peso suficiente (ex.: bandeira vermelha, água-viva). */
export function alertasConfirmados(
  reportes: (ReporteAtivo & { tipo: string })[],
  agora: Date = new Date(),
  cfg = CONFIG_LOTACAO,
): string[] {
  const validadeMs = cfg.reportes.validadeMin * 60_000;
  const pesos = new Map<string, number>();
  for (const r of reportes) {
    if (r.tipo !== "alerta") continue;
    const idade = agora.getTime() - new Date(r.criado_em).getTime();
    if (idade < 0 || idade > validadeMs) continue;
    pesos.set(r.valor, (pesos.get(r.valor) ?? 0) + r.peso);
  }
  return [...pesos.entries()].filter(([, p]) => p >= cfg.reportes.pesoMinimoAlerta).map(([v]) => v);
}

/**
 * Como banhistas descreveram a água (avisos "água limpa" / "água turva" ainda válidos).
 * Vale o lado com mais peso, desde que passe do peso mínimo de alerta; empate não conta.
 */
export function aguaReportada(
  reportes: (ReporteAtivo & { tipo: string })[],
  agora: Date = new Date(),
  cfg = CONFIG_LOTACAO,
): "limpa" | "turva" | undefined {
  const validadeMs = cfg.reportes.validadeMin * 60_000;
  let limpa = 0;
  let turva = 0;
  for (const r of reportes) {
    if (r.tipo !== "extra") continue;
    const idade = agora.getTime() - new Date(r.criado_em).getTime();
    if (idade < 0 || idade > validadeMs) continue;
    if (r.valor === "agua_limpa") limpa += r.peso;
    if (r.valor === "agua_turva") turva += r.peso;
  }
  const min = cfg.reportes.pesoMinimoAlerta;
  if (limpa > turva && limpa >= min) return "limpa";
  if (turva > limpa && turva >= min) return "turva";
  return undefined;
}
