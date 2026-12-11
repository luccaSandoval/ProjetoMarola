import { describe, expect, it } from "vitest";
import { credito, miniatura } from "./fotos";

const BASE = "https://upload.wikimedia.org/wikipedia/commons";

describe("fotos", () => {
  it("gera miniatura a partir de outra miniatura", () => {
    expect(miniatura(`${BASE}/thumb/a/ab/Praia_X.jpg/1280px-Praia_X.jpg`, 500)).toBe(
      `${BASE}/thumb/a/ab/Praia_X.jpg/500px-Praia_X.jpg`,
    );
  });

  it("gera miniatura a partir do arquivo original (e ignora parâmetros)", () => {
    expect(miniatura(`${BASE}/b/b1/Praia_Y.jpg?utm_source=x`, 500)).toBe(
      `${BASE}/thumb/b/b1/Praia_Y.jpg/500px-Praia_Y.jpg`,
    );
  });

  it("arredonda para larguras padrão do Commons", () => {
    expect(miniatura(`${BASE}/b/b1/Praia_Y.jpg`, 200)).toContain("/250px-Praia_Y.jpg");
    expect(miniatura(`${BASE}/b/b1/Praia_Y.jpg`, 800)).toContain("/960px-Praia_Y.jpg");
    expect(miniatura(`${BASE}/b/b1/Praia_Y.jpg`, 5000)).toContain("/1920px-Praia_Y.jpg");
  });

  it("não mexe em outras URLs", () => {
    expect(miniatura("https://exemplo.com/foto.jpg", 500)).toBe("https://exemplo.com/foto.jpg");
  });

  it("monta o crédito", () => {
    expect(credito({ autor: "Fulano", licenca: "CC BY-SA 4.0" })).toBe(
      "Foto: Fulano · CC BY-SA 4.0",
    );
    expect(credito({ autor: " ", licenca: "CC0" })).toBe("Foto: autor desconhecido · CC0");
  });
});
