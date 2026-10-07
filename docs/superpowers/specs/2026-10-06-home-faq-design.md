# FAQ da home — desenho aprovado

## Objetivo

Adicionar uma seção de Perguntas Frequentes logo depois de Localização na home da Quinta dos Laranjais. Ela reduz dúvidas antes da reserva, mantém o visitante na página e encaminha perguntas remanescentes ao WhatsApp.

## Composição

- A seção usa `id="faq"`, fundo `--color-surface` e o mesmo alinhamento lateral das seções editoriais.
- O cabeçalho reúne o label `TEM ALGUMA DÚVIDA?`, o destaque em Cormorant itálico `nós temos a resposta` e o texto auxiliar alinhado à direita no desktop.
- A área principal é um grid com imagem/carrossel em cerca de 40% e FAQ em cerca de 60%.
- A coluna visual recebe três fotos fornecidas pelo usuário, indicador discreto e a frase `« Aqui, o tempo desacelera. Só falta você chegar. »`.
- A lista de FAQ contém as sete perguntas e respostas fornecidas, em linhas com bordas neutras finas e controles circulares de seta.

## Interação e acessibilidade

- Cada item usa um `button` que ocupa a linha inteira, com `aria-expanded` e `aria-controls`.
- A resposta tem `role="region"` e `aria-labelledby` apontando para o botão que a controla.
- Só uma resposta permanece aberta; o estado inicial deixa todas fechadas.
- A expansão usa uma grade de `0fr` para `1fr`, com entrada de opacidade e deslocamento curto no conteúdo da resposta. `prefers-reduced-motion` remove transições longas.
- O carrossel avança a cada três segundos. Pausa em hover, foco, documento oculto e fora da viewport. A troca segue para a direita e reinicia sem uma transição de retorno perceptível.
- A ativação da seção por `IntersectionObserver` revela cabeçalho, imagem, itens em cascata e frase final uma única vez. O carrossel só inicia depois da revelação visual.

## Responsividade

- Desktop: duas colunas, imagem em proporção vertical próxima de 4:5.
- Até tablet: uma coluna. Cabeçalho e texto auxiliar ficam antes do carrossel; FAQ vem em seguida e a frase encerra a seção.
- Mobile: carrossel em 4:3, perguntas com área de toque de pelo menos 44px, sem rolagem horizontal.

## Arquivos e dados

- `index.html`: markup da seção, JSON-LD FAQPage, folhas e script da FAQ.
- `faq.css`: estilo isolado por classes `faq-*`.
- `faq.js`: acordeão, carrossel e observadores.
- `assets/faq/`: as três imagens fornecidas, otimizadas em WebP quando houver conversor local disponível. O fallback será PNG otimizado se o ambiente não oferecer conversor.
- `faq.test.js`: cobre conteúdo, semântica, SEO, pausa do carrossel, estado exclusivo do acordeão, redução de movimento e integração da home.

## Conteúdo e links

O texto das sete perguntas e respostas é reproduzido exatamente como enviado. A palavra WhatsApp na última resposta aponta para `https://wa.me/5588999279960` com a mesma mensagem inicial usada na página de contato.

## Limites

Nenhuma seção existente será alterada. O item de navegação não será acrescentado nesta etapa; a âncora `#faq` fica disponível para futuras chamadas.
