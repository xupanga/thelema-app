/* Faixa dos espelhos de preservação (espelhos/<site>/...).
   O ferramentas/espelhar.py grava em cada página espelhada uma faixa simples, que funciona sem script (thelema.wiki,
   Início desta cópia, Todos os espelhos, Original, Wayback, atalhos, versões antigas) e carrega este arquivo e o
   faixa-espelho.css. Aqui a faixa vira uma linha de navegação: voltar, avançar, início da cópia, todos os espelhos
   (no cartão do site), espelho anterior e próximo (na ordem de assets/espelhos-ordem.json) e "Mais" (aviso completo,
   original, Wayback, atalhos e versões). Mudar a navegação é mexer aqui e no CSS, sem remontar os espelhos.
   Nada daqui toca no site espelhado: tudo fica dentro de #faixa-preservacao. Sem atalhos de teclado próprios. */
(function () {
  'use strict';
  var f = document.getElementById('faixa-preservacao');
  if (!f || f.getAttribute('data-fp-pronta')) return;
  var variante = f.getAttribute('data-variante') || 'normal';
  var espaco = document.getElementById('faixa-preservacao-espaco');

  // página aberta dentro de um iframe/quadro de outra página do espelho que já mostra a faixa: a de dentro sai
  if (variante !== 'quadro' && window.self !== window.top) {
    try {
      for (var w = window.parent; ; w = w.parent) {
        var d = w.document;
        if (d.getElementById('faixa-preservacao') || d.querySelector('frame[name="faixa-preservacao"]')) {
          f.parentNode.removeChild(f);
          if (espaco) espaco.parentNode.removeChild(espaco);
          return;
        }
        if (w === w.parent) break;
      }
    } catch (e) { /* janela de cima de outro endereço: a faixa fica */ }
  }

  // janela que navega: na variante de quadros a faixa está num quadro, e quem anda é a janela inteira
  var J = window;
  if (variante === 'quadro') { try { if (window.top.document) J = window.top; } catch (e) { J = window; } }

  var raiz = f.getAttribute('data-raiz') || '';
  var dominio = f.getAttribute('data-dominio') || '';
  function pega(papel) { return f.querySelector('[data-fp="' + papel + '"]'); }
  function href(el) { return el ? el.getAttribute('href') : null; }
  var aSite = pega('site'), aInicio = pega('inicio'), aTodos = pega('todos'), aOriginal = pega('original'), aWayback = pega('wayback');
  var atalhos = [].slice.call(f.querySelectorAll('[data-fp="atalho"]'));
  var versoes = [].slice.call(f.querySelectorAll('[data-fp="versao"]'));
  var nota = pega('nota');
  var titulo = nota && nota.querySelector('b') ? nota.querySelector('b').textContent : '';
  var textoNota = nota ? nota.textContent.replace(/\s+/g, ' ').trim() : '';
  var daWayback = /Wayback Machine de (\d\d\/\d\d\/\d{4})/.exec(textoNota);

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (m) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]; }); }
  var alvo = variante === 'quadro' ? ' target="_top"' : '';
  var ICONES = {
    site: '<svg viewBox="-50 -50 100 100" aria-hidden="true" focusable="false"><path d="M0-40L34.64 20-34.64-20 0 40 34.64-20-34.64 20Z" style="stroke-width:7"/></svg>',
    voltar: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M19 12H5M11 6l-6 6 6 6"/></svg>',
    avancar: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
    inicio: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M3.5 11 12 4l8.5 7M6 9.5V20h12V9.5M10 20v-5h4v5"/></svg>',
    todos: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M4 4h6.5v6.5H4zM13.5 4H20v6.5h-6.5zM4 13.5h6.5V20H4zM13.5 13.5H20V20h-6.5z"/></svg>',
    anterior: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M18 6v12l-8.5-6zM6.5 6v12"/></svg>',
    proximo: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M6 6v12l8.5-6zM17.5 6v12"/></svg>',
    mais: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M6 9l6 6 6-6"/></svg>',
    pontos: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M5 12h.01M12 12h.01M19 12h.01" style="stroke-width:3.2"/></svg>'
  };
  function botao(acao, rotulo, icone, texto, depois) {
    var t = '<span class="fp-t">' + esc(texto) + '</span>';
    return '<button type="button" class="fp-b fp-' + acao + '" data-acao="' + acao + '" aria-label="' + esc(rotulo) + '" title="' + esc(rotulo) + '">' +
      (depois ? t + ICONES[icone] : ICONES[icone] + t) + '</button>';
  }
  function link(classe, url, rotulo, icone, texto, depois) {
    var t = '<span class="fp-t">' + esc(texto) + '</span>';
    return '<a class="fp-b ' + classe + '"' + (url ? ' href="' + esc(url) + '"' : ' aria-disabled="true"') + alvo +
      ' aria-label="' + esc(rotulo) + '" title="' + esc(rotulo) + '">' + (depois ? t + ICONES[icone] : ICONES[icone] + t) + '</a>';
  }
  var nVers = versoes.length;
  var rotuloMais = nVers ? 'Mais: aviso, original, Wayback e ' + nVers + (nVers > 1 ? ' versões antigas' : ' versão antiga') : 'Mais: aviso da cópia, original e Wayback';
  var curta = 'Cópia de preservação' + (titulo ? ' de <b>' + esc(titulo) + '</b>' : '') +
    (daWayback ? ' <i>· captura da Wayback de ' + esc(daWayback[1]) + '</i>' : '');

  var painel =
    '<div class="fp-painel" id="fp-painel" hidden>' +
      '<p class="fp-nota">' + (nota ? nota.innerHTML.replace(/\sstyle="[^"]*"/g, '') : '') + '</p>' +
      '<div class="fp-links">' +
        (aSite ? '<a class="fp-l fp-l-site" href="' + esc(href(aSite)) + '"' + alvo + '>' + ICONES.site + 'thelema.wiki</a>' : '') +
        (aOriginal ? '<a class="fp-l" href="' + esc(href(aOriginal)) + '"' + alvo + ' rel="noopener">Site original</a>' : '') +
        (aWayback ? '<a class="fp-l" href="' + esc(href(aWayback)) + '"' + alvo + ' rel="noopener">Wayback Machine</a>' : '') +
        atalhos.map(function (a) { return '<a class="fp-l" href="' + esc(href(a)) + '"' + alvo + '>' + esc(a.textContent) + '</a>'; }).join('') +
      '</div>' +
      (nVers ? '<p class="fp-sub">Versões antigas desta página</p><div class="fp-links">' +
        versoes.map(function (a) { return '<a class="fp-l" href="' + esc(href(a)) + '"' + alvo + '>' + esc(a.textContent) + '</a>'; }).join('') + '</div>' : '') +
    '</div>';

  f.innerHTML =
    '<div class="fp-linha" role="navigation" aria-label="Navegação da cópia de preservação">' +
      (aSite ? link('fp-site', href(aSite), 'thelema.wiki (voltar ao site)', 'site', 'thelema.wiki') : '') +
      '<span class="fp-grupo">' +
        botao('voltar', 'Voltar à página anterior', 'voltar', 'Voltar') +
        botao('avancar', 'Avançar', 'avancar', 'Avançar', true) +
      '</span>' +
      '<span class="fp-grupo">' +
        (aInicio ? link('fp-inicio', href(aInicio), 'Início desta cópia', 'inicio', 'Início desta cópia') : '') +
        (aTodos ? link('fp-todos', href(aTodos), 'Todos os espelhos', 'todos', 'Todos os espelhos') : '') +
      '</span>' +
      '<span class="fp-grupo fp-vizinhos">' +
        link('fp-anterior', null, 'Espelho anterior', 'anterior', 'Espelho anterior') +
        link('fp-proximo', null, 'Próximo espelho', 'proximo', 'Próximo espelho', true) +
      '</span>' +
      '<span class="fp-rotulo">' + curta + '</span>' +
      '<button type="button" class="fp-b fp-mais" data-acao="mais" aria-expanded="false" aria-controls="fp-painel" aria-label="' + esc(rotuloMais) + '" title="' + esc(rotuloMais) + '">' +
        '<span class="fp-t">Mais' + (nVers ? ' · ' + nVers + (nVers > 1 ? ' versões' : ' versão') : '') + '</span>' + ICONES.mais + ICONES.pontos +
        (nVers ? '<span class="fp-selo" aria-hidden="true">' + nVers + '</span>' : '') +
      '</button>' +
    '</div>' + painel;
  f.removeAttribute('style');
  f.className = 'fp fp-' + variante;
  f.setAttribute('data-fp-pronta', '1');

  var bVoltar = f.querySelector('.fp-voltar'), bAvancar = f.querySelector('.fp-avancar');
  var bMais = f.querySelector('.fp-mais'), elPainel = f.querySelector('.fp-painel');

  // voltar e avançar: o histórico do navegador; Avançar fica desligado quando o navegador diz que não há para onde ir
  function historico() {
    var nav = null;
    try { nav = J.navigation; } catch (e) { nav = null; }
    var podeVoltar = nav && typeof nav.canGoBack === 'boolean' ? (nav.canGoBack || J.history.length > 1) : true;
    var podeAvancar = nav && typeof nav.canGoForward === 'boolean' ? nav.canGoForward : true;
    bVoltar.disabled = !podeVoltar;
    bAvancar.disabled = !podeAvancar;
  }
  historico();
  window.addEventListener('pageshow', historico);
  try { if (J.navigation && J.navigation.addEventListener) J.navigation.addEventListener('currententrychange', historico); } catch (e) { /* nada */ }

  function abre(sim) {
    elPainel.hidden = !sim;
    bMais.setAttribute('aria-expanded', sim ? 'true' : 'false');
    f.classList.toggle('fp-aberta', sim);
    ajusta();
  }
  f.addEventListener('click', function (ev) {
    var b = ev.target.closest ? ev.target.closest('[data-acao]') : null;
    if (!b || !f.contains(b)) return;
    var acao = b.getAttribute('data-acao');
    if (acao === 'voltar') J.history.back();
    else if (acao === 'avancar') J.history.forward();
    else if (acao === 'mais') abre(elPainel.hidden);
  });
  document.addEventListener('click', function (ev) { if (!elPainel.hidden && !f.contains(ev.target)) abre(false); });
  f.addEventListener('keydown', function (ev) {
    if ((ev.key === 'Escape' || ev.key === 'Esc') && !elPainel.hidden) { abre(false); bMais.focus(); }
  });

  // espelho anterior e próximo, na ordem dos cartões de espelhos.html
  function caminho(c) { return c.split('/').map(encodeURIComponent).join('/'); }
  function vizinho(el, s, rotulo) {
    if (!s) { el.parentNode.removeChild(el); return; }
    el.setAttribute('href', raiz + caminho(s.inicio));
    el.removeAttribute('aria-disabled');
    var r = rotulo + ': ' + (s.titulo || s.dominio);
    el.setAttribute('aria-label', r);
    el.setAttribute('title', r);
  }
  var aAnt = f.querySelector('.fp-anterior'), aProx = f.querySelector('.fp-proximo');
  if (window.fetch) {
    fetch(raiz + 'assets/espelhos-ordem.json').then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }).then(function (d) {
      var sites = (d && d.sites) || [], i = -1;
      for (var k = 0; k < sites.length; k++) if (sites[k].dominio === dominio) i = k;
      if (i < 0 || sites.length < 2) throw new Error('fora da lista');
      vizinho(aAnt, sites[(i - 1 + sites.length) % sites.length], 'Espelho anterior');
      vizinho(aProx, sites[(i + 1) % sites.length], 'Próximo espelho');
      ajusta();
    }).catch(function () { f.querySelector('.fp-vizinhos').hidden = true; ajusta(); });
  } else {
    f.querySelector('.fp-vizinhos').hidden = true;
  }

  // altura: na variante fixa, o espaço em cima da página; na de quadros, a altura do quadro da faixa
  function ajusta() {
    if (variante === 'fixa') {
      var h = f.querySelector('.fp-linha').getBoundingClientRect().height + 2;
      document.documentElement.style.setProperty('padding-top', Math.ceil(h) + 'px', 'important');
      if (espaco && espaco.parentNode) espaco.parentNode.removeChild(espaco);
    } else if (variante === 'quadro') {
      try {
        var q = window.frameElement, fs = q && q.parentNode;
        if (fs && /^frameset$/i.test(fs.tagName)) {
          var alt = Math.ceil(f.getBoundingClientRect().height) + 1;
          var linhas = (fs.getAttribute('rows') || '100,*').split(',');
          linhas[0] = String(alt);
          fs.setAttribute('rows', linhas.join(','));
        }
      } catch (e) { /* nada */ }
    }
  }
  // celular: fileira de ícones (classe fp-cel). Página antiga sem <meta viewport> abre no celular com ~980 px de largura
  // e aparece reduzida; aí a faixa ganha zoom na mesma proporção, para os botões terem 44 px na tela. O site não muda.
  function modo() {
    var larg = document.documentElement.clientWidth || window.innerWidth;
    var tela = (window.screen && screen.width) || larg;
    var cel = Math.min(larg, tela) <= 720;
    f.classList.toggle('fp-cel', cel);
    var k = cel && larg > tela * 1.15 ? larg / tela : 1;
    f.style.zoom = k > 1 ? String(Math.round(k * 100) / 100) : '';
  }
  modo();
  ajusta();
  window.addEventListener('resize', function () { modo(); ajusta(); });
  if (window.ResizeObserver) new ResizeObserver(ajusta).observe(f);
})();
