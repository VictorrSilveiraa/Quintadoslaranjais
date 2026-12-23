# TODO.md — Quinta dos Laranjais

Última reconstrução de contexto: 2026-10-05.

## P0 — Preservar o estado antes de continuar

- [ ] Na máquina do usuário, criar um **commit/checkpoint ou branch de segurança** antes de grandes alterações, depois de revisar o `git status`.
- [ ] Não executar reset/clean automático: o snapshot atual tem muito trabalho pós-commit.
- [ ] Confirmar que o projeto abre com `node serve-lan.cjs` e registrar visualmente a home, busca e experiências antes de mudanças estruturais.

## P0 — Resolver o estado da suíte de testes

**Resolvido** — em 2026-12-18 a suíte está em 493 testes, 488 passando, 5 ignorados e 0 falhas (`npm test`). Itens abaixo mantidos como histórico.

- [ ] Revisar `location-section.test.js` — expectativa do Waze:
  - teste exige a URL do Waze dentro de `location.js`;
  - implementação atual mantém o link diretamente no modal de `index.html`;
  - decidir se o teste deve procurar no HTML ou se existe motivo real para centralizar a URL no controlador.
- [ ] Revisar `location-section.test.js` — largura do planejador:
  - teste procura `max-width: min(280px, calc(100vw - 32px))`;
  - CSS atual usa dimensões de 250px/278px em contextos distintos;
  - preservar o layout visual aprovado e atualizar teste se a mudança foi intencional.
- [ ] Após decisão, voltar a `node --test *.test.js` com 193/193.

## P0 — Corrigir dados provisórios antes de publicação

- [ ] Validar **número oficial de avaliações** no Airbnb.
- [ ] Validar **nota média oficial**.
- [ ] Unificar os dados apresentados:
  - home/destaques: atualmente “Nota 5,0” + “Mais de 300 avaliações”;
  - seção reviews/dados: atualmente “Mais de 200” + `4,98 / 5,0` e comentário “RESUMO PROVISÓRIO”.
- [ ] Não alterar os 12 depoimentos/nomes/chalés durante essa correção.

## P0 — Finalizar dados de localização

- [ ] Substituir o item `"[PREENCHER]"` em `location.js` por dado real ou remover o item se ele não tiver utilidade.
- [x] Coordenadas finais confirmadas: `-3.6013724855798226, -41.07232604232787`.
- [ ] Validar texto “4 km do centro” e “Parque Nacional de Ubajara · cerca de 1h”.
- [ ] Validar links Google Maps e Waze no dispositivo móvel.

## P0 — Geoapify em produção

- [ ] A chave de `location-config.js` é pública/client-side por natureza, mas deve ser **restrita aos domínios oficiais** e aos hosts de desenvolvimento necessários no painel do Geoapify.
- [x] Padronizar o ambiente local em `http://localhost:8765` e registrar a origem exigida em `site-config.js` e `LOCAL_DEVELOPMENT.md`.
- [ ] Aplicar ou confirmar no painel do Geoapify a origem de desenvolvimento `http://localhost:8765`.
  - Verificação de 2026-10-07: `localhost:8766` retorna 200; `localhost:8765` retorna 401. A restrição externa ainda precisa ser atualizada.
- [ ] Verificar quota/plano antes de publicação.
- [ ] Confirmar que ausência/erro de chave mantém o fallback e não quebra a seção.

## P1 — Disponibilidade real dos chalés via Hospedin

Substitui o plano iCal abaixo (histórico). Ver D026 em `DECISIONS.md` e `AVAILABILITY_README.md`.

- [ ] Configurar `HOSPEDIN_CLIENT_ID`/`HOSPEDIN_CLIENT_SECRET` em `.env.local` e rodar `node scripts/hospedin-check.cjs`.
- [ ] Preencher `hospedin-places.js` com a UH de cada chalé, depois de comparar com o painel.
- [ ] Configurar as mesmas variáveis na Vercel e apagar `ICAL_URL_*`.
- [x] Pedir ao suporte do Hospedin a liberação dos webhooks de reserva (liberados; opcionais. Para usar, falta criar o endpoint no site e o admin configurá-lo em Minha conta › Integrações › Webhooks). Só avisam reservas: não trazem venda fechada nem mínimo de diárias.
- [ ] **2026-12-23: suporte do Hospedin confirmou que o Tarifário novo é uma segunda tabela.** Só a API (`/prices`) e o PMS a leem; Airbnb, Booking e motor continuam lendo o Gestor da Hotel Link. Está vazio (preço 0, sem fechamentos nem mínimo de diárias) e nenhum endpoint traz as regras do Gestor. **Não ligar o site ao `/prices`** enquanto as regras não estiverem cadastradas lá e mantidas iguais nos dois lugares: hoje ele mostraria tudo aberto a R$ 0. Falta decidir de onde o site lê as regras de venda.
- [ ] (histórico) **2026-12-22: Tarifário novo e webhooks liberados pelo Hospedin.** `/api/v3/prices` responde 200, mas as 5 categorias só têm a “Tarifa Padrão” com preço 0 e nenhuma regra; o motor continua com as tarifas antigas (“Tarifa Chalé …”, R$ 600–750). Falta o proprietário cadastrar preços e regras no Tarifário novo antes de o site ler dali.
- [ ] (histórico) **Aguardando o proprietário ativar o “Tarifário novo” no Hospedin** (decidido em 2026-12-19: esperar, sem ponte com o Airbnb). Depois, ler `GET /api/v3/prices` (`stop_sell`, `restrictions.min_nights`, chegada/saída fechadas) e aplicar no calendário e na busca. Divergências conferidas em 2026-12-19, todas regras do tarifário que `/availabilities` não traz:
  - venda fechada de 01/02/2027 em diante (Airbnb e motor recusam; site mostra livre);
  - mínimo de diárias por data (fins de semana 2, Carnaval 05–09/02 com 4, 26/12 no Beija-flor com 3), que deixa noites soltas inúteis: Lima 27/12, Bromélia 09/01, Beija-flor 10/01.

## Histórico — Disponibilidade real dos chalés via Airbnb/iCal

**Bloqueio externo:** receber do anfitrião o link `.ics` de cada anúncio.

- [ ] Obter feed iCal de Laranja Lima.
- [ ] Obter feed iCal de Laranja da Terra.
- [ ] Obter feed iCal de Chalé Tangerina.
- [ ] Criar parser/normalizador de períodos ocupados.
- [ ] Verificar o intervalo inteiro de check-in/check-out, não apenas as datas de ponta.
- [ ] Combinar ocupação real com `capacity`/`petCapacity`.
- [ ] Definir estratégia de cache/atualização dos feeds.
- [ ] Manter aviso de confirmação final no Airbnb, pois sincronização iCal não é instantânea.
- [ ] Gerar link Airbnb com `check_in`, `check_out`, `adults`, `children`, `infants`, `pets` como já ocorre.
- [ ] Adicionar testes para datas ocupadas, virada de mês/ano, estadias parcialmente conflitantes e feeds indisponíveis.

### Enquanto iCal não existe

- [ ] Considerar substituir “chalé disponível” por linguagem de **compatibilidade** para evitar inferir disponibilidade real, ou manter a nota de confirmação no Airbnb com destaque suficiente.

## P1 — Consolidar dados/arquivos duplicados

Existem pares idênticos na raiz e em `assets/`:

- `reviews-data.js` ↔ `assets/reviews-data.js`
- `reviews-carousel-model.js` ↔ `assets/reviews-carousel-model.js`
- `reviews-carousel.js` ↔ `assets/reviews-carousel.js`
- `reviews.css` ↔ `assets/reviews.css`
- `search-loading.js` ↔ `assets/search-loading.js`
- `search-loading.css` ↔ `assets/search-loading.css`

- [ ] Mapear quais testes/referências usam cada caminho.
- [ ] Escolher uma fonte canônica.
- [ ] Atualizar HTML/testes.
- [ ] Remover duplicatas somente depois de 193/193 e smoke test visual.

## P1 — Revisar `DEV_PLACEHOLDERS`

- [ ] Avaliar mudar `DEV_PLACEHOLDERS` para `false` antes de produção.
- [ ] Hoje todos os ambientes cadastrados dos cinco chalés possuem fotos; placeholders não parecem necessários em produção.

## P1 — Revisar linguagem e dados dos chalés

Valores atuais no código:

- Laranja Lima: 5 hóspedes, 2 pets;
- Laranja da Terra: 3 hóspedes, 2 pets;
- Tangerina: 5 hóspedes, 2 pets.

- [ ] Confirmar capacidades reais com o anfitrião antes da publicação.
- [ ] Confirmar descrições de camas/colchonete/rede.
- [ ] Confirmar comodidades por chalé.
- [ ] Confirmar se jacuzzi, fogueira e café da manhã têm as mesmas condições nos três anúncios.
- [ ] Não usar números de rascunhos antigos como correção automática.

## P1 — Revisão visual e funcional completa

Desktop:

- [ ] 1440px — home completa.
- [ ] barra de reserva no hero e durante morph/dock.
- [ ] modais de datas/hóspedes.
- [ ] cards dos 5 chalés.
- [ ] modal de detalhes + galeria + lightbox.
- [ ] experiências.
- [ ] reviews com autoplay, drag, pause e modal Airbnb.
- [ ] localização + rota + fullscreen + fallback.
- [ ] busca com 1, 2, 3 e 0 resultados compatíveis.

Mobile:

- [ ] 375px/390px — menu e header.
- [ ] booking dock compacto/expandido.
- [ ] calendário e hóspedes sem overflow horizontal.
- [ ] modal do chalé.
- [ ] galeria por toque.
- [ ] cards/resultados.
- [ ] reviews drag/swipe.
- [ ] mapa, planner de rota e resumo sem cobrir controles.

Acessibilidade:

- [ ] navegação só por teclado;
- [ ] Escape em todos os diálogos;
- [ ] retorno de foco;
- [ ] Tab preso apenas quando modal está aberto;
- [ ] reduced motion;
- [ ] labels/aria-live corretos.

## P2 — Escopo de conteúdo da home ainda ausente ou futuro

Itens já solicitados em fases anteriores, mas não presentes como seção completa na home atual:

- [ ] “Fale com quem cuida” / contato do anfitrião;
- [ ] CTA WhatsApp;
- [ ] FAQ;
- [ ] footer completo da home;
- [ ] Galeria como item de navegação dedicado;
- [ ] Contato como item ativo de navegação.

**Nota:** esses itens constam do histórico de produto, mas podem ter sido adiados deliberadamente. Antes de implementar, conferir a prioridade atual do usuário.

## P2 — Host/contact bar (se voltar ao escopo)

Direção já explorada:

- card do anfitrião Kaique;
- badge Superhost;
- stats de avaliações/nota/tempo hospedando;
- resposta em até 1 hora / taxa de resposta;
- botão WhatsApp;
- link Airbnb;
- versão desktop horizontal e versão mobile vertical.

Não inserir números antigos de mockup sem validar dados atuais.

## P2 — Performance/publicação

- [ ] Rodar Lighthouse em mobile e desktop.
- [ ] Conferir peso total das imagens e hero LCP.
- [ ] Confirmar que imagens abaixo da dobra usam lazy load.
- [ ] Revisar cache-busting `?v=` depois de mudanças finais.
- [ ] Verificar fontes Google e eventual estratégia de self-host somente se necessário.
- [ ] Verificar disponibilidade do OpenFreeMap/Geoapify/Open-Meteo em produção.
- [ ] Testar fallback local do MapLibre.
- [ ] Validar links Airbnb em ambiente publicado.

## P2 — Git/repositório

- [ ] Revisar os 67 arquivos marcados como removidos no working tree e confirmar que são substituições intencionais por assets otimizados.
- [ ] Commitar o estado pós-02/10 em mudanças lógicas menores, se ainda for possível separar com segurança.
- [ ] Adicionar/ajustar `.gitignore` apenas após verificar o que é material do projeto.
- [ ] Não commitar segredos privados; chaves públicas de browser devem ter restrição por domínio/quota.
