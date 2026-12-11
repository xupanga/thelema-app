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

  function dados() { var d = {}; campos.forEach(function (c) { d[c] = form.elements[c].value.trim(); }); d.site = form.elements.site.value; d.aceite = document.getElementById('a-aceite').checked; return d; }
  function diz(t, erro) { status.textContent = t; status.style.color = erro ? '#f0b48a' : ''; }

  // o envio só aparece ligado se o serviço responder; senão, avisa antes de a pessoa escrever
  var enviar = form.querySelector('button[type="submit"]');
  fetch(API + 'saude', { cache: 'no-store' }).then(function (r) { if (!r.ok) throw 0; }).catch(function () {
    enviar.disabled = true; enviar.title = 'O envio pelo site ainda não está ligado';
    diz('O envio pelo site ainda não está ligado. Você pode escrever aqui (fica guardado neste aparelho) e baixar o texto.');
  });

  // rascunho no aparelho, para não perder o texto
  try { var r = JSON.parse(localStorage.getItem(CHAVE) || 'null'); if (r) campos.forEach(function (c) { if (r[c]) form.elements[c].value = r[c]; }); } catch (e) { /* sem armazenamento */ }
  form.addEventListener('input', function () { try { var d = dados(); delete d.site; localStorage.setItem(CHAVE, JSON.stringify(d)); } catch (e) { /* sem armazenamento */ } });

  document.getElementById('a-baixar').addEventListener('click', function () {
    var d = dados();
    var txt = d.titulo + '\n\n' + d.resumo + '\n\nPor ' + d.nome + (d.perfil ? ' (' + d.perfil + ')' : '') + '\n\n' + d.texto + (d.fontes ? '\n\nFontes:\n' + d.fontes : '') + '\n';
    var a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([txt], { type: 'text/plain;charset=utf-8' }));
    a.download = (d.titulo || 'meu-artigo').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').slice(0, 60) + '.txt';
    document.body.appendChild(a); a.click(); a.remove();
  });

  form.addEventListener('submit', function (ev) {
    ev.preventDefault();
    var d = dados();
    if (!d.nome || !d.contato || !d.titulo || !d.resumo || d.texto.length < 400) return diz('Preencha nome, e-mail, título, resumo e um texto de pelo menos 400 caracteres.', true);
    if (!d.aceite) return diz('Marque a autorização de publicação para enviar.', true);
    diz('Enviando…');
    fetch(API + 'enviar', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(d) })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { return { ok: r.ok, j: j, s: r.status }; }); })
      .then(function (x) {
        if (x.ok) { diz('Recebido! O texto vai ser lido antes de entrar no site. A resposta chega no seu e-mail.'); try { localStorage.removeItem(CHAVE); } catch (e) { /* nada */ } form.reset(); }
        else diz((x.j && x.j.erro) || 'O envio não está funcionando agora (' + x.s + '). Use “Baixar meu texto” para guardar e tente mais tarde.', true);
      })
      .catch(function () { diz('O envio ainda não está ligado neste servidor. Seu texto está guardado neste aparelho; use “Baixar meu texto” para salvar uma cópia.', true); });
  });
})();
