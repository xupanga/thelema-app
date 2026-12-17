/* Formulário "Escreva para o site" (artigos.html).
   Envia para /api/artigos/enviar (servidor/artigos-api.mjs). Sem o serviço ligado, a pessoa ainda pode baixar o texto. */
(function () {
  'use strict';
  var form = document.getElementById('form-artigo');
  if (!form) return;
  var status = document.getElementById('a-status');
  var API = '/api/artigos/';
  var CHAVE = 'thelema.artigos.rascunho';
  var campos = ['nome', 'perfil', 'contato', 'titulo', 'resumo', 'texto', 'fontes'];
  var EN = !/^pt/i.test(document.documentElement.lang);
  // o servidor responde em português: no inglês, a mesma mensagem traduzida
  function erroEn(e) {
    if (!e) return '';
    var m = /^o campo (\w+) passou de (\d+) caracteres$/.exec(e); if (m) return 'The field ' + m[1] + ' is over ' + m[2] + ' characters.';
    if (/^campo \w+ inválido$/.test(e)) return 'Invalid field: ' + e.split(' ')[1] + '.';
    return { 'envio inválido': 'Invalid submission.', 'falta a autorização de publicação': 'Please authorize publication.',
      'faltam nome, título ou resumo': 'Name, title or summary is missing.', 'e-mail inválido': 'Invalid e-mail address.',
      'o texto precisa de pelo menos 400 caracteres': 'The text needs at least 400 characters.',
      'muitos envios seguidos; tente daqui a uma hora': 'Too many submissions in a row; try again in an hour.', 'não encontrado': 'Not found.' }[e] || '';
  }
  var T = EN ? {
    voltaTitulo: 'Submissions will be back soon',
    volta: 'The main server is down right now. Article submissions will be back soon. You can write here (it is saved on this device) and send it later.',
    deslTitulo: 'Sending through the site is not turned on yet',
    desl: 'Sending through the site is not turned on yet. You can write here (it is saved on this device) and download the text.',
    por: 'By ', fontes: 'Sources:', arquivo: 'my-article',
    falta: 'Fill in your name, email, title, summary and a text of at least 400 characters.',
    aceite: 'Check the publication permission box to send.',
    enviando: 'Sending…',
    recebido: 'Received! The text will be read before it goes on the site. The reply will come to your email.',
    falhou: function (s) { return 'Sending is not working right now (' + s + '). Use “Download my text” to keep it and try again later.'; },
    semServico: 'Sending is not turned on yet on this server. Your text is saved on this device; use “Download my text” to keep a copy.'
  } : {
    voltaTitulo: 'O envio volta em breve',
    volta: 'O servidor principal está fora do ar agora. O envio de artigos volta em breve. Você pode escrever aqui (fica guardado neste aparelho) e enviar depois.',
    deslTitulo: 'O envio pelo site ainda não está ligado',
    desl: 'O envio pelo site ainda não está ligado. Você pode escrever aqui (fica guardado neste aparelho) e baixar o texto.',
    por: 'Por ', fontes: 'Fontes:', arquivo: 'meu-artigo',
    falta: 'Preencha nome, e-mail, título, resumo e um texto de pelo menos 400 caracteres.',
    aceite: 'Marque a autorização de publicação para enviar.',
    enviando: 'Enviando…',
    recebido: 'Recebido! O texto vai ser lido antes de entrar no site. A resposta chega no seu e-mail.',
    falhou: function (s) { return 'O envio não está funcionando agora (' + s + '). Use “Baixar meu texto” para guardar e tente mais tarde.'; },
    semServico: 'O envio ainda não está ligado neste servidor. Seu texto está guardado neste aparelho; use “Baixar meu texto” para salvar uma cópia.'
  };

  function dados() { var d = {}; campos.forEach(function (c) { d[c] = form.elements[c].value.trim(); }); d.site = form.elements.site.value; d.aceite = document.getElementById('a-aceite').checked; return d; }
  function diz(t, erro) { status.textContent = t; status.style.color = erro ? '#f0b48a' : ''; }

  // o envio só aparece ligado se o serviço responder; senão, avisa antes de a pessoa escrever
  var enviar = form.querySelector('button[type="submit"]');
  fetch(API + 'saude', { cache: 'no-store' }).then(function (r) {
    if (r.ok) return;
    return r.json().catch(function () { return {}; }).then(function (j) { throw j; });
  }).catch(function (j) {
    enviar.disabled = true;
    if (j && j.manutencao) {
      // servidor principal fora do ar: o PC responde no lugar dele
      enviar.title = T.voltaTitulo;
      diz(T.volta);
      return;
    }
    enviar.title = T.deslTitulo;
    diz(T.desl);
  });

  // rascunho no aparelho, para não perder o texto
  try { var r = JSON.parse(localStorage.getItem(CHAVE) || 'null'); if (r) campos.forEach(function (c) { if (r[c]) form.elements[c].value = r[c]; }); } catch (e) { /* sem armazenamento */ }
  form.addEventListener('input', function () { try { var d = dados(); delete d.site; localStorage.setItem(CHAVE, JSON.stringify(d)); } catch (e) { /* sem armazenamento */ } });

  document.getElementById('a-baixar').addEventListener('click', function () {
    var d = dados();
    var txt = d.titulo + '\n\n' + d.resumo + '\n\n' + T.por + d.nome + (d.perfil ? ' (' + d.perfil + ')' : '') + '\n\n' + d.texto + (d.fontes ? '\n\n' + T.fontes + '\n' + d.fontes : '') + '\n';
    var a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([txt], { type: 'text/plain;charset=utf-8' }));
    a.download = (d.titulo || T.arquivo).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').slice(0, 60) + '.txt';
    document.body.appendChild(a); a.click(); a.remove();
  });

  form.addEventListener('submit', function (ev) {
    ev.preventDefault();
    var d = dados();
    if (!d.nome || !d.contato || !d.titulo || !d.resumo || d.texto.length < 400) return diz(T.falta, true);
    if (!d.aceite) return diz(T.aceite, true);
    diz(T.enviando);
    fetch(API + 'enviar', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(d) })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { return { ok: r.ok, j: j, s: r.status }; }); })
      .then(function (x) {
        if (x.ok) { diz(T.recebido); try { localStorage.removeItem(CHAVE); } catch (e) { /* nada */ } form.reset(); }
        else diz(EN ? erroEn(x.j && x.j.erro) || T.falhou(x.s) : (x.j && x.j.erro) || T.falhou(x.s), true);
      })
      .catch(function () { diz(T.semServico, true); });
  });
})();
