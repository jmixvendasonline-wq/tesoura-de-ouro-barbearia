/* ==========================================================================
   TESOURA DE OURO — interface
   Dados em config.js. Sem agendamento: toda ação comercial abre o WhatsApp
   com uma mensagem pronta, que o visitante decide enviar ou não.
   ========================================================================== */
(function () {
  'use strict';
  var T = window.TDO, doc = document, root = doc.documentElement;
  var $ = function (s, c) { return (c || doc).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || doc).querySelectorAll(s)); };
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var DIAS = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];

  function toMin(h) { var p = h.split(':'); return +p[0] * 60 + +p[1]; }
  function hora(h) { var p = h.split(':'); return +p[0] + 'h' + (p[1] === '00' ? '' : p[1]); }
  function preco(v) { return 'R$ ' + (v % 1 === 0 ? v : v.toFixed(2).replace('.', ',')); }
  function wa(msg) { return 'https://wa.me/' + T.contato.whatsapp + '?text=' + encodeURIComponent(msg); }
  /* data e hora no fuso da barbearia, não no do aparelho do visitante */
  function agora() {
    try {
      var o = {}; new Intl.DateTimeFormat('en-GB', { timeZone: T.fuso, hour: '2-digit', minute: '2-digit', hour12: false, weekday: 'short' }).formatToParts(new Date()).forEach(function (p) { o[p.type] = p.value; });
      return { dow: { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 }[o.weekday], min: (+o.hour % 24) * 60 + +o.minute };
    } catch (e) { var n = new Date(); return { dow: n.getDay(), min: n.getHours() * 60 + n.getMinutes() }; }
  }

  /* ------------------------------------------------- dados → página */
  function bind() {
    $$('[data-wa="geral"]').forEach(function (a) { a.href = wa(T.mensagens.geral); });
    $$('[data-link="tel"]').forEach(function (a) { a.href = T.contato.telefoneLink; });
    $$('[data-link="rota"]').forEach(function (a) { a.href = T.endereco.rota; });
    $$('[data-link="busca"]').forEach(function (a) { a.href = T.endereco.busca; });

    var list = $('#svcList'), grupos = [], temPreco = false;
    T.servicos.forEach(function (s) { if (grupos.indexOf(s.grupo) < 0) grupos.push(s.grupo); if (s.preco != null) temPreco = true; });
    list.innerHTML = (temPreco && T.valoresIlustrativos ? '<p class="svc__flag">Valores ilustrativos nesta prévia</p>' : '') + grupos.map(function (g) {
      return '<div class="grp"><h3>' + g + '</h3>' + T.servicos.filter(function (s) { return s.grupo === g; }).map(function (s) {
        var tem = s.preco != null;
        return '<a class="row" target="_blank" rel="noopener" href="' + wa(T.mensagens.servico.replace('{servico}', s.nome)) + '" aria-label="' + s.nome + ': ' + (tem ? preco(s.preco) + ', pedir pelo WhatsApp' : 'consultar valor pelo WhatsApp') + '">' +
          '<span class="row__n">' + s.nome + '</span>' + (tem ? '<span class="row__p">' + preco(s.preco) + '</span>' : '<span class="row__a">Consultar valor</span>') + '</a>';
      }).join('') + '</div>';
    }).join('') + '<p class="svc__foot">' + (temPreco ? (T.valoresIlustrativos ? 'Os valores acima são exemplos para mostrar como a tabela fica. Os preços reais entram quando a barbearia enviar. ' : 'Valores informados pela barbearia. ') : '') + 'Cada linha abre o WhatsApp com o serviço já escrito na mensagem.</p>';

    var tb = $('#hours tbody');
    tb.innerHTML = [1, 2, 3, 4, 5, 6, 0].map(function (d) {
      var t = T.expediente[d], nome = DIAS[d].charAt(0).toUpperCase() + DIAS[d].slice(1);
      return '<tr data-dow="' + d + '"' + (t.length ? '' : ' class="off"') + '><th scope="row">' + nome + '</th><td>' + (t.length ? t.map(function (x) { return hora(x[0]) + ' às ' + hora(x[1]); }).join(' · ') : 'Fechado') + '</td></tr>';
    }).join('');
  }

  /* ------------------------------------------------- aberto / fechado */
  function status() {
    var n = agora(), turnos = T.expediente[n.dow] || [], txt = '', aberto = false, i;
    for (i = 0; i < turnos.length; i++) {
      var a = toMin(turnos[i][0]), f = toMin(turnos[i][1]);
      if (n.min >= a && n.min < f) { aberto = true; txt = 'Aberto agora · fecha às ' + hora(turnos[i][1]); break; }
      if (n.min < a) { txt = 'Fechado · abre hoje às ' + hora(turnos[i][0]); break; }
    }
    if (!txt) for (i = 1; i <= 7; i++) { var d = (n.dow + i) % 7, t = T.expediente[d]; if (t && t.length) { txt = 'Fechado · abre ' + (i === 1 ? 'amanhã' : DIAS[d]) + ' às ' + hora(t[0][0]); break; } }
    $$('[data-status]').forEach(function (el) { el.classList.toggle('is-open', aberto); el.classList.toggle('is-closed', !aberto); $('[data-status-text]', el).textContent = txt; });
    $$('#hours tr').forEach(function (tr) { tr.classList.toggle('today', +tr.getAttribute('data-dow') === n.dow); });
  }

  /* ------------------------------------------------- nome do hero ajustado por medida */
  function fitName() {
    var hero = $('.hero'), mark = $('.mark__l'); if (!hero || !mark) return;
    var ctx = fitName.c || (fitName.c = doc.createElement('canvas').getContext('2d')); if (!ctx) return;
    ctx.font = '400 200px ' + getComputedStyle(mark).fontFamily;
    var em = Math.max(ctx.measureText('TESOURA').width, ctx.measureText('DE OURO').width) / 200; if (!(em > 0)) return;
    var w = hero.clientWidth, mobile = window.matchMedia('(max-width: 760px)').matches;
    hero.style.setProperty('--name', ((mobile ? w * 0.86 : w * 0.352) / em).toFixed(2) + 'px');
  }
  /* scroll do topo: o hero se desfaz em camadas conforme a página sobe */
  function heroScroll() {
    var hero = $('.hero'); if (!hero || reduce) return;
    /* no celular o hero fica preso enquanto a animação acontece: o percurso é a sobra do invólucro */
    var pin = hero.parentNode;
    window.__tdoRange = function () { var extra = pin.offsetHeight - hero.offsetHeight; return extra > 40 ? extra : (hero.offsetHeight || 1); };
    var tick = 0, upd = function () { tick = 0; hero.style.setProperty('--p', Math.max(0, Math.min(1, window.scrollY / window.__tdoRange())).toFixed(4)); };
    window.addEventListener('scroll', function () { if (!tick) tick = requestAnimationFrame(upd); }, { passive: true }); upd();
  }

  /* ------------------------------------------------- menu, âncoras, botão flutuante */
  function nav() {
    var bar = $('#nav'), toggle = $('#navToggle'), menu = $('#menu');
    var stuck = function () { bar.classList.toggle('is-stuck', window.scrollY > 40); };
    stuck(); window.addEventListener('scroll', stuck, { passive: true });
    function setMenu(open) { menu.hidden = !open; toggle.setAttribute('aria-expanded', String(open)); $('.sr', toggle).textContent = open ? 'Fechar menu' : 'Abrir menu'; doc.body.style.overflow = open ? 'hidden' : ''; }
    toggle.addEventListener('click', function () { setMenu(menu.hidden); });
    doc.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !menu.hidden) { setMenu(false); toggle.focus(); } });
    doc.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('a[href^="#"]'); if (!a || a.getAttribute('href').length < 2) return;
      var el = doc.getElementById(a.getAttribute('href').slice(1)); if (!el) return;
      e.preventDefault(); setMenu(false); el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
      try { history.replaceState(null, '', a.getAttribute('href')); } catch (err) { }
    });
    if (!('IntersectionObserver' in window)) return;
    var links = $$('.nav__links a');
    var io = new IntersectionObserver(function (es) { es.forEach(function (en) { if (en.isIntersecting) links.forEach(function (l) { l.classList.toggle('is-active', l.getAttribute('href') === '#' + en.target.id); }); }); }, { rootMargin: '-45% 0px -50% 0px' });
    ['inicio', 'cortes', 'servicos', 'avaliacoes', 'localizacao'].forEach(function (id) { var s = doc.getElementById(id); if (s) io.observe(s); });

    var dock = $('#dock'), heroBtn = $('.hero__actions .btn'), endBtn = $('#endCta'), h = true, e2 = false;
    var upd = function () { var on = !h && !e2; dock.classList.toggle('is-on', on); dock.setAttribute('aria-hidden', String(!on)); dock.tabIndex = on ? 0 : -1; };
    new IntersectionObserver(function (es) { h = es[0].isIntersecting; upd(); }).observe(heroBtn);
    new IntersectionObserver(function (es) { e2 = es[0].isIntersecting; upd(); }, { rootMargin: '0px 0px 80px 0px' }).observe(endBtn);
  }

  /* ------------------------------------------------- revelações de título */
  function reveals() {
    var rise = $$('.row, .q, .rev__score, .place__grid > *');
    rise.forEach(function (e) { e.classList.add('rise'); var sib = Array.prototype.indexOf.call(e.parentNode.children, e); e.style.transitionDelay = Math.min(sib, 5) * 70 + 'ms'; });
    var els = $$('.head__t.reveal, .cut__title, .end__title').concat(rise);
    if (!('IntersectionObserver' in window) || reduce) { els.forEach(function (e) { e.classList.add('is-in'); }); return; }
    var io = new IntersectionObserver(function (es) { es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); } }); }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    els.forEach(function (e) { io.observe(e); });
  }

  /* ------------------------------------------------- o corte: a foto abre a partir de uma linha diagonal */
  function cut() {
    var f = $('#cutFrame'); if (!f) return;
    if (reduce) { f.style.setProperty('--o', 1); return; }
    var tick = 0;
    function upd() {
      tick = 0;
      var r = f.getBoundingClientRect(), vh = window.innerHeight;
      var p = Math.max(0, Math.min(1, (vh - r.top) / (vh * 0.8)));
      f.style.setProperty('--o', (0.012 + (1 - Math.pow(1 - p, 2.2)) * 0.988).toFixed(4));
    }
    window.addEventListener('scroll', function () { if (!tick) tick = requestAnimationFrame(upd); }, { passive: true });
    window.addEventListener('resize', upd); upd();
  }

  /* ------------------------------------------------- galeria ampliada com contato */
  function gallery() {
    var shots = $$('.shot'), wall = $('#wall'), zoom = $('#zoom'), img = $('#zoomImg'), t = $('#zoomT'), v = $('#zoomV'), n = $('#zoomN'), link = $('#zoomWa'), cur = 0, opener;
    var bar = $('#wallBar'), cnt = $('#wallN'), chips = $$('.chip');
    function vis() { return shots.filter(function (s) { return !s.hidden; }); }

    /* filtro */
    chips.forEach(function (c) {
      c.addEventListener('click', function () {
        var f = c.getAttribute('data-f');
        chips.forEach(function (o) { var on = o === c; o.classList.toggle('is-on', on); o.setAttribute('aria-pressed', on ? 'true' : 'false'); });
        shots.forEach(function (s) { s.hidden = f !== 'todos' && s.getAttribute('data-cat').split(' ').indexOf(f) < 0; });
        wall.classList.toggle('is-f', f !== 'todos');
        wall.classList.remove('is-swap'); void wall.offsetWidth; wall.classList.add('is-swap');
        wall.scrollLeft = 0; prog();
      });
    });

    /* carrossel do celular: contador e barra */
    var pt;
    function prog() {
      pt = 0; var l = vis(); if (!l.length) return;
      var max = wall.scrollWidth - wall.clientWidth, i = 0, best = 1e9;
      l.forEach(function (s, k) { var d = Math.abs(s.offsetLeft - wall.offsetLeft - wall.scrollLeft); if (d < best) { best = d; i = k; } });
      if (max > 4 && wall.scrollLeft >= max - 4) i = l.length - 1;
      cnt.textContent = (i + 1) + ' / ' + l.length;
      bar.style.transform = 'scaleX(' + ((i + 1) / l.length).toFixed(4) + ')';
    }
    wall.addEventListener('scroll', function () { if (!pt) pt = requestAnimationFrame(prog); }, { passive: true });
    window.addEventListener('resize', prog); prog();

    /* ampliação */
    function show(i) {
      var l = vis(); cur = (i + l.length) % l.length;
      var s = l[cur], im = $('img', s), nome = $('b', s).textContent, svc = T.servicos.filter(function (x) { return x.nome === nome; })[0];
      img.src = im.currentSrc || im.src; img.alt = im.alt; t.textContent = nome; n.textContent = (cur + 1) + ' / ' + l.length;
      if (svc && svc.preco != null) { v.hidden = false; v.innerHTML = '<b>' + preco(svc.preco) + '</b>' + (T.valoresIlustrativos ? ' <span>valor ilustrativo</span>' : ''); } else v.hidden = true;
      link.href = wa(T.mensagens.corte.replace('{ref}', nome + ', foto ' + (shots.indexOf(s) + 1)));
    }
    function open(s, from) { opener = from; show(vis().indexOf(s)); zoom.hidden = false; doc.body.style.overflow = 'hidden'; $('#zoomX').focus(); }
    function close() { zoom.hidden = true; doc.body.style.overflow = ''; if (opener) opener.focus({ preventScroll: true }); }
    shots.forEach(function (s) { $('[data-shot]', s).addEventListener('click', function () { open(s, this); }); });
    $('#zoomX').addEventListener('click', close);
    $('#zoomP').addEventListener('click', function () { show(cur - 1); });
    $('#zoomNx').addEventListener('click', function () { show(cur + 1); });
    zoom.addEventListener('click', function (e) { if (e.target === zoom || e.target.classList.contains('zoom__fig')) close(); });
    var x0 = null, y0 = 0;
    zoom.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
    zoom.addEventListener('touchend', function (e) {
      if (x0 == null) return; var dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0; x0 = null;
      if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.4) show(cur + (dx < 0 ? 1 : -1));
    }, { passive: true });
    doc.addEventListener('keydown', function (e) {
      if (zoom.hidden) return;
      if (e.key === 'Escape') close(); if (e.key === 'ArrowRight') show(cur + 1); if (e.key === 'ArrowLeft') show(cur - 1);
      if (e.key === 'Tab') { var f = $$('button, a', zoom), i = f.indexOf(doc.activeElement); e.preventDefault(); f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus(); }
    });
  }

  /* ------------------------------------------------- mapa: placa ilustrada até o Google carregar */
  function map() {
    var m = $('#map'), framed = true; try { framed = window.self !== window.top; } catch (e) { }
    if (!m || framed) return;
    var f = doc.createElement('iframe'); f.loading = 'lazy'; f.title = 'Mapa da Barbearia Tesoura de Ouro'; f.tabIndex = -1; f.src = T.endereco.mapaEmbed;
    f.addEventListener('load', function () { m.classList.add('has-embed'); }); m.appendChild(f);
  }

  /* ------------------------------------------------- abertura */
  function intro() {
    var show = function () { root.classList.remove('intro'); window.__tdoIntro = true; };
    if (!window.gsap || reduce || !root.classList.contains('intro')) { show(); return; }
    var gsap = window.gsap, wait = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
    Promise.race([doc.fonts && doc.fonts.ready ? doc.fonts.ready : wait(0), wait(900)]).then(function () {
      fitName();
      var lines = $$('.mark__l > span');
      gsap.set('.hero__glow, .hero__ghost, .hero__stage, .hero__claim, .hero__lead, .hero__actions, .hero__facts, .nav', { opacity: 0 });
      gsap.set(lines, { y: 0, yPercent: 110 });
      show();
      gsap.timeline({ defaults: { ease: 'power3.out' } })
        .to('.hero__glow', { opacity: 1, duration: 2, ease: 'sine.out', clearProps: 'opacity' }, 0)
        .fromTo('.nav', { y: -14 }, { opacity: 1, y: 0, duration: .9, clearProps: 'transform,opacity' }, .15)
        .to('.hero__ghost', { opacity: 1, duration: 1.8, ease: 'power2.out' }, .3)
        .to(lines, { yPercent: 0, duration: 1.2, ease: 'expo.out', stagger: .12 }, .4)
        .fromTo('.hero__stage', { scale: 1.1, y: 40 }, { opacity: 1, scale: 1, y: 0, duration: 1.5, clearProps: 'transform' }, .7)
        .fromTo('.hero__claim, .hero__lead, .hero__actions, .hero__facts', { y: 18 }, { opacity: 1, y: 0, duration: .9, stagger: .1, clearProps: 'transform,opacity' }, 1.2);
    });
  }

  bind(); status(); setInterval(status, 60000);
  fitName();
  if (doc.fonts && doc.fonts.ready) doc.fonts.ready.then(fitName);
  var rt; window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(fitName, 120); });
  nav(); reveals(); cut(); gallery(); map(); heroScroll(); intro();
})();
