import { describe, expect, it } from "vitest";
import { lerFormularioEstacionamento } from "./formulario";

const f = (o: Record<string, string> = {}) => {
  const fd = new FormData();
  const base = {
    praia_id: "8b8c5d51-9d59-46e4-b587-81dc1a9cd946",
    tipo: "particular_pago",
    lat: "-23,3885",
    lng: "-44.97",
    capacidade_aprox: "40",
    preco_medio: "25,50",
    distancia_areia_m: "",
    sombra: "sim",
    seguranca: "",
    ativo: "on",
    ...o,
  };
  Object.entries(base).forEach(([k, v]) => fd.append(k, v));
  return fd;
};

describe("formulário de estacionamento", () => {
  it("normaliza números, vazios e tri-estado", () => {
    const r = lerFormularioEstacionamento(f());
    expect(r.success).toBe(true);
    if (!r.success) return;
    expect(r.data.preco_medio).toBe(25.5);
    expect(r.data.distancia_areia_m).toBeNull();
    expect(r.data.sombra).toBe(true);
    expect(r.data.seguranca).toBeNull();
    expect(r.data.status_validacao).toBe("a_validar");
  });

  it("rejeita praia inválida, tipo inválido e preço negativo", () => {
    expect(lerFormularioEstacionamento(f({ praia_id: "x" })).success).toBe(false);
    expect(lerFormularioEstacionamento(f({ tipo: "xpto" })).success).toBe(false);
    expect(lerFormularioEstacionamento(f({ preco_medio: "-1" })).success).toBe(false);
  });
});
