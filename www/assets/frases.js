/* Posts de frases (ferramenta interna do @seuchaos): post, carrossel e vídeo, tudo desenhado no navegador.
   Dados: assets/frases-crowley.json (frases de Crowley com obra, local e ano), assets/frases-autores.json (Pessoa, Raul, Motta,
   Lévi, Blavatsky e outros; cada uma com autor, original e idioma) e assets/frases-fundos.json (imagens por autor, obra e tema).
   Um só desenho (desenha) serve para a prévia, o PNG, cada slide do carrossel e cada quadro do vídeo. */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var ASSINATURA = document.documentElement.getAttribute('data-assinatura') || '@seuchaos';
  var AUTOR = 'Aleister Crowley';
  var HASHTAGS = '#thelema #aleistercrowley #ocultismo #magick #93'; // o Instagram aceita no máximo 5
  // hashtags do autor (as de Crowley ficam como sempre foram)
  var TAGS = {
    'Aleister Crowley': '#aleistercrowley #crowley', 'Fernando Pessoa': '#fernandopessoa #pessoa', 'Raul Seixas': '#raulseixas #sociedadealternativa',
    'Paulo Coelho': '#paulocoelho #sociedadealternativa', 'Marcelo Ramos Motta': '#marcelomotta', 'Euclydes Lacerda de Almeida': '#euclydeslacerda',
    'Helena Blavatsky': '#blavatsky #teosofia', 'Annie Besant': '#anniebesant #teosofia', 'Éliphas Lévi': '#eliphaslevi', 'Charles Stansfeld Jones': '#fraterachad',
    'Austin Osman Spare': '#austinosmanspare', 'Jack Parsons': '#jackparsons', 'Dion Fortune': '#dionfortune'
  };
  var FR = [], POR_ID = {}, BANCO = { fundos: {}, frases: {}, autores: {}, retratos: {} }, APOC = [];
  var favs = ler('thelema.frases.favs', []);

  var FORMATOS = {
    retrato: { w: 1080, h: 1350, nome: 'Feed 4:5' },
    quadrado: { w: 1080, h: 1080, nome: 'Quadrado' },
    story: { w: 1080, h: 1920, nome: 'Stories e Reels 9:16' }
  };
  var ESTILOS = {
    classico: { nome: 'Clássico escuro e dourado', escuro: 55 },
    foto: { nome: 'Foto em tela cheia', escuro: 50 },
    papel: { nome: 'Papel antigo', escuro: 20 },
    minimal: { nome: 'Minimalista', escuro: 50 },
    chaos: { nome: 'Seu Chaos (vermelho)', escuro: 60 }
  };
  var OBRA_CURTA = {
    'Liber AL vel Legis (The Book of the Law)': 'Liber AL vel Legis',
    'The Book of Lies (Liber CCCXXXIII)': 'The Book of Lies',
    'Liber Aleph vel CXI: The Book of Wisdom or Folly': 'Liber Aleph',
    'Tao Teh King (Liber CLVII), versão de Crowley': 'Tao Teh King (versão de Crowley)',
    'Liber II: The Message of the Master Therion': 'Liber II: The Message of the Master Therion',
    'Liber DCCCXXXVII: The Law of Liberty': 'The Law of Liberty',
    'Liber CVI: Concerning Death': 'Liber CVI: Concerning Death',
    'Liber Oz (Liber LXXVII)': 'Liber Oz',
    'Hymn to Pan (poema)': 'Hymn to Pan',
    'The Confessions of Aleister Crowley': 'The Confessions'
  };

  var E = {
    aba: 'post', formato: ler('thelema.frases.formato', 'retrato'), estilo: ler('thelema.frases.estilo', 'classico'),
    kicker: '', comOrig: false,
    post: { fraseId: null, fundoId: null, aj: ajPadrao() },
    car: { fonte: 'serie', slides: [], sel: 0 },
    meus: 0
  };
  if (!FORMATOS[E.formato]) E.formato = 'retrato';
  if (!ESTILOS[E.estilo]) E.estilo = 'classico';

  function ler(k, d) { try { var v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }
  function grava(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* ok */ } }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (m) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]; }); }
  function semAcento(s) { return String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase(); }
  function hash(s) { var h = 0; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return h; }
  function dataBrasil() { return new Date(Date.now() - 3 * 3600000).toISOString().slice(0, 10); }
  function ajPadrao() { return { zoom: 1, x: null, y: null, escuro: null }; }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function suave(p) { p = clamp(p, 0, 1); return p * p * (3 - 2 * p); }

  /* ---------- texto da fonte ---------- */
  function maiuscula(t) { return t ? t.charAt(0).toUpperCase() + t.slice(1) : t; }
  function obraCurta(o) { return OBRA_CURTA[o] || o; }
  function localLimpo(l) {
    if (!l || /sem seç/i.test(l)) return '';
    return l.replace(/\s*\([^)]*\)\s*$/, '').trim();
  }
  function ehPersonagem(f) { return /personagem|narrador/i.test(f.local || ''); }
  function autorDe(f) { return f.autor || AUTOR; }
  function ehPt(f) { return f.idioma === 'pt'; } // autor de língua portuguesa: não há "original" separado
  function obraDe(f) { return f.obra_curta || obraCurta(f.obra); }
  function localDe(f) { return 'local_curto' in f ? f.local_curto : localLimpo(f.local); }
  function anoDe(f) { return f.ano && localDe(f).indexOf(String(f.ano)) < 0 ? f.ano : ''; } // sem repetir o ano que já está no local
  function refTexto(f) { return [obraDe(f), localDe(f), anoDe(f)].filter(Boolean).join(', '); }
  function refCompleta(f) { return autorDe(f) === AUTOR ? refTexto(f) : [f.obra, f.local, f.ano].filter(Boolean).join(', '); }
  function tagsDe(autores) {
    if (autores.length === 1 && autores[0] === AUTOR) return HASHTAGS;
    var t = autores.map(function (a) { return TAGS[a] || '#' + semAcento(a).replace(/[^a-z]/g, ''); });
    return ['#thelema'].concat(t, ['#ocultismo', '#magick', '#93']).join(' ').split(' ').filter(function (x, i, l) { return l.indexOf(x) === i; }).slice(0, 5).join(' ');
  }
  function legenda(f) {
    return '“' + f.pt + '”\n— ' + autorDe(f) + (ehPersonagem(f) ? ' (fala de personagem)' : '') + ', ' + refCompleta(f) +
      (f.compositores ? '\nComposição: ' + f.compositores : '') +
      (ehPt(f) ? '\n' : '\n\nOriginal: “' + f.original + '”') + '\nFonte: ' + f.fonte_url + '\n\n' + tagsDe([autorDe(f)]);
  }

  /* ---------- imagens ---------- */
  var cacheImg = {};
  function carregaImg(src) {
    if (!src) return Promise.resolve(null);
    if (cacheImg[src]) return cacheImg[src];
    cacheImg[src] = new Promise(function (ok) {
      var im = new Image(); im.decoding = 'async';
      im.onload = function () { ok(im); };
      im.onerror = function () {
        var alt = src.replace(/-1400(\.\w+)$/, '-700$1');
        if (alt !== src) carregaImg(alt).then(ok); else ok(null);
      };
      im.src = src;
    });
    return cacheImg[src];
  }
  function fundoInfo(id) { return id && BANCO.fundos[id] ? BANCO.fundos[id] : null; }

  /* ---------- desenho ---------- */
  var ruido = null, RETRATOS = {}; // autor -> { img, F }: o retrato redondo do estilo Minimalista
  function retratoDe(nome) {
    nome = nome || AUTOR;
    if (RETRATOS[nome]) return RETRATOS[nome];
    var R = RETRATOS[nome] = { img: null, F: BANCO.fundos[(BANCO.retratos || {})[nome] || (nome === AUTOR ? 'crowley-pensador' : '')] || null };
    if (R.F) carregaImg(R.F.arquivo).then(function (im) { R.img = im; atualiza(); });
    return R;
  }
  function texturaPapel() {
    if (ruido) return ruido;
    var c = document.createElement('canvas'); c.width = c.height = 256; var g = c.getContext('2d');
    var d = g.createImageData(256, 256);
    for (var i = 0; i < d.data.length; i += 4) { var v = 128 + (Math.random() - 0.5) * 70; d.data[i] = v; d.data[i + 1] = v * 0.94; d.data[i + 2] = v * 0.82; d.data[i + 3] = 22; }
    g.putImageData(d, 0, 0); ruido = c; return c;
  }
  // a imagem já com o filtro aplicado fica guardada: no vídeo cada quadro só redesenha, sem refazer o filtro
  var cacheFiltro = typeof WeakMap === 'function' ? new WeakMap() : null;
  function filtrada(im, filtro) {
    if (!cacheFiltro) return im;
    var m = cacheFiltro.get(im); if (!m) { m = {}; cacheFiltro.set(im, m); }
    if (m[filtro]) return m[filtro];
    var c = document.createElement('canvas'); c.width = im.naturalWidth || im.width; c.height = im.naturalHeight || im.height;
    var g = c.getContext('2d'); g.filter = filtro; g.drawImage(im, 0, 0);
    return (m[filtro] = c);
  }
  function cobre(g, img, x, y, w, h, foco, zoom, aj) {
    var fx = aj && aj.x != null ? aj.x : foco[0], fy = aj && aj.y != null ? aj.y : foco[1];
    var s = Math.max(w / img.width, h / img.height) * (zoom || 1);
    var dw = img.width * s, dh = img.height * s;
    var dx = x + w / 2 - fx * dw, dy = y + h / 2 - fy * dh;
    dx = clamp(dx, x + w - dw, x); dy = clamp(dy, y + h - dh, y);
    g.drawImage(img, dx, dy, dw, dh);
  }
  function fonteDe(tipo, s) {
    return {
      citacao: 'italic 500 ' + s + 'px Cormorant, Georgia, serif',
      serif: '600 ' + s + 'px Cormorant, Georgia, serif',
      serifR: '500 ' + s + 'px Cormorant, Georgia, serif',
      chaos: '850 ' + s + 'px Archivo, Impact, sans-serif',
      inter: '400 ' + s + 'px Inter, Arial, sans-serif',
      interM: '500 ' + s + 'px Inter, Arial, sans-serif',
      interB: '600 ' + s + 'px Inter, Arial, sans-serif',
      mono: '400 ' + s + 'px Mono, "JetBrains Mono", monospace'
    }[tipo];
  }
  function setFonte(g, tipo, s) { g.font = fonteDe(tipo, s); if ('fontStretch' in g) g.fontStretch = tipo === 'chaos' ? 'ultra-condensed' : 'normal'; }
  function espaco(g, px) { if ('letterSpacing' in g) g.letterSpacing = px + 'px'; }

  function quebra(g, palavras, larg) {
    var linhas = [], cur = [];
    palavras.forEach(function (p) {
      var t = cur.concat(p).join(' ');
      if (cur.length && g.measureText(t).width > larg) { linhas.push(cur); cur = [p]; } else cur.push(p);
    });
    if (cur.length) linhas.push(cur);
    return linhas;
  }
  // maior tamanho de letra que cabe na caixa; depois equilibra as linhas (sem uma palavra sozinha no fim)
  // palavras da frase; a barra de separação de versos (" / ") fica grudada na palavra de antes, para nunca abrir uma linha
  function palavrasDe(t) { return String(t).split(/\s+/).filter(Boolean).reduce(function (l, w) { if (w === '/' && l.length) l[l.length - 1] += ' /'; else l.push(w); return l; }, []); }
  function ajusta(g, texto, tipo, larg, alt, lh, max, min) {
    var pal = palavrasDe(texto), s, L, maiorPal;
    for (s = Math.round(max); s >= min; s -= 2) {
      setFonte(g, tipo, s);
      maiorPal = Math.max.apply(null, pal.map(function (p) { return g.measureText(p).width; }));
      if (maiorPal > larg) continue;
      L = quebra(g, pal, larg);
      if (L.length * s * lh <= alt) break;
    }
    if (s < min) { s = min; setFonte(g, tipo, s); L = quebra(g, pal, larg); }
    var n = L.length;
    if (n > 1) {
      var lo = larg * 0.5, hi = larg;
      for (var k = 0; k < 9; k++) { var m = (lo + hi) / 2; if (quebra(g, pal, m).length > n || maiorPal > m) lo = m; else hi = m; }
      L = quebra(g, pal, hi);
    }
    return { s: s, linhas: L, lh: lh, tipo: tipo };
  }

  var CHAVE = ['vontade', 'estrela', 'amor', 'silêncio', 'lei', 'liberdade', 'magia', 'magick', 'morte', 'êxtase', 'alegria', 'prazer', 'verdade', 'coragem', 'força', 'medo', 'deus', 'deuses', 'luz', 'sol', 'vida', 'nada', 'tudo', 'restrição', 'beleza', 'rei', 'reis', 'livre', 'livres', 'união', 'yoga'];
  function limpa(w) { return w.toLowerCase().replace(/[^a-zà-ú]/g, ''); }
  function palavraChave(pal) {
    var limpas = pal.map(limpa);
    for (var i = 0; i < CHAVE.length; i++) { var k = limpas.indexOf(CHAVE[i]); if (k >= 0) return k; }
    return limpas.reduce(function (m, w, k) { return w.length > limpas[m].length ? k : m; }, 0);
  }

  // tempo do vídeo: quando cada parte aparece
  function relogio(A, nLinhas, nPal) {
    if (!A) return null;
    var ini = 0.9, d = A.dur, R = { t: A.t, d: d, ini: ini };
    if (A.anim === 'palavra') { R.passo = Math.min(0.3, (d * 0.42) / Math.max(1, nPal)); R.fim = ini + nPal * R.passo + 0.3; }
    else { R.passo = Math.min(0.7, (d * 0.4) / Math.max(1, nLinhas)); R.fim = ini + nLinhas * R.passo + 0.3; }
    R.credito = R.fim + 0.3; R.assina = R.credito + 0.7; R.kicker = 0.4;
    return R;
  }
  function alfa(R, t0, dur) { return R ? suave((R.t - t0) / (dur || 0.6)) : 1; }

  /* Cada estilo desenha o fundo e diz onde o texto vai (caixa, alinhamento, cores e letras). */
  var EST = {};
  EST.classico = function (g, W, H, im, F, aj, M) {
    g.fillStyle = '#060607'; g.fillRect(0, 0, W, H);
    var esc = (aj.escuro != null ? aj.escuro : 55) / 100;
    if (im) {
      g.save(); cobre(g, filtrada(im, 'grayscale(0.55) sepia(0.25) contrast(1.05) brightness(' + (1 - esc * 0.55) + ')'), 0, 0, W, H, F.foco, aj.zoom * M.kb, aj); g.restore();
      var gr = g.createLinearGradient(0, 0, 0, H);
      gr.addColorStop(0, 'rgba(6,6,7,' + (0.35 + esc * 0.35) + ')'); gr.addColorStop(0.45, 'rgba(6,6,7,' + (0.3 + esc * 0.45) + ')'); gr.addColorStop(1, 'rgba(6,6,7,' + (0.6 + esc * 0.35) + ')');
      g.fillStyle = gr; g.fillRect(0, 0, W, H);
    }
    var r = g.createRadialGradient(W / 2, H * 1.05, 0, W / 2, H * 1.05, H * 0.8); r.addColorStop(0, 'rgba(217,179,108,.22)'); r.addColorStop(1, 'rgba(217,179,108,0)'); g.fillStyle = r; g.fillRect(0, 0, W, H);
    var v = g.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.35, W / 2, H / 2, Math.max(W, H) * 0.75); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.6)'); g.fillStyle = v; g.fillRect(0, 0, W, H);
    g.strokeStyle = 'rgba(217,179,108,.45)'; g.lineWidth = 2; g.strokeRect(40, 40, W - 80, H - 80);
    g.strokeStyle = 'rgba(217,179,108,.18)'; g.lineWidth = 1; g.strokeRect(52, 52, W - 104, H - 104);
    hexagrama(g, W / 2, M.topo - 8, 26, '#d9b36c', M.alfaK);
    return { x0: M.lado, x1: W - M.lado, topo: M.topo + 40, base: H - M.base, alinha: 'center', vert: 'centro',
      texto: '#f4ede0', acento: '#d9b36c', cred1: '#d9b36c', cred2: '#efe7d8', cred3: 'rgba(239,231,216,.72)', sub: 'rgba(239,231,216,.78)',
      fCit: 'citacao', fTit: 'serif', regua: true, aspas: true, assina: 'rgba(239,231,216,.78)', assinaX: 'center' };
  };
  EST.foto = function (g, W, H, im, F, aj, M) {
    g.fillStyle = '#0b0b0c'; g.fillRect(0, 0, W, H);
    var esc = (aj.escuro != null ? aj.escuro : 50) / 100;
    if (im) { g.save(); cobre(g, filtrada(im, 'saturate(0.9) contrast(1.04) brightness(' + (1 - esc * 0.25) + ')'), 0, 0, W, H, F.foco, aj.zoom * M.kb, aj); g.restore(); }
    var gr = g.createLinearGradient(0, H * 0.2, 0, H);
    gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(0.45, 'rgba(0,0,0,' + (0.35 + esc * 0.35) + ')'); gr.addColorStop(1, 'rgba(0,0,0,' + (0.82 + esc * 0.15) + ')');
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
    var tp = g.createLinearGradient(0, 0, 0, H * 0.18); tp.addColorStop(0, 'rgba(0,0,0,.45)'); tp.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = tp; g.fillRect(0, 0, W, H * 0.18);
    return { x0: M.lado, x1: W - M.lado, topo: H * 0.3, base: H - M.base - 20, alinha: 'left', vert: 'baixo',
      texto: '#ffffff', acento: '#e3c27f', cred1: '#ffffff', cred2: '#ffffff', cred3: 'rgba(255,255,255,.75)', sub: 'rgba(255,255,255,.82)',
      fCit: 'serif', fTit: 'serif', barra: '#e3c27f', aspas: true, assina: 'rgba(255,255,255,.85)', assinaX: 'left', assinaTopo: true };
  };
  EST.papel = function (g, W, H, im, F, aj, M, slide) {
    g.fillStyle = '#efe4cb'; g.fillRect(0, 0, W, H);
    var c = g.createRadialGradient(W / 2, H * 0.45, 0, W / 2, H * 0.45, Math.max(W, H) * 0.75); c.addColorStop(0, 'rgba(255,250,236,.75)'); c.addColorStop(0.6, 'rgba(255,250,236,0)'); c.addColorStop(1, 'rgba(120,84,40,.38)');
    g.fillStyle = c; g.fillRect(0, 0, W, H);
    g.fillStyle = g.createPattern(texturaPapel(), 'repeat'); g.fillRect(0, 0, W, H);
    g.strokeStyle = 'rgba(92,64,32,.55)'; g.lineWidth = 2; g.strokeRect(46, 46, W - 92, H - 92);
    g.strokeStyle = 'rgba(92,64,32,.3)'; g.lineWidth = 1; g.strokeRect(58, 58, W - 116, H - 116);
    var topo = M.topo + 10, n = (slide.texto || '').length;
    if (im) {
      var fr = M.story ? 0.36 : (W === H ? 0.3 : 0.34);
      if (n > 150) fr *= 0.72; if (n > 240) fr *= 0.6;
      var ih = Math.round(H * fr), iw = Math.round(Math.min(W * 0.62, ih * 1.2)), ix = (W - iw) / 2, iy = M.topo - 10;
      g.save(); g.fillStyle = 'rgba(60,40,20,.25)'; g.fillRect(ix + 8, iy + 10, iw, ih);
      g.beginPath(); g.rect(ix, iy, iw, ih); g.clip();
      cobre(g, filtrada(im, 'sepia(0.85) contrast(1.08) brightness(' + (1.02 - ((aj.escuro != null ? aj.escuro : 20) / 100) * 0.45) + ')'), ix, iy, iw, ih, F.foco, aj.zoom * M.kb, aj); g.restore();
      g.strokeStyle = '#4a3418'; g.lineWidth = 3; g.strokeRect(ix, iy, iw, ih);
      g.strokeStyle = 'rgba(74,52,24,.5)'; g.lineWidth = 1; g.strokeRect(ix - 10, iy - 10, iw + 20, ih + 20);
      topo = iy + ih + 50;
    } else {
      hexagrama(g, W / 2, M.topo + 10, 30, '#7a5526', M.alfaK); topo = M.topo + 70;
    }
    return { x0: M.lado + 10, x1: W - M.lado - 10, topo: topo, base: H - M.base, alinha: 'center', vert: 'centro',
      texto: '#2a1d10', acento: '#7a1f12', cred1: '#7a1f12', cred2: '#2a1d10', cred3: 'rgba(42,29,16,.72)', sub: 'rgba(42,29,16,.8)',
      fCit: 'citacao', fTit: 'serif', regua: true, aspas: true, assina: 'rgba(42,29,16,.7)', assinaX: 'center' };
  };
  EST.minimal = function (g, W, H, im, F, aj, M) {
    g.fillStyle = '#0f0f11'; g.fillRect(0, 0, W, H);
    var gl = g.createRadialGradient(W * 0.9, H * 0.05, 0, W * 0.9, H * 0.05, W); gl.addColorStop(0, 'rgba(192,41,30,.16)'); gl.addColorStop(1, 'rgba(192,41,30,0)'); g.fillStyle = gl; g.fillRect(0, 0, W, H);
    var topo = M.topo;
    if (im && F.tipo !== 'autor' && F.tipo !== 'pessoa') {
      g.save(); g.globalAlpha = 0.22 * (1 - ((aj.escuro != null ? aj.escuro : 50) / 100) * 0.6); cobre(g, filtrada(im, 'grayscale(1) contrast(1.1)'), 0, 0, W, H, F.foco, aj.zoom * M.kb, aj); g.restore();
      var vg = g.createLinearGradient(0, 0, 0, H); vg.addColorStop(0, 'rgba(15,15,17,.2)'); vg.addColorStop(1, 'rgba(15,15,17,.85)'); g.fillStyle = vg; g.fillRect(0, 0, W, H);
      im = M.retrato; F = M.retratoF;
    }
    var d = Math.round(W * 0.15), cx = M.lado, cy = M.topo - 20;
    if (im) {
      g.save(); g.globalAlpha = M.alfaK; g.beginPath(); g.arc(cx + d / 2, cy + d / 2, d / 2, 0, Math.PI * 2); g.clip();
      cobre(g, filtrada(im, 'grayscale(0.2) brightness(' + (1 - ((aj.escuro != null ? aj.escuro : 50) / 100) * 0.3) + ')'), cx, cy, d, d, F.foco, aj.zoom * M.kb, aj); g.restore();
      g.save(); g.globalAlpha = M.alfaK; g.strokeStyle = '#c0291e'; g.lineWidth = 4; g.beginPath(); g.arc(cx + d / 2, cy + d / 2, d / 2 + 6, 0, Math.PI * 2); g.stroke(); g.restore();
    }
    g.save(); g.globalAlpha = M.alfaK; g.textBaseline = 'middle'; g.textAlign = 'left';
    var tx = im ? cx + d + 28 : cx;
    setFonte(g, 'interB', Math.round(W * 0.03)); g.fillStyle = '#f2efe8'; g.fillText(M.nomeTopo || AUTOR, tx, cy + d / 2 - W * 0.02);
    setFonte(g, 'inter', Math.round(W * 0.025)); g.fillStyle = 'rgba(242,239,232,.55)'; g.fillText(ASSINATURA, tx, cy + d / 2 + W * 0.022);
    g.restore();
    topo = cy + d + 70;
    return { x0: M.lado, x1: W - M.lado, topo: topo, base: H - M.base, alinha: 'left', vert: 'centro',
      texto: '#f2efe8', acento: '#c0291e', cred1: '#c0291e', cred2: '#f2efe8', cred3: 'rgba(242,239,232,.6)', sub: 'rgba(242,239,232,.72)',
      fCit: 'serifR', fTit: 'serif', barra: '#c0291e', aspas: true, semAssina: true, semAutorNoCredito: false };
  };
  EST.chaos = function (g, W, H, im, F, aj, M) {
    g.fillStyle = '#141414'; g.fillRect(0, 0, W, H);
    var esc = (aj.escuro != null ? aj.escuro : 60) / 100;
    if (im) {
      g.save(); cobre(g, filtrada(im, 'grayscale(1) contrast(1.25) brightness(' + (0.95 - esc * 0.55) + ')'), 0, 0, W, H, F.foco, aj.zoom * M.kb, aj); g.restore();
      g.save(); g.globalCompositeOperation = 'multiply'; g.fillStyle = 'rgba(150,30,25,.35)'; g.fillRect(0, 0, W, H); g.restore();
    }
    var r = g.createRadialGradient(W / 2, H, 0, W / 2, H, H * 0.75); r.addColorStop(0, 'rgba(179,18,27,.5)'); r.addColorStop(1, 'rgba(179,18,27,0)'); g.fillStyle = r; g.fillRect(0, 0, W, H);
    var v = g.createLinearGradient(0, H * 0.25, 0, H); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.75)'); g.fillStyle = v; g.fillRect(0, 0, W, H);
    g.globalAlpha = M.alfaK; g.fillStyle = '#c0291e'; g.fillRect(M.lado, M.topo - 30, 80, 8); g.globalAlpha = 1;
    return { x0: M.lado, x1: W - M.lado, topo: M.topo + 10, base: H - M.base - 30, alinha: 'left', vert: 'baixo',
      texto: '#ece4d4', acento: '#e0352a', cred1: '#ece4d4', cred2: '#ece4d4', cred3: '#a39b92', sub: 'rgba(236,228,212,.8)',
      fCit: 'chaos', fTit: 'chaos', caixaAlta: true, destaque: true, aspas: false, assina: '#e0352a', assinaX: 'left', assinaForte: true };
  };

  function hexagrama(g, x, y, r, cor, a) {
    g.save(); g.globalAlpha = a == null ? 1 : a; g.translate(x, y); g.strokeStyle = cor; g.lineJoin = 'round';
    g.globalAlpha *= 0.4; g.lineWidth = 1.4; g.beginPath(); g.arc(0, 0, r * 1.18, 0, Math.PI * 2); g.stroke(); g.globalAlpha /= 0.4;
    g.lineWidth = Math.max(2, r * 0.1); g.beginPath();
    [[0, -1], [0.866, 0.5], [-0.866, -0.5], [0, 1], [0.866, -0.5], [-0.866, 0.5]].forEach(function (p, i) { if (i) g.lineTo(p[0] * r, p[1] * r); else g.moveTo(p[0] * r, p[1] * r); });
    g.closePath(); g.stroke(); g.restore();
  }

  // escreve partes com fontes diferentes na mesma linha (obra em itálico, resto normal)
  function larguraPartes(g, partes) { return partes.reduce(function (s, p) { setFonte(g, p.f, p.s); return s + g.measureText(p.t).width; }, 0); }
  function escrevePartes(g, partes, x, y, alinha) {
    var w = larguraPartes(g, partes), cx = alinha === 'center' ? x - w / 2 : x;
    g.textAlign = 'left';
    var hs = Math.max.apply(null, partes.map(function (p) { return p.s; }));
    g.textBaseline = 'alphabetic';
    partes.forEach(function (p) { setFonte(g, p.f, p.s); g.fillStyle = p.c; g.fillText(p.t, cx, y + hs * 0.9); cx += g.measureText(p.t).width; });
    g.textBaseline = 'top';
  }

  /* Desenha um slide inteiro. A = null (imagem parada) ou { t, dur, anim } (quadro do vídeo). */
  function desenha(g, W, H, slide, F, im, aj, estilo, A, numero) {
    aj = aj || ajPadrao();
    var story = H / W > 1.6;
    var RT = slide.tipo === 'frase' ? retratoDe(slide.autorNome) : { img: null, F: null };
    var M = { lado: Math.round(W * 0.085), topo: story ? 250 : Math.round(H * 0.1), base: story ? 380 : Math.round(H * 0.1), story: story,
      kb: A ? 1 + 0.12 * suave(A.t / A.dur) : 1, alfaK: A ? suave((A.t - 0.2) / 0.8) : 1, nomeTopo: slide.autor || (slide.tipo === 'frase' ? AUTOR : 'thelema.wiki'),
      retrato: RT.img, retratoF: RT.F };
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H); g.textBaseline = 'alphabetic'; espaco(g, 0);
    var C = EST[estilo](g, W, H, im, F || { foco: [0.5, 0.4] }, aj, M, slide);
    var largura = C.x1 - C.x0, xa = C.alinha === 'center' ? (C.x0 + C.x1) / 2 : C.x0;
    var ehFrase = slide.tipo === 'frase';

    // medidas das partes
    var kick = slide.kicker ? (slide.kickerGrande ? slide.kicker : slide.kicker.toUpperCase()) : '';
    var kS = slide.kickerGrande ? Math.round(W * 0.075) : Math.round(W * 0.024);
    var kH = kick ? kS * (slide.kickerGrande ? 1.05 : 1.2) + 26 : 0;
    var cred = [];
    if (ehFrase) {
      var c1 = Math.round(W * 0.031), c2 = Math.round(W * 0.045), c3 = Math.round(W * 0.033);
      if (C.fCit === 'chaos') { cred.push([{ t: (slide.autor || AUTOR).toUpperCase(), f: 'interB', s: Math.round(W * 0.034), c: C.cred1 }]); }
      else cred.push([{ t: (slide.autor || AUTOR).toUpperCase(), f: 'interB', s: c1, c: C.cred1, esp: 4 }]);
      var obra = slide.obra || '', resto = [slide.local, slide.ano].filter(Boolean).join(', ');
      var linha2 = [{ t: obra, f: C.fCit === 'chaos' ? 'interM' : 'citacao', s: C.fCit === 'chaos' ? Math.round(W * 0.032) : c2, c: C.cred2 }];
      if (resto) linha2.push({ t: ', ' + resto, f: 'inter', s: C.fCit === 'chaos' ? Math.round(W * 0.03) : c3, c: C.cred3 });
      if (larguraPartes(g, linha2) > largura) { cred.push([linha2[0]]); if (resto) cred.push([{ t: resto, f: 'inter', s: linha2[1].s, c: C.cred3 }]); }
      else cred.push(linha2);
      // obra comprida (nome de música, título com subtítulo): diminui a letra da linha até caber
      cred.forEach(function (l) { var w = larguraPartes(g, l); if (w > largura) l.forEach(function (p) { p.s = Math.max(12, Math.floor(p.s * largura / w)); }); });
    }
    var credH = cred.reduce(function (s, l) { return s + Math.max.apply(null, l.map(function (p) { return p.s; })) * 1.32; }, 0) + (cred.length ? (C.regua || C.barra ? 44 : 26) : 0);
    var subTxt = slide.sub || '', subFit = null, subH = 0;
    var area = C.base - C.topo;
    if (subTxt) {
      var subTipo = slide.subTipo || 'inter';
      subFit = ajustaParagrafos(g, subTxt, subTipo, largura, area * (ehFrase ? 0.2 : 0.34), 1.38, W * (subTipo === 'citacao' ? 0.034 : 0.03), W * 0.021);
      subH = subFit.h + 30;
    }
    // texto principal
    var txt = slide.texto || '';
    if (C.caixaAlta) txt = txt.toUpperCase();
    if (ehFrase && C.aspas) txt = '“' + txt.replace(/"([^"]*)"/g, '‘$1’') + '”';
    else txt = txt.replace(/"([^"]*)"/g, '“$1”');
    var n = txt.length, base = slide.tipo === 'capa' ? 0.13 : ehFrase ? (n < 45 ? 0.15 : n < 90 ? 0.125 : n < 150 ? 0.102 : n < 230 ? 0.084 : 0.07) : (n < 80 ? 0.085 : n < 160 ? 0.07 : 0.056);
    if (story) base *= 1.08;
    var tipoP = ehFrase ? C.fCit : C.fTit, lh = tipoP === 'chaos' ? 0.98 : 1.14;
    var maxH = (area - kH - credH - subH) * (ehFrase ? 0.92 : 0.95);
    var P = ajusta(g, txt, tipoP, largura, maxH, lh, W * base * (tipoP === 'chaos' ? 1.05 : 1), W * 0.04);
    var pH = P.linhas.length * P.s * lh;
    var total = kH + pH + credH + subH;
    var y = C.vert === 'baixo' ? C.base - total : C.topo + Math.max(0, (area - total) / 2);

    var nPal = P.linhas.reduce(function (s, l) { return s + l.length; }, 0);
    var R = relogio(A, P.linhas.length, nPal);

    // kicker
    if (kick) {
      g.save(); g.globalAlpha = R ? alfa(R, R.kicker) : 1; g.textBaseline = 'top'; g.textAlign = C.alinha;
      if (slide.kickerGrande) { setFonte(g, C.fTit === 'chaos' ? 'chaos' : 'serif', kS); g.fillStyle = C.acento; }
      else { setFonte(g, 'interB', kS); espaco(g, 5); g.fillStyle = C.acento; }
      g.fillText(kick, xa, y); espaco(g, 0); g.restore();
      y += kH;
    }
    // linhas da frase
    g.textBaseline = 'top';
    var alvo = C.destaque ? palavraChave(palavrasDe(txt)) : -1, contaPal = 0;
    P.linhas.forEach(function (ln, i) {
      setFonte(g, P.tipo, P.s);
      var larg = g.measureText(ln.join(' ')).width, x = C.alinha === 'center' ? xa - larg / 2 : xa, sp = g.measureText(' ').width;
      var yy = y + i * P.s * lh + (tipoP === 'chaos' ? 0 : P.s * 0.04);
      var aLinha = R && A.anim !== 'palavra' ? alfa(R, R.ini + i * R.passo, 0.7) : 1;
      ln.forEach(function (w) {
        var a = aLinha;
        if (R && A.anim === 'palavra') a = alfa(R, R.ini + contaPal * R.passo, 0.45);
        g.save(); g.globalAlpha = a; g.textAlign = 'left';
        g.fillStyle = contaPal === alvo ? C.acento : C.texto;
        if (tipoP !== 'chaos' && !C.semSombra) { g.shadowColor = estilo === 'papel' ? 'rgba(0,0,0,0)' : 'rgba(0,0,0,.45)'; g.shadowBlur = 18; }
        g.fillText(w, x, yy + (1 - a) * 16); g.restore();
        x += g.measureText(w).width + sp; contaPal++;
      });
    });
    y += pH;
    // crédito: quem falou e onde
    if (cred.length) {
      var aC = R ? alfa(R, R.credito, 0.8) : 1;
      g.save(); g.globalAlpha = aC; g.textBaseline = 'top';
      y += C.regua || C.barra ? 22 : 14;
      if (C.regua) { g.fillStyle = C.acento; g.fillRect(C.alinha === 'center' ? xa - 36 : xa, y, 72, 2); y += 22; }
      else if (C.barra) { g.fillStyle = C.barra; g.fillRect(xa, y, 56, 4); y += 22; }
      cred.forEach(function (l) {
        var hs = Math.max.apply(null, l.map(function (p) { return p.s; }));
        if (l[0].esp) { espaco(g, l[0].esp); setFonte(g, l[0].f, l[0].s); g.fillStyle = l[0].c; g.textAlign = C.alinha; g.fillText(l[0].t, xa, y); espaco(g, 0); }
        else escrevePartes(g, l, xa, y, C.alinha);
        y += hs * 1.32;
      });
      g.restore();
    }
    // parágrafo (original em inglês, introdução da capa, fontes no slide final)
    if (subFit) {
      y += 26;
      g.save(); g.globalAlpha = R ? alfa(R, R.credito + 0.3, 0.8) : 1; g.textBaseline = 'top'; g.fillStyle = C.sub; g.textAlign = C.alinha;
      setFonte(g, subFit.tipo, subFit.s);
      subFit.linhas.forEach(function (l) { if (l !== null) g.fillText(l, xa, y); y += subFit.s * subFit.lh * (l === null ? 0.6 : 1); });
      g.restore();
    }
    // assinatura e numeração
    var aA = R ? alfa(R, R.assina, 0.8) : 1;
    g.save(); g.globalAlpha = aA; g.textBaseline = 'alphabetic';
    if (!C.semAssina) {
      var ys = C.assinaTopo ? (story ? 200 : Math.round(H * 0.075)) : (story ? H - 300 : H - Math.round(H * 0.052));
      if (C.assinaForte) { setFonte(g, 'interB', Math.round(W * 0.028)); espaco(g, 2); g.fillStyle = C.assina; g.textAlign = 'left'; g.fillText(ASSINATURA.toUpperCase(), C.x0, ys); espaco(g, 0); }
      else { setFonte(g, 'interM', Math.round(W * 0.024)); espaco(g, 2); g.fillStyle = C.assina; g.textAlign = C.assinaX === 'left' ? 'left' : 'center'; g.fillText(ASSINATURA, C.assinaX === 'left' ? C.x0 : W / 2, ys); espaco(g, 0); }
    } else {
      setFonte(g, 'mono', Math.round(W * 0.02)); g.fillStyle = 'rgba(242,239,232,.35)'; g.textAlign = 'left'; g.fillText('THELEMA · 93', C.x0, story ? H - 300 : H - Math.round(H * 0.06));
    }
    if (numero) {
      setFonte(g, 'interB', Math.round(W * 0.024)); g.textAlign = 'right';
      var claro = estilo === 'papel';
      g.fillStyle = claro ? 'rgba(42,29,16,.75)' : 'rgba(255,255,255,.85)';
      g.fillText(numero, W - M.lado, story ? 200 : Math.round(H * 0.075));
      if (slide.arraste) { setFonte(g, 'interM', Math.round(W * 0.024)); g.fillText('Arraste para o lado  →', W - M.lado, story ? H - 300 : H - Math.round(H * 0.052)); }
    }
    g.restore(); g.restore();
    return { sobra: Math.round(area - total), letra: P.s }; // sobra < 0: o texto passou da área
  }
  // parágrafos (separados por \n) cabendo numa caixa; null na lista = espaço entre parágrafos
  function ajustaParagrafos(g, texto, tipo, larg, alt, lh, max, min) {
    var pars = texto.split('\n').filter(function (p) { return p.trim(); });
    for (var s = Math.round(max); s >= min; s -= 1) {
      setFonte(g, tipo, s); var L = [];
      pars.forEach(function (p, i) { if (i) L.push(null); quebra(g, p.split(/\s+/), larg).forEach(function (l) { L.push(l.join(' ')); }); });
      var h = L.reduce(function (a, l) { return a + s * lh * (l === null ? 0.6 : 1); }, 0);
      if (h <= alt || s <= min) return { s: s, linhas: L, lh: lh, tipo: tipo, h: h };
    }
  }

  /* ---------- o que está na tela ---------- */
  function fraseAtual() { return POR_ID[E.post.fraseId] || FR[0]; }
  function slideDaFrase(f, kicker) {
    return { tipo: 'frase', texto: f.pt, fraseId: f.id, autor: autorDe(f) + (ehPersonagem(f) ? ' · fala de personagem' : ''), autorNome: autorDe(f), obra: obraDe(f), local: localDe(f), ano: anoDe(f),
      kicker: kicker || '', sub: E.comOrig && !ehPt(f) ? '“' + f.original + '”' : '', subTipo: 'citacao' };
  }
  function alvo() { return E.aba === 'post' ? E.post : (E.car.slides[E.car.sel] || null); }
  function slideAtual() {
    if (E.aba === 'post') { var f = fraseAtual(); return f ? slideDaFrase(f, E.kicker) : null; }
    var s = E.car.slides[E.car.sel]; return s ? montaSlide(s) : null;
  }
  function montaSlide(s) {
    if (s.tipo === 'frase' && s.fraseId && POR_ID[s.fraseId]) { var o = slideDaFrase(POR_ID[s.fraseId], s.kicker); return o; }
    return s;
  }
  function numeroDe(i) { var n = E.car.slides.length; return n ? (i + 1) + '/' + n : ''; }

  function renderiza(cv, slide, alvoObj, A, numero) {
    var fm = FORMATOS[E.formato]; cv.width = fm.w; cv.height = fm.h;
    var F = fundoInfo(alvoObj && alvoObj.fundoId);
    return carregaImg(F && F.arquivo).then(function (im) {
      desenha(cv.getContext('2d'), fm.w, fm.h, slide, F, im, alvoObj && alvoObj.aj, E.estilo, A, numero);
      return cv;
    });
  }
  var pedido = 0;
  function atualiza() {
    var meu = ++pedido;
    requestAnimationFrame(function () {
      if (meu !== pedido) return;
      var s = slideAtual(); if (!s) return;
      var i = E.car.sel;
      if (E.aba === 'car') s = Object.assign({}, s, { arraste: i === 0 && E.car.slides.length > 1 });
      renderiza($('#previa'), s, alvo(), null, E.aba === 'car' ? numeroDe(i) : '').then(function () {
        if (E.aba === 'car') miniatura(i);
      });
      mostraAjustes(); mostraInfo();
    });
  }

  /* ---------- painel: frases ---------- */
  // frase do dia: do autor escolhido no filtro; sem filtro, de Crowley
  function doDia() {
    var au = $('#f-autor') ? $('#f-autor').value : '';
    var ok = FR.filter(function (f) { return f.pt.length <= 260 && autorDe(f) === (au || AUTOR); });
    return ok[hash(dataBrasil()) % ok.length];
  }
  function escolheFrase(f, rola) {
    E.post.fraseId = f.id;
    var sug = BANCO.frases[f.id] || [];
    E.post.fundoId = sug[0] || null; E.post.aj = ajPadrao();
    $$('#lista li').forEach(function (li) { li.setAttribute('aria-current', String(li.dataset.id === f.id)); });
    if (rola) { var li = $('#lista li[data-id="' + f.id + '"]'); if (li) { var ul = $('#lista'); ul.scrollTop = li.offsetTop - 8; } } // rola só a lista, não a página
    mostraFundos(); atualiza();
  }
  function lista() {
    var q = semAcento($('#busca').value.trim()), soFav = $('#so-fav').checked, ob = $('#f-obra').value, te = $('#f-tema').value, au = $('#f-autor').value;
    var res = FR.filter(function (f) {
      if (soFav && favs.indexOf(f.id) < 0) return false;
      if (au && autorDe(f) !== au) return false;
      if (te && (f.tema || []).indexOf(te) < 0) return false;
      if (ob && f.obra !== ob) return false;
      return !q || semAcento(f.pt + ' ' + f.original + ' ' + autorDe(f) + ' ' + f.obra + ' ' + (f.tema || []).join(' ')).indexOf(q) >= 0;
    });
    $('#contagem').textContent = res.length + ' frase' + (res.length === 1 ? '' : 's') + (res.length ? ' · toque numa para ver no post' : '');
    var ul = $('#lista'); ul.innerHTML = '';
    res.forEach(function (f) {
      var li = document.createElement('li'); li.dataset.id = f.id; li.setAttribute('aria-current', String(f.id === E.post.fraseId));
      var fav = favs.indexOf(f.id) >= 0;
      li.innerHTML = '<button type="button"><q>' + esc(f.pt) + '</q><small>' + (au ? '' : esc(autorDe(f)) + ' · ') + esc(refTexto(f)) + '</small></button>' +
        '<button type="button" class="fr-estrela" aria-pressed="' + fav + '" aria-label="' + (fav ? 'Tirar das favoritas' : 'Marcar como favorita') + '">' + (fav ? '★' : '☆') + '</button>';
      li.firstChild.addEventListener('click', function () { escolheFrase(f); });
      li.lastChild.addEventListener('click', function () { var i = favs.indexOf(f.id); if (i >= 0) favs.splice(i, 1); else favs.push(f.id); grava('thelema.frases.favs', favs); lista(); });
      ul.appendChild(li);
    });
  }
  function opcoes(sel, mapa, rotulo) {
    Object.keys(mapa).sort(function (a, b) { return mapa[b] - mapa[a] || a.localeCompare(b); }).forEach(function (k) {
      var o = document.createElement('option'); o.value = k; o.textContent = (rotulo ? rotulo(k) : k) + ' (' + mapa[k] + ')'; sel.appendChild(o);
    });
  }
  var AUTOR_DA_OBRA = {};
  function rotuloObra(o) { var a = AUTOR_DA_OBRA[o]; return obraCurta(o) + (a && a !== AUTOR ? ' · ' + a : ''); }
  function filtros() {
    var temas = {}, obras = {}, autores = {};
    FR.forEach(function (f) {
      (f.tema || []).forEach(function (t) { temas[t] = (temas[t] || 0) + 1; }); obras[f.obra] = (obras[f.obra] || 0) + 1;
      autores[autorDe(f)] = (autores[autorDe(f)] || 0) + 1; AUTOR_DA_OBRA[f.obra] = autorDe(f);
    });
    var t3 = {}; Object.keys(temas).forEach(function (k) { if (temas[k] >= 2) t3[k] = temas[k]; });
    opcoes($('#f-autor'), autores); opcoes($('#car-autor'), autores);
    opcoes($('#f-obra'), obras, rotuloObra); opcoes($('#f-tema'), t3);
    var t4 = {}; Object.keys(temas).forEach(function (k) { if (temas[k] >= 3) t4[k] = temas[k]; });
    opcoes($('#car-tema'), t4); var o3 = {}; Object.keys(obras).forEach(function (k) { if (obras[k] >= 3) o3[k] = obras[k]; }); opcoes($('#car-obra'), o3, rotuloObra);
    // ao trocar de autor, a lista de obras mostra só as dele
    $('#f-autor').addEventListener('change', function () {
      var au = $('#f-autor').value;
      $$('#f-obra option').forEach(function (o) { o.hidden = !!(o.value && au && AUTOR_DA_OBRA[o.value] !== au); });
      if ($('#f-obra').value && au && AUTOR_DA_OBRA[$('#f-obra').value] !== au) $('#f-obra').value = '';
    });
    ['#busca', '#f-autor', '#f-obra', '#f-tema', '#so-fav'].forEach(function (s) { $(s).addEventListener(s === '#busca' ? 'input' : 'change', lista); });
  }

  /* ---------- painel: fundos ---------- */
  function sugestoesDoAlvo() {
    var a = alvo(); if (!a) return [];
    if (a.fraseId) return BANCO.frases[a.fraseId] || [];
    return a.sugestoes || [];
  }
  function mostraFundos() {
    var box = $('#fundos'), a = alvo(); box.innerHTML = '';
    if (!a) return;
    var sug = sugestoesDoAlvo(), vistos = {}, ordem = [];
    sug.forEach(function (k) { if (!vistos[k] && BANCO.fundos[k]) { vistos[k] = 1; ordem.push([k, 'sugerido']); } });
    Object.keys(BANCO.fundos).forEach(function (k) { if (/^meu/.test(k) && !vistos[k]) { vistos[k] = 1; ordem.unshift([k, 'sua']); } });
    var fa = a.fraseId && POR_ID[a.fraseId] ? autorDe(POR_ID[a.fraseId]) : AUTOR; // as fotos do autor da frase vêm logo depois das sugeridas
    (BANCO.autores[fa] || []).forEach(function (k) { if (!vistos[k]) { vistos[k] = 1; ordem.push([k, '']); } });
    Object.keys(BANCO.fundos).forEach(function (k) { if (!vistos[k] && !/^hist:/.test(k)) { vistos[k] = 1; ordem.push([k, '']); } });
    var sem = document.createElement('button'); sem.type = 'button'; sem.className = 'sem'; sem.textContent = 'Sem imagem'; sem.setAttribute('aria-pressed', String(!a.fundoId));
    sem.addEventListener('click', function () { a.fundoId = null; a.aj = ajPadrao(); mostraFundos(); atualiza(); });
    box.appendChild(sem);
    ordem.forEach(function (par) {
      var k = par[0], F = BANCO.fundos[k], b = document.createElement('button');
      b.type = 'button'; b.title = F.nome; b.setAttribute('aria-label', 'Fundo: ' + F.nome); b.setAttribute('aria-pressed', String(a.fundoId === k));
      b.innerHTML = '<img src="' + esc(F.arquivo) + '" alt="" loading="lazy" decoding="async">' + (par[1] ? '<span>' + par[1] + '</span>' : '');
      b.addEventListener('click', function () { a.fundoId = k; a.aj = ajPadrao(); mostraFundos(); atualiza(); });
      box.appendChild(b);
    });
    var F0 = fundoInfo(a.fundoId);
    $('#fundo-nome').textContent = F0 ? F0.nome + (F0.credito && F0.credito.autor ? ' · ' + F0.credito.autor + (F0.credito.licenca ? ' · ' + F0.credito.licenca : '') : '') : 'Sem imagem de fundo';
  }
  function mostraAjustes() {
    var a = alvo(); if (!a) return; var F = fundoInfo(a.fundoId), foco = F ? F.foco : [0.5, 0.4];
    $('#aj-zoom').value = a.aj.zoom; $('#aj-escuro').value = a.aj.escuro != null ? a.aj.escuro : ESTILOS[E.estilo].escuro;
    $('#aj-x').value = Math.round((a.aj.x != null ? a.aj.x : foco[0]) * 100); $('#aj-y').value = Math.round((a.aj.y != null ? a.aj.y : foco[1]) * 100);
  }
  function ligaAjustes() {
    [['#aj-zoom', 'zoom', 1], ['#aj-escuro', 'escuro', 1], ['#aj-x', 'x', 0.01], ['#aj-y', 'y', 0.01]].forEach(function (p) {
      $(p[0]).addEventListener('input', function (ev) { var a = alvo(); if (!a) return; a.aj[p[1]] = +ev.target.value * p[2]; atualiza(); });
    });
    $('#meu-fundo').addEventListener('change', function (ev) {
      var arq = ev.target.files && ev.target.files[0]; if (!arq) return;
      var id = 'meu' + (++E.meus);
      BANCO.fundos[id] = { arquivo: URL.createObjectURL(arq), nome: 'Sua imagem: ' + arq.name, foco: [0.5, 0.4], tipo: 'meu' };
      var a = alvo(); if (a) { a.fundoId = id; a.aj = ajPadrao(); }
      ev.target.value = ''; mostraFundos(); atualiza();
    });
  }

  /* ---------- formato, estilo, informações ---------- */
  function pilulas(sel, mapa, chave, rotulo) {
    var box = $(sel); box.innerHTML = '';
    Object.keys(mapa).forEach(function (k) {
      var b = document.createElement('button'); b.type = 'button'; b.textContent = rotulo(k); b.setAttribute('aria-pressed', String(E[chave] === k));
      b.addEventListener('click', function () {
        E[chave] = k; grava('thelema.frases.' + chave, k);
        $$('button', box).forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
        if (chave === 'estilo') { var a = alvo(); if (a) a.aj.escuro = null; }
        atualiza(); if (E.aba === 'car') miniaturas();
        mostraFormatoVideo();
      });
      box.appendChild(b);
    });
  }
  function mostraInfo() {
    var box = $('#info');
    var a = alvo(), f = a && a.fraseId ? POR_ID[a.fraseId] : (E.aba === 'post' ? fraseAtual() : null);
    if (!f) { box.innerHTML = E.aba === 'car' && a && a.fonteTxt ? '<p>' + esc(a.fonteTxt) + '</p>' : ''; return; }
    box.innerHTML = '<p class="fr-pt">“' + esc(f.pt) + '”</p><p><b>' + esc(autorDe(f)) + '</b>' + (ehPersonagem(f) ? ' (fala de personagem)' : '') + ' — <i>' + esc(f.obra) + '</i>' + (f.local ? ', ' + esc(f.local) : '') + ', ' + esc(f.ano) + '</p>' +
      (f.compositores ? '<p>Composição: ' + esc(f.compositores) + '</p>' : '') +
      (ehPt(f) ? '' : '<p class="fr-en">Original: “' + esc(f.original) + '”</p>') +
      (f.protegido ? '<p class="fr-aviso">Obra ainda protegida por direito autoral: use só este trecho curto, sempre com a fonte.</p>' : '') +
      '<p><a href="' + esc(f.fonte_url) + '" rel="noopener" target="_blank">Abrir o texto original ↗</a></p>';
  }
  function copia(texto, bt) {
    (navigator.clipboard ? navigator.clipboard.writeText(texto) : Promise.reject()).then(function () {
      var o = bt.textContent; bt.textContent = 'Copiado ✓'; setTimeout(function () { bt.textContent = o; }, 1500);
    }).catch(function () { window.prompt('Copie o texto:', texto); });
  }

  /* ---------- baixar ---------- */
  function nomeBase() {
    var a = alvo(), f = a && a.fraseId ? POR_ID[a.fraseId] : null;
    return 'seuchaos-' + (f ? f.id : 'post') + '-' + E.estilo + '-' + E.formato;
  }
  // toDataURL em vez de toBlob: em alguns navegadores o toBlob fica na fila de baixa prioridade e demora segundos
  function paraBlob(cv, tipo) {
    var d = cv.toDataURL(tipo || 'image/png'), bin = atob(d.slice(d.indexOf(',') + 1)), u = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
    return Promise.resolve(new Blob([u], { type: tipo || 'image/png' }));
  }
  function baixa(blob, nome) {
    var url = URL.createObjectURL(blob), a = document.createElement('a'); a.href = url; a.download = nome; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
  }
  function pngDoAtual() {
    var cv = document.createElement('canvas'), s = slideAtual(), i = E.car.sel;
    if (E.aba === 'car') s = Object.assign({}, s, { arraste: i === 0 && E.car.slides.length > 1 });
    return renderiza(cv, s, alvo(), null, E.aba === 'car' ? numeroDe(i) : '').then(function (c) { return paraBlob(c); });
  }

  /* ZIP simples (sem compressão): PNG já vem comprimido */
  var TAB = (function () { var t = new Uint32Array(256); for (var n = 0; n < 256; n++) { var c = n; for (var k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
  function crc32(u8) { var c = 0xFFFFFFFF; for (var i = 0; i < u8.length; i++) c = TAB[(c ^ u8[i]) & 0xFF] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; }
  function zip(arquivos) { // [{nome, dados: Uint8Array}]
    var partes = [], central = [], pos = 0, enc = new TextEncoder();
    arquivos.forEach(function (a) {
      var nome = enc.encode(a.nome), crc = crc32(a.dados), tam = a.dados.length;
      var h = new DataView(new ArrayBuffer(30));
      h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0x0800, true); h.setUint16(8, 0, true);
      h.setUint16(10, 0, true); h.setUint16(12, 0x21, true); h.setUint32(14, crc, true); h.setUint32(18, tam, true); h.setUint32(22, tam, true);
      h.setUint16(26, nome.length, true); h.setUint16(28, 0, true);
      partes.push(new Uint8Array(h.buffer), nome, a.dados);
      var c = new DataView(new ArrayBuffer(46));
      c.setUint32(0, 0x02014b50, true); c.setUint16(4, 20, true); c.setUint16(6, 20, true); c.setUint16(8, 0x0800, true); c.setUint16(10, 0, true);
      c.setUint16(12, 0, true); c.setUint16(14, 0x21, true); c.setUint32(16, crc, true); c.setUint32(20, tam, true); c.setUint32(24, tam, true);
      c.setUint16(28, nome.length, true); c.setUint32(42, pos, true);
      central.push(new Uint8Array(c.buffer), nome);
      pos += 30 + nome.length + tam;
    });
    var tamC = central.reduce(function (s, p) { return s + p.length; }, 0);
    var f = new DataView(new ArrayBuffer(22));
    f.setUint32(0, 0x06054b50, true); f.setUint16(8, arquivos.length, true); f.setUint16(10, arquivos.length, true); f.setUint32(12, tamC, true); f.setUint32(16, pos, true);
    return new Blob(partes.concat(central, [new Uint8Array(f.buffer)]), { type: 'application/zip' });
  }
  function pngsDoCarrossel() {
    var cv = document.createElement('canvas'), out = [], n = E.car.slides.length;
    return E.car.slides.reduce(function (p, s, i) {
      return p.then(function () {
        var sl = Object.assign({}, montaSlide(s), { arraste: i === 0 && n > 1 });
        return renderiza(cv, sl, s, null, numeroDe(i)).then(function (c) { return paraBlob(c); }).then(function (b) { out.push(b); });
      });
    }, Promise.resolve()).then(function () { return out; });
  }
  function zipDoCarrossel() {
    return pngsDoCarrossel().then(function (bl) {
      return Promise.all(bl.map(function (b) { return b.arrayBuffer(); })).then(function (bufs) {
        return zip(bufs.map(function (u, i) { return { nome: 'slide-' + String(i + 1).padStart(2, '0') + '.png', dados: new Uint8Array(u) }; }));
      });
    });
  }

  /* ---------- carrossel ---------- */
  var CAPS = null;
  function capitulos() {
    if (CAPS) return Promise.resolve(CAPS);
    return fetch('historia.html').then(function (r) { return r.text(); }).then(function (html) {
      var doc = new DOMParser().parseFromString(html, 'text/html');
      CAPS = $$('section.capitulo', doc).map(function (sec) {
        $$('a.fonte', sec).forEach(function (a) { a.remove(); });
        var ps = $$('.leitura-narrativa > p', sec);
        var limpo = function (t) { return (t || '').replace(/\s+/g, ' ').replace(/\s+([.,;:])/g, '$1').trim(); };
        var imgs = $$('.galeria-hist img', sec).map(function (im) { return { src: im.getAttribute('src'), alt: im.getAttribute('alt') || '' }; });
        return {
          id: sec.id, olho: limpo(($('.olho', sec) || {}).textContent), titulo: limpo(($('.titulo-cap', sec) || {}).textContent),
          intro: limpo(ps[0] && ps[0].textContent), fecho: limpo(ps.length > 1 && ps[ps.length - 1].textContent),
          itens: $$('.guardar li', sec).map(function (li) { return limpo(li.textContent); }), imgs: imgs
        };
      }).filter(function (c) { return c.titulo && c.itens.length; });
      return CAPS;
    });
  }
  function fundoHist(im) {
    var base = function (u) { return String(u).split('/').pop().replace(/(-700|-1400)?\.\w+$/, ''); }, b = base(im.src);
    var igual = Object.keys(BANCO.fundos).filter(function (k) { return !/^hist:/.test(k) && base(BANCO.fundos[k].arquivo) === b; })[0];
    if (igual) return igual; // a mesma foto já está no banco em tamanho grande
    var id = 'hist:' + im.src;
    if (!BANCO.fundos[id]) BANCO.fundos[id] = { arquivo: im.src, nome: im.alt || 'Foto do capítulo', foco: [0.5, 0.35], tipo: 'historia' };
    return id;
  }
  function final(fontesTxt, sug, kicker) {
    return { tipo: 'final', kicker: kicker || 'Gostou?', texto: $('#car-cta').value.trim() || 'Salve para reler e siga ' + ASSINATURA, sub: fontesTxt || '', subTipo: 'inter', fundoId: sug[0] || null, sugestoes: sug, aj: ajPadrao() };
  }
  function montaSerie() {
    var te = $('#car-tema').value, ob = $('#car-obra').value, qtd = +$('#car-qtd').value, usaFav = $('#car-fav').checked, au = $('#car-autor').value;
    // sem autor escolhido, um tema mistura autores
    var base = FR.filter(function (f) { return f.pt.length <= 230 && (!au || autorDe(f) === au); });
    var lista;
    if (usaFav) lista = favs.map(function (id) { return POR_ID[id]; }).filter(Boolean);
    else if (te) lista = base.filter(function (f) { return (f.tema || []).indexOf(te) >= 0; });
    else if (ob) lista = base.filter(function (f) { return f.obra === ob; });
    else return 'Escolha um tema, uma obra ou marque “Usar minhas favoritas”.';
    if (lista.length < 2) return 'Poucas frases para montar um carrossel com essa escolha.';
    if (!usaFav) {
      lista = lista.slice().sort(function (a, b) { return hash(a.id + dataBrasil()) - hash(b.id + dataBrasil()); });
      if (!au && !ob) { // mistura: um de cada autor antes de repetir autor
        var vez = {}; lista.forEach(function (f) { var a = autorDe(f); vez[a] = (vez[a] || 0) + 1; f._vez = vez[a]; });
        lista.sort(function (a, b) { return a._vez - b._vez; });
      }
    }
    lista = lista.slice(0, qtd);
    var usados = {}, slides = [];
    var nomes = []; lista.forEach(function (f) { if (nomes.indexOf(autorDe(f)) < 0) nomes.push(autorDe(f)); });
    var um = nomes.length === 1 ? nomes[0] : '', fotosCapa = um ? (BANCO.autores[um] || []) : [];
    var titulo = usaFav ? 'Frases para guardar' : te ? maiuscula(te) : obraDe(lista[0]);
    var capaSug = te && BANCO.temas && BANCO.temas[te] ? BANCO.temas[te] : (ob && BANCO.obras && BANCO.obras[ob]) || BANCO.frases[lista[0].id] || [];
    if (!um) nomes.forEach(function (n) { if ((BANCO.autores[n] || [])[0]) fotosCapa.push(BANCO.autores[n][0]); }); // uma foto de cada autor
    var kicker = um ? um + (usaFav || te ? ' sobre' : ' em') : (usaFav ? 'Vozes do ocultismo' : 'Vozes do ocultismo sobre');
    slides.push({ tipo: 'capa', kicker: kicker, texto: titulo.charAt(0).toUpperCase() + titulo.slice(1), sub: lista.length + ' frases' + (um ? '' : ' de ' + nomes.length + ' autores') + ', cada uma com a obra e o ano de onde veio.', subTipo: 'inter', fundoId: (um ? fotosCapa[0] : capaSug[0] || fotosCapa[0]) || null, sugestoes: fotosCapa.concat(capaSug), aj: ajPadrao() });
    lista.forEach(function (f) {
      var sug = BANCO.frases[f.id] || [], esc1 = sug.filter(function (k) { return !usados[k]; })[0] || sug[0];
      usados[esc1] = 1; slides.push({ tipo: 'frase', fraseId: f.id, fundoId: esc1, aj: ajPadrao() });
    });
    var obras = []; lista.forEach(function (f) { var t = (um ? '' : autorDe(f) + ', ') + obraDe(f) + ' (' + f.ano + ')'; if (obras.indexOf(t) < 0) obras.push(t); });
    slides.push(final('Fontes: ' + obras.join('; ') + '.', um ? fotosCapa.slice(1) : fotosCapa, 'Para guardar'));
    return slides;
  }
  function montaHistoria() {
    var c = (CAPS || []).filter(function (x) { return x.id === $('#car-cap').value; })[0];
    if (!c) return 'Escolha um capítulo.';
    var ids = c.imgs.map(fundoHist), pega = function (i) { return ids.length ? ids[i % ids.length] : null; };
    var slides = [{ tipo: 'capa', kicker: c.olho, texto: c.titulo, sub: c.intro, subTipo: 'inter', fundoId: pega(0), sugestoes: ids, aj: ajPadrao() }];
    c.itens.slice(0, 6).forEach(function (it, i) {
      var m = /^([^:]{2,40}):\s*(.+)$/.exec(it);
      slides.push({ tipo: 'texto', kicker: m ? m[1] : '', kickerGrande: !!m && m[1].length <= 22, texto: maiuscula(m ? m[2] : it), fundoId: pega(i + 1), sugestoes: ids, aj: ajPadrao() });
    });
    if (c.fecho && slides.length < 9) slides.push({ tipo: 'texto', kicker: 'E depois', texto: c.fecho, fundoId: pega(slides.length), sugestoes: ids, aj: ajPadrao() });
    slides.push(final('História completa, com as fontes: thelema.wiki, ' + c.olho.split('·').slice(0, 2).join('·').trim() + '.', ids));
    return slides;
  }
  function montaTexto() {
    var t = $('#car-txt').value.replace(/\r/g, '').trim();
    if (!t) return 'Cole um texto: a primeira linha vira a capa e cada parágrafo vira um slide.';
    var linhas = t.split('\n'), titulo = linhas.shift().trim(), pars = linhas.join('\n').split(/\n\s*\n/).map(function (p) { return p.replace(/\s+/g, ' ').trim(); }).filter(Boolean);
    if (!pars.length) return 'Depois do título, deixe uma linha em branco e escreva os parágrafos.';
    var a = alvo(), fundo = (E.post.fundoId) || (BANCO.autores[AUTOR] || [])[0], sug = (BANCO.autores[AUTOR] || []).concat(Object.keys(BANCO.fundos));
    var slides = [{ tipo: 'capa', kicker: '', texto: titulo, fundoId: fundo, sugestoes: sug, aj: ajPadrao() }];
    pars.slice(0, 8).forEach(function (p) { slides.push({ tipo: 'texto', texto: p, fundoId: fundo, sugestoes: sug, aj: ajPadrao() }); });
    slides.push(final('', sug));
    void a; return slides;
  }
  function montaCarrossel() {
    var r = E.car.fonte === 'serie' ? montaSerie() : E.car.fonte === 'historia' ? montaHistoria() : montaTexto();
    if (typeof r === 'string') { $('#car-msg').textContent = r; return false; }
    if (r.length > 10) r = r.slice(0, 9).concat(r[r.length - 1]);
    E.car.slides = r; E.car.sel = 0;
    $('#car-msg').textContent = r.length + ' slides prontos. Toque num slide para trocar o fundo dele.';
    miniaturas(); mostraFundos(); atualiza();
    return true;
  }
  function miniaturas() {
    var tira = $('#tira'); tira.innerHTML = '';
    E.car.slides.forEach(function (s, i) {
      var b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-pressed', String(i === E.car.sel)); b.setAttribute('aria-label', 'Slide ' + (i + 1));
      b.innerHTML = '<img alt=""><b>' + (i + 1) + '</b>';
      b.addEventListener('click', function () { E.car.sel = i; $$('button', tira).forEach(function (x, k) { x.setAttribute('aria-pressed', String(k === i)); }); mostraFundos(); atualiza(); });
      tira.appendChild(b);
    });
    E.car.slides.forEach(function (s, i) { miniatura(i); });
  }
  var cvMini = null;
  function miniatura(i) {
    var s = E.car.slides[i], b = $('#tira').children[i]; if (!s || !b) return;
    cvMini = cvMini || document.createElement('canvas');
    var sl = Object.assign({}, montaSlide(s), { arraste: i === 0 && E.car.slides.length > 1 });
    renderiza(cvMini, sl, s, null, numeroDe(i)).then(function (c) {
      var t = document.createElement('canvas'); t.width = 152; t.height = Math.round(152 * c.height / c.width);
      t.getContext('2d').drawImage(c, 0, 0, t.width, t.height); b.querySelector('img').src = t.toDataURL('image/jpeg', 0.7);
    });
  }
  function legendaCarrossel() {
    var ls = E.car.slides.map(montaSlide), out = [], nomes = [];
    ls.forEach(function (s) { if (s.tipo === 'frase' && nomes.indexOf(s.autorNome) < 0) nomes.push(s.autorNome); });
    ls.forEach(function (s, i) {
      if (s.tipo === 'frase') { var f = POR_ID[s.fraseId]; out.push((i) + '. “' + f.pt + '” — ' + (nomes.length > 1 || autorDe(f) !== AUTOR ? autorDe(f) + ', ' : '') + refTexto(f)); }
    });
    var capa = ls[0] || {};
    return (capa.texto || '') + '\n\n' + (out.length ? out.join('\n') + '\n\n' : (capa.sub ? capa.sub + '\n\n' : '')) + tagsDe(nomes.length ? nomes : [AUTOR]);
  }

  /* ---------- vídeo ---------- */
  // Caminho principal: WebCodecs (H.264) + mp4-muxer (cópia local em assets/vendor/). Cada quadro tem o tempo exato,
  // então o MP4 sai com a duração certa e grava mais rápido que o tempo real. Sem WebCodecs, grava com MediaRecorder.
  var CODECS = ['avc1.640028', 'avc1.4d0028', 'avc1.42E028'];
  var suporteWC = null;
  function codecWebCodecs(w, h) {
    if (!window.VideoEncoder || !window.VideoFrame) return Promise.resolve(null);
    return CODECS.reduce(function (p, c) {
      return p.then(function (ok) {
        if (ok) return ok;
        return VideoEncoder.isConfigSupported({ codec: c, width: w, height: h, bitrate: 9000000, framerate: 30 })
          .then(function (r) { return r.supported ? c : null; }).catch(function () { return null; });
      });
    }, Promise.resolve(null));
  }
  var muxerPronto = null;
  function carregaMuxer() {
    if (window.Mp4Muxer) return Promise.resolve();
    return muxerPronto || (muxerPronto = new Promise(function (ok, erro) {
      var s = document.createElement('script'); s.src = 'assets/vendor/mp4-muxer-5.2.2/mp4-muxer.js';
      s.onload = function () { ok(); }; s.onerror = function () { muxerPronto = null; erro(new Error('não carregou o gravador de MP4')); };
      document.head.appendChild(s);
    }));
  }
  function tipoVideo() {
    if (!window.MediaRecorder) return null;
    var op = ['video/mp4;codecs=avc1.42E01E', 'video/mp4;codecs=avc1', 'video/mp4', 'video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm'];
    for (var i = 0; i < op.length; i++) if (MediaRecorder.isTypeSupported(op[i])) return op[i];
    return null;
  }
  function mostraFormatoVideo() {
    var fm = FORMATOS[E.formato];
    codecWebCodecs(fm.w, fm.h).then(function (c) {
      suporteWC = c;
      var t = tipoVideo();
      $('#v-formato').textContent = c ? 'Sai em MP4 (H.264), pronto para o Instagram, ' + fm.w + '×' + fm.h + ', 30 quadros por segundo. Leva poucos segundos.' :
        !t ? 'Este navegador não grava vídeo. Use o Chrome ou o Edge no computador.' :
        'Sai em ' + (/mp4/.test(t) ? 'MP4' : 'WebM (o Instagram pode pedir conversão para MP4)') + ', ' + fm.w + '×' + fm.h + '. Grava em tempo real: deixe esta aba aberta.';
    });
  }
  function dadosDoVideo(opts) {
    var dur = +(opts.dur || $('#v-dur').value), anim = opts.anim || $('#v-anim').value;
    var fm = FORMATOS[E.formato], cv = document.createElement('canvas'); cv.width = fm.w; cv.height = fm.h;
    var a = alvo(), s = slideAtual(), F = fundoInfo(a && a.fundoId);
    return { dur: dur, anim: anim, fm: fm, cv: cv, g: cv.getContext('2d'), a: a, s: s, F: F, prog: opts.progresso || function () {} };
  }
  function gravaVideo(opts) {
    opts = opts || {};
    var V = dadosDoVideo(opts);
    return Promise.all([carregaImg(V.F && V.F.arquivo), codecWebCodecs(V.fm.w, V.fm.h)]).then(function (r) {
      V.im = r[0];
      if (r[1] && !opts.forcarGravador) return carregaMuxer().then(function () { return videoWebCodecs(V, r[1]); });
      return videoGravador(V);
    });
  }
  function videoWebCodecs(V, codec) {
    var FPS = 30, n = Math.round(V.dur * FPS), quadroUs = 1e6 / FPS, falha = null;
    var muxer = new Mp4Muxer.Muxer({ target: new Mp4Muxer.ArrayBufferTarget(), video: { codec: 'avc', width: V.fm.w, height: V.fm.h, frameRate: FPS }, fastStart: 'in-memory' });
    var enc = new VideoEncoder({ output: function (chunk, meta) { muxer.addVideoChunk(chunk, meta); }, error: function (e) { falha = e; } });
    enc.configure({ codec: codec, width: V.fm.w, height: V.fm.h, bitrate: 9000000, framerate: FPS, latencyMode: 'quality' });
    var i = 0;
    function passo() {
      if (falha) return Promise.reject(falha);
      if (i >= n) return enc.flush().then(function () {
        muxer.finalize(); enc.close();
        return { blob: new Blob([muxer.target.buffer], { type: 'video/mp4' }), mime: 'video/mp4;codecs=' + codec, dur: V.dur, quadros: n };
      });
      var lote = Math.min(n, i + 6);
      for (; i < lote; i++) {
        desenha(V.g, V.fm.w, V.fm.h, V.s, V.F, V.im, V.a && V.a.aj, E.estilo, { t: i / FPS, dur: V.dur, anim: V.anim });
        var fr = new VideoFrame(V.cv, { timestamp: Math.round(i * quadroUs), duration: Math.round(quadroUs) });
        enc.encode(fr, { keyFrame: i % 60 === 0 }); fr.close();
      }
      V.prog(i / n);
      // espera o codificador esvaziar a fila e devolve a vez para a página
      return new Promise(function (ok) {
        (function espera() { if (enc.encodeQueueSize > 12) setTimeout(espera, 8); else setTimeout(ok, 0); })();
      }).then(passo);
    }
    return passo();
  }
  function videoGravador(V) {
    var mime = tipoVideo(); if (!mime) return Promise.reject(new Error('este navegador não grava vídeo'));
    var fm = V.fm, g = V.g, cv = V.cv;
    return new Promise(function (ok, erro) {
      desenha(g, fm.w, fm.h, V.s, V.F, V.im, V.a && V.a.aj, E.estilo, { t: 0, dur: V.dur, anim: V.anim });
      var stream = cv.captureStream(0), trilha = stream.getVideoTracks()[0], pedacos = [], quadros = 0;
      var rec = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: 10000000 });
      rec.ondataavailable = function (e) { if (e.data && e.data.size) pedacos.push(e.data); };
      rec.onerror = function (e) { erro(e.error || e); };
      rec.onstop = function () { stream.getTracks().forEach(function (t) { t.stop(); }); ok({ blob: new Blob(pedacos, { type: mime.split(';')[0] }), mime: mime, dur: V.dur, quadros: quadros }); };
      var t0 = null, ultimo = -1, dur = V.dur;
      rec.start();
      (function quadro() {
        if (t0 == null) t0 = performance.now();
        var t = (performance.now() - t0) / 1000;
        if (t < dur && t - ultimo < 1 / 30 - 0.004) { requestAnimationFrame(quadro); return; } // 30 quadros por segundo
        ultimo = t;
        desenha(g, fm.w, fm.h, V.s, V.F, V.im, V.a && V.a.aj, E.estilo, { t: Math.min(t, dur), dur: dur, anim: V.anim });
        if (trilha.requestFrame) trilha.requestFrame();
        quadros++; V.prog(Math.min(1, t / dur));
        if (t >= dur + 0.15) { rec.stop(); return; }
        if (document.hidden) setTimeout(quadro, 33); else requestAnimationFrame(quadro);
      })();
    });
  }

  /* ---------- abas ---------- */
  function mudaAba(aba) {
    E.aba = aba;
    $('#aba-post').setAttribute('aria-selected', String(aba === 'post')); $('#aba-car').setAttribute('aria-selected', String(aba === 'car'));
    $('#painel-post').hidden = aba !== 'post'; $('#painel-car').hidden = aba !== 'car';
    $('#tira').classList.toggle('fr-oculto', aba !== 'car'); $('#acoes-car').classList.toggle('fr-oculto', aba !== 'car');
    $('#acoes-post').classList.toggle('fr-oculto', aba !== 'post'); $('#bloco-video').classList.toggle('fr-oculto', aba !== 'post');
    $('#campo-kicker').classList.toggle('fr-oculto', aba !== 'post');
    if (aba === 'car' && !E.car.slides.length) {
      if (!$('#car-tema').value && !$('#car-obra').value) $('#car-tema').value = 'silêncio';
      montaCarrossel();
    }
    mostraFundos(); atualiza();
  }
  function mudaFonteCar(v) {
    E.car.fonte = v;
    $$('#car-fonte button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.v === v)); });
    $('#car-serie').hidden = v !== 'serie'; $('#car-historia').hidden = v !== 'historia'; $('#car-texto').hidden = v !== 'texto';
    if (v === 'historia') capitulos().then(function (cs) {
      var sel = $('#car-cap'); if (sel.dataset.ok) return; sel.dataset.ok = '1'; sel.innerHTML = '';
      cs.forEach(function (c) { var o = document.createElement('option'); o.value = c.id; o.textContent = c.olho.replace(/^.*?Capítulo/, 'Capítulo') + ' — ' + c.titulo; sel.appendChild(o); });
    }).catch(function () { $('#car-cap').innerHTML = '<option value="">Não deu para ler a página da História</option>'; });
  }

  function liga() {
    $('#aba-post').addEventListener('click', function () { mudaAba('post'); });
    $('#aba-car').addEventListener('click', function () { mudaAba('car'); });
    $('#bt-hoje').addEventListener('click', function () { escolheFrase(doDia(), true); });
    $('#bt-acaso').addEventListener('click', function () {
      var au = $('#f-autor').value, l = au ? FR.filter(function (f) { return autorDe(f) === au; }) : FR;
      escolheFrase(l[crypto.getRandomValues(new Uint32Array(1))[0] % l.length], true);
    });
    $('#kicker').addEventListener('input', function (e) { E.kicker = e.target.value; atualiza(); });
    $('#com-orig').addEventListener('change', function (e) { E.comOrig = e.target.checked; atualiza(); if (E.aba === 'car') miniaturas(); });
    $('#bt-png').addEventListener('click', function () { pngDoAtual().then(function (b) { baixa(b, nomeBase() + '.png'); }); });
    $('#bt-slide').addEventListener('click', function () { pngDoAtual().then(function (b) { baixa(b, 'seuchaos-carrossel-slide-' + (E.car.sel + 1) + '.png'); }); });
    $('#bt-zip').addEventListener('click', function (ev) {
      var bt = ev.target, o = bt.textContent; bt.textContent = 'Preparando…'; bt.disabled = true;
      zipDoCarrossel().then(function (z) { baixa(z, 'seuchaos-carrossel-' + E.estilo + '-' + E.formato + '.zip'); }).finally(function () { bt.textContent = o; bt.disabled = false; });
    });
    $('#bt-legenda').addEventListener('click', function (ev) { copia(legenda(fraseAtual()), ev.target); });
    $('#bt-legenda-car').addEventListener('click', function (ev) { copia(legendaCarrossel(), ev.target); });
    $('#bt-comp').addEventListener('click', function () {
      pngDoAtual().then(function (b) {
        var arq = new File([b], nomeBase() + '.png', { type: 'image/png' }), f = fraseAtual();
        if (navigator.canShare && navigator.canShare({ files: [arq] })) navigator.share({ files: [arq], text: legenda(f) }).catch(function () {});
        else baixa(b, nomeBase() + '.png');
      });
    });
    $('#bt-montar').addEventListener('click', montaCarrossel);
    $$('#car-fonte button').forEach(function (b) { b.addEventListener('click', function () { mudaFonteCar(b.dataset.v); }); });
    $('#car-tema').addEventListener('change', function () { if ($('#car-tema').value) $('#car-obra').value = ''; });
    $('#car-obra').addEventListener('change', function () { if ($('#car-obra').value) $('#car-tema').value = ''; });
    $('#bt-video').addEventListener('click', function (ev) {
      var bt = ev.target, o = bt.textContent, barra = $('#v-prog'), saida = $('#v-saida');
      bt.disabled = true; bt.textContent = 'Gravando…'; barra.classList.remove('fr-oculto'); saida.innerHTML = '';
      gravaVideo({ progresso: function (p) { barra.firstChild.style.width = Math.round(p * 100) + '%'; } }).then(function (r) {
        var ext = /mp4/.test(r.mime) ? 'mp4' : 'webm', url = URL.createObjectURL(r.blob), nome = nomeBase() + '-' + r.dur + 's.' + ext;
        saida.innerHTML = '<video controls playsinline loop muted src="' + url + '"></video><div class="fr-acoes"><a class="botao cheio peq" download="' + esc(nome) + '" href="' + url + '">Baixar vídeo (' + ext.toUpperCase() + ', ' + (r.blob.size / 1048576).toFixed(1) + ' MB)</a></div>';
      }).catch(function (e) { saida.innerHTML = '<p class="fr-aviso">Não deu para gravar: ' + esc(e && e.message || e) + '</p>'; })
        .finally(function () { bt.disabled = false; bt.textContent = o; barra.classList.add('fr-oculto'); });
    });
    ligaAjustes();
  }

  function inicia() {
    pilulas('#formatos', FORMATOS, 'formato', function (k) { return FORMATOS[k].nome; });
    pilulas('#estilos', ESTILOS, 'estilo', function (k) { return ESTILOS[k].nome; });
    liga(); mostraFormatoVideo();
    var fontes = document.fonts && document.fonts.load ? Promise.all(['italic 500 80px Cormorant', '600 80px Cormorant', '500 80px Cormorant', '400 30px Inter', '600 30px Inter', '500 30px Inter', '850 80px Archivo', '400 20px Mono']
      .map(function (x) { return document.fonts.load(x).catch(function () {}); })) : Promise.resolve();
    Promise.all([
      fetch('assets/frases-crowley.json').then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }),
      fetch('assets/frases-fundos.json').then(function (r) { return r.ok ? r.json() : {}; }).catch(function () { return {}; }),
      fetch('assets/frases-autores.json').then(function (r) { return r.ok ? r.json() : {}; }).catch(function () { return {}; }),
      fontes
    ]).then(function (res) {
      APOC = res[0].apocrifas || [];
      // Crowley (en) + outros autores (original + idioma); tudo vira { autor, original, idioma }
      FR = (res[0].frases || []).map(function (f) { return Object.assign({ autor: AUTOR, original: f.en, idioma: 'en' }, f); })
        .concat((res[2] && res[2].frases) || []);
      FR.forEach(function (f) { POR_ID[f.id] = f; });
      BANCO = Object.assign({ fundos: {}, frases: {}, autores: {}, retratos: {} }, res[1] || {});
      if (!FR.length) throw new Error('vazio');
      retratoDe(AUTOR);
      filtros(); lista();
      escolheFrase(doDia(), true);
      if (APOC.length) $('#apocrifas').innerHTML = APOC.map(function (a) { return '<li><b>✕</b><span><strong>“' + esc(a.texto) + '”</strong><br>' + esc(a.por_que) + '</span></li>'; }).join('');
      else $('#bloco-apocrifas').hidden = true;
      document.documentElement.dataset.frasesPronto = '1';
    }).catch(function () { $('#contagem').textContent = 'Não deu para carregar as frases agora.'; });
  }

  // ganchos para testes automáticos (gera os arquivos sem clicar)
  window.__frases = {
    estado: E,
    escolhe: function (id) { var f = POR_ID[id]; if (f) escolheFrase(f); },
    formato: function (k) { E.formato = k; atualiza(); },
    estilo: function (k) { E.estilo = k; atualiza(); },
    aba: mudaAba,
    fonteCarrossel: function (v) { mudaFonteCar(v); return v === 'historia' ? capitulos() : Promise.resolve(); },
    monta: montaCarrossel,
    png: pngDoAtual,
    zip: zipDoCarrossel,
    video: gravaVideo,
    quadro: function (t, dur, anim) { // um quadro do vídeo, como PNG
      var V = dadosDoVideo({ dur: dur || 12, anim: anim || 'linha' });
      return carregaImg(V.F && V.F.arquivo).then(function (im) { desenha(V.g, V.fm.w, V.fm.h, V.s, V.F, im, V.a && V.a.aj, E.estilo, { t: t, dur: V.dur, anim: V.anim }); return paraBlob(V.cv); });
    },
    varre: function () { // confere se todas as frases cabem em todos os estilos e formatos
      var cv = document.createElement('canvas'), g = cv.getContext('2d'), ruins = [], n = 0;
      return Promise.all(Object.keys(BANCO.fundos).filter(function (k) { return !/^(hist:|meu)/.test(k); }).map(function (k) { return carregaImg(BANCO.fundos[k].arquivo); })).then(function () {
        var p = Promise.resolve();
        FR.forEach(function (f) {
          p = p.then(function () {
            var F = fundoInfo((BANCO.frases[f.id] || [])[0]);
            return carregaImg(F && F.arquivo).then(function (im) {
              [false, true].forEach(function (orig) {
                E.comOrig = orig; var sl = slideDaFrase(f, '');
                Object.keys(FORMATOS).forEach(function (fm) {
                  cv.width = FORMATOS[fm].w; cv.height = FORMATOS[fm].h;
                  Object.keys(ESTILOS).forEach(function (es) {
                    var r = desenha(g, cv.width, cv.height, sl, F, im, ajPadrao(), es, null, ''); n++;
                    if (r.sobra < 0) ruins.push([f.id, es, fm, orig ? 'orig' : '', r.sobra, r.letra].join(' '));
                  });
                });
              });
              E.comOrig = false;
            });
          });
        });
        return p.then(function () { return { testes: n, ruins: ruins }; });
      });
    },
    medeCarrossel: function () { // sobra de cada slide do carrossel atual, em todos os estilos e formatos
      var cv = document.createElement('canvas'), g = cv.getContext('2d'), ruins = [];
      return E.car.slides.reduce(function (p, s, i) {
        return p.then(function () {
          var F = fundoInfo(s.fundoId);
          return carregaImg(F && F.arquivo).then(function (im) {
            Object.keys(FORMATOS).forEach(function (fm) {
              cv.width = FORMATOS[fm].w; cv.height = FORMATOS[fm].h;
              Object.keys(ESTILOS).forEach(function (es) { var r = desenha(g, cv.width, cv.height, montaSlide(s), F, im, s.aj, es, null, numeroDe(i)); if (r.sobra < 0) ruins.push((i + 1) + ' ' + es + ' ' + fm + ' ' + r.sobra); });
            });
          });
        });
      }, Promise.resolve()).then(function () { return ruins; });
    },
    paraBase64: function (b) { return b.arrayBuffer().then(function (u) { var s = '', a = new Uint8Array(u); for (var i = 0; i < a.length; i += 32768) s += String.fromCharCode.apply(null, a.subarray(i, i + 32768)); return btoa(s); }); }
  };
  if (document.readyState !== 'loading') inicia(); else document.addEventListener('DOMContentLoaded', inicia);
})();
