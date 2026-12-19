# Relatório de GEO: Quinta dos Laranjais Chalés

GEO = fazer com que ChatGPT, Google (AI Overviews e AI Mode), Gemini, Perplexity, Copilot e Claude encontrem, entendam e **citem com link** a Quinta dos Laranjais.
Base: o trabalho de SEO de 19/12/2026 (`docs/SEO-RELATORIO.md`, D038). Este relatório só cobre o que o GEO acrescentou.
Atualizado em 19/12/2026.

---

## 1. O que foi feito, por etapa

### Etapa 1: acesso dos robôs de IA
- **`robots.txt`** com um grupo por tipo de robô, todos liberados e com `Disallow: /api/` (funções internas):

| Grupo | Robôs | O que libera |
|---|---|---|
| Buscadores | `Googlebot`, `Bingbot`, `Applebot`, `DuckDuckBot` | Índice usado pelo Google AI Overviews/AI Mode e pelo Copilot (Bing). |
| Busca e consulta de IAs | `OAI-SearchBot`, `ChatGPT-User`, `Claude-SearchBot`, `Claude-User`, `PerplexityBot`, `Perplexity-User`, `DuckAssistBot`, `MistralAI-User`, `meta-externalfetcher` | A Quinta aparece nas respostas, com link. |
| Treinamento | `GPTBot`, `ClaudeBot`, `Google-Extended`, `Applebot-Extended`, `CCBot`, `meta-externalagent` | Os modelos aprendem sobre a Quinta. Deixei permitido. |
| Os demais | `*` | Site liberado. |

- **Removidos** `anthropic-ai` e `Claude-Web` (obsoletos; nunca estiveram no arquivo).
- **Como bloquear só o treinamento**, se um dia preferir: no grupo "Robôs de treinamento", troque `Allow: /` por `Disallow: /`. Isso não afeta a busca nem as respostas com link.
- **Teste com `curl`** em 19/12/2026 (site publicado, antes desta entrega): 200 para `OAI-SearchBot`, `ChatGPT-User`, `Claude-SearchBot`, `Claude-User`, `PerplexityBot`, `Perplexity-User`, `GPTBot`, `ClaudeBot`, `Googlebot`, `bingbot` e `Google-Extended`, em ~0,3 s, 75 KB, sem CAPTCHA nem banner de cookies. Depois do deploy, repita o `curl` com esses user-agents.
- **Hospedagem:** Vercel, sem Cloudflare. Pelo `curl` nada bloqueia robôs de IA. Mas só o painel mostra regras de firewall: **confira em Vercel → projeto → Firewall → regras e "Bot Protection"/"AI Bots"** e deixe desligado qualquer bloqueio de robôs de IA. Não dá para ver isso de fora.
- **Sitemap e IndexNow:** já existiam (SEO). O sitemap agora tem 15 páginas.

### Etapa 2: HTML legível por máquinas
- O site é estático: todo o conteúdo já chega no HTML, sem JavaScript. Mantido.
- `header`/`main`/`section`/`article`/`footer`, um `h1` por página e `alt` nas fotos: já existiam e continuam cobertos por teste.
- **Novas tabelas HTML reais:**
  - `/chales`: comparação dos 5 chalés (pessoas, camas, indicado para, jacuzzi, área gourmet, frigobar, pets).
  - `/informacoes-e-politicas` e `/reservas`: horários, café, pets, estacionamento, restaurante, atendimento.

### Etapa 3: conteúdo para ser citado
| Item | Situação |
|---|---|
| Bloco "Em resumo" na home | Feito, logo depois dos destaques: onde fica, 4 km do centro, quantos chalés e para quem, o que está incluso, check-in/out e como reservar. Só fatos que o site já publicava. |
| `/informacoes-e-politicas` | **Nova.** Check-in/out, café, pets, crianças, capacidade, estacionamento, Wi-Fi, fogueira, restaurante, atendimento, pagamento/cancelamento (remete ao WhatsApp, ver TODO_DONO). |
| `/como-chegar` | Já existia. Ganhou "Atualizado em". |
| FAQ | **15 → 23 perguntas**, resposta direta na primeira frase. Novas: distância do centro, carro, WhatsApp × site, casal e família, grupo grande, cidade e estado, Ubajara e Tianguá, fim de semana, frio e melhor época. |
| "Atualizado em" | Visível em FAQ, políticas, reservas, como chegar e o que fazer. |
| Guia "O que fazer" e roteiro de 3 dias | Já existem; o roteiro e "melhor época" seguem como **rascunho `noindex`** até você revisar (item 3 da seção 3). |
| Página "Sobre" com a história | **Não criada.** `/sobre` já é o endereço curto de compartilhamento da home (D037) e não há dados da história nem dos anfitriões. Falta o texto (TODO_DONO). |

### Etapa 4: entidade bem definida
- **NAP:** continua vindo de uma fonte única (`SiteConfig.business`) no rodapé e no JSON-LD.
- **`LodgingBusiness`** (`@id` `/#pousada`) com `alternateName`, `geo`, `hasMap`, `priceRange`, `checkinTime`, `checkoutTime`, `amenityFeature`, `petsAllowed`, `numberOfRooms`, `image`, `logo`, `sameAs`.
- **Novo:** `containedInPlace` agora é Viçosa do Ceará → **Serra da Ibiapaba** → Ceará, e há `potentialAction` `ReserveAction`.
- **Novo:** meta tags `geo.region` (`BR-CE`), `geo.placename`, `geo.position` e `ICBM` em todas as páginas públicas.
- **`Accommodation` por chalé** ligado ao `@id` da pousada, e `WebSite` ligado por `@id`: já existiam.
- **`Organization` separado: não criei de propósito.** `LodgingBusiness` já é uma `Organization`; um segundo nó duplicaria a entidade.
- **Sem `aggregateRating`:** as notas são do Airbnb.
- **Divergência a verificar:** a home mostra "Nota 5,0 · 35 avaliações" e o TODO antigo cita outros números (300+/200+). Confira no Airbnb e use o mesmo número em todo lugar.

### Etapa 5: pronto para agentes que reservam
- **`/reservas`** nova, com: busca de datas, link `wa.me` com mensagem pré-preenchida, motor oficial de reservas, telefone em texto, passos e condições resumidas.
- `ReserveAction` no JSON-LD da home (alvo `/reservas`) e da própria página.
- Os botões e links têm texto claro e aviso "abre em nova aba" para leitores de tela.
- **Falta o e-mail** (TODO_DONO).

### Etapa 6: `llms.txt`
Criado em `/llms.txt` (Markdown, formato llmstxt.org): descrição, resumo e links. Sem `llms-full.txt`. O Google diz que não usa o arquivo; custo baixo.

### Etapa 7: medição
- **Não adicionei nenhum rastreador.** O site não tem analytics.
- Se ligar GA4/Plausible um dia, crie um canal para as origens `chatgpt.com`, `chat.openai.com`, `perplexity.ai`, `copilot.microsoft.com`, `gemini.google.com`, `claude.ai`.
- **Logs de robôs:** na Vercel, o painel **Logs** (ou **Observability → Bots**, conforme o plano) filtra por user-agent: procure `OAI-SearchBot`, `Claude-SearchBot`, `PerplexityBot`.
- Perguntas de teste e tabela: seção 4.

### Etapa 8: verificação
- `npm test`: 527 testes, 522 passando, 5 ignorados (precisam de navegador ou credenciais), 0 falhas.
- Teste novo `tests/geo.test.js` confere: meta tags geográficas, resumo da home, FAQ de 15 a 25 perguntas com `FAQPage` igual à tela, "Atualizado em", páginas novas no sitemap, tabela comparativa, hierarquia e `ReserveAction` no JSON-LD, `llms.txt` só com links do sitemap.
- Teste novo no `site-seo.test.js`: o `robots.txt` lista cada robô de IA e não tem entradas obsoletas.

---

## 2. Como manter
- **Mudar fatos, FAQ, políticas ou textos:** edite `scripts/page-content.cjs`, **atualize `updated`** (a data do "Atualizado em") e rode `node scripts/generate-pages.cjs`.
- **Depois de cada deploy:** `node scripts/indexnow.cjs` (ou `--all`).
- **A home** (`index.html`) é editada à mão, inclusive o bloco "Em resumo" e as meta tags geográficas. Se mudar capacidade, horário ou comodidades, ajuste lá também.

---

## 3. TODO_DONO: o que só você pode responder
1. **Pagamento, sinal e cancelamento** (Pix, cartão, parcelamento, regra de cancelamento). Hoje a página diz que é combinado na reserva. Quando responder, vira linha própria e `paymentAccepted` no JSON-LD.
2. **Crianças:** idade, se pagam, berço.
3. **Jacuzzi/banheira:** a página Experiências diz que todos os chalés têm banheira natural, mas os dados só mostram jacuzzi no Laranja Lima, Laranja da Terra e Tangerina. A tabela de `/chales` segue os dados dos chalés.
4. **E-mail de contato** (entra em `/reservas` e no JSON-LD).
5. **História da Quinta** e dos anfitriões, origem dos nomes cítricos: para a página "Sobre" (hoje a home tem só o texto curto).
6. **Clima:** meses de frio e de chuva (resposta da FAQ e rascunho "Melhor época").
7. **Revisar os 2 rascunhos do guia** e publicar (tirar `draft: true`).
8. **Distâncias de `/como-chegar`** (Fortaleza 350 km/4h30, Teresina 300 km/3h40, Sobral 125 km/1h35) e se os últimos 500 m são de terra.
9. **Acessibilidade e regras de silêncio**, se quiser que apareçam.
10. **Perfis em Booking/TripAdvisor:** se existirem, passe os links para entrarem no `sameAs`.
11. **Firewall da Vercel:** conferir que não há bloqueio de robôs de IA (seção 1, etapa 1).

---

## 4. Teste mensal: 20 perguntas e tabela

Faça as perguntas em ChatGPT (com busca), Gemini, Google AI Mode, Perplexity, Copilot e Claude (com busca). Em **cada** uma, anote: apareceu? foi citada com link? a informação estava correta?

**10 sem o nome da pousada**
1. Onde ficar em Viçosa do Ceará?
2. Pousada com chalé na Serra da Ibiapaba.
3. Lugar tranquilo e fresco no Ceará para um fim de semana.
4. Pousada que aceita pet em Viçosa do Ceará.
5. Chalé romântico para casal perto de Ubajara e Tianguá.
6. Pousada com café da manhã e fogueira na serra do Ceará.
7. Hospedagem para família com 5 pessoas em Viçosa do Ceará.
8. O que fazer em Viçosa do Ceará e onde se hospedar?
9. Como chegar em Viçosa do Ceará saindo de Fortaleza?
10. Pousada com jacuzzi e vista para as montanhas na Ibiapaba.

**10 com o nome da pousada**
11. Quinta dos Laranjais Chalés fica onde?
12. A Quinta dos Laranjais em Viçosa do Ceará aceita pets?
13. Qual o horário de check-in e check-out da Quinta dos Laranjais?
14. A Quinta dos Laranjais serve café da manhã?
15. Quantas pessoas cabem em cada chalé da Quinta dos Laranjais?
16. Como reservar um chalé na Quinta dos Laranjais?
17. Qual a distância da Quinta dos Laranjais até o centro de Viçosa do Ceará?
18. A Quinta dos Laranjais tem restaurante?
19. Qual chalé da Quinta dos Laranjais é melhor para casal?
20. A Quinta dos Laranjais é boa? O que dizem os hóspedes?

**Tabela (copie uma por mês)**

| # | Pergunta | Assistente | Apareceu? (S/N) | Citada com link? (S/N) | Informação correta? (S/N/parcial) | Observação |
|---|---|---|---|---|---|---|
| 1 | | | | | | |

Dicas: use janela anônima, anote a data e, quando a informação vier errada, descubra a fonte que a IA citou: é lá que precisa corrigir.

---

## 5. Ações fora do site que mais pesam em GEO
1. **Perfil da Empresa no Google completo:** categoria principal Pousada, fotos novas de cada chalé, horários, atributos (pets, café da manhã, estacionamento), link do site, perguntas e respostas. O Google AI Mode e o Gemini leem esse perfil.
2. **Avaliações reais** no Google (e Booking/TripAdvisor, se existirem), pedidas ao fim da estadia, e **responder todas**. Nada em troca.
3. **Mesmos dados em todos os perfis** (Airbnb, Instagram, Google, Facebook, Booking): nome "Quinta dos Laranjais Chalés", endereço "Sítio Tabatinga, S/N, Zona Rural, Viçosa do Ceará – CE, 62300-000" e telefone +55 88 99927-9960.
4. **Menções em sites de terceiros:** Secretaria de Turismo de Viçosa do Ceará, portais de turismo do Ceará, guias da Serra da Ibiapaba, blogs e perfis de viagem, imprensa regional. As IAs dão muito peso ao que outros sites dizem sobre o negócio.
5. **Instagram e Google com posts recentes** mostrando chalés, café da manhã e a região; use "Viçosa do Ceará" e "Serra da Ibiapaba" nas legendas.
