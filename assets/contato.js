// Caixa "Enviar mensagem": os links de e-mail do site abrem esta janela em vez do
// programa de e-mail do visitante. Só existe quando o site foi publicado com um
// endereço que recebe o envio (-form); sem JavaScript, o link mailto continua valendo.
(function () {
  "use strict";
  var dlg = document.getElementById("caixa-msg");
  if (!dlg || typeof dlg.showModal !== "function") return;
  var form = document.getElementById("contato-form");
  var msg = document.getElementById("contato-msg");
  var btn = document.getElementById("contato-btn");
  var opened = 0;

  function show(text, ok) {
    msg.textContent = text;
    msg.className = "form-msg " + (ok ? "ok" : "err");
    msg.hidden = false;
  }
  function open(ev) {
    ev.preventDefault();
    form.hidden = false;
    msg.hidden = true;
    btn.disabled = false;
    opened = Date.now();
    dlg.showModal();
    form.elements.nome.focus();
  }
  document.querySelectorAll('a[href^="mailto:"], a[data-contato]').forEach(function (a) {
    a.addEventListener("click", open);
  });
  document.getElementById("contato-fechar").addEventListener("click", function () { dlg.close(); });
  dlg.addEventListener("click", function (ev) { if (ev.target === dlg) dlg.close(); });

  function value(n) { return (form.elements[n].value || "").trim(); }
  form.addEventListener("submit", function (ev) {
    ev.preventDefault();
    if (!value("nome")) { show("Informe o seu nome.", false); form.elements.nome.focus(); return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value("email"))) { show("Informe um e-mail válido.", false); form.elements.email.focus(); return; }
    if (value("mensagem").length < 5) { show("Escreva a sua mensagem.", false); form.elements.mensagem.focus(); return; }
    if (Date.now() - opened < 2500) { show("Confira a mensagem e clique em Enviar de novo.", false); return; }
    form.elements.pagina.value = location.pathname;
    btn.disabled = true;
    btn.textContent = "Enviando…";
    fetch(form.action, { method: "POST", body: new URLSearchParams(new FormData(form)) })
      .then(function (res) { return res.json(); })
      .then(function (d) {
        if (!d || !d.ok) throw new Error(d && d.erro || "falha");
        form.reset();
        form.hidden = true;
        show("Mensagem enviada. Respondemos no seu e-mail em até 1 hora útil (segunda a sexta, das 8h às 18h).", true);
      })
      .catch(function (e) {
        btn.disabled = false;
        show(e && e.message === "limite" ? "Muitas mensagens agora. Tente de novo em alguns minutos." :
          "Não conseguimos enviar agora. Tente de novo em instantes" + (form.dataset.email ? " ou escreva para " + form.dataset.email : "") + ".", false);
      })
      .finally(function () { btn.textContent = "Enviar"; });
  });
})();
