# Busca: recomendação por preço e reserva pelo motor próprio

Data: 2026-12-18 · Aprovado por Victor nesta data.

## Intenção

Quem busca datas e hóspedes na página inicial deve receber a indicação do melhor chalé — ou da melhor combinação de chalés quando o grupo não cabe em um só — pelo menor valor, com uma frase clara. A reserva final deixa de ir para o Airbnb e passa a ir para o motor de reservas próprio (HotelLink, integrado ao Hospedin), mantendo a opção do WhatsApp com desconto.

## Objetivos

- Ordenar opções por: atende todo o grupo → menor valor estimado da estadia → menos camas sobrando.
- Mostrar combinação quando nenhum chalé sozinho atende, ou quando ela sai mais barata que o chalé único.
- Frase de recomendação legível, ex.: "Nenhum chalé recebe 6 pessoas sozinho, mas Bromélia e Beija-flor, lado a lado, acomodam todo o grupo pelo menor valor: a partir de R$ 1.200 por noite." Distribuição sugerida (3 + 3) abaixo.
- Mostrar "a partir de R$ X por noite" (preço de referência para 2 adultos), sempre com a ressalva de que o valor final aparece na reserva online.
- Pop-up de reserva: "Reservar online" (motor, com datas/adultos/crianças/nº de chalés preenchidos) + WhatsApp. Sem Airbnb.

## Não objetivos

- Não afirmar disponibilidade além do que o Hospedin já informa.
- Não calcular valor exato (pessoas extras, temporada): a API de preços do Hospedin responde 403 ("Tarifário novo" não ativo). Fica preparado para trocar a fonte depois.
- Não embutir o widget da HotelLink (o site já tem barra de busca própria).
- Não mexer na página por chalé além do destino do botão de reserva.

## Restrições encontradas

- Motor: `https://book.securebookings.net/roomrate?id=c3976656-ec5c-1793557467-467d-83cc-fd8a140be930&lang=br`.
  Parâmetros conferidos no navegador: `check_in` / `check_out` no formato `15 Jan 2027` (mês em inglês abreviado; ISO é ignorado), `filter_adult`, `filter_child` (3–12 anos), `filter_room`. Também aceita `promocode`. Não há parâmetro para pré-selecionar um chalé: o motor lista os chalés livres e o hóspede escolhe; permite vários chalés no mesmo carrinho.
- Bebês e pets não existem no motor: não vão no link.
- Preços de referência lidos no motor em 2026-12-18 (por noite, 2 adultos, café incluso): Bromélia R$ 600, Beija-flor R$ 600, Laranja da Terra R$ 680, Laranja Lima R$ 750, Tangerina R$ 750.

## Abordagens consideradas

1. **Preços de referência no site (escolhida)** — valores do motor em `chalet-data.js`, usados para ordenar e exibir "a partir de". Simples, funciona hoje; exige atualização manual se o tarifário mudar.
2. **API `/api/v3/prices` do Hospedin** — valor exato por grupo e estadia. Melhor fonte, mas bloqueada até o dono ativar o Tarifário novo. O desenho deixa o preço num único ponto para trocar depois.
3. **Ler preços do endpoint interno da HotelLink** — não oficial e frágil. Descartada.

## Decisões do builder

- Preço em centavos por chalé (`referenceNightly`), com `guestsIncluded: 2`.
- Combinações de 2 e 3 chalés; descarta combinações com chalé sobrando (já existente) e limita a 3 opções exibidas.
- Textos em pt-BR seguindo DESIGN.md; sem alterar capacidades.
