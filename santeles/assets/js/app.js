/*
 * Barbearia Santeles · agendamento pelo WhatsApp + animações
 * Os dados (preços, horários, WhatsApp) ficam em assets/js/config.js.
 */
(function () {
  "use strict";
  window.__santelesPronto = true;

  var C = window.SANTELES || {};
  var d = document;
  var root = d.documentElement;

  var SEMANA_CURTA = ["dom", "seg", "ter", "qua", "qui", "sex", "sáb"];
  var SEMANA = ["domingo", "segunda-feira", "terça-feira", "quarta-feira", "quinta-feira", "sexta-feira", "sábado"];
  var MESES = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];

  /* ------------------------------------------------------------------
     utilidades
     ------------------------------------------------------------------ */
  function $(sel, el) { return (el || d).querySelector(sel); }
  function $$(sel, el) { return Array.prototype.slice.call((el || d).querySelectorAll(sel)); }
  function cria(tag, cls, txt) {
    var e = d.createElement(tag);
    if (cls) e.className = cls;
    if (txt != null) e.textContent = txt;
    return e;
  }
  function dois(n) { return (n < 10 ? "0" : "") + n; }
  function iso(dt) { return dt.getFullYear() + "-" + dois(dt.getMonth() + 1) + "-" + dois(dt.getDate()); }
  function deIso(s) { var p = s.split("-"); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function minutos(hhmm) { var p = String(hhmm || "0:0").split(":"); return (+p[0] || 0) * 60 + (+p[1] || 0); }
  function hhmm(m) { return dois(Math.floor(m / 60)) + ":" + dois(m % 60); }
  function numero(v) {
    var temCentavos = Math.round(v * 100) % 100 !== 0;
    return Number(v).toLocaleString("pt-BR", { minimumFractionDigits: temCentavos ? 2 : 0, maximumFractionDigits: 2 });
  }
  function preco(v) { return v == null ? "Sob consulta" : "R$ " + numero(v); }
  function soDigitos(s) { return String(s || "").replace(/\D/g, ""); }
  function juntar(lista) {
    if (lista.length < 2) return lista.join("");
    return lista.slice(0, -1).join(", ") + " e " + lista[lista.length - 1];
  }
  function imgSrc(nome, ext) {
    var mapa = window.SANTELES_IMG;
    var chave = nome + "." + ext;
    return (mapa && mapa[chave]) || "assets/img/" + chave;
  }
  function svgIcone(id, cls) {
    return '<svg class="i' + (cls ? " " + cls : "") + '" aria-hidden="true" focusable="false"><use href="#' + id + '" xlink:href="#' + id + '"/></svg>';
  }
  function foto(nome, alt, largura, altura, preguicosa) {
    var pic = d.createElement("picture");
    var src = d.createElement("source");
    src.type = "image/webp";
    src.srcset = imgSrc(nome, "webp");
    var im = d.createElement("img");
    im.src = imgSrc(nome, "jpg");
    im.alt = alt || "";
    if (largura) im.width = largura;
    if (altura) im.height = altura;
    im.decoding = "async";
    if (preguicosa) im.loading = "lazy";
    pic.appendChild(src);
    pic.appendChild(im);
    return pic;
  }

  var servicos = (C.servicos || []).filter(function (s) { return s && s.id && s.nome; });
  function servicoPorId(id) {
    for (var i = 0; i < servicos.length; i++) if (servicos[i].id === id) return servicos[i];
    return null;
  }

  var whatsapp = soDigitos(C.whatsapp);
  function linkWhats(texto) { return "https://wa.me/" + whatsapp + (texto ? "?text=" + encodeURIComponent(texto) : ""); }

  /* ------------------------------------------------------------------
     medição: eventos para o Google Tag Manager (dataLayer) e o GA4 (gtag).
     Nenhum script de terceiros vem instalado e nenhum dado pessoal
     (nome, observação) entra nos eventos.
     ------------------------------------------------------------------ */
  function registrar(evento, dados) {
    var params = dados || {};
    try {
      window.dataLayer = window.dataLayer || [];
      window.dataLayer.push(Object.assign({ event: evento }, params));
      if (typeof window.gtag === "function") window.gtag("event", evento, params);
    } catch (e) {}
  }
  // de que parte da página veio o clique: topo, agendar, casa, duvidas, final, rodape ou barra
  function localDe(el) {
    if (el.closest("[data-dock]")) return "barra";
    var z = el.closest("[data-zona], section[id]");
    return z ? z.getAttribute("data-zona") || z.id : "pagina";
  }

  /* ------------------------------------------------------------------
     dados fixos da página (vêm do config.js)
     ------------------------------------------------------------------ */
  function preencherDados() {
    if (whatsapp) $$("[data-wa]").forEach(function (a) { a.href = linkWhats(C.mensagemContato); });
    if (C.whatsappExibicao) $$("[data-tel]").forEach(function (e) { e.textContent = C.whatsappExibicao; });
    if (C.instagram) {
      $$("[data-ig]").forEach(function (a) { a.href = "https://www.instagram.com/" + C.instagram + "/"; });
      $$("[data-ig-nome]").forEach(function (e) { e.textContent = C.instagram; });
    }
    if (C.mapa) $$("[data-mapa]").forEach(function (a) { a.href = C.mapa; });
    $$("[data-ano]").forEach(function (e) { e.textContent = String(new Date().getFullYear()); });
    $$("[data-preco-de]").forEach(function (e) {
      var s = servicoPorId(e.getAttribute("data-preco-de"));
      if (s) e.textContent = preco(s.preco);
    });
    var hoje = new Date();
    $$("[data-hoje]").forEach(function (e) { e.textContent = dois(hoje.getDate()) + "/" + dois(hoje.getMonth() + 1) + "/" + hoje.getFullYear(); });
  }

  /* ------------------------------------------------------------------
     cartazes de estilos
     ------------------------------------------------------------------ */
  var ROT = [-1.6, 1.3, -0.9, 1.7, -1.2, 0.9];

  function cartaz(s, i) {
    var li = cria("li", "poster" + (s.foto ? "" : " poster--tipo"));
    var papel = cria("div", "poster__papel");
    papel.style.setProperty("--r", ROT[i % ROT.length] + "deg");
    papel.style.setProperty("--rf", (i % 2 ? 4 : -3) + "deg");
    papel.style.setProperty("--rp", (i % 2 ? -7 : 8) + "deg");

    var midia = cria("div", "poster__midia");
    if (s.foto) {
      var quadro = cria("div", "poster__foto");
      quadro.appendChild(foto(s.foto, s.alt, s.largura, s.altura, true));
      midia.appendChild(quadro);
      var selo = cria("p", "preco" + (s.preco == null ? " preco--consulta" : ""));
      selo.setAttribute("aria-hidden", "true");
      if (s.preco == null) {
        selo.appendChild(cria("small", null, "valor"));
        selo.appendChild(cria("b", null, "Sob consulta"));
      } else {
        selo.appendChild(cria("small", null, "R$"));
        selo.appendChild(cria("b", null, numero(s.preco)));
      }
      midia.appendChild(selo);
    } else {
      var tipo = cria("div", "poster__tipo");
      tipo.setAttribute("aria-hidden", "true");
      tipo.appendChild(cria("span", "tipo__palavra", s.nome));
      var pr = cria("span", "tipo__preco");
      if (s.preco == null) {
        pr.textContent = "Sob consulta";
      } else {
        pr.appendChild(cria("small", null, "R$"));
        pr.appendChild(d.createTextNode(numero(s.preco)));
      }
      tipo.appendChild(pr);
      tipo.appendChild(cria("span", "tipo__frase", s.frase || "do jeito que você pedir."));
      midia.appendChild(tipo);
    }
    midia.appendChild(cria("span", "poster__num", "Nº " + dois(i + 1)));

    var corpo = cria("div", "poster__corpo");
    corpo.appendChild(cria("h3", "poster__nome", s.nome));
    var desc = cria("p", "poster__desc", s.descricao || "");
    corpo.appendChild(desc);
    var sr = cria("span", "sr-only", " Preço: " + preco(s.preco) + ".");
    desc.appendChild(sr);
    var cta = cria("a", "btn btn--escuro btn--bloco poster__cta");
    cta.href = "#agendar";
    cta.setAttribute("data-quero", s.id);
    cta.setAttribute("aria-label", "Agendar " + s.nome);
    cta.innerHTML = "Quero esse " + svgIcone("i-seta");
    corpo.appendChild(cta);

    papel.appendChild(midia);
    papel.appendChild(corpo);
    li.appendChild(papel);
    return li;
  }

  function cartazFinal(i) {
    var li = cria("li", "poster poster--fim");
    var papel = cria("div", "poster__papel");
    papel.style.setProperty("--r", ROT[i % ROT.length] + "deg");
    papel.innerHTML =
      '<svg class="i fim__icone" aria-hidden="true" focusable="false"><use href="#i-msg" xlink:href="#i-msg"/></svg>' +
      '<h3 class="fim__titulo">Tem foto de <em>referência?</em></h3>' +
      '<p class="fim__txt">Mande no WhatsApp junto com o agendamento e chegue com o estilo combinado.</p>' +
      '<a class="btn btn--laranja btn--bloco" href="#agendar">Agendar agora ' + svgIcone("i-seta") + "</a>";
    li.appendChild(papel);
    return li;
  }

  function montarEstilos() {
    var lista = $("[data-estilos]");
    if (!lista || !servicos.length) return;
    var frag = d.createDocumentFragment();
    servicos.forEach(function (s, i) { frag.appendChild(cartaz(s, i)); });
    frag.appendChild(cartazFinal(servicos.length));
    lista.appendChild(frag);
  }

  /* ------------------------------------------------------------------
     agenda: dias e horários
     ------------------------------------------------------------------ */
  var AG = C.agenda || {};

  function janelaDoDia(dow) {
    var extra = (AG.porDia && AG.porDia[dow]) || {};
    return {
      abre: minutos(extra.abre || AG.abre || "09:00"),
      fecha: minutos(extra.fecha || AG.fecha || "19:00")
    };
  }

  function horariosDoDia(dt) {
    var j = janelaDoDia(dt.getDay());
    var passo = Math.max(10, +AG.intervaloMin || 30);
    var limite = -1;
    var agora = new Date();
    if (iso(dt) === iso(agora)) limite = agora.getHours() * 60 + agora.getMinutes() + (+AG.antecedenciaMin || 0);
    var pausaIni = AG.pausa ? minutos(AG.pausa.inicio) : -1;
    var pausaFim = AG.pausa ? minutos(AG.pausa.fim) : -1;
    var lista = [];
    for (var m = j.abre; m + passo <= j.fecha; m += passo) {
      if (m < limite) continue;
      if (AG.pausa && m + passo > pausaIni && m < pausaFim) continue;
      lista.push(m);
    }
    return lista;
  }

  function diasDisponiveis() {
    var fechados = AG.diasFechados || [];
    var base = new Date();
    var lista = [];
    var total = Math.max(1, +AG.diasAFrente || 14);
    for (var i = 0; i < total; i++) {
      var dt = new Date(base.getFullYear(), base.getMonth(), base.getDate() + i);
      if (fechados.indexOf(dt.getDay()) !== -1) continue;
      if (!horariosDoDia(dt).length) continue;
      lista.push({ data: dt, distancia: i });
    }
    return lista;
  }

  function rotuloDia(dt) {
    return SEMANA[dt.getDay()] + ", " + dois(dt.getDate()) + "/" + dois(dt.getMonth() + 1);
  }

  /* ------------------------------------------------------------------
     agendamento
     ------------------------------------------------------------------ */
  var estado = { servico: null, dia: null, hora: null };
  var form, campoNome, campoObs, comanda, enviar, aviso, totalEl;

  function radio(nome, valor, rotulo) {
    var inp = cria("input");
    inp.type = "radio";
    inp.name = nome;
    inp.value = valor;
    if (rotulo) inp.setAttribute("aria-label", rotulo);
    return inp;
  }

  function montarServicos() {
    var box = $("[data-servicos]");
    if (!box) return;
    servicos.forEach(function (s) {
      var lab = cria("label", "opcao");
      var inp = radio("servico", s.id);
      var caixa = cria("span", "opcao__caixa");
      var th = cria("span", "opcao__thumb");
      th.appendChild(foto(s.thumb || s.foto || "corte", "", 104, 104, true));
      var txt = cria("span", "opcao__txt");
      txt.appendChild(cria("span", "opcao__nome", s.nome));
      if (s.resumo) txt.appendChild(cria("span", "opcao__sub", s.resumo));
      var pr = cria("span", "opcao__preco" + (s.preco == null ? " opcao__preco--consulta" : ""), preco(s.preco));
      caixa.appendChild(th);
      caixa.appendChild(txt);
      caixa.appendChild(pr);
      lab.appendChild(inp);
      lab.appendChild(caixa);
      box.appendChild(lab);
    });
  }

  function montarDias() {
    var box = $("[data-dias]");
    if (!box) return;
    box.textContent = "";
    var dias = diasDisponiveis();
    if (!dias.length) {
      box.appendChild(cria("p", "horas__vazio", "Nenhum dia disponível no momento. Chame no WhatsApp."));
      return;
    }
    dias.forEach(function (it) {
      var dt = it.data;
      var topo = it.distancia === 0 ? "hoje" : it.distancia === 1 ? "amanhã" : SEMANA_CURTA[dt.getDay()];
      var lab = cria("label", "dia");
      var inp = radio("dia", iso(dt), (it.distancia === 0 ? "Hoje, " : it.distancia === 1 ? "Amanhã, " : "") + rotuloDia(dt));
      if (estado.dia === iso(dt)) inp.checked = true;
      var caixa = cria("span", "dia__caixa");
      caixa.setAttribute("aria-hidden", "true");
      caixa.appendChild(cria("span", "dia__sem", topo));
      caixa.appendChild(cria("span", "dia__num", dois(dt.getDate())));
      caixa.appendChild(cria("span", "dia__mes", MESES[dt.getMonth()]));
      lab.appendChild(inp);
      lab.appendChild(caixa);
      box.appendChild(lab);
    });
    if (estado.dia && !$('input[name="dia"][value="' + estado.dia + '"]', box)) estado.dia = null;
  }

  function montarHoras(animar) {
    var box = $("[data-horas]");
    if (!box) return;
    box.textContent = "";
    if (!estado.dia) {
      box.appendChild(cria("p", "horas__vazio", "Escolha o dia para ver os horários."));
      return;
    }
    var slots = horariosDoDia(deIso(estado.dia));
    if (estado.hora && slots.indexOf(minutos(estado.hora)) === -1) estado.hora = null;
    if (!slots.length) {
      box.appendChild(cria("p", "horas__vazio", "Não há horários para esse dia. Escolha outro."));
      return;
    }
    var grupos = [["Manhã", 0, 720], ["Tarde", 720, 1080], ["Noite", 1080, 1440]];
    grupos.forEach(function (g) {
      var doGrupo = slots.filter(function (m) { return m >= g[1] && m < g[2]; });
      if (!doGrupo.length) return;
      var wrap = cria("div", "horas__grupo" + (animar ? " horas__surgir" : ""));
      wrap.appendChild(cria("p", "horas__titulo", g[0]));
      var grade = cria("div", "horas__grade");
      doGrupo.forEach(function (m) {
        var lab = cria("label", "hora");
        var inp = radio("hora", hhmm(m));
        if (estado.hora === hhmm(m)) inp.checked = true;
        lab.appendChild(inp);
        lab.appendChild(cria("span", "hora__caixa", hhmm(m)));
        grade.appendChild(lab);
      });
      wrap.appendChild(grade);
      box.appendChild(wrap);
    });
  }

  function linha(chave, valor) {
    var dd = $('[data-c="' + chave + '"]', comanda);
    if (!dd) return;
    var novo = valor || "—";
    if (dd.textContent !== novo) {
      dd.textContent = novo;
      dd.classList.remove("is-novo");
      if (valor) {
        void dd.offsetWidth; // reinicia a animação
        dd.classList.add("is-novo");
      }
    }
    dd.classList.toggle("is-vazio", !valor);
  }

  function faltando() {
    var nome = (campoNome.value || "").trim();
    var falta = [];
    if (!servicoPorId(estado.servico)) falta.push({ passo: "servico", txt: "o estilo" });
    if (!estado.dia) falta.push({ passo: "dia", txt: "o dia" });
    if (!estado.hora) falta.push({ passo: "hora", txt: "o horário" });
    if (!nome) falta.push({ passo: "nome", txt: "seu nome" });
    return falta;
  }

  function mensagem() {
    var s = servicoPorId(estado.servico);
    var dt = deIso(estado.dia);
    var linhas = [
      "Olá! Quero agendar um horário na " + (C.nome || "barbearia") + ".",
      "",
      "*Estilo:* " + s.nome + " (" + (s.preco == null ? "valor a combinar" : preco(s.preco)) + ")",
      "*Dia:* " + rotuloDia(dt),
      "*Horário:* " + estado.hora,
      "*Nome:* " + campoNome.value.trim()
    ];
    var obs = (campoObs && campoObs.value || "").trim();
    if (obs) linhas.push("*Observação:* " + obs);
    linhas.push("", "Pode confirmar pra mim?");
    return linhas.join("\n");
  }

  function atualizar() {
    var s = servicoPorId(estado.servico);
    var nome = (campoNome.value || "").trim();
    linha("servico", s ? s.nome : "");
    linha("dia", estado.dia ? rotuloDia(deIso(estado.dia)) : "");
    linha("hora", estado.hora || "");
    linha("nome", nome);

    if (s) {
      totalEl.textContent = s.preco == null ? "A combinar" : preco(s.preco);
      totalEl.classList.toggle("is-texto", s.preco == null);
    } else {
      totalEl.textContent = "R$ 0";
      totalEl.classList.remove("is-texto");
    }

    var falta = faltando();
    if (falta.length) {
      var itens = falta.map(function (f) { return f.txt; });
      aviso.textContent = (falta.length > 1 ? "Faltam " : "Falta ") + juntar(itens) + ".";
      enviar.href = "#agendar";
      enviar.setAttribute("aria-disabled", "true");
    } else {
      aviso.textContent = "Tudo pronto. Toque abaixo e envie a mensagem no WhatsApp.";
      enviar.href = linkWhats(mensagem());
      enviar.setAttribute("aria-disabled", "false");
    }
    comanda.classList.toggle("is-ok", !falta.length);
  }

  function alertar(passo) {
    var alvo = $('[data-passo="' + passo + '"]', form);
    if (!alvo) return;
    irPara(alvo);
    alvo.classList.remove("is-alerta");
    void alvo.offsetWidth;
    alvo.classList.add("is-alerta");
    setTimeout(function () { alvo.classList.remove("is-alerta"); }, 1600);
    var foco = passo === "nome" ? campoNome : $("input", alvo);
    if (foco) {
      setTimeout(function () {
        try { foco.focus({ preventScroll: true }); } catch (e) { foco.focus(); }
      }, passo === "nome" ? 650 : 0);
    }
  }

  function escolherServico(id) {
    var inp = $('input[name="servico"][value="' + id + '"]', form);
    if (!inp) return false;
    inp.checked = true;
    estado.servico = id;
    atualizar();
    return true;
  }

  var ultimaRenderHoras = 0;
  function aoMudar(e) {
    var t = e.target;
    if (!t || !t.name) return;
    if (t.name === "servico") estado.servico = t.value;
    if (t.name === "dia") {
      estado.dia = t.value;
      montarHoras(true);
      ultimaRenderHoras = Date.now();
      avisarLayout();
    }
    if (t.name === "hora") estado.hora = t.value;
    atualizar();
  }

  function montarAgenda() {
    form = $("[data-agenda]");
    if (!form) return;
    campoNome = $("#nome", form);
    campoObs = $("#obs", form);
    comanda = $("[data-comanda]", form);
    enviar = $("[data-enviar]", form);
    aviso = $("[data-aviso]", form);
    totalEl = $('[data-c="total"]', form);

    montarServicos();
    montarDias();
    montarHoras(false);

    try {
      var salvo = window.localStorage.getItem("santeles.nome");
      if (salvo && !campoNome.value) campoNome.value = salvo;
    } catch (e) {}

    form.addEventListener("change", aoMudar);
    campoNome.addEventListener("input", atualizar);
    if (campoObs) campoObs.addEventListener("input", atualizar);

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      enviar.click();
    });

    enviar.addEventListener("click", function (e) {
      atualizar();
      var falta = faltando();
      if (falta.length) {
        e.preventDefault();
        alertar(falta[0].passo);
        registrar("agendamento_incompleto", { campos: falta.map(function (f) { return f.passo; }).join(",") });
        return;
      }
      try { window.localStorage.setItem("santeles.nome", campoNome.value.trim()); } catch (err) {}
      var s = servicoPorId(estado.servico);
      var lead = { metodo: "whatsapp", servico: s.id, currency: "BRL" };
      if (s.preco != null) lead.value = s.preco;
      registrar("generate_lead", lead);
    });

    // a lista de horários de hoje muda com o relógio: refaz ao voltar para a aba
    d.addEventListener("visibilitychange", function () {
      if (d.visibilityState !== "visible" || Date.now() - ultimaRenderHoras < 60000) return;
      ultimaRenderHoras = Date.now();
      montarDias();
      montarHoras(false);
      atualizar();
      avisarLayout();
    });

    // ?servico=freestyle no link já deixa o estilo escolhido (bom para stories)
    try {
      var q = new URLSearchParams(window.location.search).get("servico");
      if (q) escolherServico(q.toLowerCase());
    } catch (e) {}

    atualizar();
  }

  /* ------------------------------------------------------------------
     depoimentos (só reais, vindos do config)
     ------------------------------------------------------------------ */
  function montarDepoimentos() {
    var lista = (C.depoimentos || []).filter(function (x) { return x && x.texto; });
    var sec = $("[data-depoimentos]");
    if (!sec || !lista.length) return;
    var ul = $("[data-depoimentos-lista]", sec);
    lista.forEach(function (x) {
      var li = cria("li", "depoimento");
      li.appendChild(cria("p", null, "“" + x.texto + "”"));
      if (x.nome) li.appendChild(cria("footer", null, x.nome));
      ul.appendChild(li);
    });
    sec.hidden = false;
  }

  /* ------------------------------------------------------------------
     rolagem, navegação e dock
     ------------------------------------------------------------------ */
  var lenis = null;
  var ST = null;

  function alturaNav() {
    var n = $("[data-nav]");
    return n ? n.getBoundingClientRect().height : 68;
  }

  function irPara(alvo) {
    if (!alvo) return;
    var off = -(alturaNav() + 16);
    if (lenis) {
      lenis.scrollTo(alvo, { offset: off, duration: 1.25 });
      return;
    }
    var y = alvo.getBoundingClientRect().top + window.pageYOffset + off;
    var suave = root.classList.contains("anim");
    try { window.scrollTo({ top: y, behavior: suave ? "smooth" : "auto" }); } catch (e) { window.scrollTo(0, y); }
  }

  var refreshPendente = null;
  function avisarLayout() {
    if (!ST) return;
    clearTimeout(refreshPendente);
    refreshPendente = setTimeout(function () { ST.refresh(); }, 120);
  }

  function ligarLinks() {
    d.addEventListener("click", function (e) {
      if (!e.target.closest) return;
      var quero = e.target.closest("[data-quero]");
      if (quero) {
        e.preventDefault();
        escolherServico(quero.getAttribute("data-quero"));
        registrar("escolher_estilo", { servico: quero.getAttribute("data-quero"), local: "cartaz" });
        irPara($('[data-passo="dia"]'));
        return;
      }
      var fora = e.target.closest("a[data-wa], a[data-mapa], a[data-ig]");
      if (fora) {
        var evento = fora.hasAttribute("data-wa") ? "contato_whatsapp" : fora.hasAttribute("data-mapa") ? "como_chegar" : "abrir_instagram";
        registrar(evento, { local: localDe(fora) });
        return;
      }
      var a = e.target.closest('a[href^="#"]');
      if (!a || a.classList.contains("pular") || a.hasAttribute("data-enviar")) return;
      var id = a.getAttribute("href");
      if (id.length < 2) return;
      var alvo = d.getElementById(id.slice(1));
      if (!alvo) return;
      e.preventDefault();
      irPara(alvo);
      if (window.history && history.replaceState) history.replaceState(null, "", id);
    });
  }

  function ligarRolagem() {
    var nav = $("[data-nav]");
    var barra = $("[data-progresso]");
    var dock = $("[data-dock]");
    var hero = $('[data-zona="hero"]');
    var zonasBloqueio = { agendar: false, final: false, rodape: false };
    var pedido = false;

    function quadro() {
      pedido = false;
      var y = window.pageYOffset || d.documentElement.scrollTop;
      if (nav) nav.classList.toggle("is-solida", y > 24);
      if (barra) {
        var max = d.documentElement.scrollHeight - window.innerHeight;
        barra.style.transform = "scaleX(" + (max > 0 ? Math.min(1, y / max) : 0) + ")";
      }
      if (dock && hero) {
        var passouHero = y > hero.offsetHeight * 0.65;
        var bloqueado = zonasBloqueio.agendar || zonasBloqueio.final || zonasBloqueio.rodape;
        dock.classList.toggle("is-on", passouHero && !bloqueado);
      }
    }
    function agendar() { if (!pedido) { pedido = true; window.requestAnimationFrame(quadro); } }
    window.addEventListener("scroll", agendar, { passive: true });
    window.addEventListener("resize", agendar);

    if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(function (ents) {
        ents.forEach(function (en) { zonasBloqueio[en.target.getAttribute("data-zona")] = en.isIntersecting; });
        agendar();
      }, { rootMargin: "0px 0px -15% 0px" });
      $$('[data-zona="agendar"], [data-zona="final"], [data-zona="rodape"]').forEach(function (z) { io.observe(z); });
    }
    quadro();
  }

  function ligarCarrossel() {
    var janela = $("[data-janela]");
    var barra = $("[data-barra]");
    if (!janela || !barra) return;
    function atual() {
      var sec = $(".estilos");
      if (sec && sec.classList.contains("is-pin")) return;
      var max = janela.scrollWidth - janela.clientWidth;
      barra.style.transform = "scaleX(" + (max > 0 ? Math.max(0.04, janela.scrollLeft / max) : 1) + ")";
    }
    janela.addEventListener("scroll", atual, { passive: true });
    window.addEventListener("resize", atual);
    atual();
  }

  /* ------------------------------------------------------------------
     animações (GSAP + ScrollTrigger + Lenis)
     ------------------------------------------------------------------ */
  function dividirPalavras(el, mascara) {
    var saida = [];
    (function andar(no) {
      Array.prototype.slice.call(no.childNodes).forEach(function (n) {
        if (n.nodeType === 3) {
          var partes = n.textContent.split(/(\s+)/);
          var frag = d.createDocumentFragment();
          partes.forEach(function (p) {
            if (!p) return;
            if (/^\s+$/.test(p)) { frag.appendChild(d.createTextNode(" ")); return; }
            if (mascara) {
              var w = cria("span", "w w--mask");
              var dentro = cria("span", null, p);
              w.appendChild(dentro);
              frag.appendChild(w);
              saida.push(dentro);
            } else {
              var s = cria("span", "w", p);
              frag.appendChild(s);
              saida.push(s);
            }
          });
          no.replaceChild(frag, n);
        } else if (n.nodeType === 1 && n.tagName !== "svg" && n.tagName !== "BR") {
          andar(n);
        }
      });
    })(el);
    return saida;
  }

  function animacoes() {
    var gsap = window.gsap;
    ST = window.ScrollTrigger || null;
    if (!root.classList.contains("anim") || !gsap || !ST) {
      root.classList.remove("anim");
      ST = null;
      return;
    }
    gsap.registerPlugin(ST);
    ST.config({ ignoreMobileResize: true });

    var fino = window.matchMedia("(pointer: fine)").matches;

    if (window.Lenis && fino) {
      lenis = new window.Lenis({ lerp: 0.11, smoothWheel: true });
      lenis.on("scroll", ST.update);
      gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
      gsap.ticker.lagSmoothing(0);
    }

    /* --- abertura --- */
    var tl = gsap.timeline({ defaults: { ease: "expo.out" } });
    tl.fromTo(".nav", { autoAlpha: 0, y: -14 }, { autoAlpha: 1, y: 0, duration: 1 }, 0.15)
      .fromTo(".hero__moldura", { clipPath: "inset(0% 0% 100% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.5, ease: "power4.inOut" }, 0.05)
      .fromTo(".navalha", { top: "0%", autoAlpha: 1 }, { top: "100%", duration: 1.5, ease: "power4.inOut" }, 0.05)
      .to(".navalha", { autoAlpha: 0, duration: 0.35, ease: "power1.out" }, 1.45)
      .fromTo(".hero__moldura img", { scale: 1.24 }, { scale: 1, duration: 2.3 }, 0.05)
      .fromTo(".hero__titulo .linha > span", { yPercent: 130, y: 0 }, { yPercent: 0, y: 0, duration: 1.25, stagger: 0.1 }, 0.35)
      .fromTo(".risco path", { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.9, ease: "power3.inOut" }, 1.05)
      .fromTo(".hero [data-in]", { autoAlpha: 0, y: 22 }, { autoAlpha: 1, y: 0, duration: 1, stagger: 0.08 }, 0.7)
      .fromTo(".selo", { autoAlpha: 0, scale: 0.3, rotation: -40 }, { autoAlpha: 1, scale: 1, rotation: -8, duration: 1.1, ease: "back.out(1.7)" }, 1.2);

    /* --- herói em camadas: cada plano sai num ritmo (o título se abre, a foto afunda, o selo flutua) --- */
    gsap.timeline({
      defaults: { ease: "none" },
      scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true }
    })
      .to(".hero__moldura picture", { yPercent: 9, scale: 1.07 }, 0)
      .to(".hero__tag", { xPercent: -14 }, 0)
      .to(".hero__texto", { yPercent: -8 }, 0)
      .to(".hero__titulo .linha:nth-child(1)", { yPercent: -48 }, 0)
      .to(".hero__titulo .linha:nth-child(2)", { yPercent: -20 }, 0)
      .to(".selo", { yPercent: -70 }, 0);

    /* --- poste da marca: gira mais rápido quando a página corre --- */
    var giros = [];
    $$(".poste").forEach(function (p) {
      if (p.getAnimations) giros = giros.concat(p.getAnimations());
    });
    if (giros.length) {
      var ritmo = { v: 1 };
      var girar = function () { giros.forEach(function (a) { a.playbackRate = ritmo.v; }); };
      ST.create({
        start: 0, end: "max",
        onUpdate: function (self) {
          var v = Math.abs(self.getVelocity());
          gsap.to(ritmo, { v: 1 + Math.min(v / 260, 5), duration: 0.2, overwrite: true, onUpdate: girar });
          gsap.to(ritmo, { v: 1, duration: 1.3, delay: 0.25, ease: "power2.out", onUpdate: girar });
        }
      });
    }

    /* --- fita: corre sempre e acelera com a rolagem --- */
    var trilhoFita = $(".fita__trilho");
    if (trilhoFita) {
      var laco = gsap.to(trilhoFita, { xPercent: -50, ease: "none", duration: 34, repeat: -1 });
      ST.create({
        trigger: ".fita-wrap", start: "top bottom", end: "bottom top",
        onUpdate: function (self) {
          var v = Math.abs(self.getVelocity());
          gsap.to(laco, { timeScale: 1 + Math.min(v / 220, 7), duration: 0.2, overwrite: true });
          gsap.to(laco, { timeScale: 1, duration: 1.4, delay: 0.25 });
        },
        onToggle: function (self) { if (self.isActive) laco.play(); else laco.pause(); }
      });
    }

    /* --- manifesto: as palavras acendem com a rolagem --- */
    var man = $("[data-manifesto]");
    if (man) {
      var palavras = dividirPalavras(man, false);
      gsap.fromTo(palavras, { opacity: 0.13 }, {
        opacity: 1, ease: "none", stagger: 0.12,
        scrollTrigger: { trigger: man, start: "top 82%", end: "bottom 48%", scrub: true }
      });
    }

    /* --- títulos de seção --- */
    $$("[data-titulo]").forEach(function (h) {
      var ws = dividirPalavras(h, true);
      gsap.fromTo(ws, { yPercent: 160, y: 0 }, {
        yPercent: 0, duration: 1.15, ease: "expo.out", stagger: 0.06,
        scrollTrigger: { trigger: h, start: "top 88%", once: true }
      });
    });

    /* --- estilos --- */
    var sec = $(".estilos");
    var janela = $("[data-janela]");
    var trilho = $("[data-estilos]");
    var barra = $("[data-barra]");
    var mm = gsap.matchMedia();

    mm.add("(min-width: 900px) and (min-height: 620px)", function () {
      sec.classList.add("is-pin");
      janela.scrollLeft = 0;
      var distancia = function () { return Math.max(0, trilho.scrollWidth - janela.clientWidth); };
      var movimento = gsap.to(trilho, {
        x: function () { return -distancia(); },
        ease: "none",
        scrollTrigger: {
          trigger: sec,
          start: "top top",
          end: function () { return "+=" + distancia(); },
          pin: true,
          scrub: 0.7,
          invalidateOnRefresh: true,
          anticipatePin: 1,
          onUpdate: function (self) { barra.style.transform = "scaleX(" + self.progress + ")"; }
        }
      });
      $$(".poster", trilho).forEach(function (p) {
        var midia = $(".poster__foto, .poster__tipo", p);
        if (midia) {
          gsap.fromTo(midia, { clipPath: "inset(0% 0% 0% 100%)" }, {
            clipPath: "inset(0% 0% 0% 0%)", ease: "none",
            scrollTrigger: { trigger: p, containerAnimation: movimento, start: "left 98%", end: "left 62%", scrub: true }
          });
          var im = $("img", midia);
          if (im) {
            gsap.fromTo(im, { scale: 1.25 }, {
              scale: 1, ease: "none",
              scrollTrigger: { trigger: p, containerAnimation: movimento, start: "left 98%", end: "left 40%", scrub: true }
            });
          }
        }
        var selo = $(".preco", p);
        if (selo) {
          gsap.fromTo(selo, { scale: 0.4, autoAlpha: 0 }, {
            scale: 1, autoAlpha: 1, duration: 0.8, ease: "back.out(2)",
            scrollTrigger: { trigger: p, containerAnimation: movimento, start: "left 70%", toggleActions: "play none none reverse" }
          });
        }
      });
      return function () {
        sec.classList.remove("is-pin");
        gsap.set(trilho, { clearProps: "transform" });
        barra.style.transform = "";
      };
    });

    mm.add("(max-width: 899px), (max-height: 619px)", function () {
      gsap.fromTo($$(".poster", trilho), { x: 70, autoAlpha: 0 }, {
        x: 0, autoAlpha: 1, duration: 1.1, ease: "expo.out", stagger: 0.08,
        scrollTrigger: { trigger: janela, start: "top 88%", once: true }
      });
    });

    /* --- comanda: sai da impressora --- */
    var papel = $("[data-comanda]");
    if (papel) {
      gsap.fromTo(papel, { clipPath: "inset(0% 0% 100% 0%)", y: -24 }, {
        clipPath: "inset(0% 0% -12% 0%)", y: 0, duration: 1.5, ease: "power3.out",
        scrollTrigger: { trigger: ".comanda", start: "top 85%", once: true },
        onComplete: function () { gsap.set(papel, { clearProps: "clipPath" }); }
      });
    }
    gsap.fromTo(".passo", { autoAlpha: 0, y: 26 }, {
      autoAlpha: 1, y: 0, duration: 1, ease: "expo.out", stagger: 0.08,
      scrollTrigger: { trigger: ".agenda__passos", start: "top 85%", once: true }
    });

    /* --- a casa --- */
    gsap.fromTo(".impresso", { rotation: -11, scale: 1.08, autoAlpha: 0, y: 50 }, {
      rotation: -3, scale: 1, autoAlpha: 1, y: 0, duration: 1.5, ease: "expo.out",
      scrollTrigger: { trigger: ".casa", start: "top 72%", once: true }
    });
    gsap.fromTo(".placa", { rotation: 14, autoAlpha: 0 }, {
      rotation: 0, autoAlpha: 1, duration: 1.8, ease: "elastic.out(1, 0.45)",
      scrollTrigger: { trigger: ".placa", start: "top 92%", once: true }
    });

    /* --- dúvidas --- */
    gsap.fromTo(".faq__item", { autoAlpha: 0, y: 24 }, {
      autoAlpha: 1, y: 0, duration: 0.9, ease: "expo.out", stagger: 0.07,
      scrollTrigger: { trigger: ".faq", start: "top 88%", once: true }
    });
    $$(".faq__item").forEach(function (det) { det.addEventListener("toggle", avisarLayout); });
    var obs = $(".obs");
    if (obs) obs.addEventListener("toggle", avisarLayout);

    /* --- final --- */
    gsap.fromTo(".final__fundo span", { xPercent: 0 }, {
      xPercent: -35, ease: "none",
      scrollTrigger: { trigger: ".final", start: "top bottom", end: "bottom top", scrub: true }
    });

    /* --- botões magnéticos (mouse) --- */
    if (fino) {
      $$("[data-ima]").forEach(function (b) {
        var xTo = gsap.quickTo(b, "x", { duration: 0.6, ease: "power3" });
        var yTo = gsap.quickTo(b, "y", { duration: 0.6, ease: "power3" });
        b.addEventListener("pointermove", function (e) {
          var r = b.getBoundingClientRect();
          xTo((e.clientX - r.left - r.width / 2) * 0.25);
          yTo((e.clientY - r.top - r.height / 2) * 0.35);
        });
        b.addEventListener("pointerleave", function () { xTo(0); yTo(0); });
      });
    }

    if (d.fonts && d.fonts.ready) d.fonts.ready.then(function () { ST.refresh(); });
    window.addEventListener("load", function () { ST.refresh(); });
  }

  /* ------------------------------------------------------------------
     início
     ------------------------------------------------------------------ */
  preencherDados();
  montarEstilos();
  montarAgenda();
  montarDepoimentos();
  ligarLinks();
  ligarRolagem();
  ligarCarrossel();

  try {
    animacoes();
  } catch (erro) {
    // se algo falhar, a página fica completa e estática
    if (window.console) console.error(erro);
    root.classList.remove("anim");
    try {
      if (window.ScrollTrigger) window.ScrollTrigger.getAll().forEach(function (t) { t.kill(); });
      if (window.gsap) window.gsap.set("[style]", { clearProps: "opacity,visibility,transform,clipPath" });
    } catch (e2) {}
  }
})();
