# PROJECT_CONTEXT.md — Quinta dos Laranjais

## 1. Visão geral

**Quinta dos Laranjais** é um site de apresentação e conversão para uma pousada rural boutique em **Viçosa do Ceará, Ceará**, com cinco chalés. A proposta é transmitir uma hospedagem de alto padrão, intimista e natural, e levar o visitante da descoberta do lugar até a escolha do chalé e o redirecionamento final para o Airbnb.

O site não processa pagamento nem reserva diretamente. A conversão termina nos anúncios do Airbnb.

### Posicionamento

- pousada rural boutique;
- luxo contemporâneo/editorial sem ostentação;
- natureza, silêncio, acolhimento e rusticidade refinada;
- fotografia como protagonista;
- experiência visual mais próxima de hotel boutique/editorial do que de marketplace genérico.

## 2. Estado técnico recebido em 2026-10-05

O projeto deste snapshot é **HTML/CSS/JavaScript vanilla** e multipágina, sem framework e sem build obrigatório.

Páginas existentes:

- `index.html` — landing principal;
- `busca.html` — resultados da pesquisa;
- `experiencias.html` — experiências e gastronomia.
- `contato.html` — contato e WhatsApp.

Servidor local:

```bash
node serve-lan.cjs
```

Origem local canônica: `http://localhost:8765`.

`site-config.js` é a fonte de verdade para origem local, catálogo de páginas e inventário de domínios externos. Links internos permanecem relativos para funcionar também no futuro domínio. O procedimento completo e as restrições do Geoapify estão em `LOCAL_DEVELOPMENT.md`.

Testes:

```bash
node --test *.test.js
```

Resultado observado no handoff:

- 193 testes;
- 191 passam;
- 2 falham em `location-section.test.js` por divergências localizadas entre testes antigos e a implementação atual da seção de localização.

### Git

Últimos commits presentes no repositório do ZIP:

- `1429e22` — 2026-10-02 — `Atualiza site da Quinta dos Laranjais`
- `a8b60ea` — 2026-10-01 — `Estado inicial do site`

O working tree está muito à frente do último commit:

- 20 arquivos rastreados modificados;
- 67 arquivos rastreados marcados como removidos;
- 38 caminhos não rastreados.

Isso é importante: **não reconstruir o projeto a partir do `HEAD` e não limpar o working tree automaticamente**. O estado funcional mais recente está nos arquivos atuais do ZIP.

## 3. Identidade visual

Direção aprovada/recorrente:

- off-white/creme quente;
- marrom profundo como cor estrutural;
- terracota queimado como acento;
- Cormorant para títulos;
- Montserrat para textos e controles;
- títulos grandes, serifados, leves e regulares;
- negrito e itálico somente quando houver intenção editorial explícita;
- muito espaço em branco;
- sombras suaves;
- estética editorial de hospedagem boutique;
- cores naturais, pouco saturadas e sofisticadas;
- fotografias amplas, realistas e com luz acolhedora.

Tokens atualmente codificados em `styles.css`:

- `--color-primary: #4D3528`
- `--color-primary-dark: #2E160F`
- `--color-accent: #A64C30`
- `--color-text-muted: #6C6260`
- `--color-surface: #F9F8F6`
- `--color-surface` é o fundo padrão das páginas e seções; `--color-white` fica para cards, campos, modais e controles.
- `--color-line: #E5E2DC`
- `--font-display: "Cormorant"`
- `--font-body: "Montserrat"`
- `--font-weight-editorial: 200` para títulos sobre superfícies claras; títulos no header e sobre fotografia preservam o peso específico do contexto.

`DESIGN.md` registra a hierarquia completa, incluindo pesos, tamanhos, entrelinhas, tracking, espaçamento, botões, cards, modais, calendários, movimento e regras responsivas. Ele deve ser consultado antes de qualquer novo desenvolvimento visual.

## 4. Estrutura da home (`index.html`)

### Header

- fixo;
- logo centralizado pela estrutura do grid;
- navegação: Início, Acomodações, Experiências, Gastronomia;
- Galeria e Contato aparecem como itens futuros/desabilitados;
- botão “Reservar” leva à barra de reserva;
- comportamento muda ao passar da hero para o conteúdo;
- menu móvel acessível.

### Hero

- imagem: fachada do Laranja da Terra;
- headline: “Descanse em meio à natureza”;
- CTA para acomodações;
- hero é sticky e participa de uma transição/“cortina” durante o scroll;
- a barra de reserva nasce na hero e é transformada/encaixada mais abaixo.

### Destaques

Quatro pontos de confiança:

- nota no Airbnb;
- Superhost;
- café da manhã incluso;
- fogueira cortesia.

**Atenção:** a home mostra “Mais de 300 avaliações” no bloco de destaques, enquanto a seção de reviews/dados usa “Mais de 200” e nota `4,98`. Esses números precisam de validação antes da publicação.

### Sobre a Quinta

- seção editorial com aquarela botânica em background;
- versões otimizadas do asset em 640/960/1672px;
- comportamento responsivo testado.

### Acomodações

Três cards:

1. Laranja Lima
2. Laranja da Terra
3. Chalé Tangerina

Cada card abre um modal de detalhes.

Dados atuais em `chalet-data.js`:

| Chalé | Capacidade atual | Pets | Airbnb |
|---|---:|---:|---|
| Laranja Lima | 5 | 2 | room `819817143471556212` |
| Laranja da Terra | 3 | 2 | room `883176059632724325` |
| Chalé Tangerina | 5 | 2 | room `1058823188884866940` |

Os chalés familiares (Lima e Tangerina) compartilham descrição/fatos/comodidades em parte do modelo. O Laranja da Terra possui conteúdo próprio.

### Experiências

Na home, uma seção compacta apresenta três momentos:

- banho/jacuzzi entre o verde;
- sabores/mesa posta;
- fogueira à noite.

CTA leva para `experiencias.html`.

### Avaliações

- carrossel contínuo/interativo;
- pausa por hover, foco, drag e modal;
- navegação acessível;
- modal para escolher qual anúncio abrir no Airbnb;
- 12 depoimentos reais cadastrados;
- ordem intercalada entre Laranja da Terra e Laranja Lima.

Ordem atual:

1. Daniel — Laranja da Terra
2. Giu — Laranja Lima
3. Tayná — Laranja da Terra
4. Nivya — Laranja Lima
5. Diego — Laranja da Terra
6. Dyana — Laranja Lima
7. Lucilene — Laranja da Terra
8. David — Laranja Lima
9. Joan — Laranja da Terra
10. Lucas — Laranja Lima
11. Atelier D. — Laranja da Terra
12. Glau — Laranja Lima

`reviews-data.js` declara explicitamente que os números do resumo são **provisórios**, embora avaliações, nomes, notas, fotos e links estejam tratados como reais.

### Localização

A seção atual usa:

- MapLibre GL 5.24.0;
- OpenFreeMap Liberty como estilo de mapa;
- Geoapify para autocomplete e rota;
- Open-Meteo para temperatura;
- Google Maps e Waze para navegação externa;
- pin próprio da Quinta;
- planejador de origem (“De onde você vem?”);
- rota desenhada no mapa, distância e duração;
- fullscreen/overlay e reenquadramento para evitar sobreposição do resumo da rota;
- fallback com imagem quando o mapa não carrega.

Coordenadas atuais codificadas:

- latitude: `-3.6013724855798226`
- longitude: `-41.07232604232787`

Texto editorial atual:

- Sítio Tabatinga, Zona Rural;
- 4 km do centro de Viçosa do Ceará;
- Parque Nacional de Ubajara a cerca de 1h.

Existe ainda um item `"[PREENCHER]"` em `location.js` dentro de `LOCAL.distancias`.

## 5. Barra de reserva e busca

### Objetivo

Permitir que o visitante escolha:

- check-in;
- check-out;
- adultos;
- crianças;
- bebês;
- pets.

A UI da barra é compartilhada entre home e página de busca por `booking-shell.js`.

### Fluxo atual

1. o usuário escolhe datas/hóspedes;
2. `booking-controller.js` valida e serializa o estado;
3. navegação para `busca.html?...`;
4. `booking-search.js` valida e classifica os chalés por capacidade/pets;
5. `busca.js` renderiza recomendação + alternativas/incompatíveis;
6. “Reservar no Airbnb” monta a URL do anúncio com datas/hóspedes;
7. disponibilidade e preço reais são confirmados no Airbnb.

### Limitação importante

A busca ainda **não conhece o calendário real de ocupação**. Portanto, “disponível” na UI significa, na prática, “compatível com capacidade/regras básicas” até que os feeds de calendário sejam integrados.

A própria página exibe a nota:

> Disponibilidade e valores são confirmados no Airbnb.

## 6. Integração Airbnb planejada

A estratégia discutida para disponibilidade é usar **um feed `.ics`/iCal por chalé**.

Objetivo futuro:

- receber os três links de calendário do anfitrião;
- consultar/bloquear datas ocupadas;
- checar se todo o intervalo solicitado está livre;
- combinar disponibilidade + capacidade;
- para grupos maiores, eventualmente sugerir combinação de chalés;
- continuar finalizando a reserva no Airbnb.

No momento deste handoff os links iCal do anfitrião ainda não estavam disponíveis, por isso essa integração não foi implementada.

Evitar scraping do Airbnb como arquitetura principal.

## 7. Modal de detalhes e galeria

### Modal

`chalet-details.js` controla:

- conteúdo do chalé;
- imagem/galeria;
- fatos principais;
- comodidades;
- descrição longa;
- calendário interno;
- hóspedes;
- geração do link de reserva no Airbnb;
- foco e fechamento acessível.

### Galeria

`chalet-gallery-data.js` organiza as fotos por ambiente e chalé.

Ambientes recorrentes:

- exterior;
- quarto;
- quintal;
- cozinha (quando aplicável);
- banheiro;
- área de jantar compartilhada;
- jardim frontal compartilhado.

A arquitetura aprovada usa visão rápida no modal → exploração de ambientes → mosaico editorial → lightbox.

No snapshot atual todos os ambientes cadastrados dos cinco chalés possuem fotos, embora `DEV_PLACEHOLDERS` continue como `true`.

## 8. Página de experiências (`experiencias.html`)

Seções atuais:

- hero “Experiências para viver sem pressa”;
- café da manhã entre laranjeiras;
- fogueira;
- gastronomia / Flor de Laranjeira;
- jacuzzi rústica;
- Parque Nacional de Ubajara;
- CTA final para planejar estadia;
- footer próprio.

A página possui navegação ativa entre Experiências e Gastronomia e animações de reveal respeitando movimento reduzido.

## 9. Avaliações: origem e regras editoriais

As avaliações cadastradas foram selecionadas a partir de avaliações do Airbnb.

Regras definidas durante o projeto:

- preservar o texto integral como fonte;
- quando necessário, truncar visualmente e oferecer “Ler mais”, não reescrever o depoimento;
- identificar discretamente o chalé;
- na seção geral, intercalar Laranja da Terra e Laranja Lima;
- em páginas específicas, filtrar pelo chalé correspondente;
- não trocar autoria, origem ou chalé associado.

## 10. Localização: decisão de produto

O objetivo visual da seção não é reproduzir o OpenStreetMap padrão. O usuário rejeita um mapa com aparência “feia/desatualizada”. A solução evoluiu para MapLibre + estilo OpenFreeMap customizado/recolorido, com aparência editorial e integração de rotas.

Manter:

- visual limpo e premium;
- mapa como parte do design, não como iframe genérico;
- pin da marca;
- conteúdo editorial à esquerda / mapa à direita no desktop quando houver espaço;
- comportamento mobile próprio;
- Google Maps/Waze como destino de navegação, não como dependência visual principal do mapa interno.

## 11. Dados/arquivos duplicados

Há duplicatas idênticas na raiz e em `assets/` para:

- `reviews-data.js`
- `reviews-carousel-model.js`
- `reviews-carousel.js`
- `reviews.css`
- `search-loading.js`
- `search-loading.css`

A home carrega as versões de `assets/`. Antes de remover duplicatas, verificar testes e referências. Enquanto a arquitetura não for consolidada, manter os pares sincronizados.

## 12. Pontos de atenção antes de publicar

- validar números de avaliações/nota Airbnb;
- preencher dado de localização ainda marcado como `[PREENCHER]`;
- validar coordenadas/endereço final;
- restringir a chave pública do Geoapify aos domínios corretos e localhost necessário;
- decidir se os dois testes de localização devem ser atualizados ou se a UI deve voltar à especificação antiga;
- integrar disponibilidade real quando os links iCal forem recebidos;
- revisar textos que hoje chamam chalés de “disponíveis” antes da integração real;
- revisar itens de navegação “Galeria” e “Contato”, atualmente futuros/desabilitados;
- conferir se FAQ, contato do anfitrião/WhatsApp e footer completo continuam no escopo final da home.

## 13. Histórico de escopo ainda relevante

Itens já solicitados/planejados em fases anteriores e que podem reaparecer:

- barra “Fale com quem cuida” / contato do anfitrião;
- WhatsApp;
- avaliações com forte destaque de confiança;
- FAQ;
- galeria completa;
- localização/mapa editorial;
- integração de disponibilidade Airbnb via calendário;
- hero e imagens com padrão fotográfico de hotel de luxo;
- mobile cuidadosamente desenhado, não uma simples redução do desktop.

Esses itens não devem ser implementados automaticamente apenas porque constam aqui; use `TODO.md` e o pedido atual do usuário para priorização.

## 14. Hierarquia de fonte de verdade

Quando houver conflito:

1. pedido atual explícito do usuário;
2. estado funcional atual do working tree;
3. `AGENTS.md` + este documento + `DECISIONS.md`;
4. testes atuais, entendendo que podem existir expectativas antigas;
5. histórico antigo/commits anteriores.

Não substituir deliberadamente dados atuais por notas históricas sem validação.
