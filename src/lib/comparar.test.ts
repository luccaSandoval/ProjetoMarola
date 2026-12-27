import { describe, expect, it } from "vitest";
import { lerComparacao, vencedor } from "./comparar";

describe("vencedor", () => {
  it("escolhe o maior ou o menor", () => {
    expect(vencedor(8, 6, "maior")).toBe("a");
    expect(vencedor(8, 6, "menor")).toBe("b");
  });

  it("empata dentro da margem ou sem dado", () => {
    expect(vencedor(8, 7.9, "maior", 0.2)).toBeNull();
    expect(vencedor(null, 3, "menor")).toBeNull();
  });
});

describe("lerComparacao", () => {
  const existentes = new Set(["felix", "lazaro"]);

  it("aceita só praias que existem", () => {
    expect(lerComparacao({ a: "felix", b: "nao-existe" }, existentes)).toEqual({
      a: "felix",
      b: null,
    });
  });

  it("não compara a praia com ela mesma", () => {
    expect(lerComparacao({ a: "felix", b: "felix" }, existentes)).toEqual({ a: "felix", b: null });
  });

  it("usa o primeiro valor repetido", () => {
    expect(lerComparacao({ a: ["lazaro", "felix"], b: "felix" }, existentes)).toEqual({
      a: "lazaro",
      b: "felix",
    });
  });
});
