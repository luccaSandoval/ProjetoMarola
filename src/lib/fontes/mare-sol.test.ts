import { describe, expect, it } from "vitest";
import { extremosMare, tendenciaMare } from "./mare";
import { horariosSol } from "./sol";

const serie = [0.1, 0.4, 0.6, 0.5, 0.2, -0.1, -0.3, -0.2, 0.1].map((n, i) => ({
  t: `2026-12-01T${String(i).padStart(2, "0")}:00`,
  nivelMarM: n,
}));

describe("maré", () => {
  it("encontra preamar e baixa-mar", () => {
    expect(extremosMare(serie)).toEqual([
      { t: "2026-12-01T02:00", tipo: "alta", alturaM: 0.6 },
      { t: "2026-12-01T06:00", tipo: "baixa", alturaM: -0.3 },
    ]);
  });

  it("ignora nulos", () => {
    const comNulos = serie.map((p, i) => (i === 2 ? { ...p, nivelMarM: null } : p));
    expect(extremosMare(comNulos)[0].t).toBe("2026-12-01T03:00");
  });

  it("indica tendência", () => {
    expect(tendenciaMare(serie, "2026-12-01T01:00")).toBe("subindo");
    expect(tendenciaMare(serie, "2026-12-01T04:00")).toBe("baixando");
  });
});

describe("sol", () => {
  it("calcula nascer e pôr do sol plausíveis em dezembro em Ubatuba", () => {
    const { nascer, por } = horariosSol(new Date("2026-12-21T12:00:00-03:00"), -23.43, -45.07);
    expect(nascer).toMatch(/^05:\d{2}$/);
    expect(por).toMatch(/^18:\d{2}$|^19:\d{2}$/);
  });
});
