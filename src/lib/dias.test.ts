import { describe, expect, it } from "vitest";
import { diasParaEscolher, quandoPorExtenso } from "./dias";

// 2026-12-10 é quinta-feira.
const semana = [
  "2026-12-10",
  "2026-12-11",
  "2026-12-12",
  "2026-12-13",
  "2026-12-14",
  "2026-12-15",
  "2026-12-16",
];

describe("diasParaEscolher", () => {
  it("hoje, amanhã e o fim de semana", () => {
    expect(diasParaEscolher("2026-12-10", semana)).toEqual([
      { data: "2026-12-10", rotulo: "Hoje" },
      { data: "2026-12-11", rotulo: "Amanhã" },
      { data: "2026-12-12", rotulo: "Sáb 12" },
      { data: "2026-12-13", rotulo: "Dom 13" },
    ]);
  });
  it("na sexta, amanhã já é sábado", () => {
    expect(diasParaEscolher("2026-12-11", semana).map((d) => d.rotulo)).toEqual([
      "Hoje",
      "Amanhã",
      "Dom 13",
    ]);
  });
  it("no sábado, mostra o próximo fim de semana se houver previsão", () => {
    expect(diasParaEscolher("2026-12-12", semana).map((d) => d.rotulo)).toEqual(["Hoje", "Amanhã"]);
  });
  it("só dias com previsão", () => {
    expect(diasParaEscolher("2026-12-10", ["2026-12-10"])).toEqual([
      { data: "2026-12-10", rotulo: "Hoje" },
    ]);
  });
});

describe("quandoPorExtenso", () => {
  it("monta o complemento", () => {
    expect(quandoPorExtenso("2026-12-10", "2026-12-10")).toBe("hoje");
    expect(quandoPorExtenso("2026-12-10", "2026-12-11")).toBe("amanhã");
    expect(quandoPorExtenso("2026-12-10", "2026-12-12")).toBe("no sábado");
    expect(quandoPorExtenso("2026-12-10", "2026-12-15")).toBe("na terça");
  });
});
