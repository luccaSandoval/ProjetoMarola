# Identidade visual (v0, baseada no ícone)

O ícone é um rosto desenhado à mão, em traço de caneta preta, com bochechas rosadas.
A identidade inteira sai dele: **papel branco, tinta preta, bochecha rosa**, tudo com cara de
desenho feito à mão, simpático e direto.

## Mascote: a "carinha"

- Componente `src/components/ui/Carinha.tsx`.
- **O humor mostra a nota**: feliz (≥ 7,5, fundo menta), ok (≥ 5, fundo sol) e triste
  (< 5, fundo coral). É usada nas notas, no boletim, no rodapé e na página offline.
- Sem nota: rosto branco (`humor="neutro"`), igual ao ícone. É o logo, ao lado da palavra
  "marola" em letra manuscrita.

## Cores

| Nome        | Hex       | Uso                                                  |
| ----------- | --------- | ---------------------------------------------------- |
| Papel       | `#FFFFFF` | Fundo                                                |
| Tinta       | `#141414` | Texto, bordas, botão principal                       |
| Blush       | `#F6A5A0` | Destaque: perfil ativo, marca-texto, sublinhados     |
| Blush claro | `#FFF1F0` | Fundos suaves (avisos do próprio usuário)            |
| Menta       | `#9FE3C4` | Bom: nota alta, água própria, praia vazia, tem vaga  |
| Sol         | `#FFE08A` | Atenção: nota média, movimento ok, pouca vaga, dicas |
| Coral       | `#F4837C` | Ruim: nota baixa, água imprópria, lotado             |

O texto sobre menta, sol e coral é sempre tinta, para manter o contraste. No modo escuro,
o fundo é `#171514` e o texto `#F4F0EC`.

As escalas `slate`, `cyan`, `emerald`, `amber` e `rose` do Tailwind foram **redefinidas** em
`src/app/globals.css` para estas cores, então qualquer tela (inclusive o admin) segue a marca.

## Tipografia

- **Patrick Hand** (logo "marola" e números das notas): manuscrita, combina com o traço do ícone.
- **Manrope** (títulos em peso 800, texto e interface): geométrica, moderna e bem legível no celular.
- As duas vêm por `@fontsource` (hospedadas pelo próprio app, sem depender do Google Fonts).

## Formas

- **Borda "rabisco"** (`.rabisco`): 2 px de tinta, com um raio diferente em cada canto, para
  parecer desenhada à mão.
- **Cartões** (`.cartao`, `.cartao-link`): rabisco + sombra sólida deslocada (3 px), como um
  adesivo.
- **Chips** (`.chip`): botões de filtro; o ativo fica blush.
- **Marca-texto** (`.marca-texto`): faixa blush atrás de uma palavra-chave do título.
- Marcadores do mapa: círculos com borda de tinta e preenchimento menta, sol ou coral.

## A evitar

Gradientes, sombras difusas, azul/ciano "de praia genérico" e ícones desenhados em estilo
diferente do mascote.
