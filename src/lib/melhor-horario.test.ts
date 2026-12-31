import { describe, expect, it } from "vitest";
import type { HoraPrevisao } from "@/lib/fontes/openMeteo";
import type { PraiaMotor } from "@/lib/motor";
import { fmtJanela, melhorHorario } from "./melhor-horario";

const DATA = "2026-12-20";

function horas(porHora: (h: number) => Partial<HoraPrevisao> = () => ({})): HoraPrevisao[] {
  return Array.from({ length: 24 }, (_, h) => ({
    t: `${DATA}T${String(h).padStart(2, "0")}:00`,
    ondaM: 0.4,
    ondaDir: 170,
    ondaPeriodoS: 9,
    swellM: 0.4,
    swellDir: 170,
    swellPeriodoS: 9,
    nivelMarM: 0,
    tempAguaC: 25,
    ventoKmh: 8,
    ventoDir: 90,
    rajadaKmh: 12,
    chuvaMm: 0,
    chuvaProb: 10,
    tempC: 28,
    uv: 5,
    codigoTempo: 1,
    ...porHora(h),
  }));
}

const praia: PraiaMotor = {
  nome: "Praia Teste",
  orientacao_graus: 170,
  abrigo: "exposta",
  abrigo_por_direcao: {},
  perfis: ["familia", "sossego"],
  estrutura: { quiosques: true, estacionamento: true, banheiro: true },
};

/** Lotação que sobe até 13h e cai depois. */
const lotacao = Array.from({ length: 12 }, (_, i) => {
  const hora = 7 + i;
  return { hora, valor: Math.max(0.05, 0.9 - Math.abs(hora - 13) * 0.15) };
});

describe("melhorHorario", () => {
  it("prefere o começo da manhã quando o resto é igual e a praia enche ao meio-dia", () => {
    const j = melhorHorario({
      praia,
      perfil: "sossego",
      horas: horas(),
      data: DATA,
      lotacaoPorHora: lotacao,
    });
    expect(j).toMatchObject({ inicio: 7, fim: 9 });
    expect(j?.motivos).toContain("menos gente");
  });

  it("foge da chuva da manhã", () => {
    const j = melhorHorario({
      praia,
      perfil: "familia",
      horas: horas((h) => ({ chuvaProb: h < 12 ? 90 : 5 })),
      data: DATA,
      lotacaoPorHora: lotacao.map((l) => ({ ...l, valor: 0.3 })),
    });
    expect(j!.inicio).toBeGreaterThanOrEqual(12);
    expect(j!.motivos.join(" ")).toMatch(/chuva/);
  });

  it("para surf, busca a hora das ondas e do terral", () => {
    const j = melhorHorario({
      praia,
      perfil: "surf",
      horas: horas((h) =>
        h >= 14 && h < 16
          ? { swellM: 1.2, ondaM: 1.2, ventoKmh: 12, ventoDir: 350 }
          : { swellM: 0.2, ondaM: 0.2, ventoKmh: 12, ventoDir: 170 },
      ),
      data: DATA,
      lotacaoPorHora: lotacao.map((l) => ({ ...l, valor: 0.3 })),
    });
    expect(j).toMatchObject({ inicio: 14, fim: 16 });
    expect(j!.motivos).toEqual(expect.arrayContaining(["vento terral", "ondas maiores"]));
  });

  it("começa na hora pedida e some quando o dia acabou ou não há previsão", () => {
    const base = { praia, perfil: "sossego" as const, data: DATA, lotacaoPorHora: lotacao };
    expect(melhorHorario({ ...base, horas: horas(), desde: 15 })!.inicio).toBeGreaterThanOrEqual(
      15,
    );
    expect(melhorHorario({ ...base, horas: horas(), desde: 17 })).toBeNull();
    expect(melhorHorario({ ...base, horas: [] })).toBeNull();
  });

  it("formata a janela", () => {
    expect(fmtJanela({ inicio: 8, fim: 10 })).toBe("entre 8h e 10h");
  });
});
