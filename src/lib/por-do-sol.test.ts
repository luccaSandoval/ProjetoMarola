import { describe, expect, it } from "vitest";
import { ceuNoPorDoSol, fmtHora, porDoSol, praiasPorDoSol, vistaPorDoSol } from "./por-do-sol";

describe("pôr do sol em Ubatuba", () => {
  it("no verão o sol se põe a sudoeste, perto das 19h", () => {
    const { quando, azimute } = porDoSol("2026-12-21", -23.43, -45.07);
    expect(azimute).toBeGreaterThan(240);
    expect(azimute).toBeLessThan(255);
    expect(fmtHora(quando)).toMatch(/^18:[45]\d|^19:/);
  });
  it("no inverno, mais a noroeste e mais cedo", () => {
    const { quando, azimute } = porDoSol("2026-06-21", -23.43, -45.07);
    expect(azimute).toBeGreaterThan(285);
    expect(azimute).toBeLessThan(300);
    expect(fmtHora(quando)).toMatch(/^17:/);
  });
});

describe("vista", () => {
  it("classifica pela direção da praia", () => {
    expect(vistaPorDoSol(230, 247)).toBe("mar");
    expect(vistaPorDoSol(170, 247)).toBe("lateral");
    expect(vistaPorDoSol(120, 247)).toBeNull();
  });
  it("ordena da melhor vista", () => {
    const l = praiasPorDoSol(
      [
        { slug: "a", nome: "Almada", orientacao_graus: 200 },
        { slug: "p", nome: "Picinguaba", orientacao_graus: 230 },
        { slug: "i", nome: "Itamambuca", orientacao_graus: 120 },
      ],
      247,
    );
    expect(l.map((x) => x.slug)).toEqual(["p", "a"]);
  });
});

describe("céu no pôr do sol", () => {
  const quando = new Date("2026-12-10T18:58:00-03:00");
  const hora = (codigoTempo: number, chuvaProb = 0) => [
    { t: "2026-12-10T18:00", codigoTempo, chuvaProb },
  ];
  it("pela hora cheia anterior", () => {
    expect(ceuNoPorDoSol(hora(0), quando)).toBe("céu aberto");
    expect(ceuNoPorDoSol(hora(2), quando)).toBe("poucas nuvens, boa chance de cor");
    expect(ceuNoPorDoSol(hora(3), quando)).toBe("nublado, pode não aparecer");
    expect(ceuNoPorDoSol(hora(1, 80), quando)).toBe("chance de chuva");
    expect(ceuNoPorDoSol([], quando)).toBeNull();
  });
});
