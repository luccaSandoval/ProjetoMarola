import { describe, expect, it } from "vitest";
import { estimarCarro, fmtCarro } from "./geo";
import {
  alternarFavorito,
  arredondarLocal,
  lerAppNavegacao,
  lerFavoritos,
  lerLocal,
  linkNavegacao,
  VALIDADE_LOCAL_MS,
} from "./preferencias";

describe("local aproximado", () => {
  it("arredonda para ~1 km", () => {
    expect(arredondarLocal(-23.43761, -45.08349, 1)).toEqual({ lat: -23.44, lng: -45.08, em: 1 });
  });
  it("descarta valor inválido ou vencido", () => {
    const ok = JSON.stringify({ lat: -23.4, lng: -45.1, em: 1000 });
    expect(lerLocal(ok, 2000)).toEqual({ lat: -23.4, lng: -45.1, em: 1000 });
    expect(lerLocal(ok, 1000 + VALIDADE_LOCAL_MS + 1)).toBeNull();
    expect(lerLocal("{lixo", 0)).toBeNull();
    expect(lerLocal(JSON.stringify({ lat: 200, lng: 0, em: 0 }), 0)).toBeNull();
    expect(lerLocal(null, 0)).toBeNull();
  });
});

describe("favoritos", () => {
  it("lê só slugs válidos e sem repetição", () => {
    expect(lerFavoritos('["felix","felix","<x>",3]')).toEqual(["felix"]);
    expect(lerFavoritos("nada")).toEqual([]);
  });
  it("alterna", () => {
    expect(alternarFavorito(["a"], "b")).toEqual(["a", "b"]);
    expect(alternarFavorito(["a", "b"], "a")).toEqual(["b"]);
  });
});

describe("navegação", () => {
  it("usa Google Maps por padrão", () => {
    expect(lerAppNavegacao(null)).toBe("google");
    expect(lerAppNavegacao("waze")).toBe("waze");
    expect(lerAppNavegacao("outro")).toBe("google");
  });
  it("monta o link de cada app", () => {
    expect(linkNavegacao("waze", -23.5, -45.1)).toContain("waze.com/ul?ll=-23.500000,-45.100000");
    expect(linkNavegacao("apple", -23.5, -45.1)).toContain("maps.apple.com/?daddr=");
    expect(linkNavegacao("google", -23.5, -45.1)).toContain("google.com/maps/dir/");
  });
});

describe("carro", () => {
  it("estima km de estrada e minutos", () => {
    // Centro de Ubatuba → Praia Vermelha do Norte (~6 km em linha reta)
    const c = estimarCarro({ lat: -23.4335, lng: -45.0711 }, { lat: -23.4167, lng: -45.0181 });
    expect(c.km).toBeGreaterThan(7);
    expect(c.km).toBeLessThan(10);
    expect(c.minutos).toBe(Math.round((c.km / 40) * 60));
    expect(fmtCarro({ km: 14.2, minutos: 21 })).toBe("14 km · 21 min");
    expect(fmtCarro({ km: 0.4, minutos: 1 })).toBe("1 km · 1 min");
  });
});
