# Inclusão dos chalés Beija-flor e Bromélia

## Objetivo

Ampliar o catálogo público da Quinta dos Laranjais de três para cinco chalés, adicionando Chalé Beija-flor e Chalé Bromélia a todos os fluxos já existentes: apresentação na página inicial, detalhes, galeria, busca por capacidade, recomendações e redirecionamento parametrizado ao Airbnb.

A expansão deve preservar a arquitetura HTML, CSS e JavaScript vanilla, o funcionamento em `file://`, a acessibilidade dos diálogos e galerias e o comportamento atual dos três chalés existentes.

## Dados dos novos chalés

### Chalé Beija-flor

- Chave interna: `beija-flor`.
- Capacidade máxima: 3 hóspedes, sem contar bebês conforme a regra vigente.
- Capacidade para animais: 2, seguindo o modelo do Laranja da Terra.
- Airbnb: `https://www.airbnb.com.br/rooms/1706240776584966660`.
- Descrição: “O Chalé Beija-flor é ideal para casal que busca uma proposta mais intimista e exclusiva. Você não vai querer sair desse lugar charmoso e único.”
- Hospedagem informada pelo anúncio: 1 quarto, 1 cama e 1 banheiro privado.

### Chalé Bromélia

- Chave interna: `bromelia`, sem acento para uso técnico.
- Capacidade máxima: 3 hóspedes, sem contar bebês conforme a regra vigente.
- Capacidade para animais: 2, seguindo o modelo do Laranja da Terra.
- Airbnb: `https://www.airbnb.com.br/rooms/1706122426531594159`.
- Descrição: “O Chalé Bromélia é ideal para casal que busca uma proposta mais intimista e exclusiva. Reúne bom gosto e conforto para dias inesquecíveis. Você não vai querer sair desse lugar charmoso e único.”
- Hospedagem informada pelo anúncio: 1 quarto, 1 cama e 1 banheiro privado.

Os dois chalés herdam a apresentação e a estrutura editorial do Laranja da Terra. A comodidade “Jacuzzi rústica externa” será removida e substituída por “Frigobar”. Não serão inventadas notas ou quantidades de avaliações; ambos serão identificados como “Novo”.

## Arquitetura de dados

`chalet-data.js` continuará sendo a fonte central de capacidade, comodidades, fatos, descrição, narrativa e URL do Airbnb. Os dois registros terão as mesmas propriedades públicas dos chalés existentes, com estado editorial que permita à interface diferenciar uma acomodação nova de uma acomodação com avaliações.

`booking-search.js` deixará de depender de uma lista fixa com três chaves e passará a ordenar explicitamente os cinco chalés. A filtragem continuará usando as regras existentes de capacidade e animais. As URLs de reserva continuarão sendo montadas por `buildReservationUrl`, com check-in, check-out, adultos, crianças, bebês e animais.

## Fotos e galerias

As imagens fornecidas nas pastas `Fotos Chalé Beija-flor` e `Fotos Chalé Bromélia` serão incorporadas a pastas normalizadas em `assets/`, com nomes sem espaços, acentos ou identificadores opacos. Imagens grandes serão convertidas para WebP ou AVIF quando isso reduzir o peso sem perda visual perceptível. Dimensões serão registradas nos dados para evitar layout shift.

Cada galeria terá, conforme os arquivos disponíveis:

1. Exterior;
2. Quarto;
3. Banheiro completo;
4. Sala de estar, quando houver fotografia própria;
5. Área de jantar compartilhada;
6. Jardim compartilhado.

As áreas compartilhadas usarão o acervo compartilhado já aprovado no projeto, sem duplicação física desnecessária. Capas horizontais serão escolhidas entre as imagens marcadas como “Imagem principal”. Textos alternativos descreverão o ambiente visível e identificarão o chalé quando necessário.

## Página inicial

A home receberá dois novos cards com a mesma hierarquia e os mesmos controles dos cards existentes. A grade de cinco elementos será equilibrada da seguinte forma:

- desktop amplo: três cards na primeira linha e dois cards centralizados na segunda;
- tablet: duas colunas, com o quinto card centralizado;
- mobile: uma coluna, mantendo largura, espaçamento e áreas de toque vigentes.

Os novos cards exibirão capacidade, quarto/cama, Wi-Fi e ação “Ver detalhes”. A área de avaliação exibirá “Novo” em uma apresentação compatível com a identidade visual, sem estrela ou número fictício.

O rodapé incluirá links para abrir os detalhes dos dois novos chalés.

## Detalhes e reserva

O diálogo compartilhado continuará sendo preenchido por `chalet-details.js`. Ele deverá:

- mostrar descrições, fatos e comodidades específicas;
- exibir “Novo” no lugar da contagem de avaliações para os novos registros;
- limitar adultos e crianças a três hóspedes;
- abrir a experiência de reserva mobile existente;
- preservar calendário, hóspedes, foco, Escape, Tab e retorno entre camadas;
- direcionar ao anúncio correto no Airbnb com todos os parâmetros selecionados.

A galeria continuará usando `chalet-gallery.js` e receberá os novos conjuntos por `chalet-gallery-data.js`, incluindo gestos e navegação atuais no mobile.

## Página de busca

Os novos chalés participarão da lista de opções compatíveis e incompatíveis. Para até três hóspedes, poderão ser recomendados conforme a ordem editorial definida no catálogo. Para quatro ou cinco hóspedes, serão excluídos com a mesma justificativa de capacidade já usada pelo sistema.

Os cards de resultado usarão a capa e a galeria do respectivo chalé, abrirão os detalhes corretos e construirão a URL do Airbnb usando o estado atual da pesquisa.

## Desempenho e cache

- Usar imagens responsivas e formatos otimizados nas capas da home.
- Manter `loading="lazy"`, `decoding="async"`, `width` e `height`.
- Não carregar o script incorporado do widget Airbnb; somente usar as URLs dos anúncios, como faz a arquitetura atual.
- Atualizar as versões dos CSS e JavaScript alterados diretamente nos HTMLs para invalidar o cache da Vercel.

## Testes e validação

Serão adicionados testes que comprovem:

- presença dos cinco registros no catálogo;
- capacidades e URLs corretas dos novos chalés;
- ausência da jacuzzi e presença do frigobar;
- participação na busca e exclusão acima da capacidade;
- propagação de datas e hóspedes para cada URL Airbnb;
- existência e integridade das galerias;
- presença dos cinco cards e links do rodapé;
- grade responsiva de cinco cards;
- tratamento do estado “Novo” sem avaliações fictícias.

Depois dos testes automatizados, a home, os detalhes, a galeria e a busca serão inspecionados visualmente em desktop e mobile. A suíte completa `node --test *.test.js` deverá terminar sem falhas antes da publicação.

## Fora do escopo

- Integração de disponibilidade real por iCal.
- Mudança das regras ou dos conteúdos dos três chalés existentes.
- Incorporação do widget visual do Airbnb.
- Criação de páginas independentes por chalé.
