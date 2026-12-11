import { describe, expect, it } from "vitest";
import {
  descreverUV,
  faixaNota,
  fmtNota,
  tendenciaOndas,
  horaQueEnche,
  intensidadeVento,
  nivelLotacao,
  tipoVento,
} from "./apresentacao";

describe("nota", () => {
  it("formata com uma casa e vírgula", () => {
    expect(fmtNota(9.23)).toBe("9,2");
    expect(fmtNota(7)).toBe("7,0");
    expect(fmtNota(10)).toBe("10");
    expect(fmtNota(12)).toBe("10");
    expect(fmtNota(-1)).toBe("0,0");
  });

  it("usa a escala do design (8 e 6,5)", () => {
    expect(faixaNota(8)).toBe("alta");
    expect(faixaNota(7.9)).toBe("media");
    expect(faixaNota(6.5)).toBe("media");
    expect(faixaNota(6.4)).toBe("baixa");
  });
});

describe("vento", () => {
  // Praia virada para o sul (180°): a terra fica ao norte.
  it("terral vem da terra, maral vem do mar", () => {
    expect(tipoVento(180, 0)).toBe("terral");
    expect(tipoVento(180, 340)).toBe("terral");
    expect(tipoVento(180, 180)).toBe("maral");
    expect(tipoVento(180, 90)).toBe("lateral");
    expect(tipoVento(180, null)).toBeNull();
  });

  it("descreve a intensidade", () => {
    expect(intensidadeVento(8)).toBe("fraco");
    expect(intensidadeVento(18)).toBe("moderado");
    expect(intensidadeVento(30)).toBe("forte");
  });
});

describe("lotação", () => {
  it("classifica em vazia, moderada e cheia", () => {
    expect(nivelLotacao(0.1)).toBe("vazia");
    expect(nivelLotacao(0.5)).toBe("moderada");
    expect(nivelLotacao(0.9)).toBe("cheia");
  });

  it("acha a primeira hora que enche a partir de agora", () => {
    const porHora = [
      { hora: 9, valor: 0.4 },
      { hora: 10, valor: 0.75 },
      { hora: 11, valor: 0.9 },
    ];
    expect(horaQueEnche(porHora, 8)).toBe(10);
    expect(horaQueEnche(porHora, 11)).toBe(11);
    expect(horaQueEnche([{ hora: 9, valor: 0.2 }], 8)).toBeNull();
  });
});

describe("UV", () => {
  it("descreve o índice", () => {
    expect(descreverUV(9.2)).toBe("UV 9, muito alto");
    expect(descreverUV(2)).toBe("UV 2, baixo");
    expect(descreverUV(null)).toBeNull();
  });
});

describe("tendenciaOndas", () => {
  const serie = (vals: (number | null)[]) =>
    vals.map((m, i) => ({
      t: `2026-12-10T${String(9 + i).padStart(2, "0")}:00`,
      swellM: m,
      ondaM: null,
    }));
  it("subindo até a hora do pico", () => {
    expect(tendenciaOndas(serie([1, 1.1, 1.4, 1.3]), "2026-12-10T09:00")).toBe("subindo até 11h");
  });
  it("caindo até a hora mais baixa", () => {
    expect(tendenciaOndas(serie([1.5, 1.2, 1.0, 1.0]), "2026-12-10T09:00")).toBe("caindo até 11h");
  });
  it("estável com variação pequena", () => {
    expect(tendenciaOndas(serie([1, 1.05, 1.1, 1]), "2026-12-10T09:00")).toBe("estável hoje");
  });
  it("sem dados suficientes", () => {
    expect(tendenciaOndas(serie([1]), "2026-12-10T09:00")).toBeNull();
    expect(tendenciaOndas(serie([1, 2]), "2026-12-10T20:00")).toBeNull();
  });
});
