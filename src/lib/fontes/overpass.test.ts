import { describe, expect, it } from "vitest";
import fixture from "./__fixtures__/overpass.json";
import { consultaOverpass, inferirTipo, interpretarOverpass } from "./overpass";

const praias = [
  { id: "grande", lat: -23.4725, lng: -45.0671 },
  { id: "tenorio", lat: -23.4647, lng: -45.0554 },
];

describe("Overpass", () => {
  it("monta uma consulta única com todas as praias", () => {
    const q = consultaOverpass(praias, 500);
    expect(q).toContain('nwr["amenity"="parking"](around:500,-23.4725,-45.0671);');
    expect(q).toContain("out center tags;");
  });

  it("interpreta, deduplica, ignora privados e distantes", () => {
    const r = interpretarOverpass(fixture as never, praias);
    const refs = r.map((e) => e.osm_ref).sort();
    expect(refs).toEqual(["node/1001", "way/2002", "way/2003", "way/2006"]);
  });

  it("atribui à praia mais próxima e calcula distância", () => {
    const r = interpretarOverpass(fixture as never, praias);
    const tenorio = r.find((e) => e.osm_ref === "way/2006")!;
    expect(tenorio.praia_id).toBe("tenorio");
    expect(tenorio.distancia_areia_m).toBeLessThan(100);
    expect(tenorio.capacidade_aprox).toBeNull();
    const ze = r.find((e) => e.osm_ref === "way/2002")!;
    expect(ze.capacidade_aprox).toBe(60);
    expect(ze.tipo).toBe("particular_pago");
  });

  it("infere tipos", () => {
    expect(inferirTipo({ parking: "street_side" })).toBe("rua_gratuito");
    expect(inferirTipo({ fee: "yes" })).toBe("particular_pago");
    expect(inferirTipo({ fee: "no" })).toBe("rua_gratuito");
    expect(inferirTipo({ name: "Quiosque do Mar" })).toBe("pousada_quiosque");
    expect(inferirTipo({ access: "customers" })).toBe("pousada_quiosque");
  });
});
