import { describe, expect, it } from "vitest";
import { filtrarPraias, normalizar } from "./busca";

const praias = [
  { nome: "Félix", regiao: "Norte", lotacao: "vazia", min: 15 },
  { nome: "Itamambuca", regiao: "Norte", lotacao: "cheia", min: 18 },
  { nome: "Lázaro", regiao: "Sul", lotacao: "vazia", min: 25 },
];
const nomes = (l: typeof praias) => l.map((p) => p.nome);

describe("busca do mapa", () => {
  it("ignora acentos e maiúsculas", () => {
    expect(normalizar("  Félix ")).toBe("felix");
    expect(nomes(filtrarPraias(praias, { busca: "LAZ", vazias: false, minutosAte: null }))).toEqual(
      ["Lázaro"],
    );
  });
  it("busca também pela região", () => {
    expect(
      nomes(filtrarPraias(praias, { busca: "norte", vazias: false, minutosAte: null })),
    ).toEqual(["Félix", "Itamambuca"]);
  });
  it("combina vazias e até 20 min", () => {
    expect(
      nomes(filtrarPraias(praias, { busca: "", vazias: true, minutosAte: (p) => p.min })),
    ).toEqual(["Félix"]);
  });
});
