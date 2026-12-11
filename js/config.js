/* ==========================================================================
   TESOURA DE OURO — dados da barbearia
   Único arquivo a editar para trocar telefone, horários, serviços e valores.
   ATENÇÃO: os valores abaixo são ILUSTRATIVOS (valoresIlustrativos: true).
   Troque pelos preços reais e mude para false antes de publicar.
   Serviço sem `preco` aparece como "Consultar valor".
   ========================================================================== */
window.TDO = {
  nome: "Barbearia Tesoura de Ouro",
  cidade: "São Gotardo, Minas Gerais",
  fuso: "America/Sao_Paulo",
  endereco: {
    linha1: "Praça São Sebastião",
    linha2: "Centro, São Gotardo/MG",
    cep: "38800-000",
    busca: "https://www.google.com/maps/search/?api=1&query=Barbearia+Tesoura+de+Ouro+S%C3%A3o+Gotardo+MG",
    rota: "https://www.google.com/maps/dir/?api=1&destination=Barbearia+Tesoura+de+Ouro+Pra%C3%A7a+S%C3%A3o+Sebasti%C3%A3o+Centro+S%C3%A3o+Gotardo+MG",
    mapaEmbed: "https://www.google.com/maps?q=Barbearia+Tesoura+de+Ouro+Pra%C3%A7a+S%C3%A3o+Sebasti%C3%A3o+S%C3%A3o+Gotardo+MG&output=embed"
  },
  contato: {
    telefone: "(34) 99251-3232",
    telefoneLink: "tel:+5534992513232",
    whatsapp: "5534992513232"          // confirmar se este número atende pelo WhatsApp
  },
  avaliacao: { nota: "4,9", total: 245, fonte: "Google", data: "dezembro de 2026" },
  /* índice 0 = domingo; cada dia é uma lista de turnos [abre, fecha] */
  expediente: [
    [["09:30", "12:30"]],   // domingo
    [],                     // segunda
    [["09:00", "18:00"]],   // terça
    [["09:00", "19:30"]],   // quarta
    [["09:00", "19:30"]],   // quinta
    [["09:00", "19:30"]],   // sexta
    [["09:00", "17:00"]]    // sábado
  ],
  /* Valores de exemplo, não informados pela barbearia. Enquanto for true, o site avisa que são ilustrativos. */
  valoresIlustrativos: true,
  servicos: [
    { grupo: "Cortes",      nome: "Corte de cabelo",   preco: 35 },
    { grupo: "Cortes",      nome: "Corte com tesoura", preco: 40 },
    { grupo: "Cortes",      nome: "Corte em degradê",  preco: 40 },
    { grupo: "Barba",       nome: "Barba",             preco: 30 },
    { grupo: "Barba",       nome: "Aparar a barba",    preco: 20 },
    { grupo: "Tratamentos", nome: "Alisamento",        preco: 60 },
    { grupo: "Tratamentos", nome: "Coloração",         preco: 70 }
  ],
  mensagens: {
    geral: "Olá! Vi o site da Barbearia Tesoura de Ouro e gostaria de mais informações.",
    servico: "Olá! Vi o site da Barbearia Tesoura de Ouro e tenho interesse em: {servico}. Pode me passar mais informações?",
    corte: "Olá! Vi os cortes no site da Barbearia Tesoura de Ouro e gostaria de saber mais sobre esse estilo ({ref})."
  }
};
