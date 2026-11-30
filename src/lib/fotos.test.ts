import { describe, expect, it } from "vitest";
import { credito, miniatura } from "./fotos";

describe("fotos", () => {
  it("troca a largura das miniaturas do Commons", () => {
    const u =
      "https://upload.wikimedia.org/wikipedia/commons/thumb/a/ab/Praia_X.jpg/1200px-Praia_X.jpg";
    expect(miniatura(u, 400)).toBe(
      "https://upload.wikimedia.org/wikipedia/commons/thumb/a/ab/Praia_X.jpg/400px-Praia_X.jpg",
    );
  });

  it("não mexe em outras URLs", () => {
    expect(miniatura("https://exemplo.com/foto.jpg", 400)).toBe("https://exemplo.com/foto.jpg");
  });

  it("monta o crédito", () => {
    expect(credito({ autor: "Fulano", licenca: "CC BY-SA 4.0" })).toBe(
      "Foto: Fulano · CC BY-SA 4.0",
    );
    expect(credito({ autor: " ", licenca: "CC0" })).toBe("Foto: autor desconhecido · CC0");
  });
});
