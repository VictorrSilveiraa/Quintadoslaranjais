# Relatório de SEO: Quinta dos Laranjais Chalés

Domínio: **https://quintadoslaranjaischales.com.br**, publicado em 19/12/2026.
Decisões técnicas em `docs/DECISIONS.md` (D038). Regras para quem for mexer depois em `AGENTS.md`, seção SEO.

---

## 1. O que foi feito, por etapa

### Etapa 1: base técnica
| Item | Situação |
|---|---|
| Domínio único (HTTPS, sem www) | `www` e `http` já redirecionavam 308 para o domínio. **Novo:** `quintadoslaranjais.vercel.app` agora também redireciona 308 (antes duplicava o site inteiro). |
| Endereços limpos | `/chales/bromelia`, `/como-chegar`… Qualquer `.html` redireciona 308 para o endereço sem `.html`. |
| Canônica absoluta | Em todas as páginas indexáveis. `busca` e os rascunhos do guia são `noindex`, sem canônica. |
| `lang="pt-BR"`, charset, viewport | Em todas as páginas (conferido por teste). |
| `robots.txt` | Libera o site e aponta o sitemap. |
| `sitemap.xml` | Gerado automaticamente com as 13 páginas indexáveis. O `lastmod` só muda quando o conteúdo da página muda. |
| 404 real | `/404` com status 404. |
| Favicon e manifesto | `favicon.ico`, PNG 48/192/512, `apple-touch-icon` e `site.webmanifest` (cores da marca). |
| IndexNow | Arquivo-chave na raiz e o script `node scripts/indexnow.cjs`. |
| Verificação de buscadores | As tags do Google e do Bing ficam comentadas na `<head>` da home, com `TODO_DONO`. A verificação por DNS (recomendada, item 4) dispensa essas tags. |
| Links quebrados | Um teste percorre todos os links e imagens internos de todas as páginas: nenhum quebrado. |

### Etapa 2: metadados
Cada página tem título e descrição próprios, escritos à mão:
- títulos com 48 a 66 caracteres;
- descrições com 128 a 156 caracteres;
- Open Graph completo e cartão do X (título, descrição e imagem 1200×630);
- `og:site_name` "Quinta dos Laranjais Chalés" e `theme-color`.

Não há `hreflang`, porque o site só existe em português.

### Etapa 3: dados estruturados (JSON-LD)
- **Home:** `LodgingBusiness` (`@id` `/#pousada`) com:
  - nome oficial, endereço completo, coordenadas e telefone;
  - check-in 14:00 e check-out 11:00;
  - faixa de preço "A partir de R$ 600" e pets aceitos;
  - comodidades e fotos;
  - `sameAs` para o Instagram, o Perfil da Empresa no Google e os anúncios do Airbnb;
  - os 5 chalés (`containsPlace`).
  
  Na mesma página, um `WebSite` ligado à pousada por `@id`.
- **Chalés:** um `Accommodation` por chalé, com capacidade, camas, comodidades e fotos, ligado à pousada.
- **Gastronomia:** o `Restaurant` Flor de Laranjeira agora aparece como parte da pousada (`containedInPlace`).
- **Contato:** `ContactPoint` com o WhatsApp e o horário de atendimento.
- **FAQ:** `FAQPage` em `/perguntas-frequentes`, com as mesmas perguntas que aparecem na tela. Ele saiu da home para não ficar duplicado.
- **Todas as páginas internas:** `BreadcrumbList`, mais a trilha visível no topo.
- **Sem `aggregateRating` nem `review`.** As notas e avaliações vêm do Airbnb e não podem ser marcadas como avaliações do site.

### Etapa 4: conteúdo e páginas novas
| Endereço | Título | Termo principal |
|---|---|---|
| `/` | Pousada em Viçosa do Ceará \| Quinta dos Laranjais Chalés | pousada em Viçosa do Ceará |
| `/chales` | Chalés em Viçosa do Ceará \| Quinta dos Laranjais | chalés em Viçosa do Ceará |
| `/chales/laranja-da-terra` | Chalé Laranja da Terra em Viçosa do Ceará \| Quinta dos Laranjais | chalé com jacuzzi, casal |
| `/chales/laranja-lima` | Chalé Laranja Lima em Viçosa do Ceará \| Quinta dos Laranjais | chalé para família |
| `/chales/tangerina` | Chalé Tangerina em Viçosa do Ceará \| Quinta dos Laranjais | chalé para grupos |
| `/chales/beija-flor` | Chalé Beija-flor em Viçosa do Ceará \| Quinta dos Laranjais | chalé para casal |
| `/chales/bromelia` | Chalé Bromélia em Viçosa do Ceará \| Quinta dos Laranjais | chalé para casal |
| `/como-chegar` | Como chegar em Viçosa do Ceará \| Quinta dos Laranjais | como chegar em Viçosa do Ceará |
| `/o-que-fazer-em-vicosa-do-ceara` | O que fazer em Viçosa do Ceará \| Guia da Quinta dos Laranjais | o que fazer em Viçosa do Ceará |
| `/perguntas-frequentes` | Perguntas frequentes \| Quinta dos Laranjais Chalés | dúvidas antes de reservar |
| `/experiencias` | Experiências na Serra da Ibiapaba \| Quinta dos Laranjais | Serra da Ibiapaba |
| `/gastronomia` | Restaurante em Viçosa do Ceará: Flor de Laranjeira | restaurante em Viçosa do Ceará |
| `/contato` | Contato e reservas \| Quinta dos Laranjais Chalés | reserva, WhatsApp |
| `/guia` + 2 rascunhos | Guia da Serra da Ibiapaba | **noindex** até você revisar |

- **Um único `<h1>` por página.** Na home, o `<h1>` agora contém "Pousada em Viçosa do Ceará" e a frase de abertura, sem mudar o visual aprovado.
- **Links internos descritivos.**
  - O nome de cada chalé na home leva à página do chalé; o resto do card continua abrindo o modal.
  - A FAQ da home leva à página completa.
  - O rodapé leva a Chalés, Como chegar, O que fazer e Perguntas frequentes.
- **NAP igual em todo o site.** "Sítio Tabatinga, S/N, Zona Rural · Viçosa do Ceará – CE, 62300-000 · +55 (88) 99927-9960" aparece no rodapé e no JSON-LD. A fonte única é `SiteConfig.business`.
- **WhatsApp em todas as páginas**, com uma mensagem própria para cada uma.
- **Mapa sem custo de carregamento.** `/como-chegar` usa uma imagem e os botões Google Maps e Waze. O mapa interativo (MapLibre) continua na home.
- **Distâncias.** As de `/como-chegar` foram calculadas pelo Geoapify e arredondadas, com aviso de "aproximadas". Confira o item 3.

### Etapa 5: imagens
As páginas novas usam as fotos WebP já otimizadas, com `srcset`, `width`/`height`, `loading="lazy"` abaixo da dobra, `fetchpriority="high"` na foto do topo e `alt` descritivo. Um teste confere `alt`, largura e altura em todas as imagens do site.

### Etapas 6 e 7: velocidade e acessibilidade
Medição com Lighthouse 13, perfil celular, no site publicado:

| Página | Antes (desemp./acess./boas práticas/SEO) | Depois | LCP depois | CLS |
|---|---|---|---|---|
| Home | 74 / 100 / 100 / 100 | 70 / 100 / 100 / 100 | 1,5 s | 0 |
| Experiências | 99 / 100 / 100 / 100 | 98 / 100 / 100 / 100 | 1,7 s | 0 |
| Contato | 100 / 100 / 100 / 100 | 79 / 100 / 100 / 100 | 1,1 s | 0 |
| Chalé Laranja da Terra | — (não existia) | 99 / 96 / 100 / 100 | 1,8 s | 0 |
| Chalés | — | 99 / 100 / 100 / 100 | 1,9 s | 0 |
| Como chegar | — | 95 / 96 / 100 / 100 | 1,7 s | 0 |
| O que fazer | — | 97 / 96 / 100 / 100 | 2,2 s | 0 |
| Perguntas frequentes | — | 98 / 96 / 100 / 100 | 1,6 s | 0 |

**Como ler esses números:**
- **Home e Contato oscilam entre medições.** O JavaScript dessas páginas não mudou neste trabalho. A diferença vem do tempo de bloqueio (TBT), que varia com a carga da máquina: a home deu 1.150 ms na primeira medição e 1.740 ms na segunda.
- **A home é a página mais pesada.** Ela carrega mapa, carrossel, calendário e galeria. Reduzir esse JavaScript é a próxima melhoria de velocidade (item 5).
- **O 96 de acessibilidade é falso positivo.** O Lighthouse rola a página e mede o cabeçalho no meio da troca de cores (0,25 s). Na tela, o menu branco sempre fica sobre a foto ou já está marrom.
- **Nenhum rastreador foi adicionado** (Google Analytics, Meta Pixel etc.), como você pediu.

### Etapa 8: verificação
- `npm test`: 518 testes, 513 passando, 5 ignorados (precisam de navegador ou credenciais), 0 falhas.
- O teste novo `tests/seo-pages.test.js` confere:
  - título e descrição únicos e no tamanho certo;
  - canônica e um `<h1>` por página;
  - JSON-LD válido e NAP no rodapé;
  - links e imagens internos;
  - sitemap igual às páginas indexáveis;
  - redirecionamento do vercel.app;
  - páginas novas servidas pelo servidor local.
- Conferido no navegador, no computador e no celular.

---

## 2. Como manter

- **Mudar texto de chalé, FAQ, rotas ou guia:** edite `scripts/page-content.cjs` e rode `node scripts/generate-pages.cjs`. Não edite as páginas geradas à mão.
- **Publicar um rascunho do guia:** em `scripts/page-content.cjs`, tire `draft: true` do post e rode o gerador. A página ganha canônica, sai do `noindex` e entra no sitemap.
- **Depois de cada deploy com páginas alteradas:** rode `node scripts/indexnow.cjs` (ou `--all`).

---

## 3. TODO_DONO: o que só você pode responder

1. **Formas de pagamento** (Pix, cartão, parcelamento?) e **política de cancelamento**. Entram na FAQ e no JSON-LD (`paymentAccepted`).
2. **Crianças:** idade mínima, se pagam e se há berço. Entra na FAQ.
3. **Banheira ou jacuzzi:** a página Experiências diz que todos os chalés têm banheira natural, mas os dados dos chalés só mostram jacuzzi no Laranja Lima, no Laranja da Terra e no Tangerina. Qual é o certo para Beija-flor e Bromélia?
4. **Rascunhos do guia** (`/guia/melhor-epoca-para-visitar-vicosa-do-ceara` e `/guia/roteiro-de-3-dias-na-serra-da-ibiapaba`): revisar o texto e confirmar:
   - meses de chuva e de frio;
   - datas de festas da cidade;
   - tempo até Ubajara.
   
   Os pontos estão marcados com `TODO_DONO` no código.
5. **Distâncias de `/como-chegar`:** confirmar os tempos de Fortaleza (350 km, ~4h30), Teresina (300 km, ~3h40) e Sobral (125 km, ~1h35). Confirmar também se o trecho final de ~500 m é de terra.
6. **Terceira distância do mapa da home:** `js/location.js` ainda tem `[PREENCHER]` (lugar e tempo).
7. **Páginas de Privacidade e Termos:** os links do rodapé ainda não levam a lugar nenhum.
8. **Códigos de verificação do Google e do Bing:** só são necessários se você não usar a verificação por DNS.

---

## 4. Depois do deploy: passo a passo

### Google Search Console
**Feito em 2026-12-19:** propriedade **Prefixo do URL** `https://quintadoslaranjaischales.com.br/`, verificada pela meta tag `google-site-verification` no `<head>` do `index.html` (não remover a tag), e `sitemap.xml` enviado (13 páginas). Os passos abaixo continuam valendo se um dia quiser a propriedade **Domínio** (cobre www e http também). Falta só o passo 4.

1. Acesse search.google.com/search-console, clique em **Adicionar propriedade** e escolha **Domínio**: `quintadoslaranjaischales.com.br`.
2. Copie o registro TXT que o Google mostrar e adicione no DNS do domínio (no Registro.br ou no painel da Vercel, onde o DNS estiver). Clique em **Verificar**.
3. Em **Sitemaps**, envie `https://quintadoslaranjaischales.com.br/sitemap.xml`.
4. Em **Inspeção de URL**, peça a indexação da home, de `/chales` e de cada `/chales/<nome>`.
5. Daqui a 1–2 semanas, confira **Páginas** (o que foi indexado) e **Desempenho** (buscas que trazem visitas).

### Bing Webmaster Tools
**Feito em 2026-12-19:** site adicionado à mão (`https://quintadoslaranjaischales.com.br/`), verificado pela meta tag `msvalidate.01` no `<head>` do `index.html` (não remover a tag), e `sitemap.xml` enviado.

1. Acesse bing.com/webmasters e entre com a conta Microsoft.
2. Use **Importar do Google Search Console**: ele copia o site e o sitemap.
3. O IndexNow já está ativo. Ao mudar páginas, rode `node scripts/indexnow.cjs`.

### Perfil da Empresa no Google (o que mais traz reservas locais)
- Nome **exatamente** "Quinta dos Laranjais Chalés".
- Mesmo endereço e telefone do site.
- Categoria principal **Pousada**.
- Site `https://quintadoslaranjaischales.com.br`.
- Horário de atendimento, fotos novas de cada chalé, e atributos de pets e café da manhã.

---

## 5. Recomendações fora do site

1. **Avaliações reais no Google:** depois do check-out, envie pelo WhatsApp o link para avaliar (no Perfil da Empresa: *Pedir avaliações*). Responda todas as avaliações. Não ofereça nada em troca, porque o Google proíbe.
2. **Nome, endereço e telefone iguais em todo lugar:** Airbnb, Booking (se usar), TripAdvisor, Instagram e Facebook, se um dia criar. Use o mesmo formato do rodapé do site.
3. **Instagram:** coloque o site na bio e use "Viçosa do Ceará" e "Serra da Ibiapaba" nas legendas e na localização dos posts.
4. **Parcerias locais:** peça a guias, agências de Ubajara/Tianguá e à secretaria de turismo de Viçosa um link para o site. Links de sites da região pesam muito.
5. **Conteúdo:** publique os dois rascunhos do guia e um texto novo por mês sobre a região (festas, trilhas, cachoeiras, onde comer). São buscas de quem está planejando a viagem.
6. **Velocidade da home:** o próximo passo técnico é adiar ainda mais o JavaScript da home (mapa, calendário, galeria) para baixar o TBT.
7. **Experiências no celular:** a página já fica cerca de 17px mais larga que a tela, com a capa e o cabeçalho passando da borda. O problema existia antes deste trabalho e vale corrigir.
