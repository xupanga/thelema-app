/* Liber Resh: lugar, horários, a agenda para assinar (Google Agenda, iPhone, Outlook) e avisos do navegador.
   A agenda vem de cloudflare/functions/agenda/resh: o endereço leva o lugar e as escolhas, e os horários se refazem sozinhos.
   Usado pela página inicial (assets/hoje.js), por agora.html e por ritual-resh.html.
   Precisa de window.ThelemaCalc (assets/thelema-calc.js). O lugar fica em localStorage "thelema.lugar",
   o mesmo para todas as páginas; o alarme em "thelema.resh.alarme".
   No app (Android e iPhone) o alarme vira aviso do próprio celular, agendado para os próximos dias. */
(function () {
  'use strict';
  var K = window.ThelemaCalc;
  var EN = !/^pt/i.test(document.documentElement.lang), LOC = EN ? (window.LOC_SITE || 'en-US') : 'pt-BR';
  var MINHA = 'Minha localização';   // o nome guardado (o mesmo nas duas línguas); na tela vira T.minha
  var T = EN ? {
    horariosPara: 'Times for', trocar: 'change city', procure: 'Find your city', digite: 'Type: Recife, Curitiba…', usarEsta: 'Use this one', ou: 'or',
    usarMinha: '📍 Use my location', naoLista: 'Your city is not on the list? Use your phone’s location. It stays only on this device.',
    digiteNome: 'Type the name of the city.', naoAchei: 'I couldn’t find that city. Try a nearby one, or use your phone’s location.',
    semGeo: 'This browser does not give your location. Pick the city from the list.', procurando: 'Looking for you…',
    geoNegada: 'Location was denied or did not respond. Pick the city from the list.', minha: 'My location', suaLoc: 'your location',
    daqui: function (n) { return 'In ' + n + ' min, '; }, agora: 'Now, ', fique: function (d) { return 'Face ' + d + '.'; },
    canal: 'The four adorations of the Sun',
    quais: 'Which adorations', quando: 'When to remind you', naAgenda: 'In your calendar',
    agendaP: 'The times for your city go into your calendar. Every day, or just one?', quantos: 'How many days to add to the calendar',
    todos: 'Every day', todosS: 'the calendar updates itself', um: 'Just one day', umS: 'you pick the date',
    mudam: 'The times change a little every day, and the calendar updates itself.', google: '📅 Add to Google Calendar',
    iphone1: 'Have an iPhone or use Outlook? ', iphone2: 'Add to the iPhone or Outlook calendar',
    gNota: 'In Google Calendar, you turn on the reminder before the time in the “Liber Resh” calendar itself, under Settings, Notifications.',
    trocou: 'Changed city or choices? Add it again and delete the old calendar.', gpsNota: 'With your phone’s location, the calendar carries only the region, not the address.',
    qualDia: 'Which day', hoje: 'Today', amanha: 'Tomorrow', dataPh: 'mm/dd/yyyy', outroDia: 'Another day (month, day and year)',
    toque: 'Tap each adoration to add it to Google Calendar:',
    cadaBt1: 'Each button opens Google Calendar with the right time for ', cadaBt2: '. There, tap Save. You choose the reminder before the time right there.',
    neste: 'In this browser', nesteP: 'The browser reminds you at the right time, but <b>only while a page of this site is open</b>. For a reminder that always arrives, use the calendar, above.',
    marque: 'Check at least one adoration.', dataNao: 'That date does not exist. Check the month and the day.', escreva: 'Write the month, the day and the year: 12/25/2026.',
    voltado: function (d) { return 'Facing ' + d + '.'; }, horarioDe: 'Times for ', passoAPasso: 'Step by step: ', pagina: 'en/ritual-resh.html',
    hojeP: ' (today)', amanhaP: ' (tomorrow)', solNao: function (i) { return ': on this day the Sun does not ' + (i === 0 ? 'rise' : 'set') + ' here.'; },
    ja: ', on ', passou: 'already passed', marqueCima: 'Check at least one adoration, up above.',
    semAvisos: 'This browser has no notifications', bloqueados: 'Notifications blocked',
    bloqueadosMsg: 'The browser blocked notifications from this site. To change it, open the site settings in your browser.',
    ligados: '🔔 Notifications on: turn off', ligar: '🔕 Turn on notifications in this browser', desligados: 'Notifications turned off.',
    teste: 'Notifications are on.', naoMostra: 'This browser does not show notifications from an open site (that is the case with Chrome on Android). Use the calendar, above.',
    indisp: 'Notifications not available here', ligadosMsg: 'Notifications on. Keep this tab open.',
    vaiPerguntar: 'The browser will ask if it can notify you. Tap “Allow”.', semPerm: 'Without permission, the browser cannot notify you. The calendar works just the same.',
    alarmeCel: 'Alarm on this phone', alarmeP: 'Your phone reminds you at the time of each adoration, even with the app closed. The times are for your city, and the app redoes the math every time you open it.',
    exato: 'To remind you at the exact minute, Android asks for one more permission. ', darPerm: 'Grant permission',
    pronto: function (n, nome, ate) { return 'Done: ' + n + ' reminders for ' + nome + ', until ' + ate + '.'; },
    naoDeu: 'Could not schedule the reminders. Try again.', alarmeOn: '🔔 Alarm on: turn off', alarmeOff: '🔕 Turn on the Resh alarm',
    alarmeDesl: 'Alarm turned off.', semPermApp: 'Without permission, your phone cannot remind you. To change it, open Settings > Apps > Thelema Wiki > Notifications.'
  } : {
    horariosPara: 'Horários para', trocar: 'trocar a cidade', procure: 'Procure a sua cidade', digite: 'Digite: Recife, Curitiba…', usarEsta: 'Usar esta', ou: 'ou',
    usarMinha: '📍 Usar minha localização', naoLista: 'A sua cidade não está na lista? Use a localização do celular. Ela fica só neste aparelho.',
    digiteNome: 'Digite o nome da cidade.', naoAchei: 'Não achei essa cidade. Tente outra próxima, ou use a localização do celular.',
    semGeo: 'Este navegador não dá a localização. Escolha a cidade na lista.', procurando: 'Procurando você…',
    geoNegada: 'A localização foi negada ou não respondeu. Escolha a cidade na lista.', minha: 'Minha localização', suaLoc: 'a sua localização',
    daqui: function (n) { return 'Daqui a ' + n + ' min, '; }, agora: 'Agora, ', fique: function (d) { return 'Fique voltado para o ' + d + '.'; },
    canal: 'As quatro adorações do Sol',
    quais: 'Quais adorações', quando: 'Quando avisar', naAgenda: 'Na sua agenda',
    agendaP: 'Os horários da sua cidade entram na sua agenda. Quer todos os dias ou só um?', quantos: 'Quantos dias pôr na agenda',
    todos: 'Todos os dias', todosS: 'a agenda se atualiza sozinha', um: 'Só um dia', umS: 'você escolhe a data',
    mudam: 'Os horários mudam um pouco todo dia, e a agenda se atualiza sozinha.', google: '📅 Pôr na Google Agenda',
    iphone1: 'Tem iPhone ou usa o Outlook? ', iphone2: 'Pôr na agenda do iPhone ou do Outlook',
    gNota: 'No Google Agenda, o aviso antes da hora você liga na própria agenda “Liber Resh”, em Configurações, Notificações.',
    trocou: 'Trocou de cidade ou de escolha? Ponha de novo e apague a agenda antiga.', gpsNota: 'Com a localização do celular, a agenda leva só a região, sem o endereço.',
    qualDia: 'Qual dia', hoje: 'Hoje', amanha: 'Amanhã', dataPh: 'dd/mm/aaaa', outroDia: 'Outro dia (dia, mês e ano)',
    toque: 'Toque em cada adoração para pôr na Google Agenda:',
    cadaBt1: 'Cada botão abre a Google Agenda com o horário já certo para ', cadaBt2: '. Lá, toque em Salvar. O aviso antes da hora você escolhe ali mesmo.',
    neste: 'Neste navegador', nesteP: 'O navegador avisa na hora certa, mas <b>só enquanto uma página deste site estiver aberta</b>. Para um aviso que sempre chega, use a agenda, acima.',
    marque: 'Marque pelo menos uma adoração.', dataNao: 'Essa data não existe. Confira o dia e o mês.', escreva: 'Escreva o dia, o mês e o ano: 25/12/2026.',
    voltado: function (d) { return 'Voltado para o ' + d + '.'; }, horarioDe: 'Horário de ', passoAPasso: 'Passo a passo: ', pagina: 'ritual-resh.html',
    hojeP: ' (hoje)', amanhaP: ' (amanhã)', solNao: function (i) { return ': neste dia o Sol não ' + (i === 0 ? 'nasce' : 'se põe') + ' aqui.'; },
    ja: ', já ', passou: 'já passou', marqueCima: 'Marque pelo menos uma adoração, lá em cima.',
    semAvisos: 'Este navegador não tem avisos', bloqueados: 'Avisos bloqueados',
    bloqueadosMsg: 'O navegador bloqueou os avisos deste site. Para mudar, abra as configurações do site no navegador.',
    ligados: '🔔 Avisos ligados: desligar', ligar: '🔕 Ligar os avisos neste navegador', desligados: 'Avisos desligados.',
    teste: 'Os avisos estão ligados.', naoMostra: 'Este navegador não mostra avisos de um site aberto (é o caso do Chrome no Android). Use a agenda, acima.',
    indisp: 'Avisos indisponíveis aqui', ligadosMsg: 'Avisos ligados. Deixe esta aba aberta.',
    vaiPerguntar: 'O navegador vai perguntar se pode avisar. Toque em “Permitir”.', semPerm: 'Sem permissão, o navegador não pode avisar. A agenda funciona do mesmo jeito.',
    alarmeCel: 'Alarme neste celular', alarmeP: 'O celular avisa na hora de cada adoração, mesmo com o app fechado. Os horários são da sua cidade, e o app refaz a conta sempre que você abre.',
    exato: 'Para avisar no minuto certo, o Android pede uma permissão a mais. ', darPerm: 'Dar a permissão',
    pronto: function (n, nome, ate) { return 'Pronto: ' + n + ' avisos para ' + nome + ', até ' + ate + '.'; },
    naoDeu: 'Não deu para agendar os avisos. Tente de novo.', alarmeOn: '🔔 Alarme ligado: desligar', alarmeOff: '🔕 Ligar o alarme do Resh',
    alarmeDesl: 'Alarme desligado.', semPermApp: 'Sem permissão, o celular não pode avisar. Para mudar, abra Configurações > Apps > Thelema Wiki > Notificações.'
  };
  function nomeLugar(l) { return l.nome === MINHA ? T.minha : EN && /\(Portugal\)$/.test(l.nome) ? l.nome.replace('Lisboa', 'Lisbon') : l.nome; }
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
  if (EN) CIDADES.forEach(function (c) { if (c[0] === 'Lisboa (Portugal)') c[0] = 'Lisbon (Portugal)'; });
  var PADRAO = { nome: 'São Paulo (SP)', lat: -23.5505, lon: -46.6333 };
  var ADOR = EN ? [
    { id: 'Ra', quando: 'at sunrise', dir: 'East', curto: 'sunrise' },
    { id: 'Ahathoor', quando: 'at noon', dir: 'South', curto: 'noon' },
    { id: 'Tum', quando: 'at sunset', dir: 'West', curto: 'sunset' },
    { id: 'Khephra', quando: 'at midnight', dir: 'North', curto: 'midnight' }
  ] : [
    { id: 'Ra', quando: 'ao nascer do Sol', dir: 'Leste', curto: 'nascer do Sol' },
    { id: 'Ahathoor', quando: 'ao meio-dia', dir: 'Sul', curto: 'meio-dia' },
    { id: 'Tum', quando: 'ao pôr do Sol', dir: 'Oeste', curto: 'pôr do Sol' },
    { id: 'Khephra', quando: 'à meia-noite', dir: 'Norte', curto: 'meia-noite' }
  ];
  var ANTES = EN ? [[0, 'on time'], [5, '5 min before'], [10, '10 min before'], [15, '15 min before'], [30, '30 min before']]
    : [[0, 'na hora'], [5, '5 min antes'], [10, '10 min antes'], [15, '15 min antes'], [30, '30 min antes']];

  function ler(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }
  function grava(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* sem armazenamento: vale só nesta visita */ } }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (m) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]; }); }
  function hhmm(ms) { return new Date(ms).toLocaleTimeString(LOC, { hour: '2-digit', minute: '2-digit' }); }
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
    // o lugar é um botão de verdade: alfinete + nome da cidade; tocar abre a troca
    el.innerHTML = '<p class="resh-lugar-linha"><span>' + esc(opcoes.prefixo || T.horariosPara) + '</span> <button type="button" class="resh-bt resh-link" aria-expanded="false" aria-controls="' + id + '">' +
      '<svg class="resh-pino" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" aria-hidden="true"><path d="M12 21s-6.5-6.1-6.5-11a6.5 6.5 0 0 1 13 0c0 4.9-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.4"/></svg>' +
      '<b data-nome></b><small>' + T.trocar + '</small></button></p>' +
      '<div class="resh-lugar-form" id="' + id + '" hidden>' +
      '<label for="' + id + 'c">' + T.procure + '</label>' +
      '<div class="resh-lugar-busca"><input id="' + id + 'c" type="search" list="' + id + 'l" autocomplete="off" placeholder="' + T.digite + '"><button type="button" class="resh-bt" data-ok>' + T.usarEsta + '</button></div>' +
      '<datalist id="' + id + 'l">' + CIDADES.map(function (c) { return '<option value="' + esc(c[0]) + '">'; }).join('') + '</datalist>' +
      '<p class="resh-ou">' + T.ou + '</p><button type="button" class="resh-bt" data-gps>' + T.usarMinha + '</button>' +
      '<p class="resh-msg" aria-live="polite"></p>' +
      '<p class="resh-nota">' + T.naoLista + '</p></div>';
    var nome = el.querySelector('[data-nome]'), bt = el.querySelector('.resh-link'), form = el.querySelector('.resh-lugar-form'),
      inp = el.querySelector('input'), msg = el.querySelector('.resh-msg'), gps = el.querySelector('[data-gps]');
    function mostra() { nome.textContent = nomeLugar(lugar()); }
    function fecha(txt) { form.hidden = true; bt.setAttribute('aria-expanded', 'false'); msg.textContent = ''; if (txt) bt.focus(); }
    bt.addEventListener('click', function () { var abre = form.hidden; form.hidden = !abre; bt.setAttribute('aria-expanded', abre ? 'true' : 'false'); if (abre) inp.focus(); });
    function escolhe() {
      var q = normal(inp.value.trim()); if (!q) { msg.textContent = T.digiteNome; return; }
      var c = CIDADES.filter(function (c) { return normal(c[0]) === q; })[0] || CIDADES.filter(function (c) { return normal(c[0]).indexOf(q) === 0; })[0] || CIDADES.filter(function (c) { return normal(c[0]).indexOf(q) >= 0; })[0];
      if (!c) { msg.textContent = T.naoAchei; return; }
      poeLugar({ nome: c[0], lat: c[1], lon: c[2] }); inp.value = ''; fecha(1);
    }
    el.querySelector('[data-ok]').addEventListener('click', escolhe);
    inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); escolhe(); } });
    inp.addEventListener('change', function () { if (CIDADES.some(function (c) { return c[0] === inp.value; })) escolhe(); });
    gps.addEventListener('click', function () {
      if (!navigator.geolocation) { msg.textContent = T.semGeo; return; }
      gps.disabled = true; msg.textContent = T.procurando;
      navigator.geolocation.getCurrentPosition(function (p) {
        gps.disabled = false;
        poeLugar({ nome: MINHA, lat: +p.coords.latitude.toFixed(3), lon: +p.coords.longitude.toFixed(3) }); fecha(1);
      }, function () { gps.disabled = false; msg.textContent = T.geoNegada; }, { timeout: 12000, maximumAge: 600000 });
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

  // a agenda para assinar (cloudflare/functions/agenda/resh): o endereço só tem letras, números, ponto, traço e barra
  var SITE = 'thelema.wiki';
  function agendaEndereco(p) {
    p = p || pref();
    var l = lugar(), quais = ADOR.map(function (a) { return p.quais[a.id] ? a.id.charAt(0).toLowerCase() : ''; }).join('');
    if (!quais) return null;
    var antes = [0, 5, 10, 15, 30].indexOf(+p.antes) >= 0 ? +p.antes : 10;
    var webcal = 'webcal://' + SITE + '/agenda/resh/' + (+l.lat).toFixed(2) + '/' + (+l.lon).toFixed(2) + '/' + quais + '-' + antes + '.ics';
    return { webcal: webcal, https: webcal.replace(/^webcal:/, 'https:'), google: 'https://calendar.google.com/calendar/r?cid=' + encodeURIComponent(webcal) };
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
          new Notification('Liber Resh: ' + a.id, { body: (p.antes ? T.daqui(p.antes) : T.agora) + a.quando + ' (' + hhmm(x.ms) + '). ' + T.fique(a.dir), tag: 'resh-' + chave, icon: 'favicon.ico' });
        } catch (e) { /* alguns celulares só avisam por service worker */ }
      }
    });
  }
  if (K) { setInterval(verifica, 20000); setTimeout(verifica, 1500); }

  /* ---------- avisos agendados no app ---------- */
  var ID0 = 1000;   // os avisos do Resh usam os números 1000 a 1999
  function corpo(a, ms, antes) { return (antes ? T.daqui(antes) : T.agora) + a.quando + ' (' + hhmm(ms) + '). ' + T.fique(a.dir); }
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
      return (ANDROID ? LN.createChannel({ id: 'resh', name: 'Liber Resh', description: T.canal, importance: 5, visibility: 1, vibration: true }).catch(function () {}) : Promise.resolve())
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
      '<fieldset><legend>' + T.quais + '</legend><div class="resh-quais">' +
      ADOR.map(function (a) { return '<label><input type="checkbox" value="' + a.id + '"' + (p.quais[a.id] ? ' checked' : '') + '><span><b>' + a.id + '</b> ' + a.quando + '</span></label>'; }).join('') +
      '</div></fieldset>' +
      '<fieldset><legend>' + T.quando + '</legend><div class="resh-antes">' +
      ANTES.map(function (x) { return '<label><input type="radio" name="' + grupo + '" value="' + x[0] + '"' + (+p.antes === x[0] ? ' checked' : '') + '><span>' + x[1] + '</span></label>'; }).join('') +
      '</div></fieldset>' +
      '<div class="resh-modo"><h3>' + T.naAgenda + '</h3>' +
      '<p>' + T.agendaP + '</p>' +
      '<div class="resh-qual" role="group" aria-label="' + T.quantos + '">' +
      '<button type="button" class="resh-bt" data-qual="todos" aria-pressed="true"><b>' + T.todos + '</b><small>' + T.todosS + '</small></button>' +
      '<button type="button" class="resh-bt" data-qual="um" aria-pressed="false"><b>' + T.um + '</b><small>' + T.umS + '</small></button></div>' +
      '<div class="resh-qual-caixa" data-caixa="todos">' +
      '<p>' + T.mudam + '</p>' +
      '<a class="resh-bt resh-bt-forte" data-google target="_blank" rel="noopener">' + T.google + '</a>' +
      '<p class="resh-nota">' + T.iphone1 + '<a class="resh-link-txt" data-webcal>' + T.iphone2 + '</a>.</p>' +
      '<p class="resh-msg" data-msg-agenda aria-live="polite"></p>' +
      '<p class="resh-nota">' + T.gNota + '</p>' +
      '<p class="resh-nota">' + T.trocou + '</p>' +
      '<p class="resh-nota" data-gps-nota hidden>' + T.gpsNota + '</p></div>' +
      '<div class="resh-qual-caixa" data-caixa="um" hidden>' +
      '<p class="resh-rot" id="' + grupo + '-dia">' + T.qualDia + '</p>' +
      '<div class="resh-dias" role="group" aria-labelledby="' + grupo + '-dia">' +
      '<button type="button" class="resh-bt" data-dia="0" aria-pressed="false">' + T.hoje + '</button>' +
      '<button type="button" class="resh-bt" data-dia="1" aria-pressed="false">' + T.amanha + '</button>' +
      '<input class="resh-data" type="text" inputmode="numeric" autocomplete="off" maxlength="10" placeholder="' + T.dataPh + '" aria-label="' + T.outroDia + '"></div>' +
      '<p class="resh-dia-nome" data-dia-nome aria-live="polite"></p>' +
      '<p data-um-diz>' + T.toque + '</p>' +
      '<div class="resh-um-lista" data-um-lista></div>' +
      '<p class="resh-nota">' + T.cadaBt1 + '<span data-um-lugar></span>' + T.cadaBt2 + '</p></div></div>' +
      '<div class="resh-modo"><h3>' + T.neste + '</h3>' +
      '<p>' + T.nesteP + '</p>' +
      '<button type="button" class="resh-bt" data-notif></button><p class="resh-msg" data-msg-notif aria-live="polite"></p></div>';
    var msgA = el.querySelector('[data-msg-agenda]'), btG = el.querySelector('[data-google]'), lkW = el.querySelector('[data-webcal]'),
      gpsNota = el.querySelector('[data-gps-nota]'), msgN = el.querySelector('[data-msg-notif]'), btN = el.querySelector('[data-notif]');
    function salva() {
      var q = {}; Array.prototype.forEach.call(el.querySelectorAll('input[type=checkbox]'), function (c) { q[c.value] = c.checked; });
      var r = el.querySelector('input[type=radio]:checked');
      p = pref(); p.quais = q; p.antes = r ? +r.value : 10; poePref(p); estadoN(); estadoA();
    }
    // os dois links mudam sempre que muda a cidade, as adorações ou o aviso
    function estadoA() {
      var e = agendaEndereco(pref());
      [btG, lkW].forEach(function (a, i) {
        if (e) { a.href = i ? e.webcal : e.google; a.removeAttribute('aria-disabled'); }
        else { a.removeAttribute('href'); a.setAttribute('aria-disabled', 'true'); }
      });
      msgA.textContent = e ? '' : T.marque;
      gpsNota.hidden = !(lugar().nome === MINHA);
    }
    window.addEventListener('thelema-lugar', estadoA);
    // só as adorações e o "quando avisar" mudam a escolha guardada; o campo da data fica de fora
    Array.prototype.forEach.call(el.querySelectorAll('fieldset input'), function (i) { i.addEventListener('change', salva); });

    /* "Todos os dias" (a agenda assinada, acima) ou "Só um dia" (um evento por adoração, pelo link de criar evento do Google) */
    var qualBts = el.querySelectorAll('[data-qual]'), diaBts = el.querySelectorAll('[data-dia]'), dataInp = el.querySelector('.resh-data'),
      diaNome = el.querySelector('[data-dia-nome]'), umLista = el.querySelector('[data-um-lista]'), umDiz = el.querySelector('[data-um-diz]'), umLugar = el.querySelector('[data-um-lugar]');
    var diaEscolhido = null;
    function poeQual(q) {
      Array.prototype.forEach.call(qualBts, function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-qual') === q)); });
      Array.prototype.forEach.call(el.querySelectorAll('[data-caixa]'), function (c) { c.hidden = c.getAttribute('data-caixa') !== q; });
      if (q === 'um') { if (!diaEscolhido) poeDia(padraoDia()); else estadoUm(); }
    }
    Array.prototype.forEach.call(qualBts, function (b) { b.addEventListener('click', function () { poeQual(b.getAttribute('data-qual')); }); });
    function dd(n) { return (n < 10 ? '0' : '') + n; }
    // só o inglês escreve o mês primeiro
    var MES1 = /^en/i.test(document.documentElement.lang);
    function dataTxt(d) { return MES1 ? dd(d.getMonth() + 1) + '/' + dd(d.getDate()) + '/' + d.getFullYear() : dd(d.getDate()) + '/' + dd(d.getMonth() + 1) + '/' + d.getFullYear(); }
    function mesmoDia(a, b) { return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate(); }
    // hoje; se as adorações marcadas de hoje já passaram, amanhã
    function padraoDia() {
      var hoje = dia(new Date(), 0), p0 = pref(), agora = Date.now();
      var resta = horariosDoDia(hoje).some(function (ms, i) { return ms != null && p0.quais[ADOR[i].id] && ms > agora; });
      return resta ? hoje : dia(new Date(), 1);
    }
    function poeDia(d) { diaEscolhido = d; dataInp.value = dataTxt(d); estadoUm(); }
    Array.prototype.forEach.call(diaBts, function (b) { b.addEventListener('click', function () { poeDia(dia(new Date(), +b.getAttribute('data-dia'))); }); });
    // dd/mm/aaaa: as barras entram sozinhas enquanto a pessoa digita
    dataInp.addEventListener('input', function () {
      var n = dataInp.value.replace(/\D/g, '').slice(0, 8), t = n.slice(0, 2);
      if (n.length > 2) t += '/' + n.slice(2, 4);
      if (n.length > 4) t += '/' + n.slice(4);
      if (t !== dataInp.value) dataInp.value = t;
      diaEscolhido = null;
      if (n.length === 8) {
        var d = +n.slice(MES1 ? 2 : 0, MES1 ? 4 : 2), m = +n.slice(MES1 ? 0 : 2, MES1 ? 2 : 4), a = +n.slice(4), x = new Date(a, m - 1, d, 12, 0, 0, 0);
        if (a >= 1900 && a <= 2100 && x.getFullYear() === a && x.getMonth() === m - 1 && x.getDate() === d) diaEscolhido = x;
      }
      estadoUm(n.length === 8 && !diaEscolhido ? T.dataNao : n.length && n.length < 8 ? T.escreva : '');
    });
    dataInp.addEventListener('change', function (e) { e.stopPropagation(); });
    function gdata(ms) { return new Date(ms).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, ''); }
    // um evento de 5 minutos, igual aos da agenda assinada
    function linkUm(a, ms) {
      var ini = Math.floor(ms / 60000) * 60000, l = lugar(), cidade = l.nome === MINHA ? '' : l.nome;
      var det = T.voltado(a.dir) + '\n' + T.horarioDe + (cidade || T.suaLoc) + '.\n' + T.passoAPasso + 'https://' + SITE + '/' + T.pagina;
      return 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + encodeURIComponent('Liber Resh: ' + a.id + ' (' + a.curto + ')') +
        '&dates=' + gdata(ini) + '/' + gdata(ini + 5 * 60000) + '&details=' + encodeURIComponent(det) + (cidade ? '&location=' + encodeURIComponent(cidade) : '');
    }
    function estadoUm(erro) {
      var d = diaEscolhido, hoje = dia(new Date(), 0);
      Array.prototype.forEach.call(diaBts, function (b) { b.setAttribute('aria-pressed', String(!!d && mesmoDia(d, dia(new Date(), +b.getAttribute('data-dia'))))); });
      umLugar.textContent = lugar().nome === MINHA ? T.suaLoc : nomeLugar(lugar());
      if (!d) { diaNome.textContent = erro || ''; umLista.innerHTML = ''; umDiz.hidden = true; return; }
      var nome = d.toLocaleDateString(LOC, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
      diaNome.textContent = nome.charAt(0).toUpperCase() + nome.slice(1) + (mesmoDia(d, hoje) ? T.hojeP : mesmoDia(d, dia(new Date(), 1)) ? T.amanhaP : '') + '.';
      var p0 = pref(), hs = horariosDoDia(d), agora = Date.now(), bts = [];
      ADOR.forEach(function (a, i) {
        if (!p0.quais[a.id]) return;
        var ms = hs[i];
        if (ms == null) { bts.push('<p class="resh-nota"><b>' + a.id + '</b>' + T.solNao(i) + '</p>'); return; }
        var outro = !mesmoDia(new Date(ms), d), quando = hhmm(ms) + (outro ? T.ja + dataTxt(new Date(ms)).slice(0, 5) : '');
        bts.push('<a class="resh-bt' + (ms > agora ? ' resh-bt-forte' : '') + '" target="_blank" rel="noopener" href="' + esc(linkUm(a, ms)) + '">📅 <b>' + a.id + '</b> ' + esc(quando) + '</a>' + (ms <= agora ? '<small class="resh-passou">' + T.passou + '</small>' : ''));
      });
      umDiz.hidden = !bts.length;
      umLista.innerHTML = bts.length ? bts.map(function (b) { return '<span class="resh-um-item">' + b + '</span>'; }).join('') : '<p class="resh-msg">' + T.marqueCima + '</p>';
    }
    window.addEventListener('thelema-lugar', function () { if (diaEscolhido) estadoUm(); });
    window.addEventListener('thelema-resh-alarme', function () { if (diaEscolhido) estadoUm(); });
    function estadoN() {
      p = pref();
      if (!podeNotificar()) { btN.textContent = T.semAvisos; btN.disabled = true; return; }
      if (Notification.permission === 'denied') { btN.textContent = T.bloqueados; btN.disabled = true; msgN.textContent = T.bloqueadosMsg; return; }
      btN.disabled = false;
      var ligado = p.notif && Notification.permission === 'granted';
      btN.textContent = ligado ? T.ligados : T.ligar;
      btN.setAttribute('aria-pressed', ligado ? 'true' : 'false');
    }
    btN.addEventListener('click', function () {
      p = pref();
      if (p.notif && Notification.permission === 'granted') { p.notif = false; poePref(p); msgN.textContent = T.desligados; estadoN(); return; }
      function liga() {
        // um aviso de teste: o Chrome do Android não deixa um site aberto criar avisos assim, e aí é melhor dizer logo
        try { new Notification('Liber Resh', { body: T.teste, tag: 'resh-teste' }); }
        catch (e) { msgN.textContent = T.naoMostra; btN.disabled = true; btN.textContent = T.indisp; return; }
        p = pref(); p.notif = true; poePref(p); msgN.textContent = T.ligadosMsg; estadoN(); verifica();
      }
      if (Notification.permission === 'granted') { liga(); return; }
      msgN.textContent = T.vaiPerguntar;
      var r = Notification.requestPermission(function (x) { if (x === 'granted') liga(); else estadoN(); });
      if (r && r.then) r.then(function (x) { if (x === 'granted') liga(); else { msgN.textContent = T.semPerm; estadoN(); } });
    });
    estadoN(); estadoA();
  }

  function alarmeAppUI(el) {
    var p = pref(), grupo = 'resh-antes-' + (++nLugar);
    el.classList.add('resh-alarme');
    el.innerHTML =
      '<fieldset><legend>' + T.quais + '</legend><div class="resh-quais">' +
      ADOR.map(function (a) { return '<label><input type="checkbox" value="' + a.id + '"' + (p.quais[a.id] ? ' checked' : '') + '><span><b>' + a.id + '</b> ' + a.quando + '</span></label>'; }).join('') +
      '</div></fieldset>' +
      '<fieldset><legend>' + T.quando + '</legend><div class="resh-antes">' +
      ANTES.map(function (x) { return '<label><input type="radio" name="' + grupo + '" value="' + x[0] + '"' + (+p.antes === x[0] ? ' checked' : '') + '><span>' + x[1] + '</span></label>'; }).join('') +
      '</div></fieldset>' +
      '<div class="resh-modo"><h3>' + T.alarmeCel + '</h3>' +
      '<p>' + T.alarmeP + '</p>' +
      '<button type="button" class="resh-bt resh-bt-forte" data-app></button><p class="resh-msg" data-msg-app aria-live="polite"></p>' +
      '<p class="resh-nota" data-exato hidden>' + T.exato + '<button type="button" class="resh-link" data-exato-bt>' + T.darPerm + '</button></p></div>';
    var bt = el.querySelector('[data-app]'), msg = el.querySelector('[data-msg-app]'), exato = el.querySelector('[data-exato]');
    function data(d) { return new Date(d).toLocaleDateString(LOC, { day: '2-digit', month: '2-digit' }); }
    function agenda() {
      return agendaApp().then(function (r) {
        msg.textContent = r ? T.pronto(r.n, nomeLugar(lugar()), data(r.ate)) : (pref().app ? T.marque : '');
        if (ANDROID && pref().app && LN.checkExactNotificationSetting) LN.checkExactNotificationSetting().then(function (x) { exato.hidden = x.exact_alarm === 'granted'; }).catch(function () {});
      }).catch(function () { msg.textContent = T.naoDeu; });
    }
    function estado() {
      var ligado = !!pref().app;
      bt.textContent = ligado ? T.alarmeOn : T.alarmeOff;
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
      if (p.app) { p.app = false; poePref(p); estado(); agendaApp().then(function () { msg.textContent = T.alarmeDesl; }); return; }
      LN.requestPermissions().then(function (r) {
        if (r.display !== 'granted') { msg.textContent = T.semPermApp; return; }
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
    horariosDoDia: horariosDoDia, proximas: proximas, solMeioDiaAoNorte: solMeioDiaAoNorte, solMeiaNoiteAoNorte: solMeiaNoiteAoNorte, declinacao: declinacao, agendaEndereco: agendaEndereco,
    pref: pref, nomeLugar: nomeLugar, hhmm: hhmm, dura: dura, esc: esc, agendaApp: agendaApp, app: APP
  };
})();
