/* Painel do dia mágico: hora planetária, Lua, Sol, data thelêmica, Resh, carta e frase do dia.
   Usa window.ThelemaCalc (assets/thelema-calc.js) e window.THOTH. Horários no fuso do aparelho. */
(function () {
  'use strict';
  var $ = function (s) { return document.querySelector(s); };
  var K = window.ThelemaCalc;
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

  function hhmm(ms) { return new Date(ms).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }); }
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
      if (h.nascer.estado === 'ok') lista.push(['Ra (nascer do Sol)', h.nascer.ms]);
      lista.push(['Ahathoor (meio-dia)', h.meioDia]);
      if (h.por.estado === 'ok') lista.push(['Tum (pôr do Sol)', h.por.ms]);
      lista.push(['Khephra (meia-noite)', h.meiaNoite]);
    });
    lista.sort(function (a, b) { return a[1] - b[1]; });
    return lista.filter(function (x) { return x[1] > agora; })[0];
  }

  function desenha() {
    var agora = Date.now(), d = new Date(agora);
    var jde = K.jdeDeMs(agora), lSol = K.longitudeSol(jde), lLua = K.longitudeLua(jde);
    var sol = K.posicaoZodiaco(lSol), lua = K.posicaoZodiaco(lLua), dt = K.dataThelemica(agora, d.getDay());
    $('#relogio').textContent = d.toLocaleTimeString('pt-BR');
    $('#data-civil').textContent = d.toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
    $('#data-thelemica').textContent = dt.texto;
    $('#sol').innerHTML = '<b>' + sol.simbolo + ' ' + sol.grau + '° ' + sol.pt + '</b><span>' + sol.minuto + '′ · o Sol do ano</span>';
    var f = fase(lSol, lLua);
    $('#lua').innerHTML = '<b>' + lua.simbolo + ' ' + lua.grau + '° ' + lua.pt + '</b><span>' + f.nome + ' · ' + f.luz + '% iluminada</span>';
    $('#lua-disco').innerHTML = luaSvg(f.luz / 100, f.crescendo, lugar.lat < 0);

    var hp = horasPlanetarias(agora);
    if (hp) {
      var atual = hp.horas.filter(function (h) { return agora >= h.ini && agora < h.fim; })[0] || hp.horas[0];
      var P = PLANETA[atual.planeta], R = PLANETA[hp.regente];
      $('#hora-simbolo').textContent = P.s; $('#hora-simbolo').style.color = P.cor;
      $('#hora-nome').textContent = 'Hora de ' + atual.planeta;
      $('#hora-info').textContent = (atual.diurna ? atual.n + 'ª hora do dia' : (atual.n - 12) + 'ª hora da noite') + ' · ' + hhmm(atual.ini) + '–' + hhmm(atual.fim) + ' · termina em ' + dura(atual.fim - agora);
      $('#hora-bom').textContent = 'Planeta que rege esta hora: ' + atual.planeta + '. Boa para: ' + P.bom + '.';
      $('#dia-regente').innerHTML = R.s + ' Dia de <b>' + hp.regente + '</b> (o dia mágico vai do nascer ao próximo nascer do Sol)';
      var prog = (agora - atual.ini) / (atual.fim - atual.ini);
      $('#hora-barra').style.setProperty('--p', Math.min(1, Math.max(0, prog)));
      var tb = $('#tabela-horas');
      if (tb.dataset.chave !== String(hp.nascer)) {
        tb.dataset.chave = String(hp.nascer);
        tb.innerHTML = hp.horas.map(function (h) {
          return '<li data-ini="' + h.ini + '" data-fim="' + h.fim + '" class="' + (h.diurna ? 'dia' : 'noite') + '"><span class="ph-s" style="color:' + PLANETA[h.planeta].cor + '">' + PLANETA[h.planeta].s + '</span><span>' + h.planeta + '</span><time>' + hhmm(h.ini) + '</time></li>';
        }).join('');
      }
      Array.prototype.forEach.call(tb.children, function (li) { li.classList.toggle('agora', agora >= +li.dataset.ini && agora < +li.dataset.fim); });
    } else {
      $('#hora-nome').textContent = 'Sem horas planetárias hoje (o Sol não nasce ou não se põe neste lugar)';
    }

    var r = proximoResh(agora);
    if (r) { $('#resh-nome').textContent = r[0]; $('#resh-hora').textContent = hhmm(r[1]) + ' · em ' + dura(r[1] - agora); }
  }

  function cartaEFrase() {
    var C = window.THOTH || [];
    if (C.length) {
      var c = C[hashDia() % C.length];
      var svg = window.OraculoThoth ? window.OraculoThoth.emblema(c) : '';
      // pintura da carta (img/thoth/), com o emblema próprio de reserva
      svg = '<img src="img/thoth/' + c.id + '.jpg" alt="' + c.nome + '" style="width:100%;border-radius:8px;display:block" onerror="this.outerHTML=decodeURIComponent(this.dataset.alt)" data-alt="' + encodeURIComponent(svg) + '">';
      $('#carta-dia').innerHTML = '<div class="carta" style="max-width:120px">' + svg + '</div><div><span class="passo-num">' + (c.titulo || '') + '</span><h3 style="margin:.2em 0">' + c.nome + '</h3><p>' + c.leitura + '</p><a class="botao peq" href="oraculo.html">Fazer uma tiragem →</a></div>';
    }
    fetch('assets/frases-crowley.json').then(function (x) { return x.json(); }).then(function (dd) {
      var F = dd.frases.filter(function (f) { return f.tamanho !== 'longa'; }), f = F[hashDia() % F.length];
      $('#frase-dia').innerHTML = '<q>' + f.pt + '</q><cite>' + [f.obra, f.local].filter(Boolean).join(' · ') + '</cite>';
    }).catch(function () {});
  }

  function poeLugar(l) {
    lugar = l;
    if (window.ReshAlarme) window.ReshAlarme.poeLugar(l); else { try { localStorage.setItem('thelema.lugar', JSON.stringify(l)); } catch (e) { /* ok */ } }
    $('#lugar-nome').textContent = l.nome;
    $('#tabela-horas').dataset.chave = ''; desenha();
  }
  function inicia() {
    if (!K) return;
    var sel = $('#cidade');
    CIDADES.forEach(function (c, i) { var o = document.createElement('option'); o.value = i; o.textContent = c[0]; if (c[0] === lugar.nome) o.selected = true; sel.appendChild(o); });
    // lugar fora da lista (GPS): aparece no alto, escolhido, para a lista não mostrar outra cidade
    if (!CIDADES.some(function (c) { return c[0] === lugar.nome; })) { var o0 = document.createElement('option'); o0.value = ''; o0.textContent = lugar.nome; o0.selected = true; sel.insertBefore(o0, sel.firstChild); }
    sel.addEventListener('change', function () { var c = CIDADES[sel.value]; if (c) poeLugar({ nome: c[0], lat: c[1], lon: c[2] }); });
    $('#bt-gps').addEventListener('click', function () {
      if (!navigator.geolocation) return;
      $('#bt-gps').textContent = 'Localizando…';
      navigator.geolocation.getCurrentPosition(function (p) {
        poeLugar({ nome: 'Minha localização', lat: +p.coords.latitude.toFixed(3), lon: +p.coords.longitude.toFixed(3) }); $('#bt-gps').textContent = 'Usar minha localização';
      }, function () { $('#bt-gps').textContent = 'Localização negada'; }, { timeout: 10000 });
    });
    $('#lugar-nome').textContent = lugar.nome;
    desenha(); cartaEFrase();
    setInterval(desenha, 1000);
  }
  if (document.readyState !== 'loading') inicia(); else document.addEventListener('DOMContentLoaded', inicia);
})();
