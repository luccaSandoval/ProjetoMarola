import { describe, expect, it } from "vitest";
import { climaDaCidade, emojiTempo } from "./clima";

const h = (t: string, tempC: number, codigoTempo: number, chuvaProb = 0, uv = 5) => ({
  t: `2026-12-10T${t}:00`,
  tempC,
  codigoTempo,
  chuvaProb,
  uv,
});

describe("climaDaCidade", () => {
  it("junta as praias na hora atual", () => {
    const c = climaDaCidade(
      [
        [h("09", 22, 1), h("10", 26, 1, 10), h("11", 28, 3, 40), h("15", 30, 3, 80)],
        [h("09", 23, 1), h("10", 28, 1, 20), h("11", 29, 1)],
      ],
      "2026-12-10T10:00",
    );
    expect(c).toMatchObject({
      tempC: 27,
      descricao: "Poucas nuvens",
      emoji: "⛅",
      maxC: 30,
      minC: 22,
      chuvaProb: 40,
      uv: 5,
    });
  });
  it("chance de chuva do dia todo", () => {
    const c = climaDaCidade(
      [[h("10", 26, 1, 10), h("13", 28, 3, 30), h("17", 27, 61, 90)]],
      "2026-12-10T13:00",
      {
        chuvaDoDia: true,
      },
    );
    expect(c?.chuvaProb).toBe(90);
  });
  it("sem dado da hora atual", () => {
    expect(climaDaCidade([[h("09", 22, 1)]], "2026-12-10T10:00")).toBeNull();
  });
  it("lua à noite", () => {
    expect(emojiTempo(0, 21)).toBe("🌙");
    expect(emojiTempo(61, 12)).toBe("🌧️");
  });
});
