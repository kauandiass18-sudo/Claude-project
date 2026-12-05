/*
 * Barbearia Santeles · configurações
 * ---------------------------------------------------------------
 * Tudo o que muda (preços, estilos, WhatsApp, endereço e horários)
 * fica neste arquivo. O resto do site lê daqui.
 *
 * Fonte dos dados: artes publicadas no Instagram @barbearia_santeles.
 */
window.SANTELES = {
  nome: "Barbearia Santeles",

  // WhatsApp que RECEBE os agendamentos: 55 + DDD + número, só números.
  whatsapp: "5549999358455",
  whatsappExibicao: "(49) 99935-8455",

  // Mensagem que abre quando a pessoa toca em "Chamar no WhatsApp" (fora do agendamento).
  mensagemContato: "Olá! Vim pelo site da Barbearia Santeles e queria tirar uma dúvida.",

  instagram: "barbearia_santeles",

  endereco: {
    rua: "Rua São Pedro, Casa 2",
    bairro: "Bairro São Cristóvão",
    cidade: "Faxinal dos Guedes",
    uf: "SC"
  },

  // Botão "Como chegar". É uma busca pelo endereço no Google Maps.
  // Se a barbearia tiver o link exato do Google Maps, cole aqui no lugar.
  mapa: "https://www.google.com/maps/search/?api=1&query=Rua%20S%C3%A3o%20Pedro%202%2C%20S%C3%A3o%20Crist%C3%B3v%C3%A3o%2C%20Faxinal%20dos%20Guedes%20-%20SC",

  /*
   * Estilos e preços.
   * - preco: número em reais. Use null para "Sob consulta".
   * - foto: nome do arquivo em assets/img (sem extensão). Sem foto, o card
   *   vira um cartaz só de texto.
   * - frase: (só no cartaz de texto) a frase pequena embaixo do preço.
   * - thumb: foto pequena usada na lista do agendamento.
   */
  servicos: [
    {
      id: "corte",
      nome: "Corte",
      preco: 35,
      resumo: "Degradê, social, do seu jeito",
      descricao: "O de sempre, do jeito que você pedir, com acabamento na régua.",
      foto: null,
      frase: "Qualidade e estilo para você.",
      thumb: "corte"
    },
    {
      id: "freestyle",
      nome: "Corte + Freestyle",
      preco: 50,
      resumo: "Desenho na lateral",
      descricao: "Degradê com desenho riscado na lateral, do traço fino ao mais ousado.",
      foto: "freestyle",
      alt: "Corte com degradê e desenho freestyle riscado na lateral da cabeça",
      largura: 646,
      altura: 548
    },
    {
      id: "pigmentacao",
      nome: "Corte + Pigmentação",
      preco: 50,
      resumo: "Contorno marcado e mais cor",
      descricao: "Degradê com pigmentação, que reforça o contorno e deixa o corte mais definido.",
      foto: "pigmentacao",
      alt: "Cabelo crespo curto com degradê baixo, pigmentação e contorno marcado na testa",
      largura: 669,
      altura: 534
    },
    {
      id: "luzes",
      nome: "Luzes + Corte",
      preco: 150,
      resumo: "Mechas claras nas pontas",
      descricao: "Luzes espalhadas pelas pontas, com o corte feito junto.",
      foto: "luzes",
      alt: "Cabelo castanho com luzes claras nas pontas, penteado com textura",
      largura: 669,
      altura: 471
    },
    {
      id: "nevou",
      nome: "Nevou completo",
      preco: null,
      resumo: "Platinado total",
      descricao: "Platinado do começo ao fim, no branco gelo. O valor é combinado pelo WhatsApp.",
      foto: "nevou",
      alt: "Cabelo curto platinado, totalmente branco, com contorno marcado",
      largura: 669,
      altura: 519
    }
  ],

  /*
   * Agenda que aparece no agendamento.
   * ATENÇÃO: confirme estes horários com a barbearia antes de divulgar.
   * O cliente escolhe um horário de PREFERÊNCIA e a barbearia confirma
   * pelo WhatsApp.
   */
  agenda: {
    diasFechados: [0],      // 0 = domingo, 1 = segunda ... 6 = sábado
    abre: "09:00",
    fecha: "19:00",         // o último horário oferecido é fecha − intervalo
    intervaloMin: 30,       // de quantos em quantos minutos
    diasAFrente: 14,        // quantos dias aparecem para escolher
    antecedenciaMin: 30,    // hoje, só aparecem horários a partir de agora + isso

    // Opcional: horário diferente em algum dia da semana.
    // Ex.: porDia: { 6: { abre: "08:00", fecha: "17:00" } }  (sábado)
    porDia: {},

    // Opcional: pausa sem atendimento, em todos os dias.
    // Ex.: pausa: { inicio: "12:00", fim: "13:30" }
    pausa: null
  },

  /*
   * Depoimentos de clientes. Coloque só depoimentos REAIS.
   * Com a lista vazia, a seção não aparece.
   * Ex.: { nome: "João", texto: "Melhor degradê da cidade." }
   */
  depoimentos: []
};
