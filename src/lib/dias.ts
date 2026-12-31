/** Escolha do dia na Home: hoje, amanhã e o próximo fim de semana (funções puras). */

const SEMANA_CURTA = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];
const SEMANA_LONGA = ["domingo", "segunda", "terça", "quarta", "quinta", "sexta", "sábado"];

const diaDaSemana = (data: string) => new Date(`${data}T12:00:00Z`).getUTCDay();
const diaDoMes = (data: string) => Number(data.slice(8, 10));

function somar(data: string, dias: number) {
  const d = new Date(`${data}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + dias);
  return d.toISOString().slice(0, 10);
}

export interface OpcaoDia {
  data: string;
  /** "Hoje", "Amanhã", "Sáb 13" */
  rotulo: string;
}

/**
 * Hoje, amanhã e o sábado e o domingo seguintes, só entre os dias com previsão. Se hoje já é
 * fim de semana, o fim de semana "seguinte" é o próximo.
 */
export function diasParaEscolher(hoje: string, disponiveis: string[]): OpcaoDia[] {
  const tem = new Set(disponiveis);
  const amanha = somar(hoje, 1);
  const lista: OpcaoDia[] = [{ data: hoje, rotulo: "Hoje" }];
  if (tem.has(amanha)) lista.push({ data: amanha, rotulo: "Amanhã" });
  for (let i = 2; i <= 7; i++) {
    const d = somar(hoje, i);
    const dow = diaDaSemana(d);
    if ((dow === 6 || dow === 0) && tem.has(d)) {
      lista.push({ data: d, rotulo: `${SEMANA_CURTA[dow]} ${diaDoMes(d)}` });
    }
    if (dow === 0) break;
  }
  return lista;
}

/** Complemento para frases: "hoje", "amanhã", "no sábado", "na sexta". */
export function quandoPorExtenso(hoje: string, data: string): string {
  if (data === hoje) return "hoje";
  if (data === somar(hoje, 1)) return "amanhã";
  const dow = diaDaSemana(data);
  return `${dow === 0 || dow === 6 ? "no" : "na"} ${SEMANA_LONGA[dow]}`;
}
