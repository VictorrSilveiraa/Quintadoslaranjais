# DECISIONS.md — Quinta dos Laranjais

Este arquivo registra decisões que não são óbvias apenas olhando um componente isolado. Foi reconstruído a partir do estado atual do repositório e do contexto de desenvolvimento disponível no handoff.

## D001 — O site permanece leve e sem framework no estado atual

**Status:** vigente.

O snapshot atual é HTML/CSS/JavaScript vanilla, multipágina e sem etapa de build. Embora existam referências históricas a React/Vite em fases de ideação, elas **não descrevem a implementação atual**.

Consequência: não migrar para React/Vite/Next apenas por organização interna. Uma migração seria um projeto separado e precisa de autorização explícita.

## D002 — Airbnb é o sistema final de reserva

**Status:** vigente.

O site serve como camada de apresentação, busca e recomendação. A reserva final, disponibilidade final, preço e pagamento permanecem no Airbnb.

Consequência: os CTAs devem abrir o anúncio correto e carregar parâmetros de datas/hóspedes quando possível.

## D003 — A busca atual filtra por compatibilidade, não por ocupação real

**Status:** vigente, com integração futura prevista.

Sem feeds iCal, o site consegue validar datas e capacidade, mas não sabe quais noites já estão reservadas.

Consequência: evitar prometer disponibilidade real. Manter aviso de que disponibilidade e valores são confirmados no Airbnb.

## D004 — Disponibilidade futura deve vir de iCal/ICS, não de scraping

**Status:** substituída pela D026.

A arquitetura prevista usa um calendário `.ics` por chalé. O anfitrião ainda precisa fornecer os links.

Consequência: quando os links chegarem, criar camada de disponibilidade sem substituir a lógica de capacidade nem o redirecionamento ao Airbnb.

## D005 — A barra de reserva é um componente compartilhado

**Status:** vigente.

`booking-shell.js` injeta o mesmo formulário/overlays em múltiplas páginas. `booking-controller.js` gerencia o estado da barra. Na home, `booking-morph.js`/`script.js` transformam visualmente a mesma barra durante o scroll.

Consequência: não criar um segundo formulário independente para o dock/mobile, evitando estados divergentes.

## D006 — A transformação da barra durante o scroll é parte da experiência

**Status:** vigente.

A barra nasce na hero, acompanha a transição e encaixa na folha de destaques. No mobile existe resumo compacto/expansível.

Há vários testes dedicados à geometria, ao handoff e ao movimento reduzido.

Consequência: alterações de layout na hero/highlights/header podem quebrar a matemática de `booking-morph.js` e `anchor-navigation.js`; testar em conjunto.

## D007 — Modal de chalé e galeria são camadas diferentes

**Status:** vigente.

O modal é a visão rápida e de decisão. A galeria aprofundada é uma segunda camada por ambientes, com mosaico/lightbox.

Consequência: não transformar o modal em uma galeria infinita nem remover a hierarquia de exploração sem pedido explícito.

## D008 — Fotografias são organizadas por ambiente e por chalé

**Status:** vigente.

`chalet-gallery-data.js` é a fonte de ordem dos ambientes e fotos. Os ambientes compartilhados são claramente nomeados como compartilhados.

Consequência: manter a distinção entre áreas privativas e compartilhadas e preservar a ordem editorial do conjunto.

## D009 — Avaliações gerais devem ser intercaladas por chalé

**Status:** vigente.

A sequência escolhida alterna depoimentos do Laranja da Terra e Laranja Lima para evitar blocos repetitivos e dar equilíbrio à seção geral.

Consequência: preservar a ordem salvo decisão editorial posterior. Em contexto específico de um chalé, filtrar pelo chalé em vez de misturar avaliações.

## D010 — Texto das avaliações não deve ser “melhorado”

**Status:** vigente.

Os depoimentos são conteúdo de hóspedes. Pode haver truncamento visual + “Ler mais”, mas não reescrita estilística do testemunho.

Consequência: alterações devem preservar autoria, chalé e texto-fonte.

## D011 — Identidade visual segue hotel boutique/editorial em tons quentes

**Status:** vigente.

A partir de 2026-10-06, a direção visual usa marrom `#4D3528`, marrom escuro `#2E160F`, terracota `#A64C30`, texto secundário `#6C6260`, papel `#F9F8F6` e borda `#E5E2DC`. Títulos usam Cormorant; corpo e controles usam Montserrat. O papel é o fundo padrão de páginas e seções; branco permanece reservado a cards, campos, modais e controles que precisam se separar desse plano. A mudança mantém o logotipo, a fotografia natural, o conteúdo e os fluxos próprios da Quinta. Os botões de ação têm cantos retos; campos e painéis conservam a geometria necessária ao uso. Os antigos nomes de tokens permanecem como aliases durante a migração.

Consequência: evitar cards excessivamente arredondados, gradientes neon, cores saturadas, componentes “dashboard”, ícones genéricos pesados ou visual de marketplace.

Hierarquia tipográfica: Cormorant 200 conduz títulos editoriais sobre superfícies do site; títulos de header e títulos sobre fotografia preservam o peso aprovado para manter contraste e leitura. Como o catálogo web de Cormorant começa em 300, essa é a face mais leve efetivamente servida para a regra CSS 200. Montserrat 400 serve à leitura e 500 a rótulos, navegação e ações. Reservar 600–700 para números, notas e estados selecionados que precisam de destaque. Espaçamento entre letras e cor, além do tamanho, devem distinguir os textos pequenos sem depender de negrito constante.

Refinamento aprovado em 2026-10-06: títulos de seção, títulos de avaliações, nomes dos chalés, títulos de busca e títulos de diálogos em superfícies claras usam Cormorant 200, sem negrito e sem itálico por padrão. Títulos no header e sobre fotografias conservam o peso atual. CTAs marrons usam Montserrat 500, 12px, caixa alta, tracking amplo e cantos retos. Botões claros sobre fotografias mantêm seu tratamento próprio. `DESIGN.md` passa a ser a referência normativa para os detalhes visuais e deve ser lido antes de novas interfaces.

## D012 — Mobile recebe comportamento próprio

**Status:** vigente.

Calendário, barra de reserva, galeria, header, carrossel e mapa possuem lógica/estilos mobile próprios.

Consequência: toda mudança deve ser verificada em telas pequenas e com toque; não assumir que media query de largura resolve tudo.

## D013 — Acessibilidade é parte da implementação, não um extra

**Status:** vigente.

Focus trap, Escape, devolução de foco, `aria-expanded`, `aria-live`, teclado de calendário e `prefers-reduced-motion` aparecem em múltiplos módulos e testes.

Consequência: preservar essas garantias ao editar componentes interativos.

## D014 — O mapa interno não usa Google Maps como renderizador

**Status:** vigente.

A seção evoluiu para MapLibre GL + OpenFreeMap Liberty, recolorido/ajustado para combinar com a marca. Google Maps e Waze são usados como destinos de rota externa.

Consequência: não trocar o mapa por um iframe Google sem solicitação. O objetivo é manter controle estético do mapa interno.

## D015 — O mapa deve parecer parte da identidade da Quinta

**Status:** vigente.

A preferência explícita é evitar o visual padrão/cru do OpenStreetMap. O mapa deve ser limpo, editorial, sofisticado e coerente com verde/creme/terracota.

Consequência: qualquer troca de tiles/style deve ser avaliada visualmente, não só tecnicamente.

## D016 — Localização inclui rota de origem e temperatura atual

**Status:** vigente.

Geoapify alimenta autocomplete/rota e Open-Meteo alimenta a temperatura. Se clima falhar, a tag deve ser ocultada sem quebrar a seção.

Consequência: integrações externas devem degradar de forma graciosa.

## D017 — MapLibre tem fallback local

**Status:** vigente.

`location.js` tenta assets externos e possui arquivos locais em `assets/vendor/quinta-map-5.24.0.*`.

Consequência: não remover o fallback local sem entender o comportamento offline/indisponibilidade do CDN.

## D018 — Dados atuais do catálogo prevalecem sobre rascunhos antigos

**Status:** vigente.

Capacidades atuais no código: Lima 5, Terra 3, Tangerina 5; pets 2 em todos. Houve rascunhos históricos com números diferentes.

Consequência: não “corrigir” para valores antigos automaticamente. Confirmar dados reais antes de mudar.

## D019 — Números de reviews ainda não são fonte confiável única

**Status:** pendente de validação.

Há divergência: seção de destaque fala em mais de 300 avaliações/5,0; `reviews-data.js` marca resumo como provisório e usa mais de 200/4,98.

Consequência: não propagar nenhum desses números para novas seções até validar os números oficiais.

## D020 — Working tree atual é mais importante que os dois commits existentes

**Status:** crítico para o handoff.

O último commit é de 2026-10-02, mas há uma grande quantidade de trabalho posterior sem commit no ZIP de 2026-10-05.

Consequência: nunca executar limpeza/reset automática ao assumir o projeto. Primeiro preservar e revisar o estado atual.

## D021 — Duplicatas de reviews/search loading são temporariamente toleradas

**Status:** resolvida em 2026-12-18 (ver D036).

Havia cópias idênticas na raiz e em `assets/`. As da raiz saíram; os testes passaram a ler os arquivos carregados pelas páginas (hoje em `js/` e `css/`).

## D022 — Placeholders de galeria existem como mecanismo de desenvolvimento

**Status:** vigente tecnicamente, aparentemente não necessário para os ambientes atuais.

`DEV_PLACEHOLDERS = true` permite criar placeholders quando um ambiente não tem fotos. No snapshot atual, os ambientes cadastrados dos cinco chalés têm fotos.

Consequência: antes de produção, avaliar se deve ser `false` para impedir qualquer placeholder editorial de aparecer caso dados mudem.

## D023 — Página de experiências é uma página editorial própria

**Status:** vigente.

`experiencias.html` não é apenas uma âncora da home. Ela possui sequência narrativa, gastronomia, jacuzzi, Ubajara, CTA e footer.

Consequência: mudanças na navegação precisam preservar links `experiencias.html` e `experiencias.html#gastronomia`.

## D024 — A transição de loading da busca é deliberada

**Status:** vigente.

A busca usa arte botânica e uma transição curta para evitar sensação de salto seco entre páginas/estado.

Consequência: não remover como “latência artificial” sem solicitação; há testes para duração, redução de movimento e momento correto de exibição.

## D025 — O ambiente local canônico é localhost na porta 8765

**Status:** vigente.

`http://localhost:8765` é a única origem local oficial. `site-config.js` centraliza a origem, as páginas e os domínios externos; os links internos continuam relativos para permanecerem portáveis. A chave pública do Geoapify deve aceitar essa origem no painel do provedor.

Consequência: não usar outra porta, `127.0.0.1` ou `file://` para validar APIs. Novas páginas e novos domínios externos devem entrar no catálogo central e passar por `site-links.test.js`.

## D026 — A disponibilidade vem da API v3 do Hospedin

**Status:** vigente desde 2026-12-17.

O proprietário centralizou Airbnb, Booking e o motor de reservas no PMS Hospedin. Os feeds iCal do Airbnb não traziam os bloqueios vindos do Booking, então foram removidos (`ical-parser.js`, `node-ical`, `ICAL_URL_*`). O servidor consulta `GET /api/v3/availabilities` por UH (`hospedin-client.js`), guarda só as noites ocupadas num snapshot na loja Blob privada (`availability-service.js`) e mantém a mesma API do site (`/api/availability`, `/api/blocked-dates`).

Consequência: credenciais só em `HOSPEDIN_CLIENT_ID`/`HOSPEDIN_CLIENT_SECRET` no servidor, com integração "Somente leitura". O vínculo chalé → UH fica em `hospedin-places.js` e só é preenchido depois de conferido com `scripts/hospedin-check.cjs`; chalé sem UH continua "não confirmado". Webhooks do Hospedin são uma melhoria futura, para invalidar o cache, e dependem de liberação do suporte. Detalhes em `AVAILABILITY_README.md`.

## D027 — Recomendação pelo menor valor e reserva pelo motor próprio

**Status:** vigente desde 2026-12-18.

A busca ordena chalés e combinações pelo menor valor de referência e a reserva online vai para o motor próprio da Quinta (HotelLink, integrado ao Hospedin: `https://book.securebookings.net/roomrate`), no lugar do anúncio do Airbnb. O motor aceita `check_in`/`check_out` no formato `15 Jan 2027`, `filter_adult`, `filter_child` e `filter_room`; não permite pré-selecionar o chalé, por isso o pop-up diz qual escolher. Os preços de referência (centavos, 2 adultos/noite) ficam em `chalet-data.js` e foram lidos no motor em 2026-12-18: Bromélia e Beija-flor 600, Laranja da Terra 680, Lima e Tangerina 750. Desenho em `docs/superpowers/specs/2026-12-18-busca-recomendacao-motor-design.md`.

Consequência: atualizar `referenceNightly` à mão quando o tarifário mudar. Combinação com chalé único disponível só entra se for comprovadamente mais barata, e cada combinação informa o motivo (`why`: capacidade, animais ou preço) para a frase não afirmar algo falso. Quando o proprietário ativar o “Tarifário novo” no Hospedin, trocar a fonte do preço por `GET /api/v3/prices` (valor exato por grupo, temporada, mínimo de noites e vendas fechadas). Até lá, o motor pode recusar datas que o Hospedin informa como livres (regras de venda), como visto em 31/01–02/02/2027.

## D028 — Hero fotográfica na busca e cartões sem frase de recomendação

**Status:** vigente desde 2026-12-18.

A pedido do Victor, a página de busca ganhou uma hero com a fotografia da home (mesmas versões responsivas e degradê aprovado), com a barra de busca como cartão branco sobre a borda inferior. A frase “Para 1 pessoa, o Chalé X é a opção de menor valor…” saiu da página. Nos cartões, o preço fica empilhado (“a partir de” / valor / noite); no celular, preço e Reservar dividem uma faixa própria, sem “Ver detalhes” nos chalés livres — o nome do chalé virou botão que abre os detalhes, para manter o acesso por teclado e leitor de tela. Chalés ocupados mostram o aviso com ícone e “Ver detalhes”. No celular, datas e hóspedes viraram blocos separados.

Consequência: `recommendationText` continua no modelo e testado, mas sem uso na página; remover se a frase não voltar.

## D029 — Réveillon 2027 removido do site

**Status:** vigente desde 2026-12-18.

Com o Réveillon 2027 todo reservado, o Victor pediu a remoção completa da campanha. Saíram a página `reveillon.html`, o pop-up de convite (`reveillon-promo.js`), o controle de datas da campanha (`reveillon-campaign.js` e seu teste), os estilos (`reveillon.css`), as imagens de `assets/reveillon/`, o item “Réveillon” do menu e “Réveillon 2027” do rodapé em todas as páginas, além das entradas em `site-config.js` e `serve-lan.cjs`.

Consequência: quem abrir um link antigo para `reveillon.html` recebe 404. Uma campanha futura deve voltar como página nova, cadastrada no catálogo de `site-config.js`.

## D030 — Cabeçalho central e menu em painel, como na Casa PraiaMar

**Status:** vigente desde 2026-12-18.

A pedido do Victor, o cabeçalho de todas as páginas passou a seguir o da Casa PraiaMar (repositório `VictorrSilveiraa/Casa-Mar`, `components/Header` e `SiteMenu`): MENU à esquerda, logo no centro e Reservar à direita, em todas as larguras. A barra fica transparente sobre a fotografia da hero (marcada com `data-site-hero`), vira papel depois dela, sai pelo topo ao descer além da hero e volta com qualquer rolagem para cima, com foco de teclado ou ao retornar à hero. O menu abre um painel que desdobra do canto superior esquerdo, com as seções em Cormorant, atalhos, assinatura e contato, e duas fotos à direita; no celular vira folha em tela cheia com as seções e as fotos lado a lado. Tempos, curvas e ordem de entrada/saída foram copiados da Casa; cores e tipografia seguem `DESIGN.md`.

Arquivos: `site-menu.css` (barra e menu; cadastrado em `serve-lan.cjs`) e `site-nav.js` (estados `closed/entering/open/leaving`, página inerte com o menu aberto, Tab contido, Escape). Experiências deixou de ter código de menu próprio e carrega `site-nav.js`. As heroes de busca e Experiências agora começam sob a barra.

Consequência: a barra de navegação horizontal do desktop deixou de existir; toda navegação passa pelo menu. Ao criar uma página nova, gerar o mesmo cabeçalho, marcar a hero com `data-site-hero` e carregar `site-menu.css` e `site-nav.js`.

## D031 — Abertura "a flor de laranjeira desabrocha", com a lógica da Casa PraiaMar

**Status:** vigente desde 2026-12-18.

A pedido do Victor, o site ganhou a mesma tela de abertura da Casa PraiaMar (`components/Loader.tsx`), com a marca da Quinta: sobre o marrom profundo (`#2E160F`), o ramo da logo se desenha, a flor de laranjeira abre pétala a pétala, um ponto laranja acende no miolo e o nome "Quinta dos Laranjais" se escreve da esquerda para a direita, com uma linha de progresso embaixo, da mesma largura da marca e no mesmo compasso: ramo, flor, nome e linha terminam juntos aos 1,9 s (ajuste do Victor no mesmo dia; a marca também ficou menor no computador, até 320 px). Os tempos são os da Casa: mínimo de 1,9 s desde o início da navegação, saída quando a foto principal (`[data-site-hero] img`, ou a primeira imagem não preguiçosa do `<main>`) está decodificada, teto de 2,8 s, cortina subindo em 950 ms com a marca subindo e sumindo um pouco antes. Ao clicar num link para outra página do site a cortina sobe de baixo, cobre a página e então navega; a página seguinte já abre coberta e repete a abertura. Voltar/avançar e a chegada à busca (que tem a transição própria de `search-loading.js`) pulam a abertura. Movimento reduzido usa tempos curtos e só esmaecimento; um failsafe tira a cortina aos 6 s.

Arquivos: `page-loader.js` (um só arquivo, síncrono no `<head>` de cada página logo após `page-lifecycle.js`; injeta estilo e marcação como filho do `<html>` para pintar antes do `<body>`; cadastrado em `serve-lan.cjs`) e `assets/brand/loader-wordmark.webp` (nome recortado da logo, em creme). O ramo é SVG redesenhado sobre a logo original. Estados em `html[data-intro]`: ausente (abrindo), `exiting`, `done`, `leaving`. Enquanto a cortina está na tela, as animações do `<body>` ficam pausadas e as entradas de `home-motion.js` esperam, para a entrada da página acontecer junto com a subida da cortina.

Consequência: página nova precisa carregar `page-loader.js` no `<head>`. Um link que não deve acionar a cortina recebe `data-no-loader`.

## D032 — Movimento da home refeito, com a lógica da Casa PraiaMar

**Status:** vigente desde 2026-12-18.

A pedido do Victor, todas as entradas da home foram apagadas e refeitas: as antigas pareciam pesadas e sem lógica (cards dos chalés ligados a um laço de rolagem, seções que sumiam e reanimavam a cada passagem, cada seção com um sistema próprio em `script.js`, `faq.js`, `location.css` e `styles.css`). O novo sistema copia a lógica da Casa PraiaMar (`app/motion.css` e `lib/motion.ts`): um único `IntersectionObserver`, entrada **uma vez só** por visita, máscaras de linha nos títulos, cortinas nas fotos, mesmas curvas e durações.

Regras: (1) nada reanima nem some ao voltar o scroll; (2) o que fica para trás sem ser visto aparece pronto; (3) sem abertura (voltar/avançar), o que está na tela ao chegar aparece pronto e nada é escondido antes de a rolagem ser restaurada; (4) a entrada começa quando a cortina da abertura sobe (`html[data-intro]`); (5) os atrasos declarados valem para quem entra junto, medidos a partir do início da seção (`data-motion-scope`); quem chega depois entra na hora; teto de 1 s; (6) uma entrada por contêiner; (7) só `transform`, `opacity` e `clip-path`; ao terminar, o estado `done` tira as transições.

Coreografia: hero — a foto assenta e clareia, a sobrelinha se escreve, o título sobe palavra por palavra (por linha), texto e botão em seguida, a barra de reserva fica como estava; destaques — os quatro esmaecem em onda; sobre — a foto abre como janela, legenda, selo e números assentam, sobrelinha, título, texto e link; chalés — título e os cards sobem com a foto assentando (no trilho do computador, os cinco juntos); experiências — o fundo assenta, título e texto, o painel sobe inteiro; Flor de Laranjeira — as três fotos abrem de baixo em onda, logo, título, texto e link; avaliações — título, nota, a faixa chega da direita, controles; localização — sobrelinha, título, textos e fatos, o mapa abre como janela; FAQ — a foto abre da esquerda, cada pergunta desenha o filete e aparece; rodapé — logo, título, texto, botão e as colunas em onda.

Arquivos: `home-motion.js` e `home-motion.css` (cadastrados em `serve-lan.cjs`; o CSS é síncrono no `<head>` e o JS vem antes de `script.js`). Saíram `chalet-arrival.js`, o reveal com repetição e os observadores de chalés e fatos em `script.js`, o reveal próprio do FAQ (`faq-is-enhanced`/`is-revealed`, a primeira troca de foto agora espera 1,6 s, uma vez) e o da localização. O `[data-reveal]` genérico das outras páginas saiu depois, em D033.

Consequência: elemento novo na home ganha `data-motion` com uma das primitivas de `home-motion.css` e, se precisar, `data-motion-delay`; nunca animar um elemento dentro de outro já animado. Medido em 2026-12-18: rolagem completa no celular a ~7 ms por quadro; os únicos quadros longos são a inicialização do mapa.

## D033 — Experiências, Gastronomia e Contato com o movimento da home

**Status:** vigente desde 2026-12-18.

A pedido do Victor, as outras páginas passaram a usar o mesmo sistema da home (D032), pensado seção por seção, e os sistemas antigos foram apagados: em Experiências, o reveal com repetição (`experiencias-page.js`, removido) e a queda com quique do texto da hero (`experience-text-drop`); em Gastronomia, o reveal de `gastronomia-page.js`/`gastronomia.css`; no Contato, os keyframes de chegada do painel; e, no site todo, o `.scroll-reveal`/`[data-reveal]` de `styles.css`, do rodapé e da abertura (`page-loader.js`), que nas páginas do Contato e da busca já não tinha efeito.

Coreografia: **Experiências** — a foto da hero assenta e clareia, o título sobe linha a linha, texto e convite; café da manhã — a foto principal abre de baixo, as duas menores em seguida, título e texto; fogueira — título, texto e a foto abre como janela; banheira — a foto principal abre, título, texto, o detalhe abre da esquerda; capítulos dos roteiros — sobrelinha se escreve, título e texto; cada parada e cada bate-volta é uma cena própria (a foto abre, a de detalhe logo depois, local, nome e texto); a ajuda para roteiro sobe inteira; a chamada final assenta o fundo, sobrelinha, título e botão. **Gastronomia** — a foto da hero assenta, sobrelinha, marca, título e botão; apresentação — a foto abre como janela, sobrelinha, título e os dois parágrafos; atmosfera — título, texto e as três fotos abrem de baixo em onda; cardápio — sobrelinha, título, texto e os três pratos em onda; reservas — a foto abre da esquerda e o painel sobe inteiro; fechamento — o fundo assenta, sobrelinha, título e botão. **Contato** — a foto assenta e clareia e o painel sobe, com o conteúdo assentando em onda dentro dele (uma entrada só). **Rodapé** — o mesmo da home nas três páginas.

Ajustes no sistema compartilhado: a foto da hero (`photo`) e as durações longas da hero valem para qualquer `[data-site-hero]`; foto direto na moldura (sem `<picture>`) recebe cortina e assentamento na mesma transição; e as cortinas (`wipe`, `image`, `image-x`, `window`) ganharam o recorte final `inset(0)` no estado "in" — de `inset(...)` para `none` o navegador não interpola, e as cortinas apareciam de uma vez, também na home.

Correções do mesmo dia: (1) a foto da apresentação da Gastronomia só aparecia no fim da animação, de uma vez — o `<picture>` era uma linha de 19 px e a cortina recortava esse retângulo; agora é bloco do tamanho da moldura; (2) a regra `.fire-story-content h2 span` pegava também as máscaras das palavras e quebrava cada palavra numa linha; virou `h2 > span`; (3) no celular os blocos de texto das histórias são `display: contents`, onde o esmaecimento não vale; a entrada passou para cada parágrafo; (4) as molduras mostravam o fundo cinza de espera enquanto a foto estava escondida; agora ficam transparentes até a entrada terminar, e a cortina espera a foto principal carregar (no máximo 1,2 s).

Consequência: seção nova em qualquer página ganha `data-motion-scope` e os elementos ganham `data-motion` (e, se precisar, `data-motion-delay`), sem animação própria em CSS ou JS da página. Testes em `site-motion-pages.test.js`.

## D034 — Modal do chalé, tour e lightbox com entrada coordenada e fotos leves

- **Data:** 2026-12-18
- **Problema:** ao abrir "Ver detalhes" tudo aparecia fora de ordem. Cada abertura baixava ~6 MB de aquarelas PNG (exibidas a 54px) e fotos originais (~300 KB cada) para miniaturas de 200px, além de pré-carregar 8 fotos vizinhas ao mesmo tempo que a principal. Tour e lightbox surgiam secos, sem transição.
- **Decisão:** variantes WebP de 480px e 960px para todas as fotos da galeria e aquarelas de 160px, geradas por `scripts/generate-gallery-variants.cjs` (rodar de novo ao adicionar fotos; um teste falha se faltar alguma). O modal só entra com a foto principal decodificada; vizinhas baixam depois (±1 na hora, o resto com o navegador ocioso); passar o cursor ou tocar no card já começa a baixar. Coreografia descrita em DESIGN.md > Motion; tudo em Web Animations, interrompível, e "reduzir movimento" vira esmaecimento.

## D035 — Seção de Experiências da home refeita (painéis de foto)

A seção "Experiências que fazem o tempo desacelerar." saiu do banner com foto de fundo e painel de vidro e virou uma composição editorial sobre marrom profundo (`--color-primary-dark`): sobrelinha + título à esquerda, texto e CTA à direita, e abaixo três painéis altos de foto (jacuzzi, mesa, fogueira), cada um levando à âncora própria em `experiencias.html`. No desktop o painel sob o mouse/foco se expande (`flex-grow`, foto com largura fixa em `cqw` para não redimensionar); o primeiro vem aberto. Até 900px vira carrossel com `scroll-snap` e cartões 4:5 com o próximo à vista; no celular o CTA fica depois do carrossel. Entrada pelo sistema de movimento do site (`wipe`, `lines`, `fade` e `image` em cada painel). Imagens `experiencias-mobile-*` e `jardim-spa-principal.webp` deixaram de ser usadas na home.

### D035 (revisão) — Quatro painéis em largura total
Seguindo a referência da Spain Collection, a lista de Experiências ocupa a largura toda da tela (gap de 6px) com quatro painéis: Café da manhã, Banheira natural, Fogueira ao ar livre e Serra da Ibiapaba. No desktop todos começam iguais; o painel sob o cursor/foco se expande (flex-grow 2,4) e revela legenda, texto e "Conhecer". Até 900px vira carrossel com texto sempre visível em cada cartão e o CTA geral abaixo. Fotos em `srcset` (640 a 1448 px).

## D036 — Auditoria de desempenho e organização em pastas (2026-12-18)

A raiz passou a guardar só páginas e configuração: estilos em `css/`, scripts do navegador em `js/`, código de servidor em `server/`, testes em `tests/` e documentação em `docs/`. `assets/` ficou só com mídia. O servidor local libera pastas públicas em vez de uma lista arquivo a arquivo e nunca entrega `server/`, `tests/`, `docs/` ou `.env`.

Na mesma auditoria: arquivos e imagens sem referência saíram; a busca deixou de baixar PNGs de 1–2 MB (aquarelas, arte da tela de carregamento, rodapé); o rodapé das páginas internas usa as mesmas imagens leves da home; a sonda de fotos do `home-motion.js` respeita `<picture>`; o carrossel de avaliações só é montado perto da tela; `vercel.json` ganhou cabeçalhos de segurança e cache; `.vercelignore` tira testes, docs e scripts do deploy; SEO ganhou canônicas, Open Graph, `robots.txt`, `sitemap.xml` e uma página 404 própria.

Consequência: arquivo novo vai na pasta do seu tipo; trocar CSS/JS exige trocar o `?v=` (cache de 7 dias); `LOCAL.distancias` em `js/location.js` continua como dado editável à espera da terceira distância real.

## D037 — Prévias de compartilhamento por página, seção e chalé (2026-12-18)

A pedido do Victor, como na Casa PraiaMar: todo link do site enviado no WhatsApp, Instagram, Facebook, X, LinkedIn, Telegram ou iMessage mostra um banner 1200×630 com a fotografia, o degradê marrom profundo, a logo em marfim, um rótulo em Montserrat, o título em Cormorant e uma linha de apoio, além de título e descrição próprios nos metadados. A composição é centralizada para resistir ao recorte quadrado do WhatsApp.

Como o site é estático e os robôs de prévia ignoram `#âncoras` e não rodam JavaScript, seções e chalés ganharam endereços curtos: `/sobre`, `/chales`, `/avaliacoes`, `/localizacao` e `/chales/<slug>` (laranja-lima, laranja-da-terra, tangerina, beija-flor, bromelia). Cada um é uma página gerada em `compartilhar/` (rewrites no `vercel.json`; o servidor local faz o mesmo) com os metadados e um redirecionamento por JavaScript para a seção (`/#localizacao`) ou para `/?chale=<chave>#acomodacoes`, que abre os detalhes do chalé. As páginas são `noindex`, sem canônica (o Facebook usaria a prévia da home) e sem `meta refresh` (o Facebook o seguiria). O modal do chalé ganhou o botão Compartilhar: no celular abre a folha de compartilhar do sistema; no computador copia o link e mostra "Link copiado".

`js/share-pages.js` concentra fotos, textos e endereços; `scripts/generate-share.cjs` desenha os banners em HTML com as fontes do site (Chrome/Edge sem janela + sharp) e gera as páginas. Os nomes dos banners levam a versão (`-v2.jpg`) porque WhatsApp e Facebook guardam a imagem pelo endereço.

Consequência: ao mudar foto ou texto de um banner, subir `imageVersion` e rodar o gerador; uma seção ou chalé novo entra no catálogo e ganha rewrite automaticamente pelo gerador e pelo teste.

## D038 — SEO local: páginas reais de chalés e conteúdo, dados estruturados e domínio único (2026-12-19)

A pedido do Victor (prompt "SEO Quinta dos Laranjais"). Nome oficial: **Quinta dos Laranjais Chalés**; faixa de preço "A partir de R$ 600"; sem e-mail nem Facebook; Perfil da Empresa no Google em `https://share.google/VbZxcWEL6etX6ldjn`.

- **Páginas reais em vez de redirecionamentos (substitui D037 para chalés):** `/chales` e `/chales/<slug>` deixaram de ser páginas de compartilhamento `noindex` e viraram páginas indexáveis com texto completo, fotos, comodidades e reserva (`/?chale=<chave>#acomodacoes` + WhatsApp). Ganharam também `/como-chegar`, `/o-que-fazer-em-vicosa-do-ceara` e `/perguntas-frequentes` (FAQPage), e a estrutura de guia `/guia` + `/guia/<slug>` (dois rascunhos `noindex` até o Victor revisar). `/sobre`, `/avaliacoes` e `/localizacao` continuam como em D037.
- **Gerador sem dependências:** `scripts/page-content.cjs` guarda os textos; `scripts/generate-pages.cjs` monta as páginas reaproveitando cabeçalho e rodapé de `contato.html`, preenche o JSON-LD entre `<!-- seo:jsonld -->` nas páginas antigas e escreve o `sitemap.xml` (o `lastmod` só muda quando o conteúdo da página muda; estado em `scripts/sitemap-state.json`). Não edite as páginas geradas à mão: edite os textos e rode o gerador.
- **Dados estruturados:** a pousada (`LodgingBusiness`, `@id` `/#pousada`) é descrita uma vez, na home, junto do `WebSite`; as outras páginas apontam para ela por `@id`. Cada chalé é um `Accommodation` com `containedInPlace`. Todas as páginas internas têm `BreadcrumbList` e trilha visível. **Sem `aggregateRating`/`review`:** as notas vêm do Airbnb e não podem ser marcadas como do site.
- **NAP único:** `SiteConfig.business` é a fonte de nome, endereço, telefone e coordenadas; o rodapé de todas as páginas mostra o endereço completo igual ao do JSON-LD.
- **Domínio único:** `quintadoslaranjais.vercel.app` redireciona 308 para `https://quintadoslaranjaischales.com.br` (regra por host no `vercel.json`).
- **Home:** o `<h1>` passou a conter "Pousada em Viçosa do Ceará" (a sobrelinha) e a frase de abertura; no celular a sobrelinha fica só para leitores de tela, preservando o visual aprovado. O nome de cada chalé nos cards leva à página do chalé; o resto do card continua abrindo o modal. O FAQPage saiu da home (não duplicar) e foi para `/perguntas-frequentes`.
- **IndexNow:** chave em `SiteConfig.indexNowKey` e arquivo `<chave>.txt` na raiz; `node scripts/indexnow.cjs` avisa Bing e Yandex das páginas alteradas.

Consequência: página nova indexável entra pelo gerador (ou ganha canônica, OG, cartão do X, manifesto e entrada no sitemap à mão); `tests/seo-pages.test.js` confere título/descrição únicos e no tamanho, canônica, um `<h1>`, JSON-LD válido, NAP no rodapé, links internos e sitemap.

## D039 — GEO: robôs de IA liberados, fatos em tabela e caminho de reserva estável (2026-12-19)

- `robots.txt` libera nominalmente robôs de busca/consulta e de treinamento de IA (só `/api/` fica fora). Bloquear treinamento: ver `docs/GEO-RELATORIO.md`.
- Páginas geradas novas: `/informacoes-e-politicas` e `/reservas` (`scripts/generate-pages.cjs`, textos em `page-content.cjs`). A data do "Atualizado em" é `updated` em `page-content.cjs`: mude junto com os fatos.
- Home: bloco "Em resumo" à mão no `index.html` (não é gerado). Meta tags `geo.*`/`ICBM` em todas as páginas.
- Sem `Organization` separado (o `LodgingBusiness` já é uma) e sem página `/sobre` própria (o endereço é o de compartilhamento, D037). `llms.txt` simples, sem `llms-full.txt`.
- Pagamento, cancelamento e regras de crianças seguem como TODO_DONO; a página manda combinar pelo WhatsApp. Pendências em `docs/GEO-RELATORIO.md`, seção 3.

### D039 (revisão) — `/perguntas-frequentes` sem links internos
Pedido do dono: a página existe só como conteúdo para SEO/GEO, os visitantes usam a FAQ da home. Menu e rodapé apontam para `/#faq`; nenhuma página linka para `/perguntas-frequentes` (teste em `tests/geo.test.js`). Ela segue no sitemap, no `llms.txt` e com `FAQPage`. Páginas novas: não linkar para ela.

## D040 — Política de privacidade e Termos de uso (2026-12-19)

A pedido do Victor, os dois links do rodapé (antes `data-footer-placeholder`, sem destino) levam a páginas geradas: `/politica-de-privacidade` e `/termos-de-uso`. Textos em `scripts/page-content.cjs` (`privacyPage`, `termsPage`, data em `legalUpdated`), montagem em `scripts/generate-pages.cjs`, estilo `.cp-legal-*` em `css/conteudo.css`: banner igual ao das páginas internas da Casa PraiaMar (`cp-hero--banner`: altura `clamp(30rem, 76svh, 54rem)`, só o título em caixa alta, centralizado embaixo, e o botão redondo de rolar), texto numa coluna centralizada de 720px, sem numeração, e o card "Fale com a gente" (título, convite e botão do WhatsApp; razão social, CNPJ, WhatsApp e endereço numa grade). Fotos 1600px geradas a partir de `assets/faq/`. Indexáveis e no sitemap.

O conteúdo descreve só o que o site faz de fato (conferido no código): sem cookies nem analytics; `sessionStorage` só na transição da busca; dados que passam por Vercel, Hospedin/HotelLink, Geoapify (rota), OpenFreeMap/unpkg (mapa), Open-Meteo (temperatura, com as coordenadas da Quinta) e WhatsApp. Direitos da LGPD pelo WhatsApp, resposta em até 15 dias. Razão social e CNPJ em `SiteConfig.business` (`legalName`, `taxId`), também no JSON-LD da home. Pendente com o dono (TODO_DONO): o encarregado de dados, se houver. Mudou um serviço externo, a coleta de dados ou as condições de reserva? Atualize os textos, `legalUpdated` e rode o gerador.

## D041 — Banners das páginas internas abrem em duas folhas (2026-12-23)

A pedido do Victor, com a mesma animação já usada na Casa PraiaMar. Referência: `ankrahebergement.ca/pavillon_daccueil`, medida no navegador (animações declaradas e tempos reais).

- **O que acontece:** duas folhas, cada uma com metade da largura, cobrem uma foto que fica parada; a esquerda sai por cima e a direita por baixo, juntas, em 1,4 s com `cubic-bezier(.77, 0, .175, 1)`. O título nasce depois, palavra por palavra: 0,8 s, `ease`, 60 ms entre palavras (teto de 600 ms), a partir de 120% da altura.
- **Relógio:** as folhas começam 250 ms depois de a abertura começar a sair; o título, 900 ms depois delas (na referência esse intervalo depende do carregamento do script: 576 ms com cache; a Casa usa 900 ms). O resto do conteúdo segue `data-motion-delay` + `LEAVES_LEAD`.
- **Abertura:** nessas páginas a cortina não sobe; dissolve no lugar enquanto as folhas, do mesmo marrom (`#2E160F`), já se abrem. Um movimento só, sem pausa.
- **Onde:** Experiências, Gastronomia, Contato e todas as páginas geradas com `cp-hero`. A home mantém a própria hero (`data-motion="photo"`, barra de reserva) e a busca, a própria transição.
- **Substitui**, nessas páginas, a foto que assentava e clareava (D033).

Como usar: `<span class="m-leaves" data-motion="leaves" aria-hidden="true"></span>` como filho direto da `[data-site-hero]` com `data-motion-scope`; a foto fica sem `data-motion`. As folhas esperam a foto por até 2 s. Movimento reduzido, sem JavaScript e voltar/avançar: sem folhas.

## D042 — Rolagem suave com mouse e trackpad (2026-12-23)

A pedido do Victor, igual à do site de referência (`ankrahebergement.ca`, Lenis com os ajustes padrão, `lerp` 0.1) e à da Casa PraiaMar. `js/smooth-scroll.js` carrega `assets/vendor/lenis-1.3.32.min.js` (MIT, cópia local) só quando há mouse/trackpad e o visitante não pediu movimento reduzido; celular e tablet ficam com a inércia do sistema e não baixam a biblioteca.

- A página rola de verdade por baixo: sticky, entradas, barra de reserva, teclado e âncoras não mudam.
- Com algo na frente (abertura, menu, modal, galeria, mapa ampliado), a roda volta ao comportamento nativo. Regra em `pageLocked`: `body` com `overflow: hidden` ou `position: fixed`, `main[inert]`, `dialog[open]`, tela cheia ou `data-intro` diferente de `done`. Janela nova precisa travar o `body` de um desses jeitos.
- O deslize para no `pointerdown`, não só no clique: o calendário fecha com qualquer evento de rolagem, e o último precisa passar antes de ele abrir.
