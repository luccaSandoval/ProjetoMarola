/**
 * Motor "Qual praia hoje?": regras transparentes (sem ML) que cruzam a previsão do dia com os
 * atributos de cada praia e geram uma nota de 0 a 10 com motivos em português.
 *
 * É uma função pura: não acessa banco nem rede. Todos os números vêm de src/config/motor.ts.
 */
import { PESOS_PADRAO, type PesosMotor } from "@/config/motor";
import type { HoraPrevisao } from "@/lib/fontes/openMeteo";
import { diferencaAngular, pontoCardeal } from "@/lib/geo";
import type { Praia } from "@/lib/tipos";

export const PERFIS_USUARIO = ["familia", "surf", "sossego", "snorkel"] as const;
export type PerfilUsuario = (typeof PERFIS_USUARIO)[number];

export type StatusAgua = "propria" | "impropria" | "sem_dados";
export type NivelVaga = "tem_vaga" | "pouca_vaga" | "lotado";

export type PraiaMotor = Pick<
  Praia,
  "nome" | "orientacao_graus" | "abrigo" | "abrigo_por_direcao" | "perfis" | "estrutura"
>;

export interface EntradaMotor {
  praia: PraiaMotor;
  perfil: PerfilUsuario;
  /** Série horária da previsão (pode conter vários dias). */
  horas: HoraPrevisao[];
  /** Dia avaliado, "AAAA-MM-DD" (horário local). */
  data: string;
  agua: { status: StatusAgua; dataAmostra?: string | null };
  /** Lotação estimada/reportada da praia, de 0 (vazia) a 1 (lotada). */
  lotacaoPraia?: number;
  /** Situação do estacionamento (estimada ou reportada). */
  estacionamento?: NivelVaga;
  /** Dica de horário de chegada (vem do módulo de lotação). */
  dicaChegada?: string;
  /** Alertas confirmados por reportes de usuários. */
  alertasReportados?: AlertaReportado[];
  /** Como banhistas descreveram a água agora (avisos confirmados), se descreveram. */
  aguaReportada?: "limpa" | "turva";
}

export const ALERTAS_REPORTADOS = ["bandeira_vermelha", "agua_viva", "mar_agitado"] as const;
export type AlertaReportado = (typeof ALERTAS_REPORTADOS)[number];

const TEXTO_ALERTA_REPORTADO: Record<AlertaReportado, string> = {
  bandeira_vermelha: "Banhistas avisaram: bandeira vermelha hoje.",
  agua_viva: "Banhistas avisaram: água-viva na água.",
  mar_agitado: "Banhistas avisaram: mar agitado agora.",
};

export type CategoriaMotivo =
  "mar" | "agua" | "tempo" | "lotacao" | "estrutura" | "perfil" | "dica";

export interface Motivo {
  texto: string;
  categoria: CategoriaMotivo;
  efeito: "positivo" | "negativo" | "neutro";
  /** Impacto em pontos na nota (negativo = penalidade). Usado para ordenar os motivos. */
  impacto: number;
}

export interface Alerta {
  tipo: "agua_impropria" | "mar_agitado" | "vento_forte" | "chuva" | "reportado";
  texto: string;
}

export interface CondicoesDia {
  swellM: number | null;
  swellDir: number | null;
  periodoS: number | null;
  /** Fração do swell que chega à praia (0–1). */
  fatorExposicao: number;
  /** Altura estimada na arrebentação desta praia. */
  ondaEfetivaM: number | null;
  ventoKmh: number | null;
  ventoDir: number | null;
  chuvaProbMax: number | null;
  /** Chuva somada (mm) nas 24 h antes do início da janela, quando a série cobre esse período. */
  chuvaAntesMm: number | null;
  semPrevisao: boolean;
}

export interface ResultadoMotor {
  nota: number;
  resumo: string;
  motivos: Motivo[];
  alertas: Alerta[];
  condicoes: CondicoesDia;
}

// ---------------------------------------------------------------------------
// Utilitários
// ---------------------------------------------------------------------------

const limitar = (v: number, min = 0, max = 10) => Math.min(max, Math.max(min, v));
const arred1 = (v: number) => Math.round(v * 10) / 10;
const fmtM = (v: number) => `${v.toFixed(1).replace(".", ",")} m`;

function media(valores: (number | null)[]): number | null {
  const v = valores.filter((x): x is number => x !== null && Number.isFinite(x));
  return v.length ? v.reduce((a, b) => a + b, 0) / v.length : null;
}

/** Média de direções (graus) usando vetores, para não errar perto do 0/360. */
function mediaDirecao(valores: (number | null)[]): number | null {
  const v = valores.filter((x): x is number => x !== null && Number.isFinite(x));
  if (!v.length) return null;
  const rad = (g: number) => (g * Math.PI) / 180;
  const x = v.reduce((s, g) => s + Math.cos(rad(g)), 0);
  const y = v.reduce((s, g) => s + Math.sin(rad(g)), 0);
  return Math.round(((Math.atan2(y, x) * 180) / Math.PI + 360) % 360);
}

function maximo(valores: (number | null)[]): number | null {
  const v = valores.filter((x): x is number => x !== null && Number.isFinite(x));
  return v.length ? Math.max(...v) : null;
}

// ---------------------------------------------------------------------------
// Exposição ao swell
// ---------------------------------------------------------------------------

/**
 * Fração do swell (0–1) que chega a esta praia, dado de onde ele vem.
 * Usa o ajuste manual do admin para a direção, se houver; senão, a geometria
 * (orientação da praia × direção do swell) multiplicada pelo nível de abrigo.
 */
export function fatorExposicao(
  praia: Pick<PraiaMotor, "orientacao_graus" | "abrigo" | "abrigo_por_direcao">,
  swellDir: number,
  pesos: PesosMotor = PESOS_PADRAO,
): number {
  const ajuste = praia.abrigo_por_direcao?.[pontoCardeal(swellDir)];
  if (ajuste) return pesos.exposicao.ajusteManual[ajuste];

  const diff = diferencaAngular(swellDir, praia.orientacao_graus);
  const geometrico =
    diff >= 90 ? pesos.exposicao.fatorSwellDeTras : Math.cos((diff * Math.PI) / 180);
  return Math.max(0, geometrico) * pesos.exposicao.abrigo[praia.abrigo];
}

/** Condições médias da janela do dia (ex.: 9h–16h). */
export function condicoesDoDia(
  entrada: Pick<EntradaMotor, "praia" | "horas" | "data">,
  pesos: PesosMotor = PESOS_PADRAO,
): CondicoesDia {
  const { inicio, fim } = pesos.janela;
  const horas = entrada.horas.filter((h) => {
    if (!h.t.startsWith(entrada.data)) return false;
    const hora = Number(h.t.slice(11, 13));
    return hora >= inicio && hora <= fim;
  });

  // Preferimos o swell; se não houver, usamos a onda total.
  const swellM = media(horas.map((h) => h.swellM ?? h.ondaM));
  const swellDir = mediaDirecao(horas.map((h) => h.swellDir ?? h.ondaDir));
  const periodoS = media(horas.map((h) => h.swellPeriodoS ?? h.ondaPeriodoS));
  const fator = swellDir === null ? 0 : fatorExposicao(entrada.praia, swellDir, pesos);

  // Chuva nas 24 h antes da janela (só se a série cobre essas 24 h, senão fica sem dado).
  const inicioJanela = new Date(`${entrada.data}T${String(inicio).padStart(2, "0")}:00:00Z`);
  const isoUtc = (d: Date) => d.toISOString().slice(0, 16);
  const de = isoUtc(new Date(inicioJanela.getTime() - 24 * 3_600_000));
  const ate = isoUtc(inicioJanela);
  const antes = entrada.horas.filter((h) => h.t >= de && h.t < ate);
  const chuvaAntesMm =
    antes.length >= 20 && antes.some((h) => h.chuvaMm !== null)
      ? antes.reduce((s, h) => s + (h.chuvaMm ?? 0), 0)
      : null;

  return {
    swellM,
    swellDir,
    periodoS,
    fatorExposicao: arred1(fator * 100) / 100,
    ondaEfetivaM: swellM === null ? null : swellM * fator,
    ventoKmh: media(horas.map((h) => h.ventoKmh)),
    ventoDir: mediaDirecao(horas.map((h) => h.ventoDir)),
    chuvaProbMax: maximo(horas.map((h) => h.chuvaProb)),
    chuvaAntesMm: chuvaAntesMm === null ? null : arred1(chuvaAntesMm),
    semPrevisao: horas.length === 0 || swellM === null,
  };
}

// ---------------------------------------------------------------------------
// Regras
// ---------------------------------------------------------------------------

type Acumulador = { nota: number; motivos: Motivo[]; alertas: Alerta[] };

function aplicar(acc: Acumulador, categoria: CategoriaMotivo, impacto: number, texto: string) {
  acc.nota += impacto;
  acc.motivos.push({
    texto,
    categoria,
    impacto: arred1(impacto),
    efeito: impacto > 0 ? "positivo" : impacto < 0 ? "negativo" : "neutro",
  });
}

function regrasGerais(acc: Acumulador, e: EntradaMotor, c: CondicoesDia, p: PesosMotor) {
  // Água
  if (e.agua.status === "impropria") {
    aplicar(
      acc,
      "agua",
      -p.agua.impropria[e.perfil],
      `Água imprópria para banho no último boletim da CETESB${e.agua.dataAmostra ? ` (${formatarData(e.agua.dataAmostra)})` : ""}.`,
    );
    acc.alertas.push({
      tipo: "agua_impropria",
      texto: "Água IMPRÓPRIA para banho segundo a CETESB. Evite entrar no mar.",
    });
  } else if (e.agua.status === "sem_dados") {
    aplicar(
      acc,
      "agua",
      -p.agua.semDados,
      "Sem boletim recente de balneabilidade para esta praia.",
    );
  } else {
    aplicar(acc, "agua", 0, "Água própria para banho no último boletim da CETESB.");
  }

  // Chuva
  if (c.chuvaProbMax !== null && c.chuvaProbMax >= p.geral.chuvaProbAlta) {
    aplicar(
      acc,
      "tempo",
      -p.geral.penalidadeChuva,
      `Chance de chuva alta (${Math.round(c.chuvaProbMax)}%).`,
    );
    acc.alertas.push({ tipo: "chuva", texto: "Previsão de chuva durante o dia." });
  }

  // Vento forte (o surf trata vento separadamente)
  if (e.perfil !== "surf" && c.ventoKmh !== null) {
    if (c.ventoKmh >= p.geral.ventoMuitoForteKmh) {
      aplicar(
        acc,
        "tempo",
        -p.geral.penalidadeVentoMuitoForte,
        `Vento muito forte (${Math.round(c.ventoKmh)} km/h).`,
      );
      acc.alertas.push({ tipo: "vento_forte", texto: "Vento muito forte previsto." });
    } else if (c.ventoKmh >= p.geral.ventoForteKmh) {
      aplicar(
        acc,
        "tempo",
        -p.geral.penalidadeVentoForte,
        `Vento forte (${Math.round(c.ventoKmh)} km/h).`,
      );
    }
  }

  // Alertas confirmados por usuários
  for (const a of e.alertasReportados ?? []) {
    const pen = p.alertasReportados[a]?.[e.perfil] ?? 0;
    aplicar(acc, "agua", -pen, TEXTO_ALERTA_REPORTADO[a]);
    acc.alertas.push({ tipo: "reportado", texto: TEXTO_ALERTA_REPORTADO[a] });
  }

  // Perfil
  if (!e.praia.perfis.includes(e.perfil)) {
    aplicar(
      acc,
      "perfil",
      -p.geral.penalidadeForaDoPerfil,
      "Praia não é das mais indicadas para este perfil.",
    );
  }
}

function descreverMar(c: CondicoesDia): string {
  if (c.swellM === null || c.swellDir === null || c.ondaEfetivaM === null) return "";
  const dir = pontoCardeal(c.swellDir);
  if (c.fatorExposicao <= 0.35 && c.swellM >= 0.8) {
    return `mar calmo porque o swell de ${dir} (${fmtM(c.swellM)}) quase não entra aqui`;
  }
  if (c.fatorExposicao >= 0.7 && c.swellM >= 1) {
    return `swell de ${dir} (${fmtM(c.swellM)}) chega de frente nesta praia`;
  }
  return `ondas de cerca de ${fmtM(c.ondaEfetivaM)} com swell de ${dir}`;
}

function regrasFamilia(acc: Acumulador, e: EntradaMotor, c: CondicoesDia, p: PesosMotor) {
  const f = p.familia;
  acc.nota = f.base;
  if (c.ondaEfetivaM !== null) {
    const excesso = (c.ondaEfetivaM - f.ondaTranquilaM) / (f.ondaPerigosaM - f.ondaTranquilaM);
    const impacto = -f.penalidadeOndaMax * limitar(excesso, 0, 1);
    const desc = descreverMar(c);
    aplicar(
      acc,
      "mar",
      impacto,
      desc ? desc[0].toUpperCase() + desc.slice(1) + "." : "Mar sem dados.",
    );
    if (c.ondaEfetivaM >= f.ondaPerigosaM) {
      acc.alertas.push({
        tipo: "mar_agitado",
        texto: "Mar agitado: cuidado com crianças na água.",
      });
    }
  }
  if (e.estacionamento === "lotado") {
    aplicar(
      acc,
      "lotacao",
      -f.penalidadeEstacionamentoLotado,
      "Estacionamento costuma lotar neste horário.",
    );
  } else if (e.estacionamento === "pouca_vaga") {
    aplicar(acc, "lotacao", -f.penalidadeEstacionamentoPouca, "Pouca vaga para estacionar.");
  }
  const estrutura = [e.praia.estrutura.banheiro, e.praia.estrutura.quiosques].filter(
    Boolean,
  ).length;
  if (estrutura > 0) {
    aplicar(acc, "estrutura", f.bonusEstrutura * estrutura, "Tem estrutura (quiosques/banheiro).");
  }
}

function regrasSurf(acc: Acumulador, e: EntradaMotor, c: CondicoesDia, p: PesosMotor) {
  const s = p.surf;
  // A nota do surf parte de 0 e é construída pelo tamanho da onda.
  acc.nota = 0;
  const onda = c.ondaEfetivaM;
  if (onda === null) {
    aplicar(acc, "mar", 5, "Sem previsão de ondas.");
    return;
  }
  let pontosOnda: number;
  if (onda < s.ondaMinimaM) pontosOnda = 1;
  else if (onda < s.ondaIdealMinM)
    pontosOnda = 1 + (6 * (onda - s.ondaMinimaM)) / (s.ondaIdealMinM - s.ondaMinimaM);
  else if (onda <= s.ondaIdealMaxM) pontosOnda = 8;
  else
    pontosOnda = Math.max(
      3,
      8 - (5 * (onda - s.ondaIdealMaxM)) / (s.ondaGrandeDemaisM - s.ondaIdealMaxM),
    );

  const desc = descreverMar(c);
  const qualidade =
    onda < s.ondaMinimaM
      ? "Flat ou quase"
      : onda < s.ondaIdealMinM
        ? "Ondas pequenas"
        : onda <= s.ondaIdealMaxM
          ? "Bom tamanho"
          : "Ondas grandes";
  aplicar(acc, "mar", pontosOnda, `${qualidade}: ${desc}.`);

  if (c.periodoS !== null) {
    if (c.periodoS < s.periodoCurtoS) {
      aplicar(
        acc,
        "mar",
        -s.penalidadePeriodoCurto,
        `Período curto (${Math.round(c.periodoS)} s), mar mexido.`,
      );
    } else if (c.periodoS >= s.periodoBomS) {
      aplicar(
        acc,
        "mar",
        s.bonusPeriodoBom,
        `Período bom (${Math.round(c.periodoS)} s), ondulação de fundo.`,
      );
    }
  }

  if (c.ventoKmh !== null && c.ventoDir !== null) {
    // Terral: vento vindo da terra, ou seja, do lado oposto ao que a praia "olha".
    const terra = (e.praia.orientacao_graus + 180) % 360;
    const diffTerral = diferencaAngular(c.ventoDir, terra);
    if (c.ventoKmh <= s.ventoFracoKmh) {
      aplicar(acc, "tempo", s.bonusVentoFraco, "Vento fraco, mar liso.");
    } else if (diffTerral <= 60) {
      aplicar(
        acc,
        "tempo",
        s.bonusTerral,
        `Vento terral (${pontoCardeal(c.ventoDir)}), ondas mais organizadas.`,
      );
    } else if (diffTerral >= 120 && c.ventoKmh >= s.maralMinKmh) {
      aplicar(
        acc,
        "tempo",
        -s.penalidadeMaral,
        `Vento maral de ${pontoCardeal(c.ventoDir)} bagunçando o mar.`,
      );
    }
  }
}

function regrasSnorkel(acc: Acumulador, e: EntradaMotor, c: CondicoesDia, p: PesosMotor) {
  const s = p.snorkel;
  acc.nota = s.base;
  // Visibilidade: mar liso e sem chuva recente deixam a água clara.
  if (c.ondaEfetivaM !== null) {
    const excesso = (c.ondaEfetivaM - s.ondaLisaM) / (s.ondaTurvaM - s.ondaLisaM);
    const impacto = -s.penalidadeOndaMax * limitar(excesso, 0, 1);
    const texto =
      c.ondaEfetivaM <= s.ondaLisaM
        ? `Mar liso (${fmtM(c.ondaEfetivaM)}), boa chance de água clara.`
        : c.ondaEfetivaM >= s.ondaTurvaM
          ? `Mar mexido (${fmtM(c.ondaEfetivaM)}): areia em suspensão, pouca visibilidade.`
          : `Ondas de ${fmtM(c.ondaEfetivaM)}: visibilidade pode cair.`;
    aplicar(acc, "mar", impacto, texto);
  }
  if (c.chuvaAntesMm !== null && c.chuvaAntesMm >= s.chuvaTurvaMm) {
    aplicar(
      acc,
      "agua",
      -s.penalidadeChuvaTurva,
      `Choveu ${Math.round(c.chuvaAntesMm)} mm nas últimas 24 h: rios costumam turvar a água.`,
    );
  }
  if (e.praia.abrigo === "abrigada") {
    aplicar(acc, "mar", s.bonusAbrigada, "Enseada abrigada, água costuma ficar mais parada.");
  }
  if (
    c.ventoKmh !== null &&
    c.ventoKmh >= s.ventoIncomodaKmh &&
    c.ventoKmh < p.geral.ventoForteKmh
  ) {
    aplicar(
      acc,
      "tempo",
      -s.penalidadeVento,
      `Vento de ${Math.round(c.ventoKmh)} km/h mexe a superfície.`,
    );
  }
  if (e.aguaReportada === "limpa") {
    aplicar(acc, "agua", s.bonusAguaLimpaReportada, "Banhistas avisaram: água limpa agora.");
  } else if (e.aguaReportada === "turva") {
    aplicar(acc, "agua", -s.penalidadeAguaTurvaReportada, "Banhistas avisaram: água turva agora.");
  }
}

function regrasSossego(acc: Acumulador, e: EntradaMotor, c: CondicoesDia, p: PesosMotor) {
  const s = p.sossego;
  acc.nota = s.base;
  if (e.praia.perfis.includes("sossego"))
    aplicar(acc, "perfil", s.bonusPerfil, "Praia tranquila por natureza.");
  if (e.lotacaoPraia !== undefined) {
    const impacto = -s.penalidadeLotacaoPraia * limitar(e.lotacaoPraia, 0, 1);
    const texto =
      e.lotacaoPraia >= 0.7
        ? "Deve estar cheia hoje."
        : e.lotacaoPraia >= 0.4
          ? "Movimento moderado esperado."
          : "Deve estar vazia.";
    aplicar(acc, "lotacao", impacto, texto);
  }
  if (e.estacionamento === "lotado") {
    aplicar(acc, "lotacao", -s.penalidadeLotacaoEstacionamento, "Estacionamento costuma lotar.");
  } else if (e.estacionamento === "pouca_vaga") {
    aplicar(acc, "lotacao", -s.penalidadeLotacaoEstacionamento / 2, "Pouca vaga para estacionar.");
  }
  if (c.ondaEfetivaM !== null && c.ondaEfetivaM >= s.ondaForteM) {
    aplicar(acc, "mar", -s.penalidadeOndaForte, "Mar forte para quem quer só relaxar.");
  }
}

function formatarData(iso: string) {
  const [, m, d] = iso.split("-");
  return `${d}/${m}`;
}

// ---------------------------------------------------------------------------
// API pública
// ---------------------------------------------------------------------------

export function avaliarPraia(e: EntradaMotor, pesos: PesosMotor = PESOS_PADRAO): ResultadoMotor {
  const c = condicoesDoDia(e, pesos);
  const acc: Acumulador = { nota: 10, motivos: [], alertas: [] };

  if (e.perfil === "familia") regrasFamilia(acc, e, c, pesos);
  if (e.perfil === "surf") regrasSurf(acc, e, c, pesos);
  if (e.perfil === "sossego") regrasSossego(acc, e, c, pesos);
  if (e.perfil === "snorkel") regrasSnorkel(acc, e, c, pesos);
  regrasGerais(acc, e, c, pesos);
  if (e.dicaChegada) aplicar(acc, "dica", 0, e.dicaChegada);

  if (c.semPrevisao) {
    acc.motivos.push({
      texto: "Previsão do mar indisponível no momento.",
      categoria: "mar",
      efeito: "neutro",
      impacto: 0,
    });
  }

  const motivos = [...acc.motivos].sort((a, b) => Math.abs(b.impacto) - Math.abs(a.impacto));
  return {
    nota: arred1(limitar(acc.nota)),
    resumo: montarResumo(motivos, acc.alertas, e.perfil),
    motivos,
    alertas: acc.alertas,
    condicoes: { ...c, ondaEfetivaM: c.ondaEfetivaM === null ? null : arred1(c.ondaEfetivaM) },
  };
}

/**
 * Frase curta: (1) alerta de água imprópria, se houver; (2) a principal frase sobre o mar (ou a
 * lotação, no perfil sossego); (3) a maior penalidade restante, se houver.
 */
function montarResumo(motivos: Motivo[], alertas: Alerta[], perfil: PerfilUsuario): string {
  const sem = (t: string) => t.replace(/\.$/, "");
  const minuscula = (t: string) => t.charAt(0).toLowerCase() + t.slice(1);
  const principalCat: CategoriaMotivo = perfil === "sossego" ? "lotacao" : "mar";
  const principal =
    motivos.find((m) => m.categoria === principalCat) ?? motivos.find((m) => m.categoria === "mar");
  const penalidade = motivos.find(
    (m) => m !== principal && m.impacto < 0 && m.categoria !== "agua",
  );

  const partes: string[] = [];
  if (alertas.some((a) => a.tipo === "agua_impropria")) partes.push("Água imprópria para banho");
  const reportado = alertas.find((a) => a.tipo === "reportado");
  if (reportado) partes.push(sem(reportado.texto));
  if (principal) partes.push(sem(principal.texto));
  if (penalidade) partes.push(sem(penalidade.texto));
  if (partes.length === 0) return motivos[0]?.texto ?? "Sem dados suficientes.";
  return partes.map((t, k) => (k === 0 ? t : minuscula(t))).join("; ") + ".";
}

export interface ItemRanking<T> {
  item: T;
  resultado: ResultadoMotor;
}

/** Ordena praias pela nota (desc), desempatando pelo nome. */
export function ranquear<T extends { praia: PraiaMotor }>(
  itens: T[],
  montarEntrada: (item: T) => EntradaMotor,
  pesos: PesosMotor = PESOS_PADRAO,
): ItemRanking<T>[] {
  return itens
    .map((item) => ({ item, resultado: avaliarPraia(montarEntrada(item), pesos) }))
    .sort(
      (a, b) =>
        b.resultado.nota - a.resultado.nota ||
        a.item.praia.nome.localeCompare(b.item.praia.nome, "pt-BR"),
    );
}
