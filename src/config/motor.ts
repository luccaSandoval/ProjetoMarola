/**
 * Pesos e limites do motor "Qual praia hoje?".
 * Ajuste à vontade: todos os números do motor vêm daqui. O admin pode sobrescrever
 * parte deles pelo banco (tabela config_motor); o que não for sobrescrito usa estes padrões.
 */
export const PESOS_PADRAO = {
  exposicao: {
    /** Quanto do swell entra, por nível de abrigo (multiplica o fator geométrico). */
    abrigo: { exposta: 1, semi: 0.6, abrigada: 0.3 },
    /** Fator usado quando o admin define um ajuste manual por direção. */
    ajusteManual: { bloqueia: 0.1, parcial: 0.5, entra: 1 },
    /** Swell vindo de trás da praia (diferença ≥ 90°) quase não chega. */
    fatorSwellDeTras: 0.05,
  },

  /** Janela do dia considerada na nota (hora local). */
  janela: { inicio: 9, fim: 16 },

  geral: {
    chuvaProbAlta: 60, // %
    penalidadeChuva: 1.5,
    ventoForteKmh: 25,
    ventoMuitoForteKmh: 35,
    penalidadeVentoForte: 1.5,
    penalidadeVentoMuitoForte: 3,
    /** Penalidade quando a praia não tem o perfil escolhido cadastrado. */
    penalidadeForaDoPerfil: 1,
  },

  agua: {
    /** Penalidade por água imprópria, por perfil. */
    impropria: { familia: 6, surf: 4, sossego: 5, snorkel: 6 },
    semDados: 0.5,
  },

  /** Alertas reportados por usuários (bandeira vermelha etc.), penalidade por perfil. */
  alertasReportados: {
    bandeira_vermelha: { familia: 4, surf: 1, sossego: 3, snorkel: 5 },
    agua_viva: { familia: 2, surf: 0.5, sossego: 1.5, snorkel: 3 },
    mar_agitado: { familia: 2.5, surf: 0, sossego: 1.5, snorkel: 3 },
  },

  familia: {
    base: 9, // nota de partida; estrutura pode somar até +1
    ondaTranquilaM: 0.4, // até aqui, sem penalidade
    ondaPerigosaM: 1.5, // daqui pra cima, penalidade máxima
    penalidadeOndaMax: 6,
    penalidadeEstacionamentoLotado: 2.5,
    penalidadeEstacionamentoPouca: 1,
    bonusEstrutura: 0.5, // banheiro, quiosque
  },

  surf: {
    ondaMinimaM: 0.3,
    ondaIdealMinM: 0.8,
    ondaIdealMaxM: 2.0,
    ondaGrandeDemaisM: 3.0,
    periodoCurtoS: 7,
    periodoBomS: 10,
    penalidadePeriodoCurto: 2,
    bonusPeriodoBom: 1,
    bonusTerral: 1,
    bonusVentoFraco: 0.5,
    ventoFracoKmh: 8,
    penalidadeMaral: 2.5,
    maralMinKmh: 12,
  },

  snorkel: {
    base: 9,
    /** Até aqui o mar está liso o bastante; daqui pra cima a visibilidade cai até o máximo. */
    ondaLisaM: 0.3,
    ondaTurvaM: 1.0,
    penalidadeOndaMax: 6,
    /** Chuva acumulada nas 24 h anteriores à janela: rios descem e turvam a água. */
    chuvaTurvaMm: 10,
    penalidadeChuvaTurva: 2,
    bonusAbrigada: 0.5,
    /** Vento já atrapalha a flutuação antes do limite geral de "vento forte". */
    ventoIncomodaKmh: 18,
    penalidadeVento: 1,
    /** Avisos de banhistas sobre a água. */
    bonusAguaLimpaReportada: 1,
    penalidadeAguaTurvaReportada: 2.5,
  },

  sossego: {
    base: 8,
    penalidadeLotacaoPraia: 6, // multiplicado pela lotação (0–1)
    penalidadeLotacaoEstacionamento: 2,
    ondaForteM: 1.5,
    penalidadeOndaForte: 2,
    bonusPerfil: 1,
  },
};

export type PesosMotor = typeof PESOS_PADRAO;

/** Tipo recursivamente parcial, para sobrescritas vindas do banco. */
export type PesosParciais = {
  [K in keyof PesosMotor]?: {
    [J in keyof PesosMotor[K]]?: PesosMotor[K][J] extends object
      ? Partial<PesosMotor[K][J]>
      : PesosMotor[K][J];
  };
};

/** Mescla sobrescritas (ex.: do admin) por cima dos pesos padrão, ignorando valores inválidos. */
export function mesclarPesos(sobrescrita: unknown, base: PesosMotor = PESOS_PADRAO): PesosMotor {
  const mesclar = (b: unknown, s: unknown): unknown => {
    if (typeof b === "number") return typeof s === "number" && Number.isFinite(s) ? s : b;
    if (b && typeof b === "object") {
      const so = s && typeof s === "object" ? (s as Record<string, unknown>) : {};
      return Object.fromEntries(
        Object.entries(b as Record<string, unknown>).map(([k, v]) => [k, mesclar(v, so[k])]),
      );
    }
    return b;
  };
  return mesclar(base, sobrescrita) as PesosMotor;
}
