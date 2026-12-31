# Changelog

Formato baseado em [Keep a Changelog](https://keepachangelog.com/pt-BR/1.1.0/) e
[Versionamento Semântico](https://semver.org/lang/pt-BR/).

## [Não lançado]

### Adicionado

- Página "Créditos das fotos" (`/creditos`), com link no rodapé: autor, licença e original de cada foto. Os créditos saíram de cima das fotos (Home, página da praia e comparação).
- Melhor horário de cada praia: a janela de 2 horas com menos gente, menos chuva e vento e o mar mais adequado ao perfil, com o porquê (depois das 16h mostra a de amanhã).
- Comparar praias (`/comparar`): duas praias lado a lado, com foto, nota e o melhor de cada linha destacado. Atalhos na página da praia e em "Outras praias".
- Pôr do sol na Home: horário do pôr do sol, como deve estar o céu e as praias de onde o sol se põe no mar (pela direção de cada praia), com a hora de sair calculada no aparelho.
- Previsão de amanhã e do fim de semana na Home: escolha do dia (Hoje, Amanhã, Sáb, Dom) com o ranking, o clima previsto e a lotação estimada daquele dia. A previsão do Open-Meteo passa a cobrir 7 dias.
- Estacionamentos no mapa: pinos "P" coloridos pela situação das vagas (estimativa ou avisos recentes) e aviso de 1 toque (Tem vaga, Pouca vaga, Lotado) para quem está no local. O Codespace importa os estacionamentos do OpenStreetMap no primeiro início.
- Clima de agora em Ubatuba na Home (temperatura, tempo, máxima e mínima, chance de chuva e UV).
- Atualização automática da previsão quando ela fica velha, sem precisar deixar o agendador rodando.
- Tendência das ondas na página da praia ("subindo até 13h", "caindo até 16h" ou "estável hoje") e mapa com mar azul-claro e terra cor de areia, como no design.
- Distância e tempo de carro calculados no aparelho (a localização não sai dele), praias favoritas, busca e filtros "Vazias agora" e "Até 20 min" no mapa, e escolha do app de rota (Google Maps, Waze ou Apple Maps) no Perfil.
- Reportar com estado do mar (liso, ondas boas, mar mexido, bandeira vermelha), lotação em 4 níveis e extras (água limpa/turva, água-viva, estacionamento cheio, ambulantes, muito vento). Avisos de água entram no perfil Snorkel.
- Perfil **Snorkel**: regras próprias no motor (mar liso, chuva das últimas 24 h, vento, enseada abrigada, avisos de água limpa/turva) e marcação inicial de praias com costões (a validar). A previsão do Open-Meteo passa a incluir as 24 h anteriores.
- Estrutura inicial do projeto (Next.js, TypeScript, Tailwind, ESLint, Prettier, Vitest, CI).
- Cadastro das 15 praias iniciais (seed com dados "a validar") e painel admin para editá-las.
- Importadores de dados públicos: mar/tempo (Open-Meteo), balneabilidade (CETESB), maré estimada, nascer/pôr do sol e seed de estacionamentos (OpenStreetMap), com cache no banco e agendador local.
- Motor "Qual praia hoje?" com regras transparentes por perfil (família, surf, sossego), pesos em `src/config/motor.ts` e sobrescrita pelo banco.
- Home com seletor de perfil, ranking do dia e mapa; página da praia com nota, motivos, mar, maré, sol e água.
- Lotação estimada (dia da semana, calendário de feriados/temporada, horário, clima) e reportes colaborativos de 1 toque com expiração, anti-spam, reputação e contador de visualizações.
- Estacionamento: admin de pontos, bloco "Onde estacionar" com mapa, status por ponto (estimativa + reportes), preço reportado, dica de horário de chegada e "como chegar" via Google Maps/Waze.
- Anunciantes: cadastro pelo admin com período ativo, card "Patrocinado" na página da praia e no bloco de estacionamento, contagem de visualizações e cliques por dia.
- Boletim público do dia (cartão para print + texto para WhatsApp), PWA instalável com modo offline básico, admin de calendário, pesos do motor e correção manual de balneabilidade.

### Alterado

- Novo mascote e logo: sol amarelo de óculos escuros, também no ícone do app e da aba.
- Novo visual (v4) a partir do handoff de design: cores areia/ink/teal, Bricolage Grotesque e Inter, telas Hoje, Praia, Mapa, Reportar e Perfil, tab bar com quatro abas. O logo do sol e as fotos das praias continuam.
- A nota volta a ser exibida como número (0 a 10) num quadradinho colorido pela faixa, no lugar das estrelas.
- Lotação estimada hora a hora (gráfico na página da praia e "enche depois das Xh" no destaque); vento classificado como terral, maral ou lateral; temperatura do ar e índice UV na página da praia.

- Identidade visual baseada no ícone: mascote "carinha" cujo humor mostra a nota, paleta papel/tinta/blush, fontes Patrick Hand e Nunito e bordas desenhadas à mão (ver `docs/identidade-visual.md`).
- Novo ícone do app.

- Fonte do texto trocada de Nunito para Manrope.
- Novo layout "cartão-postal de praia": ilustrações de praia geradas por praia, ícones chapados próprios, carrossel de destaques, barra de navegação inferior, página da praia com imagem no topo e blocos de informação, botão "Como chegar".
- Marcadores do mapa em alfinete com guarda-sol (cor da nota) e "P" para estacionamentos.
- Fotos reais das praias (até 5 por praia, Wikimedia Commons com licença livre), sempre com crédito; se uma foto não carregar, a ilustração aparece no lugar.
- Visual "ilha tropical": paleta areia/verde-água/hibisco, saudação, praias em stories, perfil segmentado, faixa de onda e barra inferior com rótulos.
- Página da praia em abas deslizáveis (Resumo, Mar e tempo, Água, Lotação, Estacionar, Sobre) e galeria com setas e bolinhas.
- Nova logo: sol sorridente em traço à mão (ícone do app, favicon, topo do app); o selo de nota usa o rosto do sol.
- Botão de modo claro/escuro no topo da tela inicial e do admin; a escolha fica salva no navegador (sem escolha, segue o sistema).
- Ícone da aba do navegador com o sol sobre fundo claro (visível em abas claras e escuras).

### Corrigido

- Contador de visualizações dos avisos (as chamadas não eram enviadas).
