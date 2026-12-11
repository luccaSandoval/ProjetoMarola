import { describe, expect, it } from "vitest";
import { lerPeriodoCalendario, validarPesos } from "./admin-validacao";

describe("validarPesos", () => {
  it("aceita sobrescrita parcial válida", () => {
    const r = validarPesos('{"familia": {"penalidadeOndaMax": 5}}');
    expect(r.ok).toBe(true);
  });
  it("vazio vira objeto vazio", () => {
    expect(validarPesos("")).toEqual({ ok: true, pesos: {} });
  });
  it("rejeita JSON inválido, array e chaves desconhecidas", () => {
    expect(validarPesos("{familia:").ok).toBe(false);
    expect(validarPesos("[1]").ok).toBe(false);
    const r = validarPesos('{"familia": {"inventado": 1}}');
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.erro).toContain("familia.inventado");
  });
  it("rejeita valores não numéricos em chaves válidas", () => {
    expect(validarPesos('{"familia": {"penalidadeOndaMax": "muito"}}').ok).toBe(false);
  });
});

describe("lerPeriodoCalendario", () => {
  const f = (o: Record<string, string>) => {
    const fd = new FormData();
    Object.entries({
      nome: "Festa",
      tipo: "evento",
      inicio: "2027-01-10",
      multiplicador: "1,4",
      ...o,
    }).forEach(([k, v]) => fd.append(k, v));
    return fd;
  };
  it("período de um dia quando fim vazio", () => {
    const r = lerPeriodoCalendario(f({}));
    expect(r.success && r.data.fim).toBe("2027-01-10");
    expect(r.success && r.data.multiplicador).toBe(1.4);
  });
  it("rejeita fim antes do início", () => {
    expect(lerPeriodoCalendario(f({ fim: "2027-01-01" })).success).toBe(false);
  });
});
