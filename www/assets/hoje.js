/* Painel "Hoje" da página inicial: hora planetária, Lua, Sol, próximo Resh e a carta do dia, ao vivo.
   Mesmos cálculos do dia mágico (assets/agora.js), com window.ThelemaCalc e window.THOTH. Cidade guardada em "thelema.lugar". */
(function () {
  'use strict';
  var EN = !/^pt/i.test(document.documentElement.lang);
  /* Nomes em inglês para as páginas em inglês (o português continua igual). ThothEN também é usado por inicio2.js. */
  var EN_PALAVRA = {
    'Fogo': 'Fire', 'Água': 'Water', 'Ar': 'Air', 'Terra': 'Earth', 'Espírito': 'Spirit',
    'Saturno': 'Saturn', 'Júpiter': 'Jupiter', 'Marte': 'Mars', 'Sol': 'Sun', 'Vênus': 'Venus', 'Mercúrio': 'Mercury', 'Lua': 'Moon',
    'Áries': 'Aries', 'Touro': 'Taurus', 'Gêmeos': 'Gemini', 'Câncer': 'Cancer', 'Leão': 'Leo', 'Virgem': 'Virgo', 'Libra': 'Libra',
    'Escorpião': 'Scorpio', 'Sagitário': 'Sagittarius', 'Capricórnio': 'Capricorn', 'Aquário': 'Aquarius', 'Peixes': 'Pisces',
    'em': 'in', 'de': 'of', 'e': 'and'
  };
  var EN_TITULO = {
    M00: 'The Spirit of Aethyr', M01: 'The Magus of Power', M02: 'The Priestess of the Silver Star', M03: 'The Daughter of the Mighty Ones',
    M04: 'Son of the Morning, Chief among the Mighty', M05: 'The Magus of the Eternal', M06: 'The Children of the Voice; the Oracle of the Mighty Gods',
    M07: 'The Child of the Powers of the Waters; the Lord of the Triumph of Light', M08: 'The Daughter of the Lords of Truth; the Ruler of the Balance',
    M09: 'The Prophet of the Eternal, the Magus of the Voice of Power', M10: 'The Lord of the Forces of Life', M11: 'The Daughter of the Flaming Sword',
    M12: 'The Spirit of the Mighty Waters', M13: 'The Child of the Great Transformers; the Lord of the Gate of Death',
    M14: 'The Daughter of the Reconcilers, the Bringer-forth of Life', M15: 'The Lord of the Gates of Matter; the Child of the Forces of Time',
    M16: 'The Lord of the Hosts of the Mighty', M17: 'The Daughter of the Firmament; the Dweller between the Waters',
    M18: 'The Ruler of Flux and Reflux; the Child of the Sons of the Mighty', M19: 'The Lord of the Fire of the World',
    M20: 'The Spirit of the Primal Fire', M21: 'The Great One of the Night of Time'
  };
  function enPalavras(s) {
    if (!s) return s;
    var r = /^raiz do elemento (.+)$/.exec(s);
    if (r) return 'Root of the Powers of ' + (EN_PALAVRA[r[1]] || r[1]);
    return s.replace(/[^\s()]+/g, function (w) { return EN_PALAVRA[w] || w; });
  }
  // traduz só se todas as palavras forem conhecidas (ex.: "Terra de Água"); senão deixa como está
  function soEN(s) {
    if (!s) return s;
    var ok = /^raiz do elemento /.test(s) || s.split(/[\s()]+/).every(function (w) { return !w || EN_PALAVRA[w]; });
    return ok ? enPalavras(s) : s;
  }
  window.ThothEN = {
    EN: EN,
    nome: function (c) { return EN ? (c.en || c.nome) : c.nome; },
    titulo: function (c) { return EN ? (c.titulo_en || c.tituloEn || EN_TITULO[c.id] || soEN(c.titulo)) : c.titulo; },
    palavras: function (c) { return EN ? (c.palavras_en || c.palavras) : c.palavras; },
    leitura: function (c) { return EN ? (c.leitura_en || c.leitura) : c.leitura; },
    fundo: function (c) { return EN ? c.fundo_en : c.fundo; },
    atribuicao: function (c) { return EN ? (c.atribuicao_en || enPalavras(c.atribuicao)) : c.atribuicao; },
    palavra: function (s) { return EN ? enPalavras(s) : s; }
  };
  var TH = window.ThothEN;
  var K = window.ThelemaCalc, C = window.THOTH || [];
  var alvo = document.getElementById('hoje');
  if (!alvo || !K) return;
  var CALDEIA = ['Saturno', 'Júpiter', 'Marte', 'Sol', 'Vênus', 'Mercúrio', 'Lua'];
  var REGENTE_DIA = ['Sol', 'Lua', 'Marte', 'Mercúrio', 'Júpiter', 'Vênus', 'Saturno'];
  var PLANETA = {
    'Saturno': { s: '♄', cor: '#8a8fa8', bom: 'disciplina, estudo profundo, encerrar ciclos' },
    'Júpiter': { s: '♃', cor: '#6a7fd1', bom: 'expansão, prosperidade, pedidos' },
    'Marte': { s: '♂', cor: '#d2462e', bom: 'coragem, corte, decisões firmes' },
    'Sol': { s: '☉', cor: '#e0a92e', bom: 'vitalidade, clareza, a Vontade' },
    'Vênus': { s: '♀', cor: '#4fa56d', bom: 'amor, arte, beleza, harmonia' },
    'Mercúrio': { s: '☿', cor: '#d98f2b', bom: 'estudo, escrita, comunicação' },
    'Lua': { s: '☽', cor: '#8fa3bd', bom: 'sonhos, intuição, tarô' }
  };
  var FASES = [[0, 'Lua nova'], [22.5, 'Crescente'], [67.5, 'Quarto crescente'], [112.5, 'Crescente gibosa'], [157.5, 'Lua cheia'],
    [202.5, 'Minguante gibosa'], [247.5, 'Quarto minguante'], [292.5, 'Minguante'], [337.5, 'Lua nova']];
  // signos na ordem do zodíaco (índice de ThelemaCalc.posicaoZodiaco): elemento e arcano de Thoth do signo
  var SIGNO = [['Fogo', 'M04'], ['Terra', 'M05'], ['Ar', 'M06'], ['Água', 'M07'], ['Fogo', 'M11'], ['Terra', 'M09'],
    ['Ar', 'M08'], ['Água', 'M13'], ['Fogo', 'M14'], ['Terra', 'M15'], ['Ar', 'M17'], ['Água', 'M18']];
  var ELEMENTO = { 'Fogo': 'vontade, energia, impulso', 'Água': 'emoção, intuição, receptividade', 'Ar': 'pensamento, palavra, troca', 'Terra': 'corpo, matéria, estabilidade' };
  var FASE_SENTIDO = {
    'Lua nova': 'A Lua está entre a Terra e o Sol e quase não se vê. Na tradição mágica é o tempo de começar, plantar intenções e trabalhar em silêncio.',
    'Crescente': 'A luz cresce a cada noite. Bom para começar e fazer crescer: estudo novo, projetos, trabalhos de atração.',
    'Quarto crescente': 'Metade do disco iluminado, a luz ainda crescendo. Tempo de esforço e decisão, de dar forma ao que foi começado.',
    'Crescente gibosa': 'Quase cheia. Tempo de ajustar, aperfeiçoar e preparar o ápice.',
    'Lua cheia': 'O disco inteiro iluminado, a Lua oposta ao Sol. É o ápice: visões, adivinhação, tarô e trabalhos que pedem força.',
    'Minguante gibosa': 'A luz começa a diminuir. Tempo de colher, agradecer e compartilhar o que se aprendeu.',
    'Quarto minguante': 'Metade do disco, a luz diminuindo. Tempo de desfazer, revisar e soltar o que não serve.',
    'Minguante': 'Só uma fatia de luz antes da Lua nova. Na tradição é o tempo de banir, limpar, encerrar ciclos e descansar.'
  };
  var RESH = {
    'Ra': ['ao nascer do Sol', 'voltado para o Leste', 'Ra, o Sol que nasce'],
    'Ahathoor': ['ao meio-dia', 'voltado para o Sul', 'Ahathoor (Hathor), o Sol no alto'],
    'Tum': ['ao pôr do Sol', 'voltado para o Oeste', 'Tum, o Sol que se põe'],
    'Khephra': ['à meia-noite', 'voltado para o Norte', 'Khephra, o escaravelho que carrega o Sol pela noite']
  };
  // textos em inglês (as chaves em português acima continuam sendo as chaves)
  var BOM_EN = {
    'Saturno': 'discipline, deep study, closing cycles', 'Júpiter': 'expansion, prosperity, requests', 'Marte': 'courage, cutting, firm decisions',
    'Sol': 'vitality, clarity, the Will', 'Vênus': 'love, art, beauty, harmony', 'Mercúrio': 'study, writing, communication', 'Lua': 'dreams, intuition, tarot'
  };
  var FASE_EN = {
    'Lua nova': 'New Moon', 'Crescente': 'Waxing crescent', 'Quarto crescente': 'First quarter', 'Crescente gibosa': 'Waxing gibbous',
    'Lua cheia': 'Full Moon', 'Minguante gibosa': 'Waning gibbous', 'Quarto minguante': 'Last quarter', 'Minguante': 'Waning crescent'
  };
  var FASE_SENTIDO_EN = {
    'Lua nova': 'The Moon is between the Earth and the Sun and can hardly be seen. In the magical tradition it is the time to begin, plant intentions and work in silence.',
    'Crescente': 'The light grows every night. Good for starting things and making them grow: new study, projects, works of attraction.',
    'Quarto crescente': 'Half the disk is lit, and the light is still growing. A time of effort and decision, of giving shape to what was started.',
    'Crescente gibosa': 'Almost full. A time to adjust, refine and prepare for the peak.',
    'Lua cheia': 'The whole disk is lit, with the Moon opposite the Sun. It is the peak: visions, divination, tarot and works that call for strength.',
    'Minguante gibosa': 'The light begins to wane. A time to harvest, give thanks and share what you have learned.',
    'Quarto minguante': 'Half the disk, with the light waning. A time to undo, review and let go of what does not serve.',
    'Minguante': 'Only a sliver of light before the New Moon. In the tradition it is the time to banish, cleanse, close cycles and rest.'
  };
  var ELEMENTO_EN = { 'Fogo': 'will, energy, drive', 'Água': 'emotion, intuition, receptivity', 'Ar': 'thought, word, exchange', 'Terra': 'body, matter, stability' };
  var SIGNO_EN = ['Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo', 'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces'];
  var RESH_EN = {
    'Ra': ['at sunrise', 'facing East', 'Ra, the rising Sun'],
    'Ahathoor': ['at noon', 'facing South', 'Ahathoor (Hathor), the Sun at its height'],
    'Tum': ['at sunset', 'facing West', 'Tum, the setting Sun'],
    'Khephra': ['at midnight', 'facing North', 'Khephra, the scarab that carries the Sun through the night']
  };
  var MOMENTO_EN = { 'nascer do Sol': 'sunrise', 'meio-dia': 'noon', 'pôr do Sol': 'sunset', 'meia-noite': 'midnight' };
  function pl(p) { return EN ? TH.palavra(p) : p; }                       // nome do planeta
  function bom(p) { return EN ? BOM_EN[p] : PLANETA[p].bom; }
  function fase(f) { return EN ? FASE_EN[f] : f; }
  function signo(z) { return EN ? SIGNO_EN[z.indice] : z.pt; }
  function elem(e) { return EN ? TH.palavra(e) : e; }
  function ordinal(n) { var s = ['th', 'st', 'nd', 'rd'], v = n % 100; return n + (s[(v - 20) % 10] || s[v] || s[0]); }
  var lugar = (function () { try { return JSON.parse(localStorage.getItem('thelema.lugar')) || null; } catch (e) { return null; } })() || { nome: 'São Paulo (SP)', lat: -23.5505, lon: -46.6333 };

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (m) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]; }); }
  function hhmm(ms) { return EN ? new Date(ms).toLocaleTimeString((window.LOC_SITE || 'en-US'), { hour: 'numeric', minute: '2-digit' }) : new Date(ms).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }); }
  function dura(ms) { var m = Math.max(0, Math.round(ms / 60000)); return m >= 60 ? Math.floor(m / 60) + ' h ' + (m % 60) + ' min' : m + ' min'; }
  function hor(d) { return K.horariosResh(d.getFullYear(), d.getMonth() + 1, d.getDate(), lugar.lat, lugar.lon); }
  function dia(d, n) { var x = new Date(d); x.setDate(x.getDate() + n); return x; }
  function horaPlanetaria(agora) {
    var hoje = new Date(agora), h0 = hor(hoje);
    if (h0.nascer.estado !== 'ok' || h0.por.estado !== 'ok') return null;
    var base = agora < h0.nascer.ms ? dia(hoje, -1) : hoje, a = hor(base), b = hor(dia(base, 1));
    var nasc = a.nascer.ms, por = a.por.ms, prox = b.nascer.ms, ini = CALDEIA.indexOf(REGENTE_DIA[new Date(nasc).getDay()]);
    for (var i = 0; i < 24; i++) {
      var d = i < 12, t0 = d ? nasc + i * (por - nasc) / 12 : por + (i - 12) * (prox - por) / 12, t1 = d ? nasc + (i + 1) * (por - nasc) / 12 : por + (i - 11) * (prox - por) / 12;
      if (agora >= t0 && agora < t1) {
        var seg = [];
        for (var j = i + 1; j < Math.min(24, i + 4); j++) {
          var dj = j < 12; seg.push({ planeta: CALDEIA[(ini + j) % 7], ini: dj ? nasc + j * (por - nasc) / 12 : por + (j - 12) * (prox - por) / 12 });
        }
        return { planeta: CALDEIA[(ini + i) % 7], ini: t0, fim: t1, diurna: d, n: i + 1, regente: REGENTE_DIA[new Date(nasc).getDay()], seguintes: seg };
      }
    }
    return null;
  }
  function proximoResh(agora) {
    var l = [], hoje = new Date(agora);
    [hor(hoje), hor(dia(hoje, 1))].forEach(function (h) {
      if (h.nascer.estado === 'ok') l.push(['Ra', 'nascer do Sol', h.nascer.ms]);
      l.push(['Ahathoor', 'meio-dia', h.meioDia]);
      if (h.por.estado === 'ok') l.push(['Tum', 'pôr do Sol', h.por.ms]);
      l.push(['Khephra', 'meia-noite', h.meiaNoite]);
    });
    return l.sort(function (a, b) { return a[2] - b[2]; }).filter(function (x) { return x[2] > agora; })[0];
  }
  function luaSvg(k, crescendo, sul) {
    var r = 15, rx = Math.abs(1 - 2 * k) * r, direita = crescendo !== sul, lado = k < .5 ? 0 : 1;
    var parte = k < .01 ? '' : k > .99 ? '<circle r="' + r + '" fill="#efe8da"/>' :
      '<path d="M0 ' + (-r) + 'A' + r + ' ' + r + ' 0 0 1 0 ' + r + 'A' + rx.toFixed(2) + ' ' + r + ' 0 0 ' + lado + ' 0 ' + (-r) + 'Z" fill="#efe8da"' + (direita ? '' : ' transform="scale(-1 1)"') + '/>';
    return '<svg viewBox="-17 -17 34 34" width="34" height="34" aria-hidden="true"><circle r="' + r + '" fill="#2a2730" stroke="rgba(160,150,130,.5)" stroke-width="1"/>' + parte + '</svg>';
  }
  function hashDia() { var s = new Date().toDateString(), h = 0; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return h; }

  var E = {}; // o que está na tela agora, para as janelas explicativas

  function desenha() {
    var agora = Date.now(), d = new Date(agora), jde = K.jdeDeMs(agora);
    var lSol = K.longitudeSol(jde), lLua = K.longitudeLua(jde), sol = K.posicaoZodiaco(lSol), lua = K.posicaoZodiaco(lLua);
    var e = ((lLua - lSol) % 360 + 360) % 360, f = FASES[0]; FASES.forEach(function (x) { if (e >= x[0]) f = x; });
    var luz = (1 - Math.cos(e * Math.PI / 180)) / 2;
    var hp = horaPlanetaria(agora), P = hp && PLANETA[hp.planeta], r = proximoResh(agora);
    var carta = C.length ? C[hashDia() % C.length] : null;
    var pct = hp ? Math.min(100, Math.max(0, (agora - hp.ini) / (hp.fim - hp.ini) * 100)) : 0;
    E = { agora: agora, sol: sol, lua: lua, fase: f[1], luz: luz, cresce: e < 180, hp: hp, resh: r, carta: carta, data: K.dataThelemica ? K.dataThelemica(agora, d.getDay()) : null };
    if (EN) {
      alvo.innerHTML =
        '<div class="hoje-topo"><span class="hoje-data">' + esc(d.toLocaleDateString((window.LOC_SITE || 'en-US'), { weekday: 'long', month: 'long', day: 'numeric' })) + '</span>' +
          '<a class="hoje-lugar" href="agora.html" title="Change the city in the magical day">' + esc(lugar.nome) + '</a></div>' +
        (hp ? '<button type="button" class="hoje-hora" data-abre="hora" style="--cor:' + P.cor + '" aria-haspopup="dialog"><span class="hoje-simbolo" aria-hidden="true">' + P.s + '</span>' +
          '<span><b>Hour of ' + esc(pl(hp.planeta)) + '</b><small>ends in ' + dura(hp.fim - agora) + ' · ' + esc(bom(hp.planeta)) + '</small>' +
          '<i class="hoje-barra"><i style="width:' + pct.toFixed(1) + '%"></i></i></span></button>' : '') +
        '<div class="hoje-ceu">' +
          '<button type="button" data-abre="lua" aria-haspopup="dialog"><span class="hoje-lua">' + luaSvg(luz, e < 180, lugar.lat < 0) + '</span><span><b>' + esc(fase(f[1])) + '</b><small>☽ ' + lua.grau + '° ' + esc(signo(lua)) + ' · ' + Math.round(luz * 100) + '%</small></span></button>' +
          '<button type="button" data-abre="sol" aria-haspopup="dialog"><span class="hoje-sol" aria-hidden="true"></span><span><b>☉ ' + sol.grau + '° ' + esc(signo(sol)) + '</b><small>the Sun today</small></span></button>' +
          (r ? '<button type="button" data-abre="resh" aria-haspopup="dialog"><span class="hoje-resh" aria-hidden="true">☀</span><span><b>' + esc(r[0]) + ' at ' + hhmm(r[2]) + '</b><small>next Resh (' + esc(MOMENTO_EN[r[1]]) + '), in ' + dura(r[2] - agora) + '</small></span></button>' : '') +
        '</div>' +
        (r ? '<a class="hoje-alarme" href="en/ritual-resh.html#alarme">⏰ Want a reminder? <u>Turn on the Resh alarm</u></a>' : '') +
        (carta ? '<button type="button" class="hoje-carta" data-abre="carta" aria-haspopup="dialog"><img src="img/thoth/' + esc(carta.id) + '.jpg" alt="" loading="lazy" onerror="this.remove()">' +
          '<span><small>Card of the day</small><b>' + esc(TH.nome(carta)) + '</b><em>' + esc(TH.titulo(carta) || '') + '</em></span></button>' : '');
      return;
    }
    alvo.innerHTML =
      '<div class="hoje-topo"><span class="hoje-data">' + esc(d.toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' })) + '</span>' +
        '<a class="hoje-lugar" href="agora.html" title="Trocar a cidade no dia mágico">' + esc(lugar.nome) + '</a></div>' +
      (hp ? '<button type="button" class="hoje-hora" data-abre="hora" style="--cor:' + P.cor + '" aria-haspopup="dialog"><span class="hoje-simbolo" aria-hidden="true">' + P.s + '</span>' +
        '<span><b>Hora de ' + esc(hp.planeta) + '</b><small>termina em ' + dura(hp.fim - agora) + ' · ' + esc(P.bom) + '</small>' +
        '<i class="hoje-barra"><i style="width:' + pct.toFixed(1) + '%"></i></i></span></button>' : '') +
      '<div class="hoje-ceu">' +
        '<button type="button" data-abre="lua" aria-haspopup="dialog"><span class="hoje-lua">' + luaSvg(luz, e < 180, lugar.lat < 0) + '</span><span><b>' + esc(f[1]) + '</b><small>☽ ' + lua.grau + '° ' + esc(lua.pt) + ' · ' + Math.round(luz * 100) + '%</small></span></button>' +
        '<button type="button" data-abre="sol" aria-haspopup="dialog"><span class="hoje-sol" aria-hidden="true"></span><span><b>☉ ' + sol.grau + '° ' + esc(sol.pt) + '</b><small>o Sol hoje</small></span></button>' +
        (r ? '<button type="button" data-abre="resh" aria-haspopup="dialog"><span class="hoje-resh" aria-hidden="true">☀</span><span><b>' + esc(r[0]) + ' às ' + hhmm(r[2]) + '</b><small>próximo Resh (' + esc(r[1]) + '), em ' + dura(r[2] - agora) + '</small></span></button>' : '') +
      '</div>' +
      (r ? '<a class="hoje-alarme" href="ritual-resh.html#alarme">⏰ Quer ser avisado? <u>Ligue o alarme do Resh</u></a>' : '') +
      (carta ? '<button type="button" class="hoje-carta" data-abre="carta" aria-haspopup="dialog"><img src="img/thoth/' + esc(carta.id) + '.jpg" alt="" loading="lazy" onerror="this.remove()">' +
        '<span><small>Carta do dia</small><b>' + esc(carta.nome) + '</b><em>' + esc(carta.titulo || '') + '</em></span></button>' : '');
  }

  /* ---------- janelas que explicam cada item ---------- */
  var dlg = document.createElement('dialog');
  dlg.className = 'janela-hoje'; dlg.setAttribute('aria-labelledby', 'janela-hoje-titulo');
  document.body.appendChild(dlg);
  function fecha() { if (dlg.close) dlg.close(); else dlg.removeAttribute('open'); }
  dlg.addEventListener('click', function (ev) { if (ev.target === dlg || ev.target.closest('[data-fecha]')) fecha(); });
  function lista(itens) { return '<ul class="janela-lista">' + itens.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul>'; }
  function cartaPorId(id) { return C.filter(function (c) { return c.id === id; })[0]; }

  function conteudoEN(tipo) {
    var h = '', t = '';
    if (tipo === 'carta' && E.carta) {
      var c = E.carta, pal = TH.palavras(c), fu = TH.fundo(c); t = TH.nome(c);
      h = '<div class="janela-carta"><img src="img/thoth/' + esc(c.id) + '.jpg" alt="' + esc(TH.nome(c)) + ', Thoth Tarot">' +
        '<div><p class="janela-olho">' + esc(TH.titulo(c) || '') + '</p>' +
        lista([c.atribuicao ? '<b>Attribution:</b> ' + esc(TH.atribuicao(c)) : '', c.elemento ? '<b>Element:</b> ' + esc(elem(c.elemento)) : '', c.letra ? '<b>Hebrew letter:</b> ' + esc(c.letra) + ' ' + esc(c.letraNome || '') : ''].filter(Boolean)) +
        (pal ? '<p class="janela-chips">' + pal.map(function (p) { return '<span>' + esc(p) + '</span>'; }).join('') + '</p>' : '') + '</div></div>' +
        '<p>' + esc(TH.leitura(c) || '') + '</p>' +
        (fu ? '<details><summary>What Crowley says about this card</summary><p>' + esc(fu) + '</p></details>' : '') +
        '<p class="nota-pe">It is the same card for everyone on this day. For a reading of your own, draw the cards.</p>' +
        '<div class="janela-botoes"><a class="botao cheio peq" href="oraculo.html">Do a reading</a><a class="botao peq" href="777.html">See it on the Tree of Life</a></div>';
    } else if (tipo === 'hora' && E.hp) {
      var hp = E.hp, P = PLANETA[hp.planeta]; t = 'Hour of ' + pl(hp.planeta);
      h = '<p class="janela-simbolo" style="color:' + P.cor + '">' + P.s + '</p>' +
        '<p><b>Good for:</b> ' + esc(bom(hp.planeta)) + '.</p>' +
        '<p>The planetary hours divide the magical day, which runs from sunrise to the next sunrise: 12 hours of day and 12 of night. They change length with the season, and each one is ruled by a planet, in the Chaldean order: Saturn, Jupiter, Mars, Sun, Venus, Mercury and Moon. The first hour of the day belongs to the planet that gives the weekday its name.</p>' +
        '<p>It is now the ' + (hp.diurna ? ordinal(hp.n) + ' hour of the day' : ordinal(hp.n - 12) + ' hour of the night') + ', from ' + hhmm(hp.ini) + ' to ' + hhmm(hp.fim) + '. Today is the day of <b>' + esc(pl(hp.regente)) + '</b>.</p>' +
        (hp.seguintes.length ? '<p class="janela-olho">Next hours</p>' + lista(hp.seguintes.map(function (x) { return PLANETA[x.planeta].s + ' ' + esc(pl(x.planeta)) + ' at ' + hhmm(x.ini); })) : '') +
        '<div class="janela-botoes"><a class="botao cheio peq" href="agora.html">Today’s 24 hours</a></div>';
    } else if (tipo === 'lua') {
      var sl = SIGNO[E.lua.indice]; t = fase(E.fase) + ' in ' + signo(E.lua);
      h = '<p>' + esc(FASE_SENTIDO_EN[E.fase] || '') + '</p>' +
        '<p>The Moon is at ' + E.lua.grau + '° <b>' + esc(signo(E.lua)) + '</b>, ' + (sl[0] === 'Ar' ? 'an ' : 'a ') + esc(elem(sl[0])) + ' sign (' + esc(ELEMENTO_EN[sl[0]]) + '), with ' + Math.round(E.luz * 100) + '% of its disk lit and ' + (E.cresce ? 'the light growing' : 'the light waning') + '.</p>' +
        '<p>' + (lugar.lat < 0 ? 'The drawing shows the Moon as seen from the Southern Hemisphere: the waxing crescent is lit on the left side.' : 'The drawing shows the Moon as seen from the Northern Hemisphere.') + '</p>' +
        '<div class="janela-botoes"><a class="botao cheio peq" href="agora.html">Open the magical day</a><a class="botao peq" href="data-magica.html">Magical date of another day</a></div>';
    } else if (tipo === 'sol') {
      var ss = SIGNO[E.sol.indice], ar = cartaPorId(ss[1]); t = 'The Sun in ' + signo(E.sol);
      h = '<p>The Sun is at ' + E.sol.grau + '° <b>' + esc(signo(E.sol)) + '</b>, ' + (ss[0] === 'Ar' ? 'an ' : 'a ') + esc(elem(ss[0])) + ' sign: ' + esc(ELEMENTO_EN[ss[0]]) + '. The Sun spends about a month in each sign, and the Thelemic year begins when it enters Aries, at the March equinox.</p>' +
        (E.data && E.data.texto ? '<p>The Thelemic date for right now, written with the Sun, the Moon, the day of the week in Latin and the Anno:</p><p class="janela-data">' + esc(E.data.texto) + '</p>' : '') +
        (ar ? '<div class="janela-carta pequena"><img src="img/thoth/' + esc(ar.id) + '.jpg" alt="' + esc(TH.nome(ar)) + '"><div><p class="janela-olho">The trump of ' + esc(signo(E.sol)) + ' in the Thoth Tarot</p><p><b>' + esc(TH.nome(ar)) + '</b>. ' + esc((TH.leitura(ar) || '').split('. ')[0]) + '.</p></div></div>' : '') +
        '<div class="janela-botoes"><a class="botao cheio peq" href="data-magica.html">Diary header</a><a class="botao peq" href="777.html">The sign on the Tree of Life</a></div>';
    } else if (tipo === 'resh' && E.resh) {
      var rr = RESH_EN[E.resh[0]] || []; t = 'Liber Resh: ' + E.resh[0];
      h = '<p>Liber Resh vel Helios is the daily practice of saluting the Sun four times, at each point of its course. Crowley recommended it to every student, as a way to remember the center of one’s own will throughout the day.</p>' +
        lista(Object.keys(RESH_EN).map(function (k) { return '<b>' + k + '</b>, ' + RESH_EN[k][0] + ', ' + RESH_EN[k][1]; })) +
        '<p>The next one is <b>' + esc(rr[2] || E.resh[0]) + '</b>, at ' + hhmm(E.resh[2]) + ', in ' + dura(E.resh[2] - E.agora) + '.</p>' +
        '<p>Want a reminder at the right time? <a href="en/ritual-resh.html#alarme">Turn on the Resh alarm</a>: it puts the times in your phone’s calendar.</p>' +
        '<div class="janela-botoes"><a class="botao cheio peq" href="ritual-resh.html">The Resh step by step</a><a class="botao peq" href="agora.html#liber-resh">Resh times and text</a></div>';
    }
    return { t: t, h: h };
  }
  function conteudo(tipo) {
    if (EN) return conteudoEN(tipo);
    var h = '', t = '';
    if (tipo === 'carta' && E.carta) {
      var c = E.carta; t = c.nome;
      h = '<div class="janela-carta"><img src="img/thoth/' + esc(c.id) + '.jpg" alt="' + esc(c.nome) + ', Tarô de Thoth">' +
        '<div><p class="janela-olho">' + esc(c.titulo || '') + (c.en ? ' · ' + esc(c.en) : '') + '</p>' +
        lista([c.atribuicao ? '<b>Atribuição:</b> ' + esc(c.atribuicao) : '', c.elemento ? '<b>Elemento:</b> ' + esc(c.elemento) : '', c.letra ? '<b>Letra hebraica:</b> ' + esc(c.letra) + ' ' + esc(c.letraNome || '') : ''].filter(Boolean)) +
        (c.palavras ? '<p class="janela-chips">' + c.palavras.map(function (p) { return '<span>' + esc(p) + '</span>'; }).join('') + '</p>' : '') + '</div></div>' +
        '<p>' + esc(c.leitura || '') + '</p>' +
        (c.fundo ? '<details><summary>O que Crowley diz desta carta</summary><p>' + esc(c.fundo) + '</p></details>' : '') +
        '<p class="nota-pe">É a mesma carta para todos neste dia. Para uma leitura sua, faça uma tiragem.</p>' +
        '<div class="janela-botoes"><a class="botao cheio peq" href="oraculo.html">Fazer uma tiragem</a><a class="botao peq" href="777.html">Ver na Árvore da Vida</a></div>';
    } else if (tipo === 'hora' && E.hp) {
      var hp = E.hp, P = PLANETA[hp.planeta]; t = 'Hora de ' + hp.planeta;
      h = '<p class="janela-simbolo" style="color:' + P.cor + '">' + P.s + '</p>' +
        '<p><b>Boa para:</b> ' + esc(P.bom) + '.</p>' +
        '<p>As horas planetárias dividem o dia mágico, que vai do nascer do Sol até o nascer seguinte: 12 horas de dia e 12 de noite. Elas mudam de tamanho com a estação, e cada uma é regida por um planeta, na ordem caldeia: Saturno, Júpiter, Marte, Sol, Vênus, Mercúrio e Lua. A primeira hora do dia é do planeta que dá nome ao dia da semana.</p>' +
        '<p>Agora é a ' + (hp.diurna ? hp.n + 'ª hora do dia' : (hp.n - 12) + 'ª hora da noite') + ', de ' + hhmm(hp.ini) + ' a ' + hhmm(hp.fim) + '. Hoje é dia de <b>' + esc(hp.regente) + '</b>.</p>' +
        (hp.seguintes.length ? '<p class="janela-olho">Próximas horas</p>' + lista(hp.seguintes.map(function (x) { return PLANETA[x.planeta].s + ' ' + esc(x.planeta) + ' às ' + hhmm(x.ini); })) : '') +
        '<div class="janela-botoes"><a class="botao cheio peq" href="agora.html">As 24 horas de hoje</a></div>';
    } else if (tipo === 'lua') {
      var sl = SIGNO[E.lua.indice]; t = E.fase + ' em ' + E.lua.pt;
      h = '<p>' + esc(FASE_SENTIDO[E.fase] || '') + '</p>' +
        '<p>A Lua está a ' + E.lua.grau + '° de <b>' + esc(E.lua.pt) + '</b>, signo de ' + esc(sl[0]) + ' (' + esc(ELEMENTO[sl[0]]) + '), com ' + Math.round(E.luz * 100) + '% do disco iluminado e ' + (E.cresce ? 'a luz crescendo' : 'a luz diminuindo') + '.</p>' +
        '<p>' + (lugar.lat < 0 ? 'O desenho mostra a Lua como se vê do hemisfério sul: a crescente fica iluminada do lado esquerdo.' : 'O desenho mostra a Lua como se vê do hemisfério norte.') + '</p>' +
        '<div class="janela-botoes"><a class="botao cheio peq" href="agora.html">Abrir o dia mágico</a><a class="botao peq" href="data-magica.html">Data mágica de outro dia</a></div>';
    } else if (tipo === 'sol') {
      var ss = SIGNO[E.sol.indice], ar = cartaPorId(ss[1]); t = 'O Sol em ' + E.sol.pt;
      h = '<p>O Sol está a ' + E.sol.grau + '° de <b>' + esc(E.sol.pt) + '</b>, signo de ' + esc(ss[0]) + ': ' + esc(ELEMENTO[ss[0]]) + '. O Sol passa cerca de um mês em cada signo, e o ano thelêmico começa com ele entrando em Áries, no equinócio de março.</p>' +
        (E.data && E.data.texto ? '<p>A data thelêmica de agora, escrita com o Sol, a Lua, o dia da semana em latim e o Anno:</p><p class="janela-data">' + esc(E.data.texto) + '</p>' : '') +
        (ar ? '<div class="janela-carta pequena"><img src="img/thoth/' + esc(ar.id) + '.jpg" alt="' + esc(ar.nome) + '"><div><p class="janela-olho">Arcano de ' + esc(E.sol.pt) + ' no Tarô de Thoth</p><p><b>' + esc(ar.nome) + '</b>. ' + esc((ar.leitura || '').split('. ')[0]) + '.</p></div></div>' : '') +
        '<div class="janela-botoes"><a class="botao cheio peq" href="data-magica.html">Cabeçalho do diário</a><a class="botao peq" href="777.html">O signo na Árvore da Vida</a></div>';
    } else if (tipo === 'resh' && E.resh) {
      var rr = RESH[E.resh[0]] || []; t = 'Liber Resh: ' + E.resh[0];
      h = '<p>O Liber Resh vel Helios é a prática diária de saudar o Sol quatro vezes, em cada ponto do seu caminho. Crowley o recomendava a todo estudante, para lembrar ao longo do dia do centro da própria vontade.</p>' +
        lista(Object.keys(RESH).map(function (k) { return '<b>' + k + '</b>, ' + RESH[k][0] + ', ' + RESH[k][1]; })) +
        '<p>A próxima é <b>' + esc(rr[2] || E.resh[0]) + '</b>, às ' + hhmm(E.resh[2]) + ', daqui a ' + dura(E.resh[2] - E.agora) + '.</p>' +
        '<p>Quer ser avisado na hora? <a href="ritual-resh.html#alarme">Ligue o alarme do Resh</a>: ele põe os horários no calendário do celular.</p>' +
        '<div class="janela-botoes"><a class="botao cheio peq" href="ritual-resh.html">O Resh passo a passo</a><a class="botao peq" href="agora.html#liber-resh">Horários e texto do Resh</a></div>';
    }
    return { t: t, h: h };
  }
  function abre(tipo) {
    var c = conteudo(tipo); if (!c.h) return;
    dlg.innerHTML = '<div class="janela-hoje-corpo"><button class="fecha-x" type="button" data-fecha aria-label="' + (EN ? 'Close' : 'Fechar') + '">✕</button>' +
      '<h2 id="janela-hoje-titulo">' + esc(c.t) + '</h2>' + c.h + '</div>';
    if (dlg.showModal) dlg.showModal(); else dlg.setAttribute('open', '');
  }
  alvo.addEventListener('click', function (ev) { var b = ev.target.closest('[data-abre]'); if (b) abre(b.getAttribute('data-abre')); });

  desenha();
  // endereço com #hoje-carta, #hoje-hora, #hoje-lua, #hoje-sol ou #hoje-resh abre a explicação direto
  var m = /^#hoje-(carta|hora|lua|sol|resh)$/.exec(location.hash); if (m) abre(m[1]);
  setInterval(function () { if (!dlg.open) desenha(); }, 30000);
  document.addEventListener('visibilitychange', function () { if (!document.hidden && !dlg.open) desenha(); });
})();
