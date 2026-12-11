import { describe, expect, it } from "vitest";
import fixture from "./__fixtures__/cetesb-praias.json";
import { consolidarPraia, interpretarCetesb, urlCetesb } from "./cetesb";

const pontos = interpretarCetesb(fixture as never);
const dataBoletim = pontos[0].data!;
const poucoDepois = new Date(`${dataBoletim}T15:00:00-03:00`);

describe("CETESB", () => {
  it("monta a URL filtrando Ubatuba", () => {
    const u = new URL(urlCetesb());
    expect(u.host).toBe("arcgis.cetesb.sp.gov.br");
    expect(u.searchParams.get("where")).toBe("id_municipio='701'");
  });

  it("interpreta a resposta real", () => {
    expect(pontos.length).toBe(6);
    const felix = pontos.find((p) => p.id === "UBFX042")!;
    expect(felix.propria).toBe(true);
    expect(felix.data).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });

  it("praia com um ponto impróprio fica imprópria", () => {
    const r = consolidarPraia(pontos, ["UBIT062", "UBIT063"], poucoDepois);
    expect(r.status).toBe("impropria");
    expect(r.pontos).toHaveLength(2);
  });

  it("praia própria", () => {
    expect(consolidarPraia(pontos, ["UBFX042"], poucoDepois).status).toBe("propria");
  });

  it("sem ponto de monitoramento → sem_dados", () => {
    expect(consolidarPraia(pontos, [], poucoDepois).status).toBe("sem_dados");
  });

  it("boletim muito antigo → sem_dados", () => {
    const depois = new Date(poucoDepois.getTime() + 40 * 86_400_000);
    const r = consolidarPraia(pontos, ["UBFX042"], depois);
    expect(r.status).toBe("sem_dados");
    expect(r.data_amostra).toBe(dataBoletim);
  });

  it("falha claramente se o formato mudar", () => {
    expect(() => interpretarCetesb({} as never)).toThrow(/formato/);
    expect(() => interpretarCetesb({ error: { message: "x" } })).toThrow(/CETESB/);
  });
});
