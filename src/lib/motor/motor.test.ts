import { describe, expect, it } from "vitest";
import { mesclarPesos, PESOS_PADRAO } from "@/config/motor";
import type { HoraPrevisao } from "@/lib/fontes/openMeteo";
import {
  avaliarPraia,
  condicoesDoDia,
  fatorExposicao,
  ranquear,
  type EntradaMotor,
  type PraiaMotor,
} from "./index";

const DATA = "2026-12-20";

function horas(over: Partial<HoraPrevisao> = {}): HoraPrevisao[] {
  return Array.from({ length: 24 }, (_, h) => ({
    t: `${DATA}T${String(h).padStart(2, "0")}:00`,
    ondaM: 1.3,
    ondaDir: 170,
    ondaPeriodoS: 9,
    swellM: 1.2,
    swellDir: 170, // swell de Sul
    swellPeriodoS: 9,
    nivelMarM: 0,
    tempAguaC: 25,
    ventoKmh: 10,
    ventoDir: 90,
    rajadaKmh: 15,
    chuvaMm: 0,
    chuvaProb: 10,
    tempC: 28,
    uv: 8,
    codigoTempo: 1,
    ...over,
  }));
}

const abrigadaParaSul: PraiaMotor = {
  nome: "Enseada Calma",
  orientacao_graus: 60, // olha para NE: swell de S chega "de lado/de trás"
  abrigo: "abrigada",
  abrigo_por_direcao: {},
  perfis: ["familia"],
  estrutura: { quiosques: true, estacionamento: true, banheiro: true },
};

const expostaParaSul: PraiaMotor = {
  nome: "Point do Sul",
  orientacao_graus: 170,
  abrigo: "exposta",
  abrigo_por_direcao: {},
  perfis: ["surf"],
  estrutura: { quiosques: false, estacionamento: false, banheiro: false },
};

const entrada = (over: Partial<EntradaMotor>): EntradaMotor => ({
  praia: abrigadaParaSul,
  perfil: "familia",
  horas: horas(),
  data: DATA,
  agua: { status: "propria", dataAmostra: "2026-12-15" },
  ...over,
});

describe("fatorExposicao", () => {
  it("swell de frente numa praia exposta entra inteiro", () => {
    expect(fatorExposicao(expostaParaSul, 170)).toBeCloseTo(1);
  });

  it("swell vindo de trás quase não entra", () => {
    expect(fatorExposicao(expostaParaSul, 0)).toBeCloseTo(PESOS_PADRAO.exposicao.fatorSwellDeTras);
  });

  it("abrigo reduz o swell", () => {
    const semi = fatorExposicao({ ...expostaParaSul, abrigo: "semi" }, 170);
    const abrig = fatorExposicao({ ...expostaParaSul, abrigo: "abrigada" }, 170);
    expect(semi).toBeCloseTo(0.6);
    expect(abrig).toBeCloseTo(0.3);
  });

  it("ajuste manual do admin tem prioridade", () => {
    const p = { ...expostaParaSul, abrigo_por_direcao: { S: "bloqueia" as const } };
    expect(fatorExposicao(p, 175)).toBe(PESOS_PADRAO.exposicao.ajusteManual.bloqueia);
    // outras direções continuam automáticas
    expect(fatorExposicao(p, 135)).toBeGreaterThan(0.5);
  });
});

describe("condicoesDoDia", () => {
  it("usa só a janela do dia e média circular de direção", () => {
    const h = horas().map((x, i) => ({
      ...x,
      swellDir: i % 2 ? 350 : 10,
      swellM: i >= 9 && i <= 16 ? 1 : 5,
    }));
    const c = condicoesDoDia({ praia: expostaParaSul, horas: h, data: DATA });
    expect(c.swellM).toBeCloseTo(1);
    expect([0, 360]).toContain(c.swellDir);
  });

  it("marca sem previsão quando não há horas do dia", () => {
    const c = condicoesDoDia({ praia: expostaParaSul, horas: horas(), data: "2027-01-01" });
    expect(c.semPrevisao).toBe(true);
    expect(c.ondaEfetivaM).toBeNull();
  });
});

describe("perfil família", () => {
  it("prioriza a praia abrigada para a direção do swell", () => {
    const abrigada = avaliarPraia(entrada({}));
    const exposta = avaliarPraia(entrada({ praia: expostaParaSul }));
    expect(abrigada.nota).toBeGreaterThan(exposta.nota);
    expect(abrigada.nota).toBeGreaterThanOrEqual(8);
    expect(abrigada.resumo).toMatch(/swell de S .* quase não entra aqui/);
  });

  it("água imprópria derruba a nota e gera alerta forte", () => {
    const r = avaliarPraia(entrada({ agua: { status: "impropria", dataAmostra: "2026-12-15" } }));
    expect(r.nota).toBeLessThanOrEqual(5);
    expect(r.alertas.map((a) => a.tipo)).toContain("agua_impropria");
    expect(r.resumo).toMatch(/^Água imprópria/);
    expect(r.motivos.some((m) => m.texto.includes("15/12"))).toBe(true);
  });

  it("resumo destaca o mar e a maior penalidade, não a estrutura", () => {
    const r = avaliarPraia(entrada({ estacionamento: "lotado" }));
    expect(r.resumo).toMatch(/^Mar calmo/);
    expect(r.resumo).toContain("estacionamento costuma lotar");
    expect(r.resumo).not.toContain("estrutura");
    expect(r.motivos.every((m) => m.categoria)).toBe(true);
  });

  it("estacionamento lotado penaliza", () => {
    const livre = avaliarPraia(entrada({ estacionamento: "tem_vaga" }));
    const lotado = avaliarPraia(entrada({ estacionamento: "lotado" }));
    expect(livre.nota - lotado.nota).toBeCloseTo(
      PESOS_PADRAO.familia.penalidadeEstacionamentoLotado,
      1,
    );
  });

  it("mar muito grande gera alerta de mar agitado", () => {
    const r = avaliarPraia(entrada({ praia: expostaParaSul, horas: horas({ swellM: 2.5 }) }));
    expect(r.alertas.map((a) => a.tipo)).toContain("mar_agitado");
  });
});

describe("perfil surf", () => {
  it("prioriza praia exposta com swell bom", () => {
    const exposta = avaliarPraia(entrada({ perfil: "surf", praia: expostaParaSul }));
    const abrigada = avaliarPraia(entrada({ perfil: "surf" }));
    expect(exposta.nota).toBeGreaterThan(abrigada.nota + 3);
  });

  it("período longo e terral melhoram; maral piora", () => {
    const base = entrada({ perfil: "surf", praia: expostaParaSul });
    const bom = avaliarPraia({
      ...base,
      horas: horas({ swellPeriodoS: 12, ventoKmh: 15, ventoDir: 350 }),
    });
    const ruim = avaliarPraia({
      ...base,
      horas: horas({ swellPeriodoS: 6, ventoKmh: 25, ventoDir: 170 }),
    });
    expect(bom.nota).toBeGreaterThan(ruim.nota + 3);
    expect(bom.motivos.some((m) => m.texto.includes("terral"))).toBe(true);
    expect(ruim.motivos.some((m) => m.texto.includes("maral"))).toBe(true);
  });

  it("flat dá nota baixa", () => {
    const r = avaliarPraia(
      entrada({ perfil: "surf", praia: expostaParaSul, horas: horas({ swellM: 0.1 }) }),
    );
    expect(r.nota).toBeLessThan(4);
  });
});

describe("perfil sossego", () => {
  it("penaliza lotação alta da praia e do estacionamento", () => {
    const vazia = avaliarPraia(entrada({ perfil: "sossego", lotacaoPraia: 0.1 }));
    const cheia = avaliarPraia(
      entrada({ perfil: "sossego", lotacaoPraia: 0.9, estacionamento: "lotado" }),
    );
    expect(vazia.nota - cheia.nota).toBeGreaterThan(5);
    expect(cheia.motivos.some((m) => m.texto.includes("cheia"))).toBe(true);
  });
});

describe("perfil snorkel", () => {
  const snorkel = (over: Partial<EntradaMotor> = {}) =>
    avaliarPraia(
      entrada({
        perfil: "snorkel",
        praia: { ...abrigadaParaSul, perfis: ["snorkel"] },
        ...over,
      }),
    );

  it("prefere a enseada abrigada (mar liso) à praia exposta", () => {
    const abrigada = snorkel();
    const exposta = snorkel({ praia: { ...expostaParaSul, perfis: ["snorkel"] } });
    expect(abrigada.nota).toBeGreaterThan(exposta.nota);
    expect(exposta.motivos.some((m) => m.texto.includes("visibilidade"))).toBe(true);
  });

  it("chuva nas 24 h anteriores turva a água", () => {
    const ontem = Array.from({ length: 24 }, (_, h) => ({
      ...horas()[0],
      t: `2026-12-19T${String(h).padStart(2, "0")}:00`,
      chuvaMm: 2,
    }));
    const seco = snorkel();
    const chuvoso = snorkel({ horas: [...ontem, ...horas()] });
    expect(chuvoso.condicoes.chuvaAntesMm).toBeGreaterThanOrEqual(10);
    expect(chuvoso.nota).toBeLessThan(seco.nota);
    expect(chuvoso.motivos.some((m) => m.texto.includes("turvar"))).toBe(true);
  });

  it("sem a série das 24 h anteriores, não inventa chuva", () => {
    expect(snorkel().condicoes.chuvaAntesMm).toBeNull();
  });

  it("aviso de água turva derruba e de água limpa sobe", () => {
    const base = snorkel().nota;
    expect(snorkel({ aguaReportada: "turva" }).nota).toBeLessThan(base);
    expect(snorkel({ aguaReportada: "limpa" }).nota).toBeGreaterThanOrEqual(base);
  });

  it("água-viva reportada pesa mais que no surf", () => {
    const comAguaViva = (perfil: EntradaMotor["perfil"]) =>
      avaliarPraia(entrada({ perfil, alertasReportados: ["agua_viva"] })).nota -
      avaliarPraia(entrada({ perfil })).nota;
    expect(comAguaViva("snorkel")).toBeLessThan(comAguaViva("surf"));
  });
});

describe("geral", () => {
  it("nota sempre entre 0 e 10", () => {
    const r = avaliarPraia(
      entrada({
        praia: expostaParaSul,
        agua: { status: "impropria" },
        estacionamento: "lotado",
        horas: horas({ swellM: 4, chuvaProb: 90, ventoKmh: 50 }),
      }),
    );
    expect(r.nota).toBe(0);
  });

  it("alerta reportado de bandeira vermelha penaliza família mais que surf", () => {
    const fam = avaliarPraia(entrada({ alertasReportados: ["bandeira_vermelha"] }));
    const semAlerta = avaliarPraia(entrada({}));
    expect(semAlerta.nota - fam.nota).toBeCloseTo(
      PESOS_PADRAO.alertasReportados.bandeira_vermelha.familia,
      1,
    );
    expect(fam.alertas.some((a) => a.tipo === "reportado")).toBe(true);
  });

  it("chuva forte gera alerta", () => {
    const r = avaliarPraia(entrada({ horas: horas({ chuvaProb: 80 }) }));
    expect(r.alertas.map((a) => a.tipo)).toContain("chuva");
  });

  it("funciona sem previsão", () => {
    const r = avaliarPraia(entrada({ horas: [] }));
    expect(r.nota).toBeGreaterThan(0);
    expect(r.motivos.some((m) => m.texto.includes("indisponível"))).toBe(true);
  });

  it("pesos customizados alteram a nota", () => {
    const pesos = mesclarPesos({ agua: { impropria: { familia: 1 } } });
    const r = avaliarPraia(entrada({ agua: { status: "impropria" } }), pesos);
    expect(r.nota).toBeGreaterThan(7);
  });

  it("mesclarPesos ignora valores inválidos", () => {
    const p = mesclarPesos({ familia: { penalidadeOndaMax: "x" }, inexistente: 3 });
    expect(p.familia.penalidadeOndaMax).toBe(PESOS_PADRAO.familia.penalidadeOndaMax);
    expect("inexistente" in p).toBe(false);
  });

  it("ranqueia por nota", () => {
    const itens = [{ praia: expostaParaSul }, { praia: abrigadaParaSul }];
    const r = ranquear(itens, (i) => entrada({ praia: i.praia }));
    expect(r[0].item.praia.nome).toBe("Enseada Calma");
  });
});
