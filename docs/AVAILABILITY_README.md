# Calendários e disponibilidade (Hospedin)

O site continua estático. As rotas `/api/availability` e `/api/blocked-dates` são funções Node da Vercel que consultam o PMS **Hospedin**. O Hospedin centraliza Airbnb, Booking e o motor de reservas próprio, então uma reserva feita em qualquer canal bloqueia a data no site.

O navegador nunca fala com o Hospedin. Ele recebe apenas as noites ocupadas de cada chalé, sem nenhum dado de hóspede.

## Como funciona

1. `hospedin-client.js` troca `HOSPEDIN_CLIENT_ID` e `HOSPEDIN_CLIENT_SECRET` por um token Bearer (`POST /api/v3/authentication/access_tokens`, válido por 1 hora). O token fica só na memória do servidor e é renovado 5 minutos antes de vencer ou após um `401`.
2. `availability-service.js` consulta `GET /api/v3/availabilities?place_id=…` para cada chalé: de hoje até 15 meses à frente, mais 7 dias de margem, em janelas de até 365 noites.
3. As noites com `availability: 0`, ou ausentes na resposta, viram períodos ocupados. O snapshot fica na loja **Vercel Blob privada** (`availability/<chalé>.json`). Em desenvolvimento, fica na memória.
4. `availability-core.js` e `availability-api.js` usam esses períodos na busca e no calendário, como antes.

O vínculo entre chalé e UH do Hospedin fica em `hospedin-places.js`. Esses IDs não são segredos, mas um chalé sem UH fica sempre como **não confirmado**.

## Atualização e falhas

- Um snapshot é reutilizado por **5 minutos**. A primeira consulta depois disso busca o Hospedin de novo; se ele falhar, o snapshot anterior continua valendo.
- Depois de **1 hora** sem sincronização bem-sucedida, o chalé deixa de ser apresentado como livre e a interface orienta a confirmar pelo WhatsApp.
- Sem snapshot válido, ou com snapshot de outra UH, de outra versão ou que não cubra os 15 meses, o estado é indeterminado. Snapshots antigos do iCal são descartados automaticamente.
- Falhas de rede e tempo esgotado são repetidas uma vez. `401`/`403`/`429` não são repetidos, para não gastar a cota da conta (120 consultas por minuto, compartilhada com todas as integrações do Hospedin).
- Os logs registram só o chalé, a duração e o código do erro. Nunca registram token, credenciais ou dados de reserva.

## Configuração

### 1. Credenciais no Hospedin

No painel do Hospedin: **Minha conta › Integrações › Nova integração**, com permissão **Somente leitura**. O `client_id` e o `client_secret` aparecem uma única vez. Se a secret vazar, use **Regenerar credenciais**: a anterior deixa de valer na hora.

### 2. Teste local

1. Crie `.env.local` na raiz do projeto, a partir de `.env.example`, com `HOSPEDIN_CLIENT_ID` e `HOSPEDIN_CLIENT_SECRET`. O arquivo é ignorado pelo Git.
2. Rode `node scripts/hospedin-check.cjs`. O script lista as UHs e mostra as noites ocupadas dos próximos 60 dias (`node scripts/hospedin-check.cjs 120` para mais). Compare com o calendário do painel do Hospedin.
3. Preencha `hospedin-places.js` com o `place_id` de cada chalé e rode o script de novo: a coluna "chalé no site" deve mostrar o vínculo.
4. Rode `npm test` e `npm run dev`. Em `http://localhost:8765/`, confira o calendário de cada chalé e uma busca em datas que você sabe estarem ocupadas.

### 3. Produção (Vercel)

1. Em *Project Settings → Environment Variables*, crie `HOSPEDIN_CLIENT_ID` e `HOSPEDIN_CLIENT_SECRET` (Production e Preview), marcadas como **Sensitive**.
2. Apague as variáveis antigas `ICAL_URL_*`.
3. Confirme que a loja **Blob privada** continua conectada (`BLOB_READ_WRITE_TOKEN`). Sem ela, a produção fica com disponibilidade indeterminada.
4. Faça a implantação. Os snapshots antigos do iCal são substituídos na primeira consulta.

Para forçar uma nova leitura antes dos 5 minutos, exclua `availability/<id>.json` da loja Blob. Os IDs são `lima`, `terra`, `tangerina`, `beija-flor` e `bromelia`.

## Próximo passo opcional: webhooks

O Hospedin pode avisar por `POST` quando uma reserva é criada, alterada, cancelada ou excluída, com assinatura HMAC no header `X-Hospedin-Signature`. O recurso já foi liberado na conta; falta criar o endpoint no site e o admin configurá-lo em Minha conta › Integrações › Webhooks. Com ele, o site poderia apagar o snapshot na hora em vez de esperar até 5 minutos. A documentação está em https://pms.hospedin.com/api/v3/docs/webhooks.

O preço exibido na busca é de referência (`referenceNightly` em `chalet-data.js`). O valor final é confirmado no motor de reservas próprio ou pelo WhatsApp. Uma combinação de chalés é reservada de uma vez no motor (`filter_room` com o número de chalés). Ver D027 em `DECISIONS.md`.

## Disponibilidade x regras de venda

`GET /api/v3/availabilities` informa só se a UH está ocupada. Regras do tarifário (venda fechada, mínimo de noites, preço não cadastrado) não entram nela, então o motor pode recusar datas que o site mostra como livres. A API `GET /api/v3/prices` responde desde 2026-12-22, mas lê só o “Tarifário novo”, que está vazio (preço 0, tudo aberto). Airbnb, Booking e motor seguem o Gestor da Hotel Link, cujas regras nenhum endpoint do Hospedin traz (confirmado pelo suporte em 2026-12-23). Não use `/prices` no site enquanto as duas tabelas não estiverem iguais.
