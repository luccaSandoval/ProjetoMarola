import { describe, expect, it } from "vitest";
import { proximoTema, SCRIPT_TEMA } from "./tema";

describe("tema", () => {
  it("alterna entre claro e escuro", () => {
    expect(proximoTema("claro")).toBe("escuro");
    expect(proximoTema("escuro")).toBe("claro");
  });

  it("o script inline usa a mesma chave e cai no tema do sistema", () => {
    expect(SCRIPT_TEMA).toContain('"marola-tema"');
    expect(SCRIPT_TEMA).toContain("prefers-color-scheme: dark");
  });
});
