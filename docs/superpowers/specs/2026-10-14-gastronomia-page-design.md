# Página de Gastronomia — Design e especificação

**Data:** 2026-10-14  
**Projeto:** Quinta dos Laranjais  
**Página:** `gastronomia.html`

## 1. Objetivo

Criar uma página independente para o restaurante Flor de Laranjeira, capaz de apresentar a atmosfera do espaço, explicar o funcionamento das reservas e conduzir o visitante ao WhatsApp. A experiência deve parecer parte natural do site da Quinta dos Laranjais: editorial, acolhedora, sofisticada e direta.

A página deve funcionar igualmente bem para hóspedes, visitantes externos, usuários no desktop e usuários no celular. O conteúdo não promete confirmação automática: o atendimento pelo WhatsApp conclui a solicitação e informa o valor antecipado aplicável ao grupo.

## 2. Direção visual aprovada

A composição será editorial e intimista, com a fotografia como elemento principal e blocos de informação claros. A página alternará superfícies em papel, fotografia quente e marrom profundo, usando os tokens, fontes e geometrias definidos em `DESIGN.md`.

- Cormorant leve nos títulos editoriais.
- Montserrat nos textos, horários, rótulos e ações.
- Marrom principal e profundo nas áreas estruturais.
- Terracota em pequenos marcadores e detalhes.
- Off-white como fundo predominante.
- Botões retos, em caixa alta e com tracking amplo.
- Sombras discretas e nenhum excesso de cards ou ornamentos.
- Movimento curto por opacidade e deslocamento leve, respeitando `prefers-reduced-motion`.

## 3. Estrutura da página

### 3.1 Cabeçalho

O cabeçalho reutilizará o padrão compartilhado do site. O item **Gastronomia** apontará para `gastronomia.html` e ficará ativo nessa página. O item **Experiências** continuará apontando para `experiencias.html`.

No topo da hero, o cabeçalho será transparente e passará ao estado sólido conforme o usuário entra no conteúdo. O menu mobile continuará em tela inteira, com foco contido, fechamento por Escape e retorno de foco.

### 3.2 Hero

A hero apresentará o restaurante em uma fotografia ampla, com tratamento de contraste localizado para preservar o ambiente e a leitura. O conteúdo terá:

- assinatura pequena: “RESTAURANTE DA QUINTA”;
- logo Flor de Laranjeira;
- frase curta: “Uma noite para saborear sem pressa.”;
- CTA principal: “Reservar uma mesa”.

No desktop, a imagem `Fotos do Restaurante/IMG_0137.JPG.jpeg` será a candidata principal pelo enquadramento horizontal do salão, luminárias e atmosfera noturna. No mobile, será usada uma derivação vertical de uma fotografia do conjunto `IMG_0124`, `IMG_0126` ou `IMG_0133`, escolhida após os testes de enquadramento. A imagem mobile não será apenas o recorte automático da versão desktop.

### 3.3 Apresentação do restaurante

Uma composição assimétrica mostrará a logo do Flor de Laranjeira ao lado do texto institucional:

> Restaurante intimista e romântico, com luz baixa, lareira, vinhos e gastronomia artesanal, ideal para momentos inesquecíveis.

O texto será dividido em parágrafos curtos, sem ampliar ou inventar atributos. Uma fotografia de mesa preparada ou da lareira complementará a seção.

### 3.4 Atmosfera

Uma faixa editorial combinará três aspectos reais do espaço:

1. luz baixa e ambiente intimista;
2. lareira e acolhimento;
3. vinhos e mesas preparadas para ocasiões especiais.

As imagens candidatas são `IMG_0133.JPG.jpeg`, `IMG_0138.JPG.jpeg`, `IMG_6512.JPG.jpeg`, `IMG_6529.JPG.jpeg` e `IMG_8422.JPG.jpeg`. A composição usará no máximo três fotografias simultâneas no desktop e uma sequência vertical no mobile, evitando uma grade genérica.

### 3.5 Gastronomia artesanal

Os pratos terão uma seção própria, com uma fotografia principal e duas imagens complementares. As candidatas são:

- `IMG_6347.JPG.jpeg`, pela luz de vela e contexto de mesa;
- `IMG_6352.JPG.jpeg`, pela apresentação individual do prato;
- `IMG_6346.JPG.jpeg` ou `IMG_6348.JPG.jpeg`, pelo detalhe e variedade de enquadramento.

O texto falará somente em gastronomia artesanal e cuidado no preparo. Não serão adicionados nomes de pratos, ingredientes, preços ou cardápio sem dados fornecidos pelo restaurante.

### 3.6 Funcionamento e reservas

Um bloco informativo de leitura imediata mostrará:

- funcionamento de terça-feira a domingo e feriados;
- almoço das 12h às 15h;
- jantar das 18h às 22h;
- atendimento mediante reserva para visitantes externos;
- hóspedes da pousada dispensados da exigência de reserva antecipada;
- solicitação com data, horário e quantidade de pessoas;
- pagamento antecipado, cujo valor varia conforme a quantidade de pessoas e é informado no atendimento.

A redação deixará claro que o CTA inicia o atendimento, sem sugerir confirmação automática da mesa.

### 3.7 Conversão

O CTA abrirá o WhatsApp oficial já usado pelo site:

`https://wa.me/5588999279960`

A mensagem pré-preenchida pedirá reserva no Flor de Laranjeira e deixará campos textuais para data, horário e quantidade de pessoas. O link abrirá em nova aba, com `rel="noopener noreferrer"` e nome acessível explícito.

Haverá três pontos de conversão coerentes:

1. CTA na hero;
2. CTA ao lado das regras de reserva;
3. CTA final após a narrativa fotográfica.

No mobile, um CTA flutuante compacto aparecerá depois que o CTA da hero sair da área visível e desaparecerá quando o menu estiver aberto ou quando o CTA final estiver visível. O comportamento respeitará área segura, teclado, movimento reduzido e hierarquia de camadas.

### 3.8 Rodapé

O rodapé editorial compartilhado será reutilizado. O link “Restaurante Flor de Laranjeira” apontará para `gastronomia.html` em todas as páginas.

## 4. Página de Experiências

O módulo atual do Flor de Laranjeira será preservado como uma prévia curta. Ele manterá uma fotografia, a logo, uma descrição breve e um CTA “Conhecer o restaurante”, direcionando para `gastronomia.html`.

O módulo deixará de concentrar regras de reserva e conteúdo detalhado. A navegação ativa da página de Experiências não mudará durante a rolagem desse convite.

## 5. Navegação e catálogo de páginas

Todos os links de navegação principal, menu mobile e rodapés serão atualizados de `experiencias.html#gastronomia` para `gastronomia.html`.

`site-config.js` incluirá `gastronomia.html` no catálogo de páginas oficiais para manter servidor local, validação de origem e testes de assets consistentes.

## 6. Imagens e performance

Os arquivos originais das pastas `Foto dos pratos` e `Fotos do Restaurante` permanecerão intocados. Os derivados serão gravados em `assets/gastronomia/` com nomes semânticos.

Cada fotografia selecionada terá apenas as variantes necessárias ao uso real:

- AVIF quando a relação qualidade/compatibilidade for vantajosa;
- WebP como fonte principal e fallback;
- larguras responsivas adequadas ao slot, normalmente entre 480, 768, 960, 1440 e 1920 px;
- recortes separados para hero desktop e mobile;
- qualidade ajustada por inspeção visual, sem ampliar arquivos menores;
- `width` e `height` declarados para evitar mudança de layout;
- `loading="eager"`, `fetchpriority="high"` e `decoding="async"` apenas na imagem principal;
- `loading="lazy"` e `decoding="async"` nas imagens abaixo da dobra.

A logo existente `assets/experiencias/gastronomia/flor-de-laranjeira-logo.webp` será reutilizada se sua resolução for adequada à apresentação final. Ela não será redesenhada.

## 7. Responsividade

### Desktop

- hero ampla com conteúdo alinhado à malha principal;
- alternância entre texto e fotografia para criar ritmo;
- no máximo três imagens simultâneas em qualquer composição;
- bloco de horários e reserva organizado em duas áreas, sem aparência de formulário genérico;
- CTA final com bastante respiro.

### Mobile

- hero com enquadramento vertical próprio e altura baseada no viewport estável;
- logo e frase legíveis sem cobrir o foco principal da fotografia;
- conteúdo em fluxo vertical, com títulos menores e espaçamento editorial;
- horários facilmente escaneáveis;
- imagens com proporções variadas, sem carrossel obrigatório;
- CTA flutuante centralizado, com bordas retas e ocultação durante o menu;
- ausência de rolagem horizontal e de saltos durante o carregamento.

## 8. Acessibilidade

- uma única hierarquia de `h1`, seguida por títulos de seção em ordem;
- `alt` descritivo e específico para cada imagem;
- contraste mínimo preservado sobre fotografias;
- foco visível em todos os links e botões;
- navegação completa por teclado;
- estados do menu e CTA flutuante expostos por atributos acessíveis;
- movimento reduzido sem animações de entrada;
- links externos identificados no nome acessível.

## 9. SEO e metadados

A página terá título e descrição próprios. O JSON-LD usará o tipo `Restaurant`, limitado a informações confirmadas: nome, relação com a Quinta, endereço já publicado, URL, imagem, dias, horários e aceitação de reservas. Não serão inventados cardápio, faixa de preço, telefone diferente, avaliações ou culinária específica.

## 10. Arquivos previstos

- novo `gastronomia.html`;
- novo `gastronomia.css`;
- novo `gastronomia-page.js` apenas para comportamentos próprios que não existam nos módulos compartilhados;
- novos derivados em `assets/gastronomia/`;
- ajustes localizados em `index.html`, `experiencias.html`, `busca.html`, `contato.html`, `site-config.js` e módulos de navegação quando necessário;
- testes novos para estrutura, conteúdo, links, CTA, assets, responsividade e performance;
- atualizações de testes existentes cujas expectativas apontem para o antigo `#gastronomia`.

## 11. Critérios de aceite

1. Gastronomia abre uma página independente em todos os menus e rodapés.
2. A página contém a logo Flor de Laranjeira e todas as informações fornecidas.
3. O CTA abre o WhatsApp oficial com mensagem específica de reserva.
4. A página de Experiências apresenta somente um convite para a nova página.
5. As imagens são otimizadas, responsivas e não causam mudança perceptível de layout.
6. Desktop e mobile mantêm a identidade visual da Quinta e não apresentam rolagem horizontal.
7. Menu, foco, movimento reduzido e CTA flutuante preservam a acessibilidade existente.
8. O servidor local entrega a nova página e todos os assets declarados.
9. A suíte completa de testes termina sem falhas.
10. A página é inspecionada visualmente em viewport desktop e mobile antes da publicação.
