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
    '.e-app [data-doar]{display:none!important}' +
    '.app-prog{position:fixed;left:12px;right:12px;bottom:calc(14px + env(safe-area-inset-bottom));z-index:9998;background:#14110a;color:#f3e6c4;border:1px solid #b8913a66;border-radius:12px;padding:10px 14px;font:14px/1.35 system-ui,sans-serif;box-shadow:0 6px 24px #000a}' +
    '.app-prog i{display:block;height:4px;margin-top:8px;border-radius:4px;background:#b8913a33;overflow:hidden}' +
    '.app-prog i b{display:block;height:100%;width:0;background:#e9c46a;transition:width .3s}' +
    '.app-loja{position:fixed;inset:0;z-index:10000;display:grid;place-items:center;padding:24px;background:#000b}' +
    '.app-loja>div{max-width:380px;width:100%;background:#14110a;color:#f3e6c4;border:1px solid #b8913a;border-radius:16px;padding:22px 20px 18px;font:15px/1.45 system-ui,sans-serif;box-shadow:0 20px 60px #000c;text-align:center}' +
    '.app-loja h2{margin:6px 0 8px;font:600 1.25rem/1.25 Georgia,serif;color:#e9c46a}' +
    '.app-loja p{margin:0 0 6px}' +
    '.app-loja .nov{margin:10px 0 4px;padding:10px 12px;border-radius:10px;background:#b8913a1a;text-align:left;font-size:14px}' +
    '.app-loja button{display:block;width:100%;font:inherit;font-weight:600;margin-top:12px;padding:12px;border-radius:11px;border:1px solid #b8913a;background:#e9c46a;color:#14110a}' +
    '.app-loja button.sec{background:transparent;color:#f3e6c4;font-weight:400;margin-top:8px}';
  (document.head || document.documentElement).appendChild(estilo);
  var LG = (document.documentElement.lang || 'pt').slice(0, 2).toLowerCase();
  function t6(o) { return o[LG] || o.en; }
  var TX = {
    baixando: { pt: 'Atualizando o app… ', en: 'Updating the app… ', es: 'Actualizando la app… ', fr: 'Mise à jour de l’app… ', de: 'App wird aktualisiert… ', it: 'Aggiornamento dell’app… ' },
    pronto: { pt: 'Pronto: o app foi atualizado.', en: 'Done: the app was updated.', es: 'Listo: la app se actualizó.', fr: 'C’est fait : l’app est à jour.', de: 'Fertig: Die App wurde aktualisiert.', it: 'Fatto: l’app è stata aggiornata.' },
    ver: { pt: 'Ver agora', en: 'See it now', es: 'Ver ahora', fr: 'Voir maintenant', de: 'Jetzt ansehen', it: 'Vedi ora' },
    depois: { pt: 'Depois', en: 'Later', es: 'Después', fr: 'Plus tard', de: 'Später', it: 'Dopo' },
    lojaTit: { pt: 'Versão nova do app', en: 'New version of the app', es: 'Nueva versión de la app', fr: 'Nouvelle version de l’app', de: 'Neue Version der App', it: 'Nuova versione dell’app' },
    lojaTxt: { pt: 'A versão {v} já está na loja. Você está com a {a}. Atualize para ter tudo funcionando.', en: 'Version {v} is in the store. You have {a}. Update to keep everything working.', es: 'La versión {v} ya está en la tienda. Tienes la {a}. Actualiza para que todo funcione.', fr: 'La version {v} est sur le store. Vous avez la {a}. Mettez à jour pour que tout fonctionne.', de: 'Version {v} ist im Store. Du hast {a}. Aktualisiere, damit alles funktioniert.', it: 'La versione {v} è nello store. Hai la {a}. Aggiorna perché tutto funzioni.' },
    lojaObrig: { pt: 'Esta versão do app não funciona mais direito. Atualize para continuar.', en: 'This version of the app no longer works properly. Update to continue.', es: 'Esta versión de la app ya no funciona bien. Actualiza para continuar.', fr: 'Cette version de l’app ne fonctionne plus correctement. Mettez à jour pour continuer.', de: 'Diese App-Version funktioniert nicht mehr richtig. Aktualisiere, um weiterzumachen.', it: 'Questa versione dell’app non funziona più bene. Aggiorna per continuare.' },
    atualizar: { pt: 'Atualizar agora', en: 'Update now', es: 'Actualizar ahora', fr: 'Mettre à jour', de: 'Jetzt aktualisieren', it: 'Aggiorna ora' },
    agoraNao: { pt: 'Agora não', en: 'Not now', es: 'Ahora no', fr: 'Pas maintenant', de: 'Nicht jetzt', it: 'Non ora' }
  };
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
  // a página que o app já mostra, sem os números de versão (?v=...), tem o mesmo conteúdo da nova?
  function mesmoSemVersao(k, h2) {
    if (!(window.crypto && crypto.subtle && window.TextEncoder)) return Promise.resolve(false);
    return fetch('/' + encodeURI(k), { cache: 'no-store' })
      .then(function (r) { return r.ok ? r.text() : null; })
      .then(function (t) {
        if (t == null) return false;
        return crypto.subtle.digest('SHA-256', new TextEncoder().encode(t.replace(/\?v=[0-9a-z]+/g, ''))).then(function (h) {
          return Array.prototype.map.call(new Uint8Array(h), function (x) { return ('0' + x.toString(16)).slice(-2); }).join('').slice(0, 32) === h2;
        });
      })
      .catch(function () { return false; });
  }

  var atualizando = false;
  function atualiza(forcar) {
    var agora = Date.now(), trava = ler('thelema.app.trava');
    // no app só existe uma página viva por vez: se há trava quando esta página abre, a atualização
    // anterior foi interrompida (troca de tela, app fechado, ou o código antigo, mais lento). Continua já, daqui.
    if (atualizando) return Promise.resolve('ocupado');
    if (trava) forcar = true;
    var ultima = ler('thelema.app.verificado') || 0;
    if (!forcar && agora - ultima < 30 * 60000) return Promise.resolve('cedo');
    grava('thelema.app.trava', agora);
    atualizando = true;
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
        // primeiro o que faz o app funcionar (scripts e estilos), depois o resto
        function peso(k) { return /^assets\/[^/]+\.(js|css)$/.test(k) ? 0 : 1; }
        fila.sort(function (x, y) { return peso(x) - peso(y); });
        var total = fila.length, feitos = 0, salva = Promise.resolve();
        function salvaEstado() { salva = salva.then(function () { return gravaData(ESTADO, estado); }).catch(function () {}); return salva; }
        if (total) progresso(0, total);
        function umArquivo(k) {
          var novo = remoto.arquivos[k], dest = PASTA + '/' + k;
          if (!novo || (base.arquivos[k] && base.arquivos[k][0] === novo[0])) {
            // saiu do site, ou voltou a ser igual ao que veio no app: apaga a cópia baixada
            return apaga(dest).then(function () { if (novo) estado.arquivos[k] = novo; else delete estado.arquivos[k]; });
          }
          // página em que só mudou o número de versão dos scripts (?v=...): a cópia do aparelho já serve
          var igual = novo[2] ? mesmoSemVersao(k, novo[2]) : Promise.resolve(false);
          return igual.then(function (ok) {
            if (ok) { estado.arquivos[k] = novo; return; }
            var tmp = dest + '.baixando';
            return FS.getUri({ path: tmp, directory: DATA })
              .then(function (u) { return FS.mkdir({ path: dest.replace(/\/[^/]+$/, ''), directory: DATA, recursive: true }).catch(function () {}).then(function () { return u; }); })
              .then(function (u) { return FT.downloadFile({ url: siteBom + '/' + encodeURI(k), path: u.uri }); })
              .then(function () { return FS.stat({ path: tmp, directory: DATA }); })
              .then(function (st) {
                if (+st.size !== novo[1]) throw new Error('tamanho errado: ' + k);
                return CONFERE.test(k) ? hashTexto(tmp).then(function (h) { if (h !== novo[0]) throw new Error('conteúdo errado: ' + k); }) : null;
              })
              .then(function () { return apaga(dest); })
              .then(function () { return FS.rename({ from: tmp, to: dest, directory: DATA }); })
              .then(function () { estado.arquivos[k] = novo; mudou++; if (k === 'assets/app.js') trocaCodigo = true; })
              .catch(function (e) { apaga(tmp); throw e; });
          });
        }
        // seis de cada vez; um arquivo que falhar não segura os outros: fica para a próxima vez
        var resta = fila.slice(), trocaCodigo = false, recarregou = false;
        function trabalha() {
          if (trocaCodigo) {
            // chegou o código novo de atualização: recarrega a tela e ele continua daqui (a trava fica, e ele retoma)
            if (!recarregou) { recarregou = true; salvaEstado().then(function () { location.reload(); }); }
            return new Promise(function () {});
          }
          var k = resta.shift();
          if (k == null) return Promise.resolve();
          grava('thelema.app.trava', Date.now());
          return umArquivo(k).catch(function () { falhas++; }).then(function () {
            feitos++;
            if (feitos % 5 === 0 || feitos === total) progresso(feitos, total);
            return feitos % 40 ? null : salvaEstado();
          }).then(trabalha);
        }
        var turmas = [];
        for (var t = 0; t < 6; t++) turmas.push(trabalha());
        return Promise.all(turmas).then(function () {
          if (!falhas) estado.versao = remoto.versao;
          return salvaEstado();
        });
      })
      .then(function () {
        localStorage.removeItem('thelema.app.trava'); atualizando = false;
        progresso(null);
        if (mudou) {
          // recarrega sozinho para mostrar o conteúdo novo, a não ser que a pessoa esteja no meio de algo
          // (escrevendo, num ritual, no silêncio ou no cronômetro): aí fica o aviso com o botão
          var ativo = document.activeElement, ocupada = (ativo && /^(INPUT|TEXTAREA|SELECT)$/.test(ativo.tagName)) ||
            /(ritual|silencio|pratica)/.test(location.pathname);
          if (ocupada) aviso(t6(TX.pronto), [[t6(TX.ver), function () { location.reload(); }], [t6(TX.depois), null, 1]], true);
          else { aviso('✓ ' + t6(TX.pronto), null, true); setTimeout(function () { location.reload(); }, 1400); }
        }
        return mudou;
      })
      .catch(function (e) {
        // sem internet ou falha no meio: o que já baixou fica, o resto tenta na próxima vez
        if (estado) gravaData(ESTADO, estado);
        localStorage.removeItem('thelema.app.trava'); atualizando = false;
        progresso(null);
        return 'erro: ' + (e && e.message || e);
      });
  }
  var progEl = null;
  function progresso(feito, total) {
    if (feito == null) { if (progEl) { progEl.remove(); progEl = null; } return; }
    if (!progEl) {
      progEl = document.createElement('div'); progEl.className = 'app-prog'; progEl.setAttribute('role', 'status');
      progEl.innerHTML = '<span></span><i><b></b></i>';
      document.body.appendChild(progEl);
    }
    var pc = Math.round(100 * feito / Math.max(1, total));
    progEl.firstChild.textContent = t6(TX.baixando) + pc + '%';
    progEl.querySelector('b').style.width = pc + '%';
  }

  /* ---------- versão nova na loja: avisa ao abrir o app ----------
     app-versao.json (na raiz do site) diz a versão que está na loja de cada sistema;
     no iPhone a App Store também é consultada direto. "minima": abaixo dela o aviso não tem "Agora não". */
  var LOJA = { android: 'https://play.google.com/store/apps/details?id=wiki.thelema.app', ios: 'itms-apps://apps.apple.com/app/id6845907540' };
  function cmpVer(a, b) {
    a = String(a).split('.').map(Number); b = String(b).split('.').map(Number);
    for (var i = 0; i < Math.max(a.length, b.length); i++) { var d = (a[i] || 0) - (b[i] || 0); if (d) return d > 0 ? 1 : -1; }
    return 0;
  }
  function janelaLoja(nova, atual, cfg, obrig, chave) {
    if (document.querySelector('.app-loja')) return;
    var j = document.createElement('div'); j.className = 'app-loja'; j.setAttribute('role', 'dialog'); j.setAttribute('aria-modal', 'true');
    var nov = cfg.novidades && (cfg.novidades[LG] || cfg.novidades.en);
    j.innerHTML = '<div><svg width="54" height="54" viewBox="-30 -30 60 60" aria-hidden="true"><circle r="27" fill="none" stroke="#b8913a" stroke-width="1.2"/>' +
      '<path d="M0,-17 L14.7,8.5 L-14.7,-8.5 L0,17 L14.7,-8.5 L-14.7,8.5 Z" fill="none" stroke="#e9c46a" stroke-width="2.4" stroke-linejoin="round"/></svg>' +
      '<h2>' + esc(t6(TX.lojaTit)) + '</h2><p>' + esc(obrig ? t6(TX.lojaObrig) : t6(TX.lojaTxt).replace('{v}', nova).replace('{a}', atual)) + '</p>' +
      (nov ? '<p class="nov">' + esc(nov) + '</p>' : '') + '</div>';
    var caixa = j.firstChild, b1 = document.createElement('button');
    b1.type = 'button'; b1.textContent = t6(TX.atualizar);
    b1.addEventListener('click', function () {
      var plat = C.getPlatform();
      // a loja abre no app da loja; no Android vai pelo market:// (o endereço https às vezes abre no navegador)
      if (plat === 'android') {
        location.href = 'market://details?id=wiki.thelema.app';
        setTimeout(function () { if (document.visibilityState === 'visible') location.href = LOJA.android; }, 1500);
      } else location.href = LOJA[plat];
      if (!obrig) j.remove();
    });
    caixa.appendChild(b1);
    if (!obrig) {
      var b2 = document.createElement('button'); b2.type = 'button'; b2.className = 'sec'; b2.textContent = t6(TX.agoraNao);
      b2.addEventListener('click', function () { grava('thelema.app.lojaAdiada', chave); j.remove(); });
      caixa.appendChild(b2);
    }
    document.body.appendChild(j);
  }
  function versaoLoja() {
    var plat = C.getPlatform();
    if (!LOJA[plat]) return Promise.resolve();
    return Promise.all([App.getInfo(), pedeJson('app-versao.json').catch(function () { return null; })]).then(function (r) {
      var info = r[0] || {}, cfg = (r[1] || {})[plat] || {};
      if (!info.version) return;
      var daApple = plat !== 'ios' ? Promise.resolve(null) :
        fetch('https://itunes.apple.com/lookup?id=6845907540&country=br&t=' + Date.now(), { cache: 'no-store' })
          .then(function (x) { return x.json(); }).then(function (j) { return j.results && j.results[0] && j.results[0].version; }).catch(function () { return null; });
      return daApple.then(function (va) {
        var nova = cfg.versao;
        if (va && (!nova || cmpVer(va, nova) > 0)) nova = va;
        if (!nova || cmpVer(nova, info.version) <= 0) return;
        var obrig = !!(cfg.minima && cmpVer(cfg.minima, info.version) > 0);
        // "Agora não" vale até o dia seguinte (e volta se sair outra versão)
        var chave = new Date().toISOString().slice(0, 10) + ' ' + nova;
        if (!obrig && ler('thelema.app.lojaAdiada') === chave) return;
        janelaLoja(nova, info.version, cfg, obrig, chave);
      });
    }).catch(function () {});
  }
  window.ThelemaApp = { atualiza: atualiza, versaoLoja: versaoLoja };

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
    if (window.ThelemaMenu && window.ThelemaMenu.aberto()) { window.ThelemaMenu.fecha(); return; }
    var lj = document.querySelector('.app-loja');
    if (lj) { if (lj.querySelector('button.sec')) lj.remove(); return; }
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

  function aoAbrir(voltou) {
    reagendaResh();
    // cada vez que o app abre (ou volta depois de um tempo) confere o conteúdo e a loja; nas outras páginas, no máximo a cada 30 min
    var primeira = voltou || !sessionStorage.getItem('thelema.app.aberto');
    sessionStorage.setItem('thelema.app.aberto', '1');
    setTimeout(function () { atualiza(primeira); if (primeira) versaoLoja(); }, 2500);
  }
  var saiu = 0;
  App.addListener('pause', function () { saiu = Date.now(); });
  App.addListener('resume', function () { sessionStorage.removeItem('thelema.resh.feito'); aoAbrir(saiu && Date.now() - saiu > 10 * 60000); });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', aoAbrir); else aoAbrir();
})();
