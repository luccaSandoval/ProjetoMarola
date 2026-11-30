# Identidade visual (v2: "cartão-postal de praia")

Inspirada em referências de apps de viagem: telas leves em azul-céu, cartões grandes e bem
arredondados, ilustrações chapadas de praia como protagonistas e ícones "fofos" em quadradinhos
pastel. O mascote do ícone (rosto com bochechas rosadas) continua como o selo da nota.

## Mascote: a "carinha"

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

| Nome        | Hex                   | Uso                                           |
| ----------- | --------------------- | --------------------------------------------- |
| Fundo       | `#F4F9FE`             | Fundo das telas (azul-céu bem claro)          |
| Superfície  | `#FFFFFF`             | Cartões                                       |
| Tinta       | `#0F2A4A`             | Texto e contornos (azul-marinho)              |
| Oceano      | `#1673D1`             | Ação: botões, perfil ativo, links             |
| Céu / Areia | `#EEF6FD` / `#F7ECD8` | Fundos de ícones e etiquetas                  |
| Blush       | `#F6A5A0`             | Bochechas, sol das ilustrações                |
| Menta       | `#8FDCC4`             | Bom: nota alta, água própria, vazia, tem vaga |
| Sol         | `#FFD66B`             | Atenção: nota média, movimento ok, pouca vaga |
| Coral       | `#FF8F80`             | Ruim: nota baixa, água imprópria, lotado      |

O modo escuro usa azul-noite (`#0B1522` / `#13202F`). As escalas do Tailwind (`slate`, `cyan`,
`emerald`, `amber`, `rose`) estão redefinidas em `src/app/globals.css`, então o admin também segue
a paleta.

## Tipografia

- **Manrope** (títulos em peso 800, texto e interface).
- **Patrick Hand** só no logo "marola".
- Ambas via `@fontsource`, servidas pelo próprio app.

## Formas e layout

- Cartões `rounded-3xl` (24 px) com sombra suave e difusa; destaques do carrossel com 32 px.
- Pílulas para botões, etiquetas e notas.
- Barra de navegação inferior flutuante (Praias, Mapa, Boletim) e botão fixo "Como chegar" na
  página da praia.
- Home: categorias de perfil, carrossel de destaques ilustrados, mapa e lista com miniaturas.
- Página da praia: ilustração no topo, cartão sobreposto com nome e nota, blocos de
  informação com ícones (onda, vento, água, maré…).
