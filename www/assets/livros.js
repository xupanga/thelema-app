/* Página de Livros (estante.html) — estante única, busca, estantes, ficha de cada livro, janela ao lado do mouse.
   Sem bibliotecas. Com "reduzir movimento" (ou ?parado=1) tudo fica parado e pronto. */
(function () {
  'use strict';
  var D = window.ML || { itens: [] };
  // site em inglês (/en/): os textos da tela em inglês; os dados (window.ML) já vêm traduzidos na própria página
  var EN = !/^pt/i.test(document.documentElement.lang);
  var T = EN ? { todos: 'All books', livro: ' book', livros: ' books', no: 'on ', baixar: 'Download ', edicao: 'Edition', oque: 'What it is.', porque: 'Why read it.',
    maisSobre: 'More about the book', lerSite: 'Read on the site', baixarT: 'Download', pagina: 'Book page', mais: 'More', antes: 'See previous options', depois: 'See more options', clique: 'Click to see the files →' }
    : { todos: 'Todos os livros', livro: ' livro', livros: ' livros', no: 'no ', baixar: 'Baixar ', edicao: 'Edição', oque: 'O que é.', porque: 'Por que ler.',
    maisSobre: 'Mais sobre o livro', lerSite: 'Ler no site', baixarT: 'Baixar', pagina: 'Página do livro', mais: 'Mais', antes: 'Ver as opções anteriores', depois: 'Ver mais opções', clique: 'Clique para ver os arquivos →' };
  var doc = document.documentElement;
  var MOVE = doc.classList.contains('anima');
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var temIO = 'IntersectionObserver' in window;
  var POR = {}; D.itens.forEach(function (i) { POR[i.id] = i; (i.ed || []).forEach(function (e) { POR[e.id] = POR[e.id] || i; }); });

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (m) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]; }); }
  function sem(s) { return String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase(); }
  function curto(t, n) { t = String(t || ''); if (t.length <= n) return t; t = t.slice(0, n); return t.slice(0, t.lastIndexOf(' ')) + '…'; }
  var ICO = '<svg class="ico-baixar" viewBox="0 0 16 16" aria-hidden="true"><path d="M8 2.5v8M4.5 7 8 10.5 11.5 7M3 13.5h10" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  /* ---------- estado ---------- */
  var q = new URLSearchParams(location.search);
  var cat = D.nomes[q.get('estante')] ? q.get('estante') : '';
  var lingua = '', busca = q.get('q') || '';
  var nivel = D.niveis[q.get('nivel')] ? q.get('nivel') : '', tema = D.temas[q.get('tema')] ? q.get('tema') : '';
  function pontos(n) { var h = '<i class="ml-pontos" aria-hidden="true">'; for (var k = 0; k < 3; k++) h += k < n ? '<b></b>' : '<b class="v"></b>'; return h + '</i>'; }
  var campo = $('#ml-q'), grade = $('#ml-grade'), conta = $('#ml-conta'), vazio = $('#ml-vazio'), tit = $('#ml-estante-tit');
  if (campo) campo.value = busca;

  // edição mostrada: a da língua escolhida; senão português; senão a primeira
  function edicao(i, lg) {
    var eds = i.ed || []; if (!eds.length) return null;
    return eds.filter(function (e) { return e.lingua === (lg || lingua); })[0] || eds.filter(function (e) { return e.lingua === (EN ? 'en' : 'pt'); })[0] || eds.filter(function (e) { return e.lingua === 'pt'; })[0] || eds[0];
  }
  function arqsDe(i, e) { return e ? e.arqs : (i.arqs || []); }
  function texto(i) {
    return sem([i.nome, i.outro, i.titulo, i.original, i.autor, i.num, i.ano, D.nomes[i.cat], i.oque, D.niveis[i.nivel]].concat((i.temas || []).map(function (t) { return D.temas[t]; })).concat((i.ed || []).map(function (e) { return e.titulo + ' ' + e.original + ' ' + e.autor; })).join(' '));
  }
  D.itens.forEach(function (i) { i._t = texto(i); });

  function capa(i) {
    if (i.capa) return '<img class="ml-capa" src="' + esc(i.capa) + '" alt="" width="260" height="334" loading="lazy" decoding="async">';
    return i.capaHtml || ''; // sem foto boa: a capa própria, desenhada pelo montar.py (capas.py)
  }
  function filtra() {
    var b = sem(busca).trim().split(/\s+/).filter(Boolean);
    return D.itens.filter(function (i) {
      if (cat && i.cat !== cat) return false;
      if (lingua && (i.langs || []).indexOf(lingua) < 0) return false;
      if (nivel && String(i.nivel) !== nivel) return false;
      if (tema && (i.temas || []).indexOf(tema) < 0) return false;
      for (var k = 0; k < b.length; k++) if (i._t.indexOf(b[k]) < 0) return false;
      return true;
    });
  }
  function desenha(animar) {
    var lista = filtra();
    grade.innerHTML = lista.map(function (i, k) {
      var lg = (i.langs || []).map(function (l) { return '<span>' + esc(l.toUpperCase()) + '</span>'; }).join('');
      return '<li class="ml-livro' + (MOVE && animar ? ' ml-novo' : '') + '" style="--d:' + (Math.min(k, 14) * .035).toFixed(3) + 's"><button type="button" data-id="' + esc(i.id) + '">' +
        '<span class="ml-capa-caixa">' + capa(i) + '<span class="ml-nivel n' + i.nivel + '">' + pontos(i.nivel) + esc(D.niveis[i.nivel]) + '</span>' + (lg ? '<span class="ml-linguas" aria-hidden="true">' + lg + '</span>' : '') + '</span>' +
        '<b>' + esc(i.nome || i.titulo) + '</b><small>' + esc(i.autor) + (i.ano ? ' · ' + esc(i.ano) : '') + '</small></button></li>';
    }).join('');
    if (MOVE && animar) requestAnimationFrame(function () { requestAnimationFrame(function () { $$('.ml-novo', grade).forEach(function (el) { el.classList.add('visto'); }); }); });
    var n = lista.length;
    tit.textContent = cat ? D.nomes[cat] : T.todos;
    conta.textContent = n + (n === 1 ? T.livro : T.livros);
    vazio.hidden = n > 0;
    $$('#ml-chips button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.cat === cat)); });
    $$('.ml-lombada').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.cat === cat)); });
    $$('#ml-lingua button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.lingua === lingua)); });
    $$('#ml-nivel button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.nivel === nivel)); });
    $$('.ml-niveis button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.nivel === nivel)); });
    $$('#ml-tema button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.tema === tema)); });
    var u = new URLSearchParams(location.search); u.delete('menu');
    if (cat) u.set('estante', cat); else u.delete('estante');
    if (busca.trim()) u.set('q', busca.trim()); else u.delete('q');
    if (nivel) u.set('nivel', nivel); else u.delete('nivel');
    if (tema) u.set('tema', tema); else u.delete('tema');
    var s = u.toString();
    try { history.replaceState(null, '', location.pathname + (s ? '?' + s : '') + location.hash); } catch (e) {}
  }
  function vaiEstante() {
    var el = $('#estante');
    if (el) el.scrollIntoView({ behavior: MOVE ? 'smooth' : 'auto', block: 'start' });
  }
  function poeCat(c, rolar) { cat = c; desenha(true); if (rolar) vaiEstante(); }

  /* ---------- ficha ---------- */
  var ficha = $('#ml-ficha'), corpo = $('#ml-ficha-corpo'), atual = null, voltaFoco = null;
  function linkArq(a, primeiro) {
    var rot = a.fmt + (a.rot ? ' · ' + a.rot : '');
    if (a.fora) return '<a href="' + esc(a.href) + '" target="_blank" rel="noopener">' + esc(rot) + (a.tam ? ' <small>' + esc(a.tam) + '</small>' : '') + ' <small>' + T.no + esc(a.fora) + ' ↗</small></a>';
    return '<a' + (primeiro ? ' class="cheio"' : '') + ' href="' + esc(a.href) + '" download' + (a.nome ? '="' + esc(a.nome) + '"' : '') + '>' + ICO + T.baixar + esc(rot) + ' <small>' + esc(a.tam) + '</small></a>';
  }
  function fichaHtml(i, e) {
    var arqs = arqsDe(i, e), daqui = arqs.filter(function (a) { return !a.fora; }), fora = arqs.filter(function (a) { return a.fora; });
    var t = e ? e.nome : (i.nome || i.titulo), org = e ? e.outro : i.outro, aut = e ? e.autor : i.autor, ano = e ? e.ano : i.ano, desc = e ? e.desc : i.desc;
    var sobre = [D.nomes[i.cat], ano].filter(Boolean).join(' · ');
    var eds = (i.ed || []).filter(function (x) { return /^[a-z]{2}$/.test(x.lingua); });
    var h = '<div>' + capa(i) + '</div><div><div class="ml-ficha-cab"><span class="m2-verso">' + esc(sobre) + '</span><h2 id="ml-ficha-tit">' + esc(t) + '</h2>' +
      (org ? '<p class="ml-ficha-trad">' + esc(org) + '</p>' : '') + '<p class="ml-ficha-org">' + esc(aut) + '</p></div>';
    if (eds.length > 1) h += '<div class="ml-pilulas" role="group" aria-label="' + T.edicao + '">' + eds.map(function (x) {
      return '<button type="button" data-ed="' + esc(x.id) + '" aria-pressed="' + (x === e) + '">' + esc(D.linguas[x.lingua] || x.lingua) + '</button>'; }).join('') + '</div>';
    h += '<div class="ml-resumo"><span class="ml-nivel n' + i.nivel + '">' + pontos(i.nivel) + esc(D.niveis[i.nivel]) + '</span>' + (i.temas || []).map(function (t) { return '<span class="ml-tema">' + esc(D.temas[t]) + '</span>'; }).join('') +
      '<p><b>' + T.oque + '</b> ' + esc(i.oque) + '</p><p><b>' + T.porque + '</b> ' + esc(i.porque) + '</p></div>';
    h += '<details class="ml-ficha-mais"><summary>' + T.maisSobre + '</summary><p class="ml-ficha-desc">' + esc(desc) + '</p></details>';
    if (i.ler && i.ler.length) h += '<div class="ml-ficha-bloco"><span>' + T.lerSite + (i.formato ? ' · ' + esc(i.formato) : '') + '</span><div class="ml-ficha-arqs">' +
      i.ler.map(function (l, k) { return '<a' + (k === 0 ? ' class="cheio"' : '') + ' href="' + esc(l.href) + '">' + esc(l.rot) + '</a>'; }).join('') + '</div></div>';
    if (daqui.length) h += '<div class="ml-ficha-bloco"><span>' + T.baixarT + '</span><div class="ml-ficha-arqs">' + daqui.map(function (a, k) { return linkArq(a, k === 0 && !(i.ler && i.ler.length)); }).join('') + '</div></div>';
    var mais = fora.map(function (a) { return linkArq(a); });
    if (e && e.pagina) mais.push('<a href="' + esc(e.pagina) + '" target="_blank" rel="noopener">' + T.pagina + ' <small>' + T.no + esc(e.pagina_site) + ' ↗</small></a>');
    (i.mais || []).forEach(function (m) { mais.push('<a href="' + esc(m.href) + '">' + esc(m.rot) + '</a>'); });
    if (mais.length) h += '<div class="ml-ficha-bloco"><span>' + T.mais + '</span><div class="ml-ficha-arqs">' + mais.join('') + '</div></div>';
    return h + '</div>';
  }
  function abreFicha(id, edId) {
    var i = POR[id]; if (!i || !ficha) return;
    atual = i;
    var e = edId ? (i.ed || []).filter(function (x) { return x.id === edId; })[0] : edicao(i);
    corpo.innerHTML = fichaHtml(i, e || edicao(i));
    if (!ficha.open) { voltaFoco = document.activeElement; if (ficha.showModal) ficha.showModal(); else ficha.setAttribute('open', ''); }
    ficha.scrollTop = 0;
    try { history.replaceState(null, '', location.pathname + location.search + '#livro-' + i.id); } catch (er) {}
  }
  function fechaFicha() {
    if (!ficha || !ficha.open) return;
    if (ficha.close) ficha.close(); else ficha.removeAttribute('open');
  }
  if (ficha) {
    ficha.addEventListener('close', function () {
      try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {}
      if (voltaFoco && voltaFoco.focus) voltaFoco.focus();
    });
    ficha.addEventListener('click', function (ev) {
      if (ev.target === ficha) return fechaFicha(); // clicou no fundo
      var b = ev.target.closest('[data-ed]'); if (b && atual) { abreFicha(atual.id, b.dataset.ed); return; }
    });
    $('#ml-ficha-fecha').addEventListener('click', fechaFicha);
  }

  /* ---------- eventos ---------- */
  if (grade) grade.addEventListener('click', function (ev) { var b = ev.target.closest('button[data-id]'); if (b) abreFicha(b.dataset.id); });
  $$('#ml-chips button, .ml-lombada').forEach(function (b) {
    b.addEventListener('click', function () { poeCat(b.dataset.cat === cat && b.classList.contains('ml-lombada') ? '' : b.dataset.cat, b.classList.contains('ml-lombada')); });
  });
  $$('#ml-lingua button').forEach(function (b) { b.addEventListener('click', function () { lingua = b.dataset.lingua; desenha(true); }); });
  $$('#ml-nivel button').forEach(function (b) { b.addEventListener('click', function () { nivel = b.dataset.nivel; desenha(true); }); });
  $$('.ml-niveis button').forEach(function (b) { b.addEventListener('click', function () { nivel = b.dataset.nivel === nivel ? '' : b.dataset.nivel; desenha(true); vaiEstante(); }); });
  $$('#ml-tema button').forEach(function (b) { b.addEventListener('click', function () { tema = b.dataset.tema; desenha(true); }); });
  var t0;
  if (campo) {
    campo.addEventListener('input', function () { busca = campo.value; clearTimeout(t0); t0 = setTimeout(function () { desenha(false); }, 120); });
    campo.addEventListener('keydown', function (ev) { if (ev.key === 'Enter') { ev.preventDefault(); vaiEstante(); } });
  }
  var limpa = $('#ml-limpa'); if (limpa) limpa.addEventListener('click', function () { busca = ''; campo.value = ''; cat = ''; lingua = ''; nivel = ''; tema = ''; desenha(true); });

  // links desta página (menu, gaveta, destaques, pacotes): agem aqui mesmo, sem recarregar
  function fechaMenus() {
    $$('.nav-grupo').forEach(function (g) { if (g.matches(':hover')) g.classList.add('calado'); });
    if (document.activeElement && document.activeElement.closest && document.activeElement.closest('.nav-grupo')) document.activeElement.blur();
    $$('.nav-grupo.aberto').forEach(function (g) { g.classList.remove('aberto'); g.classList.add('calado'); var s = $('.nav-seta', g); if (s) s.setAttribute('aria-expanded', 'false'); });
    var mb = $('.menu-botao'); if (mb && mb.getAttribute('aria-expanded') === 'true') mb.click();
  }
  document.addEventListener('click', function (ev) {
    var a = ev.target.closest && ev.target.closest('a[data-ml-cat], a[data-ml-livro], a[data-ml-filtro], a[href^="' + D.pag + '#"], a[href^="#"]');
    if (!a || ev.ctrlKey || ev.metaKey || ev.shiftKey) return;
    if (a.dataset.mlLivro) { ev.preventDefault(); fechaMenus(); abreFicha(a.dataset.mlLivro, a.dataset.mlEd); return; }
    if (a.dataset.mlCat) { ev.preventDefault(); fechaMenus(); poeCat(a.dataset.mlCat, true); return; }
    if (a.dataset.mlFiltro) {
      ev.preventDefault(); fechaMenus(); var f = a.dataset.mlFiltro.split('=');
      if (f[0] === 'nivel') nivel = f[1]; else tema = f[1];
      desenha(true); vaiEstante(); return;
    }
    var id = (a.getAttribute('href') || '').split('#')[1], alvo = id && document.getElementById(id);
    if (!alvo) return;
    ev.preventDefault(); fechaMenus();
    alvo.scrollIntoView({ behavior: MOVE ? 'smooth' : 'auto', block: 'start' });
    if (alvo.classList.contains('ml-pacote')) { var d = $('details', alvo); if (d) d.open = true; }
  });
  // busca do mega-menu: nesta página, filtra aqui mesmo
  var fm = $('.ml-mega-pe');
  if (fm) fm.addEventListener('submit', function (ev) {
    ev.preventDefault(); busca = $('input', fm).value; if (campo) campo.value = busca; cat = ''; fechaMenus(); desenha(true); vaiEstante();
  });

  /* ---------- entrada e surgir ao rolar ---------- */
  $$('.ml-entra').forEach(function (el, k) { el.style.setProperty('--i', k); });
  var abre = $('.ml-abre');
  if (MOVE && abre) requestAnimationFrame(function () { requestAnimationFrame(function () { abre.classList.add('ml-pronto'); }); });
  var surgem = $$('.m2-surge');
  if (MOVE && temIO) {
    var io = new IntersectionObserver(function (ents) {
      ents.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('visto'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -8% 0px' });
    surgem.forEach(function (el) { io.observe(el); });
  } else surgem.forEach(function (el) { el.classList.add('visto'); });

  /* ---------- faixas que rolam de lado: setas nas pontas ---------- */
  var SETA = function (d) { return '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="' + (d < 0 ? 'M10 3 5 8l5 5' : 'M6 3l5 5-5 5') + '" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>'; };
  $$('#ml-chips, .ml-filtro-linha').forEach(function (faixa) {
    var caixa = document.createElement('div'); caixa.className = 'ml-rola';
    faixa.parentNode.insertBefore(caixa, faixa); caixa.appendChild(faixa);
    [-1, 1].forEach(function (d) {
      var b = document.createElement('button'); b.type = 'button'; b.className = 'ml-rola-seta ' + (d < 0 ? 'esq' : 'dir');
      b.setAttribute('aria-label', d < 0 ? T.antes : T.depois); b.tabIndex = -1; b.innerHTML = SETA(d);
      b.addEventListener('click', function () { faixa.scrollBy({ left: d * faixa.clientWidth * .7, behavior: MOVE ? 'smooth' : 'auto' }); });
      caixa.appendChild(b);
    });
    function marca() {
      caixa.classList.toggle('tem-esq', faixa.scrollLeft > 4);
      caixa.classList.toggle('tem-dir', faixa.scrollLeft + faixa.clientWidth < faixa.scrollWidth - 4);
    }
    faixa.addEventListener('scroll', marca, { passive: true });
    window.addEventListener('resize', marca);
    marca(); setTimeout(marca, 300);
    // o botão escolhido fica à vista
    faixa.addEventListener('click', function (ev) { var b = ev.target.closest('button'); if (b && b.scrollIntoView) setTimeout(function () { b.scrollIntoView({ inline: 'nearest', block: 'nearest', behavior: MOVE ? 'smooth' : 'auto' }); }, 30); });
  });

  /* ---------- primeiro desenho e endereço ---------- */
  desenha(false);
  var h = decodeURIComponent(location.hash.slice(1));
  if (/^livro-/.test(h) && POR[h.slice(6)]) setTimeout(function () { abreFicha(h.slice(6)); }, 50);
  // ao abrir já com estante, filtro ou pacote: vai direto, sem deslizar (o navegador cancelava o deslize no carregamento)
  function vaiJa(el) {
    if (!el) return;
    function ir() { var y = el.getBoundingClientRect().top + window.scrollY - 70; window.scrollTo({ top: y, behavior: 'instant' }); }
    if (document.readyState === 'complete') setTimeout(ir, 0); else window.addEventListener('load', function () { setTimeout(ir, 0); });
  }
  if (h === 'sagrados') { cat = 'sagrados'; desenha(false); }
  if (/^pacote-/.test(h)) { var p = document.getElementById(h); if (p) { var dd = $('details', p); if (dd) dd.open = true; vaiJa(p); } }
  else if (h === 'sagrados' || h === 'estante' || ((cat || busca || nivel || tema) && !h)) vaiJa($('#estante'));

  window.addEventListener('hashchange', function () {
    var hh = decodeURIComponent(location.hash.slice(1));
    if (/^livro-/.test(hh) && POR[hh.slice(6)]) abreFicha(hh.slice(6));
  });

  // ?menu=1 abre o mega-menu ao carregar (para ver sem passar o mouse)
  // no celular (sem menu no topo) abre a gaveta e mostra o grupo Livros
  var gl = $('.ml-grupo-livros');
  function abreMega() { if (!gl) return; gl.classList.add('aberto'); gl.classList.remove('calado'); var s = $('.nav-seta', gl); if (s) s.setAttribute('aria-expanded', 'true'); }
  if (q.get('menu') === '1') setTimeout(function () {
    var mb = $('.menu-botao');
    if (mb && getComputedStyle(mb).display !== 'none') {
      if (mb.getAttribute('aria-expanded') !== 'true') mb.click();
      setTimeout(function () { var s = $('.ml-gaveta'); if (s) s.scrollIntoView({ block: 'start' }); }, 120);
    } else abreMega();
  }, 60);
  // aberto só pelo mouse e o foco entra (busca do menu): fica aberto até o foco sair
  if (gl) gl.addEventListener('focusin', function () { if (!gl.classList.contains('aberto')) abreMega(); });

  /* ---------- janela ao lado do mouse ---------- */
  (function () {
    if (!window.matchMedia || !matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    var dica = document.createElement('div'); dica.className = 'm2-dica'; dica.setAttribute('aria-hidden', 'true');
    document.body.appendChild(dica);
    var alvo = null, px = 0, py = 0, marcado = false;
    function html(i) {
      var e = edicao(i), arqs = arqsDe(i, e), fmts = [];
      if (i.ler && i.ler.length) fmts.push(T.lerSite);
      arqs.forEach(function (a) { var f = a.fmt + (a.tam ? ' ' + a.tam : '') + (a.fora ? ' ↗' : ''); if (fmts.indexOf(f) < 0 && fmts.length < 5) fmts.push(f); });
      var org = e ? e.outro : i.outro;
      return '<span class="d-sobre">' + esc([D.niveis[i.nivel], D.nomes[i.cat]].join(' · ')) + '</span><span class="d-tit">' + esc(e ? e.nome : (i.nome || i.titulo)) + '</span>' + (org ? '<span class="d-trad">' + esc(org) + '</span>' : '') +
        '<span class="d-org">' + esc(String(e ? e.autor : i.autor).split(';')[0] + (i.ano ? ' · ' + i.ano : '')) + '</span>' +
        '<p><b>' + T.oque + '</b> ' + esc(i.oque) + '</p><p><b>' + T.porque + '</b> ' + esc(i.porque) + '</p>' +
        '<span class="d-fmt">' + fmts.map(function (f) { return '<span>' + esc(f) + '</span>'; }).join('') + '</span>' +
        '<span class="d-pe">' + T.clique + '</span>';
    }
    function poe() {
      var w = dica.offsetWidth, hh = dica.offsetHeight, x = px + 22, y = py + 18;
      if (x + w > innerWidth - 12) x = px - w - 22;
      if (y + hh > innerHeight - 12) y = Math.max(12, innerHeight - hh - 12);
      dica.style.transform = 'translate3d(' + Math.round(x) + 'px,' + Math.round(y) + 'px,0)';
    }
    function esconde() { dica.classList.remove('on'); alvo = null; }
    document.addEventListener('pointermove', function (ev) {
      if (ev.pointerType !== 'mouse') return;
      px = ev.clientX; py = ev.clientY;
      if (marcado) return; marcado = true;
      requestAnimationFrame(function () {
        marcado = false;
        if (ficha && ficha.open) { if (alvo) esconde(); return; }
        var t = document.elementFromPoint(px, py);
        var el = t && t.closest && t.closest('.ml-livro button[data-id], [data-ml-dica]');
        if (!el) { if (alvo) esconde(); return; }
        if (el !== alvo) { alvo = el; var i = POR[el.dataset.id || el.dataset.mlDica]; if (!i) return esconde(); dica.innerHTML = html(i); dica.classList.add('on'); }
        poe();
      });
    }, { passive: true });
    window.addEventListener('scroll', function () { if (alvo) esconde(); }, { passive: true });
  })();
})();
