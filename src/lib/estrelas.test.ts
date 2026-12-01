import { describe, expect, it } from "vitest";
import { fmtEstrelas, notaParaEstrelas, rotuloEstrelas, textoEstrelas } from "./estrelas";

describe("estrelas", () => {
  it("converte a nota 0–10 em 0–5 estrelas com meias", () => {
    expect(notaParaEstrelas(10)).toBe(5);
    expect(notaParaEstrelas(9.2)).toBe(4.5);
    expect(notaParaEstrelas(8.5)).toBe(4.5);
    expect(notaParaEstrelas(8.4)).toBe(4);
    expect(notaParaEstrelas(7)).toBe(3.5);
    expect(notaParaEstrelas(0.4)).toBe(0);
    expect(notaParaEstrelas(0.5)).toBe(0.5);
  });

  it("limita fora da faixa", () => {
    expect(notaParaEstrelas(12)).toBe(5);
    expect(notaParaEstrelas(-3)).toBe(0);
  });

  it("formata", () => {
    expect(fmtEstrelas(4.5)).toBe("4,5");
    expect(fmtEstrelas(4)).toBe("4");
    expect(rotuloEstrelas(3.5)).toBe("3,5 de 5 estrelas");
  });

  it("gera texto com meia estrela", () => {
    expect(textoEstrelas(4.5)).toBe("★★★★½");
    expect(textoEstrelas(3)).toBe("★★★☆☆");
    expect(textoEstrelas(0.5)).toBe("½☆☆☆☆");
    expect(textoEstrelas(5)).toBe("★★★★★");
  });
});
