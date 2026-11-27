import { describe, expect, it } from "vitest";
import {
  destinoAnuncio,
  escolherDestaque,
  lerFormularioAnunciante,
  linkWhatsapp,
  resumirMetricas,
} from "./index";

const PRAIA = "8b8c5d51-9d59-46e4-b587-81dc1a9cd946";

function form(o: Record<string, string> = {}) {
  const f = new FormData();
  const base: Record<string, string> = {
    nome: "Quiosque do Zé",
    categoria: "quiosque",
    praia_id: PRAIA,
    titulo: "Peixe frito na areia",
    whatsapp: "(12) 99999-9999",
    inicio: "2026-12-01",
    fim: "2027-02-28",
    ativo: "on",
    ...o,
  };
  Object.entries(base).forEach(([k, v]) => f.append(k, v));
  return f;
}

describe("anunciantes", () => {
  it("rotação estável pela semente", () => {
    const l = [{ id: "c" }, { id: "a" }, { id: "b" }];
    expect(escolherDestaque(l, 0)?.id).toBe("a");
    expect(escolherDestaque(l, 1)?.id).toBe("b");
    expect(escolherDestaque(l, 5)?.id).toBe("c");
    expect(escolherDestaque([], 3)).toBeNull();
  });

  it("destino prioriza site e cai para WhatsApp", () => {
    expect(destinoAnuncio({ link_url: "https://x.com", whatsapp: "5512999999999" })).toBe(
      "https://x.com",
    );
    expect(destinoAnuncio({ link_url: null, whatsapp: "5512999999999" })).toBe(
      linkWhatsapp("5512999999999"),
    );
    expect(destinoAnuncio({ link_url: null, whatsapp: null })).toBeNull();
  });

  it("resume métricas com CTR", () => {
    expect(
      resumirMetricas([
        { dia: "2026-12-01", visualizacoes: 150, cliques: 6 },
        { dia: "2026-12-02", visualizacoes: 50, cliques: 2 },
      ]),
    ).toEqual({ visualizacoes: 200, cliques: 8, ctr: 4 });
    expect(resumirMetricas([]).ctr).toBe(0);
  });

  it("valida o formulário e normaliza o WhatsApp", () => {
    const r = lerFormularioAnunciante(form({ whatsapp: "+55 (12) 99999-9999" }));
    expect(r.success).toBe(true);
    if (r.success) expect(r.data.whatsapp).toBe("5512999999999");
  });

  it("rejeita período invertido e ponto de estacionamento em categoria errada", () => {
    expect(lerFormularioAnunciante(form({ fim: "2026-11-01" })).success).toBe(false);
    expect(
      lerFormularioAnunciante(form({ estacionamento_id: PRAIA, categoria: "pousada" })).success,
    ).toBe(false);
    expect(
      lerFormularioAnunciante(form({ estacionamento_id: PRAIA, categoria: "estacionamento" }))
        .success,
    ).toBe(true);
  });

  it("rejeita link que não é http(s)", () => {
    expect(lerFormularioAnunciante(form({ link_url: "javascript:alert(1)" })).success).toBe(false);
  });
});
