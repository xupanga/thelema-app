/* thelema.wiki — interações do site.
 * Menu, linha do tempo, sumário, notas, fotos ampliadas e os efeitos (céu, títulos, luz, cartões).
 * Respeita "reduzir movimento" e pausa o que não está na tela.
 * Sem JavaScript a página continua inteira.
 */
(function () {
  'use strict';
  var doc = document.documentElement;
  doc.classList.add('js');
  var calmo = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var mouseFino = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var raf = window.requestAnimationFrame.bind(window);
  var EN = !/^pt/i.test(doc.lang);
  // as línguas do site (ver lingua() mais abaixo): ficam aqui em cima porque lingua() roda antes de o arquivo terminar
  var LINGUAS = ['en', 'es', 'fr', 'de', 'it'];
  var OFERTA = {
    en: ['This page is also available in English.', 'Read in English', 'Close'],
    es: ['Esta página también está en español.', 'Leer en español', 'Cerrar'],
    fr: ['Cette page existe aussi en français.', 'Lire en français', 'Fermer'],
    de: ['Diese Seite gibt es auch auf Deutsch.', 'Auf Deutsch lesen', 'Schließen'],
    it: ['Questa pagina è disponibile anche in italiano.', 'Leggi in italiano', 'Chiudi']
  };

  function pronto(fn) { if (document.readyState !== 'loading') fn(); else document.addEventListener('DOMContentLoaded', fn); }

  pronto(function () {
    topo();
    tema();
    lingua();
    menuCelular();
    linhaDoTempo();
    nivelLeitura();
    sumario();
    notas();
    caixaDeLuz();
    dividirTexto();
    revelar();
    contadores();
    faixa();
    aparecer();
    if (!calmo) {
      paralaxe();
      ceuEstrelado();
      if (mouseFino) { luz(); inclinar(); magnetico(); }
    }
  });

  /* ---------- topo: fica de vidro ao rolar e some ao descer ---------- */
  function topo() {
    var t = $('.topo'); var barra = $('.progresso');
    if (!t && !barra) return;
    var ultimo = 0, agendado = false;
    function atualiza() {
      agendado = false;
      var y = window.scrollY;
      if (t) {
        t.classList.toggle('rolou', y > 30);
        t.classList.toggle('escondido', y > 400 && y > ultimo && !doc.classList.contains('menu-aberto'));
      }
      if (barra) {
        var alto = document.body.scrollHeight - window.innerHeight;
        barra.style.setProperty('--p', alto > 0 ? Math.min(1, y / alto).toFixed(4) : 0);
      }
      ultimo = y;
    }
    window.addEventListener('scroll', function () { if (!agendado) { agendado = true; raf(atualiza); } }, { passive: true });
    atualiza();
  }

  /* ---------- blocos sobem de leve ao entrar na tela (só se a pessoa não pediu menos movimento) ---------- */
  function aparecer() {
    if (calmo || !('IntersectionObserver' in window)) return;
    var alvos = $$('.secao .cabeca-secao, .secao .grade > *, .numeros > div, .pessoa, .cartao-org, .livro-cartao, .tl-item, .ferr .cartao');
    var altura = window.innerHeight;
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('visto'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -6% 0px', threshold: .08 });
    alvos.forEach(function (el, i) {
      if (el.getBoundingClientRect().top < altura) return; // o que já está na tela não pisca
      el.classList.add('aparece'); el.style.setProperty('--k', i % 4); io.observe(el);
    });
  }

  /* ---------- tema: claro (Hadit), crepúsculo (Hadit e Nuit juntos) e escuro (Nuit); fica guardado no aparelho ---------- */
  function tema() {
    var b = $('.tema-botao'); if (!b) return;
    var ORDEM = ['claro', 'medio', 'escuro'], NOME = EN ? { claro: 'light', medio: 'twilight', escuro: 'dark' } : { claro: 'claro', medio: 'crepúsculo', escuro: 'escuro' };
    var ida = 1;   // a chave vai e volta: escuro → crepúsculo → claro → crepúsculo → escuro
    function atual() { var t = doc.getAttribute('data-tema'); return t === 'claro' || t === 'medio' ? t : 'escuro'; }
    function proximo() {
      var i = ORDEM.indexOf(atual());
      if (i === 0) ida = 1; else if (i === 2) ida = -1;
      return ORDEM[i + ida];
    }
    function rotulo() {
      b.setAttribute('aria-label', EN ? NOME[atual()] + ' theme. Switch to the ' + NOME[proximo()] + ' theme'
        : 'Tema ' + NOME[atual()] + '. Mudar para o tema ' + NOME[proximo()]);
    }
    if (atual() === 'escuro') ida = -1;
    rotulo();
    b.addEventListener('click', function () {
      var t = proximo();
      function aplica() {
        if (t === 'escuro') doc.removeAttribute('data-tema'); else doc.setAttribute('data-tema', t);
        try { localStorage.setItem('thelema.tema', t); } catch (e) {}
        rotulo();
        document.dispatchEvent(new CustomEvent('tema', { detail: t }));
      }
      // a chave desliza na hora; a página troca de cor junto
      b.classList.remove('desliza'); void b.offsetWidth; b.classList.add('desliza');
      clearTimeout(b._t); b._t = setTimeout(function () { b.classList.remove('desliza'); }, 650);
      var calmo = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (document.startViewTransition && !calmo) {
        // a página antiga se desfaz por cima da nova numa imagem só (leve no celular); a chave fica de fora e anima sozinha
        try { document.startViewTransition(aplica); return; } catch (e) {}
      }
      doc.classList.add('tema-mudando'); clearTimeout(doc._tm);
      doc._tm = setTimeout(function () { doc.classList.remove('tema-mudando'); }, 700);
      aplica();
    });
  }

  /* ---------- línguas: a mesma página em português e nas outras línguas (en/, es/, fr/, de/, it/), ver ferramentas/idiomas.py ----------
     - o menu de línguas do topo guarda a escolha no aparelho;
     - quem escolheu outra língua e abre uma página em português que tem versão nela vai direto para ela;
     - quem nunca escolheu e tem o navegador em outra língua vê uma faixa oferecendo a versão na língua dele
       (ou em inglês, se não houver); nada muda sozinho;
     - no app, sem escolha feita, vale a língua do celular. */
  function lingua() {
    var CH = 'thelema.lingua', esc;
    try { esc = localStorage.getItem(CH); } catch (e) {}
    function guarda(l) { try { localStorage.setItem(CH, l); } catch (e) {} }
    function fechaMenus(fora) { $$('.lingua-menu[open]').forEach(function (d) { if (!fora || !d.contains(fora)) d.open = false; }); }
    document.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('a[data-lingua]');
      if (a) guarda(a.getAttribute('data-lingua'));
      // o menu de línguas fecha ao clicar fora dele
      fechaMenus(e.target);
    });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') fechaMenus(null); });
    var aqui = (doc.lang || '').slice(0, 2).toLowerCase();
    if (LINGUAS.indexOf(aqui) >= 0) { paraLingua(aqui); return; }
    if (aqui !== 'pt') return;
    var caminho = location.pathname.replace(/^\/+/, '') || 'index.html';
    function destino(l) { return '/' + l + '/' + caminho + location.search + location.hash; }
    function existe(l) { return !!document.querySelector('link[rel="alternate"][hreflang="' + l + '"]'); }
    // só vai para a outra versão se ela existir mesmo (no app, ela pode ainda não ter sido baixada)
    function vai(l) {
      window.__trocaLingua = true;   // o app espera a troca para mostrar a abertura (assets/app.js)
      var d = destino(l);
      fetch(d.split('#')[0], { cache: 'no-store' }).then(function (r) { if (r.ok) location.replace(d); else window.__trocaLingua = false; })
        .catch(function () { window.__trocaLingua = false; });
    }
    if (esc && esc !== 'pt') { if (existe(esc)) vai(esc); return; }
    if (esc) return;
    var prefs = navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || ''];
    var p0 = (prefs[0] || '').slice(0, 2).toLowerCase();
    if (p0 === 'pt') return;
    var l = LINGUAS.indexOf(p0) >= 0 && existe(p0) ? p0 : (existe('en') ? 'en' : null);
    if (!l) return;
    if (window.Capacitor) { guarda(l); vai(l); return; }
    var f = document.createElement('div'), o = OFERTA[l];
    f.className = 'lingua-faixa'; f.setAttribute('role', 'region'); f.setAttribute('aria-label', 'Language'); f.lang = l;
    f.innerHTML = '<p></p><a class="botao peq"></a><button type="button">×</button>';
    f.querySelector('p').textContent = o[0];
    var a = f.querySelector('a'); a.href = destino(l); a.textContent = o[1]; a.setAttribute('data-lingua', l);
    var x = f.querySelector('button'); x.setAttribute('aria-label', o[2]);
    x.addEventListener('click', function () { guarda('pt'); f.parentNode.removeChild(f); });
    document.body.appendChild(f);
  }

  /* Nas páginas de outra língua, um link para uma página em português (montado por script ou de página que ainda não
     tinha tradução quando o site foi montado) abre a versão nesta língua se ela existir; senão, a em português.
     Nas línguas que ainda usam os textos em inglês dos scripts, um link para en/ também vem para esta língua. */
  function paraLingua(lingua) {
    var visto = {};
    // páginas antigas que só mandam para outra (arvore_vida.html etc.): vai direto para a nova
    var APELIDO = { 'arvore_vida.html': '777.html', 'ferramenta_777.html': '777.html', 'tarot.html': 'oraculo.html', 'leitor_tarot.html': 'oraculo.html',
      'tiragem.html': 'oraculo.html', 'calendario_thelemico.html': 'feriados.html', 'ferramenta_livros.html': 'biblioteca.html', 'inicio.html': 'index.html',
      'linhagens.html': 'aa.html', 'organizacoes.html': 'mapa-ordens.html', 'personagens.html': 'thelemitas.html', 'toolbox.html': 'ferramentas.html' };
    var RE = lingua === 'en' ? /^\/([\w-]+(?:\.[\w-]+)*?)?(\.html)?$/ : /^\/(?:en\/)?([\w-]+(?:\.[\w-]+)*?)?(\.html)?$/;
    // na janela (window), não no document: os scripts das páginas tratam os cliques deles primeiro
    window.addEventListener('click', function (e) {
      if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      var a = e.target.closest && e.target.closest('a[href]');
      if (!a || a.hasAttribute('data-lingua') || a.hasAttribute('download') || (a.target && a.target !== '_self')) return;
      var u; try { u = new URL(a.href, location.href); } catch (er) { return; }
      if (u.origin !== location.origin) return;
      // no domínio os links vêm sem o .html (cloudflare/functions/_middleware.js)
      var m = RE.exec(u.pathname);
      if (!m || (m[1] && !m[2] && /\./.test(m[1]))) return;
      var nome = m[1] ? m[1] + '.html' : '';
      var pag = APELIDO[nome] || nome || 'index.html', destino = '/' + lingua + '/' + pag + u.search + u.hash;
      e.preventDefault();
      function vai(sim) { visto[pag] = sim; location.href = sim ? destino : '/' + pag + u.search + u.hash; }
      if (pag in visto) { vai(visto[pag]); return; }
      fetch('/' + lingua + '/' + pag, { cache: 'no-store' }).then(function (r) { vai(r.ok); }).catch(function () { vai(false); });
    });
  }

  /* ---------- menu de tela cheia no celular ---------- */
  function menuCelular() {
    var b = $('.menu-botao'); var g = $('.gaveta');
    if (!b || !g) return;
    function abre(sim) {
      doc.classList.toggle('menu-aberto', sim);
      b.setAttribute('aria-expanded', String(sim));
      g.setAttribute('aria-hidden', String(!sim));
      if (sim) { var a = $('a', g); if (a) setTimeout(function () { a.focus(); }, 350); }
    }
    b.addEventListener('click', function () { abre(!doc.classList.contains('menu-aberto')); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && doc.classList.contains('menu-aberto')) { abre(false); b.focus(); } });
    $$('a', g).forEach(function (a) { a.addEventListener('click', function () { abre(false); }); });
    // no celular o menu é um painel: título com X em cima; tocar fora fecha
    if (!$('.gaveta-topo', g)) {
      var NOMES = { pt: ['Menu', 'Fechar o menu'], en: ['Menu', 'Close the menu'], es: ['Menú', 'Cerrar el menú'], fr: ['Menu', 'Fermer le menu'], de: ['Menü', 'Menü schließen'], it: ['Menu', 'Chiudi il menu'] };
      var nm = NOMES[(doc.lang || 'pt').slice(0, 2).toLowerCase()] || NOMES.en;
      var cab = document.createElement('div'); cab.className = 'gaveta-topo';
      cab.innerHTML = '<span>' + nm[0] + '</span><button type="button" class="gaveta-fechar" aria-label="' + nm[1] + '"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button>';
      g.insertBefore(cab, g.firstChild);
      $('.gaveta-fechar', cab).addEventListener('click', function () { abre(false); });
    }
    // o toque fora só fecha o menu: não clica no que está por baixo
    var engole = false;
    document.addEventListener('pointerdown', function (e) {
      if (!doc.classList.contains('menu-aberto')) return;
      if (g.contains(e.target) || b.contains(e.target) || (e.target.closest && e.target.closest('.barra-cel'))) return;
      engole = true; abre(false);
      setTimeout(function () { engole = false; }, 600);
    }, true);
    document.addEventListener('click', function (e) { if (engole) { engole = false; e.preventDefault(); e.stopPropagation(); } }, true);
    window.ThelemaMenu = { aberto: function () { return doc.classList.contains('menu-aberto'); }, fecha: function () { abre(false); } };
  }

  /* ---------- linha do tempo: arrastar, botões e barra ---------- */
  function linhaDoTempo() {
    $$('.tempo').forEach(function (bloco) {
      var tr = $('.tempo-trilho', bloco); if (!tr) return;
      var ant = $('[data-tempo="ant"]', bloco), prox = $('[data-tempo="prox"]', bloco), barra = $('.tempo-barra i', bloco);
      function passo() { var m = $('.marco', tr); return m ? m.getBoundingClientRect().width + 20 : 320; }
      function atualiza() {
        var max = tr.scrollWidth - tr.clientWidth;
        if (barra) barra.parentNode.style.setProperty('--t', max > 0 ? Math.max(.06, tr.scrollLeft / max) : 1);
        if (ant) ant.disabled = tr.scrollLeft < 8;
        if (prox) prox.disabled = tr.scrollLeft > max - 8;
      }
      if (ant) ant.addEventListener('click', function () { tr.scrollBy({ left: -passo(), behavior: calmo ? 'auto' : 'smooth' }); });
      if (prox) prox.addEventListener('click', function () { tr.scrollBy({ left: passo(), behavior: calmo ? 'auto' : 'smooth' }); });
      tr.addEventListener('scroll', function () { raf(atualiza); }, { passive: true });
      tr.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowRight') { tr.scrollBy({ left: passo(), behavior: 'smooth' }); e.preventDefault(); }
        if (e.key === 'ArrowLeft') { tr.scrollBy({ left: -passo(), behavior: 'smooth' }); e.preventDefault(); }
      });
      // arrastar com o mouse (no toque o navegador já rola sozinho)
      var x0 = 0, s0 = 0, segurando = false, moveu = false;
      tr.addEventListener('pointerdown', function (e) { if (e.pointerType !== 'mouse') return; segurando = true; moveu = false; x0 = e.clientX; s0 = tr.scrollLeft; });
      window.addEventListener('pointermove', function (e) {
        if (!segurando) return; var dx = e.clientX - x0;
        if (Math.abs(dx) > 5) { moveu = true; tr.classList.add('arrastando'); }
        tr.scrollLeft = s0 - dx;
      });
      window.addEventListener('pointerup', function () { if (!segurando) return; segurando = false; setTimeout(function () { tr.classList.remove('arrastando'); }, 0); });
      tr.addEventListener('click', function (e) { if (moveu) { e.preventDefault(); e.stopPropagation(); moveu = false; } }, true);
      atualiza();
    });
  }

  /* ---------- "O básico" x "Aprofundar" ---------- */
  function nivelLeitura() {
    var sel = $('.nivel'); if (!sel) return;
    var botoes = $$('button', sel); var pil = $('.pilula', sel);
    function mostra(btn) {
      botoes.forEach(function (b) { b.setAttribute('aria-pressed', String(b === btn)); });
      var fundo = btn.getAttribute('data-nivel') === 'fundo';
      document.body.classList.toggle('profundo', fundo);
      try { localStorage.setItem('tb-nivel', fundo ? 'fundo' : 'basico'); } catch (e) { /* sem armazenamento */ }
      if (pil) { pil.style.width = btn.offsetWidth + 'px'; pil.style.transform = 'translateX(' + (btn.offsetLeft - 4) + 'px)'; }
    }
    botoes.forEach(function (b) { b.addEventListener('click', function () { mostra(b); }); });
    var salvo = 'basico'; try { salvo = localStorage.getItem('tb-nivel') || 'basico'; } catch (e) { /* idem */ }
    var ini = botoes.filter(function (b) { return b.getAttribute('data-nivel') === salvo; })[0] || botoes[0];
    mostra(ini);
    window.addEventListener('resize', function () { var a = $('button[aria-pressed="true"]', sel); if (a) mostra(a); });
  }

  /* ---------- sumário lateral acompanha a leitura ---------- */
  function sumario() {
    var links = $$('.sumario a'); if (!links.length || !('IntersectionObserver' in window)) return;
    var mapa = {};
    links.forEach(function (a) { var id = a.getAttribute('href').slice(1); var alvo = document.getElementById(id); if (alvo) mapa[id] = a; });
    var io = new IntersectionObserver(function (ents) {
      ents.forEach(function (en) {
        if (en.isIntersecting) { links.forEach(function (l) { l.classList.remove('ativo'); }); var a = mapa[en.target.id]; if (a) a.classList.add('ativo'); }
      });
    }, { rootMargin: '-30% 0px -60% 0px' });
    Object.keys(mapa).forEach(function (id) { io.observe(document.getElementById(id)); });
  }

  /* ---------- notas de rodapé: mostra a fonte ao passar o mouse ---------- */
  function notas() {
    var refs = $$('.nota-ref'); if (!refs.length) return;
    var dica = document.createElement('div'); dica.className = 'dica-ref'; dica.setAttribute('role', 'tooltip'); document.body.appendChild(dica);
    function mostra(a) {
      var alvo = document.getElementById(a.getAttribute('href').slice(1)); if (!alvo) return;
      dica.textContent = alvo.textContent.trim();
      var r = a.getBoundingClientRect();
      var x = Math.min(window.innerWidth - 360, Math.max(12, r.left - 20));
      dica.style.left = (x + window.scrollX) + 'px'; dica.style.top = (r.bottom + window.scrollY + 10) + 'px';
      dica.classList.add('on');
    }
    function esconde() { dica.classList.remove('on'); }
    refs.forEach(function (a) {
      a.addEventListener('mouseenter', function () { mostra(a); });
      a.addEventListener('focus', function () { mostra(a); });
      a.addEventListener('mouseleave', esconde); a.addEventListener('blur', esconde);
    });
  }

  /* ---------- ampliar foto com crédito ---------- */
  function caixaDeLuz() {
    var fotos = $$('[data-luz]'); if (!fotos.length) return;
    var cx = document.createElement('div'); cx.className = 'caixa-luz'; cx.setAttribute('role', 'dialog'); cx.setAttribute('aria-modal', 'true'); cx.setAttribute('aria-label', EN ? 'Enlarged photo' : 'Foto ampliada');
    cx.innerHTML = '<button class="redondo" type="button" aria-label="' + (EN ? 'Close' : 'Fechar') + '">✕</button><figure style="margin:0"><img alt=""><p></p></figure>';
    document.body.appendChild(cx);
    var img = $('img', cx), leg = $('p', cx), fecha = $('button', cx), volta = null;
    function abre(el) {
      var src = el.getAttribute('data-luz') || el.getAttribute('src');
      img.src = src; img.alt = el.getAttribute('alt') || '';
      leg.textContent = el.getAttribute('data-credito') || el.getAttribute('alt') || '';
      volta = el; cx.classList.add('on'); fecha.focus();
    }
    function sai() { cx.classList.remove('on'); if (volta) volta.focus(); }
    fotos.forEach(function (f) {
      f.setAttribute('tabindex', '0'); f.setAttribute('role', 'button');
      f.addEventListener('click', function () { abre(f); });
      f.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); abre(f); } });
    });
    cx.addEventListener('click', function (e) { if (e.target === cx || e.target === fecha) sai(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && cx.classList.contains('on')) sai(); });
  }

  /* ---------- divide títulos em palavras para animar ---------- */
  function dividirTexto() {
    $$('[data-divide]').forEach(function (el) {
      var i = 0;
      (function anda(no) {
        Array.prototype.slice.call(no.childNodes).forEach(function (filho) {
          if (filho.nodeType === 3) {
            var partes = filho.textContent.split(/(\s+)/);
            var frag = document.createDocumentFragment();
            partes.forEach(function (p) {
              if (!p) return;
              if (/^\s+$/.test(p)) { frag.appendChild(document.createTextNode(p)); return; }
              var w = document.createElement('span'); w.className = 'pl';
              var s = document.createElement('span'); s.textContent = p; s.style.setProperty('--i', i++);
              w.appendChild(s); frag.appendChild(w);
            });
            no.replaceChild(frag, filho);
          } else if (filho.nodeType === 1) { anda(filho); }
        });
      })(el);
      el.classList.add('divide');
      el.setAttribute('aria-label', el.textContent.replace(/\s+/g, ' ').trim());
    });
  }

  /* ---------- revela elementos quando entram na tela ---------- */
  function revelar() {
    var alvos = $$('[data-revela], [data-divide], .linha-desenha');
    if (!('IntersectionObserver' in window) || calmo) { alvos.forEach(function (e) { e.classList.add('visto'); }); return; }
    $$('[data-grupo]').forEach(function (g) { $$('[data-revela]', g).forEach(function (e, i) { e.style.setProperty('--i', i); }); });
    var io = new IntersectionObserver(function (ents) {
      ents.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('visto'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: .12 });
    alvos.forEach(function (e) { io.observe(e); });
  }

  /* ---------- números que contam ---------- */
  function contadores() {
    var nums = $$('[data-conta]');
    if (!nums.length) return;
    function roda(el) {
      var fim = parseFloat(el.getAttribute('data-conta')); var t0 = null; var dur = 1800;
      if (calmo) { el.textContent = fim; return; }
      function passo(t) {
        if (!t0) t0 = t; var p = Math.min(1, (t - t0) / dur); var e = 1 - Math.pow(1 - p, 4);
        el.textContent = Math.round(fim * e); if (p < 1) raf(passo);
      }
      raf(passo);
    }
    if (!('IntersectionObserver' in window)) { nums.forEach(roda); return; }
    var io = new IntersectionObserver(function (ents) { ents.forEach(function (en) { if (en.isIntersecting) { roda(en.target); io.unobserve(en.target); } }); }, { threshold: .6 });
    nums.forEach(function (n) { io.observe(n); });
  }


  /* ---------- faixa rolante: duplica o conteúdo para dar a volta ---------- */
  function faixa() {
    $$('.faixa-trilho').forEach(function (t) { if (t.dataset.dup) return; t.dataset.dup = '1'; t.innerHTML += t.innerHTML; $$('span', t).slice(t.children.length / 2).forEach(function (s) { s.setAttribute('aria-hidden', 'true'); }); });
  }

  /* ---------- paralaxe das fotos ---------- */
  function paralaxe() {
    var els = $$('[data-paralaxe]'); if (!els.length) return;
    var vis = new Set();
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (ents) { ents.forEach(function (en) { if (en.isIntersecting) vis.add(en.target); else vis.delete(en.target); }); });
      els.forEach(function (e) { io.observe(e); });
    } else { els.forEach(function (e) { vis.add(e); }); }
    var agendado = false;
    function anda() {
      agendado = false; var h = window.innerHeight;
      vis.forEach(function (el) {
        var r = el.getBoundingClientRect(); var f = parseFloat(el.getAttribute('data-paralaxe')) || .15;
        var c = (r.top + r.height / 2 - h / 2) * -f;
        el.style.setProperty('--par', c.toFixed(1) + 'px');
      });
    }
    window.addEventListener('scroll', function () { if (!agendado) { agendado = true; raf(anda); } }, { passive: true });
    anda();
  }

  /* ---------- luz dourada que segue o mouse ---------- */
  function luz() {
    var l = document.createElement('div'); l.className = 'luz'; l.setAttribute('aria-hidden', 'true'); document.body.prepend(l);
    var x = 0, y = 0, agendado = false;
    window.addEventListener('pointermove', function (e) {
      x = e.clientX; y = e.clientY;
      if (!agendado) { agendado = true; raf(function () { agendado = false; doc.style.setProperty('--mx', x + 'px'); doc.style.setProperty('--my', y + 'px'); }); }
    }, { passive: true });
  }

  /* ---------- cursor com anel que persegue o ponto ---------- */
  function cursor() {
    var p = document.createElement('div'), a = document.createElement('div');
    p.className = 'cursor'; a.className = 'cursor-anel'; p.setAttribute('aria-hidden', 'true'); a.setAttribute('aria-hidden', 'true');
    document.body.appendChild(p); document.body.appendChild(a); doc.classList.add('tem-cursor');
    var mx = innerWidth / 2, my = innerHeight / 2, ax = mx, ay = my, visivel = false;
    window.addEventListener('pointermove', function (e) {
      mx = e.clientX; my = e.clientY;
      p.style.transform = 'translate(' + mx + 'px,' + my + 'px)';
      if (!visivel) { visivel = true; ax = mx; ay = my; p.style.opacity = a.style.opacity = 1; }
    }, { passive: true });
    document.addEventListener('mouseleave', function () { visivel = false; p.style.opacity = a.style.opacity = 0; });
    window.addEventListener('pointerdown', function () { a.classList.add('clica'); });
    window.addEventListener('pointerup', function () { a.classList.remove('clica'); });
    document.addEventListener('pointerover', function (e) {
      var alvo = e.target.closest && e.target.closest('a, button, [data-tilt], [data-luz], .tempo-trilho, summary, label');
      a.classList.toggle('sobre', !!alvo);
      var rot = alvo && (alvo.getAttribute('data-cursor') || (alvo.classList.contains('tempo-trilho') ? 'arraste' : alvo.hasAttribute('data-luz') ? 'ver' : ''));
      if (rot) a.setAttribute('data-rotulo', rot); else a.removeAttribute('data-rotulo');
    });
    (function loop() {
      ax += (mx - ax) * .16; ay += (my - ay) * .16;
      a.style.transform = 'translate(' + ax.toFixed(1) + 'px,' + ay.toFixed(1) + 'px)';
      raf(loop);
    })();
  }

  /* ---------- cartões inclinam em 3D e brilham onde o mouse está ---------- */
  function inclinar() {
    $$('[data-tilt]').forEach(function (c) {
      var forca = parseFloat(c.getAttribute('data-tilt')) || 6;
      c.addEventListener('pointermove', function (e) {
        var r = c.getBoundingClientRect(); var px = (e.clientX - r.left) / r.width; var py = (e.clientY - r.top) / r.height;
        c.style.setProperty('--ry', ((px - .5) * forca * 2).toFixed(2) + 'deg');
        c.style.setProperty('--rx', ((.5 - py) * forca * 2).toFixed(2) + 'deg');
        c.style.setProperty('--gx', (px * 100).toFixed(1) + '%');
        c.style.setProperty('--gy', (py * 100).toFixed(1) + '%');
      });
      c.addEventListener('pointerleave', function () { c.style.setProperty('--rx', '0deg'); c.style.setProperty('--ry', '0deg'); });
    });
  }

  /* ---------- botões magnéticos ---------- */
  function magnetico() {
    $$('.botao, .redondo, [data-ima]').forEach(function (b) {
      b.addEventListener('pointermove', function (e) {
        var r = b.getBoundingClientRect();
        b.style.setProperty('--bx', ((e.clientX - r.left - r.width / 2) * .25).toFixed(1) + 'px');
        b.style.setProperty('--by', ((e.clientY - r.top - r.height / 2) * .35).toFixed(1) + 'px');
      });
      b.addEventListener('pointerleave', function () { b.style.setProperty('--bx', '0px'); b.style.setProperty('--by', '0px'); });
    });
  }

  /* ---------- céu: estrelas e constelações que reagem ao mouse ---------- */
  function ceuEstrelado() {
    var cv = $('canvas.ceu'); if (!cv || !cv.getContext) return;
    var ctx = cv.getContext('2d'); var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var W = 0, H = 0, pts = [], mx = -9999, my = -9999, rodando = true, visivel = true;
    function monta() {
      var r = cv.getBoundingClientRect(); W = r.width; H = r.height;
      cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var n = Math.round(Math.min(150, (W * H) / (mouseFino ? 9000 : 16000)));
      pts = [];
      for (var i = 0; i < n; i++) {
        pts.push({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - .5) * .12, vy: (Math.random() - .5) * .12, r: Math.random() * 1.3 + .3, f: Math.random() * Math.PI * 2 });
      }
    }
    cv.parentNode.addEventListener('pointermove', function (e) { var r = cv.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top; }, { passive: true });
    cv.parentNode.addEventListener('pointerleave', function () { mx = my = -9999; });
    document.addEventListener('visibilitychange', function () { rodando = !document.hidden; if (rodando && visivel) raf(quadro); });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (e) { visivel = e[0].isIntersecting; if (visivel && rodando) raf(quadro); }).observe(cv);
    }
    var t = 0;
    function quadro() {
      if (!rodando || !visivel) return;
      t += .016; ctx.clearRect(0, 0, W, H);
      var LIG = 120, LIG2 = LIG * LIG;
      for (var i = 0; i < pts.length; i++) {
        var p = pts[i];
        var dx = p.x - mx, dy = p.y - my, d2 = dx * dx + dy * dy;
        if (d2 < 22000) { var f = (1 - d2 / 22000) * .6; p.vx += dx / 900 * f; p.vy += dy / 900 * f; }
        p.vx *= .985; p.vy *= .985; p.vx += (Math.random() - .5) * .006; p.vy += (Math.random() - .5) * .006;
        p.x += p.vx; p.y += p.vy;
        if (p.x < -10) p.x = W + 10; if (p.x > W + 10) p.x = -10; if (p.y < -10) p.y = H + 10; if (p.y > H + 10) p.y = -10;
        var a = .45 + Math.sin(t * 1.4 + p.f) * .35;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.283); ctx.fillStyle = 'rgba(246,226,174,' + a.toFixed(3) + ')'; ctx.fill();
        for (var j = i + 1; j < pts.length; j++) {
          var q = pts[j], ex = p.x - q.x, ey = p.y - q.y, e2 = ex * ex + ey * ey;
          if (e2 < LIG2) {
            var perto = Math.min(1, Math.max(0, 1 - Math.sqrt((p.x - mx) * (p.x - mx) + (p.y - my) * (p.y - my)) / 260));
            var al = (1 - e2 / LIG2) * (.05 + perto * .35);
            if (al > .01) { ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.strokeStyle = 'rgba(217,179,108,' + al.toFixed(3) + ')'; ctx.lineWidth = .7; ctx.stroke(); }
          }
        }
      }
      raf(quadro);
    }
    var tm; window.addEventListener('resize', function () { clearTimeout(tm); tm = setTimeout(monta, 200); });
    monta(); raf(quadro);
  }
})();

// Ferramentas com passos guiados (1, 2, 3 e o próximo passo aceso): assets/passos.js
if (/(^|\/)(mapa|gematria|mote|oraculo)(\.html)?$/.test(location.pathname)) {
  (function () { var s = document.createElement('script'); s.src = 'assets/passos.js?v=20261219a'; s.defer = true; document.head.appendChild(s); })();
}

// No app (Android e iPhone): livros para ler sem internet, alarme do Resh e atualização do conteúdo. No navegador, nada.
if (window.Capacitor && !window.__thelemaApp) {
  (function () { var s = document.createElement('script'); s.src = 'assets/app.js'; document.head.appendChild(s); })();
}
