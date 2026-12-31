import "server-only";
import { mesclarPesos, type PesosMotor } from "@/config/motor";
import { dataLocal, horaDoDia, horaLocal } from "@/lib/datas";
import type { HoraPrevisao } from "@/lib/fontes/openMeteo";
import {
  aguaReportada,
  alertasConfirmados,
  combinarComReportes,
  dicaChegada,
  estimarLotacao,
  lotacaoEstacionamento,
  nivelVaga,
  type NivelVaga,
  periodosAtivos,
  type PeriodoCalendario,
} from "@/lib/lotacao";
import {
  ALERTAS_REPORTADOS,
  ranquear,
  type AlertaReportado,
  type EntradaMotor,
  type PerfilUsuario,
  type StatusAgua,
} from "@/lib/motor";
import { garantirPrevisao } from "@/lib/ingestao/automatica";
import { clientePublico } from "@/lib/supabase/publico";
import type { FotoPraia } from "@/lib/fotos";
import type { Praia } from "@/lib/tipos";

export interface ReportePublico {
  id: string;
  praia_id: string;
  estacionamento_id: string | null;
  tipo: string;
  valor: string;
  preco: number | null;
  peso: number;
  criado_em: string;
  visualizacoes: number;
}

export interface DadosPraia {
  praia: Praia;
  horas: HoraPrevisao[];
  previsaoEm: string | null;
  agua: { status: StatusAgua; dataAmostra: string | null };
  lotacaoPraia: number;
  /** Estimativa de lotação da praia hora a hora (7h–18h); a hora de referência inclui os avisos. */
  lotacaoPorHora: { hora: number; valor: number }[];
  fonteLotacao: "estimativa" | "reportes" | "misto";
  lotacaoEstacionamento: number;
  estacionamento: NivelVaga;
  dicaChegada?: string;
  alertasReportados: AlertaReportado[];
  /** Como banhistas descreveram a água agora (avisos confirmados). */
  aguaReportada?: "limpa" | "turva";
  reportes: ReportePublico[];
  fotos: FotoPraia[];
}

export interface DadosDoDia {
  data: string;
  /** Hora usada na estimativa de lotação (agora, ou 11h fora do horário de praia). */
  horaReferencia: number;
  praias: DadosPraia[];
  pesos: PesosMotor;
  periodosAtivos: PeriodoCalendario[];
  /** Períodos do calendário que tocam os próximos dias (para estimar outros dias). */
  periodosProximos: PeriodoCalendario[];
}

/** Horas do gráfico de lotação. */
const HORAS_PRAIA = Array.from({ length: 12 }, (_, i) => 7 + i);

type LinhaPrevisao = { praia_id: string; horas: HoraPrevisao[]; buscado_em: string };
type LinhaAgua = { praia_id: string; status: StatusAgua; data_amostra: string | null };

/** Carrega praias + caches (previsão, balneabilidade) numa única ida ao banco por tabela. */
export async function carregarDadosDoDia(
  agora = new Date(),
  podeAtualizar = true,
): Promise<DadosDoDia> {
  // Na releitura depois de atualizar a previsão, sem reaproveitar as leituras anteriores.
  const db = clientePublico({ semMemo: !podeAtualizar });
  const data = dataLocal(agora);
  const [praias, previsoes, aguas, config, calendario, reportes, fotos] = await Promise.all([
    db.from("praias").select("*").eq("ativo", true).order("nome"),
    db.from("previsoes").select("praia_id, horas, buscado_em"),
    db.from("balneabilidade").select("praia_id, status, data_amostra"),
    db.from("config_motor").select("pesos").eq("id", 1).maybeSingle(),
    db
      .from("calendario")
      .select("inicio, fim, tipo, nome, multiplicador")
      .lte("inicio", somarDias(data, DIAS_PREVISAO))
      .gte("fim", data),
    db.from("reportes_ativos").select("*").order("criado_em", { ascending: false }),
    db
      .from("fotos_praia")
      .select("praia_id, url, autor, licenca, licenca_url, fonte_url, descricao, ordem")
      .eq("ativo", true)
      .order("ordem"),
  ]);
  if (praias.error) throw praias.error;

  // Previsão velha ou que não cobre a hora atual: busca de novo (ver ingestao/automatica.ts).
  if (podeAtualizar && (praias.data?.length ?? 0) > 0) {
    const ativas = new Set((praias.data as Praia[]).map((p) => p.id));
    const linhas = ((previsoes.data ?? []) as LinhaPrevisao[]).filter((l) =>
      ativas.has(l.praia_id),
    );
    const agoraIso = horaLocal(agora);
    const completas = linhas.length >= ativas.size;
    const buscouNovo = await garantirPrevisao({
      buscadoEm: completas ? linhas.map((l) => l.buscado_em).sort()[0] : null,
      cobreAgora: completas && linhas.every((l) => l.horas.some((h) => h.t === agoraIso)),
    });
    if (buscouNovo) return carregarDadosDoDia(agora, false);
  }

  const prevPorPraia = new Map(
    ((previsoes.data ?? []) as LinhaPrevisao[]).map((p) => [p.praia_id, p]),
  );
  const aguaPorPraia = new Map(((aguas.data ?? []) as LinhaAgua[]).map((a) => [a.praia_id, a]));
  const periodos = ((calendario.data ?? []) as PeriodoCalendario[]).map((p) => ({
    ...p,
    multiplicador: Number(p.multiplicador),
  }));
  const todosReportes = ((reportes.data ?? []) as ReportePublico[]).map((r) => ({
    ...r,
    peso: Number(r.peso),
    preco: r.preco === null ? null : Number(r.preco),
  }));

  const horaAgora = horaDoDia(agora);
  const horaReferencia = horaAgora >= 7 && horaAgora <= 18 ? horaAgora : 11;
  const todasFotos = (fotos.data ?? []) as FotoPraia[];

  return {
    data,
    horaReferencia,
    periodosAtivos: periodosAtivos(periodos, data),
    periodosProximos: periodos,
    pesos: mesclarPesos(config.data?.pesos),
    praias: (praias.data as Praia[]).map((praia) => {
      const prev = prevPorPraia.get(praia.id);
      const agua = aguaPorPraia.get(praia.id);
      return montarPraia({
        praia,
        horas: prev?.horas ?? [],
        previsaoEm: prev?.buscado_em ?? null,
        agua: { status: agua?.status ?? "sem_dados", dataAmostra: agua?.data_amostra ?? null },
        fotos: todasFotos.filter((f) => f.praia_id === praia.id),
        reportes: todosReportes.filter((r) => r.praia_id === praia.id),
        data,
        horaReferencia,
        periodos,
        agora,
      });
    }),
  };
}

/** Dias à frente cobertos pela previsão (ver `forecast_days` em fontes/openMeteo). */
export const DIAS_PREVISAO = 6;

/** "2026-12-10" + 2 dias → "2026-12-12". */
export function somarDias(data: string, dias: number): string {
  const d = new Date(`${data}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + dias);
  return d.toISOString().slice(0, 10);
}

function montarPraia(a: {
  praia: Praia;
  horas: HoraPrevisao[];
  previsaoEm: string | null;
  agua: DadosPraia["agua"];
  fotos: FotoPraia[];
  reportes: ReportePublico[];
  data: string;
  horaReferencia: number;
  periodos: PeriodoCalendario[];
  agora: Date;
}): DadosPraia {
  const { praia, horas, data, horaReferencia, periodos, agora } = a;
  const reps = a.reportes;
  const horaIso = `${data}T${String(horaReferencia).padStart(2, "0")}:00`;
  const h = horas.find((x) => x.t === horaIso);
  const ctx = {
    popularidade: praia.popularidade,
    data,
    periodos,
    clima: h ? { chuvaProb: h.chuvaProb, tempC: h.tempC } : undefined,
  };
  const lot = combinarComReportes(
    estimarLotacao({ ...ctx, hora: horaReferencia }),
    reps.filter((r) => r.tipo === "lotacao_praia"),
    agora,
  );
  const lotacaoPorHora = HORAS_PRAIA.map((hora) => {
    if (hora === horaReferencia) return { hora, valor: lot.valor };
    const hh = horas.find((x) => x.t === `${data}T${String(hora).padStart(2, "0")}:00`);
    const clima = hh ? { chuvaProb: hh.chuvaProb, tempC: hh.tempC } : ctx.clima;
    return { hora, valor: estimarLotacao({ ...ctx, clima, hora }) };
  });
  const estac = combinarComReportes(
    lotacaoEstacionamento(lot.valor),
    reps.filter((r) => r.tipo === "vaga_estacionamento"),
    agora,
  );
  const alertas = alertasConfirmados(reps, agora).filter((x): x is AlertaReportado =>
    (ALERTAS_REPORTADOS as readonly string[]).includes(x),
  );
  return {
    praia,
    horas,
    previsaoEm: a.previsaoEm,
    agua: a.agua,
    lotacaoPraia: lot.valor,
    lotacaoPorHora,
    fonteLotacao: lot.fonte,
    lotacaoEstacionamento: estac.valor,
    estacionamento: nivelVaga(estac.valor),
    dicaChegada: praia.estrutura.estacionamento ? (dicaChegada(ctx) ?? undefined) : undefined,
    alertasReportados: alertas,
    aguaReportada: aguaReportada(reps, agora),
    reportes: reps,
    fotos: a.fotos,
  };
}

/** Datas (hoje em diante) com previsão do mar e do tempo para o horário de praia. */
export function diasComPrevisao(dados: DadosDoDia): string[] {
  const horas = dados.praias[0]?.horas ?? [];
  const dias = new Set<string>();
  for (const h of horas) {
    const dia = h.t.slice(0, 10);
    if (dia < dados.data || h.t.slice(11, 13) !== "12") continue;
    if ((h.swellM ?? h.ondaM) !== null && h.tempC !== null) dias.add(dia);
  }
  return [...dias].sort();
}

/**
 * Os mesmos dados, mas para outro dia da previsão: lotação estimada às 11h daquele dia, sem os
 * avisos da galera (eles valem só para agora).
 */
export function dadosParaDia(dados: DadosDoDia, dia: string): DadosDoDia {
  if (dia === dados.data) return dados;
  const horaReferencia = 11;
  return {
    ...dados,
    data: dia,
    horaReferencia,
    periodosAtivos: periodosAtivos(dados.periodosProximos, dia),
    praias: dados.praias.map((d) =>
      montarPraia({
        ...d,
        reportes: [],
        data: dia,
        horaReferencia,
        periodos: dados.periodosProximos,
        agora: new Date(),
      }),
    ),
  };
}

export function entradaMotor(d: DadosPraia, perfil: PerfilUsuario, data: string): EntradaMotor {
  return {
    praia: d.praia,
    perfil,
    horas: d.horas,
    data,
    agua: d.agua,
    lotacaoPraia: d.lotacaoPraia,
    estacionamento: d.estacionamento,
    dicaChegada: d.dicaChegada,
    alertasReportados: d.alertasReportados,
    aguaReportada: d.aguaReportada,
  };
}

export function rankingDoDia(dados: DadosDoDia, perfil: PerfilUsuario) {
  return ranquear(dados.praias, (d) => entradaMotor(d, perfil, dados.data), dados.pesos);
}
