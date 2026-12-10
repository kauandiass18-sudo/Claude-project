/* ==========================================================================
   Rafa's Pizzaria · CONFIGURAÇÃO
   Tudo o que muda no dia a dia fica aqui: WhatsApp, horários, preços e sabores.
   Não precisa mexer no resto do código.
   ========================================================================== */

window.RAFAS = {
  nome: "Rafa's Pizzaria",
  cidade: "Vargeão · SC",

  // WhatsApp que recebe os pedidos: 55 + DDD + número, só números.
  whatsapp: "5549920037842",
  whatsappExibicao: "(49) 92003-7842",

  instagram: "https://www.instagram.com/rafas.pizzaria/",
  instagramUsuario: "@rafas.pizzaria",

  // Horário do forno. Dias: 0 = domingo, 1 = segunda ... 6 = sábado.
  // Hoje: quarta a segunda, das 19h às 22h (terça fechado).
  horario: {
    abre: "19:00",
    fecha: "22:00",
    dias: [1, 3, 4, 5, 6, 0],
    fuso: "America/Sao_Paulo"
  },

  // Tamanhos
  tamanhos: {
    P: { nome: "Pequena", cm: 25, fatias: 8 },
    G: { nome: "Grande", cm: 35, fatias: 12 }
  },

  // Preço base de cada categoria (R$)
  precos: {
    tradicional:  { P: 35, G: 65 },
    especial:     { P: 40, G: 70 },
    doce:         { P: 35, G: 65 },
    doceEspecial: { P: 40, G: 70 }
  },

  // "A cada sabor adicionado, valor de R$ 5,00 de acréscimo"
  saborExtra: 5,

  // Borda recheada: + R$ 10
  borda: {
    preco: 10,
    salgada: ["Cheddar", "Catupiry"],
    doce: ["Chocolate preto", "Chocolate branco"]
  },

  // CONFIRMAR COM A PIZZARIA: quantos sabores cabem em cada tamanho.
  maxSabores: { P: 2, G: 3 },

  // CONFIRMAR COM A PIZZARIA: formas de pagamento aceitas na entrega.
  pagamentos: ["Pix", "Cartão", "Dinheiro"],

  entrega: {
    cidade: "Vargeão",
    // Taxa única para a cidade toda (ex.: 5). null = "a Rafa's confirma no WhatsApp".
    taxa: null,
    // Ou taxa por bairro. Se preencher, o cliente escolhe o bairro na sacola.
    // Ex.: { nome: "Centro", taxa: 5 }
    bairros: [],
    // Tempo médio (ex.: "40 a 60 min"). Vazio = não mostra.
    tempo: "",
    // Retirada no balcão. Se a Rafa's aceitar, mude para true e preencha o endereço.
    retirada: false,
    enderecoRetirada: ""
  },

  // Promoções. Vazio = a seção não aparece.
  // Ex.: { titulo: "Duas grandes", texto: "2 pizzas G tradicionais", preco: 120 }
  promocoes: [],

  // Fotos reais (assets/img/sabores/<nome>.webp). Os sabores com foto aparecem
  // em "Clássicos da casa". Os demais usam a ilustração desenhada pelo site.
  fotos: {
    "calabresa": "calabresa",
    "bacon": "bacon",
    "bacon-com-milho": "bacon-com-milho",
    "brasileira": "brasileira",
    "brocolis": "brocolis"
  },

  // As fotos atuais foram geradas para a apresentação (não são das pizzas reais).
  // Quando tiver as fotos da Rafa's, troque os arquivos (mesmos nomes) e mude para false.
  imagensIlustrativas: true,

  // Depoimentos REAIS de clientes (copie dos feedbacks do Instagram).
  // Enquanto estiver vazio, a seção mostra o link para os feedbacks no Instagram.
  // Formato: { nome: "Fulano", texto: "A melhor pizza de Vargeão!" }
  depoimentos: [],

  // Todas as salgadas levam: molho, mussarela e orégano.
  baseSalgada: "molho, mussarela e orégano",

  categorias: {
    tradicional:  { nome: "Salgadas tradicionais", curto: "Tradicionais", tipo: "salgada" },
    especial:     { nome: "Salgadas especiais",    curto: "Especiais",    tipo: "salgada" },
    doce:         { nome: "Doces",                 curto: "Doces",        tipo: "doce" },
    doceEspecial: { nome: "Doces especiais",       curto: "Doces especiais", tipo: "doce" }
  },

  // Cardápio (do Instagram da Rafa's, 17/11/2025).
  // img = nome do arquivo em assets/img/sabores/ (sem extensão).
  cardapio: [
    // ---------- SALGADAS TRADICIONAIS ----------
    { id: "bacon", nome: "Bacon", categoria: "tradicional", img: "bacon",
      ingredientes: "Bacon em cubos e tiras, azeitona" },
    { id: "bacon-com-milho", nome: "Bacon com Milho", categoria: "tradicional", img: "bacon-com-milho",
      ingredientes: "Bacon em cubos e tiras, milho, catupiry" },
    { id: "brasileira", nome: "Brasileira", categoria: "tradicional", img: "brasileira",
      ingredientes: "Frango desfiado, milho, ervilha, bacon, catupiry" },
    { id: "calabresa", nome: "Calabresa", categoria: "tradicional", img: "calabresa",
      ingredientes: "Calabresa, cebola, azeitona" },
    { id: "brocolis", nome: "Brócolis", categoria: "tradicional", img: "brocolis",
      ingredientes: "Brócolis, catupiry" },
    { id: "doritos", nome: "Doritos", categoria: "tradicional", img: "doritos",
      ingredientes: "Provolone, cheddar, Doritos, lemon pepper" },
    { id: "file-mostarda", nome: "Filé ao Molho Mostarda", categoria: "tradicional", img: "file-mostarda",
      ingredientes: "Filé ao molho mostarda, batata palha" },
    { id: "lombo", nome: "Lombo Canadense", categoria: "tradicional", img: "lombo",
      ingredientes: "Lombo canadense, catupiry, cebola, azeitona" },
    { id: "margherita", nome: "Margherita", categoria: "tradicional", img: "margherita",
      ingredientes: "Tomate, manjericão, mussarela de búfala" },
    { id: "mandioca-bacon", nome: "Mandioca com Bacon", categoria: "tradicional", img: "mandioca-bacon",
      ingredientes: "Mandioca, bacon, cebola, catupiry" },
    { id: "portuguesa", nome: "Portuguesa", categoria: "tradicional", img: "portuguesa",
      ingredientes: "Milho, pimentão, cebola, ovos, azeitona, tomate" },
    { id: "strogonoff", nome: "Strogonoff de Frango", categoria: "tradicional", img: "strogonoff",
      ingredientes: "Strogonoff de frango, catupiry, batata palha" },
    { id: "vegetariana", nome: "Vegetariana", categoria: "tradicional", img: "vegetariana",
      ingredientes: "Tomate, palmito, milho, ervilha, champignon, brócolis, catupiry" },
    { id: "frango-catupiry", nome: "Frango com Catupiry", categoria: "tradicional", img: "frango-catupiry",
      ingredientes: "Frango desfiado, azeitona, catupiry" },

    // ---------- SALGADAS ESPECIAIS ----------
    { id: "americana", nome: "Americana", categoria: "especial", img: "americana",
      ingredientes: "Presunto, champignon, catupiry, bacon, azeitona" },
    { id: "brocolis-bacon", nome: "Brócolis com Bacon", categoria: "especial", img: "brocolis-bacon",
      ingredientes: "Brócolis, bacon, mussarela de búfala, catupiry" },
    { id: "cinco-queijos", nome: "5 Queijos", categoria: "especial", img: "cinco-queijos",
      ingredientes: "Provolone, cheddar, catupiry, mussarela de búfala, parmesão" },
    { id: "cinco-queijos-bacon", nome: "5 Queijos com Bacon", categoria: "especial", img: "cinco-queijos-bacon",
      ingredientes: "Provolone, cheddar, catupiry, mussarela de búfala, parmesão, bacon" },
    { id: "toscana", nome: "Toscana", categoria: "especial", img: "toscana",
      ingredientes: "Calabresa, ovos, catupiry, manjericão, tomate-cereja, azeitona" },
    { id: "parma", nome: "Presunto Parma", categoria: "especial", img: "parma",
      ingredientes: "Presunto Parma, figo, tomate-cereja, mussarela de búfala, azeitona" },

    // ---------- DOCES ----------
    { id: "abacaxi", nome: "Abacaxi", categoria: "doce", img: "abacaxi",
      ingredientes: "Chocolate branco, abacaxi e canela" },
    { id: "banana", nome: "Banana", categoria: "doce", img: "banana",
      ingredientes: "Chocolate branco, banana e canela" },
    { id: "charge", nome: "Charge", categoria: "doce", img: "charge",
      ingredientes: "Caramelo, chocolate preto e amendoim" },
    { id: "morango", nome: "Morango", categoria: "doce", img: "morango",
      ingredientes: "Chocolate branco ou preto e morango" },
    { id: "prestigio", nome: "Prestígio", categoria: "doce", img: "prestigio",
      ingredientes: "Chocolate preto, coco ralado e Prestígio" },
    { id: "california", nome: "Califórnia", categoria: "doce", img: "california",
      ingredientes: "Chocolate branco, mussarela, banana, abacaxi, cereja, figo, morango e pêssego" },

    // ---------- DOCES ESPECIAIS ----------
    { id: "kinder", nome: "Kinder Bueno", categoria: "doceEspecial", img: "kinder",
      ingredientes: "Chocolate preto, leite Ninho e Kinder Bueno" },
    { id: "oreo", nome: "Oreo", categoria: "doceEspecial", img: "oreo",
      ingredientes: "Chocolate preto e branco e biscoito Oreo" },
    { id: "kitkat", nome: "KitKat", categoria: "doceEspecial", img: "kitkat",
      ingredientes: "Pasta de KitKat, KitKat e morango" },
    { id: "nutella", nome: "Nutella", categoria: "doceEspecial", img: "nutella",
      ingredientes: "Pasta de Nutella e morango" }
  ]
};
