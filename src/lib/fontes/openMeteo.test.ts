import { describe, expect, it } from "vitest";
import marine from "./__fixtures__/open-meteo-marine.json";
import { normalizarPrevisao, urlMarine, urlTempo } from "./openMeteo";

const tempoFake = [0, 1].map(() => ({
  latitude: -23.47,
  longitude: -45.06,
  hourly: {
    time: ["2026-11-27T00:00", "2026-11-27T01:00"],
    wind_speed_10m: [12, 14],
    wind_direction_10m: [45, 50],
    wind_gusts_10m: [20, 22],
    precipitation: [0, 0.4],
    precipitation_probability: [10, 40],
    temperature_2m: [24, 23.5],
    uv_index: [0, 0],
    weather_code: [1, 61],
  },
}));

describe("Open-Meteo", () => {
  it("monta URLs com vários pontos e fuso local", () => {
    const u = new URL(
      urlMarine([
        { lat: -23.4725, lng: -45.0671 },
        { lat: -23.5, lng: -45.1 },
      ]),
    );
    expect(u.host).toBe("marine-api.open-meteo.com");
    expect(u.searchParams.get("latitude")).toBe("-23.4725,-23.5000");
    expect(u.searchParams.get("timezone")).toBe("America/Sao_Paulo");
    expect(u.searchParams.get("cell_selection")).toBe("sea");
  });

  it("usa os hosts comerciais quando há API key", () => {
    expect(new URL(urlTempo([{ lat: 1, lng: 2 }], "abc")).host).toBe("customer-api.open-meteo.com");
    expect(new URL(urlMarine([{ lat: 1, lng: 2 }], "abc")).searchParams.get("apikey")).toBe("abc");
  });

  it("normaliza resposta real do Marine + tempo", () => {
    const r = normalizarPrevisao(2, marine as never, tempoFake as never);
    expect(r).toHaveLength(2);
    expect(r[0]).toHaveLength(30);
    const h0 = r[0][0];
    expect(h0.t).toBe("2026-11-27T00:00");
    expect(typeof h0.ondaM).toBe("number");
    expect(typeof h0.swellDir).toBe("number");
    expect(h0.ventoKmh).toBe(12);
    expect(r[0][1].codigoTempo).toBe(61);
    // horas sem dado de tempo ficam nulas
    expect(r[0][5].ventoKmh).toBeNull();
  });

  it("funciona sem a resposta de tempo (limite da API)", () => {
    const r = normalizarPrevisao(2, marine as never, null);
    expect(r[1][0].ventoKmh).toBeNull();
    expect(r[1][0].ondaM).not.toBeNull();
  });

  it("aceita resposta de ponto único (objeto, não lista)", () => {
    const r = normalizarPrevisao(1, (marine as unknown[])[0] as never, null);
    expect(r[0].length).toBe(30);
  });
});
