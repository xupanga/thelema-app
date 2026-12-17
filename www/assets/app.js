/* Só no app (Android e iPhone). No navegador este arquivo não faz nada.
 * - Atualiza o conteúdo: compara app-manifesto.json do site com a cópia do app e baixa só o que mudou
 *   (fica em Data/atualiza/; o app mostra esses arquivos no lugar dos que vieram na instalação).
 * - Livros em PDF: abrir pela internet ou baixar para ler sem internet.
 * - Links que só existem no site (livros, espelhos) abrem em https://thelema.wiki.
 * - Alarme do Liber Resh: reagenda os avisos ao abrir o app (o resto fica em assets/resh-alarme.js).
 * Carregado por assets/site.js e pelas páginas que não usam o site.js. */
(function () {
  'use strict';
  var C = window.Capacitor;
  if (!C || !C.isNativePlatform || !C.isNativePlatform() || window.__thelemaApp) return;
  window.__thelemaApp = true;
  document.documentElement.classList.add('e-app');
  // doações ficam só no site (no app os links somem; no iPhone a página nem abre)
  if (/^\/([a-z]{2}\/)?doar(\.html)?$/.test(location.pathname)) { location.replace('/index.html'); return; }

  // os arquivos vêm do endereço do Cloudflare Pages: o domínio thelema.wiki esconde e-mails dentro do HTML,
  // e aí o arquivo não bate com o manifesto. Para abrir no navegador, vale o endereço bonito.
  var SITES = ['https://thelema-wiki.pages.dev', 'https://thelema.wiki'], NAVEGADOR = 'https://thelema.wiki';
  var P = function (n) { return C.Plugins[n] || C.registerPlugin(n); };
  var FS = P('Filesystem'), FT = P('FileTransfer'), Browser = P('Browser'), App = P('App'), Nativo = P('AppNativo');
  var DATA = 'DATA', UTF8 = 'utf8';

  /* ---------- abertura: a tela do Android fica até a página estar pronta para cobrir com a abertura animada ---------- */
  // na primeira página de cada vez que o app abre entra a abertura com o nome (assets/abertura-app.js), que tira a tela do Android;
  // nas outras páginas a tela do Android sai logo. Se a página vai trocar de língua, espera a próxima.
  if (!window.__trocaLingua) {
    var jaViu = true; try { jaViu = !!sessionStorage.getItem('thelema.abertura.vista'); sessionStorage.setItem('thelema.abertura.vista', '1'); } catch (e) { /* ok */ }
    if (jaViu) { try { P('SplashScreen').hide(); } catch (e) { /* ok */ } }
    else { var ab = document.createElement('script'); ab.src = '/assets/abertura-app.js?v=20261217c'; (document.head || document.documentElement).appendChild(ab); }
  }
  var EN = !/^pt/i.test(document.documentElement.lang);
  function tx(pt, en) { return EN ? en : pt; }

  function ler(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }
  function grava(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* ok */ } }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (m) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]; }); }

  /* ---------- aviso curto no pé da tela ---------- */
  var estilo = document.createElement('style');
  estilo.textContent =
    '.app-aviso{position:fixed;left:12px;right:12px;bottom:calc(14px + env(safe-area-inset-bottom));z-index:9999;background:#14110a;color:#f3e6c4;border:1px solid #b8913a;border-radius:12px;padding:12px 14px;font:15px/1.4 system-ui,sans-serif;box-shadow:0 6px 24px #000a}' +
    '.app-aviso button{font:inherit;margin:10px 8px 0 0;padding:9px 14px;border-radius:9px;border:1px solid #b8913a;background:#b8913a;color:#14110a;font-weight:600}' +
    '.app-aviso button.sec{background:transparent;color:#f3e6c4}' +
    '.app-aviso p{margin:0}' +
    '.e-app [data-doar]{display:none!important}';
  (document.head || document.documentElement).appendChild(estilo);
  var avisoEl = null;
  function aviso(html, botoes, fica) {
    fechaAviso();
    avisoEl = document.createElement('div');
    avisoEl.className = 'app-aviso'; avisoEl.setAttribute('role', 'dialog');
    avisoEl.innerHTML = '<p>' + html + '</p>';
    (botoes || []).forEach(function (b) {
      var x = document.createElement('button'); x.type = 'button'; x.textContent = b[0]; if (b[2]) x.className = 'sec';
      x.addEventListener('click', function () { fechaAviso(); if (b[1]) b[1](); });
      avisoEl.appendChild(x);
    });
    document.body.appendChild(avisoEl);
    if (!fica) { var este = avisoEl; setTimeout(function () { if (avisoEl === este) fechaAviso(); }, 6000); }
  }
  function fechaAviso() { if (avisoEl) { avisoEl.remove(); avisoEl = null; } }

  /* ---------- rede: tenta thelema.wiki, depois o endereço reserva ---------- */
  var siteBom = ler('thelema.app.site') || SITES[0];
  function pedeJson(caminho) {
    var lista = [siteBom].concat(SITES.filter(function (s) { return s !== siteBom; }));
    var i = 0;
    function tenta() {
      var s = lista[i++];
      if (!s) return Promise.reject(new Error('sem rede'));
      return fetch(s + '/' + caminho + '?t=' + Date.now(), { cache: 'no-store' })
        .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
        .then(function (j) { siteBom = s; grava('thelema.app.site', s); return j; })
        .catch(tenta);
    }
    return tenta();
  }

  /* ---------- atualização do conteúdo ---------- */
  var ESTADO = 'atualiza-estado.json', PASTA = 'atualiza';
  function lerData(caminho) {
    return FS.readFile({ path: caminho, directory: DATA, encoding: UTF8 }).then(function (r) { return JSON.parse(r.data); }).catch(function () { return null; });
  }
  function gravaData(caminho, obj) {
    return FS.writeFile({ path: caminho, directory: DATA, encoding: UTF8, data: JSON.stringify(obj), recursive: true });
  }
  function apaga(caminho) { return FS.deleteFile({ path: caminho, directory: DATA }).catch(function () { /* não existia */ }); }
  function hashTexto(caminho) {   // sha256 (32 primeiros dígitos) do arquivo baixado, para conferir
    return FS.readFile({ path: caminho, directory: DATA }).then(function (r) {
      var b = atob(r.data), u = new Uint8Array(b.length);
      for (var i = 0; i < b.length; i++) u[i] = b.charCodeAt(i);
      return crypto.subtle.digest('SHA-256', u);
    }).then(function (h) {
      return Array.prototype.map.call(new Uint8Array(h), function (x) { return ('0' + x.toString(16)).slice(-2); }).join('').slice(0, 32);
    });
  }
  var CONFERE = /\.(html|js|css|json|txt|xml|svg)$/i;

  function atualiza(forcar) {
    var agora = Date.now(), trava = ler('thelema.app.trava');
    if (trava && agora - trava < 120000) return Promise.resolve('ocupado');   // outra página já está atualizando
    var ultima = ler('thelema.app.verificado') || 0;
    if (!forcar && agora - ultima < 30 * 60000) return Promise.resolve('cedo');
    grava('thelema.app.trava', agora);
    var base, estado, remoto, mudou = 0, falhas = 0;
    return fetch('app-manifesto.json', { cache: 'no-store' }).then(function (r) { return r.json(); })
      .then(function (b) { base = b; return lerData(ESTADO); })
      .then(function (e) {
        if (!e || e.base !== base.versao) {
          // app novo instalado da loja (ou primeira vez): o que veio nele vale, as cópias antigas saem
          estado = { base: base.versao, versao: base.versao, arquivos: base.arquivos };
          return FS.rmdir({ path: PASTA, directory: DATA, recursive: true }).catch(function () {}).then(function () { return gravaData(ESTADO, estado); });
        }
        estado = e;
      })
      .then(function () { return pedeJson('app-manifesto.json'); })
      .then(function (r) {
        remoto = r;
        grava('thelema.app.verificado', Date.now());
        if (!remoto || !remoto.arquivos || remoto.versao === estado.versao) return;
        var fila = [];
        Object.keys(remoto.arquivos).forEach(function (k) {
          var novo = remoto.arquivos[k], velho = estado.arquivos[k];
          if (velho && velho[0] === novo[0]) return;
          fila.push(k);
        });
        Object.keys(estado.arquivos).forEach(function (k) { if (!remoto.arquivos[k]) fila.push(k); });
        var i = 0;
        function proximo() {
          if (i >= fila.length) return Promise.resolve();
          var k = fila[i++], novo = remoto.arquivos[k], dest = PASTA + '/' + k;
          grava('thelema.app.trava', Date.now());
          var passo;
          if (!novo || (base.arquivos[k] && base.arquivos[k][0] === novo[0])) {
            // saiu do site, ou voltou a ser igual ao que veio no app: apaga a cópia baixada
            passo = apaga(dest).then(function () { if (novo) estado.arquivos[k] = novo; else delete estado.arquivos[k]; });
          } else {
            var tmp = dest + '.baixando';
            passo = FS.getUri({ path: tmp, directory: DATA })
              .then(function (u) { return FS.mkdir({ path: dest.replace(/\/[^/]+$/, ''), directory: DATA, recursive: true }).catch(function () {}).then(function () { return u; }); })
              .then(function (u) { return FT.downloadFile({ url: siteBom + '/' + encodeURI(k), path: u.uri }); })
              .then(function () { return FS.stat({ path: tmp, directory: DATA }); })
              .then(function (s) {
                if (+s.size !== novo[1]) throw new Error('tamanho errado: ' + k);
                return CONFERE.test(k) ? hashTexto(tmp).then(function (h) { if (h !== novo[0]) throw new Error('conteúdo errado: ' + k); }) : null;
              })
              .then(function () { return apaga(dest); })
              .then(function () { return FS.rename({ from: tmp, to: dest, directory: DATA }); })
              .then(function () { estado.arquivos[k] = novo; mudou++; })
              .catch(function (e) { apaga(tmp); throw e; });
          }
          // um arquivo que falhar não segura os outros: fica para a próxima vez
          return passo.catch(function () { falhas++; })
            .then(function () { return i % 15 ? null : gravaData(ESTADO, estado); }).then(proximo);
        }
        return proximo().then(function () {
          if (!falhas) estado.versao = remoto.versao;
          return gravaData(ESTADO, estado);
        });
      })
      .then(function () {
        localStorage.removeItem('thelema.app.trava');
        if (mudou) aviso(tx('O conteúdo foi atualizado (', 'The content was updated (') + mudou + (mudou > 1 ? tx(' arquivos', ' files') : tx(' arquivo', ' file')) + ').', [[tx('Ver agora', 'See it now'), function () { location.reload(); }], [tx('Depois', 'Later'), null, 1]]);
        return mudou;
      })
      .catch(function (e) {
        // sem internet ou falha no meio: o que já baixou fica, o resto tenta na próxima vez
        if (estado) gravaData(ESTADO, estado);
        localStorage.removeItem('thelema.app.trava');
        return 'erro: ' + (e && e.message || e);
      });
  }
  window.ThelemaApp = { atualiza: atualiza };

  /* ---------- livros em PDF e links que só existem no site ---------- */
  // livros, espelhos e doações ficam no site; o app abre no navegador
  var SO_ONLINE = /^\/((livros|espelhos|api)\/|([a-z]{2}\/)?doar(\.html)?$)/;
  function nomeArquivo(p) { return decodeURIComponent(p.split('/').pop()); }
  function guardadoEm(p) { return 'livros-baixados/' + decodeURIComponent(p.replace(/^\/livros\//, '')); }
  function existe(caminho) { return FS.stat({ path: caminho, directory: DATA }).then(function () { return true; }, function () { return false; }); }
  function abreArquivo(caminho) {
    return FS.getUri({ path: caminho, directory: DATA }).then(function (u) { return Nativo.abrir({ caminho: u.uri, tipo: 'application/pdf' }); })
      .catch(function () { aviso(tx('Não achei um leitor de PDF neste aparelho. Instale um (por exemplo, o Google Drive ou o Adobe Acrobat) e tente de novo.', 'No PDF reader found on this device. Install one (for example, Google Drive or Adobe Acrobat) and try again.')); });
  }
  function abreNoSite(caminho) { Browser.open({ url: NAVEGADOR + caminho, toolbarColor: '#0b0a08' }); }
  function baixa(caminho) {
    var dest = guardadoEm(caminho), tmp = dest + '.baixando';
    aviso(tx('Baixando “', 'Downloading “') + esc(nomeArquivo(caminho)) + tx('”… Pode continuar lendo.', '”… You can keep reading.'), null, true);
    return FS.mkdir({ path: dest.replace(/\/[^/]+$/, ''), directory: DATA, recursive: true }).catch(function () {})
      .then(function () { return FS.getUri({ path: tmp, directory: DATA }); })
      .then(function (u) { return FT.downloadFile({ url: siteBom + caminho, path: u.uri }); })
      .then(function () { return FS.rename({ from: tmp, to: dest, directory: DATA }); })
      .then(function () { aviso(tx('Pronto. Este livro agora abre sem internet.', 'Done. This book now opens offline.'), [[tx('Abrir', 'Open'), function () { abreArquivo(dest); }], [tx('Fechar', 'Close'), null, 1]], true); })
      .catch(function () { apaga(tmp); aviso(tx('Não deu para baixar agora. Confira a internet e tente de novo.', 'Could not download right now. Check your connection and try again.')); });
  }
  function menuPdf(caminho) {
    var dest = guardadoEm(caminho), nome = esc(nomeArquivo(caminho));
    existe(dest).then(function (tem) {
      if (tem) aviso('“' + nome + tx('” já está neste aparelho.', '” is already on this device.'), [[tx('Abrir', 'Open'), function () { abreArquivo(dest); }], [tx('Apagar do aparelho', 'Delete from device'), function () { apaga(dest).then(function () { aviso(tx('Apagado.', 'Deleted.')); }); }, 1], [tx('Fechar', 'Close'), null, 1]], true);
      else aviso('“' + nome + '”', [[tx('Ler agora (com internet)', 'Read now (online)'), function () { abreNoSite(caminho); }], [tx('Baixar para ler sem internet', 'Download to read offline'), function () { baixa(caminho); }, 1], [tx('Fechar', 'Close'), null, 1]], true);
    });
  }
  document.addEventListener('click', function (e) {
    if (e.defaultPrevented || e.button) return;
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a) return;
    var u;
    try { u = new URL(a.getAttribute('href'), location.href); } catch (x) { return; }
    if (u.origin === location.origin) {
      if (!SO_ONLINE.test(u.pathname)) return;
      e.preventDefault();
      if (/^\/([a-z]{2}\/)?doar/.test(u.pathname) && C.getPlatform() === 'ios') return;   // App Store (regra 3.1.1): sem doação no iPhone
      if (/^\/livros\/.+\.pdf$/i.test(u.pathname)) menuPdf(u.pathname);
      else abreNoSite(u.pathname + u.search + u.hash);
    } else if (/^https?:$/.test(u.protocol)) {
      e.preventDefault();
      Browser.open({ url: u.href, toolbarColor: '#0b0a08' });
    }
  }, true);

  // as chamadas /api/... das páginas (envio de artigo, doações, reconhecer cartas) não saem do app:
  // esses recursos ficam no site, no navegador. Assim o app não manda dados de ninguém.

  /* ---------- Liber Resh: avisos agendados ---------- */
  function carrega(src) {
    return new Promise(function (ok, erro) {
      var s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = erro; document.head.appendChild(s);
    });
  }
  function reagendaResh() {
    // uma vez cada vez que o app abre ou volta (não a cada página): refaz os avisos com a data de hoje
    var p = ler('thelema.resh.alarme');
    if (!p || !p.app || sessionStorage.getItem('thelema.resh.feito')) return Promise.resolve();
    sessionStorage.setItem('thelema.resh.feito', '1');
    var pronto = window.ReshAlarme ? Promise.resolve() :
      (window.ThelemaCalc ? Promise.resolve() : carrega('assets/thelema-calc.js')).then(function () { return carrega('assets/resh-alarme.js'); });
    return pronto.then(function () { return window.ReshAlarme && window.ReshAlarme.agendaApp && window.ReshAlarme.agendaApp(); }).catch(function () {});
  }

  P('LocalNotifications').addListener('localNotificationActionPerformed', function (ev) {
    var pag = ev && ev.notification && ev.notification.extra && ev.notification.extra.pagina;
    if (pag && location.pathname.indexOf(pag) < 0) location.href = '/' + pag;
  });
  App.addListener('backButton', function (ev) {
    if (avisoEl) { fechaAviso(); return; }
    if (ev.canGoBack) history.back(); else App.exitApp();
  });

  // o envio de artigos é feito pelo site, no navegador (o app não manda dados pessoais)
  function formSoNoSite() {
    var f = document.getElementById('form-artigo');
    if (!f) return;
    var d = document.createElement('div');
    d.innerHTML = EN ? '<p>To send your article, use the website in your browser. The text goes straight to review.</p>' +
      '<p><a class="botao" href="https://thelema.wiki/en/artigos.html#escreva">Open the submission form on the website</a></p>'
      : '<p>Para mandar o seu artigo, use o site no navegador. O texto vai direto para a revisão.</p>' +
      '<p><a class="botao" href="https://thelema.wiki/artigos.html#escreva">Abrir o envio no site</a></p>';
    f.replaceWith(d);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', formSoNoSite); else formSoNoSite();

  function aoAbrir() { reagendaResh(); setTimeout(function () { atualiza(); }, 2500); }
  App.addListener('resume', function () { sessionStorage.removeItem('thelema.resh.feito'); aoAbrir(); });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', aoAbrir); else aoAbrir();
})();
