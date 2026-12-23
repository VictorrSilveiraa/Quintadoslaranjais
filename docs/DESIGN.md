---
name: "Quinta dos Laranjais"
description: "Refúgio editorial da serra, com luxo silencioso, calor natural e fotografia como protagonista."
colors:
  primary-brown: "#4D3528"
  primary-deep: "#2E160F"
  terracotta: "#A64C30"
  text-muted: "#6C6260"
  paper: "#F9F8F6"
  white: "#FFFFFF"
  line: "#E5E2DC"
  review-card: "#FFFFFF"
  disabled: "#D8D4CF"
  image-ivory: "#FFFAF1"
typography:
  display:
    fontFamily: "Cormorant, Georgia, serif"
    fontSize: "clamp(3.75rem, 5.2vw, 5.5rem)"
    fontWeight: 300
    lineHeight: 1.05
    letterSpacing: ".005em"
  section:
    fontFamily: "Cormorant, Georgia, serif"
    fontSize: "clamp(2.75rem, 4.1vw, 3.625rem)"
    fontWeight: 200
    lineHeight: 1.05
    letterSpacing: ".005em"
  card-title:
    fontFamily: "Cormorant, Georgia, serif"
    fontSize: "clamp(1.875rem, 2.3vw, 2.375rem)"
    fontWeight: 200
    lineHeight: 1.2
    letterSpacing: "-.02em"
  body:
    fontFamily: "Montserrat, Arial, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.7
    letterSpacing: "normal"
  label:
    fontFamily: "Montserrat, Arial, sans-serif"
    fontSize: ".75rem"
    fontWeight: 500
    lineHeight: 1.2
    letterSpacing: ".16em"
rounded:
  square: "0"
  focus: "2px"
  compact: "8px"
  panel: "18px"
spacing:
  micro: "5px"
  xs: "8px"
  sm: "12px"
  md: "16px"
  lg: "24px"
  xl: "32px"
  page: "clamp(24px, 5.6vw, 104px)"
components:
  button-primary:
    backgroundColor: "{colors.primary-brown}"
    textColor: "{colors.white}"
    typography: "{typography.label}"
    rounded: "{rounded.square}"
    padding: "0 28px"
    height: "52px"
  button-outline:
    backgroundColor: "transparent"
    textColor: "{colors.primary-brown}"
    typography: "{typography.label}"
    rounded: "{rounded.square}"
    padding: "0 28px"
    height: "48px"
  card-review:
    backgroundColor: "{colors.review-card}"
    textColor: "{colors.text-muted}"
    rounded: "{rounded.square}"
    padding: "22px"
  modal-default:
    backgroundColor: "{colors.white}"
    textColor: "{colors.primary-brown}"
    rounded: "{rounded.square}"
    padding: "clamp(24px, 3vw, 40px)"
---

# Design System: Quinta dos Laranjais

## Overview

**Creative North Star: "O Refúgio Editorial da Serra"**

A identidade combina o ritmo calmo de uma publicação de hotelaria com a materialidade de uma pousada rural boutique. A referência do Carmel aparece na leveza tipográfica, nos tons quentes, no espaço generoso e nos controles de cantos retos; a Quinta preserva voz própria por meio das fotografias naturais, da atmosfera da serra, das aquarelas e dos detalhes terracota.

O resultado deve transmitir luxo silencioso: hierarquia clara, poucos gestos decorativos, sombras ambientais e textos sem peso excessivo. A interface orienta a reserva com serenidade e deixa as imagens conduzirem a experiência.

**Características principais:**

- títulos serifados leves e regulares;
- corpo limpo em Montserrat, com leitura confortável;
- marrom profundo, terracota e neutros quentes;
- botões retos, compactos e tipograficamente precisos;
- fotografia ampla com degradês escuros originais apenas sobre as imagens;
- muito respiro, linhas finas e sombras suaves;
- movimento discreto, recorrente quando previsto e sempre compatível com movimento reduzido.

## Colors

A paleta é quente, terrosa e pouco saturada. O marrom substitui o antigo verde como voz principal; o terracota sinaliza rótulos e detalhes sem competir com a fotografia.

### Primary

- **Marrom Café:** voz de títulos, textos principais, ícones e CTAs preenchidos.
- **Marrom Profundo:** hover de ações primárias, fundos editoriais escuros e contraste sobre fotografia.

### Secondary

- **Terracota Queimada:** eyebrows, foco, pequenos destaques, estrelas e informações de apoio que precisam de caráter.

### Neutral

- **Cinza Quente:** parágrafos, descrições, metadados e comodidades.
- **Papel Creme:** fundo padrão de páginas e seções, barras de reserva e painéis.
- **Branco:** cards, campos, modais e contraste de texto sobre fundos escuros.
- **Linha de Linho:** divisórias e bordas discretas.
- **Névoa de Avaliação:** fundo dos cards de depoimentos.
- **Cinza Inativo:** estado incompleto ou desabilitado de ações.
- **Marfim de Imagem:** texto e contornos sobre fotografias escuras.

**A Regra do Acento Raro.** Terracota serve para orientar e pontuar. Não deve colorir blocos inteiros nem disputar atenção com o marrom principal.

**A Regra da Fotografia Preservada.** Degradês verdes ou escuros que já protegem a leitura sobre imagens permanecem vinculados à fotografia e não cobrem os textos como uma camada global.

## Typography

**Display Font:** Cormorant, com Georgia como fallback.

**Body Font:** Montserrat, com Arial como fallback.

**Character:** Cormorant traz elegância editorial e Montserrat mantém controles e leitura objetivos. A sofisticação vem de peso leve, entrelinha e espaçamento; não de negrito constante.

### Hierarchy

- **Display** (300, `clamp(3.75rem, 5.2vw, 5.5rem)`, 1.05): hero e momentos editoriais de maior impacto.
- **Section** (200, `clamp(2.75rem, 4.1vw, 3.625rem)`, 1.05): títulos de seção, preferencialmente em uma linha quando houver espaço.
- **Card Title** (200, `clamp(1.875rem, 2.3vw, 2.375rem)`, 1.2): nomes de chalés e títulos internos.
- **Body** (400, 16px, 1.6–1.75): parágrafos em cinza quente, com largura controlada entre aproximadamente 42 e 65 caracteres.
- **Supporting Body** (400, 13–14px, 1.45–1.6): metadados, comodidades e explicações curtas.
- **Eyebrow** (500, 11–12px, `.30em`–`.32em`, caixa alta): introduz seções com terracota e espaço amplo entre letras.
- **Action Label** (500, 12px, `.16em`, caixa alta): padrão para CTAs, especialmente os contornados em marrom e ações de reserva.
- **Navigation** (500, 12–13px, `.10em`–`.12em`, caixa alta): navegação e header.

**A Regra do Peso Editorial.** Títulos de seção, títulos de avaliações, nomes dos chalés, títulos de busca e títulos de diálogos sobre superfícies claras usam Cormorant 200, sem negrito e sem itálico. Títulos do header e títulos sobre fotografia preservam o peso já aprovado para a leitura naquele fundo. Peso 500 pertence a rótulos, navegação, ações e estados; 600–700 fica reservado a números, notas ou seleção que realmente exija ênfase. O catálogo web de Cormorant começa em 300; o navegador usa essa face mais leve disponível quando recebe a regra 200.

**A Regra do Itálico Intencional.** Itálico não é um padrão de título. Use apenas em uma frase editorial ou citação deliberada, nunca para dividir visualmente um nome ou título comum.

**A Regra da Linha Inteira.** Títulos, CTAs e informações curtas permanecem em uma linha quando houver espaço suficiente. Use `white-space: nowrap` apenas em conteúdo curto e amplie a coluna antes de forçar quebra inadequada.

## Layout

O layout usa containers amplos, fotografia generosa e respiro vertical. A margem lateral global é fluida (`clamp(24px, 5.6vw, 104px)`), enquanto superfícies editoriais trabalham normalmente entre 1150px e 1440px. Seções usam de 72px a 160px de espaço vertical, conforme sua importância e densidade.

No desktop, composições alternam grids de duas colunas, imagens assimétricas e cards em três colunas. O ritmo interno típico é: eyebrow, pequeno intervalo, título, 18–26px até o parágrafo, 24–32px até fatos ou ações. Divisores são finos e nunca substituem espaço em branco.

No mobile, a composição muda de verdade: conteúdo empilha, calendários e seletores viram gavetas, a barra de reserva recebe organização própria e alvos de toque mantêm no mínimo 48px. As quebras recorrentes ficam próximas de 900–960px para estrutura e 600px para ajustes compactos; cada componente conserva seus breakpoints funcionais.

## Elevation & Depth

A profundidade é ambiental. Superfícies principais são claras e quase planas; sombras aparecem para separar barras flutuantes, cards, modais e elementos sobre fotografia. Não há brilho, neon nem sombras duras.

### Shadow Vocabulary

- **Header suave** (`0 8px 24px rgba(77,53,40,.08)`): header claro após a rolagem.
- **Barra flutuante** (`0 18px 42px rgba(46,22,15,.22)`): barra de reserva sobre a hero.
- **Card editorial** (`0 1px 2px rgba(77,53,40,.05), 0 10px 24px -12px rgba(77,53,40,.16)`): avaliações e superfícies discretas.
- **Modal** (`0 24px 70px rgba(46,22,15,.26)`): diálogos sobre backdrop neutro.

O backdrop padrão dos modais é branco ou neutro quente, com escurecimento marrom acinzentado e blur de 8px. O modal deve se destacar sem tingir a tela de verde ou preto pesado.

**A Regra da Sombra Silenciosa.** A sombra deve ser percebida como separação espacial, não como decoração.

## Shapes

Botões e CTAs são retos (`border-radius: 0`). Painéis editoriais, opções de modal, cards de avaliação e barras de reserva também tendem ao formato quadrado, com bordas finas quando necessárias. Raios maiores ficam restritos a componentes imersivos já existentes, como o modal amplo do chalé, ou a controles circulares cujo formato comunica função.

Ícones usam traço fino e monocromático. Na localização, os ícones informativos são 30×30px; ícones menores de campos ficam entre 16 e 20px. Não misturar estilos preenchidos pesados com o conjunto linear sem uma razão funcional.

## Components

### Buttons

- **Shape:** cantos retos e altura mínima de 48px.
- **Primary:** fundo marrom, texto branco, Montserrat 12px/500, caixa alta e tracking `.16em`.
- **Outline brown:** fundo transparente, borda marrom fina, texto marrom, Montserrat 12px/500, caixa alta e tracking `.16em`; hover preenche o fundo de marrom e troca o texto para branco.
- **Over imagery:** mantém borda e texto claros e o tratamento aprovado para a fotografia; não recebe automaticamente o padrão marrom dos botões sobre papel.
- **Hover / Focus:** deslocamento vertical de 1–2px quando apropriado; foco visível em terracota, nunca dependente apenas de cor.
- **Copy:** rótulos curtos, sem setas decorativas quando a seta não comunica navegação necessária.

### Cards / Containers

- **Chalés:** fotografia protagonista, corpo branco, sombra suave e nome em Cormorant 200.
- **Avaliações:** fundo cinza muito claro, sem borda visível, sombra baixa e texto em cinza quente.
- **Informação editorial:** papel ou branco, linhas finas e espaço generoso; evitar pílulas e tags excessivas.

### Inputs / Fields

- **Style:** fundo claro, borda fina neutra, texto marrom e cantos retos nos fluxos principais.
- **Labels:** terracota, 11–12px, peso 500 e caixa alta.
- **Values:** marrom, peso 400; placeholder não deve parecer desabilitado demais.
- **Focus:** contorno terracota visível com offset.
- **Disabled / incomplete:** cinza neutro; a ação primária só assume marrom quando o estado estiver pronto.

### Navigation

Montserrat em caixa alta, 12–13px, peso 500 e tracking amplo. Sobre fotografia, logo, texto e contornos ficam claros; após a rolagem, mudam para marrom sobre papel. O sublinhado ativo é fino e discreto.

### Modals

Superfície branca, texto marrom e backdrop neutro com blur. Títulos usam Cormorant 200; nomes de opções usam Montserrat regular, sem negrito. Opções internas usam cinza claro e borda neutra mínima. Fechamento, foco preso, Escape e devolução de foco são obrigatórios.

### Booking Bar and Calendars

A barra usa papel creme, cantos retos, sombra ambiental, labels terracota e valores marrons. O botão começa em cinza neutro e torna-se marrom quando datas e hóspedes estão válidos. Calendários usam intervalo marrom translúcido e dias selecionados em marrom principal com texto branco.

### Motion

Em todas as páginas (home, Experiências, Gastronomia e Contato), o movimento segue a lógica da Casa PraiaMar (`home-motion.js` + `home-motion.css`, D032 e D033). Curvas: `cubic-bezier(.23, 1, .32, 1)` para entradas e `cubic-bezier(.77, 0, .175, 1)` para cortinas de foto; 900 ms para texto e cortinas, 1,4 s para a foto assentar.

- **Uma vez só.** Cada elemento entra na primeira vez que aparece na tela e nunca mais: não some ao sair, não reanima ao voltar o scroll. O que ficou para trás sem ser visto (salto para âncora, página recarregada no meio) aparece pronto.
- **Junto com a cortina.** A entrada da hero e do que estiver na tela acontece enquanto a cortina da abertura sobe.
- **Banner em folhas (páginas internas, D041).** Duas folhas marrons cobrem a foto parada; a esquerda sai por cima e a direita por baixo (1,4 s) e só então o título nasce, palavra por palavra. A abertura se dissolve no mesmo marrom, sem pausa. A home não usa: lá a foto assenta e clareia.
- **Um protagonista por seção.** Títulos sobem linha a linha de dentro de máscaras; textos de apoio e ações esmaecem subindo 14px (10px no celular); cards e painéis sobem 28px (20px) e a foto do card assenta junto; fotos em moldura abrem como cortina ou janela; sobrelinhas se escrevem da esquerda para a direita; selos e logos só esmaecem.
- **Uma entrada por contêiner.** Se o painel ou o card entra, o conteúdo dele vem junto, sem animação própria.
- **Atrasos curtos e decrescentes**, nunca iguais, e só para o que entra junto: o que chega depois, sozinho, entra na hora. No trilho dos chalés do computador os cinco cards entram como grupo; em grade ou coluna, cada card entra ao aparecer.
- **Leve.** Só `transform`, `opacity` e `clip-path` animam; um único observador para a página, sem ouvir a rolagem; ao terminar, o elemento perde as transições. A barra de reserva mantém o próprio movimento (encolher e encaixar) e não ganha entrada.
- **Movimento reduzido** vira só esmaecimento de 300 ms; sem JavaScript, tudo aparece pronto.

**Modal do chalé, tour e lightbox** (`chalet-details.js`, `chalet-gallery.js`, D034): o fundo escurece enquanto a foto principal decodifica (no máximo 140 ms); então o painel sobe 28px trazendo todo o conteúdo junto (no celular, entra como folha de baixo para cima) e a foto assenta de 1,05 para 1. A saída é mais curta (220 ms; 260 ms no celular) e tudo sai junto. O tour sobe 18px no computador e entra pela direita no celular; a foto ampliada cresce da miniatura clicada e, ao fechar, volta para a miniatura da última foto vista. Trocas de foto deslizam a atual para um lado enquanto a nova chega do outro; no celular a foto segue o dedo e arrastar para baixo fecha. Fotos só aparecem decodificadas, com fade curto, nunca "pipocando"; capas usam a versão de 480px e o mosaico escolhe 480/960/original pela largura do bloco.

Cada página só marca as próprias seções com `data-motion`; não existe mais sistema de entrada por página (`[data-reveal]`, keyframes de chegada). A busca não tem entradas: o carregamento e os resultados têm a própria transição.

## Do's and Don'ts

### Do:

- **Do** usar Cormorant 200 para títulos em superfícies do site e Montserrat regular para leitura; preservar o peso aprovado nos títulos sobre fotografia e no header.
- **Do** distinguir hierarquia com tamanho, espaço, cor e tracking antes de aumentar o peso.
- **Do** manter parágrafos em 16px com entrelinha confortável e largura controlada.
- **Do** usar eyebrows terracota pequenos, em caixa alta e com tracking amplo.
- **Do** aplicar o padrão de 12px em caixa alta aos CTAs marrons, preenchidos ou contornados.
- **Do** preservar degradês e botões claros aprovados quando estiverem sobre fotografias.
- **Do** conferir desktop, tablet e mobile; empilhamento é uma composição própria.
- **Do** preservar foco, teclado, Escape, retorno de foco e movimento reduzido.

### Don't:

- **Don't** reintroduzir verde como cor estrutural de títulos, botões ou componentes.
- **Don't** usar negrito ou itálico em títulos e nomes por hábito.
- **Don't** usar peso 600–700 em pequenos textos comuns.
- **Don't** aplicar cantos arredondados a novos CTAs ou painéis sem uma justificativa funcional.
- **Don't** transformar botões claros sobre imagem em botões marrons por padronização automática.
- **Don't** criar gradientes coloridos fora das camadas fotográficas aprovadas.
- **Don't** usar cores saturadas, sombras duras, ícones pesados ou aparência de dashboard/marketplace.
- **Don't** reduzir o mobile a uma versão encolhida do desktop.
