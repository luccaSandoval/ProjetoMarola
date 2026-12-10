/** Parâmetros da lotação estimada e dos reportes colaborativos. Ajuste à vontade. */
export const CONFIG_LOTACAO = {
  /** Lotação base (0–1) num dia útil comum, por popularidade 1..5. */
  base: { min: 0.1, max: 0.45 },
  diaSemana: { sabado: 1.5, domingo: 1.4, util: 1 },
  /** Fator por hora do dia (local). Horas fora da tabela usam "fora". */
  curvaHoraria: {
    7: 0.3,
    8: 0.5,
    9: 0.7,
    10: 0.9,
    11: 1,
    12: 1,
    13: 1,
    14: 1,
    15: 0.9,
    16: 0.7,
    17: 0.5,
    18: 0.3,
  } as Record<number, number>,
  fatorForaDoHorario: 0.1,
  clima: {
    chuvaProbAlta: 60,
    fatorChuva: 0.5,
    tempFria: 22,
    fatorFrio: 0.7,
    tempCalor: 28,
    fatorCalor: 1.1,
  },
  /** Limites dos rótulos. */
  rotulos: { vazia: 0.35, lotada: 0.7 },
  estacionamento: {
    /** Estacionamento satura antes da areia. */
    fatorSobrePraia: 1.15,
    pouca: 0.5,
    lotado: 0.8,
  },
  reportes: {
    validadeMin: 120,
    /** Soma de pesos a partir da qual os reportes substituem totalmente a estimativa. */
    pesoParaSubstituir: 1,
    /** Valor numérico de cada resposta. */
    valores: {
      vazia: 0.15,
      tranquila: 0.3,
      ok: 0.5,
      cheia: 0.7,
      lotada: 0.9,
      tem_vaga: 0.2,
      pouca_vaga: 0.65,
      lotado: 0.95,
    } as Record<string, number>,
    /** Peso mínimo somado para um alerta reportado aparecer. */
    pesoMinimoAlerta: 0.8,
    /** Distância máxima (m) até a praia para poder reportar. Checado só no aparelho. */
    raioReporteM: 500,
  },
};
