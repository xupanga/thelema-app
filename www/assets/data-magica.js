/* Data mágica e cabeçalho do diário: data thelêmica, Sol, Lua, dia em latim, Resh e conversor de Anno.
   Usa window.ThelemaCalc (assets/thelema-calc.js). Horários no fuso do aparelho, como em agora.js. */
(function () {
  'use strict';
  var $ = function (s) { return document.querySelector(s); };
  var K = window.ThelemaCalc;
  /* mesma lista e mesmo formato de lugar de assets/agora.js (chave "thelema.lugar") */
  var CIDADES = [
    ['Aracaju (SE)', -10.9472, -37.0731], ['Belém (PA)', -1.4558, -48.4902], ['Belo Horizonte (MG)', -19.9167, -43.9345], ['Boa Vista (RR)', 2.8235, -60.6758],
    ['Brasília (DF)', -15.7939, -47.8828], ['Campo Grande (MS)', -20.4697, -54.6201], ['Cuiabá (MT)', -15.6014, -56.0979], ['Curitiba (PR)', -25.4284, -49.2733],
    ['Florianópolis (SC)', -27.5954, -48.5480], ['Fortaleza (CE)', -3.7319, -38.5267], ['Goiânia (GO)', -16.6869, -49.2648], ['João Pessoa (PB)', -7.1195, -34.8450],
    ['Macapá (AP)', 0.0349, -51.0694], ['Maceió (AL)', -9.6658, -35.7353], ['Manaus (AM)', -3.1190, -60.0217], ['Natal (RN)', -5.7945, -35.2110],
    ['Palmas (TO)', -10.2491, -48.3243], ['Porto Alegre (RS)', -30.0346, -51.2177], ['Porto Velho (RO)', -8.7612, -63.9004], ['Recife (PE)', -8.0476, -34.8770],
    ['Rio Branco (AC)', -9.9747, -67.8243], ['Rio de Janeiro (RJ)', -22.9068, -43.1729], ['Salvador (BA)', -12.9714, -38.5014], ['São Luís (MA)', -2.5307, -44.3068],
    ['São Paulo (SP)', -23.5505, -46.6333], ['Teresina (PI)', -5.0920, -42.8038], ['Vitória (ES)', -20.3155, -40.3128], ['Lisboa (Portugal)', 38.7223, -9.1393]
  ];
  var REGENTE_DIA = ['Sol', 'Lua', 'Marte', 'Mercúrio', 'Júpiter', 'Vênus', 'Saturno'];
  var FASES = [[0, 'Lua nova', '🌑'], [22.5, 'Crescente', '🌒'], [67.5, 'Quarto crescente', '🌓'], [112.5, 'Crescente gibosa', '🌔'],
    [157.5, 'Lua cheia', '🌕'], [202.5, 'Minguante gibosa', '🌖'], [247.5, 'Quarto minguante', '🌗'], [292.5, 'Minguante', '🌘'], [337.5, 'Lua nova', '🌑']];

  var lugar = (function () { try { return JSON.parse(localStorage.getItem('thelema.lugar')) || null; } catch (e) { return null; } })() || { nome: 'São Paulo (SP)', lat: -23.5505, lon: -46.6333 };
  var ultimoTexto = '', ultimoNomeArquivo = 'diario-magico.txt';

  function dois(n) { return (n < 10 ? '0' : '') + n; }
  function hhmm(ms) { return new Date(ms).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }); }
  function dataHora(ms) { return new Date(ms).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function fase(sol, lua) {
    var e = ((lua - sol) % 360 + 360) % 360, f = FASES[0];
    FASES.forEach(function (x) { if (e >= x[0]) f = x; });
    return { elong: e, nome: f[1], emoji: f[2], luz: Math.round((1 - Math.cos(e * Math.PI / 180)) / 2 * 100), crescendo: e < 180 };
  }
  function valorLocal(d) { return d.getFullYear() + '-' + dois(d.getMonth() + 1) + '-' + dois(d.getDate()) + 'T' + dois(d.getHours()) + ':' + dois(d.getMinutes()); }
  function lerMomento() {
    var m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec($('#dm-data').value);
    if (!m) return null;
    return new Date(+m[1], +m[2] - 1, +m[3], +m[4], +m[5]);
  }

  function desenha() {
    var d = lerMomento();
    if (!d || isNaN(d.getTime())) { $('#dm-thelemica').textContent = 'Data ou hora inválida.'; return; }
    var ms = d.getTime(), semana = d.getDay();
    var dt = K.dataThelemica(ms, semana), sol = dt.sol, lua = dt.lua;
    var f = fase(sol.longitude, lua.longitude);
    var planeta = REGENTE_DIA[semana];
    var civil = d.toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
    var diaSemana = d.toLocaleDateString('pt-BR', { weekday: 'long' });
    var annoTxt = dt.anno ? dt.anno.texto : 'antes de 1904';

    $('#dm-thelemica').textContent = dt.texto;
    $('#dm-simbolos').textContent = 'Em palavras: o Sol está a ' + sol.grau + '° de ' + sol.pt + ', a Lua a ' + lua.grau + '° de ' + lua.pt + ' (' + f.nome.toLowerCase() + '), é ' + diaSemana + ', dia de ' + planeta + ', e ' + (dt.anno ? 'o ano thelêmico é ' + annoTxt : 'a data é de antes de 1904, fora da contagem thelêmica') + '. A linha acima diz o mesmo em latim.';
    $('#dm-ev').innerHTML = '<b>' + esc(d.toLocaleDateString('pt-BR')) + ' · ' + esc(hhmm(ms)) + '</b><span>' + esc(civil) + ' e.v.</span>';
    $('#dm-dia').innerHTML = '<b>' + dt.simboloDia + '︎ ' + esc(dt.dia) + '</b><span>' + esc(diaSemana) + ' · dia de ' + esc(planeta) + '</span>';
    $('#dm-sol').innerHTML = '<b>' + sol.simbolo + ' ' + sol.grau + '°' + dois(sol.minuto) + '′ ' + esc(sol.pt) + '</b><span>Sol in ' + sol.grau + '° ' + esc(sol.genitivo) + '</span>';
    $('#dm-lua').innerHTML = '<b>' + lua.simbolo + ' ' + lua.grau + '°' + dois(lua.minuto) + '′ ' + esc(lua.pt) + '</b><span>' + esc(f.nome) + ' · ' + f.luz + '% iluminada</span>';
    if (dt.anno) {
      $('#dm-anno').innerHTML = '<b>' + esc(dt.anno.texto) + '</b><span>docosade (ciclo de 22 anos) ' + dt.anno.docosade + ', ano ' + dt.anno.anoNaDocosade + ' · de ' + esc(dataHora(dt.anno.equinocioInicio)) + ' a ' + esc(dataHora(dt.anno.equinocioFim)) + '</span>';
    } else {
      $('#dm-anno').innerHTML = '<b>—</b><span>Antes do equinócio de março de 1904: fora da contagem thelêmica.</span>';
    }

    /* Resh do dia civil escolhido */
    var h = K.horariosResh(d.getFullYear(), d.getMonth() + 1, d.getDate(), lugar.lat, lugar.lon);
    function quando(ms2) {
      var x = new Date(ms2), outro = x.getDate() !== d.getDate() || x.getMonth() !== d.getMonth();
      return hhmm(ms2) + (outro ? ' (' + dois(x.getDate()) + '/' + dois(x.getMonth() + 1) + ')' : '');
    }
    function ev(o) { return o.estado === 'ok' ? quando(o.ms) : (o.estado === 'abaixo' ? 'o Sol não nasce' : 'o Sol não se põe'); }
    var resh = [
      ['Ra', 'nascer do Sol', ev(h.nascer)],
      ['Ahathoor', 'meio-dia solar', quando(h.meioDia)],
      ['Tum', 'pôr do Sol', ev(h.por)],
      ['Khephra', 'meia-noite solar', quando(h.meiaNoite)]
    ];
    $('#dm-resh').innerHTML = resh.map(function (r) { return '<li><b>' + r[0] + '</b><time>' + esc(r[2]) + '</time><small>' + r[1] + '</small></li>'; }).join('');

    /* cabeçalho do diário */
    function campo(id) { var v = $(id).value.trim(); return v || '______________________________'; }
    var lugarTxt = lugar.nome + (lugar.nome === 'Minha localização' ? ' (lat ' + lugar.lat + '°, lon ' + lugar.lon + '°)' : '');
    var linhas = [
      'DIÁRIO MÁGICO',
      '93',
      '',
      dt.texto,
      '',
      'Era vulgar: ' + civil + ', ' + hhmm(ms),
      'Dia: ' + dt.dia + ' (' + diaSemana + ', dia de ' + planeta + ' ' + dt.simboloDia + '︎)',
      'Sol: ' + sol.grau + '°' + dois(sol.minuto) + '′ ' + sol.pt + ' ' + sol.simbolo,
      'Lua: ' + lua.grau + '°' + dois(lua.minuto) + '′ ' + lua.pt + ' ' + lua.simbolo + ' · ' + f.nome + ', ' + f.luz + '% iluminada',
      'Ano: ' + (dt.anno ? dt.anno.texto + ' (docosade ' + dt.anno.docosade + ', ano ' + dt.anno.anoNaDocosade + ')' : '—'),
      'Resh: ' + resh.map(function (r) { return r[0] + ' ' + r[2]; }).join(' · '),
      '',
      'Lugar: ' + lugarTxt,
      'Condições (tempo, ambiente): ' + campo('#dm-condicoes'),
      'Saúde e estado de espírito: ' + campo('#dm-saude'),
      'Prática: ' + campo('#dm-pratica'),
      'Início: ________   Fim: ________',
      '',
      'Resultados e observações:',
      '',
      '',
      '93 93/93'
    ];
    ultimoTexto = linhas.join('\n');
    ultimoNomeArquivo = 'diario-magico-' + d.getFullYear() + '-' + dois(d.getMonth() + 1) + '-' + dois(d.getDate()) + '-' + dois(d.getHours()) + dois(d.getMinutes()) + '.txt';
    $('#dm-cabecalho').textContent = ultimoTexto;
  }

  /* ---------- copiar e baixar ---------- */
  function avisa(t) { var s = $('#dm-status'); s.textContent = t; clearTimeout(avisa.t); avisa.t = setTimeout(function () { s.textContent = ''; }, 4000); }
  function copiaReserva(texto) {
    var ta = document.createElement('textarea');
    ta.value = texto; ta.setAttribute('readonly', ''); ta.className = 'copia-oculta';
    document.body.appendChild(ta); ta.select();
    var ok = false; try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
    document.body.removeChild(ta);
    return ok;
  }
  function copiar() {
    var texto = ultimoTexto, bt = $('#dm-copiar');
    function feito(ok) {
      if (ok) { bt.textContent = 'Copiado ✓'; avisa('Cabeçalho copiado.'); setTimeout(function () { bt.textContent = 'Copiar cabeçalho'; }, 2000); }
      else {
        avisa('A cópia automática falhou. O texto ficou selecionado para Ctrl+C (ou toque longo).');
        var r = document.createRange(); r.selectNodeContents($('#dm-cabecalho')); var s = window.getSelection(); s.removeAllRanges(); s.addRange(r);
      }
    }
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(texto).then(function () { feito(true); }, function () { feito(copiaReserva(texto)); });
    } else feito(copiaReserva(texto));
  }
  function baixar() {
    var blob = new Blob(['﻿' + ultimoTexto.replace(/\n/g, '\r\n')], { type: 'text/plain;charset=utf-8' });
    var url = URL.createObjectURL(blob), a = document.createElement('a');
    a.href = url; a.download = ultimoNomeArquivo; document.body.appendChild(a); a.click(); document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(url); }, 1500);
    avisa('Arquivo ' + ultimoNomeArquivo + ' gerado.');
  }

  /* ---------- conversor de Anno ---------- */
  var VAL = { I: 1, V: 5, X: 10, L: 50, C: 100 };
  function deRomano(s) {
    s = s.toUpperCase();
    if (s === '0') return 0;
    if (!/^[IVXLC]+$/.test(s)) return null;
    var n = 0;
    for (var i = 0; i < s.length; i++) { var v = VAL[s[i]], p = VAL[s[i + 1]] || 0; n += v < p ? -v : v; }
    return K.romano(n) === s ? n : null;   /* só aceita a forma canônica */
  }
  function candidatos(txt) {
    var t = txt.trim().replace(/^(anno|an\.?|a\.\s*n\.?)(?=\s|[0IVXivx:]|$)\s*/i, '').trim();
    if (!t) return { erro: 'Falta o ano depois de “Anno”.' };
    var partes = null, lista = [];
    if (/[:\s]/.test(t)) partes = [t.split(/\s*:\s*|\s+/)];
    else {
      var m = /^([IVXLC]+|0)([ivxlc]+|0)$/.exec(t);
      if (m) partes = [[m[1], m[2]]];
      else {
        partes = [];
        for (var i = 1; i < t.length; i++) partes.push([t.slice(0, i), t.slice(i)]);
      }
    }
    partes.forEach(function (p) {
      if (p.length !== 2) return;
      var a = deRomano(p[0]), b = deRomano(p[1]);
      if (a === null || b === null || b > 21) return;
      lista.push({ docosade: a, ano: b, n: a * 22 + b });
    });
    if (!lista.length) return { erro: 'Ano não reconhecido: “' + txt.trim() + '”. O formato é a docosade (ciclo de 22 anos) em romanos maiúsculos e o ano em minúsculos (de 0 a xxi), como “Anno Vxii” ou “V:0”.' };
    return { lista: lista };
  }
  function escreveAnno(a, b) { return 'Anno ' + (a ? K.romano(a) : '0') + (a && b ? '' : ':') + (b ? K.romano(b).toLowerCase() : '0'); }
  function converte() {
    var txt = $('#dm-anno-in').value, out = $('#dm-anno-saida');
    if (!txt.trim()) { out.innerHTML = ''; return; }
    var ano = /^\s*(\d{3,4})\s*(e\.?\s*v\.?|d\.?\s*c\.?)?\s*$/i.exec(txt);
    if (ano) {
      var y = +ano[1];
      if (y < 1904) { out.innerHTML = '<p class="dm-erro">A contagem thelêmica começa no equinócio de março de 1904.</p>'; return; }
      var n1 = y - 1904, eq = K.equinocioMarco(y);
      var html = '<p class="grande">' + y + ' e.v. → ' + esc(escreveAnno(Math.floor(n1 / 22), n1 % 22)) + '</p>';
      html += '<p>A partir do equinócio de ' + esc(dataHora(eq)) + '.';
      if (y > 1904) { var n0 = n1 - 1; html += ' Antes disso, de 1º de janeiro até o equinócio, ainda é ' + esc(escreveAnno(Math.floor(n0 / 22), n0 % 22)) + '.'; }
      out.innerHTML = html + '</p>';
      return;
    }
    var r = candidatos(txt);
    if (r.erro) { out.innerHTML = '<p class="dm-erro">' + esc(r.erro) + '</p>'; return; }
    out.innerHTML = (r.lista.length > 1 ? '<p>Há mais de uma leitura possível. Maiúsculas e minúsculas (ou dois-pontos) separam as partes:</p>' : '') +
      r.lista.map(function (c) {
        var y = 1904 + c.n, ini = K.equinocioMarco(y), fim = K.equinocioMarco(y + 1);
        return '<p class="grande">' + esc(escreveAnno(c.docosade, c.ano)) + ' = ' + y + '–' + (y + 1) + ' e.v.</p>' +
          '<p>Docosade ' + c.docosade + ' (' + c.docosade + ' × 22 = ' + c.docosade * 22 + ' anos), ano ' + c.ano + ' dentro dela: ' + c.n + ' anos depois de 1904. ' +
          'Vai do equinócio de ' + esc(dataHora(ini)) + ' ao de ' + esc(dataHora(fim)) + ' (hora do seu aparelho).</p>';
      }).join('');
  }

  /* ---------- lugar ---------- */
  function poeLugar(l) {
    lugar = l; try { localStorage.setItem('thelema.lugar', JSON.stringify(l)); } catch (e) { /* ok */ }
    $('#dm-lugar-nome').textContent = l.nome;
    desenha();
  }

  function inicia() {
    if (!K) return;
    var sel = $('#dm-cidade');
    CIDADES.forEach(function (c, i) { var o = document.createElement('option'); o.value = i; o.textContent = c[0]; if (c[0] === lugar.nome) o.selected = true; sel.appendChild(o); });
    if (!CIDADES.some(function (c) { return c[0] === lugar.nome; })) {
      var o = document.createElement('option'); o.value = 'gps'; o.textContent = lugar.nome; o.selected = true; sel.appendChild(o);
    }
    sel.addEventListener('change', function () { if (sel.value === 'gps') return; var c = CIDADES[sel.value]; poeLugar({ nome: c[0], lat: c[1], lon: c[2] }); });
    $('#dm-gps').addEventListener('click', function () {
      var bt = $('#dm-gps');
      if (!navigator.geolocation) { bt.textContent = 'Sem localização neste aparelho'; return; }
      bt.textContent = 'Localizando…';
      navigator.geolocation.getCurrentPosition(function (p) {
        var l = { nome: 'Minha localização', lat: +p.coords.latitude.toFixed(3), lon: +p.coords.longitude.toFixed(3) };
        var op = sel.querySelector('option[value="gps"]');
        if (!op) { op = document.createElement('option'); op.value = 'gps'; sel.appendChild(op); }
        op.textContent = l.nome; op.selected = true;
        poeLugar(l); bt.textContent = 'Usar minha localização';
      }, function () { bt.textContent = 'Localização negada'; }, { timeout: 10000 });
    });
    $('#dm-data').value = valorLocal(new Date());
    $('#dm-agora').addEventListener('click', function () { $('#dm-data').value = valorLocal(new Date()); desenha(); });
    $('#dm-data').addEventListener('input', desenha);
    $('#dm-data').addEventListener('change', desenha);
    $('#form-momento').addEventListener('submit', function (e) { e.preventDefault(); desenha(); });
    ['#dm-condicoes', '#dm-saude', '#dm-pratica'].forEach(function (id) { $(id).addEventListener('input', desenha); });
    $('#dm-copiar').addEventListener('click', copiar);
    $('#dm-baixar').addEventListener('click', baixar);
    $('#form-anno').addEventListener('submit', function (e) { e.preventDefault(); converte(); });
    $('#dm-lugar-nome').textContent = lugar.nome;
    desenha(); converte();
  }
  if (document.readyState !== 'loading') inicia(); else document.addEventListener('DOMContentLoaded', inicia);
})();
