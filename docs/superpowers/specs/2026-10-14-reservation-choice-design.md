# Escolha do canal de reserva — desenho aprovado

## Objetivo

Substituir os redirecionamentos imediatos para o Airbnb por uma escolha explícita entre reserva direta pelo WhatsApp e continuação pelo Airbnb. O fluxo deve preservar o chalé e todos os dados já selecionados, funcionar na busca, nos detalhes do chalé e no painel móvel, e manter a linguagem visual e os padrões de acessibilidade da Quinta dos Laranjais.

## Escopo

### Pontos de entrada convertidos

- Ação de reserva nos cards de resultados em `busca.js`.
- Envio do formulário de disponibilidade dentro do modal de detalhes em `chalet-details.js`.
- Envio do painel móvel no contexto de um chalé em `booking-mobile-experience.js` e `chalet-details.js`.

### Textos ajustados

- Ações que hoje dizem “Reservar no Airbnb” ou “RESERVAR NO AIRBNB” passam a dizer “Reservar”.
- O CTA dos rodapés também passa a dizer “Reservar”, mantendo o destino atual para a busca de hospedagem.
- Links editoriais de avaliações no Airbnb não fazem parte deste fluxo e permanecem inalterados.

## Arquitetura

Criar um componente compartilhado, carregado apenas nas páginas que oferecem uma reserva de chalé:

- `reservation-choice-model.js`: funções puras para normalizar o estado, formatar o resumo, compor a mensagem e gerar a URL do WhatsApp.
- `reservation-choice.js`: controla abertura, fechamento, foco, isolamento do fundo e atualização dos destinos.
- `reservation-choice.css`: apresentação responsiva do modal.
- `booking-shell.js`: fornece a marcação compartilhada do modal para preservar o funcionamento por `file://`.

A API global será pequena e explícita:

```js
window.ReservationChoice.open({
  chalet,
  state,
  airbnbUrl,
  returnFocus
});
```

`chalet-data.js` continua sendo a única fonte dos anúncios. `buildReservationUrl` continua responsável por transportar check-in, check-out e contagens para o Airbnb.

## Conteúdo e hierarquia visual

O modal usa fundo claro, tipografia Cormorant nos títulos, Montserrat nos controles, bordas retas, linhas discretas e a paleta já estabelecida.

### Cabeçalho

- Kicker: `ESCOLHA COMO RESERVAR`
- Título: `Como prefere continuar?`
- Resumo compacto com nome do chalé, período e composição da viagem.
- Botão de fechar com nome acessível.

### Opção principal: WhatsApp

- Label: `RESERVA DIRETA`
- Título: `Reserve direto pelo WhatsApp`
- Texto: `Fale diretamente com a Quinta e aproveite um desconto especial na reserva.`
- CTA preenchido: `RESERVAR PELO WHATSAPP`

O texto não informa percentual, valor mínimo ou regra comercial que não tenha sido fornecida.

### Opção secundária: Airbnb

- Título: `Continuar pelo Airbnb`
- Texto: `Confira valores e finalize pelo anúncio oficial do chalé.`
- CTA contornado: `CONTINUAR PELO AIRBNB`

Somente esse CTA abre o anúncio externo. A URL preserva o chalé e os parâmetros de reserva já existentes.

## Mensagem do WhatsApp

Usar o número oficial já empregado no site: `5588999279960`.

Modelo:

```text
Olá! Gostaria de solicitar um orçamento para o [nome do chalé].

Check-in: [dd/mm/aaaa]
Check-out: [dd/mm/aaaa]
Adultos: [n]
Crianças: [n]
Bebês: [n]
Animais de estimação: [n]

Vi no site a condição especial para reserva direta pelo WhatsApp.
```

As linhas de crianças, bebês e animais são mantidas mesmo com valor zero para que a atendente receba o contexto completo. Datas são exibidas em português do Brasil. A mensagem é codificada com `URLSearchParams`/`encodeURIComponent`, sem montar uma query insegura por concatenação.

## Comportamento por origem

### Resultados de busca

O link direto vira um botão `Reservar`. O estado vem de `results.current`; o anúncio é construído com o chalé daquele card.

### Modal de detalhes no desktop

Depois da validação de datas e capacidade, o formulário abre a escolha de canal. O modal de detalhes permanece visualmente ao fundo e inerte. Ao fechar a escolha, o foco retorna ao botão `Reservar` dentro dos detalhes.

### Painel móvel

O botão passa a dizer `RESERVAR`. Depois da validação, o estado é capturado, o painel móvel encerra seu estado de interação e o modal de escolha é aberto. O fechamento da escolha devolve o foco a um controle válido do contexto do chalé, sem reabrir automaticamente o painel.

## Responsividade

### Desktop

- Modal central com largura máxima suficiente para duas opções.
- Bloco do WhatsApp com maior peso visual.
- Opções em duas colunas, com alinhamento e alturas coerentes.
- Conteúdo não depende da largura da seção de cards.

### Mobile

- Modal ocupa a largura disponível com margens laterais consistentes.
- Opções empilhadas, WhatsApp primeiro.
- CTAs ocupam toda a largura.
- Altura limitada pela viewport, rolagem interna quando necessária e respeito à área segura inferior.

## Acessibilidade e ciclo de vida

- `role="dialog"`, `aria-modal="true"`, `aria-labelledby` e `aria-describedby`.
- Foco inicial no título/primeiro CTA e contenção de Tab dentro do modal.
- Fechamento por Escape, botão e backdrop.
- Retorno do foco ao acionador quando ainda estiver no documento.
- Bloqueio de rolagem sem sobrescrever classes usadas pelos outros overlays.
- Isolamento do conteúdo ao fundo preservando estados `inert` já existentes; ao fechar, restaurar exatamente o estado anterior.
- Links externos usam `target="_blank"` e `rel="noopener noreferrer"`.
- O CTA do Airbnb deve ser um link real atualizado antes da exibição, evitando bloqueio de pop-up.
- Respeito a `prefers-reduced-motion` nas transições.

## Estados e falhas

- O modal só abre depois das validações existentes de datas e capacidade.
- Se faltar anúncio do chalé, a mensagem de erro atual permanece no formulário de origem.
- Se o estado vier incompleto por uma chamada futura, o resumo omite dados ausentes e a mensagem usa `A definir`, sem produzir `undefined`.
- O canal escolhido não altera nem duplica o estado global da barra de reservas.

## Verificação

- Testes unitários para mensagem e URL do WhatsApp com adultos, crianças, bebê e animal.
- Teste da formatação de datas e dos estados incompletos.
- Testes de integração por inspeção de fonte para garantir que os três pontos de entrada usem o componente compartilhado.
- Confirmação de que nenhum desses pontos ainda abre diretamente o Airbnb.
- Confirmação de que os links editoriais de avaliações permanecem intactos.
- Testes de marcação acessível, Escape, foco e restauração de `inert`.
- Verificação visual em 1440 px e 390/393 px.
- Execução de `node --test *.test.js` e do detector visual do Impeccable nos arquivos alterados.

