import { describe, expect, it } from "vitest";
import { textoWhatsapp, type DadosBoletim } from "./boletim";

const base: DadosBoletim = {
  dataExtenso: "sábado, 20 de dezembro",
  mar: "swell de SE de 1,2 m, período 9 s",
  tempo: "sol, 28 °C, vento fraco",
  melhores: {
    familia: [{ nome: "Lázaro", nota: 9.5 }],
    snorkel: [],
    surf: [{ nome: "Itamambuca", nota: 8 }],
    sossego: [{ nome: "Almada", nota: 8.2 }],
  },
  improprias: ["Itaguá"],
  monitoradas: 14,
  maisCheias: ["Praia Grande"],
  periodos: ["Temporada de verão"],
  url: "https://marola.app/boletim",
};

describe("textoWhatsapp", () => {
  it("monta o texto com destaques e alerta de água", () => {
    const t = textoWhatsapp(base);
    expect(t).toContain("*Boletim das praias de Ubatuba*");
    expect(t).toContain("👨‍👩‍👧 Família: Lázaro (9,5)");
    expect(t).toContain("⚠️ Água imprópria (CETESB): Itaguá");
    expect(t).toContain("📅 Temporada de verão");
    expect(t.endsWith("https://marola.app/boletim")).toBe(true);
  });

  it("sem praias impróprias mostra mensagem positiva", () => {
    expect(textoWhatsapp({ ...base, improprias: [] })).toContain(
      "Todas as 14 praias monitoradas próprias",
    );
  });
});
