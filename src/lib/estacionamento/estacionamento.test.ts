import { describe, expect, it } from "vitest";
import { linksComoChegar, minutosCaminhando, situacaoPonto } from "./index";

const agora = new Date("2026-12-31T10:00:00-03:00");
const ha = (min: number) => new Date(agora.getTime() - min * 60_000).toISOString();
const rep = (o: Partial<Parameters<typeof situacaoPonto>[2][number]>) => ({
  tipo: "vaga_estacionamento",
  valor: "lotado",
  peso: 1,
  criado_em: ha(5),
  estacionamento_id: null,
  preco: null,
  ...o,
});

describe("estacionamento", () => {
  it("links de navegação", () => {
    const l = linksComoChegar(-23.38916, -44.97173);
    expect(l.googleMaps).toBe(
      "https://www.google.com/maps/dir/?api=1&destination=-23.389160,-44.971730&travelmode=driving",
    );
    expect(l.waze).toBe("https://waze.com/ul?ll=-23.389160,-44.971730&navigate=yes");
  });

  it("minutos caminhando", () => {
    expect(minutosCaminhando(400)).toBe(5);
    expect(minutosCaminhando(10)).toBe(1);
    expect(minutosCaminhando(null)).toBeNull();
  });

  it("sem reportes usa a estimativa", () => {
    expect(situacaoPonto(0.3, "a", [], agora).nivel).toBe("tem_vaga");
    expect(situacaoPonto(0.9, "a", [], agora).nivel).toBe("lotado");
  });

  it("reporte do ponto prevalece sobre a estimativa", () => {
    const s = situacaoPonto(0.2, "a", [rep({ estacionamento_id: "a" })], agora);
    expect(s.nivel).toBe("lotado");
    expect(s.porReportes).toBe(true);
  });

  it("reporte de outro ponto não afeta", () => {
    const s = situacaoPonto(0.2, "a", [rep({ estacionamento_id: "b" })], agora);
    expect(s.nivel).toBe("tem_vaga");
  });

  it("mediana dos preços reportados", () => {
    const s = situacaoPonto(
      0.2,
      "a",
      [
        rep({
          tipo: "preco_estacionamento",
          valor: "flanelinha",
          preco: 20,
          estacionamento_id: "a",
        }),
        rep({
          tipo: "preco_estacionamento",
          valor: "flanelinha",
          preco: 30,
          estacionamento_id: "a",
        }),
        rep({
          tipo: "preco_estacionamento",
          valor: "flanelinha",
          preco: 100,
          estacionamento_id: "a",
        }),
      ],
      agora,
    );
    expect(s.precoReportado).toBe(30);
  });
});
