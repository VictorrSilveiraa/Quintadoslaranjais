(function attachChaletGalleryData(global) {
  // Troque para false quando quiser esconder cômodos que ainda não têm fotos.
  const DEV_PLACEHOLDERS = true;

  // Para adicionar fotos: preencha src e alt; width e height são opcionais e evitam ajustes após o carregamento.
  // A ordem dos cômodos e das fotos neste array é a ordem exibida no site.
  const galleries = {
    terra: [
      { id: 'exterior', titulo: 'Exterior', descricao: 'Lareira externa · Chuveiro externo · Extintor de incêndio · Limpeza disponível durante a estadia · Rede', fotos: [
        { src: 'assets/laranja-da-terra/exterior/fachada-banner.webp', alt: 'Chalé Laranja da Terra ao sol, com varanda e jardim tropical', width: 1672, height: 941 },
        { src: 'assets/laranja-da-terra/exterior/fachada-varanda.webp', alt: 'Fachada do chalé e varanda entre plantas e flores', width: 1600, height: 1068 },
        { src: 'assets/laranja-da-terra/exterior/fachada-jardim.avif', alt: 'Vista do chalé a partir do jardim, com espaço para fogueira em frente', width: 1920, height: 1282 },
        { src: 'assets/laranja-da-terra/exterior/fachada-vertical.webp', alt: 'Vista vertical da fachada e do jardim do chalé', width: 1068, height: 1600 },
        { src: 'assets/laranja-da-terra/exterior/fachada-entre-flores.webp', alt: 'Chalé visto entre as plantas floridas do jardim', width: 1068, height: 1600 },
        { src: 'assets/laranja-da-terra/exterior/varanda-samambaias.webp', alt: 'Varanda do chalé com samambaias e detalhes em madeira', width: 1600, height: 1068 },
        { src: 'assets/laranja-da-terra/exterior/varanda-detalhe.avif', alt: 'Detalhe vertical da varanda com plantas penduradas', width: 1920, height: 2876 },
        { src: 'assets/laranja-da-terra/exterior/placa-chale.webp', alt: 'Placa do Chalé Laranja da Terra junto à porta', width: 1068, height: 1600 },
        { src: 'assets/laranja-da-terra/exterior/porta-chale.webp', alt: 'Entrada do chalé iluminada pela luz do sol', width: 1600, height: 1068 },
        { src: 'assets/laranja-da-terra/exterior/rede-jardim.webp', alt: 'Rede estendida ao lado do chalé em meio ao jardim', width: 1600, height: 1068 },
        { src: 'assets/laranja-da-terra/exterior/redes-varanda.webp', alt: 'Redes e assentos na área externa do chalé', width: 1600, height: 1068 },
        { src: 'assets/laranja-da-terra/exterior/rede-vertical.webp', alt: 'Rede na varanda cercada por vegetação', width: 1068, height: 1600 },
        { src: 'assets/laranja-da-terra/exterior/descanso-na-rede.webp', alt: 'Momento de descanso na rede da área externa', width: 1068, height: 1600 },
        { src: 'assets/laranja-da-terra/exterior/vaso-varanda.webp', alt: 'Vaso e decoração rústica junto à varanda', width: 1068, height: 1600 },
        { src: 'assets/laranja-da-terra/exterior/detalhe-boas-vindas.webp', alt: 'Detalhe decorativo de boas-vindas na área externa', width: 1600, height: 1068 },
        { src: 'assets/laranja-da-terra/exterior/jardim-noite.webp', alt: 'Jardim do chalé iluminado à noite', width: 1600, height: 1200 },
        { src: 'assets/laranja-da-terra/exterior/fachada-fogueira-noite.webp', alt: 'Fachada do chalé à noite com fogueira acesa', width: 1200, height: 1600 }
      ] },
      { id: 'quintal', titulo: 'Quintal', descricao: 'Cadeira espreguiçadeira · Lareira externa', fotos: [
        { src: 'assets/laranja-da-terra/quintal/banheira-principal.webp', alt: 'Banheira ao ar livre com flores, cercada pelo jardim', width: 1600, height: 900 },
        { src: 'assets/laranja-da-terra/quintal/banheira-flores.webp', alt: 'Banheira com pétalas de flores e bebida preparada ao lado', width: 1920, height: 1282 },
        { src: 'assets/laranja-da-terra/quintal/banheira-bebida.webp', alt: 'Bebida junto à banheira decorada com flores', width: 1600, height: 1068 },
        { src: 'assets/laranja-da-terra/quintal/banheira-jardim.webp', alt: 'Banheira ao ar livre vista entre as flores do jardim', width: 1600, height: 1068 },
        { src: 'assets/laranja-da-terra/quintal/area-descanso.webp', alt: 'Duas cadeiras de madeira na área de descanso do quintal', width: 1600, height: 1068 },
        { src: 'assets/laranja-da-terra/quintal/frutas-bebida.webp', alt: 'Frutas e bebida servidas na área externa', width: 1920, height: 1282 },
        { src: 'assets/laranja-da-terra/quintal/frutas-banheira.webp', alt: 'Frutas e bebida em primeiro plano com a banheira ao fundo', width: 1920, height: 1282 },
        { src: 'assets/laranja-da-terra/quintal/bebida-banheira.webp', alt: 'Taça de bebida junto à banheira com flores', width: 1600, height: 1068 },
        { src: 'assets/laranja-da-terra/quintal/roupoes-jardim.webp', alt: 'Roupões brancos pendurados no jardim', width: 1068, height: 1600 },
        { src: 'assets/laranja-da-terra/quintal/roupao-detalhe.webp', alt: 'Detalhe de roupão branco na área externa', width: 1068, height: 1600 },
        { src: 'assets/laranja-da-terra/quintal/flor-tropical.webp', alt: 'Detalhe de flor tropical no quintal', width: 1068, height: 1600 }
      ] },
      { id: 'quarto', titulo: 'Quarto', descricao: 'Cama queen · Cama de solteiro · Ar-condicionado · Itens básicos · Cabides · Cobertores e travesseiros extras · Roupas de cama · TV', fotos: [
        { src: 'assets/laranja-da-terra/quarto/01.webp', alt: 'Vista ampla do quarto do Chalé Laranja da Terra com cama e teto de madeira inclinado', width: 1920, height: 1282 },
        { src: 'assets/laranja-da-terra/quarto/02.avif', alt: 'Cama e ar-condicionado no quarto do Chalé Laranja da Terra', width: 1440, height: 2157 },
        { src: 'assets/laranja-da-terra/quarto/03.avif', alt: 'Cama queen arrumada sob o teto inclinado do chalé', width: 1920, height: 1282 },
        { src: 'assets/laranja-da-terra/quarto/04.webp', alt: 'Detalhe dos travesseiros e almofadas sobre a cama', width: 1335, height: 2000 },
        { src: 'assets/laranja-da-terra/quarto/05.webp', alt: 'Smart TV, frigobar e bancada no quarto do chalé', width: 1920, height: 1282 },
        { src: 'assets/laranja-da-terra/quarto/06.webp', alt: 'Controles remotos e livros sobre a mesa de apoio do quarto', width: 1920, height: 1282 },
        { src: 'assets/laranja-da-terra/quarto/07.webp', alt: 'Frutas dispostas sobre a mesa do quarto', width: 1920, height: 1282 },
        { src: 'assets/laranja-da-terra/quarto/08.webp', alt: 'Janela de madeira e banco junto à entrada do quarto', width: 1335, height: 2000 },
        { src: 'assets/laranja-da-terra/quarto/09.webp', alt: 'Taças e utensílios preparados no chalé', width: 1335, height: 2000 },
        { src: 'assets/laranja-da-terra/quarto/10.avif', alt: 'Detalhe do tapete rendado no piso do quarto', width: 1440, height: 961 },
        { src: 'assets/laranja-da-terra/quarto/11.avif', alt: 'Outra vista do quarto com cama queen e iluminação aconchegante', width: 1920, height: 1282 }
      ] },
      { id: 'banheiro', titulo: 'Banheiro completo', descricao: 'Água quente · Condicionador · Sabonete para o corpo · Secador de cabelo · Xampu', fotos: [
        { src: 'assets/laranja-da-terra/banheiro/banheiro-principal.webp', alt: 'Vista ampla do banheiro com pia, chuveiro e vaso sanitário', width: 1600, height: 900 },
        { src: 'assets/laranja-da-terra/banheiro/vista-pia-chuveiro.avif', alt: 'Pia e área do chuveiro com azulejos decorativos', width: 1920, height: 1282 },
        { src: 'assets/laranja-da-terra/banheiro/vista-banheiro.webp', alt: 'Vista vertical do banheiro com espelho e vaso sanitário', width: 1068, height: 1600 },
        { src: 'assets/laranja-da-terra/banheiro/pia-azulejos.webp', alt: 'Pia branca diante dos azulejos decorativos do banheiro', width: 1600, height: 1068 },
        { src: 'assets/laranja-da-terra/banheiro/pia-flores.webp', alt: 'Pia do banheiro com flores tropicais sobre a bancada', width: 1068, height: 1600 },
        { src: 'assets/laranja-da-terra/banheiro/pia-vertical.webp', alt: 'Detalhe vertical da pia, espelho e flores do banheiro', width: 1068, height: 1600 },
        { src: 'assets/laranja-da-terra/banheiro/toalhas-amenidades.avif', alt: 'Toalhas e amenidades disponíveis no banheiro', width: 1920, height: 1282 },
        { src: 'assets/laranja-da-terra/banheiro/toalhas-vertical.webp', alt: 'Toalhas brancas acomodadas em uma cesta', width: 1068, height: 1600 },
        { src: 'assets/laranja-da-terra/banheiro/produtos-banho.webp', alt: 'Produtos de banho organizados em um nicho do chuveiro', width: 1600, height: 1068 },
        { src: 'assets/laranja-da-terra/banheiro/difusor.webp', alt: 'Difusor de aromas sobre a bancada do banheiro', width: 1600, height: 1068 },
        { src: 'assets/laranja-da-terra/banheiro/secador.webp', alt: 'Secador de cabelo disponível no banheiro', width: 1600, height: 1068 },
        { src: 'assets/laranja-da-terra/banheiro/janela.webp', alt: 'Janela de madeira do banheiro', width: 1600, height: 1068 }
      ] },
      { id: 'area-de-jantar', titulo: 'Área de jantar compartilhada', descricao: 'Mesa de jantar · Taças de vinho', fotos: [
        { src: 'assets/laranja-da-terra/area-de-jantar/mesa-principal.webp', alt: 'Mesa para dois na área de jantar compartilhada, com luminárias de fibra e iluminação acolhedora', width: 1448, height: 1086 },
        { src: 'assets/laranja-da-terra/area-de-jantar/coquetel-bar.webp', alt: 'Coquetel servido no balcão da área de jantar compartilhada', width: 1920, height: 1190 },
        { src: 'assets/laranja-da-terra/area-de-jantar/luminarias.webp', alt: 'Luminárias de fibra natural no teto da área de jantar compartilhada', width: 1440, height: 961 },
        { src: 'assets/laranja-da-terra/area-de-jantar/01.avif', alt: 'Mesa posta com toalha branca na área de jantar compartilhada', width: 1920, height: 1282 },
        { src: 'assets/laranja-da-terra/area-de-jantar/02.webp', alt: 'Salão de jantar compartilhado com mesas e luminárias de fibra natural', width: 1500, height: 2000 },
        { src: 'assets/laranja-da-terra/area-de-jantar/03.avif', alt: 'Prato servido à mesa na área de jantar compartilhada', width: 1440, height: 1920 },
        { src: 'assets/laranja-da-terra/area-de-jantar/04.webp', alt: 'Tábua de frios e frutas preparada para os hóspedes', width: 1500, height: 2000 },
        { src: 'assets/laranja-da-terra/area-de-jantar/05.webp', alt: 'Área externa compartilhada com lareira e assentos em meio ao jardim', width: 1920, height: 1282 },
        { src: 'assets/laranja-da-terra/area-de-jantar/06.webp', alt: 'Espaço de convivência com sofá e luminárias junto à área de jantar', width: 1335, height: 2000 },
        { src: 'assets/laranja-da-terra/area-de-jantar/07.avif', alt: 'Bebida servida no balcão da área de jantar compartilhada', width: 1440, height: 961 }
      ] },
      { id: 'jardim-frontal', titulo: 'Jardim frontal compartilhado', descricao: 'Entre plantas e vasos de barro, um convite para apreciar o verde com calma.', fotos: [
        { src: 'assets/laranja-da-terra/jardim-frontal/jardim-principal.webp', alt: 'Vista ampla do jardim com vasos de barro, área de convivência e montanhas ao fundo', width: 1534, height: 1025 },
        { src: 'assets/laranja-da-terra/jardim-frontal/patio-vasos.webp', alt: 'Pátio do jardim com vasos de barro e vegetação ao redor', width: 1600, height: 1068 },
        { src: 'assets/laranja-da-terra/jardim-frontal/patio-jardim.webp', alt: 'Vasos de barro no pátio em frente à área de convivência', width: 1600, height: 1068 },
        { src: 'assets/laranja-da-terra/jardim-frontal/rega-jardim.webp', alt: 'Jardim sendo regado com vegetação e área de convivência ao fundo', width: 1600, height: 1068 },
        { src: 'assets/laranja-da-terra/jardim-frontal/rega-planta.webp', alt: 'Cuidados com as plantas no jardim da Quinta dos Laranjais', width: 1600, height: 1068 },
        { src: 'assets/laranja-da-terra/jardim-frontal/rega-gramado.webp', alt: 'Rega do gramado e das plantas sob a luz do sol', width: 1600, height: 1068 },
        { src: 'assets/laranja-da-terra/jardim-frontal/rega-jardim-vertical.webp', alt: 'Vista vertical do jardim durante a rega das plantas', width: 1068, height: 1600 }
      ] }
    ],
    lima: [
      { id: "exterior", titulo: "Exterior", descricao: "Lareira externa · Extintor de incêndio · Limpeza disponível durante a estadia · Chuveiro externo · Rede", fotos: [
        { src: "assets/laranja-lima/exterior/01.webp", alt: "Fachada principal do Chalé Laranja Lima com redes e jardim", width: 1672, height: 941 },
        { src: "assets/laranja-lima/exterior/02.webp", alt: "Chalé Laranja Lima iluminado à noite, com fogueira acesa", width: 1448, height: 1086 },
        { src: "assets/laranja-lima/exterior/03.webp", alt: "Vista vertical da varanda com rede e plantas", width: 1335, height: 2000 },
        { src: "assets/laranja-lima/exterior/04.webp", alt: "Fachada do chalé entre flores e vegetação", width: 1920, height: 1282 },
        { src: "assets/laranja-lima/exterior/05.webp", alt: "Varanda com rede e vasos de plantas", width: 1920, height: 1282 },
        { src: "assets/laranja-lima/exterior/06.webp", alt: "Detalhe vertical da varanda e do telhado do chalé", width: 1335, height: 2000 },
        { src: "assets/laranja-lima/exterior/07.webp", alt: "Chalé Laranja Lima visto a partir do jardim", width: 1920, height: 1282 },
        { src: "assets/laranja-lima/exterior/08.webp", alt: "Varanda do chalé vista de lado", width: 1335, height: 2000 },
        { src: "assets/laranja-lima/exterior/09.webp", alt: "Rede vermelha estendida no jardim", width: 1920, height: 1282 },
        { src: "assets/laranja-lima/exterior/10.webp", alt: "Fachada do chalé e jardim com espaço para descanso", width: 1920, height: 1282 },
        { src: "assets/laranja-lima/exterior/11.webp", alt: "Fachada e gramado do chalé em vista vertical", width: 1335, height: 2000 },
        { src: "assets/laranja-lima/exterior/12.webp", alt: "Detalhe do telhado e da varanda de pedra", width: 1920, height: 1282 },
        { src: "assets/laranja-lima/exterior/13.webp", alt: "Placa do Chalé Laranja Lima junto à entrada", width: 1920, height: 1282 },
        { src: "assets/laranja-lima/exterior/14.webp", alt: "Porta de madeira do chalé", width: 1335, height: 2000 },
        { src: "assets/laranja-lima/exterior/15.webp", alt: "Detalhe vertical do telhado e das luzes externas", width: 1335, height: 2000 },
        { src: "assets/laranja-lima/exterior/16.webp", alt: "Flores e vegetação diante da fachada", width: 1920, height: 1282 },
        { src: "assets/laranja-lima/exterior/17.webp", alt: "Flores em primeiro plano no jardim do chalé", width: 1335, height: 2000 },
        { src: "assets/laranja-lima/exterior/18.webp", alt: "Cadeira no jardim sob a luz do sol", width: 1335, height: 2000 },
        { src: "assets/laranja-lima/exterior/19.webp", alt: "Flores tropicais na área externa", width: 1335, height: 2000 },
        { src: "assets/laranja-lima/exterior/20.webp", alt: "Frutas e flores junto à parede de pedra", width: 1335, height: 2000 },
        { src: "assets/laranja-lima/exterior/21.webp", alt: "Tigela de frutas decorada com flores", width: 1920, height: 1282 },
        { src: "assets/laranja-lima/exterior/22.webp", alt: "Detalhe floral do jardim", width: 1335, height: 2000 },
        { src: "assets/laranja-lima/exterior/23.webp", alt: "Cadeiras de madeira e frutas na área externa", width: 1920, height: 1282 }
      ] },
      { id: "quarto", titulo: "Quarto", descricao: "Cama king · Cama de solteiro · Colchão no chão · Rede · Ar-condicionado · Cabides · Cobertores e travesseiros extras · Roupas de cama · TV", fotos: [
        { src: "assets/laranja-lima/quarto/01.webp", alt: "Vista ampla do quarto do Chalé Laranja Lima com cama e acesso ao mezanino", width: 1672, height: 941 },
        { src: "assets/laranja-lima/quarto/02.webp", alt: "Vista superior do quarto e da área gourmet integrados", width: 1920, height: 1282 },
        { src: "assets/laranja-lima/quarto/03.webp", alt: "Luminária de mesa e decoração do quarto", width: 1335, height: 2000 },
        { src: "assets/laranja-lima/quarto/04.webp", alt: "Cama principal sob o teto inclinado do chalé", width: 1920, height: 1282 },
        { src: "assets/laranja-lima/quarto/05.webp", alt: "Outro ângulo do quarto com cama de casal", width: 1672, height: 941 },
        { src: "assets/laranja-lima/quarto/06.webp", alt: "Luminária pendente no teto de madeira", width: 1920, height: 1280 },
        { src: "assets/laranja-lima/quarto/07.webp", alt: "Cama junto à parede de madeira do quarto", width: 1672, height: 941 },
        { src: "assets/laranja-lima/quarto/08.webp", alt: "Cama principal, televisão e decoração do quarto", width: 1920, height: 1280 },
        { src: "assets/laranja-lima/quarto/09.webp", alt: "Janela do quarto aberta para o jardim", width: 1920, height: 1280 },
        { src: "assets/laranja-lima/quarto/10.webp", alt: "Cama principal e janela do quarto", width: 1920, height: 1282 },
        { src: "assets/laranja-lima/quarto/11.webp", alt: "Área de dormir junto à lateral do quarto", width: 1920, height: 1282 },
        { src: "assets/laranja-lima/quarto/12.webp", alt: "Smart TV e mesa de apoio no quarto", width: 1920, height: 1282 },
        { src: "assets/laranja-lima/quarto/13.webp", alt: "Detalhe dos travesseiros e da roupa de cama", width: 1920, height: 1282 },
        { src: "assets/laranja-lima/quarto/14.webp", alt: "Televisão e arranjo floral no quarto", width: 1920, height: 1282 }
      ] },
      { id: "quintal", titulo: "Quintal", descricao: "Jacuzzi rústica externa · Espaço para descanso", fotos: [
        { src: "assets/laranja-lima/quintal/01.webp", alt: "Vista ampla do quintal com cadeiras de descanso e vegetação", width: 1672, height: 941 },
        { src: "assets/laranja-lima/quintal/02.webp", alt: "Jacuzzi rústica externa com flores e jardim ao redor", width: 1254, height: 1254 },
        { src: "assets/laranja-lima/quintal/03.webp", alt: "Jacuzzi rústica externa vista junto ao chalé", width: 1500, height: 2000 },
        { src: "assets/laranja-lima/quintal/04.webp", alt: "Cadeiras de descanso entre as plantas do quintal", width: 1920, height: 1282 },
        { src: "assets/laranja-lima/quintal/05.webp", alt: "Banheira externa e caminho ao lado do chalé", width: 1500, height: 2000 },
        { src: "assets/laranja-lima/quintal/06.webp", alt: "Detalhe das plantas e do gramado do quintal", width: 1920, height: 1282 },
        { src: "assets/laranja-lima/quintal/07.webp", alt: "Cadeira de descanso entre as flores do quintal", width: 1335, height: 2000 },
        { src: "assets/laranja-lima/quintal/08.webp", alt: "Cadeiras de madeira e vegetação na área externa", width: 1335, height: 2000 }
      ] },
      { id: "cozinha", titulo: "Cozinha completa", descricao: "Café · Cafeteira · Fogão · Itens básicos de cozinha · Liquidificador · Pratos e talheres · Máquina de pão · Micro-ondas · Refrigerador · Taças de vinho · Torradeira", fotos: [
        { src: "assets/laranja-lima/cozinha/01.webp", alt: "Vista ampla da cozinha completa e da área gourmet integrada do Chalé Laranja Lima", width: 1672, height: 941 },
        { src: "assets/laranja-lima/cozinha/02.webp", alt: "Cozinha e área de estar integradas, com bancada de madeira", width: 1672, height: 941 },
        { src: "assets/laranja-lima/cozinha/03.webp", alt: "Nicho com micro-ondas e utensílios visto na vertical", width: 1335, height: 2000 },
        { src: "assets/laranja-lima/cozinha/04.webp", alt: "Bancada da cozinha com micro-ondas, cafeteira e pia", width: 1920, height: 1282 },
        { src: "assets/laranja-lima/cozinha/05.webp", alt: "Micro-ondas, fogão elétrico e itens da cozinha", width: 1920, height: 1282 },
        { src: "assets/laranja-lima/cozinha/06.webp", alt: "Xícaras e louças sobre a bancada de madeira", width: 1920, height: 1282 },
        { src: "assets/laranja-lima/cozinha/07.webp", alt: "Detalhe do micro-ondas na cozinha", width: 1920, height: 1282 },
        { src: "assets/laranja-lima/cozinha/08.webp", alt: "Louças e utensílios organizados na cozinha", width: 1920, height: 1282 }
      ] },
      { id: "banheiro", titulo: "Banheiro completo", descricao: "Água quente · Condicionador · Sabonete para o corpo · Secador de cabelo · Xampu", fotos: [
        { src: "assets/laranja-lima/banheiro/01.webp", alt: "Vista ampla do banheiro do Chalé Laranja Lima, com pia e espelho", width: 1672, height: 941 },
        { src: "assets/laranja-lima/banheiro/02.webp", alt: "Banheiro com vaso sanitário, pia e área do chuveiro", width: 1025, height: 1535 },
        { src: "assets/laranja-lima/banheiro/03.webp", alt: "Pia do banheiro com flores tropicais", width: 1920, height: 1282 },
        { src: "assets/laranja-lima/banheiro/04.webp", alt: "Área do chuveiro com revestimento decorativo", width: 1025, height: 1535 },
        { src: "assets/laranja-lima/banheiro/05.webp", alt: "Vista vertical da bancada, espelho e flores", width: 1335, height: 2000 },
        { src: "assets/laranja-lima/banheiro/06.webp", alt: "Detalhe das flores junto à pia do banheiro", width: 1335, height: 2000 },
        { src: "assets/laranja-lima/banheiro/07.webp", alt: "Toalhas e itens de banho organizados em uma cesta", width: 1920, height: 1282 },
        { src: "assets/laranja-lima/banheiro/08.webp", alt: "Detalhe da pia e dos azulejos do banheiro", width: 1920, height: 1282 },
        { src: "assets/laranja-lima/banheiro/09.webp", alt: "Toalhas dispostas no banheiro", width: 1335, height: 2000 },
        { src: "assets/laranja-lima/banheiro/10.webp", alt: "Janela de madeira do banheiro com vista para o jardim", width: 1920, height: 1282 }
      ] },
      { id: "area-de-jantar", titulo: "Área de jantar compartilhada", descricao: "Mesa de jantar · Taças de vinho", fotos: [
        { src: "assets/laranja-lima/area-de-jantar/mesa-principal.webp", alt: "Mesa para dois na área de jantar compartilhada, com luminárias de fibra e iluminação acolhedora", width: 1448, height: 1086 },
        { src: "assets/laranja-lima/area-de-jantar/coquetel-bar.webp", alt: "Coquetel servido no balcão da área de jantar compartilhada", width: 1920, height: 1190 },
        { src: "assets/laranja-lima/area-de-jantar/luminarias.webp", alt: "Luminárias de fibra natural no teto da área de jantar compartilhada", width: 1440, height: 961 },
        { src: "assets/laranja-lima/area-de-jantar/01.avif", alt: "Mesa posta com toalha branca na área de jantar compartilhada", width: 1920, height: 1282 },
        { src: "assets/laranja-lima/area-de-jantar/02.webp", alt: "Salão de jantar compartilhado com mesas e luminárias de fibra natural", width: 1500, height: 2000 },
        { src: "assets/laranja-lima/area-de-jantar/03.avif", alt: "Prato servido à mesa na área de jantar compartilhada", width: 1440, height: 1920 },
        { src: "assets/laranja-lima/area-de-jantar/04.webp", alt: "Tábua de frios e frutas preparada para os hóspedes", width: 1500, height: 2000 },
        { src: "assets/laranja-lima/area-de-jantar/05.webp", alt: "Área externa compartilhada com lareira e assentos em meio ao jardim", width: 1920, height: 1282 },
        { src: "assets/laranja-lima/area-de-jantar/06.webp", alt: "Espaço de convivência com sofá e luminárias junto à área de jantar", width: 1335, height: 2000 },
        { src: "assets/laranja-lima/area-de-jantar/07.avif", alt: "Bebida servida no balcão da área de jantar compartilhada", width: 1440, height: 961 }
      ] },
      { id: "jardim-frontal", titulo: "Jardim frontal compartilhado", descricao: "Entre plantas e vasos de barro, um convite para apreciar o verde com calma.", fotos: [
        { src: "assets/laranja-lima/jardim-frontal/jardim-principal.webp", alt: "Vista ampla do jardim com vasos de barro, área de convivência e montanhas ao fundo", width: 1534, height: 1025 },
        { src: "assets/laranja-lima/jardim-frontal/patio-vasos.webp", alt: "Pátio do jardim com vasos de barro e vegetação ao redor", width: 1600, height: 1068 },
        { src: "assets/laranja-lima/jardim-frontal/patio-jardim.webp", alt: "Vasos de barro no pátio em frente à área de convivência", width: 1600, height: 1068 },
        { src: "assets/laranja-lima/jardim-frontal/rega-jardim.webp", alt: "Jardim sendo regado com vegetação e área de convivência ao fundo", width: 1600, height: 1068 },
        { src: "assets/laranja-lima/jardim-frontal/rega-planta.webp", alt: "Cuidados com as plantas no jardim da Quinta dos Laranjais", width: 1600, height: 1068 },
        { src: "assets/laranja-lima/jardim-frontal/rega-gramado.webp", alt: "Rega do gramado e das plantas sob a luz do sol", width: 1600, height: 1068 },
        { src: "assets/laranja-lima/jardim-frontal/rega-jardim-vertical.webp", alt: "Vista vertical do jardim durante a rega das plantas", width: 1068, height: 1600 }
      ] }
    ],
    tangerina: [
      { id: "exterior", titulo: "Exterior", descricao: "Lareira externa · Extintor de incêndio · Limpeza disponível durante a estadia · Chuveiro externo · Rede", fotos: [
        { src: "assets/chale-tangerina/exterior/01.webp", alt: "Vista panorâmica da fachada e do jardim do Chalé Tangerina", width: 1672, height: 941 },
        { src: "assets/chale-tangerina/exterior/02.webp", alt: "Fachada frontal do Chalé Tangerina vista entre as plantas", width: 1920, height: 1282 },
        { src: "assets/chale-tangerina/exterior/03.webp", alt: "Fachada ampla do Chalé Tangerina entre árvores, flores e gramado", width: 1469, height: 2200 },
        { src: "assets/chale-tangerina/exterior/04.webp", alt: "Placa de madeira com o nome Tangerina na entrada do chalé", width: 1920, height: 1282 },
        { src: "assets/chale-tangerina/exterior/05.webp", alt: "Fachada do chalé vista de lado com telhado e parede de pedra", width: 1920, height: 1282 },
        { src: "assets/chale-tangerina/exterior/06.webp", alt: "Fachada e gramado do Chalé Tangerina sob as árvores", width: 1920, height: 1282 },
        { src: "assets/chale-tangerina/exterior/07.webp", alt: "Rede na varanda diante do jardim", width: 1469, height: 2200 },
        { src: "assets/chale-tangerina/exterior/08.webp", alt: "Rede e assentos na varanda com vista para o verde", width: 1469, height: 2200 },
        { src: "assets/chale-tangerina/exterior/09.webp", alt: "Caminho do jardim ao lado do Chalé Tangerina", width: 1920, height: 1282 },
        { src: "assets/chale-tangerina/exterior/10.webp", alt: "Caminho cercado de flores e plantas junto ao chalé", width: 1469, height: 2200 },
        { src: "assets/chale-tangerina/exterior/11.webp", alt: "Varanda e fachada do chalé entre flores", width: 1469, height: 2200 },
        { src: "assets/chale-tangerina/exterior/12.webp", alt: "Fechadura e porta de madeira do chalé", width: 1469, height: 2200 },
        { src: "assets/chale-tangerina/exterior/13.webp", alt: "Outra vista frontal do Chalé Tangerina e seu jardim", width: 1469, height: 2200 },
        { src: "assets/chale-tangerina/exterior/14.webp", alt: "Detalhes decorativos na varanda do chalé", width: 1469, height: 2200 },
        { src: "assets/chale-tangerina/exterior/15.webp", alt: "Parede lateral do Chalé Tangerina entre plantas", width: 1469, height: 2200 },
        { src: "assets/chale-tangerina/exterior/16.webp", alt: "Porta do chalé iluminada à noite", width: 1469, height: 2200 }
      ] },
      { id: "quarto", titulo: "Quarto", descricao: "Cama king · Cama de solteiro · Colchão no chão · Rede · Ar-condicionado · Cabides · Cobertores e travesseiros extras · Roupas de cama · TV", fotos: [
        { src: "assets/chale-tangerina/quarto/01.webp", alt: "Vista ampla das camas e do mezanino no quarto", width: 1672, height: 941 },
        { src: "assets/chale-tangerina/quarto/02.webp", alt: "Quarto com cama principal e acesso ao mezanino do Chalé Tangerina", width: 1920, height: 1282 },
        { src: "assets/chale-tangerina/quarto/03.webp", alt: "Colchão no mezanino sob o teto inclinado", width: 1650, height: 2200 },
        { src: "assets/chale-tangerina/quarto/04.webp", alt: "Outra vista do quarto com cama, escada e mezanino", width: 1920, height: 1282 },
        { src: "assets/chale-tangerina/quarto/05.webp", alt: "Cama principal arrumada diante da parede decorada", width: 1920, height: 1282 },
        { src: "assets/chale-tangerina/quarto/06.webp", alt: "Cama de solteiro e escada para o mezanino", width: 1920, height: 1282 },
        { src: "assets/chale-tangerina/quarto/07.webp", alt: "Arranjo de flores sobre o móvel do quarto", width: 1469, height: 2200 },
        { src: "assets/chale-tangerina/quarto/08.webp", alt: "Quarto visto da cama principal em direção ao mezanino", width: 1920, height: 1282 },
        { src: "assets/chale-tangerina/quarto/09.webp", alt: "Outra vista do colchão no mezanino", width: 1650, height: 2200 },
        { src: "assets/chale-tangerina/quarto/10.webp", alt: "Televisão e decoração sobre o móvel do quarto", width: 1920, height: 1282 },
        { src: "assets/chale-tangerina/quarto/11.webp", alt: "Toalhas e cabides em um canto do quarto", width: 1469, height: 2200 },
        { src: "assets/chale-tangerina/quarto/12.webp", alt: "Passagem interna e decoração do chalé", width: 1469, height: 2200 }
      ] },
      { id: "quintal", titulo: "Quintal", descricao: "Jacuzzi rústica externa · Espaço para descanso", fotos: [
        { src: "assets/chale-tangerina/quintal/01.webp", alt: "Vista ampla da jacuzzi e do jardim do Chalé Tangerina", width: 1672, height: 941 },
        { src: "assets/chale-tangerina/quintal/02.webp", alt: "Jacuzzi rústica com flores e cadeiras de descanso no quintal", width: 1920, height: 1282 },
        { src: "assets/chale-tangerina/quintal/03.webp", alt: "Jacuzzi rústica decorada com pétalas de flores", width: 1920, height: 1282 },
        { src: "assets/chale-tangerina/quintal/04.webp", alt: "Cadeiras de descanso e roupões entre as plantas do quintal", width: 1920, height: 1282 },
        { src: "assets/chale-tangerina/quintal/05.webp", alt: "Jacuzzi externa e cadeiras em meio ao jardim", width: 1920, height: 1282 },
        { src: "assets/chale-tangerina/quintal/06.webp", alt: "Bebida e flores preparadas junto à jacuzzi externa", width: 1650, height: 2200 }
      ] },
      { id: "cozinha", titulo: "Cozinha completa", descricao: "Café · Cafeteira · Fogão · Itens básicos de cozinha · Liquidificador · Pratos e talheres · Máquina de pão · Micro-ondas · Refrigerador · Taças de vinho · Torradeira", fotos: [
        { src: "assets/chale-tangerina/cozinha/01.webp", alt: "Vista completa da cozinha com bancada, pia e refrigerador", width: 1672, height: 941 },
        { src: "assets/chale-tangerina/cozinha/02.webp", alt: "Dormitório e área gourmet integrados no Chalé Tangerina", width: 1672, height: 941 },
        { src: "assets/chale-tangerina/cozinha/03.webp", alt: "Bancada da cozinha com liquidificador, cafeteira e utensílios", width: 1920, height: 1282 },
        { src: "assets/chale-tangerina/cozinha/04.webp", alt: "Interior do refrigerador abastecido para a estadia", width: 1469, height: 2200 }
      ] },
      { id: "banheiro", titulo: "Banheiro completo", descricao: "Água quente · Condicionador · Sabonete para o corpo · Secador de cabelo · Xampu", fotos: [
        { src: "assets/chale-tangerina/banheiro/01.webp", alt: "Vista ampla do banheiro completo do Chalé Tangerina", width: 1672, height: 941 },
        { src: "assets/chale-tangerina/banheiro/02.webp", alt: "Vista vertical do banheiro com pia e vaso sanitário", width: 1025, height: 1535 },
        { src: "assets/chale-tangerina/banheiro/03.webp", alt: "Vista da pia e do vaso sanitário no banheiro", width: 1650, height: 2200 },
        { src: "assets/chale-tangerina/banheiro/04.webp", alt: "Bancada com cesto e itens de higiene no banheiro", width: 1440, height: 961 },
        { src: "assets/chale-tangerina/banheiro/05.webp", alt: "Área do chuveiro com revestimento rústico", width: 1650, height: 2200 },
        { src: "assets/chale-tangerina/banheiro/06.webp", alt: "Vaso sanitário e detalhes do banheiro em luz quente", width: 1469, height: 2200 },
        { src: "assets/chale-tangerina/banheiro/07.webp", alt: "Detalhe dos revestimentos e do chuveiro", width: 1469, height: 2200 },
        { src: "assets/chale-tangerina/banheiro/08.webp", alt: "Janela de madeira e parede do banheiro", width: 1920, height: 1282 },
        { src: "assets/chale-tangerina/banheiro/09.webp", alt: "Porta de madeira do banheiro", width: 1650, height: 2200 },
        { src: "assets/chale-tangerina/banheiro/10.webp", alt: "Peças decorativas sobre a prateleira do banheiro", width: 1650, height: 2200 }
      ] },
      { id: "area-de-jantar", titulo: "Área de jantar compartilhada", descricao: "Mesa de jantar · Taças de vinho", fotos: [
        { src: "assets/chale-tangerina/area-de-jantar/mesa-principal.webp", alt: "Mesa para dois na área de jantar compartilhada, com luminárias de fibra e iluminação acolhedora", width: 1448, height: 1086 },
        { src: "assets/chale-tangerina/area-de-jantar/coquetel-bar.webp", alt: "Coquetel servido no balcão da área de jantar compartilhada", width: 1920, height: 1190 },
        { src: "assets/chale-tangerina/area-de-jantar/luminarias.webp", alt: "Luminárias de fibra natural no teto da área de jantar compartilhada", width: 1440, height: 961 },
        { src: "assets/chale-tangerina/area-de-jantar/01.avif", alt: "Mesa posta com toalha branca na área de jantar compartilhada", width: 1920, height: 1282 },
        { src: "assets/chale-tangerina/area-de-jantar/02.webp", alt: "Salão de jantar compartilhado com mesas e luminárias de fibra natural", width: 1500, height: 2000 },
        { src: "assets/chale-tangerina/area-de-jantar/03.avif", alt: "Prato servido à mesa na área de jantar compartilhada", width: 1440, height: 1920 },
        { src: "assets/chale-tangerina/area-de-jantar/04.webp", alt: "Tábua de frios e frutas preparada para os hóspedes", width: 1500, height: 2000 },
        { src: "assets/chale-tangerina/area-de-jantar/05.webp", alt: "Área externa compartilhada com lareira e assentos em meio ao jardim", width: 1920, height: 1282 },
        { src: "assets/chale-tangerina/area-de-jantar/06.webp", alt: "Espaço de convivência com sofá e luminárias junto à área de jantar", width: 1335, height: 2000 },
        { src: "assets/chale-tangerina/area-de-jantar/07.avif", alt: "Bebida servida no balcão da área de jantar compartilhada", width: 1440, height: 961 }
      ] },
      { id: "jardim-frontal", titulo: "Jardim frontal compartilhado", descricao: "Entre plantas e vasos de barro, um convite para apreciar o verde com calma.", fotos: [
        { src: "assets/chale-tangerina/jardim-frontal/jardim-principal.webp", alt: "Vista ampla do jardim com vasos de barro, área de convivência e montanhas ao fundo", width: 1534, height: 1025 },
        { src: "assets/chale-tangerina/jardim-frontal/patio-vasos.webp", alt: "Pátio do jardim com vasos de barro e vegetação ao redor", width: 1600, height: 1068 },
        { src: "assets/chale-tangerina/jardim-frontal/patio-jardim.webp", alt: "Vasos de barro no pátio em frente à área de convivência", width: 1600, height: 1068 },
        { src: "assets/chale-tangerina/jardim-frontal/rega-jardim.webp", alt: "Jardim sendo regado com vegetação e área de convivência ao fundo", width: 1600, height: 1068 },
        { src: "assets/chale-tangerina/jardim-frontal/rega-planta.webp", alt: "Cuidados com as plantas no jardim da Quinta dos Laranjais", width: 1600, height: 1068 },
        { src: "assets/chale-tangerina/jardim-frontal/rega-gramado.webp", alt: "Rega do gramado e das plantas sob a luz do sol", width: 1600, height: 1068 },
        { src: "assets/chale-tangerina/jardim-frontal/rega-jardim-vertical.webp", alt: "Vista vertical do jardim durante a rega das plantas", width: 1068, height: 1600 }
      ] }
    ]
  };

  const makeRoomPhotos = (directory, chaletName, roomName, files) => files.map(([file, width, height], index) => ({
    src: `${directory}/${file}`,
    alt: `${roomName} do ${chaletName}, vista ${index + 1}`,
    width,
    height
  }));
  const sharedDining = galleries.terra.find((room) => room.id === 'area-de-jantar');
  const sharedGarden = galleries.terra.find((room) => room.id === 'jardim-frontal');
  const sharedRooms = () => [
    { ...sharedDining, fotos: sharedDining.fotos.map((photo) => ({ ...photo })) },
    { ...sharedGarden, id: 'jardim-compartilhado', titulo: 'Jardim compartilhado', fotos: sharedGarden.fotos.map((photo) => ({ ...photo })) }
  ];

  galleries['beija-flor'] = [
    { id: 'exterior', titulo: 'Exterior', descricao: 'Fachada · Varanda com rede · Jardim', fotos: [
      { src: 'assets/chale-beija-flor/exterior/capa.webp', alt: 'Fachada noturna do Chalé Beija-flor com varanda, rede e fogueira acesa', width: 1920, height: 1278 },
      { src: 'assets/chale-beija-flor/exterior/01.webp', alt: 'Vista externa do Chalé Beija-flor em meio ao jardim', width: 1920, height: 1278 }
    ] },
    { id: 'quarto', titulo: 'Quarto', descricao: '2 camas · Ar-condicionado', fotos: makeRoomPhotos('assets/chale-beija-flor/quarto', 'Chalé Beija-flor', 'Quarto', [
      ['01.webp', 1920, 1278], ['02.avif', 1920, 1278], ['03.webp', 1920, 2885], ['04.webp', 1920, 2885],
      ['05.avif', 1920, 1278], ['06.webp', 1920, 2885], ['07.avif', 1920, 1278], ['08.webp', 1920, 2885]
    ]) },
    { id: 'banheiro', titulo: 'Banheiro completo', descricao: 'Banheiro privado · Chuveiro', fotos: makeRoomPhotos('assets/chale-beija-flor/banheiro', 'Chalé Beija-flor', 'Banheiro', [
      ['01.webp', 1920, 2885], ['02.webp', 1920, 2885], ['03.avif', 1920, 2885], ['04.webp', 1920, 2885],
      ['05.webp', 1920, 2885], ['06.webp', 1920, 2885], ['07.webp', 1920, 2885]
    ]) },
    { id: 'sala', titulo: 'Sala de estar', descricao: 'Espaço de descanso · Frigobar', fotos: [
      { src: 'assets/chale-beija-flor/sala/01.avif', alt: 'Sala de estar do Chalé Beija-flor com decoração acolhedora', width: 1920, height: 2885 }
    ] },
    ...sharedRooms()
  ];

  galleries.bromelia = [
    { id: 'exterior', titulo: 'Exterior', descricao: 'Fachada · Varanda · Jardim', fotos: [
      { src: 'assets/chale-bromelia/exterior/capa.webp', alt: 'Fachada noturna do Chalé Bromélia vista pelo caminho do jardim', width: 1920, height: 2885 },
      ...makeRoomPhotos('assets/chale-bromelia/exterior', 'Chalé Bromélia', 'Exterior', [
        ['01.webp', 1920, 2885], ['02.webp', 1920, 2885], ['03.webp', 1920, 2885]
      ])
    ] },
    { id: 'quarto', titulo: 'Quarto', descricao: '2 camas · Ar-condicionado', fotos: makeRoomPhotos('assets/chale-bromelia/quarto', 'Chalé Bromélia', 'Quarto', [
      ['01.webp', 1920, 2885], ['02.webp', 1920, 2885], ['03.webp', 1920, 1278], ['04.webp', 1920, 2885],
      ['05.webp', 1920, 2885], ['06.webp', 1920, 2885], ['07.webp', 1920, 1278]
    ]) },
    { id: 'banheiro', titulo: 'Banheiro completo', descricao: 'Banheiro privado · Chuveiro', fotos: makeRoomPhotos('assets/chale-bromelia/banheiro', 'Chalé Bromélia', 'Banheiro', [
      ['01.webp', 1920, 2885], ['02.webp', 1920, 2885], ['03.webp', 1920, 2885],
      ['04.webp', 1920, 2885], ['05.webp', 1920, 2885], ['06.webp', 1920, 2885]
    ]) },
    ...sharedRooms()
  ];

  function buildGallery(source, includePlaceholders = DEV_PLACEHOLDERS) {
    let nextIndex = 0;
    const rooms = source.map((room) => {
      const photos = room.fotos.length ? room.fotos : includePlaceholders
        ? Array.from({ length: 3 }, (_, index) => ({
          src: null,
          alt: `Prévia ilustrativa de ${room.titulo}, imagem ${index + 1}; fotos ainda não adicionadas`,
          placeholder: true,
          width: [1600, 900, 1000][index],
          height: [900, 1600, 1000][index]
        })) : [];
      const startIndex = nextIndex;
      nextIndex += photos.length;
      return { ...room, fotos: photos.map((item, index) => ({
        ...item, thumb: variantSrc(item.src, 480), medium: variantSrc(item.src, 960), alt: item.alt || `Foto de ${room.titulo}`, roomId: room.id, roomTitle: room.titulo, index: startIndex + index
      })), startIndex, isPlaceholder: !room.fotos.length };
    }).filter((room) => room.fotos.length > 0);
    return { rooms, photos: rooms.flatMap((room) => room.fotos) };
  }

  // Versões leves geradas por scripts/generate-gallery-variants.cjs ao lado do original.
  function variantSrc(src, size) {
    return src ? src.replace(/\.(webp|avif|jpe?g|png)$/i, `-${size}.webp`) : src;
  }

  function getGallery(key) {
    return buildGallery(galleries[key] || []);
  }

  // Uma capa horizontal abre cada cômodo; os blocos seguintes variam conforme as proporções.
  function layoutMosaicBlocks(ratios, width, gap = 10) {
    if (!width || !ratios.length) return [];
    const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
    const normalized = ratios.map((ratio) => Number.isFinite(ratio) && ratio > 0 ? ratio : 4 / 3);
    const narrow = width < 600;
    const blocks = [{ kind: 'hero', start: 0, count: 1, widths: [width], heights: [width / (narrow ? 1.55 : 1.85)] }];
    for (let start = 1; start < normalized.length;) {
      const remaining = normalized.length - start;
      if (!narrow && remaining >= 3) {
        const [primary, top, bottom] = normalized.slice(start, start + 3);
        const sideRatio = 1 / top + 1 / bottom;
        const naturalHeight = (width - gap + gap / sideRatio) / (primary + 1 / sideRatio);
        const sideWidth = clamp((naturalHeight - gap) / sideRatio, width * .28, width * .43);
        const primaryWidth = width - gap - sideWidth;
        const height = clamp(Math.max(primaryWidth / primary, sideWidth * sideRatio + gap), width * .44, width * .9);
        const sideAvailable = height - gap;
        const topHeight = clamp(sideAvailable * (1 / top) / sideRatio, sideAvailable * .25, sideAvailable * .75);
        blocks.push({ kind: 'feature', start, count: 3, widths: [primaryWidth, sideWidth, sideWidth], heights: [height, topHeight, sideAvailable - topHeight] });
        start += 3;
      } else if (remaining >= 2) {
        const [first, second] = normalized.slice(start, start + 2);
        const share = clamp(first / (first + second), narrow ? .34 : .32, narrow ? .66 : .68);
        const firstWidth = (width - gap) * share;
        const secondWidth = width - gap - firstWidth;
        const height = clamp(Math.max(firstWidth / first, secondWidth / second), width * (narrow ? .46 : .34), width * (narrow ? .85 : .72));
        blocks.push({ kind: 'pair', start, count: 2, widths: [firstWidth, secondWidth], heights: [height, height] });
        start += 2;
      } else {
        const height = clamp(width / Math.max(normalized[start], 1.35), width * (narrow ? .55 : .35), width * (narrow ? .78 : .68));
        blocks.push({ kind: 'solo', start, count: 1, widths: [width], heights: [height] });
        start += 1;
      }
    }
    return blocks;
  }

  const api = { DEV_PLACEHOLDERS, galleries, buildGallery, getGallery, layoutMosaicBlocks, variantSrc };
  global.ChaletGalleryData = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
