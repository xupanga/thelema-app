/* Oráculo de Thoth: foto da tiragem → marcar cartas → leitura com dignidades elementais.
   Nada sai do aparelho, a não ser que a pessoa aperte "Reconhecer online" (e o servidor esteja ligado). */
(function () {
  'use strict';
  var C = window.THOTH || [];
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var POR_ID = {}; C.forEach(function (c) { POR_ID[c.id] = c; });
  var API = (document.documentElement.getAttribute('data-api') || '/api/oraculo');

  var TIRAGENS = {
    um: { nome: '1 carta — o conselho', pos: ['O que a carta tem a dizer'] },
    tres: { nome: '3 cartas — tríade de Crowley', pos: ['O que vem de antes', 'O centro da questão', 'Para onde vai'] },
    vontade: { nome: '3 cartas — a Vontade', pos: ['O que eu quero', 'O que me impede', 'O que me ajuda'] },
    cinco: { nome: '5 cartas — a cruz', pos: ['A situação', 'O que desafia', 'A raiz', 'O passado próximo', 'O resultado provável'] },
    livre: { nome: 'Livre — quantas quiser', pos: [] }
  };
  var ELEM = {
    Fogo: { sim: '△', cor: '#e0874a' }, 'Água': { sim: '▽', cor: '#5b9bd5' },
    Ar: { sim: '△', cor: '#e9d36a', barra: true }, Terra: { sim: '▽', cor: '#7fae5a', barra: true }
  };
  var OPOSTO = { Fogo: 'Água', 'Água': 'Fogo', Ar: 'Terra', Terra: 'Ar' };

  var estado = { tiragem: 'tres', cartas: [], marcas: [], img: null, pergunta: '' };

  /* ---------- desenho próprio da carta (SVG, sem a arte de Frieda Harris) ---------- */
  function simboloElemento(el, cx, cy, r, cor) {
    if (!el || !ELEM[el]) return '<circle cx="' + cx + '" cy="' + cy + '" r="' + r * .7 + '" fill="none" stroke="' + cor + '" stroke-width="1.4"/>';
    var cima = el === 'Fogo' || el === 'Ar';
    var p = cima ? [[cx, cy - r], [cx + r * .9, cy + r * .6], [cx - r * .9, cy + r * .6]] : [[cx, cy + r], [cx + r * .9, cy - r * .6], [cx - r * .9, cy - r * .6]];
    var s = '<path d="M' + p.map(function (q) { return q.join(' '); }).join('L') + 'Z" fill="none" stroke="' + cor + '" stroke-width="1.6" stroke-linejoin="round"/>';
    if (ELEM[el].barra) { var y = cima ? cy + r * .05 : cy - r * .05; s += '<path d="M' + (cx - r * .62) + ' ' + y + 'H' + (cx + r * .62) + '" stroke="' + cor + '" stroke-width="1.6"/>'; }
    return s;
  }
  function emblema(c) {
    var cor = c.cor || '#d9b36c', ouro = '#d9b36c';
    var topo = c.tipo === 'maior' ? c.romano : (c.tipo === 'corte' ? c.nome.split(' ')[0].toUpperCase() : (c.numero === 1 ? 'ÁS' : c.numero));
    var base = c.tipo === 'maior' ? c.letra : c.naipe.toUpperCase();
    var meio = '';
    if (c.tipo === 'maior') {
      meio = '<circle cx="60" cy="88" r="34" fill="none" stroke="' + cor + '" stroke-width="1" opacity=".5"/>' +
        '<path d="M60 58L86 103H34Z M60 118L34 73H86Z" fill="none" stroke="' + cor + '" stroke-width=".7" opacity=".55"/>' +
        '<text x="60" y="100" text-anchor="middle" font-family="Cormorant, Georgia, serif" font-size="38" fill="' + ouro + '">' + c.letra + '</text>';
    } else if (c.tipo === 'corte') {
      meio = simboloElemento(c.elemento, 60, 80, 24, cor) + simboloElemento(c.subelemento, 60, 112, 12, ouro);
    } else {
      var n = c.numero, pts = '';
      for (var i = 0; i < n; i++) {
        var a = -Math.PI / 2 + i * 2 * Math.PI / n, rr = n === 1 ? 0 : 30;
        pts += simboloElemento(c.elemento, 60 + Math.cos(a) * rr, 90 + Math.sin(a) * rr, n === 1 ? 26 : 8, cor);
      }
      meio = '<circle cx="60" cy="90" r="40" fill="none" stroke="' + cor + '" stroke-width=".6" opacity=".4"/>' + pts;
    }
    return '<svg viewBox="0 0 120 180" role="img" aria-label="' + c.nome + '">' +
      '<rect x="2" y="2" width="116" height="176" rx="8" fill="#0b0a10" stroke="' + ouro + '" stroke-width="1.6"/>' +
      '<rect x="8" y="8" width="104" height="164" rx="5" fill="none" stroke="' + cor + '" stroke-width=".6" opacity=".7"/>' +
      '<text x="60" y="30" text-anchor="middle" font-family="Cormorant, Georgia, serif" font-size="' + (String(topo).length > 4 ? 11 : 16) + '" letter-spacing="1.5" fill="' + ouro + '">' + topo + '</text>' +
      meio +
      '<text x="60" y="150" text-anchor="middle" font-family="Cormorant, Georgia, serif" font-size="12" fill="#efe8da">' + esc(c.titulo || c.nome) .slice(0, 26) + '</text>' +
      '<text x="60" y="166" text-anchor="middle" font-family="Inter, sans-serif" font-size="7" letter-spacing="2" fill="' + cor + '">' + base + '</text></svg>';
  }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (m) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]; }); }

  /* ---------- cor: palpite a partir da foto ---------- */
  function hexRgb(h) { h = h.replace('#', ''); return [parseInt(h.substr(0, 2), 16), parseInt(h.substr(2, 2), 16), parseInt(h.substr(4, 2), 16)]; }
  function lab(rgb) {
    var v = rgb.map(function (x) { x /= 255; return x > .04045 ? Math.pow((x + .055) / 1.055, 2.4) : x / 12.92; });
    var X = (v[0] * .4124 + v[1] * .3576 + v[2] * .1805) / .95047, Y = v[0] * .2126 + v[1] * .7152 + v[2] * .0722, Z = (v[0] * .0193 + v[1] * .1192 + v[2] * .9505) / 1.08883;
    var f = function (t) { return t > .008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116; };
    return [116 * f(Y) - 16, 500 * (f(X) - f(Y)), 200 * (f(Y) - f(Z))];
  }
  function corDaRegiao(canvas, x, y) {
    var ctx = canvas.getContext('2d'), r = Math.max(8, Math.round(canvas.width * .035));
    var x0 = Math.max(0, Math.round(x - r)), y0 = Math.max(0, Math.round(y - r * 1.4));
    var w = Math.min(r * 2, canvas.width - x0), h = Math.min(Math.round(r * 2.8), canvas.height - y0);
    if (w < 1 || h < 1) return null;
    var d = ctx.getImageData(x0, y0, w, h).data, soma = [0, 0, 0], n = 0;
    for (var i = 0; i < d.length; i += 16) {
      var R = d[i], G = d[i + 1], B = d[i + 2], max = Math.max(R, G, B), min = Math.min(R, G, B);
      if (max < 35 || min > 225) continue; // ignora bordas pretas e reflexo
      var peso = 1 + (max - min) / 40; // valoriza pixels com cor
      soma[0] += R * peso; soma[1] += G * peso; soma[2] += B * peso; n += peso;
    }
    if (!n) return null;
    return soma.map(function (s) { return Math.round(s / n); });
  }
  function sugestoes(rgb) {
    if (!rgb) return [];
    var L = lab(rgb);
    var vistos = {};
    return C.map(function (c) { var o = lab(hexRgb(c.cor)); var dd = Math.hypot(L[0] - o[0], L[1] - o[1], L[2] - o[2]); return { c: c, d: dd + (c.tipo === 'maior' ? 0 : 6) }; })
      .sort(function (a, b) { return a.d - b.d; })
      .filter(function (s) { var k = s.c.tipo === 'maior' ? s.c.id : s.c.naipe; if (vistos[k] && s.c.tipo !== 'maior') return false; vistos[k] = 1; return true; })
      .slice(0, 6).map(function (s) { return s.c; });
  }

  /* ---------- foto ---------- */
  var canvas = document.createElement('canvas'), dadosFoto = null, deteccao = null, reordenando = null;
  var R = window.Reconhece;
  function avisa(t) { $('#dica-foto').textContent = t; }
  function carregaFoto(arquivo) {
    var leitor = new FileReader();
    leitor.onload = function () {
      var img = new Image();
      img.onload = function () {
        var max = 1600, esc_ = Math.min(1, max / Math.max(img.width, img.height));
        canvas.width = Math.round(img.width * esc_); canvas.height = Math.round(img.height * esc_);
        var g = canvas.getContext('2d', { willReadFrequently: true });
        g.drawImage(img, 0, 0, canvas.width, canvas.height);
        estado.img = canvas; estado.marcas = []; estado.cartas = []; dadosFoto = null; deteccao = null; reordenando = null;
        var area = $('#foto-area'); area.innerHTML = ''; area.appendChild(canvas); area.classList.add('tem-foto');
        $('#bt-ia').hidden = !iaLigada; $('#foto-acoes').hidden = false; atualizaMarcas();
        if (!R) { avisa('Cada toque na foto marca uma carta, na ordem da tiragem.'); return; }
        dadosFoto = g.getImageData(0, 0, canvas.width, canvas.height); mostraAprendidas();
        area.classList.add('lendo');
        avisa('Preparando as 78 cartas para comparar…');
        R.carregaReferencias(C.map(function (c) { return c.id; }), 'img/thoth/', function (f, t) { avisa('Preparando as cartas para comparar… ' + Math.round(100 * f / t) + '%'); })
          .then(function () {
            avisa('Procurando as cartas na foto…');
            return new Promise(function (ok) { setTimeout(ok, 30); });
          })
          .then(acharCartas)
          .catch(function () { avisa('O reconhecimento automático falhou. Cada toque na foto marca uma carta, na ordem da tiragem.'); })
          .then(function () { area.classList.remove('lendo'); });
      };
      img.src = leitor.result;
    };
    leitor.readAsDataURL(arquivo);
  }
  // acha e identifica todas as cartas da foto (fica tudo no aparelho)
  function acharCartas() {
    deteccao = R.detecta(dadosFoto);
    var achadas = deteccao.cartas.map(function (b) { return { b: b, r: R.identifica(dadosFoto, b, true) }; })
      .filter(function (x) { return x.r.length && x.r[0].dist <= R.NAO_CARTA; });
    // cartas encostadas ou sobrepostas formam blocos: procura dentro deles pelo desenho
    (deteccao.blocos || []).forEach(function (bl) {
      R.varreBloco(dadosFoto, bl, achadas.map(function (x) { return x.r.caixa; })).forEach(function (r) {
        var c = r.caixa; achadas.push({ b: { cx: c.cx, cy: c.cy, w: c.w, h: c.h, ang: c.ang }, r: r });
      });
    });
    var ordem = R.ordemDeLeitura(achadas.map(function (x) { x.b.r = x.r; return x.b; }));
    deteccao.validas = ordem;
    estado.marcas = ordem.map(function (b) { return marcaDe(b.r); });
    estado.cartas = ordem.map(function (b) { return POR_ID[b.r[0].id]; });
    atualizaMarcas();
    var n = ordem.length, duv = estado.marcas.filter(function (m) { return m.duvida; }).length, lim = posicoes().length;
    if (!n) { avisa('Nenhuma carta reconhecida. Cada toque na foto marca uma carta, na ordem da tiragem.'); return; }
    avisa('Achei ' + n + ' carta' + (n > 1 ? 's' : '') + (duv ? ' (' + duv + ' com dúvida, em amarelo)' : '') + '.' +
      (lim && n !== lim && estado.tiragem !== 'livre' ? ' Essa tiragem tem ' + lim + ' cartas.' : '') +
      ' O número de cada carta abre a lista para trocar.');
  }
  function marcaDe(r) {
    var cx = r.caixa;
    return { x: cx.cx / canvas.width, y: cx.cy / canvas.height, caixa: cx, sug: r.slice(0, 6).map(function (x) { return x.id; }), duvida: r[0].dist > 1.2 || r.confianca < .12 };
  }
  // carta tocada à mão: usa a caixa achada naquele ponto ou estima pelo tamanho das outras
  function marcaNoToque(p) {
    if (!R || !R.prontas() || !dadosFoto) return { x: p.x, y: p.y };
    var x = p.x * canvas.width, y = p.y * canvas.height;
    var dentro = deteccao && (deteccao.validas || []).filter(function (b) { return Math.hypot(b.cx - x, b.cy - y) < b.w * .5; })[0];
    var larguras = estado.marcas.filter(function (m) { return m && m.caixa; }).map(function (m) { return m.caixa.w; }).sort(function (a, b) { return a - b; });
    var w = larguras.length ? larguras[larguras.length >> 1] : larguraCarta();
    var r = dentro ? R.identifica(dadosFoto, dentro, true) : R.identificaNoToque(dadosFoto, x, y, larguras.length ? w : 0);
    var m = marcaDe(r); m.x = p.x; m.y = p.y;
    return { marca: m, carta: POR_ID[r[0].id] };
  }
  function posNoCanvas(ev) {
    var r = canvas.getBoundingClientRect();
    return { x: (ev.clientX - r.left) / r.width, y: (ev.clientY - r.top) / r.height };
  }
  function atualizaMarcas() {
    var area = $('#foto-area');
    Array.prototype.slice.call(area.querySelectorAll('.marcador')).forEach(function (m) { m.remove(); });
    estado.marcas.forEach(function (m, i) {
      if (!m) return;
      var b = document.createElement('button'); b.type = 'button';
      b.className = 'marcador' + (estado.cartas[i] ? '' : ' falta') + (m.duvida ? ' duvida' : '') + (reordenando && reordenando.indexOf(i) >= 0 ? ' feito' : '');
      b.style.left = (m.x * 100) + '%'; b.style.top = (m.y * 100) + '%';
      b.textContent = reordenando ? (reordenando.indexOf(i) >= 0 ? reordenando.indexOf(i) + 1 : '?') : i + 1;
      b.setAttribute('aria-label', 'Carta ' + (i + 1) + ': ' + (estado.cartas[i] ? estado.cartas[i].nome : 'não identificada') + (m.duvida ? ', com dúvida' : '') + '. Trocar a carta.');
      b.addEventListener('click', function (e) { e.stopPropagation(); if (reordenando) proximaDaOrdem(i); else abreEscolha(i); });
      area.appendChild(b);
    });
    desenhaEscolhidas();
  }
  // mudar a ordem: a pessoa toca nos números na ordem certa
  function comecaOrdem() {
    if (estado.marcas.filter(Boolean).length < 2) return;
    reordenando = []; $('#bt-ordem').textContent = 'Cancelar ordem';
    avisa('Nova ordem: cada toque numera a próxima carta, 1, 2, 3…'); atualizaMarcas();
  }
  function proximaDaOrdem(i) {
    if (reordenando.indexOf(i) < 0) reordenando.push(i);
    var total = estado.marcas.filter(Boolean).length;
    if (reordenando.length >= total) {
      var m = reordenando.map(function (k) { return estado.marcas[k]; }), c = reordenando.map(function (k) { return estado.cartas[k]; });
      estado.marcas = m; estado.cartas = c; reordenando = null; $('#bt-ordem').textContent = 'Mudar a ordem';
      avisa('Ordem trocada.');
    }
    atualizaMarcas();
  }
  function mostraAprendidas() {
    var el = $('#aprendidas'); if (!el || !R) return;
    var n = R.aprendidas();
    if (!n && !estado.img) { el.innerHTML = ''; return; }
    el.innerHTML = n ? 'O Oráculo já aprendeu ' + n + ' carta' + (n > 1 ? 's' : '') + ' do seu baralho (só neste aparelho). <button type="button" class="link-botao" id="bt-esquece">Esquecer</button>'
      : 'Dica: quando você confirma ou corrige uma carta, o Oráculo aprende o seu baralho e reconhece melhor da próxima vez (fica só neste aparelho).';
    var b = $('#bt-esquece'); if (b) b.addEventListener('click', function () { R.esquece(); mostraAprendidas(); });
  }
  function removeMarca(i) {
    estado.marcas.splice(i, 1); estado.cartas.splice(i, 1); atualizaMarcas();
  }

  /* ---------- janela de escolha ---------- */
  var alvo = 0;
  function abreEscolha(i) {
    alvo = i;
    var dlg = $('#escolha'); var m = estado.marcas[i];
    var sug = m && m.sug ? m.sug.map(function (id) { return POR_ID[id]; }).filter(Boolean)
      : (m && estado.img ? sugestoes(corDaRegiao(estado.img, m.x * estado.img.width, m.y * estado.img.height)) : []);
    sugVisuais = !!(m && m.sug);
    $('#escolha-titulo').textContent = 'Qual é a carta ' + (i + 1) + '?' + (posicoes()[i] ? ' (' + posicoes()[i] + ')' : '');
    $('#escolha-busca').value = '';
    $('#escolha-remove').hidden = !m;
    preencheLista(sug);
    if (dlg.showModal) dlg.showModal(); else dlg.setAttribute('open', '');
    setTimeout(function () { $('#escolha-busca').focus(); }, 50);
  }
  function semAcento(s) { return s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase(); }
  function preencheLista(sug) {
    var q = semAcento($('#escolha-busca').value.trim());
    var lista = $('#escolha-lista'); lista.innerHTML = '';
    var mostrar = q ? C.filter(function (c) { return semAcento([c.nome, c.en, c.titulo, c.tituloEn, c.romano].join(' ')).indexOf(q) >= 0; }) : C;
    var sugIds = {};
    if (!q && sug && sug.length) {
      var h = document.createElement('p'); h.className = 'nota-pe'; h.style.gridColumn = '1/-1';
      h.textContent = sugVisuais ? 'As mais parecidas com a carta da foto:' : 'Palpites pela cor da foto (confira!):';
      lista.appendChild(h);
      sug.forEach(function (c) { sugIds[c.id] = 1; lista.appendChild(botaoCarta(c, true, sugVisuais)); });
      var h2 = document.createElement('p'); h2.className = 'nota-pe'; h2.style.gridColumn = '1/-1'; h2.textContent = 'Todas as 78 cartas:'; lista.appendChild(h2);
    }
    mostrar.forEach(function (c) { lista.appendChild(botaoCarta(c, false)); });
  }
  var sugVisuais = false;
  function botaoCarta(c, sug, comFoto) {
    var b = document.createElement('button'); b.type = 'button'; if (sug) b.className = 'sugestao' + (comFoto ? ' com-foto' : '');
    b.innerHTML = (comFoto ? '<img src="img/thoth/' + c.id + '.jpg" alt="" loading="lazy">' : '') +
      '<span><i class="amostra" style="background:' + c.cor + '"></i>' + esc(c.nome) + '</span><small>' + esc(c.titulo || '') + ' · ' + esc(c.en) + '</small>';
    b.addEventListener('click', function () { escolhe(c); });
    return b;
  }
  function escolhe(c) {
    estado.cartas[alvo] = c;
    if (estado.marcas[alvo]) {
      estado.marcas[alvo].duvida = false;
      // a carta confirmada vira referência do baralho desta pessoa (fica só neste aparelho)
      if (R && dadosFoto && estado.marcas[alvo].caixa) { R.aprende(dadosFoto, estado.marcas[alvo].caixa, c.id); mostraAprendidas(); }
    }
    var dlg = $('#escolha'); if (dlg.close) dlg.close(); else dlg.removeAttribute('open');
    if (!estado.marcas[alvo]) estado.marcas[alvo] = null;
    atualizaMarcas();
    var prox = estado.cartas.findIndex(function (x, k) { return estado.marcas[k] && (!x || estado.marcas[k].duvida); });
    if (prox >= 0) setTimeout(function () { abreEscolha(prox); }, 250);
  }

  /* ---------- sorteio e escolha manual ---------- */
  function embaralha() {
    var n = posicoes().length || 3, pool = C.slice();
    for (var i = pool.length - 1; i > 0; i--) { var j = (crypto.getRandomValues(new Uint32Array(1))[0]) % (i + 1); var t = pool[i]; pool[i] = pool[j]; pool[j] = t; }
    estado.cartas = pool.slice(0, n); estado.marcas = estado.cartas.map(function () { return null; });
    desenhaEscolhidas(); le();
  }
  // tiragem digital: 6,66 s para mentalizar a pergunta; o resultado abre na mesma tela cheia
  var DURACAO = 6660;
  var ritual = { timers: [], aberto: false, fase: '' };
  function paraTimers() { ritual.timers.forEach(clearTimeout); ritual.timers = []; }
  function fechaRitual() {
    paraTimers(); ritual.aberto = false; ritual.fase = '';
    var dlg = $('#ritual'); if (dlg.open && dlg.close) dlg.close(); else dlg.removeAttribute('open');
    dlg.classList.remove('rodando');
    document.documentElement.classList.remove('ritual-aberto');
    var bt = $('#bt-sorteia'); if (bt) bt.focus();
  }
  function comecaEmbaralhar() {
    var dlg = $('#ritual'), frase = $('#ritual-frase');
    paraTimers(); ritual.fase = 'embaralha';
    var perg = $('#pergunta').value.trim();
    $('#ritual-pergunta').textContent = perg ? '“' + perg + '”' : '';
    frase.textContent = 'Mentalize a sua pergunta'; frase.classList.remove('some');
    $('#ritual-embaralha').hidden = false; $('#ritual-resultado').hidden = true;
    dlg.classList.remove('rodando'); dlg.scrollTop = 0;
    requestAnimationFrame(function () { requestAnimationFrame(function () { dlg.classList.add('rodando'); }); });
    var troca = function (t) { frase.classList.add('some'); ritual.timers.push(setTimeout(function () { frase.textContent = t; frase.classList.remove('some'); }, 350)); };
    ritual.timers.push(setTimeout(function () { troca('Respire fundo…'); }, 3000));
    ritual.timers.push(setTimeout(function () { troca('Pronto. As cartas vão virar.'); }, 5700));
    ritual.timers.push(setTimeout(mostraResultado, DURACAO));
    setTimeout(function () { $('#ritual-pula').focus(); }, 50);
  }
  function abreRitual() {
    var dlg = $('#ritual'); if (!dlg) { embaralha(); return; }
    ritual.aberto = true;
    document.documentElement.classList.add('ritual-aberto');
    if (dlg.showModal) { if (!dlg.open) dlg.showModal(); } else dlg.setAttribute('open', '');
    comecaEmbaralhar();
  }
  // sorteia e mostra as cartas virando dentro da tela cheia (não mexe na leitura da página)
  function mostraResultado() {
    if (!ritual.aberto || ritual.fase === 'resultado') return;
    paraTimers(); ritual.fase = 'resultado';
    var dlg = $('#ritual'); dlg.classList.remove('rodando');
    var n = posicoes().length || 3, pool = C.slice();
    for (var i = pool.length - 1; i > 0; i--) { var j = (crypto.getRandomValues(new Uint32Array(1))[0]) % (i + 1); var t = pool[i]; pool[i] = pool[j]; pool[j] = t; }
    estado.cartas = pool.slice(0, n); estado.marcas = estado.cartas.map(function () { return null; });
    desenhaEscolhidas();
    var cartas = estado.cartas, pos = posicoes(), dig = dignidades(cartas), emFila = estado.tiragem !== 'cinco';
    var perg = $('#pergunta').value.trim();
    $('#ritual-pergunta-res').textContent = perg ? '“' + perg + '”' : '';
    var fila = $('#ritual-cartas'); fila.innerHTML = '';
    var det = $('#ritual-detalhe'); det.hidden = true; det.innerHTML = '';
    cartas.forEach(function (c, i) {
      var b = document.createElement('button'); b.type = 'button'; b.className = 'ritual-carta';
      b.setAttribute('aria-expanded', 'false'); b.setAttribute('aria-controls', 'ritual-detalhe');
      b.innerHTML = '<span class="carta vira" style="--i:' + i + '">' + figuraCarta(c, i) + '</span>' +
        '<span class="rc-pos">' + (i + 1) + ' · ' + esc(pos[i] || 'Carta ' + (i + 1)) + '</span>' +
        '<span class="rc-nome">' + esc(c.nome) + '</span>' +
        '<span class="dig ' + dig[i].tipo + '">' + ETIQUETA[dig[i].tipo] + '</span>' +
        '<span class="rc-dica">Ver o significado</span>';
      b.addEventListener('click', function () { abreDetalhe(i, cartas, dig, pos, emFila, b); });
      fila.appendChild(b);
    });
    $('#ritual-leitura').innerHTML = suaLeitura(cartas, dig);
    $('#ritual-status').textContent = '';
    $('#ritual-embaralha').hidden = true; $('#ritual-resultado').hidden = false;
    dlg.scrollTop = 0;
    var primeiro = fila.querySelector('button'); if (primeiro) primeiro.focus({ preventScroll: true });
  }
  function abreDetalhe(i, cartas, dig, pos, emFila, bt) {
    var det = $('#ritual-detalhe'), aberto = bt.getAttribute('aria-expanded') === 'true';
    Array.prototype.slice.call(document.querySelectorAll('#ritual-cartas button')).forEach(function (x) { x.setAttribute('aria-expanded', 'false'); });
    if (aberto) { det.hidden = true; det.innerHTML = ''; return; }
    bt.setAttribute('aria-expanded', 'true');
    det.innerHTML = '<article class="leitura-carta">' + significado(cartas[i], i, cartas, dig[i], pos, emFila) +
      '<div class="linha-botoes"><button class="botao peq" type="button" id="ritual-detalhe-fecha">Fechar este significado</button></div></article>';
    det.hidden = false;
    $('#ritual-detalhe-fecha').addEventListener('click', function () { det.hidden = true; det.innerHTML = ''; bt.setAttribute('aria-expanded', 'false'); bt.focus(); });
    det.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'nearest' });
  }
  function posicoes() { return TIRAGENS[estado.tiragem].pos; }
  function desenhaEscolhidas() {
    var alvoEl = $('#escolhidas'); alvoEl.innerHTML = '';
    var n = Math.max(estado.cartas.length, estado.marcas.length, estado.img ? 0 : posicoes().length);
    for (var i = 0; i < n; i++) {
      var c = estado.cartas[i], d = document.createElement('button'); d.type = 'button'; d.className = 'pilula';
      d.textContent = (i + 1) + '. ' + (c ? c.nome : 'escolher…');
      (function (k) { d.addEventListener('click', function () { abreEscolha(k); }); })(i);
      alvoEl.appendChild(d);
    }
    $('#bt-ler').disabled = !estado.cartas.filter(Boolean).length;
  }

  /* ---------- dignidades elementais (Livro T / Book of Thoth) ---------- */
  function relacao(a, b) {
    if (!a || !b) return 0;
    if (a === b) return 2;
    if (OPOSTO[a] === b) return -2;
    return 1;
  }
  function dignidades(cartas) {
    return cartas.map(function (c, i) {
      var viz = [cartas[i - 1], cartas[i + 1]].filter(Boolean);
      var s = viz.reduce(function (t, v) { return t + relacao(c.elemento, v.elemento); }, 0);
      var tipo = !c.elemento ? 'neutra' : (s >= 2 || (viz.length === 1 && s >= 1) ? 'forte' : (s <= -2 || (viz.length === 1 && s < 0) ? 'fraca' : 'neutra'));
      var sinal = tipo === 'forte' ? 1 : -1;
      var por = viz.filter(function (v) { var r = relacao(c.elemento, v.elemento); return r && (r > 0) === (sinal > 0); })
        .map(function (v) { return v.nome + ' (' + v.elemento + ')'; }).join(' e ');
      return { tipo: tipo, s: s, por: por };
    });
  }
  // o que a carta diz e quanto ela pesa, em palavras do dia a dia (mesma regra de relacao())
  var TEMA = { Fogo: 'vontade, ação e energia', 'Água': 'emoção, relações e intuição', Ar: 'ideias, conversas e decisões', Terra: 'corpo, dinheiro e coisas práticas' };
  var ETIQUETA = { forte: '↑ Forte', fraca: '↓ Fraca', neutra: '= Normal' };
  function minuscula(t) { return t.charAt(0).toLowerCase() + t.slice(1); }
  function maiuscula(t) { return t.charAt(0).toUpperCase() + t.slice(1); }
  // "Por que está forte/fraca?": uma linha por carta ao lado
  function porQue(c, i, cartas, d, emFila) {
    var linhas = [], ant = cartas[i - 1], prox = cartas[i + 1];
    var nomeForca = d.tipo === 'forte' ? 'forte' : d.tipo === 'fraca' ? 'fraca' : 'normal';
    if (!c.elemento) {
      linhas.push('Esta carta é de planeta (' + esc(c.atribuicao || 'sem elemento') + '), não de elemento. Por isso as cartas ao lado não mudam a força dela.');
    } else if (!ant && !prox) {
      linhas.push('Só tem uma carta na mesa, então nada muda a força dela.');
    } else {
      linhas.push('Esta carta é do elemento ' + esc(c.elemento) + ' (' + TEMA[c.elemento] + ').');
      var sobe = 0, desce = 0;
      [[ant, emFila ? 'da esquerda' : 'de antes'], [prox, emFila ? 'da direita' : 'de depois']].forEach(function (l) {
        var v = l[0]; if (!v) return;
        var quem = 'A carta ' + l[1] + ' (' + esc(v.nome) + ')';
        if (!v.elemento) { linhas.push(quem + ' é de planeta, então não muda nada.'); return; }
        var r = relacao(c.elemento, v.elemento);
        if (r === 2) { sobe++; linhas.push(quem + ' também é de ' + esc(v.elemento) + ', então dá muita força.'); }
        else if (r === 1) { sobe++; linhas.push(quem + ' é de ' + esc(v.elemento) + ', que combina com ' + esc(c.elemento) + ', então dá um pouco de força.'); }
        else { desce++; linhas.push(quem + ' é de ' + esc(v.elemento) + ', o oposto de ' + esc(c.elemento) + ', então tira força.'); }
      });
      if (d.tipo === 'neutra') {
        linhas.push(sobe && desce ? 'Uma dá força e a outra tira: uma coisa cancela a outra, e a carta fica no normal.'
          : sobe ? 'É pouca força e vem de um lado só, então não chega a mudar a carta.'
          : 'Por isso a força desta carta não muda.');
      }
    }
    return '<details class="porque"><summary>Por que está ' + nomeForca + '?</summary><ul>' +
      linhas.map(function (t) { return '<li>' + t + '</li>'; }).join('') + '</ul></details>';
  }
  function ladoDificil(c) {
    var t = c.dificil.replace(/^Mal aspectad[oa]s?,\s*/, '');
    return t.charAt(0).toUpperCase() + t.slice(1);
  }
  /* ---------- tradução simples de cada carta: tom, frase curta e conselho ----------
     Tirado dos títulos do Book of Thoth e dos textos de thoth-cartas.js; só linguagem do dia a dia.
     tom: b = bom, d = difícil, n = neutro. A frase não começa com "o/a" para caber em "Você vem de…". */
  var SIMPLES = {
    M00: ['b', 'um começo novo e um convite para arriscar', 'Confie e dê o primeiro passo, mesmo sem ter tudo planejado.'],
    M01: ['b', 'talento, iniciativa e boas ideias em ação', 'Use o que você sabe e fale com clareza; fuja de atalhos espertos.'],
    M02: ['n', 'paciência e escuta da intuição', 'Espere um pouco e ouça a sua intuição antes de agir.'],
    M03: ['b', 'afeto, conforto e crescimento natural', 'Cuide do que está crescendo e aproveite com carinho.'],
    M04: ['b', 'liderança, firmeza e organização', 'Tome as rédeas e organize o caminho, sem ser duro demais.'],
    M05: ['b', 'aprendizado e conselho de quem sabe mais', 'Peça orientação a alguém experiente e siga com constância.'],
    M06: ['n', 'um encontro ou uma escolha importante', 'Pense bem antes de escolher, e escolha por inteiro.'],
    M07: ['b', 'um avanço firme rumo ao seu objetivo', 'Siga em frente sem se desviar do seu objetivo.'],
    M08: ['n', 'uma decisão justa e um acerto de contas', 'Seja honesto e corrija o que está desequilibrado.'],
    M09: ['n', 'um tempo de recolhimento e reflexão', 'Tire um tempo sozinho para pensar antes do próximo passo.'],
    M10: ['b', 'uma virada da sorte, quase sempre para melhor', 'Aproveite o movimento e não resista à mudança.'],
    M11: ['b', 'vigor, paixão e coragem', 'Use sua energia com coragem, sem reprimir e sem perder o controle.'],
    M12: ['d', 'uma pausa forçada ou um sacrifício', 'Aceite a pausa e tente ver a situação por outro ângulo.'],
    M13: ['d', 'um fim de fase e uma mudança profunda', 'Deixe ir o que já acabou para abrir espaço ao novo.'],
    M14: ['b', 'equilíbrio e uma boa mistura de forças', 'Combine as partes com paciência; o meio-termo funciona.'],
    M15: ['n', 'um desejo forte e muita persistência', 'Vá atrás do que quer, mas não vire escravo do desejo.'],
    M16: ['d', 'uma crise ou mudança brusca que pode libertar', 'Deixe cair o que não se sustenta e reconstrua em base nova.'],
    M17: ['b', 'esperança, inspiração e confiança no caminho', 'Confie no seu caminho e mantenha a esperança.'],
    M18: ['d', 'uma fase confusa, com medos e ilusões', 'Não decida no escuro: espere a situação clarear.'],
    M19: ['b', 'alegria, clareza e vitória', 'Mostre-se como você é e aproveite o bom momento.'],
    M20: ['b', 'um recomeço e uma decisão definitiva', 'Tome a decisão e não olhe para trás.'],
    M21: ['b', 'uma conclusão de ciclo e a sensação de estar inteiro', 'Termine o que começou e celebre o que conquistou.'],
    P01: ['b', 'um impulso novo e coragem para começar', 'Comece agora, enquanto a vontade está acesa.'],
    P02: ['b', 'energia no auge, pronta para conquistar', 'Tome a iniciativa, mas sem pressa e sem agressividade.'],
    P03: ['b', 'um plano que começa a dar fruto', 'Siga o plano com confiança e honestidade.'],
    P04: ['b', 'uma etapa concluída e um momento de equilíbrio', 'Comemore o que terminou e mantenha a ordem.'],
    P05: ['d', 'atrito e disputa', 'Escolha bem suas brigas: lute só pelo que vale a pena.'],
    P06: ['b', 'uma vitória que ainda precisa ser cuidada', 'Cuide do que você já conquistou.'],
    P07: ['n', 'uma luta corajosa contra a desvantagem', 'Tenha coragem e defenda sua posição, mesmo sozinho.'],
    P08: ['b', 'notícias e decisões que chegam depressa', 'Aja rápido e responda logo às novidades.'],
    P09: ['b', 'resistência e força que se renova', 'Mantenha a defesa firme, mas continue flexível.'],
    P10: ['d', 'peso demais e força sem direção', 'Largue o que não é seu e alivie a carga.'],
    C01: ['b', 'um sentimento novo nascendo', 'Abra o coração para o que está chegando.'],
    C02: ['b', 'afeto, união e reconciliação', 'Aproxime-se de quem importa e busque o acordo.'],
    C03: ['b', 'fartura e motivo para celebrar', 'Celebre e divida, mas sem exagerar.'],
    C04: ['n', 'um conforto que começa a virar acomodação', 'Aproveite o conforto, mas não se acomode.'],
    C05: ['d', 'uma decepção e uma expectativa frustrada', 'Aceite a perda e solte o apego.'],
    C06: ['b', 'bem-estar e um desejo realizado', 'Aproveite o que está bom e cuide da sua saúde.'],
    C07: ['d', 'ilusão e excesso emocional', 'Acorde para a realidade e corte o excesso.'],
    C08: ['d', 'cansaço e emoções paradas', 'Deixe para trás o que secou e siga adiante.'],
    C09: ['b', 'felicidade e um desejo atendido', 'Aproveite a alegria e agradeça.'],
    C10: ['b', 'uma realização completa no amor, que já pede renovação', 'Aproveite a conquista e prepare a renovação.'],
    E01: ['b', 'uma ideia clara e uma verdade dita sem rodeio', 'Diga a verdade e decida com clareza.'],
    E02: ['b', 'uma trégua e calma depois do conflito', 'Aproveite a calma para pensar, mas não adie demais a decisão.'],
    E03: ['d', 'tristeza e uma verdade dura', 'Permita-se sentir a dor; ela vai passar.'],
    E04: ['n', 'uma pausa para descansar e pensar', 'Descanse e repense antes de voltar à luta.'],
    E05: ['d', 'uma perda e uma sensação de derrota', 'Não ceda por medo: defenda o que é seu.'],
    E06: ['b', 'pensamento claro e boas soluções', 'Analise com calma; a solução vem do raciocínio.'],
    E07: ['d', 'um esforço que não leva a nada', 'Não gaste energia com planos frágeis; cuidado com ilusões.'],
    E08: ['d', 'distrações e obstáculos inesperados', 'Foque numa coisa só e persista.'],
    E09: ['d', 'angústia e pensamentos que machucam', 'Pare de se cobrar tanto e acalme a mente.'],
    E10: ['d', 'um plano que termina de repente', 'Aceite o fim e use o espaço para recomeçar.'],
    D01: ['b', 'uma oportunidade concreta e uma base firme', 'Plante agora: a oportunidade é real.'],
    D02: ['n', 'mudança e necessidade de se adaptar', 'Seja flexível e equilibre as duas coisas.'],
    D03: ['b', 'trabalho em equipe e uma obra em construção', 'Trabalhe com constância e conte com os outros.'],
    D04: ['b', 'estabilidade e posses garantidas', 'Proteja o que tem, sem ficar rígido.'],
    D05: ['d', 'aperto e preocupação com dinheiro ou saúde', 'Resolva o aperto com calma, um passo de cada vez.'],
    D06: ['b', 'sucesso material e generosidade', 'Aproveite o sucesso e seja generoso.'],
    D07: ['d', 'um tempo de desânimo e trabalho que não rende', 'Tenha paciência e mude de estratégia.'],
    D08: ['b', 'cuidado e cultivo paciente', 'Vá com calma e cuide dos pequenos detalhes.'],
    D09: ['b', 'ganho, sorte e conforto', 'Aproveite a boa fase e guarde uma parte.'],
    D10: ['b', 'fartura completa', 'Faça a riqueza circular para não parar.'],
    PCK: ['n', 'uma ação rápida e cheia de impulso', 'Aja com energia, mas olhe antes de pular.'],
    PCQ: ['n', 'uma força calma que acolhe e transforma', 'Use sua força com calma e confiança.'],
    PCP: ['n', 'uma ideia levada adiante com entusiasmo', 'Leve a ideia adiante com entusiasmo.'],
    PCS: ['n', 'um desejo tomando forma concreta', 'Dê forma prática ao que você quer.'],
    CCK: ['n', 'um impulso do coração que mexe com tudo', 'Siga o coração, mas com os pés no chão.'],
    CCQ: ['n', 'acolhimento, sensibilidade e intuição', 'Acolha o que sente e confie na intuição.'],
    CCP: ['n', 'um jeito inteligente de lidar com o que sente', 'Pense sobre o que sente antes de agir.'],
    CCS: ['n', 'um sentimento que ganha forma', 'Mostre seu carinho com gestos concretos.'],
    ECK: ['n', 'uma decisão rápida e cortante', 'Decida rápido, mas sem ferir à toa.'],
    ECQ: ['n', 'um olhar atento que enxerga claro', 'Observe com calma e fale com clareza.'],
    ECP: ['n', 'ideias em movimento e muita conversa', 'Organize as ideias antes de sair falando.'],
    ECS: ['n', 'uma ideia posta em prática', 'Ponha a ideia em prática, um passo por vez.'],
    DCK: ['n', 'um trabalho prático que começa com força', 'Comece o trabalho prático sem demora.'],
    DCQ: ['n', 'cuidado com o corpo, a casa e o dinheiro', 'Cuide do corpo, da casa e das contas com paciência.'],
    DCP: ['n', 'um trabalho constante e com método', 'Seja constante e trabalhe com método.'],
    DCS: ['n', 'um começo concreto, como uma semente', 'Cuide do que está começando a crescer.']
  };
  function simples(c) {
    var s = SIMPLES[c.id];
    return s ? { tom: s[0], frase: s[1], conselho: s[2] } : { tom: 'n', frase: minuscula(c.titulo || c.nome), conselho: '' };
  }
  // a força dita conforme o tom da carta (forte numa carta difícil não é "bom")
  var FORCA_FRASE = {
    forte: { b: 'e isso está a seu favor', d: 'e isso ainda pesa bastante', n: 'e isso pesa bastante agora' },
    fraca: { b: 'mas ainda está sem força e precisa de esforço seu', d: 'mas isso já está perdendo força', n: 'mas isso aparece sem muita força agora' }
  };
  function consequencia(c, tipo) {
    if (tipo === 'neutra') return 'Leia pelo sentido de sempre.';
    var t = FORCA_FRASE[tipo][simples(c).tom].replace(/^(e|mas) isso /, '').replace(/^mas /, '');
    return maiuscula(t) + '.';
  }
  // como cada posição começa a frase
  var POS_FRASE = {
    'O que a carta tem a dizer': 'a carta fala de %',
    'O que vem de antes': 'você vem de %', 'O centro da questão': 'agora o centro: %', 'Para onde vai': 'o que vem por aí: %',
    'O que eu quero': 'o que você quer: %', 'O que me impede': 'o que atrapalha: %', 'O que me ajuda': 'o que ajuda: %',
    'A situação': 'hoje a situação: %', 'O que desafia': 'o desafio: %', 'A raiz': 'a raiz disso: %',
    'O passado próximo': 'você acabou de passar por %', 'O resultado provável': 'o resultado provável: %'
  };
  // a resposta em uma frase, como uma história
  var HISTORIA = {
    um: 'A resposta fala de {1}.',
    tres: 'Você sai de {1}, chega a {2}, e pela frente há {3}.',
    vontade: 'Você quer {1}; no caminho há {2}, e a ajuda vem de {3}.',
    cinco: 'Hoje a situação traz {1}, e o desafio envolve {2}. Na raiz há {3}; você acabou de passar por {4}, e o resultado provável traz {5}.'
  };
  // "Sua leitura": resposta, clima, uma frase por posição e um conselho
  function suaLeitura(cartas, dig) {
    var pos = posicoes(), total = cartas.length, S = cartas.map(simples);
    var completa = pos.length === total && HISTORIA[estado.tiragem];
    var resposta;
    if (completa) resposta = HISTORIA[estado.tiragem].replace(/\{(\d)\}/g, function (m, k) { return S[k - 1].frase; });
    else if (total === 1) resposta = 'A resposta fala de ' + S[0].frase + '.';
    else resposta = 'A tiragem fala de ' + S.slice(0, -1).map(function (s) { return s.frase; }).join(', depois ') + ' e, por fim, ' + S[total - 1].frase + '.';
    // clima: tom de cada carta, pesado pela força
    var PESO = { forte: 1.5, neutra: 1, fraca: .5 }, VAL = { b: 1, d: -1, n: 0 }, soma = 0, pesos = 0;
    S.forEach(function (s, i) { soma += VAL[s.tom] * PESO[dig[i].tipo]; pesos += PESO[dig[i].tipo]; });
    var media = soma / pesos;
    var clima = media > .25 ? ['bom', '▲', 'Favorável'] : media < -.25 ? ['dificil', '▼', 'Desafiador'] : ['misto', '◆', 'Misto'];
    var linhas = cartas.map(function (c, i) {
      var modelo = POS_FRASE[pos[i]] || (total === 1 ? 'a carta fala de %' : 'carta ' + (i + 1) + ': %');
      var t = maiuscula(modelo.replace('%', S[i].frase));
      if (dig[i].tipo !== 'neutra') t += ', ' + FORCA_FRASE[dig[i].tipo][S[i].tom];
      return '<li><span class="sl-nome">' + (i + 1) + '. ' + esc(c.nome) + '</span>' + esc(t) + '.</li>';
    });
    // conselho: da carta do resultado (a última) ou, na tiragem livre, da mais forte
    var k = total - 1;
    if (!completa && total > 1) { var f = dig.map(function (d) { return d.tipo; }).indexOf('forte'); if (f >= 0) k = f; }
    var conselho = S[k].conselho;
    estado.resumo = resposta;
    return '<div class="sl-topo"><h2>Sua leitura</h2><span class="clima clima-' + clima[0] + '"><span aria-hidden="true">' + clima[1] + '</span> Clima: ' + clima[2] + '</span></div>' +
      '<p class="sl-resposta">' + esc(resposta) + '</p>' +
      '<ul class="sl-cartas">' + linhas.join('') + '</ul>' +
      (conselho ? '<p class="sl-conselho"><strong>Conselho:</strong> ' + esc(conselho) + '</p>' : '');
  }

  /* ---------- recorte da carta na foto da própria pessoa (fica no aparelho) ---------- */
  function larguraCarta() {
    var pts = estado.marcas.filter(Boolean), W = estado.img.width, H = estado.img.height, menor = Infinity;
    for (var a = 0; a < pts.length; a++) for (var b = a + 1; b < pts.length; b++) {
      var d = Math.hypot((pts[a].x - pts[b].x) * W, (pts[a].y - pts[b].y) * H); if (d < menor) menor = d;
    }
    var porDistancia = isFinite(menor) ? menor * .9 : Infinity;
    return Math.max(60, Math.min(porDistancia, W * .42, H * .62 / 1.5));
  }
  function recorte(i) {
    var m = estado.marcas[i]; if (!estado.img || !m) return null;
    if (m.caixa) { // recorte já endireitado, pela caixa que o reconhecimento achou
      var k = m.caixa, s = Math.min(1.5, 520 / k.h), cv = document.createElement('canvas');
      cv.width = Math.round(k.w * s); cv.height = Math.round(k.h * s);
      var gg = cv.getContext('2d');
      gg.translate(cv.width / 2, cv.height / 2); gg.scale(s, s); gg.rotate(-k.ang); gg.translate(-k.cx, -k.cy);
      gg.drawImage(estado.img, 0, 0);
      return cv.toDataURL('image/jpeg', .88);
    }
    var w = larguraCarta(), h = w * 1.55, cx = m.x * estado.img.width, cy = m.y * estado.img.height;
    var x0 = Math.max(0, cx - w / 2), y0 = Math.max(0, cy - h / 2);
    var ww = Math.min(w, estado.img.width - x0), hh = Math.min(h, estado.img.height - y0);
    var c = document.createElement('canvas'), esc_ = Math.min(1, 520 / hh);
    c.width = Math.round(ww * esc_); c.height = Math.round(hh * esc_);
    c.getContext('2d').drawImage(estado.img, x0, y0, ww, hh, 0, 0, c.width, c.height);
    return c.toDataURL('image/jpeg', .88);
  }
  // imagens licenciadas (opcional): se existir img/thoth/<id>.jpg, usa; senão, volta para o emblema próprio
  var LICENCIADAS = document.documentElement.getAttribute('data-thoth-licenciado') === 'sim';
  function figuraCarta(c, i) {
    var foto = estado.cartas[i] === c ? recorte(i) : null;
    if (!foto && LICENCIADAS) {
      return '<span class="carta-foto"><img src="img/thoth/' + c.id + '.jpg" alt="' + esc(c.nome) + '" onerror="this.parentNode.outerHTML=decodeURIComponent(this.dataset.alt)" data-alt="' + encodeURIComponent(emblema(c)) + '"></span>';
    }
    if (!foto) return emblema(c);
    return '<span class="carta-foto"><img src="' + foto + '" alt="' + esc(c.nome) + ' (recorte da sua foto)"><span class="carta-selo">' + emblema(c) + '</span></span>';
  }

  /* ---------- leitura ---------- */
  function le() {
    var cartas = estado.cartas.filter(Boolean); if (!cartas.length) return;
    var pos = posicoes(), dig = dignidades(cartas), emFila = estado.tiragem !== 'cinco';
    var out = $('#leitura'); out.hidden = false;
    var grade = $('#leitura-cartas'); grade.innerHTML = '';
    cartas.forEach(function (c, i) {
      var el = document.createElement('article'); el.className = 'leitura-carta';
      el.innerHTML = '<div class="carta vira" style="--i:' + i + '">' + figuraCarta(c, estado.cartas.indexOf(c)) + '</div>' +
        significado(c, i, cartas, dig[i], pos, emFila);
      grade.appendChild(el);
    });
    $('#sua-leitura').innerHTML = suaLeitura(cartas, dig);
    sintese(cartas, dig);
    out.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
  }
  // o significado de uma carta: posição, nome, força e texto (usado na página e na tiragem digital)
  function significado(c, i, cartas, d, pos, emFila) {
    return '<div class="posicao">' + (i + 1) + ' · ' + esc(pos[i] || 'Carta ' + (i + 1)) + '</div>' +
        '<div>' + (c.titulo && c.titulo !== c.atribuicao ? '<div class="sub">' + esc(c.titulo) + '</div>' : '') + '<h3>' + esc(c.nome) + '</h3></div>' +
        '<p class="forca-linha"><span class="dig ' + d.tipo + '">' + ETIQUETA[d.tipo] + '</span> ' + consequencia(c, d.tipo) + '</p>' +
        '<p>' + esc(c.leitura) + '</p>' +
        (d.tipo === 'fraca' && c.dificil ? '<p class="lado-dificil"><strong>Lado difícil:</strong> ' + esc(ladoDificil(c)) + '</p>' : '') +
        porQue(c, i, cartas, d, emFila) +
        (c.fundo ? '<details class="mais"><summary>Aprofundar (Book of Thoth' + (c.paginas ? ', ' + esc(c.paginas) : '') + ')</summary><p>' + esc(c.fundo) + '</p>' +
          (c.citacao ? '<p><em>“' + esc(c.citacao.texto_pt) + '”</em> — ' + esc(c.citacao.pagina) + '</p>' : '') + '</details>' : '');
  }
  function sintese(cartas, dig) {
    var cont = { Fogo: 0, 'Água': 0, Ar: 0, Terra: 0 }, maiores = 0, cortes = 0, nums = {};
    cartas.forEach(function (c) { if (c.elemento) cont[c.elemento]++; if (c.tipo === 'maior') maiores++; if (c.tipo === 'corte') cortes++; if (c.tipo === 'menor') nums[c.numero] = (nums[c.numero] || 0) + 1; });
    var total = cartas.length, frases = [];
    var dom = Object.keys(cont).sort(function (a, b) { return cont[b] - cont[a]; })[0];
    if (cont[dom] > total / 3) frases.push('O elemento que mais aparece é <strong>' + dom + '</strong>. Então o assunto gira em torno de ' + TEMA[dom] + '.');
    Object.keys(cont).forEach(function (e) { if (!cont[e] && total >= 3) frases.push('Não saiu nenhuma carta de <strong>' + e + '</strong>. Talvez seja isso que falta na situação: ' + TEMA[e] + '.'); });
    if (maiores / total > .5) frases.push('Mais da metade são <strong>arcanos maiores</strong> (as 22 cartas com número romano). Isso fala de forças grandes, além do seu controle no dia a dia: é hora de destino, não de detalhe.');
    else if (!maiores && total >= 3) frases.push('Não saiu nenhum arcano maior (as 22 cartas com número romano). O assunto está nas suas mãos, no dia a dia.');
    if (cortes >= 2) frases.push('Saíram várias <strong>cartas da corte</strong> (Cavaleiro, Rainha, Príncipe, Princesa). Há outras pessoas no assunto, ou partes diferentes de você puxando para lados diferentes.');
    Object.keys(nums).forEach(function (n) { if (nums[n] >= 2) frases.push('O número <strong>' + n + '</strong> aparece ' + nums[n] + ' vezes. O tema desse número (' + ({ 1: 'raiz, começo', 2: 'dualidade, escolha', 3: 'criação, crescimento', 4: 'estrutura, estabilidade', 5: 'crise, mudança', 6: 'harmonia, equilíbrio', 7: 'teste, ilusão', 8: 'movimento, ajuste', 9: 'auge, solidez', 10: 'fim de ciclo' })[n] + ') pesa mais na leitura.'); });
    var fracas = dig.filter(function (d) { return d.tipo === 'fraca'; }).length, fortes = dig.filter(function (d) { return d.tipo === 'forte'; }).length;
    if (fracas > fortes) frases.push('Há mais cartas <strong>enfraquecidas ↓</strong> do que reforçadas: os elementos estão brigando. Leia com atenção o lado difícil de cada uma.');
    if (fortes > fracas) frases.push('Há mais cartas <strong>reforçadas ↑</strong> do que enfraquecidas: os elementos se dão bem, e a leitura puxa para o lado bom.');
    if (!frases.length) frases.push('A tiragem está equilibrada. Leia cada carta pela posição e procure o que liga a primeira à última.');
    $('#sintese-texto').innerHTML = frases.map(function (f) { return '<p>' + f + '</p>'; }).join('');
    var max = Math.max.apply(null, Object.keys(cont).map(function (k) { return cont[k]; })) || 1;
    $('#sintese-barras').innerHTML = Object.keys(cont).map(function (k) { return '<div class="barra"><span>' + ELEM[k].sim + ' ' + k + '</span><i style="--c:' + ELEM[k].cor + '"></i><b>' + cont[k] + '</b></div>'; }).join('');
    requestAnimationFrame(function () { Array.prototype.slice.call(document.querySelectorAll('#sintese-barras .barra i')).forEach(function (el, i) { el.style.setProperty('--v', cont[Object.keys(cont)[i]] / max); }); });
  }

  /* ---------- diário (fica só no aparelho) ---------- */
  var CHAVE = 'thelema.diario.tiragens';
  function lerDiario() { try { return JSON.parse(localStorage.getItem(CHAVE) || '[]'); } catch (e) { return []; } }
  function gravaDiario(l) { try { localStorage.setItem(CHAVE, JSON.stringify(l.slice(0, 200))); return true; } catch (e) { return false; } }
  function miniatura() {
    if (!estado.img) return null;
    var m = document.createElement('canvas'), s = 160 / Math.max(estado.img.width, estado.img.height);
    m.width = Math.round(estado.img.width * s); m.height = Math.round(estado.img.height * s);
    m.getContext('2d').drawImage(estado.img, 0, 0, m.width, m.height);
    return m.toDataURL('image/jpeg', .7);
  }
  function salva() {
    var l = lerDiario();
    l.unshift({ quando: new Date().toISOString(), pergunta: $('#pergunta').value.trim(), tiragem: estado.tiragem, cartas: estado.cartas.filter(Boolean).map(function (c) { return c.id; }), nota: $('#nota').value.trim(), foto: ritual.aberto ? null : miniatura() });
    var ok = gravaDiario(l); mostraDiario();
    var msg = ok ? 'Salvo no diário deste aparelho.' : 'Não deu para salvar (o navegador bloqueou o armazenamento).';
    $('#status-salvo').textContent = msg;
    if (ritual.aberto && $('#ritual-status')) $('#ritual-status').textContent = msg;
  }
  function mostraDiario() {
    var l = lerDiario(), ul = $('#diario'); ul.innerHTML = '';
    if (!l.length) { ul.innerHTML = '<li><span class="sem-foto">∅</span><span>Nenhuma tiragem salva ainda.</span><span></span></li>'; return; }
    l.forEach(function (t, i) {
      var li = document.createElement('li');
      li.innerHTML = (t.foto ? '<img alt="" src="' + t.foto + '">' : '<span class="sem-foto">✦</span>') +
        '<span><strong>' + esc(t.cartas.map(function (id) { return POR_ID[id] ? POR_ID[id].nome : id; }).join(' · ')) + '</strong>' +
        '<small>' + new Date(t.quando).toLocaleString('pt-BR') + (t.pergunta ? ' — ' + esc(t.pergunta) : '') + '</small>' + (t.nota ? '<small>' + esc(t.nota) + '</small>' : '') + '</span>' +
        '<button class="botao peq" type="button">Abrir</button>';
      li.querySelector('button').addEventListener('click', function () {
        estado.tiragem = TIRAGENS[t.tiragem] ? t.tiragem : 'livre'; marcaTiragem();
        estado.cartas = t.cartas.map(function (id) { return POR_ID[id]; }).filter(Boolean); estado.marcas = estado.cartas.map(function () { return null; });
        $('#pergunta').value = t.pergunta || ''; $('#nota').value = t.nota || ''; desenhaEscolhidas(); le();
      });
      ul.appendChild(li);
    });
  }
  function exporta() {
    var blob = new Blob([JSON.stringify(lerDiario(), null, 2)], { type: 'application/json' });
    var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'diario-tiragens-thoth.json'; a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000);
  }

  /* ---------- imagem para compartilhar (1080×1350) ---------- */
  function imagemLeitura() {
    var cartas = estado.cartas.filter(Boolean); if (!cartas.length) return;
    var cv = document.createElement('canvas'); cv.width = 1080; cv.height = 1350; var g = cv.getContext('2d');
    g.fillStyle = '#050506'; g.fillRect(0, 0, 1080, 1350);
    var rad = g.createRadialGradient(540, 1350, 50, 540, 1350, 900); rad.addColorStop(0, 'rgba(217,179,108,.22)'); rad.addColorStop(1, 'rgba(217,179,108,0)'); g.fillStyle = rad; g.fillRect(0, 0, 1080, 1350);
    g.fillStyle = '#d9b36c'; g.font = '500 26px Inter, sans-serif'; g.textAlign = 'center';
    g.fillText('TIRAGEM DE THOTH · ' + new Date().toLocaleDateString('pt-BR'), 540, 110);
    var perg = $('#pergunta').value.trim();
    g.fillStyle = '#efe8da'; g.font = 'italic 600 54px Cormorant, Georgia, serif';
    quebra(g, perg ? '“' + perg + '”' : 'O que as cartas dizem', 540, 200, 900, 62);
    var n = cartas.length, w = Math.min(260, 900 / n - 20), h = w * 1.5, x0 = 540 - (n * (w + 20) - 20) / 2;
    var pend = cartas.map(function (c, i) {
      return new Promise(function (ok) {
        var img = new Image(); img.onload = function () { g.drawImage(img, x0 + i * (w + 20), 360, w, h); ok(); }; img.onerror = ok;
        img.src = recorte(estado.cartas.indexOf(c)) || 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(emblema(c).replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" '));
      });
    });
    Promise.all(pend).then(function () {
      g.textAlign = 'center';
      cartas.forEach(function (c, i) {
        g.fillStyle = '#f6e2ae'; g.font = '600 ' + (n > 3 ? 24 : 30) + 'px Cormorant, Georgia, serif';
        g.fillText(c.nome, x0 + i * (w + 20) + w / 2, 360 + h + 44);
      });
      g.fillStyle = '#c9c1b1'; g.font = '300 30px Inter, sans-serif';
      var tx = estado.resumo || ($('#sintese-texto').innerText.split('\n').filter(Boolean)[0] || '');
      quebra(g, tx, 540, 360 + h + 130, 920, 42);
      g.fillStyle = '#8f887b'; g.font = '500 22px Inter, sans-serif'; g.fillText('Faze o que tu queres há de ser o todo da Lei', 540, 1290);
      var a = document.createElement('a'); a.download = 'tiragem-thoth.png'; a.href = cv.toDataURL('image/png'); a.click();
    });
  }
  function quebra(g, t, x, y, larg, alt) {
    var pal = t.split(' '), linha = '', yy = y;
    pal.forEach(function (p) { var tst = linha ? linha + ' ' + p : p; if (g.measureText(tst).width > larg && linha) { g.fillText(linha, x, yy); linha = p; yy += alt; } else linha = tst; });
    if (linha) g.fillText(linha, x, yy);
  }

  /* ---------- reconhecimento com IA (opcional, servidor próprio) ---------- */
  var iaLigada = false;
  function testaIA() {
    if (!window.fetch || location.protocol === 'file:') return;
    fetch(API + '/saude', { cache: 'no-store' }).then(function (r) { return r.ok ? r.json() : null; }).then(function (j) { iaLigada = !!(j && j.ok); if (estado.img) $('#bt-ia').hidden = !iaLigada; }).catch(function () {});
  }
  function reconhece() {
    if (!estado.img) return;
    var bt = $('#bt-ia'), st = $('#dica-foto'); bt.disabled = true; st.textContent = 'Enviando a foto para reconhecer as cartas… (a foto não é guardada)';
    fetch(API + '/reconhecer', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ imagem: estado.img.toDataURL('image/jpeg', .85) }) })
      .then(function (r) { return r.json().then(function (j) { if (!r.ok) throw new Error(j.erro || 'falhou'); return j; }); })
      .then(function (j) {
        var achadas = (j.cartas || []).filter(function (c) { return POR_ID[c.id]; });
        if (!achadas.length) { st.textContent = 'O reconhecimento online não achou nenhuma carta. Marque à mão, tocando em cada uma.'; return; }
        achadas.sort(function (a, b) { return (a.y - b.y) * 2 + (a.x - b.x); });
        if (j.ordem === 'esquerda-direita') achadas.sort(function (a, b) { return a.x - b.x; });
        estado.marcas = achadas.map(function (c) { return { x: c.x, y: c.y }; });
        estado.cartas = achadas.map(function (c) { return POR_ID[c.id]; });
        st.textContent = 'Achei ' + achadas.length + ' carta(s). Confira os números na foto e toque para corrigir se precisar.';
        atualizaMarcas();
      })
      .catch(function (e) { st.textContent = 'Não deu para reconhecer agora (' + e.message + '). Marque à mão.'; })
      .then(function () { bt.disabled = false; });
  }

  /* ---------- ligações ---------- */
  function marcaTiragem() {
    Array.prototype.slice.call(document.querySelectorAll('#tiragens button')).forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.t === estado.tiragem)); });
    $('#posicoes').textContent = posicoes().length ? posicoes().map(function (p, i) { return (i + 1) + '. ' + p; }).join(' · ') : 'Quantas cartas quiser.';
    var bt = $('#bt-sorteia'), q = posicoes().length || 3; if (bt) bt.textContent = 'Tirar ' + q + (q === 1 ? ' carta' : ' cartas');
  }
  function inicia() {
    if (!C.length || !document.getElementById('tiragens')) return; // em outras páginas só expõe o emblema
    var tg = $('#tiragens');
    Object.keys(TIRAGENS).forEach(function (k) {
      var b = document.createElement('button'); b.type = 'button'; b.dataset.t = k; b.textContent = TIRAGENS[k].nome;
      b.addEventListener('click', function () { estado.tiragem = k; marcaTiragem(); if (!estado.img) { estado.cartas = []; estado.marcas = []; } desenhaEscolhidas(); });
      tg.appendChild(b);
    });
    marcaTiragem(); desenhaEscolhidas();
    $('#arquivo').addEventListener('change', function () { if (this.files[0]) carregaFoto(this.files[0]); });
    $('#foto-area').addEventListener('click', function (ev) {
      if (!estado.img || ev.target !== canvas || reordenando) return;
      if ($('#foto-area').classList.contains('lendo')) return;
      var p = posNoCanvas(ev), lim = posicoes().length;
      if (lim && estado.marcas.filter(Boolean).length >= lim && estado.tiragem !== 'livre') { avisa('Essa tiragem tem ' + lim + ' cartas. A tiragem “Livre” aceita quantas quiser.'); return; }
      var t = marcaNoToque(p);
      if (t.marca) {
        estado.marcas.push(t.marca); estado.cartas.push(t.carta); atualizaMarcas();
        if (t.marca.duvida) abreEscolha(estado.marcas.length - 1);
        else avisa('Carta ' + estado.marcas.length + ': ' + t.carta.nome + '.');
      } else { estado.marcas.push(p); atualizaMarcas(); abreEscolha(estado.marcas.length - 1); }
    });
    $('#bt-desfaz').addEventListener('click', function () { estado.marcas.pop(); estado.cartas.length = estado.marcas.length; atualizaMarcas(); });
    $('#bt-ordem').addEventListener('click', function () {
      if (reordenando) { reordenando = null; this.textContent = 'Mudar a ordem'; avisa('Ordem mantida.'); atualizaMarcas(); } else comecaOrdem();
    });
    $('#bt-limpa').addEventListener('click', function () { estado.marcas = []; estado.cartas = []; reordenando = null; atualizaMarcas(); avisa('Marcas apagadas.'); });
    $('#escolha-remove').addEventListener('click', function () { var d = $('#escolha'); if (d.close) d.close(); else d.removeAttribute('open'); removeMarca(alvo); });
    $('#bt-sorteia').addEventListener('click', abreRitual);
    if ($('#ritual')) {
      $('#ritual-pula').addEventListener('click', mostraResultado);
      $('#ritual-cancela').addEventListener('click', fechaRitual);
      $('#ritual-fecha').addEventListener('click', fechaRitual);
      $('#ritual-de-novo').addEventListener('click', comecaEmbaralhar);
      $('#ritual-salva').addEventListener('click', salva);
      $('#ritual-imagem').addEventListener('click', imagemLeitura);
      $('#ritual').addEventListener('cancel', function (e) { e.preventDefault(); fechaRitual(); });
    }
    $('#bt-ler').addEventListener('click', le);
    $('#bt-ia').addEventListener('click', reconhece);
    $('#escolha-busca').addEventListener('input', function () { preencheLista(null); });
    $('#escolha-fecha').addEventListener('click', function () { var d = $('#escolha'); if (d.close) d.close(); else d.removeAttribute('open'); });
    $('#bt-salva').addEventListener('click', salva);
    $('#bt-imagem').addEventListener('click', imagemLeitura);
    $('#bt-exporta').addEventListener('click', exporta);
    mostraDiario(); testaIA();
    if (R) { R.carregaReferencias(C.map(function (c) { return c.id; }), 'img/thoth/').then(mostraAprendidas); }
  }
  window.OraculoThoth = { emblema: emblema, dignidades: dignidades, sugestoes: sugestoes };
  if (document.readyState !== 'loading') inicia(); else document.addEventListener('DOMContentLoaded', inicia);
})();
