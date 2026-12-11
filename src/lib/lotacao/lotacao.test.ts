import { describe, expect, it } from "vitest";
import {
  aguaReportada,
  alertasConfirmados,
  combinarComReportes,
  dicaChegada,
  estimarLotacao,
  multiplicadorDoDia,
  nivelVaga,
  rotuloLotacao,
  type PeriodoCalendario,
} from "./index";

const periodos: PeriodoCalendario[] = [
  {
    inicio: "2026-12-15",
    fim: "2027-02-28",
    tipo: "temporada",
    nome: "Temporada de verão",
    multiplicador: 1.3,
  },
  {
    inicio: "2026-12-31",
    fim: "2027-01-01",
    tipo: "feriado",
    nome: "Réveillon",
    multiplicador: 2.2,
  },
];

const QUARTA_FORA = "2026-11-25"; // quarta-feira, fora da temporada
const SABADO_FORA = "2026-11-28";
const REVEILLON = "2026-12-31";

describe("multiplicadorDoDia", () => {
  it("dia útil = 1, sábado maior", () => {
    expect(multiplicadorDoDia(QUARTA_FORA, periodos)).toBe(1);
    expect(multiplicadorDoDia(SABADO_FORA, periodos)).toBe(1.5);
  });

  it("feriado substitui fim de semana e temporada multiplica", () => {
    expect(multiplicadorDoDia(REVEILLON, periodos)).toBeCloseTo(2.2 * 1.3);
  });
});

describe("estimarLotacao", () => {
  const base = { popularidade: 5, periodos };

  it("praia popular no Réveillon ao meio-dia fica lotada", () => {
    const v = estimarLotacao({ ...base, data: REVEILLON, hora: 12 });
    expect(rotuloLotacao(v)).toBe("lotada");
  });

  it("praia pouco popular num dia útil fica vazia", () => {
    const v = estimarLotacao({ popularidade: 1, periodos, data: QUARTA_FORA, hora: 12 });
    expect(rotuloLotacao(v)).toBe("vazia");
  });

  it("chuva e frio reduzem, madrugada é vazia", () => {
    const sol = estimarLotacao({ ...base, data: SABADO_FORA, hora: 12 });
    const chuva = estimarLotacao({
      ...base,
      data: SABADO_FORA,
      hora: 12,
      clima: { chuvaProb: 80, tempC: 20 },
    });
    expect(chuva).toBeLessThan(sol / 2);
    expect(estimarLotacao({ ...base, data: REVEILLON, hora: 3 })).toBeLessThan(0.35);
  });

  it("fica sempre entre 0 e 1", () => {
    const v = estimarLotacao({
      ...base,
      data: REVEILLON,
      hora: 12,
      clima: { chuvaProb: 0, tempC: 35 },
    });
    expect(v).toBe(1);
  });
});

describe("estacionamento", () => {
  it("níveis de vaga", () => {
    expect(nivelVaga(0.2)).toBe("tem_vaga");
    expect(nivelVaga(0.6)).toBe("pouca_vaga");
    expect(nivelVaga(0.9)).toBe("lotado");
  });

  it("dica de chegada no feriado", () => {
    const d = dicaChegada({ popularidade: 5, periodos, data: REVEILLON });
    expect(d).toMatch(/^Em réveillon, o estacionamento costuma lotar por volta das \d+h/);
  });

  it("sem dica quando não lota", () => {
    expect(dicaChegada({ popularidade: 1, periodos, data: QUARTA_FORA })).toBeNull();
  });
});

describe("reportes", () => {
  const agora = new Date("2026-12-31T12:00:00-03:00");
  const ha = (min: number) => new Date(agora.getTime() - min * 60_000).toISOString();

  it("sem reportes, vale a estimativa", () => {
    expect(combinarComReportes(0.3, [], agora)).toEqual({
      valor: 0.3,
      fonte: "estimativa",
      pesoReportes: 0,
    });
  });

  it("reportes suficientes substituem a estimativa", () => {
    const r = combinarComReportes(
      0.2,
      [
        { valor: "lotada", peso: 1, criado_em: ha(5) },
        { valor: "lotada", peso: 1, criado_em: ha(20) },
      ],
      agora,
    );
    expect(r.fonte).toBe("reportes");
    expect(r.valor).toBeCloseTo(0.9);
  });

  it("um reporte fraco só mistura", () => {
    const r = combinarComReportes(0.2, [{ valor: "lotada", peso: 0.5, criado_em: ha(10) }], agora);
    expect(r.fonte).toBe("misto");
    expect(r.valor).toBeGreaterThan(0.2);
    expect(r.valor).toBeLessThan(0.9);
  });

  it("reportes expirados são ignorados", () => {
    const r = combinarComReportes(0.2, [{ valor: "lotada", peso: 2, criado_em: ha(130) }], agora);
    expect(r.fonte).toBe("estimativa");
  });

  it("alertas exigem peso mínimo", () => {
    const rs = [
      { tipo: "alerta", valor: "agua_viva", peso: 0.5, criado_em: ha(5) },
      { tipo: "alerta", valor: "bandeira_vermelha", peso: 0.5, criado_em: ha(5) },
      { tipo: "alerta", valor: "bandeira_vermelha", peso: 0.5, criado_em: ha(15) },
      { tipo: "lotacao_praia", valor: "lotada", peso: 2, criado_em: ha(5) },
    ];
    expect(alertasConfirmados(rs, agora)).toEqual(["bandeira_vermelha"]);
  });

  it("lotação em 4 níveis: tranquila e cheia têm valores próprios", () => {
    const tranquila = combinarComReportes(
      0.9,
      [{ valor: "tranquila", peso: 1, criado_em: ha(1) }],
      agora,
    );
    const cheia = combinarComReportes(0.1, [{ valor: "cheia", peso: 1, criado_em: ha(1) }], agora);
    expect(tranquila.valor).toBeLessThan(0.4);
    expect(cheia.valor).toBeGreaterThan(0.6);
  });

  it("água limpa/turva: vale o lado mais pesado, com peso mínimo", () => {
    const extra = (valor: string, peso: number, min = 5) => ({
      tipo: "extra",
      valor,
      peso,
      criado_em: ha(min),
    });
    expect(aguaReportada([extra("agua_limpa", 1)], agora)).toBe("limpa");
    expect(aguaReportada([extra("agua_limpa", 0.5)], agora)).toBeUndefined();
    expect(aguaReportada([extra("agua_limpa", 1), extra("agua_turva", 1.5)], agora)).toBe("turva");
    expect(aguaReportada([extra("agua_limpa", 1), extra("agua_turva", 1)], agora)).toBeUndefined();
    expect(aguaReportada([extra("agua_turva", 2, 130)], agora)).toBeUndefined();
  });
});
