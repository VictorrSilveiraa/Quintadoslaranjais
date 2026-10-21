# Calendários e disponibilidade

O site continua estático. As rotas `/api/availability` e `/api/blocked-dates` são funções Node da Vercel; os calendários são lidos somente no servidor. Os links iCal contêm tokens privados e **não devem ser adicionados ao Git, ao HTML ou aos logs**.

## Configuração

1. Na Vercel, crie uma loja **Blob privada** e conecte-a ao projeto. Isso fornece `BLOB_READ_WRITE_TOKEN` para os ambientes escolhidos.
2. Em *Project Settings → Environment Variables*, configure os cinco `ICAL_URL_*` de `.env.example`, cada um com o link de exportação do anúncio correspondente. Configure produção e preview separadamente.
3. Faça uma nova implantação para disponibilizar as variáveis às funções. Na primeira consulta, cada feed será lido e seu snapshot ficará na loja privada.

Para desenvolvimento, copie `.env.example` para `.env.local`, preencha os links e execute `npm install` e `npm run dev`. O servidor local usa um snapshot em memória quando não há token Blob. `.env.local` e `node_modules/` estão ignorados pelo Git. Abrir páginas por `file://` ainda funciona, mas a disponibilidade aparece como indeterminada porque não há API local nessa origem.

## Atualização e falhas

Um snapshot válido é reutilizado por 15 minutos. A primeira visita após esse prazo tenta atualizar o feed; se o Airbnb falhar, o snapshot anterior permanece. Depois de 6 horas sem sincronização bem-sucedida, a API marca dados desatualizados e deixa de apresentar o chalé como livre; a interface orienta a confirmar pelo WhatsApp. Sem qualquer snapshot válido, o estado também é indeterminado. Correções no formato dos snapshots invalidam automaticamente as versões anteriores e forçam uma nova leitura.

Para forçar uma nova leitura antes dos 15 minutos, exclua `availability/<id>.json` da loja Blob privada no painel da Vercel; a próxima consulta busca o feed novamente. Para trocar um calendário, atualize apenas sua variável de ambiente, implante novamente e exclua o snapshot desse chalé. Os IDs são `lima`, `terra`, `tangerina`, `beija-flor` e `bromelia`.

O iCal é atualizado pelo Airbnb com atraso; preços e disponibilidade final são confirmados no anúncio. Cada chalé de uma combinação exige uma reserva separada.

## Cobertura dos calendários

Em 21/10/2026, a comparação dos anúncios públicos com a API do site encontrou noites bloqueadas no Airbnb e ausentes dos snapshots de Laranja Lima (30/10–01/11), Laranja da Terra (20/11–21/11) e Tangerina (31/10–01/11). Os snapshots constavam como recentes. A causa exata da diferença ainda precisa ser conferida na origem de cada calendário. Esses três chalés estão marcados com `calendarFeedVerified: false` no catálogo. A API ainda usa os bloqueios que chegam, mas trata as demais datas como **não confirmadas** e não cria uma opção de reserva direta com base nelas. Beija-flor e Bromélia continuam com o fluxo normal.

Para restaurar a indicação de disponibilidade, confira no painel do Airbnb de cada um dos três anúncios a origem desses bloqueios, a URL de exportação associada à variável correta e se a exportação passou a incluir os intervalos divergentes. Faça nova implantação e remova o snapshot antigo do chalé. Só altere `calendarFeedVerified` para `true` após comparar o feed atualizado com o calendário do anúncio, incluindo as datas acima e outras datas futuras. Um feed recente, por si só, não prova que a cobertura está completa.

## Verificação local

Execute `npm test` e visite `http://localhost:8765/`. Consulte, por exemplo, `/api/blocked-dates?from=2026-11-14&to=2026-11-20` com datas futuras válidas. As respostas nunca incluem o link iCal nem seu token.
