/* Compartilhar nas redes: a arte em foto e em vídeo, nos formatos 9:16 (stories, TikTok, status) e 4:5 (feed),
   e a janela "Compartilhar" com cada rede no formato dela. Usado pelo Mapa astral (mapa.html) e pela Gematria (gematria.html).
   Cada página dá: a arte (prepara + desenha), os formatos, a duração do vídeo, a legenda e o nome do arquivo.
   No celular, o arquivo vai pela lista de apps do aparelho (o site não posta sozinho). No computador, o arquivo é baixado,
   a legenda é copiada e, quando a rede tem página de compartilhar, ela abre com o texto pronto. */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  // a língua da página: no inglês (/en/), a janela e os avisos em inglês; o português continua igual
  var EN = !/^pt/i.test(document.documentElement.lang);
  var T = EN ? {
    baixarNa: 'Download on the', disponivel: 'Get it on', stories: 'Stories', feedReels: 'Feed and Reels', videoFoto: 'video or photo', conversaStatus: 'chat or status',
    feed: 'feed', post: 'post', conversa: 'chat', compartilhar: 'Share', fechar: 'Close', formato: 'Format', foto: 'Photo', video: 'Animated video',
    fraco: ' Show my weak point in the video', previa: 'Preview in ', baixar: 'Download', doisFormatos: 'both formats',
    pronto: function (n) { return 'Videos ready: ' + n + ' seconds.'; }, soBaixar: 'Download it and send it from any app you like. Use 9:16 for stories and 4:5 for the feed.',
    preparando: 'Preparing the images…', semImagem: 'Could not make the images.', fazendo: 'Making the videos… ', semVideo: 'This browser can’t make videos. The photo works on every network.',
    baixados: function (v) { return 'Both files were downloaded: ' + (v ? 'videos' : 'images') + ' in 9:16 and 4:5.'; },
    colar: function (r) { return 'The caption was copied: just paste it into ' + r + '.'; },
    escolha: function (r) { return 'Choose ' + r + ' from the list. The caption is already copied: just paste it.'; },
    anexe: function (r) { return 'The file was downloaded and the caption copied. Attach the file on the ' + r + ' page that opened.'; },
    soCelular: function (r) { return r + ' only lets you post from a phone. The file was downloaded and the caption copied: send the file to your phone and post from there.'; }
  } : {
    baixarNa: 'Baixar na', disponivel: 'Disponível no', stories: 'Stories', feedReels: 'Feed e Reels', videoFoto: 'vídeo ou foto', conversaStatus: 'conversa ou status',
    feed: 'feed', post: 'post', conversa: 'conversa', compartilhar: 'Compartilhar', fechar: 'Fechar', formato: 'Formato', foto: 'Foto', video: 'Vídeo animado',
    fraco: ' Mostrar o meu ponto fraco no vídeo', previa: 'Prévia em ', baixar: 'Baixar', doisFormatos: 'os dois formatos',
    pronto: function (n) { return 'Vídeos prontos: ' + n + ' segundos.'; }, soBaixar: 'Baixe e mande pelo app que quiser. Use 9:16 nos stories e 4:5 no feed.',
    preparando: 'Preparando as imagens…', semImagem: 'Não deu para fazer as imagens.', fazendo: 'Fazendo os vídeos… ', semVideo: 'Este navegador não faz vídeo. A foto funciona em todas as redes.',
    baixados: function (v) { return 'Os dois arquivos foram baixados: ' + (v ? 'vídeos' : 'imagens') + ' em 9:16 e 4:5.'; },
    colar: function (r) { return 'A legenda foi copiada: é só colar no ' + r + '.'; },
    escolha: function (r) { return 'Escolha o ' + r + ' na lista. A legenda já está copiada: é só colar.'; },
    anexe: function (r) { return 'O arquivo foi baixado e a legenda copiada. Anexe o arquivo na página do ' + r + ' que abriu.'; },
    soCelular: function (r) { return 'O ' + r + ' só deixa postar pelo celular. O arquivo foi baixado e a legenda copiada: mande o arquivo para o celular e poste por lá.'; }
  };
  var CAP = window.Capacitor, NO_APP = !!(CAP && CAP.isNativePlatform && CAP.isNativePlatform());
  function plugin(n) { return CAP.Plugins[n] || CAP.registerPlugin(n); }

  /* ---------------- arquivos ---------------- */
  // no app, o arquivo vai para a pasta do app e abre no visualizador do aparelho (de lá dá para enviar)
  function guardaNoApp(b, nome, tipo) {
    var FS = plugin('Filesystem'), caminho = 'arquivos/' + nome;
    return new Promise(function (ok, falha) { var r = new FileReader(); r.onload = function () { ok(String(r.result).split(',')[1]); }; r.onerror = falha; r.readAsDataURL(b); })
      .then(function (dados) { return FS.writeFile({ path: caminho, directory: 'DATA', data: dados, recursive: true }); })
      .then(function () { return FS.getUri({ path: caminho, directory: 'DATA' }); })
      .then(function (u) { return plugin('AppNativo').abrir({ caminho: u.uri, tipo: tipo || 'image/png' }); });
  }
  function baixa(b, nome, tipo) {
    if (NO_APP) return guardaNoApp(b, nome, tipo);
    var a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = nome; document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 4000);
    return Promise.resolve();
  }
  function copia(txt) {
    return (navigator.clipboard && navigator.clipboard.writeText ? navigator.clipboard.writeText(txt) : Promise.reject()).catch(function () {
      var t = document.createElement('textarea'); t.value = txt; document.body.appendChild(t); t.select();
      var ok = false; try { ok = document.execCommand('copy'); } catch (e) { /* ok */ } t.remove();
      if (!ok) throw new Error('sem cópia');
    });
  }
  function carregaImg(src) { return new Promise(function (ok, falha) { var i = new Image(); i.onload = function () { ok(i); }; i.onerror = falha; i.src = src; }); }
  function podeArquivo(tipo) {
    try { return !!(navigator.canShare && navigator.canShare({ files: [new File(['x'], tipo === 'video' ? 'a.mp4' : 'a.png', { type: tipo === 'video' ? 'video/mp4' : 'image/png' })] })); } catch (e) { return false; }
  }

  /* ---------------- peças da arte ---------------- */
  var ICO_APPLE = 'M12.152 6.896c-.948 0-2.415-1.078-3.96-1.04-2.04.027-3.91 1.183-4.961 3.014-2.117 3.675-.546 9.103 1.519 12.09 1.013 1.454 2.208 3.09 3.792 3.039 1.52-.065 2.09-.987 3.935-.987 1.831 0 2.35.987 3.96.948 1.637-.026 2.676-1.48 3.676-2.948 1.156-1.688 1.636-3.325 1.662-3.415-.039-.013-3.182-1.221-3.22-4.857-.026-3.04 2.48-4.494 2.597-4.559-1.429-2.09-3.623-2.324-4.39-2.376-2-.156-3.675 1.09-4.61 1.09zM15.53 3.83c.843-1.012 1.4-2.427 1.245-3.83-1.207.052-2.662.805-3.532 1.818-.78.896-1.454 2.338-1.273 3.714 1.338.104 2.715-.688 3.559-1.701';
  function facil(x) { x = Math.max(0, Math.min(1, x)); return 1 - Math.pow(1 - x, 3); }
  function janela(t, ini, fim) { return Math.min(facil((t - ini) / .6), fim == null ? 1 : 1 - facil((t - fim) / .5)); }
  function fundo(g, W, H) { var gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#120f16'); gr.addColorStop(1, '#050506'); g.fillStyle = gr; g.fillRect(0, 0, W, H); }
  function pilula(g, txt, x, y, a) {
    g.font = '500 34px "Inter", system-ui, sans-serif';
    var w = g.measureText(txt).width + 52;
    g.globalAlpha = a; g.fillStyle = 'rgba(217,179,108,.14)'; g.strokeStyle = 'rgba(217,179,108,.7)'; g.lineWidth = 2;
    g.beginPath(); if (g.roundRect) g.roundRect(x, y, w, 66, 33); else g.rect(x, y, w, 66); g.fill(); g.stroke();
    g.fillStyle = '#f6e2ae'; g.textAlign = 'left'; g.fillText(txt, x + 26, y + 45); g.globalAlpha = 1;
    return w;
  }
  // várias pílulas centralizadas em até "max" linhas; "aparece(k)" dá a opacidade da k-ésima
  function pilulas(g, palavras, W, y0, max, aparece) {
    var linhas = [[]], lw = [0]; g.font = '500 34px "Inter", system-ui, sans-serif';
    palavras.forEach(function (w) { var ww = g.measureText(w).width + 52 + 14; if (lw[lw.length - 1] + ww > 960) { linhas.push([]); lw.push(0); } linhas[linhas.length - 1].push(w); lw[lw.length - 1] += ww; });
    var k = 0;
    linhas.slice(0, max).forEach(function (ln, li) {
      var x = (W - (lw[li] - 14)) / 2, y = y0 + li * 82;
      ln.forEach(function (w) { var a = aparece(k); k++; x += pilula(g, w, x, y + (1 - a) * 14, a) + 14; });
    });
  }
  // texto em linhas a partir de x (o alinhamento é o que estiver em g.textAlign); devolve o y depois da última linha
  function paragrafo(g, txt, x, y, larg, alt, max) {
    var pal = String(txt).split(' '), linhas = [], l = '';
    pal.forEach(function (w) { var tt = l ? l + ' ' + w : w; if (g.measureText(tt).width > larg && l) { linhas.push(l); l = w; } else l = tt; });
    if (l) linhas.push(l);
    if (linhas.length > max) { linhas = linhas.slice(0, max); linhas[max - 1] = linhas[max - 1].replace(/[\s,.;:]*\S*$/, '') + '…'; }
    linhas.forEach(function (ln, i) { g.fillText(ln, x, y + i * alt); });
    return y + linhas.length * alt;
  }
  // carta na proporção do arquivo, com sombra
  function carta(g, im, cx, top, cw, a) {
    var ch = cw * im.naturalHeight / im.naturalWidth;
    g.save(); g.globalAlpha = a; g.imageSmoothingQuality = 'high'; g.shadowColor = 'rgba(0,0,0,.7)'; g.shadowBlur = 30;
    g.drawImage(im, cx - cw / 2, top, cw, ch); g.restore();
    return top + ch;
  }
  function selo(g, x, y, w, h, apple) {
    g.fillStyle = '#000'; g.strokeStyle = 'rgba(239,232,218,.55)'; g.lineWidth = 2;
    g.beginPath(); if (g.roundRect) g.roundRect(x, y, w, h, h * .2); else g.rect(x, y, w, h); g.fill(); g.stroke();
    var s = h * .46 / 24, ix = x + h * .26, iy = y + h * .27;
    g.save(); g.translate(ix, iy); g.scale(s, s); g.fillStyle = '#fff';
    g.fill(new Path2D(apple ? ICO_APPLE : 'M5 3.5v17l14-8.5z'));
    g.restore();
    var tx = x + h * .26 + 24 * s + h * .16;
    g.textAlign = 'left'; g.fillStyle = '#fff';
    g.font = '400 ' + Math.round(h * .2) + 'px "Inter", system-ui, sans-serif'; g.fillText(apple ? T.baixarNa : T.disponivel, tx, y + h * .42);
    g.font = '600 ' + Math.round(h * .32) + 'px "Inter", system-ui, sans-serif'; g.fillText(apple ? 'App Store' : 'Google Play', tx, y + h * .78);
  }
  // escreve um título centralizado, diminuindo a letra até caber em "larg"
  function titulo(g, txt, x, y, px, larg, familia) {
    var p = px; g.font = '600 ' + p + 'px ' + familia;
    while (p > 30 && g.measureText(txt).width > larg) { p -= 2; g.font = '600 ' + p + 'px ' + familia; }
    g.fillText(txt, x, y);
  }
  function rotulo(g, txt, x, y) { g.fillStyle = '#d9b36c'; g.font = '500 28px "Mono", "JetBrains Mono", monospace'; g.textAlign = 'center'; g.fillText(txt, x, y); }
  // o pé de toda arte: o convite, o endereço curto e as lojas do app
  function rodape(g, L, a, convite, endereco) {
    var W = L.W, cx = W / 2;
    g.globalAlpha = a; g.textAlign = 'center';
    g.strokeStyle = 'rgba(217,179,108,.3)'; g.lineWidth = 2; g.beginPath(); g.moveTo(140, L.fim); g.lineTo(W - 140, L.fim); g.stroke();
    g.fillStyle = '#efe8da'; g.font = '500 36px "Inter", system-ui, sans-serif'; g.fillText(convite, cx, L.conv1);
    g.fillStyle = '#f6e2ae'; g.font = '700 50px "Inter", system-ui, sans-serif'; g.fillText(endereco, cx, L.conv2);
    var sw = L.seloH * 3.1, gs = 28;
    selo(g, cx - sw - gs / 2, L.selo, sw, L.seloH, true);
    selo(g, cx + gs / 2, L.selo, sw, L.seloH, false);
    g.globalAlpha = 1;
  }

  /* ---------------- foto e vídeo ---------------- */
  function foto(S, L, desenha) {
    var cv = document.createElement('canvas'); cv.width = L.W; cv.height = L.H;
    desenha(cv.getContext('2d'), S, 99, L, true);
    return new Promise(function (ok) { cv.toBlob(ok, 'image/png'); });
  }
  var CODECS = ['avc1.640028', 'avc1.4d0028', 'avc1.42E028'];
  function codecVideo(L) {
    if (!window.VideoEncoder || !window.VideoFrame) return Promise.resolve(null);
    return CODECS.reduce(function (p, c) {
      return p.then(function (ok) { return ok || VideoEncoder.isConfigSupported({ codec: c, width: L.W, height: L.H, bitrate: 6000000, framerate: 30 }).then(function (x) { return x.supported ? c : null; }).catch(function () { return null; }); });
    }, Promise.resolve(null));
  }
  function carregaMuxer() {
    if (window.Mp4Muxer) return Promise.resolve();
    return new Promise(function (ok, falha) { var sc = document.createElement('script'); sc.src = 'assets/vendor/mp4-muxer-5.2.2/mp4-muxer.js'; sc.onload = ok; sc.onerror = falha; document.head.appendChild(sc); });
  }
  // vídeo de "dur" segundos, 30 quadros por segundo, H.264 (WebCodecs + mp4-muxer); progresso(0..1)
  function video(S, L, desenha, dur, progresso) {
    return codecVideo(L).then(function (codec) {
      if (!codec) throw new Error('sem vídeo');
      return carregaMuxer().then(function () {
        var FPS = 30, n = Math.round(FPS * dur), us = 1e6 / FPS, falha = null, i = 0;
        var cv = document.createElement('canvas'); cv.width = L.W; cv.height = L.H; var g = cv.getContext('2d');
        var mux = new Mp4Muxer.Muxer({ target: new Mp4Muxer.ArrayBufferTarget(), video: { codec: 'avc', width: L.W, height: L.H, frameRate: FPS }, fastStart: 'in-memory' });
        var enc = new VideoEncoder({ output: function (c, m) { mux.addVideoChunk(c, m); }, error: function (e) { falha = e; } });
        enc.configure({ codec: codec, width: L.W, height: L.H, bitrate: 6000000, framerate: FPS, latencyMode: 'quality' });
        function passo() {
          if (falha) return Promise.reject(falha);
          if (i >= n) return enc.flush().then(function () { mux.finalize(); enc.close(); return new Blob([mux.target.buffer], { type: 'video/mp4' }); });
          for (var lim = Math.min(n, i + 6); i < lim; i++) {
            desenha(g, S, i / FPS, L, false);
            var fr = new VideoFrame(cv, { timestamp: Math.round(i * us), duration: Math.round(us) }); enc.encode(fr, { keyFrame: i % 60 === 0 }); fr.close();
          }
          progresso(i / n);
          return new Promise(function (ok) { (function espera() { if (enc.encodeQueueSize > 12) setTimeout(espera, 8); else setTimeout(ok, 0); })(); }).then(passo);
        }
        return passo();
      });
    });
  }

  /* ---------------- a janela "Compartilhar" ---------------- */
  function REDES(pagina) {
    return [
      { id: 'ig-story', nome: 'Instagram', sub: T.stories, fmt: '9x16', cor: '#e1306c', copiar: true, tags: true },
      { id: 'ig-feed', nome: 'Instagram', sub: T.feedReels, fmt: '4x5', cor: '#e1306c', copiar: true, tags: true },
      { id: 'tiktok', nome: 'TikTok', sub: T.videoFoto, fmt: '9x16', cor: '#25f4ee', copiar: true, tags: true },
      { id: 'whatsapp', nome: 'WhatsApp', sub: T.conversaStatus, fmt: '9x16', cor: '#25d366', texto: true, web: function (t) { return 'https://wa.me/?text=' + encodeURIComponent(t); } },
      { id: 'facebook', nome: 'Facebook', sub: T.feed, fmt: '4x5', cor: '#1877f2', copiar: true, web: function () { return 'https://www.facebook.com/sharer/sharer.php?u=' + encodeURIComponent(pagina); } },
      { id: 'x', nome: 'X', sub: T.post, fmt: '4x5', cor: '#e7e9ea', texto: true, curto: true, web: function (t) { return 'https://twitter.com/intent/tweet?text=' + encodeURIComponent(t); } },
      { id: 'telegram', nome: 'Telegram', sub: T.conversa, fmt: '4x5', cor: '#2aabee', texto: true, web: function (t) { return 'https://t.me/share/url?url=' + encodeURIComponent(pagina) + '&text=' + encodeURIComponent(t.replace(/\s*https?:\/\/\S+$/, '')); } }
    ];
  }
  var HTML = '<dialog class="m-janela m-share" id="janela-share" aria-labelledby="share-t">' +
    '<div class="m-share-topo"><p class="m-janela-t" id="share-t">' + T.compartilhar + '</p><button type="button" class="m-share-x" id="share-fecha" aria-label="' + T.fechar + '">×</button></div>' +
    '<div class="pilulas m-share-tipo" id="share-tipo" role="group" aria-label="' + T.formato + '"><button type="button" data-tipo="foto" aria-pressed="true">' + T.foto + '</button><button type="button" data-tipo="video" aria-pressed="false">' + T.video + '</button></div>' +
    '<label class="m-share-fraco" id="share-fraco-rot" hidden><input type="checkbox" id="share-fraco">' + T.fraco + '</label>' +
    '<div class="m-share-previas" id="share-previas"><figure><img id="previa-9x16" alt="' + T.previa + '9:16"><figcaption>9:16</figcaption></figure><figure><img id="previa-4x5" alt="' + T.previa + '4:5"><figcaption>4:5</figcaption></figure></div>' +
    '<div class="m-redes" id="share-redes"></div><p class="nota-pe m-share-estado" id="share-estado" aria-live="polite"></p></dialog>';
  var cfg = null, arte = null, ligado = false;
  function estado(t) { $('#share-estado').textContent = t || ''; }
  function liberaRedes(sim) { $$('#share-redes .m-rede').forEach(function (b) { b.disabled = !sim; }); }
  function prontoTexto() { return T.pronto(cfg.dur); }
  function liga() {
    if (ligado) return; ligado = true;
    if (!$('#janela-share')) document.body.insertAdjacentHTML('beforeend', HTML);
    $('#share-tipo').addEventListener('click', function (e) { var b = e.target.closest('[data-tipo]'); if (b) escolheTipo(b.getAttribute('data-tipo')); });
    $('#share-redes').addEventListener('click', function (e) { var b = e.target.closest('[data-rede]'); if (b && !b.disabled) compartilhaRede(b.getAttribute('data-rede')); });
    $('#share-fecha').addEventListener('click', function () { $('#janela-share').close(); });
    $('#share-fraco').addEventListener('change', function () {
      arte.fraco = this.checked; arte.foto = {}; arte.video = {};
      var tipo = arte.tipo; preparaFotos(); if (tipo === 'video') escolheTipo('video');
    });
    $('#janela-share').addEventListener('click', function (e) { if (e.target === this) this.close(); });
  }
  /* c = { chave, prepara(): Promise<S>, desenha(g, S, t, L, foto), formatos: {'9x16': L, '4x5': L}, dur, legenda(rede), nome, pagina } */
  function abrir(c) {
    liga();
    if (!arte || arte.chave !== c.chave) arte = { chave: c.chave, tipo: 'foto', S: null, foto: {}, video: {}, fazendo: false, fraco: false };
    cfg = c;
    $('#share-fraco-rot').hidden = !c.temFraco; $('#share-fraco').checked = !!arte.fraco;
    var soBaixar = NO_APP && !podeArquivo('foto');
    $('#share-redes').innerHTML = (soBaixar ? [] : REDES(c.pagina)).map(function (x) {
      return '<button type="button" class="m-rede" data-rede="' + x.id + '" style="--rede:' + x.cor + '"><b>' + x.nome + '</b><small>' + x.sub + ' · ' + x.fmt.replace('x', ':') + '</small></button>';
    }).join('') + '<button type="button" class="m-rede" data-rede="baixar" style="--rede:#d9b36c"><b>' + T.baixar + '</b><small>' + T.doisFormatos + '</small></button>';
    escolheTipo(arte.tipo);
    if (soBaixar) estado(T.soBaixar);
    var dlg = $('#janela-share'); if (dlg.showModal) dlg.showModal(); else dlg.setAttribute('open', '');
    preparaFotos();
  }
  // a arte sabe se mostra o ponto fraco por S.mostraFraco
  function prepara() { var a = arte; return (a.S ? Promise.resolve(a.S) : cfg.prepara().then(function (S) { a.S = S; return S; })).then(function (S) { S.mostraFraco = !!a.fraco; return S; }); }
  function preparaFotos() {
    var a = arte;
    if (a.foto['9x16']) return mostraPrevias();
    liberaRedes(false); estado(T.preparando);
    var fraco = a.fraco;
    prepara().then(function (S) { return Promise.all([foto(S, cfg.formatos['9x16'], cfg.desenha), foto(S, cfg.formatos['4x5'], cfg.desenha)]); }).then(function (b) {
      if (arte !== a || a.fraco !== fraco) return;
      a.foto['9x16'] = b[0]; a.foto['4x5'] = b[1];
      mostraPrevias(); if (a.tipo === 'foto') { liberaRedes(true); estado(''); }
    }).catch(function () { estado(T.semImagem); });
  }
  function mostraPrevias() {
    ['9x16', '4x5'].forEach(function (f) {
      var im = $('#previa-' + f); if (!arte.foto[f]) return;
      if (im.dataset.url) URL.revokeObjectURL(im.dataset.url);
      im.src = im.dataset.url = URL.createObjectURL(arte.foto[f]);
    });
    $('#share-previas').classList.toggle('video', arte.tipo === 'video');
  }
  function escolheTipo(tipo) {
    var a = arte; a.tipo = tipo;
    $$('#share-tipo button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-tipo') === tipo)); });
    $('#share-previas').classList.toggle('video', tipo === 'video');
    if (tipo === 'foto') { liberaRedes(!!a.foto['9x16']); estado(a.foto['9x16'] ? '' : T.preparando); return; }
    if (a.video['9x16'] && a.video['4x5']) { liberaRedes(true); estado(prontoTexto()); return; }
    if (a.fazendo) return;
    liberaRedes(false); a.fazendo = true; estado(T.fazendo + '0%');
    var fraco = a.fraco;
    prepara().then(function (S) {
      return video(S, cfg.formatos['9x16'], cfg.desenha, cfg.dur, function (p) { if (arte === a) estado(T.fazendo + Math.round(p * 50) + '%'); })
        .then(function (b) { a.video['9x16'] = b; return video(S, cfg.formatos['4x5'], cfg.desenha, cfg.dur, function (p) { if (arte === a) estado(T.fazendo + Math.round(50 + p * 50) + '%'); }); })
        .then(function (b) { a.video['4x5'] = b; });
    }).then(function () {
      a.fazendo = false;
      if (a.fraco !== fraco) { a.video = {}; if (arte === a && a.tipo === 'video') escolheTipo('video'); return; }
      if (arte === a && a.tipo === 'video') { liberaRedes(true); estado(prontoTexto()); }
    }).catch(function () {
      a.fazendo = false;
      if (arte === a) estado(T.semVideo);
    });
  }
  function arquivoDe(fmt) {
    var v = arte.tipo === 'video', b = (v ? arte.video : arte.foto)[fmt];
    return { blob: b, nome: cfg.nome + '-' + (fmt === '9x16' ? 'story' : 'feed') + (v ? '.mp4' : '.png'), tipo: v ? 'video/mp4' : 'image/png' };
  }
  // tudo acontece no mesmo toque: os arquivos já estão prontos, e o celular só abre a lista de apps com um toque da pessoa
  function compartilhaRede(id) {
    if (id === 'baixar') {
      ['9x16', '4x5'].forEach(function (f, i) { var a = arquivoDe(f); setTimeout(function () { baixa(a.blob, a.nome, a.tipo).catch(function () {}); }, i * 400); });
      return estado(T.baixados(arte.tipo === 'video'));
    }
    var rede = REDES(cfg.pagina).filter(function (x) { return x.id === id; })[0], txt = cfg.legenda(rede), a = arquivoDe(rede.fmt);
    if (podeArquivo(arte.tipo)) {
      if (rede.copiar) copia(txt).catch(function () {});
      var dados = { files: [new File([a.blob], a.nome, { type: a.tipo })] };
      if (rede.texto) dados.text = txt;
      navigator.share(dados).then(function () { estado(rede.copiar ? T.colar(rede.nome) : ''); }, function () {});
      if (rede.copiar) estado(T.escolha(rede.nome));
      return;
    }
    // computador: baixa o arquivo, copia a legenda e abre a página da rede, se houver
    if (rede.web) window.open(rede.web(txt), '_blank', 'noopener');
    baixa(a.blob, a.nome, a.tipo).catch(function () {});
    copia(txt).catch(function () {});
    estado(rede.web ? T.anexe(rede.nome) : T.soCelular(rede.nome));
  }

  window.Redes = {
    NO_APP: NO_APP, baixa: baixa, copia: copia, carregaImg: carregaImg, abrir: abrir,
    facil: facil, janela: janela, titulo: titulo, fundo: fundo, pilula: pilula, pilulas: pilulas, paragrafo: paragrafo, carta: carta, selo: selo, rotulo: rotulo, rodape: rodape
  };
})();
