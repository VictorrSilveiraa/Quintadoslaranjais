// Textos das páginas geradas por scripts/generate-pages.cjs (chalés, como chegar, guia, perguntas frequentes).
// Regras: nada inventado. Distâncias e tempos vêm do cálculo de rota (Geoapify, 2026-12-19) e são aproximados;
// atrativos e regras da casa vêm do que o site já publicava (Experiências, FAQ, chalet-data.js).
// O que depende do anfitrião está marcado com TODO_DONO em comentário HTML (não aparece para o visitante).

// Texto de apoio por chalé: título e descrição da página, para quem é, e o resumo das camas para o JSON-LD.
const chalets = {
  lima: {
    title: 'Chalé Laranja Lima em Viçosa do Ceará | Quinta dos Laranjais',
    description: 'Chalé para até 5 pessoas na serra de Viçosa do Ceará, com área gourmet, varanda com vista para as montanhas e jacuzzi rústica. Café da manhã incluso.',
    audience: 'Família ou amigos',
    lead: 'Espaço para a família ou para os amigos: área gourmet integrada, varanda com vista para as montanhas e jacuzzi rústica ao ar livre.',
    beds: [['King', 1], ['Solteiro', 1]],
    bedNote: 'Cama king, cama de solteiro, colchão no chão e rede',
    bedShort: 'King e solteiro (colchão e rede)'
  },
  terra: {
    title: 'Chalé Laranja da Terra em Viçosa do Ceará | Quinta dos Laranjais',
    description: 'Chalé para até 3 pessoas entre o jardim e o canto dos pássaros, a 4 km do centro de Viçosa do Ceará. Café da manhã incluso e fogueira à noite.',
    audience: 'Casal ou pequena família',
    lead: 'O preferido dos hóspedes: um chalé acolhedor entre o jardim e as montanhas, com varanda, jacuzzi rústica e fogueira à noite.',
    beds: [['Queen', 1], ['Solteiro', 1]],
    bedNote: 'Cama queen, cama de solteiro e colchonete extra se necessário',
    bedShort: 'Queen e solteiro (colchonete extra)'
  },
  tangerina: {
    title: 'Chalé Tangerina em Viçosa do Ceará | Quinta dos Laranjais',
    description: 'Chalé para até 5 pessoas na Serra da Ibiapaba, com área gourmet, varanda voltada para as montanhas e jacuzzi rústica. Café da manhã incluso.',
    audience: 'Família ou amigos',
    lead: 'O chalé mais novo para grupos: área gourmet, varanda com vista para as montanhas e jacuzzi rústica para o fim de tarde.',
    beds: [['King', 1], ['Solteiro', 1]],
    bedNote: 'Cama king, cama de solteiro, colchão no chão e rede',
    bedShort: 'King e solteiro (colchão e rede)'
  },
  'beija-flor': {
    title: 'Chalé Beija-flor em Viçosa do Ceará | Quinta dos Laranjais',
    description: 'Chalé intimista para casal na serra de Viçosa do Ceará, com varanda e rede, frigobar e café da manhã incluso. Ideal para uma viagem a dois.',
    audience: 'Casal',
    lead: 'Pensado para dois: intimista, com varanda e rede voltadas para o jardim e o silêncio do sítio.',
    beds: [['Queen', 1], ['Solteiro', 1]],
    bedNote: 'Cama queen e cama de solteiro',
    bedShort: 'Queen e solteiro'
  },
  bromelia: {
    title: 'Chalé Bromélia em Viçosa do Ceará | Quinta dos Laranjais',
    description: 'Chalé para casal na Serra da Ibiapaba, com varanda e rede, frigobar e café da manhã incluso, a 4 km do centro de Viçosa do Ceará.',
    audience: 'Casal',
    lead: 'Bom gosto e sossego para uma viagem a dois, com varanda e rede de frente para o jardim da Quinta.',
    beds: [['Queen', 1], ['Solteiro', 1]],
    bedNote: 'Cama queen e cama de solteiro',
    bedShort: 'Queen e solteiro'
  }
};

// Ordem de apresentação dos chalés nas listas.
const chaletOrder = ['terra', 'lima', 'tangerina', 'beija-flor', 'bromelia'];

const chaletsPage = {
  title: 'Chalés em Viçosa do Ceará | Quinta dos Laranjais',
  description: 'Cinco chalés na serra de Viçosa do Ceará, para casal, família ou amigos, com café da manhã incluso, varanda e muito verde. Compare e reserve.',
  intro: [
    'São cinco chalés espalhados pelo Sítio Tabatinga, a 4 km do centro de Viçosa do Ceará, na Serra da Ibiapaba. Cada um tem a sua varanda, o seu pedaço de jardim e a mesma promessa: acordar sem pressa, com o café da manhã incluso e o ar fresco da serra.',
    'O Laranja da Terra, o Beija-flor e o Bromélia recebem até 3 pessoas e são a escolha natural para casais. O Laranja Lima e o Tangerina acomodam até 5 e têm área gourmet, pensados para famílias e grupos de amigos. Para grupos maiores, a busca do site combina dois ou três chalés.'
  ],
  included: [
    ['Café da manhã incluso', 'Servido todas as manhãs, com frutas, pães e sabores da terra.'],
    ['Fogueira à noite', 'Cada chalé tem lareira externa, e a fogueira é cortesia da casa.'],
    ['Wi-Fi e ar-condicionado', 'Conforto de casa no meio do sítio, em todos os chalés.'],
    ['Estacionamento gratuito', 'Vaga no local, de uso exclusivo dos hóspedes.'],
    ['Pets bem-vindos', 'Até 2 animais por chalé.'],
    ['Atendimento pelo WhatsApp', 'Todos os dias, das 8h às 22h.']
  ]
};

const howToGet = {
  title: 'Como chegar em Viçosa do Ceará | Quinta dos Laranjais',
  description: 'Rotas para Viçosa do Ceará saindo de Fortaleza, Sobral, Teresina, Parnaíba, Tianguá e Ubajara, com distâncias e o caminho até a Quinta dos Laranjais.',
  intro: [
    'Viçosa do Ceará fica no alto da Serra da Ibiapaba, no noroeste do Ceará, perto da divisa com o Piauí. A Quinta dos Laranjais está no Sítio Tabatinga, a 4 km do centro da cidade. O caminho é todo asfaltado; só os últimos 500 metros são de estrada de terra, tranquila para qualquer carro.'
  ],
  // Distâncias e tempos do cálculo de rota (Geoapify, dezembro de 2026), arredondados.
  routes: [
    ['Tianguá (CE)', '35 km', '30 min'],
    ['Ubajara (CE)', '50 km', '45 min'],
    ['Camocim (CE)', '105 km', '1h30'],
    ['Sobral (CE)', '125 km', '1h35'],
    ['Parnaíba (PI)', '160 km', '2h'],
    ['Teresina (PI)', '300 km', '3h40'],
    ['Fortaleza (CE)', '350 km', '4h30']
  ],
  sections: [
    {
      id: 'saindo-de-fortaleza', title: 'Saindo de Fortaleza',
      paragraphs: [
        'São cerca de 350 km, ou quatro horas e meia de estrada. O caminho mais usado segue pela BR-222 em direção a Sobral e Tianguá. Em Tianguá, já no alto da serra, pegue a CE-187 até Viçosa do Ceará.',
        'Vale sair cedo: assim dá para parar para almoçar no caminho e chegar com luz do dia, aproveitando a subida da serra.'
      ]
    },
    {
      id: 'saindo-de-sobral', title: 'Saindo de Sobral',
      paragraphs: ['São cerca de 125 km, em torno de 1h35. Siga pela BR-222 até Tianguá e, de lá, pela CE-187 até Viçosa do Ceará.']
    },
    {
      id: 'saindo-de-teresina', title: 'Saindo de Teresina',
      paragraphs: ['São cerca de 300 km, em torno de 3h40. O trajeto sobe pela BR-343, passa por Piripiri e entra no Ceará em direção a Tianguá. No alto da serra, a CE-187 leva até Viçosa do Ceará.']
    },
    {
      id: 'saindo-de-parnaiba', title: 'Saindo de Parnaíba e do litoral',
      paragraphs: ['De Parnaíba são cerca de 160 km, em torno de 2h. De Camocim, cerca de 105 km. Viçosa combina bem com uma viagem pelo litoral: dá para emendar alguns dias de praia com o clima ameno da serra. Use o GPS para escolher a rota do dia.']
    },
    {
      id: 'saindo-de-tiangua-e-ubajara', title: 'Saindo de Tianguá e Ubajara',
      paragraphs: ['Tianguá fica a cerca de 35 km (30 minutos) pela CE-187, e Ubajara a cerca de 50 km (45 minutos). As duas cidades fazem parte da Rota da Ibiapaba e rendem ótimos passeios de um dia a partir da Quinta, como o Parque Nacional de Ubajara.']
    },
    {
      id: 'chegando-na-quinta', title: 'Chegando na Quinta',
      paragraphs: [
        'O check-in é das 14h às 17h e o check-out até as 11h. Se for chegar fora desse horário, avise pelo WhatsApp que a gente combina a melhor forma de receber você.',
        'A localização exata está nos botões abaixo, para abrir direto no Google Maps ou no Waze.'
      ]
    }
  ],
  note: 'Distâncias e tempos são aproximados, calculados por aplicativo de rotas. Confira o trajeto no GPS antes de sair.'
};

const guide = {
  title: 'O que fazer em Viçosa do Ceará | Guia da Quinta dos Laranjais',
  description: 'Igreja do Céu, centro histórico, engenhos de cachaça, cachoeiras e bate-voltas pela Serra da Ibiapaba: o guia da Quinta para aproveitar Viçosa do Ceará.',
  intro: [
    'Viçosa do Ceará é uma cidade de serra, de ruas antigas, igrejas históricas e noites frescas. Nasceu da presença jesuítica na Ibiapaba e guarda essa memória no centro histórico, enquanto o entorno oferece mata, cachoeiras e engenhos de cachaça.',
    'Reunimos aqui os passeios que mais indicamos aos hóspedes, na cidade e nos arredores. Escolha um ou dois por dia e deixe o resto do tempo para a varanda do chalé.'
  ],
  city: [
    {
      id: 'igreja-matriz', eyebrow: 'Centro histórico', title: 'Igreja Matriz de Nossa Senhora da Assunção',
      image: 'igreja-matriz', alt: 'Igreja Matriz de Nossa Senhora da Assunção no centro histórico de Viçosa do Ceará',
      paragraphs: ['Comece pelo coração histórico de Viçosa. A Igreja Matriz guarda a memória da presença jesuítica e é um dos grandes marcos arquitetônicos da cidade. Vale caminhar sem pressa pelas ruas ao redor.']
    },
    {
      id: 'igreja-do-ceu', eyebrow: 'Morro do Céu', title: 'Igreja do Céu',
      image: 'igreja-do-ceu', alt: 'Igreja de Nossa Senhora das Vitórias, a Igreja do Céu, no alto do morro em Viçosa do Ceará',
      paragraphs: ['No alto do morro, a Igreja de Nossa Senhora das Vitórias convida a uma pausa contemplativa. História, fé e uma vista aberta sobre a cidade se encontram em um dos cenários mais simbólicos de Viçosa. O fim de tarde costuma ser o melhor momento.']
    },
    {
      id: 'engenhos-de-cachaca', eyebrow: 'Saberes da serra', title: 'Rota dos Engenhos de Cachaça',
      image: 'engenhos', alt: 'Tonéis de madeira em um engenho de cachaça artesanal na serra de Viçosa do Ceará',
      paragraphs: ['Entre alambiques, tonéis e histórias de família, os engenhos revelam uma tradição rural que atravessa gerações. É um passeio para conhecer de perto a produção artesanal e levar um pouco da serra para casa.']
    },
    {
      id: 'cachoeiras', eyebrow: 'Natureza', title: 'Cachoeiras de Viçosa',
      image: 'cachoeiras', alt: 'Cachoeira entre pedras e mata fechada na serra de Viçosa do Ceará',
      paragraphs: ['Entre mata, pedras e águas frias da serra, as cachoeiras completam o roteiro com um mergulho na paisagem. Antes de sair, pergunte à equipe da Quinta sobre as condições de acesso; quando for o caso, indicamos guia local.']
    }
  ],
  around: [
    {
      id: 'parque-nacional-de-ubajara', eyebrow: 'Ubajara · cerca de 1h', title: 'Parque Nacional de Ubajara',
      image: 'teleferico', imageDir: 'ubajara', alt: 'Bondinho do Parque Nacional de Ubajara sobre o vale da Serra da Ibiapaba',
      paragraphs: ['O parque reúne mata, mirantes, trilhas e a conhecida Gruta de Ubajara, com o bondinho que desce o paredão da serra. É o passeio para alternar contemplação e caminhada, com paisagens que mostram a passagem da serra para o sertão.']
    },
    {
      id: 'sitio-do-bosco', eyebrow: 'Tianguá', title: 'Sítio do Bosco',
      image: 'sitio-do-bosco', imageDir: 'arredores', alt: 'Mirante do Sítio do Bosco, em Tianguá, com vista para a Serra da Ibiapaba',
      paragraphs: ['Mirantes, trilhas e o pôr do sol fazem do Sítio do Bosco uma pausa de natureza e horizonte aberto. O programa pode ser tranquilo ou ganhar um pouco de aventura, conforme o ritmo do dia.']
    },
    {
      id: 'fazenda-santo-expedito', eyebrow: 'Ubajara', title: 'Fazenda Santo Expedito',
      image: 'fazenda-santo-expedito', imageDir: 'arredores', alt: 'Estufas de rosas da Fazenda Santo Expedito, em Ubajara',
      paragraphs: ['Jardins e estufas de rosas mostram outra face da serra. A visita guiada aproxima o viajante do cultivo de flores e transforma o passeio rural em uma experiência delicada e contemplativa.']
    }
  ],
  itinerary: [
    ['Dia 1 · Viçosa', 'Manhã no centro histórico e na Igreja Matriz, almoço na cidade, visita a um engenho de cachaça e pôr do sol na Igreja do Céu. À noite, fogueira na frente do chalé.'],
    ['Dia 2 · Ubajara', 'Café da manhã sem pressa e saída para o Parque Nacional de Ubajara. Na volta, uma parada na Fazenda Santo Expedito.'],
    ['Dia 3 · Natureza', 'Cachoeiras de Viçosa pela manhã, com orientação da equipe, e tarde livre na Quinta, entre a rede e a banheira natural.']
  ],
  note: 'Acessos, horários e necessidade de agendamento dos passeios podem mudar. Confirme antes de sair; a equipe da Quinta ajuda pelo WhatsApp.'
};

// Perguntas com resposta confirmada pelo que o site já publica. Sem respostas para pagamento,
// cancelamento e política para crianças: dependem do anfitrião (TODO_DONO no relatório).
const faq = {
  title: 'Perguntas frequentes | Quinta dos Laranjais Chalés',
  description: 'Café da manhã, horários, pets, estacionamento, Wi-Fi, restaurante e como reservar: respostas para planejar a sua estadia na Quinta dos Laranjais.',
  groups: [
    {
      title: 'Reserva e chegada',
      items: [
        ['Como faço para reservar um chalé?', 'Escolha as datas e a quantidade de hóspedes na busca do site. Depois, você pode solicitar a reserva direta pelo WhatsApp, com condição especial, ou concluir online no sistema oficial de reservas da Quinta.'],
        ['Quais são os horários de check-in e check-out?', 'O check-in acontece das 14h às 17h, e o check-out deve ser feito até as 11h. Se for chegar fora dessa janela, avise com antecedência pelo WhatsApp que a gente combina a melhor forma de receber você.'],
        ['Onde fica a Quinta dos Laranjais?', 'No Sítio Tabatinga, zona rural de Viçosa do Ceará, a 4 km do centro da cidade, na Serra da Ibiapaba. O acesso é asfaltado, com apenas os últimos 500 metros em estrada de terra. A página Como chegar tem as rotas a partir de Fortaleza, Sobral, Teresina e outras cidades.'],
        ['Qual a distância da Quinta até o centro de Viçosa do Ceará?', 'Cerca de 4 km. A Quinta fica no Sítio Tabatinga, na zona rural, e o acesso é asfaltado, com apenas os últimos 500 metros em estrada de terra. De carro, o centro da cidade fica a poucos minutos.'],
        ['Precisa de carro para chegar à pousada?', 'É o mais prático. A Quinta fica na zona rural, a 4 km do centro de Viçosa do Ceará, e o estacionamento no local é gratuito. Se for chegar sem carro, fale com a gente pelo WhatsApp antes de reservar para combinar a chegada.'],
        ['Qual a diferença entre reservar pelo WhatsApp e pelo site?', 'Pelo WhatsApp você fala com a equipe e tem condição especial na reserva direta. Pelo site, depois de escolher as datas, você conclui online no sistema oficial de reservas da Quinta. Nos dois casos, o valor final e a disponibilidade são confirmados na reserva.'],
        ['Tem estacionamento?', 'Sim. O estacionamento fica no local, é gratuito e de uso exclusivo dos hóspedes. Como a Quinta está a cerca de 4 km do centro, ter o carro à mão facilita os passeios e a ida a restaurantes e atrações da região.'],
        ['Como tiro outras dúvidas antes de reservar?', 'Fale com a gente pelo WhatsApp, todos os dias, das 8h às 22h. Ajudamos com datas, escolha do chalé e roteiros pela serra.']
      ]
    },
    {
      title: 'Os chalés',
      items: [
        ['Quantas pessoas cabem em cada chalé?', 'O Laranja Lima e o Tangerina recebem até 5 pessoas e têm área gourmet. O Laranja da Terra, o Beija-flor e o Bromélia recebem até 3 pessoas. Para grupos maiores, a busca do site sugere combinações de dois ou três chalés.'],
        ['A Quinta é boa para casal? E para família com crianças?', 'Sim, para os dois. Casais costumam preferir o Beija-flor, o Bromélia e o Laranja da Terra, mais intimistas e para até 3 pessoas. Famílias e grupos de amigos ficam bem no Laranja Lima e no Tangerina, que recebem até 5 pessoas e têm área gourmet. Informe quantos adultos e crianças vão na reserva; para dúvidas sobre crianças, fale pelo WhatsApp.'],
        ['Qual chalé é melhor para uma família grande ou grupo de amigos?', 'O Laranja Lima e o Tangerina, com capacidade para até 5 pessoas cada e área gourmet equipada. Para mais de 5 pessoas, a busca do site sugere combinações de dois ou três chalés.'],
        ['Qual chalé é melhor para casal?', 'O Beija-flor e o Bromélia foram pensados para casais, com uma proposta mais intimista. O Laranja da Terra, o preferido dos hóspedes, também é ótimo para dois.'],
        ['Os chalés têm Wi-Fi e ar-condicionado?', 'Sim. Todos os chalés têm Wi-Fi, ar-condicionado e Smart TV.'],
        ['Quais chalés têm jacuzzi?', 'O Laranja Lima, o Laranja da Terra e o Tangerina têm jacuzzi rústica externa, no quintal do chalé.'],
        ['Posso levar meu animal de estimação?', 'Sim, os pets são bem-vindos: cada chalé recebe até 2 animais. Informe na reserva quantos vão com você.']
      ]
    },
    {
      title: 'Durante a estadia',
      items: [
        ['O café da manhã está incluso?', 'Sim. O café da manhã faz parte da experiência: é preparado com carinho, com frutas, pães e sabores da terra, para começar o dia sem pressa e cercado de natureza.'],
        ['Tem fogueira?', 'Sim. Na frente de cada chalé há uma lareira externa, e a fogueira à noite é cortesia da casa.'],
        ['A Quinta tem restaurante?', 'Sim, o Flor de Laranjeira: um restaurante intimista, com lareira, vinhos e gastronomia artesanal. Funciona de terça a domingo, no almoço (12h às 15h) e no jantar (18h às 22h).'],
        ['A equipe ajuda com passeios?', 'Ajuda, sim. Indicamos roteiros por Viçosa do Ceará, trilhas e cachoeiras, e passeios pela Serra da Ibiapaba, como o Parque Nacional de Ubajara. Quando necessário, indicamos guia local.']
      ]
    },
    {
      title: 'Viçosa do Ceará e a serra',
      items: [
        // TODO_DONO: confirmar meses de frio e de chuva em Viçosa do Ceará e incluir na resposta sobre o clima.
        ['Faz frio em Viçosa do Ceará? Qual a melhor época para ir?', 'Viçosa do Ceará tem clima de serra: dias agradáveis e noites mais frescas que no litoral, então vale levar um agasalho leve, principalmente para a fogueira. A melhor época depende do que você procura: as cachoeiras ficam mais bonitas depois das chuvas, e fora de feriados a cidade e a Quinta ficam ainda mais tranquilas.'],
        ['Em que cidade e estado fica a Quinta dos Laranjais?', 'Em Viçosa do Ceará, no noroeste do Ceará, no alto da Serra da Ibiapaba e perto da divisa com o Piauí. O endereço é Sítio Tabatinga, S/N, Zona Rural, Viçosa do Ceará – CE, CEP 62300-000.'],
        ['Viçosa do Ceará fica perto de Ubajara e Tianguá?', 'Sim. Da Quinta, Tianguá fica a cerca de 35 km (30 minutos) e Ubajara a cerca de 50 km (45 minutos), pela CE-187. O Parque Nacional de Ubajara fica a cerca de 1 hora. As três cidades fazem parte da Rota da Ibiapaba.'],
        ['O que fazer em Viçosa do Ceará em um fim de semana?', 'Em dois dias dá para combinar o centro histórico, a Igreja Matriz e o pôr do sol na Igreja do Céu em um dia, e um bate-volta a Ubajara ou às cachoeiras no outro, deixando a tarde livre para a varanda e a fogueira do chalé. O guia da Quinta traz o roteiro completo.']
      ]
    }
  ]
};

// Data da última revisão dos textos de fatos (FAQ, políticas, reservas, como chegar, guia). Atualize ao mudar o conteúdo.
const updated = { iso: '2026-12-19', label: '19 de dezembro de 2026' };

// Página "Informações e políticas". Só o que o site já publica; pagamento, sinal, cancelamento e regras para crianças
// dependem do anfitrião (TODO_DONO): enquanto isso a página manda combinar pelo WhatsApp, sem inventar regra.
const policiesPage = {
  title: 'Informações e políticas | Quinta dos Laranjais Chalés',
  description: 'Check-in, check-out, café da manhã, pets, estacionamento, Wi-Fi, restaurante e como reservar: as regras e informações da Quinta dos Laranjais.',
  intro: 'Reunimos em um só lugar o que costuma ser perguntado antes de reservar um chalé na Quinta dos Laranjais, em Viçosa do Ceará. Se faltar algo, fale com a gente pelo WhatsApp.',
  // TODO_DONO: política de cancelamento, sinal, formas de pagamento (Pix, cartão, parcelamento), idade e regras para crianças,
  // berço, acessibilidade e regras de silêncio. Quando confirmados, entram aqui e em paymentAccepted no JSON-LD.
  rows: [
    ['Check-in', 'Das 14h às 17h. Para chegar fora desse horário, avise pelo WhatsApp.'],
    ['Check-out', 'Até as 11h.'],
    ['Café da manhã', 'Incluso na diária, com frutas, pães e sabores da terra.'],
    ['Animais de estimação', 'Aceitos, até 2 por chalé. Informe na reserva quantos vão com você.'],
    ['Crianças', 'Informe quantos adultos e crianças vão ao fazer a busca ou a reserva. Para dúvidas sobre idade e condições, fale pelo WhatsApp.'],
    ['Capacidade', 'Laranja da Terra, Beija-flor e Bromélia: até 3 pessoas. Laranja Lima e Tangerina: até 5 pessoas. Para grupos maiores, a busca combina dois ou três chalés.'],
    ['Estacionamento', 'Gratuito, no local, de uso exclusivo dos hóspedes.'],
    ['Wi-Fi, ar-condicionado e Smart TV', 'Em todos os chalés.'],
    ['Fogueira', 'Cortesia da casa à noite. Cada chalé tem lareira externa.'],
    ['Restaurante Flor de Laranjeira', 'De terça a domingo, no almoço (12h às 15h) e no jantar (18h às 22h).'],
    ['Atendimento', 'Pelo WhatsApp, todos os dias, das 8h às 22h.'],
    ['Pagamento, sinal e cancelamento', 'As condições são combinadas no momento da reserva, pelo WhatsApp ou no sistema oficial de reservas. Pergunte antes de confirmar.'],
    ['Valores', 'O valor final e a disponibilidade são confirmados na reserva e variam conforme as datas e o chalé.']
  ]
};

// Página "Reservas": o caminho estável para pessoas e para assistentes de IA que iniciam reservas.
const reservationsPage = {
  title: 'Reservas | Quinta dos Laranjais Chalés',
  description: 'Como reservar um chalé na Quinta dos Laranjais, em Viçosa do Ceará: busca de datas no site, WhatsApp com condição especial ou reserva online.',
  intro: 'Há três caminhos para reservar um chalé na Quinta dos Laranjais. Escolha o que for mais prático: o valor final e a disponibilidade são sempre confirmados na reserva.',
  steps: [
    ['Escolha datas e hóspedes', 'Na busca do site, informe check-in, check-out, adultos, crianças e pets. Mostramos os chalés compatíveis, do menor valor de referência ao maior.'],
    ['Confirme a disponibilidade', 'A busca consulta a disponibilidade no sistema de reservas da Quinta; a confirmação final acontece na hora de reservar.'],
    ['Finalize a reserva', 'Peça a reserva direta pelo WhatsApp, com condição especial, ou conclua online no sistema oficial de reservas.']
  ]
};

// Guia/blog: estrutura pronta e dois rascunhos. Rascunhos ficam fora do índice e do sitemap até revisão.
const posts = [
  {
    slug: 'melhor-epoca-para-visitar-vicosa-do-ceara', draft: true,
    title: 'Melhor época para visitar Viçosa do Ceará | Quinta dos Laranjais',
    heading: 'Melhor época para visitar Viçosa do Ceará',
    description: 'Clima de serra, cachoeiras cheias ou dias secos e ensolarados: como escolher a melhor época para a sua viagem a Viçosa do Ceará.',
    image: 'igreja-do-ceu', imageDir: 'vicosa', alt: 'Igreja do Céu no alto do morro em Viçosa do Ceará',
    sections: [
      ['Clima de serra o ano todo', ['Viçosa do Ceará fica no alto da Serra da Ibiapaba, e isso muda tudo: os dias são agradáveis e as noites, mais frescas que no restante do estado. É o tipo de lugar que combina com rede, fogueira e café quentinho em qualquer época.'], '<!-- TODO_DONO: confirmar meses de chuva e de seca na região e a época em que as noites ficam mais frias. -->'],
      ['Para quem quer cachoeiras', ['As cachoeiras ficam mais bonitas depois das chuvas. Se esse é o seu objetivo, pergunte à equipe da Quinta como estão as quedas e os acessos antes de marcar as datas.'], '<!-- TODO_DONO: indicar os meses em que as cachoeiras costumam estar cheias. -->'],
      ['Para quem quer descanso', ['Fora de feriados, a cidade fica ainda mais tranquila, e a Quinta também. É a época ideal para dias de varanda, leitura e banheira natural.'], ''],
      ['Eventos na cidade', ['Viçosa tem um calendário de festas e eventos que movimenta a cidade em algumas épocas do ano. Fale com a gente para saber o que estará acontecendo nas suas datas.'], '<!-- TODO_DONO: listar eventos confirmados (ex.: festival de inverno, festas religiosas) com as datas habituais. -->']
    ]
  },
  {
    slug: 'roteiro-de-3-dias-na-serra-da-ibiapaba', draft: true,
    title: 'Roteiro de 3 dias na Serra da Ibiapaba | Quinta dos Laranjais',
    heading: 'Roteiro de 3 dias na Serra da Ibiapaba',
    description: 'Três dias entre Viçosa do Ceará, Tianguá e Ubajara: centro histórico, engenhos, cachoeiras e o Parque Nacional de Ubajara, com base na Quinta dos Laranjais.',
    image: 'teleferico', imageDir: 'ubajara', alt: 'Bondinho do Parque Nacional de Ubajara sobre o vale',
    sections: [
      ['Dia 1: Viçosa do Ceará', ['Comece pelo centro histórico e pela Igreja Matriz. Depois do almoço, visite um engenho de cachaça e termine o dia no alto do morro, na Igreja do Céu. À noite, a fogueira espera você na frente do chalé.'], ''],
      ['Dia 2: Ubajara', ['Saia depois do café da manhã para o Parque Nacional de Ubajara, a cerca de uma hora da Quinta. Reserve o dia para as trilhas, os mirantes e a Gruta de Ubajara. Na volta, faça uma parada na Fazenda Santo Expedito.'], '<!-- TODO_DONO: confirmar horários do bondinho e da gruta antes de publicar. -->'],
      ['Dia 3: Tianguá e as cachoeiras', ['Pela manhã, conheça uma das cachoeiras de Viçosa, com a orientação da equipe. À tarde, vá até o Sítio do Bosco, em Tianguá, para ver o pôr do sol do mirante.'], '']
    ]
  }
];

// Páginas legais (/politica-de-privacidade e /termos-de-uso). Descrevem só o que o site faz de fato (sem cookies,
// sem analytics; serviços externos conferidos no código em 2026-12-19). Formato de cada seção:
//   texto = parágrafo · array = lista · { h: '...' } = subtítulo · [texto](/endereço) = link.
// Razão social e CNPJ vêm de SiteConfig.business (legalName, taxId). TODO_DONO: nome do encarregado de dados, se houver (LGPD, art. 41).
const legalUpdated = { iso: '2026-12-19', label: '19 de dezembro de 2026' };

const privacyPage = {
  title: 'Política de privacidade | Quinta dos Laranjais Chalés',
  description: 'Como a Quinta dos Laranjais Chalés trata seus dados no site, no WhatsApp e na reserva, conforme a LGPD: o que coletamos, para quê, com quem e seus direitos.',
  lead: 'Como cuidamos dos seus dados no site, no WhatsApp e na sua reserva.',
  intro: 'Esta política explica, em linguagem simples, quais dados pessoais a Quinta dos Laranjais Chalés trata, por que, com quem compartilha e como você pode exercer os seus direitos, conforme a Lei Geral de Proteção de Dados (Lei nº 13.709/2018, LGPD).',
  sections: [
    {
      id: 'em-poucas-palavras', title: 'Em poucas palavras',
      blocks: [[
        'O site não tem cadastro, login nem formulário de dados pessoais.',
        'Não usamos cookies de rastreamento, de publicidade nem ferramentas de análise de visitas.',
        'Não vendemos nem alugamos dados pessoais.',
        'Usamos os seus dados para responder você, cuidar da reserva e cumprir a lei.',
        'Você pode pedir acesso, correção ou exclusão dos seus dados a qualquer momento pelo WhatsApp.'
      ]]
    },
    {
      id: 'quem-cuida-dos-seus-dados', title: 'Quem cuida dos seus dados',
      blocks: [
        'A controladora dos dados é a Quinta dos Laranjais Chales LTDA, CNPJ 53.028.850/0001-64, que opera a Quinta dos Laranjais Chalés no Sítio Tabatinga, S/N, Zona Rural, Viçosa do Ceará – CE, CEP 62300-000. Para qualquer assunto sobre privacidade, fale com a gente pelo [WhatsApp +55 (88) 99927-9960](whatsapp), todos os dias, das 8h às 22h.'
      ]
    },
    {
      id: 'dados-que-tratamos', title: 'Quais dados tratamos',
      blocks: [
        { h: 'Ao navegar pelo site' },
        'Como qualquer site, o nosso é entregue por um provedor de hospedagem, que registra dados técnicos de cada acesso: endereço IP, tipo de navegador e de aparelho, página visitada, data e hora. Esses registros servem para manter o site no ar e seguro, e não são usados para identificar você.',
        { h: 'Ao buscar datas' },
        'As datas de check-in e check-out e a quantidade de adultos, crianças e pets que você escolhe vão no endereço da página de resultados e são usadas apenas para consultar a disponibilidade dos chalés no nosso sistema de reservas. Essas informações não identificam você e não ficam guardadas por nós.',
        { h: 'Ao calcular uma rota' },
        'No mapa, se você digitar um ponto de partida, o texto é enviado à Geoapify, serviço que sugere endereços e traça o caminho até a Quinta. Não guardamos esse endereço. Se preferir, digite apenas a cidade ou um ponto de referência.',
        { h: 'Ao falar com a gente pelo WhatsApp' },
        'Recebemos o seu nome e número como aparecem no aplicativo, as mensagens e o que você decidir compartilhar: datas, quantidade de hóspedes, idade das crianças, pets e preferências para a estadia.',
        { h: 'Ao reservar e se hospedar' },
        'Para confirmar a reserva e registrar a hospedagem, pedimos os dados necessários do responsável e dos acompanhantes, como nome completo, documento de identificação, data de nascimento, telefone e endereço, além dos dados da reserva e do pagamento. Quando a reserva é feita online, você informa esses dados diretamente no sistema oficial de reservas.',
        'Pagamentos são processados pelo sistema de reservas ou pela instituição de pagamento escolhida. Nunca envie senhas ou os dados completos de cartão por mensagem.',
        { h: 'Informações sensíveis' },
        'Só tratamos informações como restrições alimentares, condições de saúde ou necessidades de acessibilidade se você decidir nos contar, e apenas para cuidar melhor da sua estadia.'
      ]
    },
    {
      id: 'para-que-usamos', title: 'Para que usamos os seus dados',
      blocks: [
        'Cada uso tem uma base prevista na LGPD:',
        [
          'Responder dúvidas, fazer orçamentos e confirmar reservas — para executar o contrato de hospedagem e os passos que vêm antes dele.',
          'Registrar os hóspedes e emitir documentos fiscais — para cumprir obrigações legais, como a ficha de registro de hóspedes prevista na legislação de turismo.',
          'Manter o site funcionando e protegido, e melhorar o nosso atendimento — com base no nosso legítimo interesse, sempre respeitando os seus direitos.',
          'Enviar novidades ou ofertas — somente se você pedir ou autorizar, e você pode cancelar quando quiser.'
        ],
        'Não usamos os seus dados para decisões automatizadas nem para criar perfis de publicidade.'
      ]
    },
    {
      id: 'com-quem-compartilhamos', title: 'Com quem compartilhamos',
      blocks: [
        'Compartilhamos o mínimo necessário, apenas com quem nos ajuda a prestar o serviço:',
        [
          'Hospedin e o motor de reservas online (HotelLink) — gestão de disponibilidade e das reservas.',
          'Vercel — hospedagem do site.',
          'Geoapify — sugestão de endereços e cálculo de rotas no mapa.',
          'OpenFreeMap e unpkg — imagens do mapa e componentes que fazem o mapa funcionar; recebem dados técnicos do acesso, como o endereço IP.',
          'Open-Meteo — temperatura atual da serra; a consulta usa as coordenadas da Quinta, não as suas.',
          'WhatsApp (Meta) — a nossa conversa com você.',
          'Instituições de pagamento e contabilidade — para receber os valores e cumprir obrigações fiscais.',
          'Autoridades públicas — quando a lei ou uma ordem judicial exigir.'
        ],
        'O site também tem links para Airbnb, Instagram, Google Maps e Waze. Ao abri-los, você passa a usar serviços de terceiros, com políticas de privacidade próprias.'
      ]
    },
    {
      id: 'transferencia-internacional', title: 'Dados fora do Brasil',
      blocks: [
        'Alguns desses fornecedores mantêm servidores em outros países. Nesses casos, a transferência acontece nas hipóteses permitidas pela LGPD, e escolhemos serviços com padrões de segurança e proteção de dados reconhecidos.'
      ]
    },
    {
      id: 'cookies', title: 'Cookies e armazenamento no navegador',
      blocks: [
        'O site não usa cookies de rastreamento, de publicidade ou de estatísticas de visitas, por isso não exibimos aviso de cookies.',
        'Usamos apenas o armazenamento de sessão do navegador para uma tarefa técnica: lembrar, por alguns segundos, que uma busca foi iniciada, e mostrar a transição até os resultados. Essa informação não identifica você e é apagada quando a aba é fechada.'
      ]
    },
    {
      id: 'por-quanto-tempo', title: 'Por quanto tempo guardamos',
      blocks: [
        [
          'Datas buscadas e endereços digitados no mapa: não são guardados por nós.',
          'Conversas e orçamentos que não viraram reserva: pelo tempo necessário para atender você.',
          'Dados de reservas e registros de hóspedes: pelo prazo exigido pelas legislações fiscal, de turismo e de defesa do consumidor, e pelo tempo necessário para defender direitos.',
          'Registros técnicos de acesso: pelo período definido pelo provedor de hospedagem e pela lei.'
        ],
        'Encerrados esses prazos, os dados são apagados ou anonimizados.'
      ]
    },
    {
      id: 'seguranca', title: 'Como protegemos os seus dados',
      blocks: [
        'O site funciona só com conexão segura (HTTPS) e cabeçalhos de segurança. As credenciais do sistema de reservas ficam no servidor, nunca no navegador, e o acesso aos dados de hóspedes é restrito a quem cuida das reservas.',
        'Nenhum sistema é totalmente imune a falhas. Se acontecer um incidente de segurança que possa trazer risco ou dano relevante a você, vamos comunicar os afetados e a Autoridade Nacional de Proteção de Dados (ANPD), como determina a LGPD.'
      ]
    },
    {
      id: 'seus-direitos', title: 'Os seus direitos',
      blocks: [
        'A LGPD garante a você, a qualquer momento:',
        [
          'confirmar se tratamos dados seus e ter acesso a eles;',
          'corrigir dados incompletos, inexatos ou desatualizados;',
          'pedir a anonimização, o bloqueio ou a eliminação de dados desnecessários ou tratados em desconformidade com a lei;',
          'pedir a portabilidade dos dados a outro fornecedor;',
          'saber com quem compartilhamos os seus dados;',
          'retirar o consentimento e pedir a eliminação dos dados tratados com base nele;',
          'se opor a um tratamento que considere irregular.'
        ],
        'Para exercer qualquer um deles, chame a gente no [WhatsApp](whatsapp). Podemos pedir uma confirmação de identidade para proteger você, e respondemos em até 15 dias. Alguns dados precisam ser mantidos por obrigação legal mesmo após o pedido; quando for o caso, explicamos o motivo.',
        'Você também pode apresentar reclamação à Autoridade Nacional de Proteção de Dados, pelo site [gov.br/anpd](https://www.gov.br/anpd).'
      ]
    },
    {
      id: 'criancas', title: 'Crianças e adolescentes',
      blocks: [
        'O site não é direcionado a crianças. Dados de crianças e adolescentes, como nome e idade dos pequenos hóspedes, só são tratados quando informados pelos pais ou responsáveis, para a reserva e o registro da hospedagem, sempre no melhor interesse deles.'
      ]
    },
    {
      id: 'mudancas', title: 'Mudanças nesta política',
      blocks: [
        'Podemos atualizar esta política quando o site ou os nossos serviços mudarem. A data da última revisão fica no fim da página; mudanças importantes também serão destacadas aqui.'
      ]
    }
  ]
};

const termsPage = {
  title: 'Termos de uso | Quinta dos Laranjais Chalés',
  description: 'Regras de uso do site da Quinta dos Laranjais Chalés: valores de referência, como funcionam as reservas, conteúdo, links externos e responsabilidades.',
  lead: 'As regras para usar o site e reservar a sua estadia com tranquilidade.',
  intro: 'Estes termos explicam como funciona o site da Quinta dos Laranjais Chalés, em Viçosa do Ceará, e o que esperar ao usá-lo para conhecer os chalés e reservar. Ao navegar pelo site, você concorda com eles.',
  sections: [
    {
      id: 'sobre-estes-termos', title: 'Sobre estes termos',
      blocks: [
        'O site é mantido pela Quinta dos Laranjais Chales LTDA, CNPJ 53.028.850/0001-64, com sede no Sítio Tabatinga, S/N, Zona Rural, Viçosa do Ceará – CE, CEP 62300-000. Leia estes termos junto com a [Política de privacidade](/politica-de-privacidade), que explica como tratamos os seus dados.',
        'Nada aqui afasta os direitos garantidos pelo Código de Defesa do Consumidor.'
      ]
    },
    {
      id: 'o-que-o-site-oferece', title: 'O que o site oferece',
      blocks: [
        'O site apresenta a Quinta, os chalés, as experiências, o restaurante Flor de Laranjeira e a região, e ajuda você a encontrar datas e chalés compatíveis com o seu grupo. A partir dele, você pode falar com a nossa equipe pelo WhatsApp ou seguir para o sistema oficial de reservas.',
        'O site, por si só, não conclui reservas e não recebe pagamentos.'
      ]
    },
    {
      id: 'disponibilidade-e-valores', title: 'Disponibilidade e valores',
      blocks: [
        'A busca consulta a disponibilidade no nosso sistema de reservas no momento em que você pesquisa. Mesmo assim, o resultado pode mudar até a confirmação: outra pessoa pode reservar as mesmas datas, e algumas datas têm regras próprias, como número mínimo de diárias.',
        'Os valores “a partir de” são valores de referência, calculados para dois adultos, e servem para comparar os chalés. O valor final, com eventuais taxas, e a disponibilidade são sempre informados e confirmados no momento da reserva.'
      ]
    },
    {
      id: 'reservas', title: 'Reservas',
      blocks: [
        'Você pode reservar de duas formas:',
        [
          'pelo WhatsApp, falando direto com a nossa equipe, com condição especial para reserva direta;',
          'online, no sistema oficial de reservas da Quinta, que tem termos e política de privacidade próprios.'
        ],
        'Antes de confirmar, informamos o valor total, as formas de pagamento, o sinal, se houver, e as condições de cancelamento e alteração. A reserva só vale depois de confirmada por nós ou pelo sistema de reservas.',
        'Quem faz a reserva é responsável pela veracidade das informações dos hóspedes, como quantidade de adultos, crianças e pets. Os detalhes de horários e regras estão em [Informações e políticas](/informacoes-e-politicas), e o passo a passo em [Reservas](/reservas).'
      ]
    },
    {
      id: 'durante-a-estadia', title: 'Durante a estadia',
      blocks: [
        [
          'O check-in acontece das 14h às 17h e o check-out até as 11h. Para chegar fora desse horário, combine antes pelo WhatsApp.',
          'Cada chalé tem uma capacidade máxima de hóspedes, que precisa ser respeitada.',
          'Pets são bem-vindos, até 2 por chalé, desde que informados na reserva.',
          'A Quinta é uma propriedade rural privada: você poderá encontrar familiares da anfitriã e pessoas que trabalham no espaço.',
          'Pedimos cuidado com os chalés, o jardim e a natureza ao redor. Danos causados à propriedade podem ser cobrados, na forma da lei.'
        ]
      ]
    },
    {
      id: 'fotos-textos-e-marca', title: 'Fotos, textos e marca',
      blocks: [
        'Fotos, textos, ilustrações, logotipo e o nome Quinta dos Laranjais pertencem à Quinta ou são usados com autorização. Você pode compartilhar links e páginas do site, mas não pode copiar ou usar esse conteúdo para fins comerciais sem nossa autorização por escrito.',
        'As fotos mostram os chalés e os espaços como eles são, mas detalhes de decoração, enxoval e paisagem podem variar com o tempo e as estações.',
        'As avaliações exibidas foram publicadas por hóspedes no Airbnb, pertencem aos seus autores e são reproduzidas sem alteração do conteúdo.'
      ]
    },
    {
      id: 'uso-adequado', title: 'Uso adequado do site',
      blocks: [
        'Ao usar o site, você se compromete a não:',
        [
          'tentar acessar áreas restritas, sistemas ou dados que não sejam públicos;',
          'sobrecarregar o site ou a busca com consultas automatizadas em excesso;',
          'usar o site para qualquer fim ilegal ou que prejudique a Quinta, os hóspedes ou terceiros.'
        ]
      ]
    },
    {
      id: 'servicos-de-terceiros', title: 'Links e serviços de terceiros',
      blocks: [
        'O site usa ou leva a serviços de outras empresas, como WhatsApp, o sistema de reservas, Airbnb, Instagram, Google Maps, Waze e os serviços de mapa, rota e temperatura. Cada um tem os próprios termos e funciona sob responsabilidade de quem o oferece.'
      ]
    },
    {
      id: 'informacoes-do-site', title: 'Informações do site',
      blocks: [
        'Trabalhamos para manter tudo correto e atualizado, mas algumas informações são aproximadas por natureza:',
        [
          'distâncias e tempos de viagem são estimativas de aplicativos de rota; confira o trajeto antes de sair;',
          'a temperatura exibida é uma estimativa de serviço meteorológico;',
          'horários, preços e acessos de passeios, parques e atrações da região dependem de terceiros e podem mudar.'
        ],
        'O site pode ficar fora do ar por manutenção ou por falhas de fornecedores. Se precisar de uma informação com urgência, fale com a gente pelo [WhatsApp](whatsapp).'
      ]
    },
    {
      id: 'mudancas', title: 'Mudanças nestes termos',
      blocks: [
        'Podemos atualizar estes termos quando o site ou os nossos serviços mudarem. A versão válida é sempre a publicada nesta página, com a data da última revisão no fim. Reservas já confirmadas seguem as condições aceitas no momento da confirmação.'
      ]
    },
    {
      id: 'lei-e-foro', title: 'Lei aplicável e foro',
      blocks: [
        'Estes termos seguem as leis brasileiras. Se surgir alguma divergência, vamos primeiro tentar resolver por conversa. Se não for possível, fica eleito o foro do domicílio do consumidor, como prevê o Código de Defesa do Consumidor.'
      ]
    }
  ]
};

module.exports = { updated, policiesPage, reservationsPage, chalets, chaletOrder, chaletsPage, howToGet, guide, faq, posts, legalUpdated, privacyPage, termsPage };
