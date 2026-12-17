/* Submenus do topo: abrem ao passar o mouse (CSS), ao clicar/tocar na seta e pelo teclado
   (Tab até a seta, Enter ou espaço abre, seta para baixo entra na lista, Esc fecha, clicar fora fecha). */
(function () {
  var grupos = [].slice.call(document.querySelectorAll('.nav-grupo'));
  if (!grupos.length) return;

  function seta(g) { return g.querySelector('.nav-seta'); }
  function links(g) { return [].slice.call(g.querySelectorAll('.nav-sub a')); }
  function aberto(g) { return g.classList.contains('aberto'); }
  function abre(g) {
    grupos.forEach(function (o) { if (o !== g) fecha(o); });
    g.classList.add('aberto'); g.classList.remove('calado');
    seta(g).setAttribute('aria-expanded', 'true');
  }
  function fecha(g, foco) {
    if (!aberto(g) && !foco) return;
    g.classList.remove('aberto');
    seta(g).setAttribute('aria-expanded', 'false');
    if (foco) seta(g).focus();
  }

  grupos.forEach(function (g) {
    var b = seta(g);
    b.addEventListener('click', function (e) {
      e.stopPropagation();
      if (aberto(g)) { fecha(g); g.classList.add('calado'); } else abre(g);
    });
    g.addEventListener('keydown', function (e) {
      var ls = links(g), i = ls.indexOf(document.activeElement);
      if (e.key === 'Escape') {
        if (aberto(g) || g.matches(':hover')) { g.classList.add('calado'); fecha(g, true); e.stopPropagation(); }
      } else if (e.key === 'ArrowDown') {
        if (!aberto(g)) abre(g);
        (ls[i + 1] || ls[0]).focus(); e.preventDefault();
      } else if (e.key === 'ArrowUp' && i >= 0) {
        (i > 0 ? ls[i - 1] : b).focus(); e.preventDefault();
      }
    });
    g.addEventListener('focusin', function (e) { if (!aberto(g) && e.target.matches && e.target.matches('input')) abre(g); });
    g.addEventListener('focusout', function (e) {
      if (!e.relatedTarget || !g.contains(e.relatedTarget)) fecha(g);
    });
    g.addEventListener('mouseenter', function () { grupos.forEach(function (o) { if (o !== g) fecha(o); }); });
    g.addEventListener('mouseleave', function () {
      g.classList.remove('calado');
      if (aberto(g) && !g.contains(document.activeElement)) fecha(g);
    });
  });

  document.addEventListener('click', function (e) {
    grupos.forEach(function (g) { if (!g.contains(e.target)) fecha(g); });
  });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    grupos.forEach(function (g) { if (aberto(g)) fecha(g, g.contains(document.activeElement)); });
  });
})();

/* Links para outros sites. Todos ganham a seta ↗ e abrem em nova aba, para esta página continuar onde estava.
   Os sites da lista abaixo aceitam ser mostrados dentro de outra página: esses abrem em fora.html, com uma
   barra fina em cima para voltar. A lista foi conferida com curl (X-Frame-Options e CSP frame-ancestors) em 26/11/2026;
   site que não está nela só abre em nova aba. Arquivos (PDF, EPUB…) sempre abrem direto. */
(function () {
  var PERMITIDOS = [
    '*.wikipedia.org', 'commons.wikimedia.org', '*.wikisource.org', 'web.archive.org', 'archive.org',
    'parareligion.ch', 'otobr.com', 'oto-usa.org', 'lib.oto-usa.org', 'oto.org', 'astrumargenteum.org', 'hadnu.org',
    'sociedadenovoaeon.org', 'aleistercrowleytimeline.com', 'g1.globo.com', 'olhodosoloto.org', 'blog.thelema.dev',
    'archive.scarletwoman-oto.org', 'bdtd.ibict.br', 'ordemaa.org', 'quetzalcoatl-oto.org', 'scribatus.wordpress.com',
    'tarrdaniel.com', 'totss.org', 'thelema.com.br', 'iluminismocientifico.com.br', 'euclydeslacerda.org'
  ];
  var NOSSO = /(^|\.)thelema\.wiki$/i;
  var ARQUIVO = /\.(pdf|epub|mobi|djvu?|txt|zip|rar|7z|json|xml|csv|jpe?g|png|gif|webp|svg|tiff?|mp3|mp4|ogg|webm|wav)$/i;

  function host(u) { return u.hostname.toLowerCase().replace(/^www\./, ''); }
  function naLista(h) {
    return PERMITIDOS.some(function (d) { return d.charAt(0) === '*' ? h.slice(-(d.length - 1)) === d.slice(1) : h === d; });
  }
  function externo(href) {
    var u; try { u = new URL(href, location.href); } catch (e) { return null; }
    if (!/^https?:$/.test(u.protocol) || u.host === location.host || NOSSO.test(u.hostname)) return null;
    return u;
  }
  // endereço que pode ir para a barra de volta: página (não arquivo) de um site da lista, sempre em https
  // (o site é servido em https, e uma página http dentro dele seria bloqueada pelo navegador)
  function paraBarra(href) {
    var u = externo(href);
    // (/wiki/Arquivo:foto.jpg da Wikimedia é página, não arquivo)
    if (!u || !naLista(host(u)) || ARQUIVO.test(u.pathname) && !/^\/wiki\//.test(u.pathname)) return null;
    if (host(u) === 'archive.org' && /^\/(download|compress|stream)\//.test(u.pathname)) return null;
    if (u.protocol === 'http:') u.protocol = 'https:';
    return u;
  }
  window.ThelemaFora = { paraBarra: paraBarra, externo: externo };

  function marca() {
    var links = document.querySelectorAll('a[href]:not([data-ext])');
    for (var i = 0; i < links.length; i++) {
      var a = links[i];
      a.setAttribute('data-ext', '');
      if (a.hasAttribute('data-direto') || !externo(a.getAttribute('href'))) continue;
      a.target = '_blank';
      var rel = (a.getAttribute('rel') || '').split(/\s+/).filter(Boolean);
      if (rel.indexOf('noopener') < 0) rel.push('noopener');
      a.setAttribute('rel', rel.join(' '));
      if (a.textContent.trim() && a.textContent.indexOf('↗') < 0 && !a.querySelector('img, svg')) a.classList.add('ext-seta');
    }
  }
  marca();
  if ('MutationObserver' in window) {
    var fila = false;
    new MutationObserver(function () {
      if (fila) return; fila = true;
      (window.requestAnimationFrame || setTimeout)(function () { fila = false; marca(); });
    }).observe(document.body, { childList: true, subtree: true });
  }

  document.addEventListener('click', function (e) {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a || a.hasAttribute('download') || a.hasAttribute('data-direto')) return;
    var u = paraBarra(a.getAttribute('href'));
    if (!u) return;
    // abre em nova aba, como os outros links: esta página fica aberta onde estava
    e.preventDefault();
    // a página de volta, com a pasta da língua (en/...): fora.html fica na raiz
    var aqui = location.pathname.replace(/^\/+/, '') || 'index.html';
    var dest = 'fora.html?u=' + encodeURIComponent(u.href) + '&de=' + encodeURIComponent(aqui + location.search + location.hash) + '&aba=1';
    var aba = window.open(dest, '_blank');
    if (aba) aba.opener = null; else location.href = dest.replace('&aba=1', '');
  });
})();

/* Endereço com #busca=termo (vem da busca do topo): preenche a busca da própria página com o termo. */
(function () {
  function aplica() {
    var m = /^#busca=(.+)$/.exec(location.hash);
    if (!m) return;
    var termo; try { termo = decodeURIComponent(m[1]); } catch (e) { return; }
    var campo = document.querySelector('main input[type="search"]');
    if (!campo) return;
    campo.value = termo;
    campo.dispatchEvent(new Event('input', { bubbles: true }));
    try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {}
    var alvo = campo.closest('section') || campo;
    setTimeout(function () { alvo.scrollIntoView({ block: 'start' }); }, 60);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', aplica); else aplica();
  window.addEventListener('hashchange', aplica);
})();

/* Busca do site: o índice (assets/busca.json, de ferramentas/indice_busca.py) só é baixado quando o campo ganha foco.
   Sem acento conta igual ("thelemico" acha "thelêmico"). Setas escolhem, Enter abre, Esc fecha. */
(function () {
  var botao = document.querySelector('.busca-botao'), painel = document.getElementById('busca-painel');
  if (!botao || !painel) return;
  var campo = document.getElementById('busca-site'), lista = document.getElementById('busca-lista');
  var estado = document.getElementById('busca-estado'), fecha = painel.querySelector('.busca-fecha');
  var topo = document.querySelector('.topo');
  var ITENS = null, NOMES = {}, ORDEM = [], carregando = null, ativo = -1, abertos = {};
  var POR_GRUPO = 5;
  // nas páginas em inglês, o índice só das páginas em inglês (assets/busca.en.json)
  var EN = !/^pt/i.test(document.documentElement.lang);
  // cada língua tem o índice das próprias páginas (assets/busca.en.json, busca.es.json…)
  var LINGUA = (document.documentElement.lang || 'en').slice(0, 2).toLowerCase();
  var T = EN ? { carregando: 'Loading…', erro: 'Search did not load. Check your connection and try again.', nada: 'Nothing found for',
    um: '1 result', varios: ' results', mais: 'More ', em: ' in ', indice: 'assets/busca.' + LINGUA + '.json', loc: LINGUA }
    : { carregando: 'Carregando…', erro: 'A busca não carregou. Confira a internet e tente de novo.', nada: 'Nada encontrado para',
    um: '1 resultado', varios: ' resultados', mais: 'Mais ', em: ' em ', indice: 'assets/busca.json', loc: 'pt-BR' };

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (m) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]; }); }
  // "A∴A∴" vira "aa", "O.T.O." vira "oto", "Thelêmico" vira "thelemico"
  function normChar(c) {
    if (c === '∴' || c === '.' || c === "'" || c === '’') return '';
    var n = c.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
    return n.replace(/[^a-z0-9À-￿]/g, ' ');
  }
  function norm(s) {
    var o = '';
    for (var i = 0; i < s.length; i++) o += normChar(s[i]);
    return o.replace(/\s+/g, ' ').trim();
  }
  // título com os pedaços achados em <mark>
  function realca(texto, termos) {
    var n = '', mapa = [];
    for (var i = 0; i < texto.length; i++) { var c = normChar(texto[i]); for (var k = 0; k < c.length; k++) { n += c[k]; mapa.push(i); } }
    var marcas = [];
    termos.forEach(function (t) {
      var p = n.indexOf(t);
      while (p >= 0) { marcas.push([mapa[p], mapa[p + t.length - 1] + 1]); p = n.indexOf(t, p + t.length); }
    });
    if (!marcas.length) return esc(texto);
    marcas.sort(function (a, b) { return a[0] - b[0]; });
    var juntas = [marcas[0]];
    marcas.slice(1).forEach(function (m) { var u = juntas[juntas.length - 1]; if (m[0] <= u[1]) u[1] = Math.max(u[1], m[1]); else juntas.push(m); });
    var out = '', pos = 0;
    juntas.forEach(function (m) { out += esc(texto.slice(pos, m[0])) + '<mark>' + esc(texto.slice(m[0], m[1])) + '</mark>'; pos = m[1]; });
    return out + esc(texto.slice(pos));
  }

  function carrega() {
    if (carregando) return carregando;
    estado.textContent = T.carregando;
    carregando = fetch(T.indice, { cache: 'no-cache' }).then(function (r) {
      if (!r.ok) throw new Error(r.status);
      return r.json();
    }).then(function (d) {
      (d.tipos || []).forEach(function (t) { NOMES[t[0]] = t[1]; ORDEM.push(t[0]); });
      ITENS = d.itens.map(function (x) {
        return { tipo: x[0], titulo: x[1], url: x[2], trecho: x[3] || '', nt: ' ' + norm(x[1]), nx: norm(x[1] + ' ' + (x[4] || '') + ' ' + (x[3] || '')) };
      });
      estado.textContent = '';
      busca();
    }).catch(function () {
      carregando = null;
      estado.textContent = T.erro;
    });
    return carregando;
  }

  function pontos(it, q, termos) {
    if (!termos.every(function (t) { return it.nx.indexOf(t) >= 0; })) return 0;
    var s = 1;
    if (it.nt === ' ' + q) s += 100;
    else if (it.nt.indexOf(' ' + q) === 0) s += 70;
    else if (it.nt.indexOf(' ' + q) > 0) s += 50;
    if (termos.every(function (t) { return it.nt.indexOf(' ' + t) >= 0; })) s += 30;
    else if (termos.every(function (t) { return it.nt.indexOf(t) >= 0; })) s += 15;
    return s;
  }

  function opcoes() { return [].slice.call(lista.querySelectorAll('[role="option"]')); }
  function marcaAtivo(i, rola) {
    var os = opcoes();
    os.forEach(function (o) { o.classList.remove('ativo'); o.setAttribute('aria-selected', 'false'); });
    ativo = os.length ? Math.max(-1, Math.min(i, os.length - 1)) : -1;
    if (ativo >= 0) {
      os[ativo].classList.add('ativo'); os[ativo].setAttribute('aria-selected', 'true');
      campo.setAttribute('aria-activedescendant', os[ativo].id);
      if (rola) os[ativo].scrollIntoView({ block: 'nearest' });
    } else campo.removeAttribute('aria-activedescendant');
  }

  function busca() {
    var bruto = campo.value.trim(), q = norm(bruto);
    ativo = -1; campo.removeAttribute('aria-activedescendant');
    if (!q) { lista.innerHTML = ''; if (ITENS) estado.textContent = ''; campo.setAttribute('aria-expanded', 'false'); return; }
    if (!ITENS) { carrega(); return; }
    var termos = q.split(' ');
    var grupos = {};
    ITENS.forEach(function (it) {
      var p = pontos(it, q, termos);
      if (p) (grupos[it.tipo] = grupos[it.tipo] || []).push({ it: it, p: p });
    });
    var tipos = Object.keys(grupos), total = 0;
    tipos.forEach(function (t) { grupos[t].sort(function (a, b) { return b.p - a.p || a.it.titulo.localeCompare(b.it.titulo, T.loc); }); total += grupos[t].length; });
    // o grupo com o resultado mais forte vem primeiro; empate segue a ordem fixa dos tipos
    tipos.sort(function (a, b) { return grupos[b][0].p - grupos[a][0].p || ORDEM.indexOf(a) - ORDEM.indexOf(b); });
    if (!total) {
      lista.innerHTML = '';
      estado.textContent = T.nada + ' “' + bruto + '”.';
      campo.setAttribute('aria-expanded', 'false');
      return;
    }
    estado.textContent = total === 1 ? T.um : total + T.varios;
    var n = 0;
    lista.innerHTML = tipos.map(function (t) {
      var g = grupos[t], mostra = abertos[t] ? g : g.slice(0, POR_GRUPO);
      var itens = mostra.map(function (r) {
        return '<a class="busca-item" role="option" aria-selected="false" id="busca-op-' + (n++) + '" href="' + esc(r.it.url) + '"><b>' + realca(r.it.titulo, termos) + '</b>' +
          (r.it.trecho ? '<small>' + esc(r.it.trecho) + '</small>' : '') + '</a>';
      }).join('');
      if (g.length > mostra.length) itens += '<button type="button" class="busca-mais" role="option" aria-selected="false" id="busca-op-' + (n++) + '" data-tipo="' + esc(t) + '">' + T.mais + (g.length - mostra.length) + T.em + esc(NOMES[t] || t) + '</button>';
      return '<div class="busca-grupo" role="group" aria-labelledby="busca-g-' + esc(t) + '"><h3 id="busca-g-' + esc(t) + '">' + esc(NOMES[t] || t) + ' <span aria-hidden="true">· ' + g.length + '</span></h3>' + itens + '</div>';
    }).join('');
    campo.setAttribute('aria-expanded', 'true');
  }

  function abre() {
    painel.hidden = false; botao.setAttribute('aria-expanded', 'true');
    if (topo) topo.classList.add('buscando');
    campo.focus();
    if (campo.value) campo.select();
  }
  function fechaPainel(devolveFoco) {
    if (painel.hidden) return;
    painel.hidden = true; botao.setAttribute('aria-expanded', 'false');
    if (topo) topo.classList.remove('buscando');
    if (devolveFoco) botao.focus();
  }
  function vai(op) {
    if (!op) return;
    if (op.tagName === 'BUTTON') { var i = ativo; abertos[op.dataset.tipo] = true; busca(); marcaAtivo(i, true); campo.focus(); return; }
    var u = new URL(op.getAttribute('href'), location.href);
    fechaPainel(false);
    if (u.pathname === location.pathname && u.hash) {
      // mesma página: troca só o pedaço depois do #
      if (location.hash === u.hash) window.dispatchEvent(new HashChangeEvent('hashchange'));
      else location.hash = u.hash;
      var alvo = document.getElementById(decodeURIComponent(u.hash.slice(1)));
      if (alvo) alvo.scrollIntoView({ block: 'start' });
      else if (!/^#busca=/.test(u.hash)) location.reload();
      return;
    }
    location.href = u.href;
  }

  botao.addEventListener('click', function () { if (painel.hidden) abre(); else fechaPainel(true); });
  fecha.addEventListener('click', function () { fechaPainel(true); });
  campo.addEventListener('focus', carrega);
  campo.addEventListener('input', function () { abertos = {}; busca(); });
  campo.addEventListener('keydown', function (e) {
    var os = opcoes();
    if (e.key === 'ArrowDown') { e.preventDefault(); marcaAtivo(ativo + 1 >= os.length ? 0 : ativo + 1, true); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); marcaAtivo(ativo <= 0 ? os.length - 1 : ativo - 1, true); }
    else if (e.key === 'Enter') { e.preventDefault(); vai(os[ativo >= 0 ? ativo : 0]); }
    else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); fechaPainel(true); }
  });
  lista.addEventListener('click', function (e) {
    var op = e.target.closest('[role="option"]');
    if (!op || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault(); vai(op);
  });
  lista.addEventListener('mousemove', function (e) {
    var op = e.target.closest('[role="option"]'); if (op && !op.classList.contains('ativo')) marcaAtivo(opcoes().indexOf(op), false);
  });
  painel.addEventListener('keydown', function (e) { if (e.key === 'Escape') { e.preventDefault(); fechaPainel(true); } });
  document.addEventListener('click', function (e) { if (!painel.hidden && !painel.contains(e.target) && !botao.contains(e.target)) fechaPainel(false); });
  // tecla / (fora de um campo de texto) abre a busca
  document.addEventListener('keydown', function (e) {
    if (e.key !== '/' || e.ctrlKey || e.metaKey || e.altKey) return;
    var t = e.target, tag = t && t.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (t && t.isContentEditable)) return;
    e.preventDefault(); abre();
  });
})();

/* ---------- rodapé: no celular, cada coluna abre e fecha pelo título; no computador fica tudo aberto ---------- */
(function () {
  var rod = document.querySelector('.rodape'); if (!rod || !window.matchMedia) return;
  var bts = [].slice.call(rod.querySelectorAll('.rodape-abre')); if (!bts.length) return;
  var mq = window.matchMedia('(max-width: 760px)');
  function col(b) { return b.closest('.rodape-col'); }
  function arruma() {
    bts.forEach(function (b) {
      if (mq.matches) b.setAttribute('aria-expanded', col(b).classList.contains('aberta') ? 'true' : 'false');
      else b.removeAttribute('aria-expanded');
    });
  }
  rod.classList.add('dobra');
  bts.forEach(function (b) {
    b.addEventListener('click', function () {
      if (!mq.matches) return;
      var c = col(b), abre = !c.classList.contains('aberta');
      c.classList.toggle('aberta', abre); b.setAttribute('aria-expanded', abre ? 'true' : 'false');
    });
  });
  if (mq.addEventListener) mq.addEventListener('change', arruma); else if (mq.addListener) mq.addListener(arruma);
  arruma();
})();

/* Doar: o link do topo, da gaveta e do rodapé só aparece se /api/doar/cripto tiver pelo menos uma moeda com endereço.
   Pergunta uma vez por sessão (sessionStorage). Sem resposta, com erro ou sem moeda, o link continua escondido. */
(function () {
  var links = document.querySelectorAll('[data-doar]');
  if (!links.length) return;
  function mostra(sim) { if (sim) for (var i = 0; i < links.length; i++) links[i].hidden = false; }
  var chave = 'thelema.doar', guardado = null;
  try { guardado = sessionStorage.getItem(chave); } catch (e) {}
  if (guardado === '1' || guardado === '0') { mostra(guardado === '1'); return; }
  if (!window.fetch) return;
  fetch('/api/doar/cripto', { headers: { Accept: 'application/json' } })
    .then(function (r) { return r.ok ? r.json() : null; })
    .then(function (j) {
      var sim = !!(j && j.moedas && j.moedas.length);
      try { sessionStorage.setItem(chave, sim ? '1' : '0'); } catch (e) {}
      mostra(sim);
    })
    .catch(function () {});
})();
