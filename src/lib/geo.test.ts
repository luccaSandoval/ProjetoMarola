import { describe, expect, it } from "vitest";
import { diferencaAngular, distanciaMetros, pontoCardeal } from "./geo";

describe("geo", () => {
  it("calcula distância aproximada", () => {
    // ~1 grau de latitude ≈ 111 km
    const d = distanciaMetros({ lat: -23, lng: -45 }, { lat: -24, lng: -45 });
    expect(d).toBeGreaterThan(110_000);
    expect(d).toBeLessThan(112_500);
  });

  it("diferença angular cruza o 0/360", () => {
    expect(diferencaAngular(350, 10)).toBe(20);
    expect(diferencaAngular(0, 180)).toBe(180);
    expect(diferencaAngular(90, 90)).toBe(0);
  });

  it("converte graus em ponto cardeal", () => {
    expect(pontoCardeal(0)).toBe("N");
    expect(pontoCardeal(180)).toBe("S");
    expect(pontoCardeal(135)).toBe("SE");
    expect(pontoCardeal(350)).toBe("N");
    expect(pontoCardeal(-90)).toBe("O");
  });
});
