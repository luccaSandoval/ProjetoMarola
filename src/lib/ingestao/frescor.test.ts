import { describe, expect, it } from "vitest";
import { decidirAtualizacao, INTERVALO_TENTATIVAS_MS, PREVISAO_VELHA_MS } from "./frescor";

const agora = Date.parse("2026-12-10T15:00:00Z");
const iso = (ms: number) => new Date(ms).toISOString();

describe("decidirAtualizacao", () => {
  it("busca já quando não há previsão para agora", () => {
    expect(
      decidirAtualizacao({ buscadoEm: null, cobreAgora: false, agora, ultimaTentativa: null }),
    ).toBe("agora");
    expect(
      decidirAtualizacao({
        buscadoEm: iso(agora - 5 * 86_400_000),
        cobreAgora: false,
        agora,
        ultimaTentativa: null,
      }),
    ).toBe("agora");
  });
  it("atualiza em segundo plano quando está velha", () => {
    expect(
      decidirAtualizacao({
        buscadoEm: iso(agora - PREVISAO_VELHA_MS - 1),
        cobreAgora: true,
        agora,
        ultimaTentativa: null,
      }),
    ).toBe("fundo");
  });
  it("não faz nada se está em dia ou se tentou há pouco", () => {
    expect(
      decidirAtualizacao({
        buscadoEm: iso(agora - 60_000),
        cobreAgora: true,
        agora,
        ultimaTentativa: null,
      }),
    ).toBe("nada");
    expect(
      decidirAtualizacao({
        buscadoEm: null,
        cobreAgora: false,
        agora,
        ultimaTentativa: agora - INTERVALO_TENTATIVAS_MS + 1000,
      }),
    ).toBe("nada");
  });
});
