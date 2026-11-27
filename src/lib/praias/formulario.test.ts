import { describe, expect, it } from "vitest";
import { lerFormularioPraia } from "./formulario";

function formBase(extra: Record<string, string | string[]> = {}) {
  const f = new FormData();
  const base: Record<string, string | string[]> = {
    nome: "Félix",
    slug: "felix",
    regiao: "norte",
    lat: "-23,3880",
    lng: "-44.9690",
    orientacao_graus: "160",
    abrigo: "semi",
    perfis: ["familia", "sossego"],
    popularidade: "3",
    estrutura_quiosques: "on",
    campos_a_validar: ["coordenadas"],
    direcao_S: "bloqueia",
    direcao_L: "",
    ativo: "on",
    ...extra,
  };
  for (const [k, v] of Object.entries(base)) {
    for (const item of Array.isArray(v) ? v : [v]) f.append(k, item);
  }
  return f;
}

describe("lerFormularioPraia", () => {
  it("aceita um formulário válido e normaliza os campos", () => {
    const r = lerFormularioPraia(formBase());
    expect(r.success).toBe(true);
    if (!r.success) return;
    expect(r.data.lat).toBeCloseTo(-23.388);
    expect(r.data.estrutura).toEqual({ quiosques: true, estacionamento: false, banheiro: false });
    expect(r.data.abrigo_por_direcao).toEqual({ S: "bloqueia" });
    expect(r.data.status_validacao).toBe("a_validar");
    expect(r.data.foto_url).toBeNull();
  });

  it("marca como validado quando não há campos pendentes", () => {
    const f = formBase();
    f.delete("campos_a_validar");
    const r = lerFormularioPraia(f);
    expect(r.success && r.data.status_validacao).toBe("validado");
  });

  it("rejeita coordenadas fora de Ubatuba e slug inválido", () => {
    expect(lerFormularioPraia(formBase({ lat: "10" })).success).toBe(false);
    expect(lerFormularioPraia(formBase({ slug: "Félix Praia" })).success).toBe(false);
    expect(lerFormularioPraia(formBase({ orientacao_graus: "400" })).success).toBe(false);
  });
});
