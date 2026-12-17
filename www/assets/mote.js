/* Mote mágico (mote.html): analisar um mote e criar o seu.
   Análise (tudo no aparelho): a língua e o sentido (assets/mote-latim.js), a gematria em hebraico e grego
   (assets/gematria-letras.js, valores do Liber 777), o número na Árvore da Vida e no Tarô de Thoth (assets/777/tabela.json
   e window.THOTH), o que Crowley disse do número (assets/gematria-dados.json) e os motes famosos parecidos
   (assets/motes-famosos.json, cada um com a fonte).
   No topo, dois caminhos: "Já tenho um mote" (a análise) e "Quero ajuda para escolher" (temas com ideias em latim montadas
   pelo dicionário de assets/mote-latim.js e os motes famosos ligados a cada tema). As cartas e as esferas abrem numa janela
   (<dialog id="ma-dlg">) com o texto de window.THOTH e do 777, sem sair da página.
   Criar: a pessoa escreve as versões em latim, hebraico e grego; com o servidor ligado (servidor/mote-api.mjs),
   o botão "Traduzir" sugere as três. No app não há tradução (o app não manda dados para fora). */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (m) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]; }); }
  var GL = window.GematriaLetras, LT = window.MoteLatim, THOTH = window.THOTH || [], API = '/api/mote';
  var NO_APP = !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform());
  var DADOS = null, TAB = null, LINHA = {}, FAM = null, FONTES = {};
  var RD = window.Redes, PAGINA = 'https://thelema.wiki/mote', PAGINA_CURTA = 'thelema.wiki/mote', DUR = 9, atual = null;
  // o site em inglês (/en/mote.html, <html lang="en">): textos em inglês, cartas de assets/thoth-cartas.en.js (window.thothTr mostra
  // naipe, elemento e atribuição em inglês) e motes famosos de assets/motes-famosos.en.json; links para páginas do bloco com en/
  var EN = !/^pt/i.test(document.documentElement.lang || '');
  if (EN) { PAGINA = 'https://thelema.wiki/en/mote'; PAGINA_CURTA = 'thelema.wiki/en/mote'; }
  var PRE = EN ? 'en/' : '';
  function tr(x) { return EN && x && window.thothTr ? window.thothTr(x) : x; }
  // "#criar" com <base href="/"> cairia na raiz: no inglês, o link leva o endereço da própria página
  function aqui(h) { return EN ? esc(location.pathname) + h : h; }
  function ordinal(n) { return EN ? n + ([, 'st', 'nd', 'rd'][n % 100 > 10 && n % 100 < 14 ? 0 : n % 10] || 'th') : n + 'ª'; }
  // a língua guardada nos motes famosos (em português, porque o script compara) e o nome dela na tela
  var LINGUA_EN = { latim: 'Latin', grego: 'Greek', hebraico: 'Hebrew', 'gaélico': 'Gaelic' };
  function nomeLingua(l) { return EN ? LINGUA_EN[l] || l : l; }
  // as páginas dos arcanos maiores têm o nome em português (o mesmo arquivo no /en/); no inglês o nome da carta é outro
  var CARTA_PAG = { M00: 'o-louco', M01: 'o-mago', M02: 'a-sacerdotisa', M03: 'a-imperatriz', M04: 'o-imperador', M05: 'o-hierofante', M06: 'os-amantes', M07: 'a-carruagem',
    M08: 'ajustamento', M09: 'o-eremita', M10: 'fortuna', M11: 'tesao', M12: 'o-enforcado', M13: 'morte', M14: 'arte', M15: 'o-diabo', M16: 'a-torre', M17: 'a-estrela',
    M18: 'a-lua', M19: 'o-sol', M20: 'o-aeon', M21: 'o-universo' };
  // erros do servidor de tradução (servidor/mote-api.mjs), que vêm em português
  var ERROS_EN = { 'não deu para traduzir este mote': 'could not translate this motto', 'escreva um mote de 2 a 140 letras': 'write a motto of 2 to 140 letters',
    'a tradução está desligada agora': 'translation is turned off right now', 'não encontrado': 'not found', 'muitos pedidos nesta hora; tente mais tarde': 'too many requests this hour; try again later',
    'a tradução falhou': 'the translation failed', 'falhou': 'failed' };

  /* ---------------- gematria ---------------- */
  var HEB_RE = /[א-ת]/, GRE_RE = /[Ͱ-Ͽἀ-῿]/;
  function semAcento(t) { return String(t).normalize('NFD').replace(/[̀-ͯ]/g, '').normalize('NFC'); }
  function valHebDireto(t) { return Array.from(t).reduce(function (s, c) { return s + (GL.HEB[c] || 0); }, 0); }
  function valGreDireto(t) { return Array.from(semAcento(t).toLowerCase()).reduce(function (s, c) { return s + (GL.GRE[c] || 0); }, 0); }
  // as duas versões do mote: em letras hebraicas e em letras gregas, com o valor de cada uma
  function gematria(txt, heb, gre) {
    var g = { heb: null, gre: null };
    var h = heb || (HEB_RE.test(txt) ? txt : null), r = gre || (GRE_RE.test(txt) ? txt : null);
    if (h) g.heb = { texto: h.replace(/[^א-ת ]/g, '').trim(), valor: valHebDireto(h), direto: true };
    if (r) g.gre = { texto: semAcento(r).toLowerCase().replace(/[^Ͱ-Ͽ ]/g, '').trim(), valor: valGreDireto(r), direto: true };
    if (!h && !r && /[a-z]/i.test(txt)) {
      var ph = GL.pedacos(txt, GL.REGRAS_CROWLEY, GL.HEB), pg = GL.pedacos(txt, GL.REGRAS_GRE, GL.GRE);
      g.heb = { texto: GL.escrita(ph, GL.HEB), valor: GL.soma(ph, GL.HEB, false), direto: false };
      g.gre = { texto: GL.escrita(pg, GL.GRE), valor: GL.soma(pg, GL.GRE, false), direto: false };
    }
    if (g.heb && !g.heb.valor) g.heb = null;
    if (g.gre && !g.gre.valor) g.gre = null;
    return g;
  }
  function reduz(n) { var c = [n]; while (n > 9) { n = String(n).split('').reduce(function (s, d) { return s + +d; }, 0); c.push(n); } return c; }

  /* ---------------- 777 e Thoth ---------------- */
  function carta(id) { for (var i = 0; i < THOTH.length; i++) if (THOTH[i].id === id) return THOTH[i]; return null; }
  function cartaDaLetra(l) { for (var i = 0; i < THOTH.length; i++) if (THOTH[i].tipo === 'maior' && THOTH[i].letra === l) return THOTH[i]; return null; }
  function paginaCarta(c) { return PRE + 'carta-' + (EN ? CARTA_PAG[c.id] : semAcento(c.nome).toLowerCase().replace(/[^a-z0-9]+/g, '-')) + '-tarot-de-thoth.html'; }
  var LETRA_VALOR = {}; // valor → linha do caminho da letra (Aleph = 1 … Tau = 400)
  function primeiraFrase(t) { var m = /^(.+?[.!?])(\s|$)/.exec(String(t || '').trim()); return m ? m[1] : String(t || ''); }
  // a página completa da carta: os arcanos maiores têm página própria; as outras abrem no Guia do Tarô
  function paginaCompleta(c) { return c.tipo === 'maior' ? paginaCarta(c) : PRE + 'guia-tarot.html#carta-' + c.id; }
  // cada carta é um link (abre a página com Ctrl ou no app sem JS), mas o clique abre a janela da carta aqui mesmo
  function cartaHtml(c, porque) {
    if (!c) return '';
    var dentro = '<img src="img/thoth/' + esc(c.id) + '.jpg" alt="" width="60" height="90" loading="lazy"><span><b>' + esc(c.nome) + '</b><small>' + esc(tr(c.atribuicao) || '') + '</small></span>';
    return '<a class="ma-carta" href="' + paginaCompleta(c) + '" data-carta="' + esc(c.id) + '"' + (porque ? ' data-porque="' + esc(porque) + '"' : '') + '>' + dentro + '</a>';
  }
  // o que o 777 diz de um número: esfera, caminho, valor de uma letra, número místico
  function arvore(n) {
    var out = [];
    if (!TAB) return out;
    if (n >= 1 && n <= 10) {
      var s = LINHA[n];
      out.push({ tipo: 'esfera', n: n, titulo: s.nome + ', ' + s.significado, texto: (EN ? 'The ' + ordinal(n) + ' sphere of the Tree of Life. ' : 'A ' + n + 'ª esfera da Árvore da Vida. ') + primeiraFrase(s.basico),
        cartas: (s.carta || []).filter(function (id) { return /^[PCED]\d\d$/.test(id); }).map(carta).filter(Boolean) });
    }
    if (n >= 11 && n <= 32) {
      var c = LINHA[n], ca = cartaDaLetra(c.hebraico.charAt(0));
      out.push(EN ? { tipo: 'caminho', n: n, titulo: 'Path ' + n + ': the letter ' + c.nome + ' (' + c.hebraico.charAt(0) + '), “' + c.significado + '”', texto: 'Joins ' + LINHA[c.liga[0]].nome + ' to ' + LINHA[c.liga[1]].nome + '. ' + (c.ceu && c.ceu.pt ? 'In 777: ' + c.ceu.pt + '.' : ''), cartas: ca ? [ca] : [] } :
        { tipo: 'caminho', n: n, titulo: 'Caminho ' + n + ': a letra ' + c.nome + ' (' + c.hebraico.charAt(0) + '), “' + c.significado + '”', texto: 'Liga ' + LINHA[c.liga[0]].nome + ' a ' + LINHA[c.liga[1]].nome + '. ' + (c.ceu && c.ceu.pt ? 'No 777: ' + c.ceu.pt + '.' : ''), cartas: ca ? [ca] : [] });
    }
    var l = LETRA_VALOR[n];
    if (l && !(n >= 11 && n <= 32 && l.n === n)) {
      var cl = cartaDaLetra(l.hebraico.charAt(0));
      out.push(EN ? { tipo: 'letra', n: l.n, titulo: n + ' is the value of the letter ' + l.nome + ' (' + l.hebraico.charAt(0) + '), “' + l.significado + '”', texto: 'It is path ' + l.n + ' of the Tree, between ' + LINHA[l.liga[0]].nome + ' and ' + LINHA[l.liga[1]].nome + '.', cartas: cl ? [cl] : [] } :
        { tipo: 'letra', n: l.n, titulo: n + ' é o valor da letra ' + l.nome + ' (' + l.hebraico.charAt(0) + '), “' + l.significado + '”', texto: 'É o caminho ' + l.n + ' da Árvore, entre ' + LINHA[l.liga[0]].nome + ' e ' + LINHA[l.liga[1]].nome + '.', cartas: cl ? [cl] : [] });
    }
    TAB.linhas.forEach(function (x) {
      if (x.numero_mistico === n && n > 1) out.push(EN ? { tipo: 'mistico', n: x.n, titulo: n + ' is the mystic number of ' + x.nome, texto: 'The sum of 1 to ' + x.n + ' (Liber 777, mystic number column).', cartas: [] } :
        { tipo: 'mistico', n: x.n, titulo: n + ' é o número místico de ' + x.nome, texto: 'A soma de 1 a ' + x.n + ' (Liber 777, coluna do número místico).', cartas: [] });
    });
    return out;
  }

  /* ---------------- língua ---------------- */
  function chave(t) { return semAcento(String(t)).toLowerCase().replace(/[^a-z0-9א-תͰ-Ͽ]+/g, '').replace(/j/g, 'i').replace(/v/g, 'u'); }
  function famosoDe(txt) {
    var k = chave(txt); if (!k || !FAM) return null;
    for (var i = 0; i < FAM.length; i++) {
      var m = FAM[i];
      if ([m.mote, m.extenso, m.hebraico, m.grego].some(function (x) { return x && chave(x) === k; })) return m;
    }
    return null;
  }
  function palavrasHebraicas(txt) {
    // nomes do 777 escritos em letras latinas (Chesed, Binah…) ou em letras hebraicas
    if (!DADOS) return [];
    var ws = String(txt).split(/[\s,.;:!?-]+/).filter(Boolean), out = [];
    ws.forEach(function (w) {
      var k = chave(w);
      DADOS.palavras.forEach(function (p) {
        if ((chave(p[1]) === k || p[0].replace(/ /g, '') === w) && out.indexOf(p) < 0) out.push(p);
      });
    });
    return out;
  }
  function lingua(txt) {
    if (HEB_RE.test(txt)) return { cod: 'he', nome: EN ? 'Hebrew' : 'Hebraico' };
    if (GRE_RE.test(txt)) return { cod: 'el', nome: EN ? 'Greek' : 'Grego' };
    var ws = txt.split(/\s+/).filter(Boolean);
    if (ws.length && ws.every(function (w) { return /^([A-Za-z]\.)+[A-Za-z]?\.?$/.test(w); })) return { cod: 'sigla', nome: EN ? 'Initials' : 'Sigla' };
    var la = LT.analisa(txt), mk = LT.marcas(txt);
    if (la.total && la.conhecidas >= Math.max(1, Math.ceil(la.total / 2)) && la.conhecidas > mk.pt && la.conhecidas > mk.en) return { cod: 'la', nome: EN ? 'Latin' : 'Latim', la: la };
    if (mk.pt && mk.pt >= mk.en) return { cod: 'pt', nome: EN ? 'Portuguese' : 'Português', la: la };
    if (mk.en) return { cod: 'en', nome: EN ? 'English' : 'Inglês', la: la };
    var palp = la.palavras.filter(function (p) { return p.palpite; }).length;
    if (la.total && (la.conhecidas + palp) >= Math.ceil(la.total / 2)) return { cod: 'la?', nome: EN ? 'Maybe Latin' : 'Talvez latim', la: la };
    return { cod: '?', nome: EN ? 'Language not recognized' : 'Língua não reconhecida', la: la };
  }

  /* ---------------- parecidos ---------------- */
  function bigramas(s) { s = chave(s); var b = {}; for (var i = 0; i < s.length - 1; i++) b[s.substr(i, 2)] = (b[s.substr(i, 2)] || 0) + 1; return b; }
  function dice(a, b) {
    var A = bigramas(a), B = bigramas(b), n = 0, t = 0, k;
    for (k in A) { t += A[k]; if (B[k]) n += Math.min(A[k], B[k]); }
    for (k in B) t += B[k];
    return t ? 2 * n / t : 0;
  }
  function lemas(la) { var o = {}; (la && la.palavras || []).forEach(function (p) { if (p.conhecida && /verbo|nome|adj/.test(p.escolha.tipo)) o[p.escolha.lema] = { o: p.escolha, palavra: p.palavra }; }); return o; }
  function formasVerbo(la) { var o = {}; (la && la.palavras || []).forEach(function (p) { if (p.conhecida && p.escolha.tipo === 'verbo') o[p.escolha.cod] = 1; }); return o; }
  function parecidos(txt, A, igual) {
    if (!FAM) return [];
    var mL = lemas(A.la), mF = formasVerbo(A.la), vh = A.g.heb && A.g.heb.valor, red = vh ? reduz(vh).pop() : null;
    return FAM.filter(function (m) { return m !== igual; }).map(function (m) {
      var pontos = 0, porque = [];
      Object.keys(mL).forEach(function (l) {
        if (!m._lemas[l]) return;
        pontos += 3; var x = mL[l], igual = x.palavra.toLowerCase() === m._lemas[l].palavra.toLowerCase();
        if (EN) porque.push('also uses ' + (igual ? 'the word ' + x.palavra.toLowerCase() : x.palavra.toLowerCase() + ' and ' + m._lemas[l].palavra.toLowerCase() + ', forms of the same word') + (x.o.tipo === 'verbo' ? '' : ' (' + x.o.pt + ')'));
        else porque.push('também usa ' + (igual ? 'a palavra ' + x.palavra.toLowerCase() : x.palavra.toLowerCase() + ' e ' + m._lemas[l].palavra.toLowerCase() + ', formas da mesma palavra') + (x.o.tipo === 'verbo' ? '' : ' (' + x.o.pt + ')'));
      });
      Object.keys(mF).forEach(function (f) {
        if (m._formas[f] && (f === 'fu1' || f === 'f1' || f === 'i' || f === 's3' || f === 'p1')) {
          var d = LT.DIZ[f]; pontos += 2; porque.push(EN ? 'is also a verb in the ' + d[0] + (d[1] ? ', with “' + d[1] + '”' : '') : 'também é um verbo no ' + d[0] + (d[1] ? ', com “' + d[1] + '”' : ''));
        }
      });
      if (vh && m._vh === vh) { pontos += 3; porque.push((EN ? 'same value in Hebrew: ' : 'vale o mesmo em hebraico: ') + vh); }
      else if (red && m._vh && reduz(m._vh).pop() === red) { pontos += .5; porque.push((EN ? 'the number reduces to the same ' : 'o número reduz ao mesmo ') + red); }
      var d2 = dice(txt, m.extenso || m.mote);
      if (d2 >= .45) { pontos += 2 * d2; porque.push(EN ? 'it sounds similar' : 'o som é parecido'); }
      return { m: m, pontos: pontos, porque: porque.filter(function (x, i, a) { return a.indexOf(x) === i; }) };
    }).filter(function (x) { return x.pontos >= 2; }).sort(function (a, b) { return b.pontos - a.pontos; }).slice(0, 4);
  }

  /* ---------------- análise na tela ---------------- */
  function fonteLinks(m) {
    return (m.fonte || []).map(function (k) { var f = FONTES[k]; return f ? '<a href="' + esc(f[1]) + '"' + (/^https?:/.test(f[1]) ? ' rel="noopener" target="_blank"' : '') + '>' + esc(f[0]) + '</a>' : ''; }).filter(Boolean).join(' · ');
  }
  function quemHtml(m) {
    return (m.quem ? (m.pagina ? '<a href="' + esc(m.pagina) + '">' + esc(m.quem) + '</a>' : esc(m.quem)) : '') + (m.onde ? (m.quem ? ', ' : '') + esc(m.onde) : '');
  }
  function famosoHtml(m) {
    return '<div class="ma-famoso">' + (m.foto ? '<img src="' + esc(m.foto) + '" alt="' + esc(m.quem) + '" width="72" height="72" loading="lazy">' : '') +
      '<div><p class="ma-quem">' + quemHtml(m) + '</p>' +
      (m.extenso ? '<p class="ma-extenso">' + esc(m.extenso) + '</p>' : '') +
      (m.pt ? '<p class="ma-sentido">“' + esc(m.pt) + '”</p>' : '<p class="ma-sentido ma-sem">' + (EN ? 'The meaning is not in the sources the site has.' : 'O sentido não está nas fontes que o site tem.') + '</p>') +
      (m.nota ? '<p class="m-sub">' + esc(m.nota) + '</p>' : '') +
      '<p class="nota-pe">' + (EN ? 'Source: ' : 'Fonte: ') + fonteLinks(m) + '</p></div></div>';
  }
  // números que o próprio site explica (o mesmo texto da Gematria do seu nome)
  var NOTAS_SITE = EN ? { 93: ['93 is the number of the Greek words Thelema (will) and Agape (love). That is why Thelemites shorten the greeting to 93.', 'en/o-que-e-thelema.html', 'What is Thelema'] } :
    { 93: ['93 é o número das palavras gregas Thelema (vontade) e Agape (amor). Por isso os thelemitas abreviam a saudação como 93.', 'o-que-e-thelema.html', 'O que é Thelema'] };
  function linguaHtml(txt, L, famoso) {
    var h = '<section class="painel ma-bloco"><p class="passo-num">' + (EN ? 'What it means' : 'O que quer dizer') + '</p><h3>' + esc(L.nome) + '</h3>';
    var hb = palavrasHebraicas(txt);
    if (L.cod === 'la' || L.cod === 'la?' || ((L.cod === '?' || L.cod === 'en') && L.la && L.la.conhecidas)) {
      var la = L.la;
      h += '<table class="tabela-simples ma-tabela"><thead><tr>' + (EN ? '<th>Word</th><th>What it is</th><th>Meaning</th>' : '<th>Palavra</th><th>O que é</th><th>Sentido</th>') + '</tr></thead><tbody>' + la.palavras.map(function (p) {
        if (!p.conhecida) return '<tr><td lang="la">' + esc(p.palavra) + '</td><td colspan="2" class="ma-sem">' + (EN ? 'Not in the site’s dictionary.' + (p.palpite ? ' From the ending, it ' + esc(p.palpite) + '.' : '') : 'Não está no dicionário do site.' + (p.palpite ? ' Pela terminação, ' + esc(p.palpite) + '.' : '')) + '</td></tr>';
        var o = p.escolha, mais = (p.outras || []).map(function (x) { return x.pt; }).filter(function (x) { return x !== o.pt; });
        return '<tr><td lang="la">' + esc(p.palavra) + '</td><td>' + esc(la.descreve(o)) + '</td><td>' + esc(o.pt) + (mais.length ? ' <small>(' + (EN ? 'or: ' : 'ou: ') + esc(mais.join('; ')) + ')</small>' : '') + '</td></tr>';
      }).join('') + '</tbody></table>';
      h += '<p class="ma-leitura"><span>' + (EN ? 'Word for word:' : 'Palavra por palavra:') + '</span> ' + esc(la.leitura) + '</p>';
      var fu = la.palavras.filter(function (p) { return p.conhecida && p.escolha.tipo === 'verbo' && p.escolha.cod === 'fu1'; })[0];
      if (fu) {
        var nf = LT.norma(fu.palavra), abo = /[ae]bo$/.test(nf) && nf !== 'perdurabo';
        h += EN ? '<p class="m-sub"><b lang="la">' + esc(fu.palavra) + '</b> is a verb in the future: “I will ' + esc(fu.escolha.ptInf) + '”' + (abo ? '. The same ending as Perdurabo, “I will endure”' : '') + '.</p>' :
          '<p class="m-sub"><b lang="la">' + esc(fu.palavra) + '</b> é um verbo no futuro: “eu vou ' + esc(fu.escolha.ptInf) + '”' + (abo ? '. A mesma terminação de Perdurabo, “perdurarei”' : '') + '.</p>';
      }
      if (la.conhecidas < la.total) h += EN ? '<p class="m-sub">The site’s dictionary is small: ' + la.conhecidas + ' of ' + la.total + ' words recognized.</p>' : '<p class="m-sub">O dicionário do site é pequeno: ' + la.conhecidas + ' de ' + la.total + ' palavras reconhecidas.</p>';
    } else if (L.cod === 'pt') {
      h += EN ? '<p class="m-sub">The motto seems to be in Portuguese. To see a version in Latin, Hebrew and Greek, write each one <a href="' + aqui('#criar') + '">at the end of the page</a>.</p>' :
        '<p class="m-sub">O mote parece estar em português. Para ver uma versão em latim, hebraico e grego, escreva cada uma <a href="#criar">no fim da página</a>.</p>';
    } else if (L.cod === 'en') {
      h += EN ? '<p class="m-sub">The motto seems to be in English. The versions in Latin, Hebrew and Greek can be written <a href="' + aqui('#criar') + '">at the end of the page</a>.</p>' :
        '<p class="m-sub">O mote parece estar em inglês. As versões em latim, hebraico e grego podem ser escritas <a href="#criar">no fim da página</a>.</p>';
    } else if (L.cod === 'sigla') {
      h += EN ? '<p class="m-sub">Initials only, like V.V.V.V.V. Without the words spelled out, the site has no way to tell the meaning.</p>' :
        '<p class="m-sub">Só iniciais, como V.V.V.V.V. Sem as palavras por extenso, o site não tem como dizer o sentido.</p>';
    } else if (L.cod === 'he' || L.cod === 'el') {
      if (!hb.length && !famoso) h += EN ? '<p class="m-sub">This word is not among the Liber 777 words the site has.</p>' : '<p class="m-sub">Esta palavra não está entre as palavras do Liber 777 que o site tem.</p>';
    } else {
      h += EN ? '<p class="m-sub">I did not recognize the language. The site’s dictionary has Latin; Hebrew and Greek show up when written in their own letters.</p>' :
        '<p class="m-sub">Não reconheci a língua. O dicionário do site tem latim; hebraico e grego aparecem quando escritos com as letras deles.</p>';
    }
    if (hb.length) h += '<p class="g-iguais-t">' + (EN ? 'Hebrew words from Liber 777:' : 'Palavras hebraicas do Liber 777:') + '</p><ul class="g-iguais">' + hb.map(function (p) { return '<li><span class="heb">' + esc(p[0]) + '</span> <b>' + esc(p[1]) + '</b> · ' + esc(p[2]) + '</li>'; }).join('') + '</ul>';
    return h + '</section>';
  }
  function iguaisHtml(n, quem) {
    var h = '', nota = DADOS && DADOS.numeros[String(n)], pal = DADOS ? DADOS.palavras.filter(function (p) { return p[3] === n; }) : [];
    var fam = (FAM || []).filter(function (m) { return m._vh === n && m !== quem; });
    if (nota) h += '<blockquote class="g-nota"><p>' + esc(nota) + '</p><cite>' + (EN ? 'Crowley on ' + n + ', in The Equinox I, no. 5' : 'Crowley sobre o ' + n + ', no Equinox I, nº 5') + '</cite></blockquote>';
    if (NOTAS_SITE[n]) h += '<blockquote class="g-nota"><p>' + esc(NOTAS_SITE[n][0]) + '</p><cite><a href="' + NOTAS_SITE[n][1] + '">' + esc(NOTAS_SITE[n][2]) + '</a></cite></blockquote>';
    if (pal.length) h += '<p class="g-iguais-t">' + (EN ? 'Liber 777 words that also add up to ' : 'Palavras do Liber 777 que também valem ') + n + ':</p><ul class="g-iguais">' + pal.map(function (p) { return '<li><span class="heb">' + esc(p[0]) + '</span> <b>' + esc(p[1]) + '</b>' + (p[2] ? ' · ' + esc(p[2]) : '') + '</li>'; }).join('') + '</ul>';
    if (fam.length) h += '<p class="g-iguais-t">' + (EN ? 'Famous mottos that also add up to ' : 'Motes famosos que também valem ') + n + ':</p><ul class="g-iguais">' + fam.map(function (m) { return '<li><button type="button" class="ma-link" data-mote="' + esc(m.mote) + '">' + esc(m.mote) + '</button>' + (m.quem ? ' · ' + esc(m.quem) : '') + '</li>'; }).join('') + '</ul>';
    if (!h) h = EN ? '<p class="g-sem">' + n + ' is not among the numbers Crowley commented on, nor among the 777 words the site has.</p>' : '<p class="g-sem">O ' + n + ' não está entre os números que Crowley comentou nem entre as palavras do 777 que o site tem.</p>';
    return h;
  }
  // o número, a soma dos algarismos até sobrar um, e o que cada número desta cadeia é na Árvore
  function itensArvore(n) {
    var cadeia = reduz(n), vistos = {}, itens = [];
    cadeia.forEach(function (x) { arvore(x).forEach(function (a) { var k = a.tipo + a.n; if (vistos[k]) return; vistos[k] = 1; a.de = x; itens.push(a); }); });
    return { cadeia: cadeia, itens: itens };
  }
  function arvoreHtml(AV) {
    var cadeia = AV.cadeia, itens = AV.itens;
    var h = '<section class="painel ma-bloco"><p class="passo-num">' + (EN ? 'Where it sits on the Tree of Life' : 'Onde fica na Árvore da Vida') + '</p><h3>' + cadeia.join(' → ') + '</h3>';
    h += EN ? '<p class="m-sub ma-explica">The Tree of Life has 10 spheres (numbers 1 to 10) and 22 paths between them (11 to 32). Each one has its own cards in the Thoth Tarot.</p>' :
      '<p class="m-sub ma-explica">A Árvore da Vida tem 10 esferas (números de 1 a 10) e 22 caminhos entre elas (de 11 a 32). Cada uma tem as suas cartas do Tarô de Thoth.</p>';
    if (cadeia.length > 1) h += '<p class="m-sub">' + (EN ? 'Adding the digits until only one is left: ' : 'Somando os algarismos até sobrar um só: ') + cadeia.slice(0, -1).map(function (x) { return String(x).split('').join(' + ') + ' = ' + reduz(x)[1]; }).join('; ') + '.</p>';
    if (!itens.length) h += EN ? '<p class="g-sem">None of these numbers is a sphere, a path or the value of a letter.</p>' : '<p class="g-sem">Nenhum destes números é uma esfera, um caminho ou o valor de uma letra.</p>';
    h += itens.map(function (a) {
      var porque = (EN ? 'the number ' : 'o número ') + a.de + ': ' + a.titulo;
      return '<div class="ma-arv"><p class="ma-arv-n">' + a.de + '</p><div><p class="ma-arv-t"><a href="' + PRE + '777.html#' + a.n + '" data-esfera="' + a.n + '">' + esc(a.titulo) + '</a></p><p class="m-sub">' + esc(a.texto) + '</p>' +
        (a.cartas.length ? '<div class="ma-cartas">' + a.cartas.map(function (c) { return cartaHtml(c, porque); }).join('') + '</div>' : '') + '</div></div>';
    }).join('');
    return h + '</section>';
  }
  function gematriaHtml(A) {
    var g = A.g, n = g.heb ? g.heb.valor : g.gre.valor;
    var h = '<section class="painel ma-bloco"><p class="passo-num">' + (EN ? 'What the motto adds up to' : 'Quanto vale o mote') + '</p>';
    h += (EN ? '<p class="m-sub ma-explica">In gematria, each Hebrew or Greek letter is also a number. The value of the motto is the sum of its letters.</p>' :
      '<p class="m-sub ma-explica">Na gematria, cada letra hebraica ou grega também é um número. O valor do mote é a soma das letras.</p>') + '<div class="g-valores ma-valores">';
    if (g.heb) h += '<div><b class="g-num">' + g.heb.valor + '</b><small>' + (EN ? 'in Hebrew' : 'em hebraico') + ' · <span class="heb" dir="rtl" lang="he">' + esc(g.heb.texto) + '</span></small></div>';
    if (g.gre) h += '<div><b class="g-num">' + g.gre.valor + '</b><small>' + (EN ? 'in Greek' : 'em grego') + ' · <span lang="el">' + esc(g.gre.texto) + '</span></small></div>';
    h += '</div>';
    if ((g.heb && !g.heb.direto) || (g.gre && !g.gre.direto)) h += EN ? '<p class="m-sub">The motto is in Latin letters. It goes into Hebrew and Greek letters by sound, with the same table as <a href="en/gematria.html">Gematria of your name</a>. The books give no value to Latin.</p>' :
      '<p class="m-sub">O mote está em letras latinas. Ele passa para as letras hebraicas e gregas pelo som, pela mesma tabela da <a href="gematria.html">Gematria do seu nome</a>. Os livros não dão valor ao latim.</p>';
    h += iguaisHtml(n, A.famoso);
    if (g.heb && g.gre && g.gre.valor !== g.heb.valor && DADOS && DADOS.numeros[String(g.gre.valor)]) h += '<blockquote class="g-nota"><p>' + esc(DADOS.numeros[String(g.gre.valor)]) + '</p><cite>' + (EN ? 'Crowley on ' + g.gre.valor + ' (the value in Greek), in The Equinox I, no. 5' : 'Crowley sobre o ' + g.gre.valor + ' (o valor em grego), no Equinox I, nº 5') + '</cite></blockquote>';
    return h + '</section>';
  }
  function parecidosHtml(lista) {
    if (!lista.length) return '';
    return '<section class="painel ma-bloco"><p class="passo-num">' + (EN ? 'Similar famous mottos' : 'Motes famosos parecidos') + '</p><ul class="ma-parecidos">' + lista.map(function (x) {
      var m = x.m;
      return '<li><button type="button" class="ma-link ma-par-mote" data-mote="' + esc(m.mote) + '">' + esc(m.mote) + '</button>' + (m.pt ? ' <span class="ma-par-pt">“' + esc(m.pt) + '”</span>' : '') +
        '<small>' + quemHtml(m) + '</small><small class="ma-porque">' + esc(x.porque.join('; ')) + '</small></li>';
    }).join('') + '</ul></section>';
  }
  function itemPrincipal(AV) { return AV.itens.filter(function (a) { return a.tipo === 'esfera' || a.tipo === 'caminho'; })[0] || AV.itens[0] || null; }
  // "Em resumo": só junta o que a análise já achou, em frases curtas
  function resumoHtml(txt, L, A, AV, lista, tema) {
    if (EN) return resumoHtmlEn(txt, L, A, AV, lista, tema);
    var f = [], m = A.famoso, g = A.g;
    // o sentido
    if (m && m.pt) f.push('<b>' + esc(txt) + '</b> quer dizer “' + esc(m.pt) + '”' + (m.lingua ? ', em ' + esc(m.lingua) : '') + '.');
    else if (L.la && (L.cod === 'la' || L.cod === 'la?') && L.la.conhecidas === L.la.total) f.push('<b>' + esc(txt) + '</b> é latim. Palavra por palavra: “' + esc(L.la.leitura) + '”.');
    else if (L.la && (L.cod === 'la' || L.cod === 'la?') && L.la.conhecidas) f.push('<b>' + esc(txt) + '</b> parece latim. O dicionário do site reconhece ' + L.la.conhecidas + ' de ' + L.la.total + ' palavras.');
    else if (L.cod === 'pt' || L.cod === 'en') f.push('<b>' + esc(txt) + '</b> está em ' + (L.cod === 'pt' ? 'português' : 'inglês') + '. Muitos motes são em latim, hebraico ou grego; dá para escrever essas versões <a href="#criar">no fim da página</a>.');
    else if (L.cod === 'sigla') f.push('<b>' + esc(txt) + '</b> são só iniciais: sem as palavras, não dá para dizer o sentido.');
    else if (m && !m.pt) f.push('As fontes do site não dizem o sentido de <b>' + esc(txt) + '</b>.');
    // de quem é
    if (m && m.quem) f.push('Foi o mote de ' + esc(m.quem) + (m.onde ? ' (' + esc(m.onde) + ')' : '') + '.');
    else if (m && m.onde) f.push('Vem de ' + esc(m.onde) + '.');
    // o número
    if (g.heb || g.gre) {
      var n = g.heb ? g.heb.valor : g.gre.valor;
      var t = (g.heb ? 'Em letras hebraicas vale <b>' + g.heb.valor + '</b>' : 'Em letras gregas vale <b>' + g.gre.valor + '</b>') + (g.heb && g.gre ? '; em gregas, ' + g.gre.valor : '') + '.';
      if (AV.cadeia.length > 1) t += ' Somando os algarismos: ' + AV.cadeia.join(' → ') + '.';
      f.push(t);
      var esf = itemPrincipal(AV);
      if (esf) {
        var cs = esf.cartas.map(function (c) { return c.nome; });
        f.push('Na Árvore da Vida, o ' + esf.de + ' é ' + (esf.tipo === 'esfera' ? 'a esfera ' + esc(LINHA[esf.n].nome) + ' (' + esc(LINHA[esf.n].significado) + ')' : esf.tipo === 'caminho' ? 'o caminho da letra ' + esc(LINHA[esf.n].nome) : esc(esf.titulo.replace(/^\d+ é /, ''))) +
          (cs.length ? ', com ' + (cs.length > 1 ? 'as cartas ' + esc(cs.slice(0, -1).join(', ')) + ' e ' + esc(cs[cs.length - 1]) : 'a carta ' + esc(cs[0])) : '') + '.');
      }
      var com = [n].concat(g.gre && g.heb ? [g.gre.valor] : []).filter(function (x, i, a) { return a.indexOf(x) === i && DADOS && DADOS.numeros[String(x)]; });
      if (com.length) f.push('Crowley escreveu sobre o ' + (com.length > 1 ? com.slice(0, -1).join(', o ') + ' e o ' + com[com.length - 1] : com[0]) + (com.length > 1 ? ' (as frases estão' : ' (a frase está') + ' mais abaixo).');
      else if (n) f.push('Crowley não comentou este número no texto que o site usa.');
    }
    if (lista.length) f.push(lista.length === 1 ? 'Há um mote famoso parecido, no fim.' : 'Há ' + lista.length + ' motes famosos parecidos, no fim.');
    var h = '<section class="painel ma-resumo"><p class="passo-num">Em resumo</p>' + f.map(function (x) { return '<p>' + x + '</p>'; }).join('');
    var bt = [];
    if (m && m.quem) bt.push('<button type="button" class="botao peq" data-ir-ajuda="' + (tema ? esc(tema.id) : '') + '">Quero um mote só meu, parecido</button>');
    else if (tema) bt.push('<button type="button" class="botao peq" data-ir-ajuda="' + esc(tema.id) + '">Ver ideias sobre ' + esc(tema.nome.toLowerCase()) + '</button>');
    if (bt.length) h += '<div class="linha-botoes">' + bt.join('') + '</div>';
    h += '<div class="m-insta ma-insta"><button type="button" class="botao cheio peq" data-compartilhar>Compartilhar nas redes</button>' +
      '<button type="button" class="botao peq" data-copiar-link>Copiar link</button><span>foto ou vídeo · Instagram, TikTok, WhatsApp e mais</span></div>';
    return h + '</section>';
  }
  function resumoHtmlEn(txt, L, A, AV, lista, tema) {
    var f = [], m = A.famoso, g = A.g;
    // the meaning
    if (m && m.pt) f.push('<b>' + esc(txt) + '</b> means “' + esc(m.pt) + '”' + (m.lingua ? ', in ' + esc(nomeLingua(m.lingua)) : '') + '.');
    else if (L.la && (L.cod === 'la' || L.cod === 'la?') && L.la.conhecidas === L.la.total) f.push('<b>' + esc(txt) + '</b> is Latin. Word for word: “' + esc(L.la.leitura) + '”.');
    else if (L.la && (L.cod === 'la' || L.cod === 'la?') && L.la.conhecidas) f.push('<b>' + esc(txt) + '</b> looks like Latin. The site’s dictionary recognizes ' + L.la.conhecidas + ' of ' + L.la.total + ' words.');
    else if (L.cod === 'pt' || L.cod === 'en') f.push('<b>' + esc(txt) + '</b> is in ' + (L.cod === 'pt' ? 'Portuguese' : 'English') + '. Many mottos are in Latin, Hebrew or Greek; you can write those versions <a href="' + aqui('#criar') + '">at the end of the page</a>.');
    else if (L.cod === 'sigla') f.push('<b>' + esc(txt) + '</b> is only initials: without the words, the meaning cannot be told.');
    else if (m && !m.pt) f.push('The site’s sources do not give the meaning of <b>' + esc(txt) + '</b>.');
    // whose it was
    if (m && m.quem) f.push('It was the motto of ' + esc(m.quem) + (m.onde ? ' (' + esc(m.onde) + ')' : '') + '.');
    else if (m && m.onde) f.push('It comes from ' + esc(m.onde) + '.');
    // the number
    if (g.heb || g.gre) {
      var n = g.heb ? g.heb.valor : g.gre.valor;
      var t = (g.heb ? 'In Hebrew letters it adds up to <b>' + g.heb.valor + '</b>' : 'In Greek letters it adds up to <b>' + g.gre.valor + '</b>') + (g.heb && g.gre ? '; in Greek, ' + g.gre.valor : '') + '.';
      if (AV.cadeia.length > 1) t += ' Adding the digits: ' + AV.cadeia.join(' → ') + '.';
      f.push(t);
      var esf = itemPrincipal(AV);
      if (esf) {
        var cs = esf.cartas.map(function (c) { return c.nome; });
        f.push('On the Tree of Life, ' + esf.de + ' is ' + (esf.tipo === 'esfera' ? 'the sphere ' + esc(LINHA[esf.n].nome) + ' (' + esc(LINHA[esf.n].significado) + ')' : esf.tipo === 'caminho' ? 'the path of the letter ' + esc(LINHA[esf.n].nome) : esc(esf.titulo.replace(/^\d+ is /, ''))) +
          (cs.length ? ', with ' + (cs.length > 1 ? 'the cards ' + esc(cs.slice(0, -1).join(', ')) + ' and ' + esc(cs[cs.length - 1]) : 'the card ' + esc(cs[0])) : '') + '.');
      }
      var com = [n].concat(g.gre && g.heb ? [g.gre.valor] : []).filter(function (x, i, a) { return a.indexOf(x) === i && DADOS && DADOS.numeros[String(x)]; });
      if (com.length) f.push('Crowley wrote about ' + (com.length > 1 ? com.slice(0, -1).join(', ') + ' and ' + com[com.length - 1] : com[0]) + (com.length > 1 ? ' (the sentences are' : ' (the sentence is') + ' further down).');
      else if (n) f.push('Crowley did not comment on this number in the text the site uses.');
    }
    if (lista.length) f.push(lista.length === 1 ? 'There is one similar famous motto, at the end.' : 'There are ' + lista.length + ' similar famous mottos, at the end.');
    var h = '<section class="painel ma-resumo"><p class="passo-num">In short</p>' + f.map(function (x) { return '<p>' + x + '</p>'; }).join('');
    var bt = [];
    if (m && m.quem) bt.push('<button type="button" class="botao peq" data-ir-ajuda="' + (tema ? esc(tema.id) : '') + '">I want a motto of my own, like this one</button>');
    else if (tema) bt.push('<button type="button" class="botao peq" data-ir-ajuda="' + esc(tema.id) + '">See ideas about ' + esc(tema.nome.toLowerCase()) + '</button>');
    if (bt.length) h += '<div class="linha-botoes">' + bt.join('') + '</div>';
    h += '<div class="m-insta ma-insta"><button type="button" class="botao cheio peq" data-compartilhar>Share on social media</button>' +
      '<button type="button" class="botao peq" data-copiar-link>Copy link</button><span>photo or video · Instagram, TikTok, WhatsApp and more</span></div>';
    return h + '</section>';
  }
  function analisa(txt, rolar) {
    txt = String(txt || '').trim();
    var res = $('#ma-res');
    if (!txt) { res.hidden = true; return; }
    var famoso = famosoDe(txt);
    // o mote famoso em hebraico ou grego conta pelas letras dele, mesmo escrito aqui em letras latinas
    var g = famoso ? gematria(txt, famoso.hebraico, famoso.grego) : gematria(txt);
    var L = lingua(famoso && famoso.extenso && chave(famoso.mote) === chave(txt) ? famoso.extenso : txt);
    if (famoso && famoso.lingua === 'hebraico') L = { cod: 'he', nome: EN ? 'Hebrew' : 'Hebraico' };
    if (famoso && famoso.lingua === 'grego') L = { cod: 'el', nome: EN ? 'Greek' : 'Grego' };
    if (famoso && famoso.lingua === 'gaélico') L = { cod: 'ga', nome: EN ? 'Gaelic' : 'Gaélico' };
    if (famoso && !famoso.lingua && L.cod !== 'la') L = { cod: 'x', nome: EN ? 'Language not given' : 'Língua não informada', la: null };
    var A = { g: g, la: L.la, famoso: famoso };
    var AV = (g.heb || g.gre) ? itensArvore(g.heb ? g.heb.valor : g.gre.valor) : { cadeia: [], itens: [] };
    var lista = parecidos(txt, A, famoso), tema = temaDe(L.la, famoso);
    atual = { txt: txt, L: L, A: A, AV: AV, famoso: famoso };
    var h = '<header class="m-capa ma-capa"><p class="passo-num">' + (EN ? 'The motto' : 'O mote') + '</p><h2 class="m-titulo">' + esc(txt) + '</h2>' + (famoso ? famosoHtml(famoso) : '') + '</header>';
    h += resumoHtml(txt, L, A, AV, lista, tema);
    if (L.cod === 'x') h += EN ? '<section class="painel ma-bloco"><p class="passo-num">What it means</p><p class="m-sub">The site’s sources give neither the language nor the meaning of this motto.</p></section>' :
      '<section class="painel ma-bloco"><p class="passo-num">O que quer dizer</p><p class="m-sub">As fontes do site não dizem a língua nem o sentido deste mote.</p></section>';
    else h += linguaHtml(L.la && famoso && famoso.extenso && chave(famoso.mote) === chave(txt) ? famoso.extenso : txt, L, famoso);
    if (g.heb || g.gre) { h += gematriaHtml(A); h += arvoreHtml(AV); }
    else h += EN ? '<section class="painel ma-bloco"><p class="passo-num">What the motto adds up to</p><p class="g-sem">No letters to count.</p></section>' :
      '<section class="painel ma-bloco"><p class="passo-num">Quanto vale o mote</p><p class="g-sem">Sem letras para contar.</p></section>';
    h += parecidosHtml(lista);
    h += EN ? '<p class="nota-pe ma-fontes">Letter values: Liber 777, Table VI (Hebrew) and column CLXXXV (Greek). Spheres, paths and cards: Liber 777 and The Book of Thoth. What Crowley said about the numbers: “The Temple of Solomon the King,” The Equinox, vol. I, no. 5. Latin: the site’s dictionary.</p>' :
      '<p class="nota-pe ma-fontes">Valores das letras: Liber 777, Tabela VI (hebraico) e coluna CLXXXV (grego). Esferas, caminhos e cartas: Liber 777 e Livro de Thoth. O que Crowley disse dos números: “The Temple of Solomon the King”, The Equinox, vol. I, nº 5. Latim: dicionário do site.</p>';
    res.innerHTML = h; res.hidden = false;
    // o mote vai para o endereço (?m=), para poder voltar a ele; os outros parâmetros (como ?parado=1) ficam
    try {
      var q = location.search.replace(/^\?/, '').split('&').filter(function (x) { return x && !/^m=/.test(x); });
      q.push('m=' + encodeURIComponent(txt));
      history.replaceState(null, '', location.pathname + '?' + q.join('&'));
    } catch (e) {}
    if (rolar) res.scrollIntoView({ behavior: suave(), block: 'start' });
  }
  function suave() { return matchMedia('(prefers-reduced-motion: reduce)').matches || /[?&]parado=1/.test(location.search) ? 'auto' : 'smooth'; }

  /* ---------------- compartilhar: link e arte para as redes (assets/redes.js) ---------------- */
  function linkDe(M) { return (NO_APP || !/^https?:$/.test(location.protocol) ? PAGINA : location.origin + location.pathname) + '?m=' + encodeURIComponent(M.txt); }
  var avisoT = 0;
  function aviso(t) { var a = $('#m-aviso'); if (!a) return; a.textContent = t; a.classList.add('on'); clearTimeout(avisoT); avisoT = setTimeout(function () { a.classList.remove('on'); }, 3600); }
  function copiaLink() {
    if (!atual || !RD) return;
    RD.copia(linkDe(atual)).then(function () { aviso(EN ? 'Link copied. Whoever opens it sees this motto.' : 'Link copiado. Quem abrir vê este mote.'); }, function () { aviso(EN ? 'Could not copy.' : 'Não deu para copiar.'); });
  }
  function nomeArquivo(M) { return 'mote-' + (semAcento(M.txt).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || (EN ? 'magical' : 'magico')); }
  // o sentido em português, só quando a página sabe: o do mote famoso ou o latim todo reconhecido
  function sentidoDe(M) {
    if (M.famoso && M.famoso.pt) return M.famoso.pt;
    var la = M.L.la;
    if (la && (M.L.cod === 'la' || M.L.cod === 'la?') && la.total && la.conhecidas === la.total) return la.leitura;
    return '';
  }
  // o que a arte mostra: o mesmo que o "Em resumo"
  function dadosArte(M) {
    var g = M.A.g, esf = itemPrincipal(M.AV), onde = '';
    if (esf) onde = esf.tipo === 'esfera' ? (EN ? 'The sphere ' : 'A esfera ') + LINHA[esf.n].nome + ' (' + LINHA[esf.n].significado + ')' :
      esf.tipo === 'caminho' ? (EN ? 'Path ' + esf.n + ', of the letter ' : 'O caminho ' + esf.n + ', da letra ') + LINHA[esf.n].nome + ' (' + LINHA[esf.n].hebraico.charAt(0) + ')' : maiuscula(esf.titulo.replace(EN ? /^\d+ is / : /^\d+ é /, ''));
    return { txt: M.txt, pt: sentidoDe(M), quem: M.famoso && M.famoso.quem ? M.famoso.quem : '', heb: g.heb, gre: g.gre, cadeia: M.AV.cadeia, de: esf ? esf.de : null, onde: onde,
      cartas: esf ? esf.cartas.slice(0, 4) : [] };
  }
  /* 9:16 e 4:5; o pé (fim, conv1, conv2, selo, seloH) é o mesmo da Gematria do seu nome */
  var FORMATOS = {
    '9x16': { W: 1080, H: 1920, top: 150, mote: 300, moteF: 130, moteL: 3, pt: 44, val: 150, valF: 120, rot: 80, cw: 290, cartaMax: 420,
      fim: 1530, conv1: 1600, conv2: 1668, selo: 1712, seloH: 104 },
    '4x5': { W: 1080, H: 1350, top: 84, mote: 196, moteF: 104, moteL: 2, pt: 36, val: 110, valF: 92, rot: 62, cw: 150, cartaMax: 250,
      fim: 1052, conv1: 1110, conv2: 1168, selo: 1196, seloH: 90 }
  };
  var SERIF = '"Cormorant", "Cormorant Garamond", Georgia, serif';
  // quebra o texto em até "max" linhas, diminuindo a letra até caber
  function linhasCabem(g, txt, px, larg, max, peso, familia) {
    for (var p = px; p >= 40; p -= 4) {
      g.font = peso + ' ' + p + 'px ' + familia;
      var pal = String(txt).split(/\s+/), ls = [], l = '';
      pal.forEach(function (w) { var t = l ? l + ' ' + w : w; if (g.measureText(t).width > larg && l) { ls.push(l); l = w; } else l = t; });
      if (l) ls.push(l);
      if (ls.length <= max && ls.every(function (x) { return g.measureText(x).width <= larg; })) return { px: p, linhas: ls };
    }
    return { px: 40, linhas: ls };
  }
  // uma linha: diminui a letra até 24px; se ainda não couber, corta com reticências
  function cabeLinha(g, txt, x, y, px, larg, familia) {
    var p = px; g.font = '500 ' + p + 'px ' + familia;
    while (p > 24 && g.measureText(txt).width > larg) { p -= 2; g.font = '500 ' + p + 'px ' + familia; }
    var t = String(txt);
    if (g.measureText(t).width > larg) { while (t.length > 1 && g.measureText(t + '…').width > larg) t = t.slice(0, -1); t = t.replace(/\s+$/, '') + '…'; }
    g.fillText(t, x, y);
  }
  function preparaArte(M) {
    var D = dadosArte(M);
    return Promise.all(D.cartas.map(function (c) { return RD.carregaImg('img/thoth/' + c.id + '.jpg').catch(function () { return null; }); })
      .concat([document.fonts && document.fonts.ready ? document.fonts.ready : 0])).then(function (im) {
      D.imgs = im.slice(0, D.cartas.length).filter(Boolean);
      return D;
    });
  }
  function desenhaArte(g, D, t, L, foto) {
    var W = L.W, cx = W / 2, f = RD.facil;
    if (foto) t = 99;
    function ap(ini) { return foto ? 1 : f((t - ini) / .7); }
    RD.fundo(g, W, L.H);
    g.textAlign = 'center';
    g.globalAlpha = ap(0); g.fillStyle = '#d9b36c'; g.font = '500 30px "Mono", "JetBrains Mono", monospace'; g.fillText(EN ? 'MY MAGICAL MOTTO' : 'MEU MOTE MÁGICO', cx, L.top);
    // o mote, grande
    var a = ap(.3), q = linhasCabem(g, D.txt, L.moteF, 940, L.moteL, '600', SERIF), y = L.mote;
    g.globalAlpha = a; g.fillStyle = '#f6e2ae'; g.font = '600 ' + q.px + 'px ' + SERIF;
    if (HEB_RE.test(D.txt)) g.direction = 'rtl';
    q.linhas.forEach(function (ln, i) { g.fillText(ln, cx, y + (1 - a) * 16 + i * q.px * 1.05); });
    g.direction = 'ltr';
    y += (q.linhas.length - 1) * q.px * 1.05 + L.pt * 1.9;
    // o sentido e de quem foi
    if (D.pt) {
      g.globalAlpha = ap(1); g.fillStyle = '#efe8da'; g.font = 'italic 500 ' + L.pt + 'px ' + SERIF;
      y = RD.paragrafo(g, '“' + D.pt + '”', cx, y, 900, L.pt * 1.25, 2) - L.pt * 1.25 + L.pt * 1.2;
    }
    if (D.quem) { g.globalAlpha = ap(1.2); g.fillStyle = '#c9c1b1'; g.font = '400 30px "Inter", system-ui, sans-serif'; g.fillText((EN ? 'the motto of ' : 'o mote de ') + D.quem, cx, y); y += 46; }
    // os valores em hebraico e em grego
    var vs = [];
    if (D.heb) vs.push({ n: D.heb.valor, sub: EN ? 'in Hebrew' : 'em hebraico', esc: D.heb.texto, rtl: true });
    if (D.gre) vs.push({ n: D.gre.valor, sub: EN ? 'in Greek' : 'em grego', esc: D.gre.texto });
    y += L.val * .35;
    if (vs.length) {
      var yv = y + L.valF;
      vs.forEach(function (v, i) {
        var x = vs.length === 1 ? cx : cx + (i ? 1 : -1) * 230, av = ap(1.6 + i * .3), k = foto ? 1 : f((t - 1.6 - i * .3) / 1.4);
        g.globalAlpha = av; g.fillStyle = '#f6e2ae'; g.font = '700 ' + L.valF + 'px "Inter", system-ui, sans-serif'; g.fillText(String(Math.round(v.n * k)), x, yv);
        g.fillStyle = '#d9b36c'; g.font = '500 26px "Mono", "JetBrains Mono", monospace'; g.fillText(v.sub.toUpperCase(), x, yv + 46);
        g.fillStyle = '#c9c1b1'; if (v.rtl) g.direction = 'rtl';
        cabeLinha(g, v.esc, x, yv + 96, v.rtl ? 40 : 34, vs.length === 1 ? 800 : 420, v.rtl ? '"Times New Roman", serif' : '"Inter", system-ui, sans-serif');
        g.direction = 'ltr';
      });
      y = yv + 96 + L.rot;
    } else {
      g.globalAlpha = ap(1.6); g.fillStyle = '#c9c1b1'; g.font = '400 34px "Inter", system-ui, sans-serif'; g.fillText(EN ? 'No letters to count.' : 'Sem letras para contar.', cx, y + 40); y += 40 + L.rot;
    }
    // a Árvore da Vida: a cadeia, o lugar e as cartas
    if (D.onde) {
      var aa = ap(2.8);
      g.globalAlpha = aa; RD.rotulo(g, (EN ? 'ON THE TREE OF LIFE' : 'NA ÁRVORE DA VIDA') + (D.cadeia.length > 1 ? ' · ' + D.cadeia.join(' → ') : ''), cx, y);
      g.fillStyle = '#efe8da'; g.font = '600 38px "Inter", system-ui, sans-serif';
      y = RD.paragrafo(g, D.onde, cx, y + 58, 940, 48, 2) + 10;
      var n = D.imgs.length;
      var gap = 18, espaco = L.fim - 40 - y, cw = Math.min(L.cw, (940 - (n - 1) * gap) / n, espaco / 1.53);
      // sem lugar para a carta (mote muito longo no 4:5): ficam só os nomes das cartas
      if (n && cw < 96) { g.globalAlpha = ap(3.3); g.fillStyle = '#c9c1b1'; g.font = '500 30px "Inter", system-ui, sans-serif'; RD.paragrafo(g, (n > 1 ? (EN ? 'Cards: ' : 'Cartas: ') : (EN ? 'Card: ' : 'Carta: ')) + D.cartas.map(function (c) { return c.nome; }).join(' · '), cx, y + 30, 960, 38, 2); n = 0; }
      if (n) {
        var x0 = cx - (n * cw + (n - 1) * gap) / 2 + cw / 2;
        D.imgs.forEach(function (im, i) { var ac = ap(3.3 + i * .2); RD.carta(g, im, x0 + i * (cw + gap), y + (1 - ac) * 20, cw, ac); });
        var y2 = y + cw * D.imgs[0].naturalHeight / D.imgs[0].naturalWidth + 46;
        if (y2 < L.fim - 16) { g.globalAlpha = ap(3.8); g.fillStyle = '#c9c1b1'; g.font = '500 28px "Inter", system-ui, sans-serif'; RD.paragrafo(g, D.cartas.map(function (c) { return c.nome; }).join(' · '), cx, y2, 960, 36, 1); }
      }
    }
    g.globalAlpha = 1;
    RD.rodape(g, L, foto ? 1 : f((t - .8) / .8), EN ? 'Analyze your motto, free:' : 'Analise o seu mote, de graça:', PAGINA_CURTA);
  }
  function legenda(M, rede) {
    var D = dadosArte(M), url = PAGINA + '?m=' + encodeURIComponent(M.txt), n = D.heb ? D.heb.valor : D.gre ? D.gre.valor : null;
    if (EN) {
      if (rede.curto) return 'My magical motto: ' + M.txt + (n ? ' (' + n + ')' : '') + '. Analyze yours, free: ' + url;
      var te = 'My magical motto ✶ ' + M.txt + (D.pt ? ', “' + D.pt + '”' : '') + '.';
      if (D.heb || D.gre) te += '\n' + (D.heb ? 'In Hebrew it adds up to ' + D.heb.valor : 'In Greek it adds up to ' + D.gre.valor) + (D.heb && D.gre ? '; in Greek, ' + D.gre.valor : '') + '.';
      if (D.onde) te += '\nOn the Tree of Life: ' + D.onde + (D.cartas.length ? ', with ' + (D.cartas.length > 1 ? 'the cards ' : 'the card ') + D.cartas.map(function (c) { return c.nome; }).join(', ') : '') + '.';
      te += '\n\nAnalyze yours, free: ' + url;
      return rede.tags ? te + '\n\n#thelema #gematria #qabalah #thothtarot #magicalmotto' : te;
    }
    if (rede.curto) return 'Meu mote mágico: ' + M.txt + (n ? ' (' + n + ')' : '') + '. Analise o seu, de graça: ' + url;
    var t = 'Meu mote mágico ✶ ' + M.txt + (D.pt ? ', “' + D.pt + '”' : '') + '.';
    if (D.heb || D.gre) t += '\n' + (D.heb ? 'Em hebraico vale ' + D.heb.valor : 'Em grego vale ' + D.gre.valor) + (D.heb && D.gre ? '; em grego, ' + D.gre.valor : '') + '.';
    if (D.onde) t += '\nNa Árvore da Vida: ' + D.onde + (D.cartas.length ? ', com ' + (D.cartas.length > 1 ? 'as cartas ' : 'a carta ') + D.cartas.map(function (c) { return c.nome; }).join(', ') : '') + '.';
    t += '\n\nAnalise o seu, de graça: ' + url;
    return rede.tags ? t + '\n\n#thelema #gematria #cabala #tarotdethoth #motemagico' : t;
  }
  function abreCompartilhar() {
    if (!atual || !RD) return; var M = atual;
    RD.abrir({ chave: M, prepara: function () { return preparaArte(M); }, desenha: desenhaArte, formatos: FORMATOS, dur: DUR,
      legenda: function (rede) { return legenda(M, rede); }, nome: nomeArquivo(M), pagina: PAGINA + '?m=' + encodeURIComponent(M.txt) });
  }

  /* ---------------- janela: carta, esfera ou caminho ---------------- */
  var DLG = null, VOLTA = null, PENDENTE = null;
  function abreJanela(html, rotulo) {
    DLG = DLG || $('#ma-dlg');
    if (!DLG) return false;
    if (!DLG.open) VOLTA = document.activeElement;
    DLG.innerHTML = '<div class="ma-dlg-in"><button class="ma-dlg-x" type="button" aria-label="' + (EN ? 'Close' : 'Fechar') + '">×</button>' + html + '</div>';
    DLG.setAttribute('aria-label', rotulo);
    DLG.scrollTop = 0;
    if (!DLG.open) {
      if (DLG.showModal) DLG.showModal(); else DLG.setAttribute('open', '');
      document.documentElement.classList.add('ma-trava');
    }
    var x = DLG.querySelector('.ma-dlg-x'); if (x) x.focus({ preventScroll: true });
    return true;
  }
  function fechaJanela() { if (DLG && DLG.open) { if (DLG.close) DLG.close(); else { DLG.removeAttribute('open'); aoFechar(); } } }
  function aoFechar() {
    document.documentElement.classList.remove('ma-trava');
    if (VOLTA && VOLTA.focus && document.contains(VOLTA)) VOLTA.focus({ preventScroll: true });
    VOLTA = null;
  }
  function janelaCarta(id, porque) {
    var c = carta(id); if (!c) return false;
    var at = tr(c.atribuicao);
    var sub = c.tipo === 'maior' ? (EN ? 'Major Arcana ' : 'Arcano maior ') + c.romano + (at ? ' · ' + at : '') : (c.titulo && c.titulo !== at ? c.titulo + ' · ' : '') + (at || '');
    var h = '<img class="ma-dlg-img" src="img/thoth/' + esc(c.id) + '.jpg" alt="' + esc(c.nome) + (EN ? ', Thoth Tarot' : ', Tarô de Thoth') + '" width="175" height="256">' +
      '<div class="ma-dlg-txt"><h3>' + esc(c.nome) + '</h3><p class="ma-dlg-sub">' + esc(sub) + '</p>' +
      (c.palavras && c.palavras.length ? '<p class="ma-dlg-pal">' + esc(c.palavras.join(' · ')) + '</p>' : '') +
      '<p>' + esc(c.leitura) + '</p>' +
      (porque ? '<p class="ma-dlg-porque"><span>' + (EN ? 'Why it is in your motto' : 'Por que está no seu mote') + '</span>' + esc(porque.charAt(0).toUpperCase() + porque.slice(1)) + '.</p>' : '') +
      '<a class="ma-dlg-mais" href="' + paginaCompleta(c) + '">' + (EN ? 'See the full page' : 'Ver página completa') + ' <span aria-hidden="true">→</span></a></div>';
    return abreJanela(h, c.nome);
  }
  function janelaEsfera(n) {
    var l = LINHA[n]; if (!l) return false;
    var esfera = l.tipo === 'sephirah';
    var cs = (l.carta || []).filter(function (id) { return /^(M\d\d|[PCED]\d\d)$/.test(id); }).map(carta).filter(Boolean);
    var onde = EN ? (esfera ? 'The ' + ordinal(n) + ' sphere of the Tree of Life' + (l.posicao ? '. ' + l.posicao : '') : 'Path ' + n + ', between ' + LINHA[l.liga[0]].nome + ' and ' + LINHA[l.liga[1]].nome + (l.ceu && l.ceu.pt ? ' · ' + l.ceu.pt : '')) :
      esfera ? 'A ' + n + 'ª esfera da Árvore da Vida' + (l.posicao ? '. ' + l.posicao : '') : 'Caminho ' + n + ', entre ' + LINHA[l.liga[0]].nome + ' e ' + LINHA[l.liga[1]].nome + (l.ceu && l.ceu.pt ? ' · ' + l.ceu.pt : '');
    var h = '<div class="ma-dlg-txt ma-dlg-so"><p class="passo-num">' + (esfera ? (EN ? 'Sphere ' : 'Esfera ') + n : (EN ? 'Path ' : 'Caminho ') + n) + '</p><h3>' + esc(l.nome) + ' <span class="heb" dir="rtl" lang="he">' + esc(l.hebraico) + '</span></h3>' +
      '<p class="ma-dlg-sub">' + esc(esfera ? l.significado : '“' + l.significado + '”') + ' · ' + esc(onde) + '</p>' +
      '<p>' + esc(l.basico || '') + '</p>' +
      (cs.length ? '<div class="ma-cartas">' + cs.map(function (c) { return cartaHtml(c, (esfera ? (EN ? 'the sphere ' : 'a esfera ') : (EN ? 'the path ' : 'o caminho ')) + n + ', ' + l.nome); }).join('') + '</div>' : '') +
      '<a class="ma-dlg-mais" href="' + PRE + '777.html#' + n + '">' + (EN ? 'See it on the Tree of Life' : 'Ver na Árvore da Vida') + ' <span aria-hidden="true">→</span></a></div>';
    return abreJanela(h, l.nome);
  }

  /* ---------------- ajuda para escolher ----------------
     Cada tema junta palavras que estão no dicionário do site (assets/mote-latim.js) e os motes famosos ligados a ele.
     As ideias seguem três formas dos motes antigos: um verbo no futuro (Perdurabo), o que se vai fazer + o verbo
     (Omnia Vincam) e “por … até …” (Per Ardua ad Astra). Nome em português com o artigo, para a frase sair certa.
     Antes de mostrar, cada ideia passa pela própria análise da página; o que é igual a um mote famoso vai para os famosos. */
  var TEMAS = [
    { id: 'perseveranca', nome: 'Perseverança', diz: 'não desistir, ir até o fim', verbos: ['persevero', 'perduro', 'maneo', 'sto'], sempre: 'persevero',
      obj: [], por: [[['labor', 'sg', 'o trabalho'], ['astrum', 'pl', 'as estrelas']]], famosos: ['Perdurabo', 'Perseverantia', 'Vestigia Nulla Retrorsum', 'Progradior'] },
    { id: 'vencer', nome: 'Vencer', diz: 'superar o que vier', verbos: ['vinco', 'supero', 'praevaleo', 'pugno'], obj: [['vinco', ['tenebrae', 'pl', 'as trevas']]],
      por: [[['labor', 'sg', 'o trabalho'], ['gloria', 'sg', 'a glória']]], famosos: ['Omnia Vincam', 'V.V.V.V.V.', 'Magna est Veritas et Praevalebit'] },
    { id: 'vontade', nome: 'Vontade', diz: 'fazer o que é seu de verdade', verbos: ['facio'], obj: [['facio', ['voluntas', 'sg', 'a vontade']]],
      por: [[['voluntas', 'sg', 'a vontade'], ['lux', 'sg', 'a luz']], [['voluntas', 'sg', 'a vontade'], ['astrum', 'pl', 'as estrelas']]], famosos: ['Volo Noscere'] },
    { id: 'luz', nome: 'Luz', diz: 'sair do escuro, iluminar', verbos: ['illumino', 'luceo'], obj: [['quaero', ['lux', 'sg', 'a luz']], ['sequor', ['lux', 'sg', 'a luz']]],
      por: [[['tenebrae', 'pl', 'as trevas'], ['lux', 'sg', 'a luz']], [['silentium', 'sg', 'o silêncio'], ['lux', 'sg', 'a luz']]],
      famosos: ['Iehi Aour', 'Fiat Lux', 'Per Ignem ad Lucem', 'De Profundis ad Lucem', 'Ex Oriente Lux', 'Quaestor Lucis', 'Sit Lux et Lux Fuit'] },
    { id: 'amor', nome: 'Amor', diz: 'amar e guardar o que se ama', verbos: ['amo'], sempre: 'amo', obj: [],
      por: [[['amor', 'sg', 'o amor'], ['lux', 'sg', 'a luz']]], famosos: [] },
    { id: 'conhecimento', nome: 'Conhecimento', diz: 'saber, entender, buscar a verdade', verbos: ['scio', 'cognosco', 'intellego'],
      obj: [['quaero', ['sapientia', 'sg', 'a sabedoria']]], por: [[['scientia', 'sg', 'o conhecimento'], ['lux', 'sg', 'a luz']]],
      famosos: ['Volo Noscere', 'Sapere Aude', 'Scire', 'Causa Scientiae', 'Sapientia Sapienti Dono Data'] },
    { id: 'silencio', nome: 'Silêncio', diz: 'calar, ouvir por dentro', verbos: ['sileo', 'taceo'], obj: [],
      por: [[['silentium', 'sg', 'o silêncio'], ['lux', 'sg', 'a luz']], [['silentium', 'sg', 'o silêncio'], ['sapientia', 'sg', 'a sabedoria']]], famosos: [] },
    { id: 'subir', nome: 'Ir mais alto', diz: 'subir, avançar, renascer', verbos: ['ascendo', 'progredior', 'surgo'], obj: [],
      por: [[['labor', 'sg', 'o trabalho'], ['astrum', 'pl', 'as estrelas']], [['tenebrae', 'pl', 'as trevas'], ['astrum', 'pl', 'as estrelas']]], famosos: ['Per Ardua ad Astra', 'Progradior', 'Resurgam'] },
    { id: 'fe', nome: 'Fé', diz: 'confiar, ter esperança', verbos: ['credo', 'spero'], obj: [['servo', ['fides', 'sg', 'a fé']]],
      por: [[['fides', 'sg', 'a fé'], ['lux', 'sg', 'a luz']]], famosos: ['Fidelis', 'Ex Fide Fortis', 'Deo, non Fortuna', 'Non Sine Numine', 'Sub Spe'] },
    { id: 'coragem', nome: 'Coragem', diz: 'ousar, lutar', verbos: ['audeo', 'pugno'], obj: [],
      por: [[['virtus', 'sg', 'a virtude'], ['astrum', 'pl', 'as estrelas']]], famosos: ['Sapere Aude', 'Fortiter et Recte', 'Ex Fide Fortis'] },
    { id: 'verdade', nome: 'Verdade', diz: 'buscar e seguir o que é verdadeiro', verbos: [], obj: [['quaero', ['veritas', 'sg', 'a verdade']], ['sequor', ['veritas', 'sg', 'a verdade']], ['custodio', ['veritas', 'sg', 'a verdade']]],
      por: [[['veritas', 'sg', 'a verdade'], ['lux', 'sg', 'a luz']]], famosos: ['Magna est Veritas et Praevalebit', 'V.V.V.V.V.'] },
    { id: 'paz', nome: 'Paz', diz: 'calma, harmonia', verbos: [], obj: [['quaero', ['pax', 'sg', 'a paz']]],
      por: [[['silentium', 'sg', 'o silêncio'], ['pax', 'sg', 'a paz']]], famosos: ['Fiat Pax'] }
  ];
  // no inglês: nome e descrição de cada tema, e os nomes com artigo usados nas ideias
  var TEMAS_EN = { perseveranca: ['Perseverance', 'not giving up, going all the way'], vencer: ['Victory', 'overcoming whatever comes'],
    vontade: ['Will', 'doing what is truly yours'], luz: ['Light', 'leaving the dark, bringing light'], amor: ['Love', 'loving and keeping what you love'],
    conhecimento: ['Knowledge', 'knowing, understanding, seeking the truth'], silencio: ['Silence', 'keeping quiet, listening within'],
    subir: ['Going higher', 'rising, advancing, being reborn'], fe: ['Faith', 'trusting, having hope'], coragem: ['Courage', 'daring, fighting'],
    verdade: ['Truth', 'seeking and following what is true'], paz: ['Peace', 'calm, harmony'] };
  if (EN) TEMAS.forEach(function (t) { t.nome = TEMAS_EN[t.id][0]; t.diz = TEMAS_EN[t.id][1]; });
  var ARTIGO_EN = { 'o trabalho': 'labor', 'as estrelas': 'the stars', 'as trevas': 'the darkness', 'a glória': 'glory', 'a vontade': 'the will', 'a luz': 'the light',
    'o silêncio': 'silence', 'o amor': 'love', 'a sabedoria': 'wisdom', 'o conhecimento': 'knowledge', 'a fé': 'faith', 'a virtude': 'virtue', 'a verdade': 'the truth', 'a paz': 'peace' };
  function maiuscula(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  function pelo(pt) { return pt.replace(/^(os|as|o|a) /, function (m, a) { return 'pel' + a + ' '; }); }
  // monta as ideias de um tema e confere cada uma pela própria análise (todas as palavras conhecidas, verbo no futuro)
  function ideias(t) {
    var out = [], ok = function (latim, cod) {
      var la = LT.analisa(latim);
      if (la.conhecidas !== la.total) return false;
      return !cod || la.palavras.some(function (p) { return p.escolha.tipo === 'verbo' && p.escolha.cod === cod; });
    };
    function poe(latim, pt, como, cod) {
      if (!ok(latim, cod)) return;
      if (out.some(function (x) { return chave(x.latim) === chave(latim); })) return;
      out.push({ latim: latim, pt: pt, como: como });
    }
    t.verbos.forEach(function (v) { var f = LT.forma(v, 'fu1'); if (f) poe(maiuscula(f.latim), maiuscula(f.pt), EN ? 'A verb in the future, “I will …”, like Perdurabo.' : 'Um verbo no futuro, “eu vou …”, como Perdurabo.', 'fu1'); });
    if (t.sempre) { var s = LT.forma(t.sempre, 'fu1'); if (s) poe('Semper ' + maiuscula(s.latim), EN ? s.pt.replace(/^I will /, 'I will always ') : 'Sempre ' + s.pt, EN ? '“Always” and a verb in the future.' : '“Sempre” e um verbo no futuro.', 'fu1'); }
    t.obj.forEach(function (o) {
      var v = LT.forma(o[0], 'fu1'), n = LT.forma(o[1][0], 'acc', o[1][1]);
      if (v && n) poe(maiuscula(n.latim) + ' ' + maiuscula(v.latim), maiuscula(v.pt) + ' ' + (EN ? ARTIGO_EN[o[1][2]] : o[1][2]), EN ? 'What you will do and the verb in the future, like Omnia Vincam.' : 'O que você vai fazer e o verbo no futuro, como Omnia Vincam.', 'fu1');
    });
    t.por.forEach(function (p) {
      var a = LT.forma(p[0][0], 'acc', p[0][1]), b = LT.forma(p[1][0], 'acc', p[1][1]);
      if (a && b) poe('Per ' + maiuscula(a.latim) + ' ad ' + maiuscula(b.latim), EN ? 'Through ' + ARTIGO_EN[p[0][2]] + ' to ' + ARTIGO_EN[p[1][2]] : maiuscula(pelo(p[0][2])) + ' até ' + p[1][2], EN ? '“Through … to …”, like Per Ardua ad Astra.' : '“Por … até …”, como Per Ardua ad Astra.');
    });
    // um mote igual ao de alguém famoso não é sugerido como seu: vai para a lista dos famosos
    var ref = [];
    out = out.filter(function (x) { var m = famosoDe(x.latim); if (m) { ref.push(m); return false; } return true; });
    return { suas: out, iguais: ref };
  }
  function famososDoTema(t, extra) {
    var l = [];
    t.famosos.concat(extra.map(function (m) { return m.mote; })).forEach(function (s) { var m = famosoDe(s); if (m && l.indexOf(m) < 0) l.push(m); });
    return l;
  }
  function temaDe(la, famoso) {
    // o tema que tem o mote famoso, ou o que usa uma das palavras do mote
    var t = null;
    if (famoso) TEMAS.some(function (x) { if (x.famosos.some(function (s) { return famosoDe(s) === famoso; })) { t = x; return true; } return false; });
    if (t || !la) return t;
    var ls = Object.keys(lemas(la));
    TEMAS.some(function (x) {
      var ws = x.verbos.concat(x.obj.map(function (o) { return o[0]; }), x.obj.map(function (o) { return o[1][0]; }), [].concat.apply([], x.por.map(function (p) { return [p[0][0], p[1][0]]; })));
      if (ls.some(function (l) { return ws.indexOf(l) >= 0 && l !== 'lux' && l !== 'astrum'; })) { t = x; return true; }
      return false;
    });
    return t;
  }
  function famosoItem(m) {
    return '<li><div class="ma-sug-txt"><p class="ma-sug-la"' + (m.lingua === 'latim' ? ' lang="la"' : '') + '>' + esc(m.mote) + '</p>' +
      (m.pt ? '<p class="ma-sug-pt">“' + esc(m.pt) + '”</p>' : '') +
      '<small>' + quemHtml(m) + '</small><small class="ma-sug-fonte">' + (EN ? 'Source: ' : 'Fonte: ') + fonteLinks(m) + '</small></div>' +
      '<button type="button" class="botao peq" data-mote="' + esc(m.mote) + '">' + (EN ? 'Analyze' : 'Analisar') + '</button></li>';
  }
  function mostraTema(id, rolar) {
    var t = TEMAS.filter(function (x) { return x.id === id; })[0], box = $('#ma-ideias');
    Array.prototype.forEach.call(document.querySelectorAll('#ma-temas [data-tema]'), function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-tema') === id)); });
    if (!t) { box.hidden = true; return; }
    if (!FAM) { PENDENTE = id; return; } // os motes famosos ainda estão chegando
    var I = ideias(t), fam = famososDoTema(t, I.iguais);
    var h = '<section class="painel ma-bloco"><p class="passo-num">' + (EN ? 'Motto ideas in Latin' : 'Ideias de mote em latim') + '</p><h3>' + esc(t.nome) + '</h3>' +
      (EN ? '<p class="m-sub ma-explica">Built with the site’s Latin dictionary, in the style of the old mottos. Tap “Analyze” to see the number and the cards of each one.</p>' :
        '<p class="m-sub ma-explica">Montadas com o dicionário de latim do site, no jeito dos motes antigos. Toque em “Analisar” para ver o número e as cartas de cada uma.</p>') +
      '<ul class="ma-sugestoes">' + I.suas.map(function (x) {
        return '<li><div class="ma-sug-txt"><p class="ma-sug-la" lang="la">' + esc(x.latim) + '</p><p class="ma-sug-pt">“' + esc(x.pt) + '”</p><small>' + esc(x.como) + '</small></div>' +
          '<button type="button" class="botao peq" data-mote="' + esc(x.latim) + '">' + (EN ? 'Analyze' : 'Analisar') + '</button></li>';
      }).join('') + '</ul></section>';
    h += '<section class="painel ma-bloco"><p class="passo-num">' + (EN ? 'Famous mottos about ' : 'Motes famosos sobre ') + esc(t.nome.toLowerCase()) + '</p>';
    if (fam.length) h += (EN ? '<p class="m-sub ma-explica">They already belonged to someone: use them as inspiration, not as your own motto.</p>' : '<p class="m-sub ma-explica">Já foram de alguém: servem de inspiração, não de mote seu.</p>') + '<ul class="ma-sugestoes ma-sug-famosos">' + fam.map(famosoItem).join('') + '</ul>';
    else h += EN ? '<p class="m-sub">None of the famous mottos the site has is about this.</p>' : '<p class="m-sub">Nenhum dos motes famosos que o site tem fala disso.</p>';
    h += EN ? '<p class="m-sub ma-outro">Want to write your own phrase? <a href="' + aqui('#criar') + '">Write the motto in Latin, Hebrew and Greek</a> at the end of the page.</p></section>' :
      '<p class="m-sub ma-outro">Quer escrever a sua própria frase? <a href="#criar">Escreva o mote em latim, hebraico e grego</a> no fim da página.</p></section>';
    box.innerHTML = h; box.hidden = false;
    if (rolar) box.scrollIntoView({ behavior: suave(), block: 'start' });
  }
  function modo(m, foco) {
    var ajuda = m === 'ajuda';
    $('#ma-tenho').hidden = ajuda; $('#ma-ajuda').hidden = !ajuda;
    Array.prototype.forEach.call(document.querySelectorAll('#ma-caminhos [data-modo]'), function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-modo') === m)); });
    if (foco && !ajuda) $('#ma-texto').focus({ preventScroll: true });
  }

  /* ---------------- criar: as três versões ---------------- */
  function calcula() {
    var la = $('#mt-latim').value.trim(), he = $('#mt-hebraico').value.trim(), gr = $('#mt-grego').value.trim();
    var vLa = la ? GL.soma(GL.pedacos(la, GL.REGRAS_CROWLEY, GL.HEB), GL.HEB, false) : 0, vHe = he ? valHebDireto(he) : 0, vGr = gr ? valGreDireto(gr) : 0;
    $('#mt-v-latim').textContent = la ? vLa : '–';
    $('#mt-latim-heb').textContent = la ? GL.escrita(GL.pedacos(la, GL.REGRAS_CROWLEY, GL.HEB), GL.HEB) : '';
    $('#mt-v-hebraico').textContent = he ? vHe : '–';
    $('#mt-v-grego').textContent = gr ? vGr : '–';
    $('#mt-analisar').hidden = !(la || he || gr);
  }
  function estado(t, erro) { var e = $('#mt-estado'); e.textContent = t || ''; e.classList.toggle('m-erro', !!erro); }
  function traduz() {
    var t = $('#mt-texto').value.trim(); if (t.length < 2) { $('#mt-texto').focus(); return; }
    var bt = $('#mt-traduz'); bt.disabled = true; estado(EN ? 'Translating…' : 'Traduzindo…');
    fetch(API + '/traduzir', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ texto: t }) })
      .then(function (r) { return r.json().then(function (j) { if (!r.ok) throw new Error(j.erro || 'falhou'); return j; }); })
      .then(function (j) {
        $('#mt-latim').value = j.latim; $('#mt-hebraico').value = j.hebraico; $('#mt-grego').value = j.grego;
        $('#mt-som').textContent = j.hebraico_som ? (EN ? 'Read as: ' : 'Lê-se: ') + j.hebraico_som : '';
        // a nota do servidor vem em português: no inglês fica a frase padrão
        estado(EN ? 'Suggested translation: check it and correct it as you like.' : j.nota || 'Sugestão de tradução: confira e corrija à vontade.');
        calcula();
      })
      .catch(function (e) { estado(EN ? 'Could not translate right now (' + (ERROS_EN[e.message] || e.message) + ').' : 'Não deu para traduzir agora (' + e.message + ').', true); })
      .then(function () { bt.disabled = false; });
  }
  function analisaVersao() {
    var la = $('#mt-latim').value.trim(), he = $('#mt-hebraico').value.trim(), gr = $('#mt-grego').value.trim();
    var t = la || he || gr; $('#ma-texto').value = t; analisa(t, true);
  }

  /* ---------------- início ---------------- */
  function carrega(url) { return fetch(url).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }); }
  function inicia() {
    $('#ma-form').addEventListener('submit', function (e) { e.preventDefault(); analisa($('#ma-texto').value, true); });
    document.addEventListener('click', function (e) {
      if (e.defaultPrevented || e.button > 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
      if (e.target.closest('[data-compartilhar]')) { abreCompartilhar(); return; }
      if (e.target.closest('[data-copiar-link]')) { copiaLink(); return; }
      // no inglês, os links para "#criar" levam o endereço da página (por causa do <base>): rola até lá sem recarregar
      var cr = EN && e.target.closest('a[href$="#criar"]');
      if (cr) { e.preventDefault(); $('#criar').scrollIntoView({ behavior: suave(), block: 'start' }); return; }
      var b = e.target.closest('[data-mote]');
      if (b) {
        var dentro = DLG && DLG.contains(b); if (dentro) fechaJanela();
        modo('tenho'); $('#ma-texto').value = b.getAttribute('data-mote'); analisa(b.getAttribute('data-mote'), true); return;
      }
      var c = e.target.closest('[data-carta]');
      if (c && TAB) { if (janelaCarta(c.getAttribute('data-carta'), c.getAttribute('data-porque'))) e.preventDefault(); return; }
      var s = e.target.closest('[data-esfera]');
      if (s && TAB) { if (janelaEsfera(Number(s.getAttribute('data-esfera')))) e.preventDefault(); return; }
      var x = e.target.closest('.ma-dlg-x'); if (x) { fechaJanela(); return; }
      var m = e.target.closest('#ma-caminhos [data-modo]');
      if (m) { modo(m.getAttribute('data-modo'), true); return; }
      var t = e.target.closest('[data-tema]');
      if (t) { mostraTema(t.getAttribute('data-tema'), true); return; }
      var a = e.target.closest('[data-ir-ajuda]');
      if (a) {
        modo('ajuda');
        var id = a.getAttribute('data-ir-ajuda');
        if (id) mostraTema(id, true); else $('#ma-ajuda').scrollIntoView({ behavior: suave(), block: 'start' });
      }
    });
    DLG = $('#ma-dlg');
    if (DLG) {
      DLG.addEventListener('click', function (e) { if (e.target === DLG) fechaJanela(); });
      DLG.addEventListener('close', aoFechar);
    }
    ['#mt-latim', '#mt-hebraico', '#mt-grego'].forEach(function (s) { $(s).addEventListener('input', function () { if (s === '#mt-hebraico') $('#mt-som').textContent = ''; calcula(); }); });
    $('#mt-form').addEventListener('submit', function (e) { e.preventDefault(); if (!$('#mt-traduz').hidden) traduz(); });
    $('#mt-traduz').addEventListener('click', traduz);
    $('#mt-analisar').addEventListener('click', function () { modo('tenho'); analisaVersao(); });
    calcula();
    var q = /[?&]m=([^&#]*)/.exec(location.search), inicial = q ? decodeURIComponent(q[1].replace(/\+/g, ' ')) : '';
    if (inicial) $('#ma-texto').value = inicial;
    // #ajuda (ou #ajuda-luz, com o tema) abre direto a ajuda para escolher
    var ha = /^#ajuda(?:-([a-z]+))?$/.exec(location.hash);
    modo(ha && !inicial ? 'ajuda' : 'tenho');
    $('#ma-temas').innerHTML = TEMAS.map(function (t) { return '<button type="button" data-tema="' + t.id + '" aria-pressed="false"><b>' + esc(t.nome) + '</b><small>' + esc(t.diz) + '</small></button>'; }).join('');
    // no inglês, os dados em inglês (gematria-dados.en.json e 777/tabela.en.json são da Gematria e da Árvore da Vida)
    Promise.all([carrega(EN ? 'assets/gematria-dados.en.json?v=20261217a' : 'assets/gematria-dados.json?v=20261212a'), carrega(EN ? 'assets/777/tabela.en.json?v=20261217a' : 'assets/777/tabela.json?v=20261214a'),
      carrega(EN ? 'assets/motes-famosos.en.json?v=20261217a' : 'assets/motes-famosos.json?v=20261214a')]).then(function (r) {
      DADOS = r[0]; TAB = r[1]; FAM = r[2].motes; FONTES = r[2].fontes;
      TAB.linhas.forEach(function (l) { LINHA[l.n] = l; if (l.tipo === 'caminho' && l.valor) LETRA_VALOR[l.valor] = l; });
      FAM.forEach(function (m) {
        var base = m.extenso || m.mote;
        var g = gematria(m.mote, m.hebraico, m.grego);
        m._vh = g.heb ? g.heb.valor : null;
        var la = m.lingua === 'latim' ? LT.analisa(base) : null;
        m._lemas = lemas(la); m._formas = formasVerbo(la);
      });
      $('#ma-famosos').innerHTML = FAM.map(function (m) { return '<button type="button" class="pilula" data-mote="' + esc(m.mote) + '"><b>' + esc(m.mote) + '</b> <small>' + esc(m.quem || m.onde) + '</small></button>'; }).join('');
      if (inicial) analisa(inicial, false);
      else if (PENDENTE || (ha && ha[1])) mostraTema(PENDENTE || ha[1], !!PENDENTE);
    }).catch(function () { $('#ma-famosos').textContent = EN ? 'Could not load the data right now.' : 'Não deu para carregar os dados agora.'; });
    // o botão "Traduzir" só aparece fora do app e com o servidor ligado
    if (!NO_APP && window.fetch && location.protocol !== 'file:') {
      fetch(API + '/saude', { cache: 'no-store' }).then(function (r) { return r.ok ? r.json() : null; }).then(function (j) {
        if (j && j.ok) { $('#mt-traduz').hidden = false; $('#mt-pede').hidden = false; }
      }).catch(function () {});
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', inicia); else inicia();
})();
