/* Guia do Tarô de Thoth (guia-tarot.html): tirar uma carta para treinar, quiz dos significados e tiragem guiada.
   Os dados das cartas vêm de assets/thoth-cartas.js (window.THOTH); a releitura e o conselho de cada carta
   são lidos da própria página (#carta-ID), montada por ferramentas/montar_guia_tarot.py.
   Com "reduzir movimento" (ou ?parado=1) as cartas aparecem viradas na hora, sem animação.
   No topo, quatro escolhas; cada uma abre só a sua parte, pelo endereço (#aprender, #cartas, #tirar, #treinar, ou o id de
   um passo, como #ler). O botão Voltar do navegador volta para a escolha anterior. */
(function () {
  'use strict';
  var raiz = document.documentElement;
  var EN = !/^pt/i.test(raiz.lang);
  var parado = /[?&]parado=1\b/.test(location.search) || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var partes = $$('[data-parte]');
  if (!partes.length) return;
  var dlg = $('#gt-dlg'), cartas = $$('.gt-carta'), atual = -1;

  /* ---------- janela de uma carta ---------- */
  function abre(k) {
    if (!dlg || !cartas[k]) return;
    atual = k;
    var c = cartas[k], im = c.querySelector('img'), tx = c.querySelector('.gt-carta-txt').cloneNode(true);
    var h = tx.querySelector('h3'); if (h) h.id = 'gt-dlg-nome';
    dlg.innerHTML = '<div class="gt-dlg-in"><button class="gt-dlg-x" type="button" aria-label="' + (EN ? 'Close' : 'Fechar') + '">×</button>' +
      '<img src="' + im.getAttribute('src') + '" alt="' + (im.getAttribute('alt') || '') + '" width="175" height="256"><div class="gt-dlg-txt"></div>' +
      '<div class="gt-dlg-nav"><button class="botao peq" type="button" data-ir="-1"><span aria-hidden="true">←</span> ' + (EN ? 'Previous' : 'Anterior') + '</button>' +
      '<button class="botao peq" type="button" data-ir="1">' + (EN ? 'Next' : 'Próxima') + ' <span aria-hidden="true">→</span></button></div></div>';
    dlg.querySelector('.gt-dlg-txt').appendChild(tx);
    dlg.querySelector('.gt-dlg-x').addEventListener('click', function () { dlg.close(); });
    $$('[data-ir]', dlg).forEach(function (b) {
      b.addEventListener('click', function () {
        var vis = cartas.filter(function (x) { return x.offsetParent; }), i = vis.indexOf(cartas[atual]);
        var prox = vis[(i + Number(b.dataset.ir) + vis.length) % vis.length];
        abre(cartas.indexOf(prox));
      });
    });
    if (!dlg.open) { if (dlg.showModal) dlg.showModal(); else dlg.setAttribute('open', ''); }
  }
  if (dlg) {
    dlg.addEventListener('click', function (ev) { if (ev.target === dlg) dlg.close(); });
    dlg.addEventListener('close', function () { if (cartas[atual]) { var b = cartas[atual].querySelector('.gt-abre'); if (b) b.focus({ preventScroll: true }); } });
  }
  cartas.forEach(function (c, k) {
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'gt-abre';
    b.setAttribute('aria-label', (EN ? 'See what it means: ' : 'Ver o que quer dizer: ') + c.querySelector('h3').textContent);
    b.addEventListener('click', function () { abre(k); });
    c.appendChild(b);
  });

  /* ---------- qual parte mostrar ---------- */
  function mostra(rolar) {
    var h = decodeURIComponent(location.hash.slice(1)), el = h ? document.getElementById(h) : null, modo = '', carta = -1;
    if (el && el.classList.contains('gt-carta')) carta = cartas.indexOf(el);
    var parte = el && el.closest('[data-parte]');
    if (parte) modo = parte.dataset.parte;
    partes.forEach(function (p) { p.classList.toggle('ativa', p.dataset.parte === modo); });
    if (modo) raiz.setAttribute('data-gt-modo', modo); else raiz.removeAttribute('data-gt-modo');
    $$('.gt-barra [data-modo]').forEach(function (a) { if (a.dataset.modo === modo) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    if (modo === 'aprender') {
      var passos = $$('.gt-passo'), p = el.closest('.gt-passo') || passos[0];
      passos.forEach(function (x) { x.classList.toggle('ativo', x === p); });
      $$('.gt-passos-nav a').forEach(function (a) { if (a.dataset.passo === p.id) a.setAttribute('aria-current', 'step'); else a.removeAttribute('aria-current'); });
    }
    if (modo === 'treinar') {
      var subs = $$('.gt-sub-parte'), s = el.closest('.gt-sub-parte') || subs[0];
      subs.forEach(function (x) { x.classList.toggle('ativo', x === s); });
      $$('.gt-sub-nav a').forEach(function (a) { a.setAttribute('aria-pressed', String(a.dataset.sub === s.id)); });
    }
    // nas barras que rolam de lado (celular), a escolha atual fica à vista
    $$('.gt-barra-modos [aria-current], .gt-passos-nav [aria-current]').forEach(function (a) {
      var b = a.parentNode; b.scrollLeft = Math.max(0, a.offsetLeft - b.offsetLeft - (b.clientWidth - a.offsetWidth) / 2);
    });
    if (carta >= 0) { var f = $('#gt-filtros [data-filtro="todas"]'); if (f) f.click(); abre(carta); }
    if (rolar) {
      // depois do pulo do próprio navegador para a âncora: a barra fica logo abaixo do topo fixo
      setTimeout(function () {
        var alvo = modo ? $('.gt-barra') : null, topo = $('.topo');
        var y = alvo ? alvo.getBoundingClientRect().top + window.scrollY - (topo ? topo.offsetHeight : 64) - 8 : 0;
        window.scrollTo({ top: Math.max(0, y), behavior: parado || rolar === 'ja' ? 'auto' : 'smooth' });
      }, 0);
    }
  }
  window.addEventListener('hashchange', function () { mostra(true); });
  mostra(location.hash ? 'ja' : false);
})();

(function () {
  'use strict';
  var C = window.THOTH || [];
  if (!C.length) return;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var EN = !/^pt/i.test(document.documentElement.lang);
  var tr = function (x) { return window.thothTr ? window.thothTr(x) : x; };
  var porId = {}; C.forEach(function (c) { porId[c.id] = c; });
  var parado = /[?&]parado=1\b/.test(location.search) || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  if (parado) document.documentElement.classList.add('gt-parado');

  var TEMA = EN ? { Paus: 'will, energy and action', Copas: 'feelings, love and intuition', Espadas: 'thoughts, words and decisions', Discos: 'body, money and work' }
    : { Paus: 'vontade, energia e ação', Copas: 'sentimentos, amor e intuição', Espadas: 'pensamentos, palavras e decisões', Discos: 'corpo, dinheiro e trabalho' };
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (ch) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]; }); }
  function texto(id, sel) { var el = $('#carta-' + id + ' ' + sel); return el ? el.textContent : ''; }
  function rel(id) { return texto(id, '.gt-rel'); }
  function cons(id) { return texto(id, '.gt-cons span'); }
  function foto(id, alt) { return '<img src="img/thoth/' + id + '.jpg" alt="' + esc(alt || '') + '" width="175" height="256">'; }
  function sorteia(lista, n, fora) {
    var p = lista.filter(function (c) { return !fora || fora.indexOf(c.id) < 0; }).slice(), r = [];
    while (r.length < n && p.length) r.push(p.splice(Math.floor(Math.random() * p.length), 1)[0]);
    return r;
  }
  function familia(c) {
    if (EN) {
      if (c.tipo === 'maior') return 'Major Arcana: a big theme in life.';
      if (c.tipo === 'corte') return 'court card: a person or a way you act, in the area of ' + TEMA[c.naipe] + '.';
      return 'minor card of ' + tr(c.naipe) + ' (' + tr(c.elemento) + '): everyday life, in the area of ' + TEMA[c.naipe] + '.';
    }
    if (c.tipo === 'maior') return 'arcano maior: um tema grande da vida.';
    if (c.tipo === 'corte') return 'carta da corte: uma pessoa ou um jeito seu de agir, no campo de ' + TEMA[c.naipe] + '.';
    return 'carta menor de ' + c.naipe + ' (' + c.elemento + '): o dia a dia, no campo de ' + TEMA[c.naipe] + '.';
  }
  function sub(c) {
    if (c.tipo === 'maior') return (EN ? 'Major Arcana ' : 'Arcano maior ') + c.romano + ' · ' + tr(c.atribuicao);
    if (c.tipo === 'corte') return (EN ? 'Court · ' : 'Corte · ') + c.titulo;
    return c.titulo + ' · ' + tr(c.atribuicao);
  }
  function palavras(c) {
    if (c.tipo === 'maior') return c.palavras.slice(0, 4).join(', ');
    if (c.tipo === 'corte') return c.titulo + ', ' + c.palavras.slice(1).join(', ');
    return c.palavras.join(', ');
  }
  function vira(el) {
    el.classList.remove('virada');
    if (parado) { el.classList.add('virada'); return; }
    void el.offsetWidth;
    setTimeout(function () { el.classList.add('virada'); }, 30);
  }

  /* ---------- tirar uma carta para treinar ---------- */
  (function () {
    var bt = $('#tr-tira'), carta = $('#tr-carta');
    if (!bt || !carta) return;
    var ultima = '';
    function tira() {
      var c = sorteia(C, 1, [ultima])[0]; ultima = c.id;
      $('.gt-frente', carta).innerHTML = foto(c.id, c.nome);
      carta.setAttribute('aria-label', EN ? 'Card drawn: ' + c.nome + '. Draw another' : 'Carta tirada: ' + c.nome + '. Tirar outra');
      vira(carta);
      $('#tr-inicio').hidden = true; $('#tr-passos').hidden = false; $('#tr-sentido').hidden = true; $('#tr-revela').hidden = false;
      $('#tr-nome').textContent = c.nome; $('#tr-sub').textContent = sub(c);
      $('#tr-familia').textContent = familia(c); $('#tr-palavras').textContent = palavras(c);
      $('#tr-rel').textContent = rel(c.id); $('#tr-cons').textContent = cons(c.id);
      bt.textContent = EN ? 'Draw another card' : 'Tirar outra carta';
    }
    bt.addEventListener('click', tira);
    carta.addEventListener('click', tira);
    $('#tr-revela').addEventListener('click', function () { $('#tr-sentido').hidden = false; this.hidden = true; });
  })();

  /* ---------- quiz ---------- */
  (function () {
    var caixa = $('#quiz-caixa');
    if (!caixa) return;
    var modo = 'maior', perguntas = [], i = 0, acertos = 0;
    $$('[data-qz]', caixa).forEach(function (b) {
      b.addEventListener('click', function () {
        modo = b.dataset.qz;
        $$('[data-qz]', caixa).forEach(function (o) { o.setAttribute('aria-pressed', String(o === b)); });
      });
    });
    function pool() { return modo === 'maior' ? C.filter(function (c) { return c.tipo === 'maior'; }) : C; }
    function comeca() {
      var p = pool();
      perguntas = sorteia(p, 10).map(function (c, k) {
        return { certa: c, tipo: k % 2 ? 'carta' : 'sentido', ops: sorteia(p, 3, [c.id]).concat([c]).sort(function () { return Math.random() - .5; }) };
      });
      i = 0; acertos = 0;
      $('#qz-inicio').hidden = true; $('#qz-fim').hidden = true; $('#qz-jogo').hidden = false;
      mostra();
    }
    function mostra() {
      var q = perguntas[i], c = q.certa, ops = $('#qz-ops');
      $('#qz-conta').textContent = EN ? 'Question ' + (i + 1) + ' of ' + perguntas.length + ' · ' + acertos + ' right'
        : 'Pergunta ' + (i + 1) + ' de ' + perguntas.length + ' · ' + acertos + (acertos === 1 ? ' acerto' : ' acertos');
      $('#qz-resp').textContent = ''; $('#qz-resp').className = 'gt-qz-resp'; $('#qz-prox').hidden = true;
      if (q.tipo === 'sentido') {
        $('#qz-perg').textContent = EN ? 'What does this card mean?' : 'O que esta carta quer dizer?';
        $('#qz-mostra').innerHTML = '<figure class="gt-qz-carta">' + foto(c.id, c.nome) + '<figcaption>' + esc(c.nome) + '</figcaption></figure>';
        ops.className = 'gt-qz-ops frases';
        ops.innerHTML = q.ops.map(function (o) { return '<button type="button" data-id="' + o.id + '">' + esc(cons(o.id)) + '</button>'; }).join('');
      } else {
        $('#qz-perg').textContent = EN ? 'Which card is this?' : 'Qual carta é esta?';
        $('#qz-mostra').innerHTML = '<p class="gt-qz-texto">“' + esc(rel(c.id)) + '”</p>';
        ops.className = 'gt-qz-ops cartas';
        ops.innerHTML = q.ops.map(function (o) { return '<button type="button" data-id="' + o.id + '">' + foto(o.id, '') + '<span>' + esc(o.nome) + '</span></button>'; }).join('');
      }
      $$('button', ops).forEach(function (b) { b.addEventListener('click', responde); });
    }
    function responde() {
      var q = perguntas[i], certo = this.dataset.id === q.certa.id, resp = $('#qz-resp');
      $$('#qz-ops button').forEach(function (b) {
        b.disabled = true;
        if (b.dataset.id === q.certa.id) b.classList.add('certa');
      });
      if (!certo) this.classList.add('errada'); else acertos++;
      resp.className = 'gt-qz-resp ' + (certo ? 'ok' : 'nao');
      resp.innerHTML = EN ? (certo ? '<b>Right!</b> ' : '<b>Almost.</b> ') + 'It is <b>' + esc(q.certa.nome) + '</b>: ' + esc(rel(q.certa.id))
        : (certo ? '<b>Isso!</b> ' : '<b>Quase.</b> ') + 'É <b>' + esc(q.certa.nome) + '</b>: ' + esc(rel(q.certa.id));
      var px = $('#qz-prox'); px.hidden = false; px.textContent = i + 1 < perguntas.length ? (EN ? 'Next' : 'Próxima') : (EN ? 'See the result' : 'Ver o resultado'); px.focus();
    }
    $('#qz-prox').addEventListener('click', function () {
      i++;
      if (i < perguntas.length) { mostra(); return; }
      $('#qz-jogo').hidden = true; $('#qz-fim').hidden = false;
      $('#qz-nota').textContent = acertos + (EN ? ' of ' : ' de ') + perguntas.length;
      $('#qz-frase').textContent = EN ? (acertos >= 9 ? 'You already read the Thoth Tarot with your eyes closed.' : acertos >= 6 ? 'Very good. A few more rounds and the cards will be old friends.' : 'A good start. Reread the cards below and try again.')
        : acertos >= 9 ? 'Você já lê o Tarô de Thoth de olhos fechados.' : acertos >= 6 ? 'Muito bom. Mais umas rodadas e as cartas viram velhas conhecidas.' : 'Bom começo. Releia as cartas lá embaixo e tente de novo.';
    });
    $('#qz-comeca').addEventListener('click', comeca);
    $('#qz-denovo').addEventListener('click', comeca);
  })();

  /* ---------- tiragem guiada ---------- */
  (function () {
    var lugares = $('#gd-lugares');
    if (!lugares) return;
    // mesmas tiragens e posições do Oráculo (TIRAGENS em assets/oraculo.js)
    var TIR = EN ? {
      um: { pos: ['What the card has to say'], ref: ['Where does this show up in your life today?'] },
      tres: { pos: ['What comes before', 'The heart of the matter', 'Where it leads'],
        ref: ['What, lately, looks like this card?', 'Why is this card the main point of your question?', 'If nothing changes, this is where it goes. Do you like that?'] },
      vontade: { pos: ['What I want', 'What blocks me', 'What helps me'],
        ref: ['Is this really what you want, deep down?', 'What in this card is standing in your way?', 'How can you use this force in your favor?'] }
    } : {
      um: { pos: ['O que a carta tem a dizer'], ref: ['Onde isso aparece na sua vida hoje?'] },
      tres: { pos: ['O que vem de antes', 'O centro da questão', 'Para onde vai'],
        ref: ['O que, nos últimos tempos, tem a cara desta carta?', 'Por que esta carta é o ponto principal da sua pergunta?', 'Se nada mudar, a coisa vai para cá. Isso agrada você?'] },
      vontade: { pos: ['O que eu quero', 'O que me impede', 'O que me ajuda'],
        ref: ['É isso mesmo o que você quer, lá no fundo?', 'O que desta carta está no seu caminho?', 'Como usar esta força a seu favor?'] }
    };
    var t = 'um', esc_ = esc;
    var opcoes = (function () {
      var g = [[EN ? 'Major Arcana' : 'Arcanos maiores', function (c) { return c.tipo === 'maior'; }]].concat(['Paus', 'Copas', 'Espadas', 'Discos'].map(function (n) { return [tr(n), function (c) { return c.naipe === n; }]; }));
      return '<option value="">' + (EN ? 'Choose the card…' : 'Escolha a carta…') + '</option>' + g.map(function (x) {
        return '<optgroup label="' + x[0] + '">' + C.filter(x[1]).map(function (c) { return '<option value="' + c.id + '">' + esc_(c.nome) + '</option>'; }).join('') + '</optgroup>';
      }).join('');
    })();
    function monta() {
      lugares.className = 'gt-g-lugares t-' + t;
      lugares.innerHTML = TIR[t].pos.map(function (p, k) {
        return '<div class="gt-g-lugar"><div class="gt-g-fig"><span class="gt-verso" aria-hidden="true"></span></div>' +
          '<label for="gd-c' + k + '">' + (k + 1) + '. ' + esc(p) + '</label><select id="gd-c' + k + '">' + opcoes + '</select></div>';
      }).join('');
      $$('select', lugares).forEach(function (s) { s.addEventListener('change', function () { mostraCarta(s); confere(); }); });
      $('#gd-leitura').hidden = true; confere();
    }
    function mostraCarta(s) {
      var fig = s.parentNode.querySelector('.gt-g-fig'), c = porId[s.value];
      fig.innerHTML = c ? foto(c.id, c.nome) : '<span class="gt-verso" aria-hidden="true"></span>';
      if (c && !parado) { fig.classList.remove('aparece'); void fig.offsetWidth; fig.classList.add('aparece'); }
    }
    function escolhidas() { return $$('select', lugares).map(function (s) { return porId[s.value]; }); }
    function confere() {
      var ids = escolhidas(), ok = ids.every(Boolean);
      var nomes = ids.filter(Boolean).map(function (c) { return c.id; });
      var repetida = nomes.some(function (x, k) { return nomes.indexOf(x) !== k; });
      $('#gd-ler').disabled = !ok || repetida;
      $('#gd-ler').title = repetida ? (EN ? 'The same card cannot come up twice' : 'A mesma carta não pode sair duas vezes') : '';
    }
    $$('#gd-tiragens button').forEach(function (b) {
      b.addEventListener('click', function () {
        t = b.dataset.t;
        $$('#gd-tiragens button').forEach(function (o) { o.setAttribute('aria-pressed', String(o === b)); });
        monta();
      });
    });
    $('#gd-sorteia').addEventListener('click', function () {
      var r = sorteia(C, TIR[t].pos.length);
      $$('select', lugares).forEach(function (s, k) { s.value = r[k].id; mostraCarta(s); });
      confere(); le();
    });
    $('#gd-ler').addEventListener('click', le);

    var AMIGOS = { Fogo: 'Ar', Ar: 'Fogo', Agua: 'Terra', Terra: 'Agua' }, CONTRA = { Fogo: 'Agua', Agua: 'Fogo', Ar: 'Terra', Terra: 'Ar' };
    function sem(s) { return (s || '').normalize('NFD').replace(/[̀-ͯ]/g, ''); }
    function relacao(a, b) {
      if (!a || !b) return null; a = sem(a); b = sem(b);
      return a === b ? 2 : AMIGOS[a] === b ? 1 : CONTRA[a] === b ? -1 : 0;
    }
    function chave(c) {
      if (c.tipo === 'maior') return c.palavras[0];
      if (EN) {
        if (c.tipo === 'corte') return 'the figure of the ' + c.nome;
        if (c.numero === 1) return 'a beginning of ' + c.palavras[1];
        return c.titulo.toLowerCase();
      }
      if (c.tipo === 'corte') return 'a figura ' + (/^(Rainha|Princesa)/.test(c.nome) ? 'da ' : 'do ') + c.nome;
      if (c.numero === 1) return 'um começo de ' + c.palavras[1];
      return c.titulo.toLowerCase();
    }
    function le() {
      var cs = escolhidas(); if (!cs.every(Boolean)) return;
      var d = TIR[t], perg = $('#gd-pergunta').value.trim(), h = '';
      h += '<h3>' + (EN ? 'Your reading' : 'A sua leitura') + '</h3>' + (perg ? '<p class="gt-perg">“' + esc(perg) + '”</p>' : '');
      h += '<div class="gt-g-cartas">' + cs.map(function (c, k) {
        return '<article class="gt-g-carta">' + foto(c.id, c.nome) + '<div><p class="gt-g-pos">' + (k + 1) + '. ' + esc(d.pos[k]) + '</p><h4>' + esc(c.nome) + '</h4>' +
          '<p class="gt-sub">' + esc(sub(c)) + '</p><p>' + esc(rel(c.id)) + '</p><p class="gt-cons"><b>' + (EN ? 'Advice:' : 'Conselho:') + '</b> ' + esc(cons(c.id)) + '</p>' +
          '<p class="gt-g-ref"><b>' + (EN ? 'Think:' : 'Pense:') + '</b> ' + esc(d.ref[k]) + '</p></div></article>';
      }).join('') + '</div>';
      if (cs.length > 1) {
        var j = [], maiores = cs.filter(function (c) { return c.tipo === 'maior'; }).length, cortes = cs.filter(function (c) { return c.tipo === 'corte'; }).length;
        if (EN) {
          if (maiores >= 2) j.push('<b>' + maiores + ' Major Arcana:</b> this is an important moment, a time of big change.');
          else if (maiores === 1) j.push('<b>One Major Arcana card</b> (' + esc(cs.filter(function (c) { return c.tipo === 'maior'; })[0].nome) + '): it sets the tone of the spread.');
          else j.push('<b>No Major Arcana:</b> the matter is an everyday one, and it is in your hands.');
          var naipes = {}; cs.forEach(function (c) { if (c.naipe) naipes[c.naipe] = (naipes[c.naipe] || 0) + 1; });
          Object.keys(naipes).forEach(function (n) { if (naipes[n] >= 2) j.push('<b>' + naipes[n] + ' cards of ' + tr(n) + ':</b> the focus is on ' + TEMA[n] + '.'); });
          if (cortes) j.push('<b>' + (cortes === 1 ? 'One court card' : cortes + ' court cards') + ':</b> other people are involved, or a way you act carries weight here.');
          var meio = cs[1], viz = [cs[0], cs[2]], ajuda = 0, briga = 0;
          viz.forEach(function (v) { var r = relacao(meio.elemento, v.elemento); if (r > 0) ajuda++; if (r < 0) briga++; });
          var quem = 'the center card (' + esc(meio.nome) + (meio.elemento ? ', ' + esc(tr(meio.elemento)) : '') + ')';
          if (!meio.elemento) j.push('<b>The neighbors:</b> ' + quem + ' belongs to a planet, so the cards beside it do not change its strength.');
          else if (ajuda && briga) j.push('<b>The neighbors:</b> one card beside it helps ' + quem + ' and the other hinders it. Its strength ends up halfway.');
          else if (ajuda) j.push('<b>The neighbors:</b> the cards beside it go well with ' + quem + '. It comes out stronger.');
          else if (briga) j.push('<b>The neighbors:</b> the cards beside it clash with ' + quem + '. It comes out weaker: pay attention to its difficult side.');
          else j.push('<b>The neighbors:</b> the cards beside it neither help nor hinder ' + quem + '.');
          var a = chave(cs[0]), b = chave(cs[1]), c3 = chave(cs[2]);
          var rasc = t === 'tres' ? 'It came from ' + a + '; the center is ' + b + '; and it leads to ' + c3 + '.' : 'You want ' + a + '; what blocks you is ' + b + '; what helps is ' + c3 + '.';
          h += '<div class="gt-g-junta"><h4>Putting the cards together</h4><ul>' + j.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul>' +
            '<p class="gt-g-rasc"><b>A draft to start with:</b> ' + esc(rasc) + '</p></div>';
        } else {
        if (maiores >= 2) j.push('<b>' + maiores + ' arcanos maiores:</b> é um momento importante, de mudança grande.');
        else if (maiores === 1) j.push('<b>Um arcano maior</b> (' + esc(cs.filter(function (c) { return c.tipo === 'maior'; })[0].nome) + '): é ele que dá o tom da tiragem.');
        else j.push('<b>Nenhum arcano maior:</b> o assunto é do dia a dia, e está nas suas mãos.');
        var naipes = {}; cs.forEach(function (c) { if (c.naipe) naipes[c.naipe] = (naipes[c.naipe] || 0) + 1; });
        Object.keys(naipes).forEach(function (n) { if (naipes[n] >= 2) j.push('<b>' + naipes[n] + ' cartas de ' + n + ':</b> o foco está em ' + TEMA[n] + '.'); });
        if (cortes) j.push('<b>' + (cortes === 1 ? 'Uma carta da corte' : cortes + ' cartas da corte') + ':</b> tem gente envolvida, ou um jeito seu de agir que pesa aqui.');
        var meio = cs[1], viz = [cs[0], cs[2]], ajuda = 0, briga = 0;
        viz.forEach(function (v) { var r = relacao(meio.elemento, v.elemento); if (r > 0) ajuda++; if (r < 0) briga++; });
        var quem = 'a carta do centro (' + esc(meio.nome) + (meio.elemento ? ', ' + esc(meio.elemento) : '') + ')';
        if (!meio.elemento) j.push('<b>As vizinhas:</b> ' + quem + ' é de planeta, então as cartas ao lado não mudam a força dela.');
        else if (ajuda && briga) j.push('<b>As vizinhas:</b> uma carta ao lado ajuda ' + quem + ' e a outra atrapalha. A força dela fica no meio do caminho.');
        else if (ajuda) j.push('<b>As vizinhas:</b> as cartas ao lado combinam com ' + quem + '. Ela sai fortalecida.');
        else if (briga) j.push('<b>As vizinhas:</b> as cartas ao lado brigam com ' + quem + '. Ela sai enfraquecida: preste atenção no lado difícil dela.');
        else j.push('<b>As vizinhas:</b> as cartas ao lado nem ajudam nem atrapalham ' + quem + '.');
        var a = chave(cs[0]), b = chave(cs[1]), c3 = chave(cs[2]);
        var rasc = t === 'tres' ? 'Vinha ' + a + '; o centro é ' + b + '; e vai para ' + c3 + '.' : 'Você quer ' + a + '; atrapalha ' + b + '; ajuda ' + c3 + '.';
        h += '<div class="gt-g-junta"><h4>Juntando as cartas</h4><ul>' + j.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul>' +
          '<p class="gt-g-rasc"><b>Um rascunho para começar:</b> ' + esc(rasc) + '</p></div>';
        }
      }
      h += EN ? '<div class="campo"><label for="gd-frase">The spread in a sentence of your own</label><textarea id="gd-frase" placeholder="Write here what the cards told you."></textarea></div>'
        : '<div class="campo"><label for="gd-frase">A tiragem em uma frase sua</label><textarea id="gd-frase" placeholder="Escreva aqui o que as cartas disseram para você."></textarea></div>';
      h += EN ? '<div class="linha-botoes"><button class="botao" type="button" id="gd-denovo">Draw again</button><a class="botao cheio" href="en/oraculo.html">Continue in the Thoth Oracle <span class="seta" aria-hidden="true">→</span></a></div>'
        : '<div class="linha-botoes"><button class="botao" type="button" id="gd-denovo">Tirar de novo</button><a class="botao cheio" href="oraculo.html">Continuar no Oráculo de Thoth <span class="seta" aria-hidden="true">→</span></a></div>';
      var box = $('#gd-leitura'); box.innerHTML = h; box.hidden = false;
      $('#gd-denovo').addEventListener('click', function () { monta(); $('#gd-tiragens').scrollIntoView({ behavior: parado ? 'auto' : 'smooth', block: 'center' }); });
      box.focus({ preventScroll: true });
      box.scrollIntoView({ behavior: parado ? 'auto' : 'smooth', block: 'start' });
    }
    monta();
  })();

  /* ---------- filtro das 78 cartas ---------- */
  (function () {
    var bts = $$('#gt-filtros button');
    function filtra(f) {
      bts.forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.filtro === f)); });
      $$('.gt-grupo').forEach(function (g) {
        var gid = g.dataset.grupo;
        g.hidden = !(f === 'todas' || f === gid || (f === 'corte' && gid !== 'maior'));
        $$('.gt-carta', g).forEach(function (c) { c.hidden = f === 'corte' && c.dataset.tipo !== 'corte'; });
      });
    }
    bts.forEach(function (b) { b.addEventListener('click', function () { filtra(b.dataset.filtro); }); });
  })();
})();
