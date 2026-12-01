# Identidade visual (v3: "ilha tropical")

Inspirada em referências de apps tropicais: fundo creme de areia, verde-água do mar como cor de
ação, hibisco coral como detalhe, avatares redondos tipo "stories", abas em pílula e uma faixa de
onda. O mascote do ícone (rosto com bochechas rosadas) continua como o selo da nota.

## Logo e mascote: o sol

- Logo (`public/icone.svg` e PNGs; `<LogoSol>` no app): **sol sorridente** em traço preto feito à
  mão, com olhinhos fechados, sorriso e 16 raios curtos irregulares.
- Selo de nota (`<Carinha>`): só o rosto do sol (sem raios), preenchido pela cor da nota.

- `src/components/ui/Carinha.tsx`, versão chapada (contorno azul-marinho fino).
- **O humor mostra a nota**: feliz/menta (≥ 7,5), ok/sol (≥ 5), triste/coral (< 5).
- Selo de nota (`Nota.tsx`): pílula branca com a carinha + número.
- Logo: carinha branca + "marola" em letra manuscrita (Patrick Hand).

## Ilustrações de praia (`Cena.tsx`)

- Geradas em SVG a partir do slug da praia: cada praia tem sempre a mesma cena (montanhas,
  coqueiro, barco, ilha, posição do sol).
- O mar reage ao dia: mais ondas e espuma quando a onda estimada é maior. Água imprópria
  coloca uma bandeira vermelha na areia.
- Sem fotos: sem direitos de imagem e tudo leve.

## Ícones (`Icone.tsx`)

Conjunto próprio, chapado, desenhado em 48×48: guarda-sol, prancha, coqueiro, onda, vento, gota,
sol com carinha, maré, pessoas, carro, chuva, bandeira, termômetro e os ícones de navegação.
`<Bloco>` coloca o ícone num quadradinho pastel arredondado (azul, sol, coral, menta, areia).

## Cores

| Nome                | Hex       | Uso                                           |
| ------------------- | --------- | --------------------------------------------- |
| Fundo (areia)       | `#FAF3E8` | Fundo das telas                               |
| Superfície          | `#FFFDF9` | Cartões                                       |
| Tinta               | `#12343B` | Texto e contornos (verde-petróleo escuro)     |
| Oceano (verde-água) | `#1D8A8A` | Ação: botões, abas e perfil ativos, links     |
| Hibisco             | `#F07F5F` | Detalhe decorativo (flor, destaques)          |
| Areia               | `#F2E3CC` | Fundos de etiquetas                           |
| Blush               | `#F6A5A0` | Bochechas do mascote                          |
| Menta               | `#8FD3B6` | Bom: nota alta, água própria, vazia, tem vaga |
| Sol                 | `#F6C453` | Atenção: nota média, movimento ok, pouca vaga |
| Coral               | `#F4917A` | Ruim: nota baixa, água imprópria, lotado      |

Modo escuro: verde-petróleo noturno (`#0E1F22` / `#15292C`). As escalas do Tailwind (`slate`,
`cyan`, `emerald`, `amber`, `rose`) estão redefinidas em `src/app/globals.css`.

## Tipografia

- **Manrope** (títulos em peso 800, texto e interface).
- **Patrick Hand** só no logo "marola".
- Ambas via `@fontsource`, servidas pelo próprio app.

## Formas e layout

- Cartões `rounded-3xl` (24 px) com sombra suave e difusa; destaques do carrossel com 32 px.
- Pílulas para botões, etiquetas e notas.
- Barra de navegação inferior flutuante (Praias, Mapa, Boletim) e botão fixo "Como chegar" na
  página da praia.
- Home: saudação ("Bom dia! 🌺 O mar está chamando"), praias em círculos tipo stories (anel na
  cor da nota), perfil em controle segmentado, carrossel de destaques, mapa, lista com fotos e a
  faixa de onda "Siga a maré" levando ao boletim.
- Página da praia: fotos no topo com setas ‹ › e bolinhas, cartão sobreposto com nome e nota e
  conteúdo em **abas** (Resumo, Mar e tempo, Água, Lotação, Estacionar, Sobre), que se trocam
  tocando no nome ou deslizando para o lado (`Abas.tsx`).
- Barra inferior com ícone + rótulo (Praias, Mapa, Boletim).
