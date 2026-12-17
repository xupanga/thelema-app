/* Painel do dia mágico: hora planetária, Lua, Sol, data thelêmica, Resh, carta e frase do dia.
   Usa window.ThelemaCalc (assets/thelema-calc.js) e window.THOTH. Horários no fuso do aparelho. */
(function () {
  'use strict';
  var $ = function (s) { return document.querySelector(s); };
  var K = window.ThelemaCalc;
  var EN = !/^pt/i.test(document.documentElement.lang);
  var LOC = EN ? (window.LOC_SITE || 'en-US') : 'pt-BR';
  // a lista de cidades e o lugar escolhido são os mesmos da página inicial e do Resh guiado (assets/resh-alarme.js)
  var CIDADES = (window.ReshAlarme && window.ReshAlarme.CIDADES) || [['São Paulo (SP)', -23.5505, -46.6333]];
  // ordem caldeia e regentes dos dias (domingo = Sol)
  var CALDEIA = ['Saturno', 'Júpiter', 'Marte', 'Sol', 'Vênus', 'Mercúrio', 'Lua'];
  var REGENTE_DIA = ['Sol', 'Lua', 'Marte', 'Mercúrio', 'Júpiter', 'Vênus', 'Saturno'];
  var PLANETA = {
    'Saturno': { s: '♄', cor: '#8a8fa8', bom: 'disciplina, estrutura, encerrar ciclos, estudo profundo, banimentos' },
    'Júpiter': { s: '♃', cor: '#6a7fd1', bom: 'expansão, prosperidade, generosidade, pedidos, autoridade benéfica' },
    'Marte': { s: '♂', cor: '#d2462e', bom: 'coragem, corte, defesa, esforço físico, decisões firmes' },
    'Sol': { s: '☉', cor: '#f0c040', bom: 'vitalidade, sucesso, clareza, a Vontade, adorações solares' },
    'Vênus': { s: '♀', cor: '#5fb37a', bom: 'amor, arte, beleza, amizade, harmonia, prazer' },
    'Mercúrio': { s: '☿', cor: '#e8a94a', bom: 'estudo, escrita, comunicação, viagens curtas, magia de palavras' },
    'Lua': { s: '☽', cor: '#b9c7d8', bom: 'sonhos, intuição, adivinhação, tarô, emoções, casa' }
  };
  var FASES = [[0, 'Lua nova', '🌑'], [22.5, 'Crescente', '🌒'], [67.5, 'Quarto crescente', '🌓'], [112.5, 'Crescente gibosa', '🌔'],
    [157.5, 'Lua cheia', '🌕'], [202.5, 'Minguante gibosa', '🌖'], [247.5, 'Quarto minguante', '🌗'], [292.5, 'Minguante', '🌘'], [337.5, 'Lua nova', '🌑']];
  // páginas em inglês: nomes dos planetas, "boa para" e fases (as chaves continuam em português)
  var NOME_EN = { 'Saturno': 'Saturn', 'Júpiter': 'Jupiter', 'Marte': 'Mars', 'Sol': 'Sun', 'Vênus': 'Venus', 'Mercúrio': 'Mercury', 'Lua': 'Moon' };
  var BOM_EN = {
    'Saturno': 'discipline, structure, closing cycles, deep study, banishings',
    'Júpiter': 'expansion, prosperity, generosity, requests, benevolent authority',
    'Marte': 'courage, cutting off, defense, physical effort, firm decisions',
    'Sol': 'vitality, success, clarity, the Will, solar adorations',
    'Vênus': 'love, art, beauty, friendship, harmony, pleasure',
    'Mercúrio': 'study, writing, communication, short trips, magick of words',
    'Lua': 'dreams, intuition, divination, tarot, emotions, home'
  };
  if (EN) {
    FASES = [[0, 'New Moon', '🌑'], [22.5, 'Waxing crescent', '🌒'], [67.5, 'First quarter', '🌓'], [112.5, 'Waxing gibbous', '🌔'],
      [157.5, 'Full Moon', '🌕'], [202.5, 'Waning gibbous', '🌖'], [247.5, 'Last quarter', '🌗'], [292.5, 'Waning crescent', '🌘'], [337.5, 'New Moon', '🌑']];
    Object.keys(BOM_EN).forEach(function (k) { PLANETA[k].bom = BOM_EN[k]; });
  }
  function nomeP(p) { return EN ? NOME_EN[p] : p; }
  function ordinal(n) { if (!EN) return n + 'ª'; var r = n % 100; return n + ((r > 10 && r < 14) ? 'th' : ({ 1: 'st', 2: 'nd', 3: 'rd' }[n % 10] || 'th')); }
  // o lugar do GPS fica guardado como "Minha localização" (assets/resh-alarme.js compara esse nome)
  function nomeLugar(n) { return EN && n === 'Minha localização' ? 'My location' : n; }

  // fase da Lua desenhada: disco escuro e a parte iluminada limitada pelo terminador (meia elipse).
  // No hemisfério sul a Lua aparece espelhada: a crescente fica iluminada do lado esquerdo.
  function luaSvg(k, crescendo, sul) {
    var r = 26, rx = Math.abs(1 - 2 * k) * r, direita = crescendo !== sul;
    var lado = k < .5 ? 0 : 1;
    var parte = k < .01 ? '' : k > .99 ? '<circle r="' + r + '" fill="#efe8da"/>' :
      '<path d="M0 ' + (-r) + 'A' + r + ' ' + r + ' 0 0 1 0 ' + r + 'A' + rx.toFixed(2) + ' ' + r + ' 0 0 ' + lado + ' 0 ' + (-r) + 'Z" fill="#efe8da"' + (direita ? '' : ' transform="scale(-1 1)"') + '/>';
    return '<svg viewBox="-28 -28 56 56" width="54" height="54" aria-hidden="true"><circle r="' + r + '" fill="#1c1c24" stroke="rgba(255,255,255,.18)" stroke-width="1"/>' + parte + '</svg>';
  }
  var lugar = (function () { try { return JSON.parse(localStorage.getItem('thelema.lugar')) || null; } catch (e) { return null; } })() || { nome: 'São Paulo (SP)', lat: -23.5505, lon: -46.6333 };

  function hhmm(ms) { return new Date(ms).toLocaleTimeString(LOC, { hour: '2-digit', minute: '2-digit' }); }
  function dura(ms) { var m = Math.max(0, Math.round(ms / 60000)); return m >= 60 ? Math.floor(m / 60) + ' h ' + (m % 60) + ' min' : m + ' min'; }
  function hor(d) { return K.horariosResh(d.getFullYear(), d.getMonth() + 1, d.getDate(), lugar.lat, lugar.lon); }
  function dia(d, n) { var x = new Date(d); x.setDate(x.getDate() + n); return x; }

  /* horas planetárias: 12 do nascer ao pôr, 12 do pôr ao nascer seguinte; o dia mágico começa no nascer do Sol */
  function horasPlanetarias(agora) {
    var hoje = new Date(agora), h0 = hor(hoje);
    if (h0.nascer.estado !== 'ok' || h0.por.estado !== 'ok') return null;
    var base = hoje;
    if (agora < h0.nascer.ms) base = dia(hoje, -1);
    var a = hor(base), b = hor(dia(base, 1));
    var nasc = a.nascer.ms, por = a.por.ms, prox = b.nascer.ms;
    var regente = REGENTE_DIA[new Date(nasc).getDay()];
    var ini = CALDEIA.indexOf(regente), horas = [];
    for (var i = 0; i < 24; i++) {
      var diurna = i < 12, t0 = diurna ? nasc + i * (por - nasc) / 12 : por + (i - 12) * (prox - por) / 12;
      var t1 = diurna ? nasc + (i + 1) * (por - nasc) / 12 : por + (i - 11) * (prox - por) / 12;
      horas.push({ n: i + 1, diurna: diurna, ini: t0, fim: t1, planeta: CALDEIA[(ini + i) % 7] });
    }
    return { regente: regente, horas: horas, nascer: nasc, por: por, proximoNascer: prox };
  }

  function fase(sol, lua) {
    var e = ((lua - sol) % 360 + 360) % 360, f = FASES[0];
    FASES.forEach(function (x) { if (e >= x[0]) f = x; });
    return { elong: e, nome: f[1], emoji: f[2], luz: Math.round((1 - Math.cos(e * Math.PI / 180)) / 2 * 100), crescendo: e < 180 };
  }

  function hashDia() { var s = new Date().toDateString(), h = 0; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return h; }

  function proximoResh(agora) {
    var lista = [], hoje = new Date(agora);
    [hor(hoje), hor(dia(hoje, 1))].forEach(function (h) {
      if (h.nascer.estado === 'ok') lista.push([EN ? 'Ra (sunrise)' : 'Ra (nascer do Sol)', h.nascer.ms]);
      lista.push([EN ? 'Ahathoor (noon)' : 'Ahathoor (meio-dia)', h.meioDia]);
      if (h.por.estado === 'ok') lista.push([EN ? 'Tum (sunset)' : 'Tum (pôr do Sol)', h.por.ms]);
      lista.push([EN ? 'Khephra (midnight)' : 'Khephra (meia-noite)', h.meiaNoite]);
    });
    lista.sort(function (a, b) { return a[1] - b[1]; });
    return lista.filter(function (x) { return x[1] > agora; })[0];
  }

  // es, fr, de, it: o nome do signo pela tabela da língua (window.I18N_TEXTO vem de assets/i18n.js; no inglês não existe)
  function signo(n) { return window.I18N_TEXTO ? window.I18N_TEXTO(n) : n; }
  function desenha() {
    var agora = Date.now(), d = new Date(agora);
    var jde = K.jdeDeMs(agora), lSol = K.longitudeSol(jde), lLua = K.longitudeLua(jde);
    var sol = K.posicaoZodiaco(lSol), lua = K.posicaoZodiaco(lLua), dt = K.dataThelemica(agora, d.getDay());
    $('#relogio').textContent = d.toLocaleTimeString(LOC);
    $('#data-civil').textContent = d.toLocaleDateString(LOC, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
    $('#data-thelemica').textContent = dt.texto;
    $('#sol').innerHTML = '<b>' + sol.simbolo + ' ' + sol.grau + '° ' + (EN ? signo(sol.en) : sol.pt) + '</b><span>' + sol.minuto + (EN ? '′ · the Sun of the year</span>' : '′ · o Sol do ano</span>');
    var f = fase(lSol, lLua);
    $('#lua').innerHTML = '<b>' + lua.simbolo + ' ' + lua.grau + '° ' + (EN ? signo(lua.en) : lua.pt) + '</b><span>' + f.nome + ' · ' + f.luz + (EN ? '% illuminated</span>' : '% iluminada</span>');
    $('#lua-disco').innerHTML = luaSvg(f.luz / 100, f.crescendo, lugar.lat < 0);

    var hp = horasPlanetarias(agora);
    if (hp) {
      var atual = hp.horas.filter(function (h) { return agora >= h.ini && agora < h.fim; })[0] || hp.horas[0];
      var P = PLANETA[atual.planeta], R = PLANETA[hp.regente];
      $('#hora-simbolo').textContent = P.s; $('#hora-simbolo').style.color = P.cor;
      $('#hora-nome').textContent = (EN ? 'Hour of ' : 'Hora de ') + nomeP(atual.planeta);
      $('#hora-info').textContent = (atual.diurna ? ordinal(atual.n) + (EN ? ' hour of the day' : ' hora do dia') : ordinal(atual.n - 12) + (EN ? ' hour of the night' : ' hora da noite')) + ' · ' + hhmm(atual.ini) + '–' + hhmm(atual.fim) + (EN ? ' · ends in ' : ' · termina em ') + dura(atual.fim - agora);
      $('#hora-bom').textContent = EN ? 'Planet ruling this hour: ' + nomeP(atual.planeta) + '. Good for: ' + P.bom + '.' : 'Planeta que rege esta hora: ' + atual.planeta + '. Boa para: ' + P.bom + '.';
      $('#dia-regente').innerHTML = R.s + (EN ? ' Day of <b>' + nomeP(hp.regente) + '</b> (the magical day runs from sunrise to the next sunrise)' : ' Dia de <b>' + hp.regente + '</b> (o dia mágico vai do nascer ao próximo nascer do Sol)');
      var prog = (agora - atual.ini) / (atual.fim - atual.ini);
      $('#hora-barra').style.setProperty('--p', Math.min(1, Math.max(0, prog)));
      var tb = $('#tabela-horas');
      if (tb.dataset.chave !== String(hp.nascer)) {
        tb.dataset.chave = String(hp.nascer);
        tb.innerHTML = hp.horas.map(function (h) {
          return '<li data-ini="' + h.ini + '" data-fim="' + h.fim + '" class="' + (h.diurna ? 'dia' : 'noite') + '"><span class="ph-s" style="color:' + PLANETA[h.planeta].cor + '">' + PLANETA[h.planeta].s + '</span><span>' + nomeP(h.planeta) + '</span><time>' + hhmm(h.ini) + '</time></li>';
        }).join('');
      }
      Array.prototype.forEach.call(tb.children, function (li) { li.classList.toggle('agora', agora >= +li.dataset.ini && agora < +li.dataset.fim); });
    } else {
      $('#hora-nome').textContent = EN ? 'No planetary hours today (the Sun does not rise or does not set in this place)' : 'Sem horas planetárias hoje (o Sol não nasce ou não se põe neste lugar)';
    }

    var r = proximoResh(agora);
    if (r) { $('#resh-nome').textContent = r[0]; $('#resh-hora').textContent = hhmm(r[1]) + (EN ? ' · in ' : ' · em ') + dura(r[1] - agora); }
  }

  function cartaEFrase() {
    var C = window.THOTH || [];
    if (C.length) {
      var c = C[hashDia() % C.length];
      // es, fr, de, it: assets/thoth-cartas.<l>.js já traz o nome na língua em "nome" ("en" ficou em inglês em algumas)
      var nome = EN ? (window.LOC_SITE ? c.nome : (c.en || c.nome)) : c.nome, titulo = EN ? (c.titulo_en || c.titulo) : c.titulo, leitura = EN ? (c.leitura_en || c.leitura) : c.leitura;
      var svg = window.OraculoThoth ? window.OraculoThoth.emblema(c) : '';
      // pintura da carta (img/thoth/), com o emblema próprio de reserva
      svg = '<img src="img/thoth/' + c.id + '.jpg" alt="' + nome + '" style="width:100%;border-radius:8px;display:block" onerror="this.outerHTML=decodeURIComponent(this.dataset.alt)" data-alt="' + encodeURIComponent(svg) + '">';
      $('#carta-dia').innerHTML = '<div class="carta" style="max-width:120px">' + svg + '</div><div><span class="passo-num">' + (titulo || '') + '</span><h3 style="margin:.2em 0">' + nome + '</h3><p>' + leitura + '</p><a class="botao peq" href="oraculo.html">' + (EN ? 'Do a reading →' : 'Fazer uma tiragem →') + '</a></div>';
    }
    fetch('assets/frases-crowley.json').then(function (x) { return x.json(); }).then(function (dd) {
      var F = dd.frases.filter(function (f) { return f.tamanho !== 'longa'; }), f = F[hashDia() % F.length];
      $('#frase-dia').innerHTML = '<q>' + (EN ? f.en : f.pt) + '</q><cite>' + (EN ? [f.obra_en || refEN(f.obra), f.local_en || refEN(f.local)] : [f.obra, f.local]).filter(Boolean).join(' · ') + '</cite>';
    }).catch(function () {});
  }

  // obra e local da frase vêm em português em assets/frases-crowley.json: nas páginas em inglês, troca as palavras
  var REF_EN = [[/^cap\. /, 'ch. '], [/Introdução/g, 'Introduction'], [/Teorema/g, 'Theorem'], [/Definição/g, 'Definition'], [/Postulado/g, 'Postulate'],
    [/fecho \(depois dos teoremas\)/, 'closing (after the theorems)'], [/ilustração/, 'illustration'], [/nota de rodapé/, 'footnote'],
    [/cartas a uma estudante/, 'letters to a student'], [/Livro I/, 'Book I'], [/narrador/, 'narrator'], [/Parte I/, 'Part I'],
    [/1ª palestra/, 'first lecture'], [/4ª palestra/, 'fourth lecture'], [/Poderes da Esfinge/, 'Powers of the Sphinx'],
    [/fala de personagem/, 'a character speaking'], [/epístola única \(sem seções\)/, 'single epistle (no sections)'],
    [/refrão \(estrofes finais\)/, 'refrain (final stanzas)'], [/verso inicial/, 'opening line'], [/Harpócrates/, 'Harpocrates'],
    [/\(poema\)/, '(poem)'], [/versão de Crowley/, 'Crowley’s version']];
  function refEN(t) { t = t || ''; REF_EN.forEach(function (r) { t = t.replace(r[0], r[1]); }); return t; }

  function poeLugar(l) {
    lugar = l;
    if (window.ReshAlarme) window.ReshAlarme.poeLugar(l); else { try { localStorage.setItem('thelema.lugar', JSON.stringify(l)); } catch (e) { /* ok */ } }
    $('#lugar-nome').textContent = nomeLugar(l.nome);
    $('#tabela-horas').dataset.chave = ''; desenha();
  }
  function inicia() {
    if (!K) return;
    var sel = $('#cidade');
    CIDADES.forEach(function (c, i) { var o = document.createElement('option'); o.value = i; o.textContent = c[0]; if (c[0] === lugar.nome) o.selected = true; sel.appendChild(o); });
    // lugar fora da lista (GPS): aparece no alto, escolhido, para a lista não mostrar outra cidade
    if (!CIDADES.some(function (c) { return c[0] === lugar.nome; })) { var o0 = document.createElement('option'); o0.value = ''; o0.textContent = nomeLugar(lugar.nome); o0.selected = true; sel.insertBefore(o0, sel.firstChild); }
    sel.addEventListener('change', function () { var c = CIDADES[sel.value]; if (c) poeLugar({ nome: c[0], lat: c[1], lon: c[2] }); });
    $('#bt-gps').addEventListener('click', function () {
      if (!navigator.geolocation) return;
      $('#bt-gps').textContent = EN ? 'Locating…' : 'Localizando…';
      navigator.geolocation.getCurrentPosition(function (p) {
        poeLugar({ nome: 'Minha localização', lat: +p.coords.latitude.toFixed(3), lon: +p.coords.longitude.toFixed(3) }); $('#bt-gps').textContent = EN ? 'Use my location' : 'Usar minha localização';
      }, function () { $('#bt-gps').textContent = EN ? 'Location denied' : 'Localização negada'; }, { timeout: 10000 });
    });
    $('#lugar-nome').textContent = nomeLugar(lugar.nome);
    desenha(); cartaEFrase();
    setInterval(desenha, 1000);
  }
  if (document.readyState !== 'loading') inicia(); else document.addEventListener('DOMContentLoaded', inicia);
})();
