/* Liber Resh: lugar, horários, alarme (.ics para o calendário do celular) e avisos do navegador.
   Usado pela página inicial (assets/hoje.js), por agora.html e por ritual-resh.html.
   Precisa de window.ThelemaCalc (assets/thelema-calc.js). O lugar fica em localStorage "thelema.lugar",
   o mesmo para todas as páginas; o alarme em "thelema.resh.alarme".
   No app (Android e iPhone) o alarme vira aviso do próprio celular, agendado para os próximos dias. */
(function () {
  'use strict';
  var K = window.ThelemaCalc;
  var CAP = window.Capacitor, APP = !!(CAP && CAP.isNativePlatform && CAP.isNativePlatform());
  var LN = APP ? (CAP.Plugins.LocalNotifications || CAP.registerPlugin('LocalNotifications')) : null;
  var ANDROID = APP && CAP.getPlatform() === 'android';
  var DIAS_APP = ANDROID ? 30 : 14;   // o iPhone guarda no máximo 64 avisos agendados
  var CIDADES = [
    ['Aracaju (SE)', -10.9472, -37.0731], ['Belém (PA)', -1.4558, -48.4902], ['Belo Horizonte (MG)', -19.9167, -43.9345], ['Boa Vista (RR)', 2.8235, -60.6758],
    ['Brasília (DF)', -15.7939, -47.8828], ['Campo Grande (MS)', -20.4697, -54.6201], ['Cuiabá (MT)', -15.6014, -56.0979], ['Curitiba (PR)', -25.4284, -49.2733],
    ['Florianópolis (SC)', -27.5954, -48.5480], ['Fortaleza (CE)', -3.7319, -38.5267], ['Goiânia (GO)', -16.6869, -49.2648], ['João Pessoa (PB)', -7.1195, -34.8450],
    ['Macapá (AP)', 0.0349, -51.0694], ['Maceió (AL)', -9.6658, -35.7353], ['Manaus (AM)', -3.1190, -60.0217], ['Natal (RN)', -5.7945, -35.2110],
    ['Palmas (TO)', -10.2491, -48.3243], ['Porto Alegre (RS)', -30.0346, -51.2177], ['Porto Velho (RO)', -8.7612, -63.9004], ['Recife (PE)', -8.0476, -34.8770],
    ['Rio Branco (AC)', -9.9747, -67.8243], ['Rio de Janeiro (RJ)', -22.9068, -43.1729], ['Salvador (BA)', -12.9714, -38.5014], ['São Luís (MA)', -2.5307, -44.3068],
    ['São Paulo (SP)', -23.5505, -46.6333], ['Teresina (PI)', -5.0920, -42.8038], ['Vitória (ES)', -20.3155, -40.3128],
    ['Campinas (SP)', -22.9099, -47.0626], ['Santos (SP)', -23.9608, -46.3336], ['Ribeirão Preto (SP)', -21.1775, -47.8103], ['Sorocaba (SP)', -23.5015, -47.4526],
    ['São José dos Campos (SP)', -23.1896, -45.8841], ['Niterói (RJ)', -22.8832, -43.1034], ['Petrópolis (RJ)', -22.5050, -43.1786], ['Juiz de Fora (MG)', -21.7642, -43.3503],
    ['Uberlândia (MG)', -18.9186, -48.2772], ['Londrina (PR)', -23.3045, -51.1696], ['Joinville (SC)', -26.3045, -48.8487], ['Caxias do Sul (RS)', -29.1678, -51.1794],
    ['Pelotas (RS)', -31.7654, -52.3376], ['Feira de Santana (BA)', -12.2664, -38.9663], ['Campina Grande (PB)', -7.2307, -35.8817], ['Juazeiro do Norte (CE)', -7.2131, -39.3151],
    ['Lisboa (Portugal)', 38.7223, -9.1393], ['Porto (Portugal)', 41.1579, -8.6291]
  ];
  var PADRAO = { nome: 'São Paulo (SP)', lat: -23.5505, lon: -46.6333 };
  var ADOR = [
    { id: 'Ra', quando: 'ao nascer do Sol', dir: 'Leste', curto: 'nascer do Sol' },
    { id: 'Ahathoor', quando: 'ao meio-dia', dir: 'Sul', curto: 'meio-dia' },
    { id: 'Tum', quando: 'ao pôr do Sol', dir: 'Oeste', curto: 'pôr do Sol' },
    { id: 'Khephra', quando: 'à meia-noite', dir: 'Norte', curto: 'meia-noite' }
  ];
  var ANTES = [[0, 'na hora'], [5, '5 min antes'], [10, '10 min antes'], [15, '15 min antes'], [30, '30 min antes']];

  function ler(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }
  function grava(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* sem armazenamento: vale só nesta visita */ } }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (m) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]; }); }
  function hhmm(ms) { return new Date(ms).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }); }
  function dura(ms) { var m = Math.max(0, Math.round(ms / 60000)); return m >= 60 ? Math.floor(m / 60) + ' h ' + (m % 60) + ' min' : m + ' min'; }

  /* ---------- lugar ---------- */
  var lugarAtual = null;
  function lugar() {
    if (lugarAtual) return lugarAtual;
    var l = ler('thelema.lugar');
    lugarAtual = l && isFinite(l.lat) && isFinite(l.lon) ? l : PADRAO;
    return lugarAtual;
  }
  function poeLugar(l) {
    lugarAtual = l; grava('thelema.lugar', l);
    try { window.dispatchEvent(new CustomEvent('thelema-lugar', { detail: l })); } catch (e) { /* navegador antigo */ }
  }
  window.addEventListener('storage', function (e) {
    if (e.key === 'thelema.lugar') { lugarAtual = null; try { window.dispatchEvent(new CustomEvent('thelema-lugar', { detail: lugar() })); } catch (x) { /* ok */ } }
  });
  function normal(s) { return String(s).toLowerCase().normalize ? s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '') : s.toLowerCase(); }

  // "Horários para São Paulo (SP) · trocar": abre a busca de cidade e o botão do GPS
  var nLugar = 0;
  function lugarUI(el, opcoes) {
    opcoes = opcoes || {};
    var id = 'rl' + (++nLugar);
    el.classList.add('resh-lugar');
    el.innerHTML = '<p class="resh-lugar-linha">' + esc(opcoes.prefixo || 'Horários para') + ' <b data-nome></b> · <button type="button" class="resh-link" aria-expanded="false" aria-controls="' + id + '">trocar o lugar</button></p>' +
      '<div class="resh-lugar-form" id="' + id + '" hidden>' +
      '<label for="' + id + 'c">Procure a sua cidade</label>' +
      '<div class="resh-lugar-busca"><input id="' + id + 'c" type="search" list="' + id + 'l" autocomplete="off" placeholder="Digite: Recife, Curitiba…"><button type="button" class="resh-bt" data-ok>Usar esta</button></div>' +
      '<datalist id="' + id + 'l">' + CIDADES.map(function (c) { return '<option value="' + esc(c[0]) + '">'; }).join('') + '</datalist>' +
      '<p class="resh-ou">ou</p><button type="button" class="resh-bt" data-gps>📍 Usar minha localização</button>' +
      '<p class="resh-msg" aria-live="polite"></p>' +
      '<p class="resh-nota">A sua cidade não está na lista? Use a localização do celular. Ela fica só neste aparelho.</p></div>';
    var nome = el.querySelector('[data-nome]'), bt = el.querySelector('.resh-link'), form = el.querySelector('.resh-lugar-form'),
      inp = el.querySelector('input'), msg = el.querySelector('.resh-msg'), gps = el.querySelector('[data-gps]');
    function mostra() { nome.textContent = lugar().nome; }
    function fecha(txt) { form.hidden = true; bt.setAttribute('aria-expanded', 'false'); msg.textContent = ''; if (txt) { bt.textContent = 'trocar o lugar'; } }
    bt.addEventListener('click', function () { var abre = form.hidden; form.hidden = !abre; bt.setAttribute('aria-expanded', abre ? 'true' : 'false'); if (abre) inp.focus(); });
    function escolhe() {
      var q = normal(inp.value.trim()); if (!q) { msg.textContent = 'Digite o nome da cidade.'; return; }
      var c = CIDADES.filter(function (c) { return normal(c[0]) === q; })[0] || CIDADES.filter(function (c) { return normal(c[0]).indexOf(q) === 0; })[0] || CIDADES.filter(function (c) { return normal(c[0]).indexOf(q) >= 0; })[0];
      if (!c) { msg.textContent = 'Não achei essa cidade. Tente outra próxima, ou use a localização do celular.'; return; }
      poeLugar({ nome: c[0], lat: c[1], lon: c[2] }); inp.value = ''; fecha(1);
    }
    el.querySelector('[data-ok]').addEventListener('click', escolhe);
    inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); escolhe(); } });
    inp.addEventListener('change', function () { if (CIDADES.some(function (c) { return c[0] === inp.value; })) escolhe(); });
    gps.addEventListener('click', function () {
      if (!navigator.geolocation) { msg.textContent = 'Este navegador não dá a localização. Escolha a cidade na lista.'; return; }
      gps.disabled = true; msg.textContent = 'Procurando você…';
      navigator.geolocation.getCurrentPosition(function (p) {
        gps.disabled = false;
        poeLugar({ nome: 'Minha localização', lat: +p.coords.latitude.toFixed(3), lon: +p.coords.longitude.toFixed(3) }); fecha(1);
      }, function () { gps.disabled = false; msg.textContent = 'A localização foi negada ou não respondeu. Escolha a cidade na lista.'; }, { timeout: 12000, maximumAge: 600000 });
    });
    window.addEventListener('thelema-lugar', mostra);
    mostra();
  }

  /* ---------- horários ---------- */
  function horariosDoDia(d) {
    var l = lugar(), h = K.horariosResh(d.getFullYear(), d.getMonth() + 1, d.getDate(), l.lat, l.lon);
    return [h.nascer.estado === 'ok' ? h.nascer.ms : null, h.meioDia, h.por.estado === 'ok' ? h.por.ms : null, h.meiaNoite];
  }
  function dia(d, n) { var x = new Date(d); x.setHours(12, 0, 0, 0); x.setDate(x.getDate() + n); return x; }
  // as próximas adorações a partir de agora, em ordem: [{i, ms}]
  function proximas(agora, dias) {
    var l = [];
    for (var n = -1; n < (dias || 2); n++) horariosDoDia(dia(new Date(agora), n)).forEach(function (ms, i) { if (ms != null) l.push({ i: i, ms: ms }); });
    l.sort(function (a, b) { return a.ms - b.ms; });
    return l.filter(function (x) { return x.ms > agora; });
  }
  // o Sol ao meio-dia fica ao Norte quando a latitude está ao sul do ponto onde ele passa a pino
  function declinacao(ms) { return K && K.noaaSol && K.jdDeMs ? K.noaaSol(K.jdDeMs(ms || Date.now())).decl : 23.44 * Math.sin(2 * Math.PI * (284 + diaDoAno(ms)) / 365); }
  function solMeioDiaAoNorte(lat, ms) { return lat < declinacao(ms); }
  // à meia-noite o Sol está embaixo do horizonte, do lado do polo que se vê: ao Norte na Europa, ao Sul na maior parte do Brasil
  function solMeiaNoiteAoNorte(lat, ms) { return lat + declinacao(ms) > 0; }
  function diaDoAno(ms) { var d = new Date(ms || Date.now()); return Math.floor((d - new Date(d.getFullYear(), 0, 0)) / 864e5); }

  /* ---------- alarme ---------- */
  function pref() {
    var p = ler('thelema.resh.alarme') || {};
    if (!p.quais) p.quais = { Ra: true, Ahathoor: true, Tum: true, Khephra: false };
    if (p.antes == null) p.antes = 10;
    return p;
  }
  function poePref(p) { grava('thelema.resh.alarme', p); try { window.dispatchEvent(new CustomEvent('thelema-resh-alarme', { detail: p })); } catch (e) { /* ok */ } }

  function icsData(ms) { return new Date(ms).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, ''); }
  function icsTexto(s) { return String(s).replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n'); }
  function dobra(linha) {   // RFC 5545: linhas de no máximo 75 octetos, continuação começa com espaço
    var out = [], atual = '', bytes = 0;
    for (var i = 0; i < linha.length; i++) {
      var ch = linha[i], cp = linha.codePointAt(i); if (cp > 0xffff) { ch = linha.substr(i, 2); i++; }
      var b = unescape(encodeURIComponent(ch)).length;
      if (bytes + b > (out.length ? 74 : 75)) {
        // não separa uma sequência de escape (\n, \,) entre duas linhas
        var resto = atual.slice(-1) === '\\' ? '\\' : '';
        out.push(resto ? atual.slice(0, -1) : atual); atual = resto; bytes = resto.length;
      }
      atual += ch; bytes += b;
    }
    out.push(atual);
    return out.join('\r\n ');
  }
  var TEXTO = [
    'Voltado para o Leste: Salve a Ti, que és Ra em Teu nascer...',
    'Voltado para o Sul: Salve a Ti, que és Ahathoor em Teu triunfar...',
    'Voltado para o Oeste: Salve a Ti, que és Tum em Teu ocaso...',
    'Voltado para o Norte: Salve a ti, que és Khephra em Teu ocultar-se...'
  ];
  function geraIcs(p, agora, dias) {
    p = p || pref(); agora = agora || Date.now(); dias = dias || 30;
    var l = lugar(), carimbo = icsData(agora), url = 'https://thelema.wiki/ritual-resh.html';
    var linhas = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//thelema.wiki//Liber Resh//PT-BR', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH',
      'X-WR-CALNAME:Liber Resh', 'X-WR-CALDESC:' + icsTexto('As quatro adorações do Sol, para ' + l.nome)];
    var n = 0;
    for (var k = 0; k < dias; k++) {
      horariosDoDia(dia(new Date(agora), k)).forEach(function (ms, i) {
        var a = ADOR[i];
        if (ms == null || !p.quais[a.id] || ms < agora) return;
        n++;
        linhas.push('BEGIN:VEVENT', 'UID:resh-' + a.id.toLowerCase() + '-' + icsData(ms) + '-' + Math.round(l.lat * 100) + '_' + Math.round(l.lon * 100) + '@thelema.wiki',
          'DTSTAMP:' + carimbo, 'DTSTART:' + icsData(ms), 'DURATION:PT5M',
          'SUMMARY:' + icsTexto('Liber Resh: ' + a.id + ' (' + a.curto + ')'),
          'DESCRIPTION:' + icsTexto(TEXTO[i] + '\nCalculado para ' + l.nome + '.\nPasso a passo: ' + url),
          'LOCATION:' + icsTexto(l.nome), 'URL:' + url, 'TRANSP:TRANSPARENT',
          'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + icsTexto('Liber Resh: ' + a.id + ', ' + a.quando + ', voltado para o ' + a.dir),
          'TRIGGER:' + (p.antes ? '-PT' + p.antes + 'M' : 'PT0M'), 'END:VALARM', 'END:VEVENT');
      });
    }
    linhas.push('END:VCALENDAR');
    return { texto: linhas.map(dobra).join('\r\n') + '\r\n', eventos: n };
  }
  function baixaIcs(p) {
    var r = geraIcs(p);
    if (!r.eventos) return 0;
    var blob = new Blob([r.texto], { type: 'text/calendar;charset=utf-8' }), a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = 'liber-resh.ics';
    document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 4000);
    return r.eventos;
  }

  /* ---------- avisos do navegador (só com a página aberta) ---------- */
  var avisados = {};
  function podeNotificar() { return 'Notification' in window; }
  function verifica() {
    var p = pref();
    if (!p.notif || !podeNotificar() || Notification.permission !== 'granted') return;
    var agora = Date.now();
    proximas(agora - 120000, 2).forEach(function (x) {
      var a = ADOR[x.i]; if (!p.quais[a.id]) return;
      var alvo = x.ms - p.antes * 60000, chave = a.id + x.ms;
      if (agora >= alvo && agora < alvo + 120000 && !avisados[chave]) {
        avisados[chave] = 1;
        try {
          new Notification('Liber Resh: ' + a.id, { body: (p.antes ? 'Daqui a ' + p.antes + ' min, ' : 'Agora, ') + a.quando + ' (' + hhmm(x.ms) + '). Fique voltado para o ' + a.dir + '.', tag: 'resh-' + chave, icon: 'favicon.ico' });
        } catch (e) { /* alguns celulares só avisam por service worker */ }
      }
    });
  }
  if (K) { setInterval(verifica, 20000); setTimeout(verifica, 1500); }

  /* ---------- avisos agendados no app ---------- */
  var ID0 = 1000;   // os avisos do Resh usam os números 1000 a 1999
  function corpo(a, ms, antes) { return (antes ? 'Daqui a ' + antes + ' min, ' : 'Agora, ') + a.quando + ' (' + hhmm(ms) + '). Fique voltado para o ' + a.dir + '.'; }
  function agendaApp() {
    if (!APP || !K) return Promise.resolve(0);
    var p = pref(), agora = Date.now(), l = lugar(), lista = [];
    if (p.app) {
      for (var k = 0; k < DIAS_APP + 1; k++) {
        horariosDoDia(dia(new Date(agora), k)).forEach(function (ms, i) {
          var a = ADOR[i]; if (ms == null || !p.quais[a.id]) return;
          var alvo = ms - (p.antes || 0) * 60000;
          if (alvo < agora + 30000 || lista.length >= (ANDROID ? 999 : 60)) return;
          lista.push({ id: ID0 + lista.length, title: 'Liber Resh: ' + a.id, body: corpo(a, ms, p.antes),
            schedule: { at: new Date(alvo), allowWhileIdle: true }, channelId: 'resh', smallIcon: 'ic_stat_resh', iconColor: '#B8913A',
            extra: { pagina: 'ritual-resh.html', lugar: l.nome } });
        });
      }
    }
    // sem a permissão de "alarmes e lembretes" o Android avisa com alguns minutos de folga; o painel oferece a permissão
    var exato = ANDROID && LN.checkExactNotificationSetting ? LN.checkExactNotificationSetting().then(function (x) { return x.exact_alarm === 'granted'; }, function () { return false; }) : Promise.resolve(true);
    return exato.then(function (ok) {
      lista.forEach(function (n) { n.isExactNotification = ok; });
      return LN.getPending();
    }).then(function (r) {
      var velhos = (r.notifications || []).filter(function (n) { return n.id >= ID0 && n.id < ID0 + 1000; }).map(function (n) { return { id: n.id }; });
      return velhos.length ? LN.cancel({ notifications: velhos }) : null;
    }).then(function () {
      if (!lista.length) return;
      return (ANDROID ? LN.createChannel({ id: 'resh', name: 'Liber Resh', description: 'As quatro adorações do Sol', importance: 5, visibility: 1, vibration: true }).catch(function () {}) : Promise.resolve())
        .then(function () { return LN.schedule({ notifications: lista }); });
    }).then(function () {
      grava('thelema.resh.agendado', Date.now());
      return lista.length ? { n: lista.length, ate: lista[lista.length - 1].schedule.at } : 0;
    });
  }
  if (APP) window.addEventListener('thelema-lugar', function () { if (pref().app) agendaApp(); });

  /* ---------- o painel do alarme ---------- */
  function alarmeUI(el) {
    if (APP) return alarmeAppUI(el);
    var p = pref(), grupo = 'resh-antes-' + (++nLugar);   // um nome só: os cinco botões formam um grupo
    el.classList.add('resh-alarme');
    el.innerHTML =
      '<fieldset><legend>Quais adorações</legend><div class="resh-quais">' +
      ADOR.map(function (a) { return '<label><input type="checkbox" value="' + a.id + '"' + (p.quais[a.id] ? ' checked' : '') + '><span><b>' + a.id + '</b> ' + a.quando + '</span></label>'; }).join('') +
      '</div></fieldset>' +
      '<fieldset><legend>Quando avisar</legend><div class="resh-antes">' +
      ANTES.map(function (x) { return '<label><input type="radio" name="' + grupo + '" value="' + x[0] + '"' + (+p.antes === x[0] ? ' checked' : '') + '><span>' + x[1] + '</span></label>'; }).join('') +
      '</div></fieldset>' +
      '<div class="resh-modo"><h3>No calendário do celular</h3>' +
      '<p>Baixe um arquivo com os horários dos próximos 30 dias. Abra o arquivo e o celular põe tudo na agenda, com o aviso. Funciona no Android (Google Agenda) e no iPhone.</p>' +
      '<button type="button" class="resh-bt resh-bt-forte" data-ics>📅 Adicionar ao calendário do celular</button>' +
      '<p class="resh-nota">Depois de 30 dias, baixe de novo: o nascer e o pôr do Sol mudam de horário todo dia.</p><p class="resh-msg" data-msg-ics aria-live="polite"></p></div>' +
      '<div class="resh-modo"><h3>Neste navegador</h3>' +
      '<p>O navegador avisa na hora certa, mas <b>só enquanto uma página deste site estiver aberta</b>. Para um aviso que sempre chega, use o calendário.</p>' +
      '<button type="button" class="resh-bt" data-notif></button><p class="resh-msg" data-msg-notif aria-live="polite"></p></div>';
    var msgI = el.querySelector('[data-msg-ics]'), msgN = el.querySelector('[data-msg-notif]'), btN = el.querySelector('[data-notif]');
    function salva() {
      var q = {}; Array.prototype.forEach.call(el.querySelectorAll('input[type=checkbox]'), function (c) { q[c.value] = c.checked; });
      var r = el.querySelector('input[type=radio]:checked');
      p = pref(); p.quais = q; p.antes = r ? +r.value : 10; poePref(p); estadoN();
    }
    Array.prototype.forEach.call(el.querySelectorAll('input'), function (i) { i.addEventListener('change', salva); });
    el.querySelector('[data-ics]').addEventListener('click', function () {
      salva();
      var n = baixaIcs(pref());
      msgI.textContent = n ? 'Pronto: ' + n + ' horários para ' + lugar().nome + '. Abra o arquivo “liber-resh.ics” que baixou.' : 'Marque pelo menos uma adoração.';
    });
    function estadoN() {
      p = pref();
      if (!podeNotificar()) { btN.textContent = 'Este navegador não tem avisos'; btN.disabled = true; return; }
      if (Notification.permission === 'denied') { btN.textContent = 'Avisos bloqueados'; btN.disabled = true; msgN.textContent = 'O navegador bloqueou os avisos deste site. Para mudar, abra as configurações do site no navegador.'; return; }
      btN.disabled = false;
      var ligado = p.notif && Notification.permission === 'granted';
      btN.textContent = ligado ? '🔔 Avisos ligados: desligar' : '🔕 Ligar os avisos neste navegador';
      btN.setAttribute('aria-pressed', ligado ? 'true' : 'false');
    }
    btN.addEventListener('click', function () {
      p = pref();
      if (p.notif && Notification.permission === 'granted') { p.notif = false; poePref(p); msgN.textContent = 'Avisos desligados.'; estadoN(); return; }
      function liga() {
        // um aviso de teste: o Chrome do Android não deixa um site aberto criar avisos assim, e aí é melhor dizer logo
        try { new Notification('Liber Resh', { body: 'Os avisos estão ligados.', tag: 'resh-teste' }); }
        catch (e) { msgN.textContent = 'Este navegador não mostra avisos de um site aberto (é o caso do Chrome no Android). Use o calendário do celular, acima.'; btN.disabled = true; btN.textContent = 'Avisos indisponíveis aqui'; return; }
        p = pref(); p.notif = true; poePref(p); msgN.textContent = 'Avisos ligados. Deixe esta aba aberta.'; estadoN(); verifica();
      }
      if (Notification.permission === 'granted') { liga(); return; }
      msgN.textContent = 'O navegador vai perguntar se pode avisar. Toque em “Permitir”.';
      var r = Notification.requestPermission(function (x) { if (x === 'granted') liga(); else estadoN(); });
      if (r && r.then) r.then(function (x) { if (x === 'granted') liga(); else { msgN.textContent = 'Sem permissão, o navegador não pode avisar. O calendário funciona do mesmo jeito.'; estadoN(); } });
    });
    estadoN();
  }

  function alarmeAppUI(el) {
    var p = pref(), grupo = 'resh-antes-' + (++nLugar);
    el.classList.add('resh-alarme');
    el.innerHTML =
      '<fieldset><legend>Quais adorações</legend><div class="resh-quais">' +
      ADOR.map(function (a) { return '<label><input type="checkbox" value="' + a.id + '"' + (p.quais[a.id] ? ' checked' : '') + '><span><b>' + a.id + '</b> ' + a.quando + '</span></label>'; }).join('') +
      '</div></fieldset>' +
      '<fieldset><legend>Quando avisar</legend><div class="resh-antes">' +
      ANTES.map(function (x) { return '<label><input type="radio" name="' + grupo + '" value="' + x[0] + '"' + (+p.antes === x[0] ? ' checked' : '') + '><span>' + x[1] + '</span></label>'; }).join('') +
      '</div></fieldset>' +
      '<div class="resh-modo"><h3>Alarme neste celular</h3>' +
      '<p>O celular avisa na hora de cada adoração, mesmo com o app fechado. Os horários são da sua cidade, e o app refaz a conta sempre que você abre.</p>' +
      '<button type="button" class="resh-bt resh-bt-forte" data-app></button><p class="resh-msg" data-msg-app aria-live="polite"></p>' +
      '<p class="resh-nota" data-exato hidden>Para avisar no minuto certo, o Android pede uma permissão a mais. <button type="button" class="resh-link" data-exato-bt>Dar a permissão</button></p></div>';
    var bt = el.querySelector('[data-app]'), msg = el.querySelector('[data-msg-app]'), exato = el.querySelector('[data-exato]');
    function data(d) { return new Date(d).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }); }
    function agenda() {
      return agendaApp().then(function (r) {
        msg.textContent = r ? 'Pronto: ' + r.n + ' avisos para ' + lugar().nome + ', até ' + data(r.ate) + '.' : (pref().app ? 'Marque pelo menos uma adoração.' : '');
        if (ANDROID && pref().app && LN.checkExactNotificationSetting) LN.checkExactNotificationSetting().then(function (x) { exato.hidden = x.exact_alarm === 'granted'; }).catch(function () {});
      }).catch(function () { msg.textContent = 'Não deu para agendar os avisos. Tente de novo.'; });
    }
    function estado() {
      var ligado = !!pref().app;
      bt.textContent = ligado ? '🔔 Alarme ligado: desligar' : '🔕 Ligar o alarme do Resh';
      bt.setAttribute('aria-pressed', ligado ? 'true' : 'false');
      bt.classList.toggle('resh-bt-forte', !ligado);   // ligado: botão claro, como o dos avisos do navegador
      if (!ligado) exato.hidden = true;
    }
    function salva() {
      var q = {}; Array.prototype.forEach.call(el.querySelectorAll('input[type=checkbox]'), function (c) { q[c.value] = c.checked; });
      var r = el.querySelector('input[type=radio]:checked');
      p = pref(); p.quais = q; p.antes = r ? +r.value : 10; poePref(p);
      if (p.app) agenda();
    }
    Array.prototype.forEach.call(el.querySelectorAll('input'), function (i) { i.addEventListener('change', salva); });
    bt.addEventListener('click', function () {
      p = pref();
      if (p.app) { p.app = false; poePref(p); estado(); agendaApp().then(function () { msg.textContent = 'Alarme desligado.'; }); return; }
      LN.requestPermissions().then(function (r) {
        if (r.display !== 'granted') { msg.textContent = 'Sem permissão, o celular não pode avisar. Para mudar, abra Configurações > Apps > Thelema Wiki > Notificações.'; return; }
        p = pref(); p.app = true; poePref(p); estado(); agenda();
      });
    });
    el.querySelector('[data-exato-bt]').addEventListener('click', function () {
      LN.changeExactNotificationSetting().then(function () { agenda(); }).catch(function () {});
    });
    estado();
    if (p.app) agenda();
  }

  window.ReshAlarme = {
    CIDADES: CIDADES, ADOR: ADOR, lugar: lugar, poeLugar: poeLugar, lugarUI: lugarUI, alarmeUI: alarmeUI,
    horariosDoDia: horariosDoDia, proximas: proximas, solMeioDiaAoNorte: solMeioDiaAoNorte, solMeiaNoiteAoNorte: solMeiaNoiteAoNorte, declinacao: declinacao, geraIcs: geraIcs, baixaIcs: baixaIcs,
    pref: pref, hhmm: hhmm, dura: dura, esc: esc, agendaApp: agendaApp, app: APP
  };
})();
