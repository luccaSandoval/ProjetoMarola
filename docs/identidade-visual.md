# Identidade visual (v4: handoff de design)

Baseada no handoff de design (telas Hoje, Detalhe da praia, Mapa e Reportar, em 390×844): fundo
de areia clara, azul-petróleo ("ink") no texto e nos destaques, verde-mar ("teal") como marca,
números grandes em Bricolage Grotesque e texto em Inter. O logo é o **mascote do sol de óculos**,
e ficam as **fotos reais** das praias (com a ilustração `Cena` por baixo, caso a foto não carregue).

## Logo: o mascote

- Sol amarelo (`#FFD23F`) de traço à mão, com óculos escuros, bochechas rosadas (`#FF8C7A`) e
  sorriso. Original em `public/icone.svg`.
- PNGs do app (`icone-192`, `icone-512`, `icone-maskable-512`, `apple-touch-icon`) gerados a partir
  dele; `<LogoSol>` e `<Logo>` (mascote + wordmark "marola" em Bricolage 800) em
  `src/components/ui/Carinha.tsx`.
- Ícone da aba: `public/icone-aba.svg` e `src/app/favicon.ico`, com fundo claro arredondado.
- No tema escuro, os raios do sol seguem a cor do texto.

## Cores (tokens em `src/app/globals.css`)

| Token       | Hex       | Uso                                               |
| ----------- | --------- | ------------------------------------------------- |
| `sand`      | `#F6F3EC` | Fundo das telas                                   |
| `surface`   | `#FFFFFF` | Cartões, tab bar                                  |
| `ink`       | `#0E2A38` | Texto, cartão de destaque, botões primários       |
| `muted`     | `#5A6B73` | Texto secundário (contraste ≥ 4,5:1 sobre `sand`) |
| `borda`     | `#E2DDD2` | Bordas de chips e botões secundários              |
| `teal`      | `#0F766E` | Marca, links, nota alta                           |
| `foam`      | `#7FD4C9` | Destaques sobre `ink` (nota, rótulos)             |
| `teal-soft` | `#CFE9E4` | Nota média, barras do gráfico                     |
| `sand-dark` | `#EDE6D8` | Nota baixa                                        |
| `sea`       | `#BFE0E4` | Mar no mapa (fundo enquanto o mapa carrega)       |

As escalas do Tailwind (`slate`, `cyan`, `emerald`, `amber`, `rose`) estão redefinidas para essa
paleta, então telas antigas e o admin herdam as cores sem reescrever classes.

Modo escuro (botão no topo; sem escolha, segue o sistema): fundo `#0B1F29`, superfície `#13303F`.

### Nota (0–10, `<Nota>`)

Número com uma casa ("9,2") num quadradinho: ≥ 8 fundo `teal` e texto branco; 6,5–8 `teal-soft`;
< 6,5 `sand-dark`. No cartão de destaque, quadradinho `foam` com o rótulo "NOTA".

### Lotação (`<SeloLotacao>`)

Sempre com o nome por escrito: Vazia (`#DDF1EC` / `#0B5A52`), Moderada (`#FBEBC8` / `#7A4D00`),
Cheia (`#F9D9D0` / `#9A2E17`).

## Tipografia

- **Bricolage Grotesque** 700/800, letter-spacing −0,02em: títulos e números (H1 32 px, título
  do cartão 28 px, seções 17–18 px).
- **Inter** 400–700: texto (corpo 14–15 px, secundário 12–13 px, rótulo 11 px em caixa alta com
  letter-spacing 0,08em).
- Via `@fontsource-variable`, servidas pelo próprio app.

## Forma e espaçamento

- Margem lateral de 20 px; gaps de 8, 10, 12, 16, 20 e 24 px.
- Raios: cartões 16 px, cartão de destaque 24 px, chips e selos em pílula, botões 14–16 px.
- Alvos de toque ≥ 44 px; tab bar de 84 px (Hoje, Mapa, Reportar, Perfil).
- Ícones de traço 24×24 com stroke 2, estilo Lucide (`src/components/ui/Tracos.tsx`).

## Telas

- **Hoje** (`/`): chips de perfil, cartão escuro "Melhor pra você agora" (foto, nota, resumo,
  onda, swell, vento, água e lotação com a hora em que enche) e a lista "Outras praias".
- **Praia** (`/praia/[slug]`): cabeçalho escuro com a nota grande, fotos, nota por perfil, grid
  "Agora no mar" (ondas, swell, vento terral/maral, água, ar e UV, maré), gráfico de lotação por
  hora, avisos da galera, motivos da nota, onde estacionar e sobre a praia. Botões fixos "Ir
  agora" e "Reportar".
- **Mapa** (`/mapa`): pino em pílula por praia (nota; o nome aparece ao aproximar ou no pino
  selecionado) e painel inferior com a praia selecionada.
- **Reportar** (`/reportar`): lotação, alertas do mar e estacionamento, com confirmação "Valeu
  pela marola!".
- **Perfil** (`/perfil`): aparência, boletim do dia, como a nota funciona e privacidade.
