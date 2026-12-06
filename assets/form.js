// Formulário de captação (landing page). Sem JavaScript, o navegador envia o
// formulário direto ao endereço configurado. Com JavaScript: valida, guarda a
// origem da visita (utm_*), envia e leva para a página de agradecimento.
(function () {
  "use strict";
  var form = document.getElementById("lead");
  if (!form) return;
  var msg = document.getElementById("lead-msg");
  var params = new URLSearchParams(location.search);

  var want = params.get("interesse");
  if (want) {
    var r = form.querySelector('input[name="interesse"][value="' + want.replace(/[^a-z]/g, "") + '"]');
    if (r) r.checked = true;
  }
  var origin = [];
  ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"].forEach(function (k) {
    var v = params.get(k);
    if (v) origin.push(k + "=" + v.slice(0, 80));
  });
  if (document.referrer && document.referrer.indexOf(location.host) < 0) origin.push("ref=" + document.referrer.slice(0, 120));
  form.elements.origem.value = origin.join("; ") || "site";

  function show(text, ok) {
    msg.textContent = text;
    msg.className = "form-msg " + (ok ? "ok" : "err");
    msg.hidden = false;
  }
  function value(n) { return (form.elements[n] && form.elements[n].value || "").trim(); }

  form.addEventListener("submit", function (ev) {
    ev.preventDefault();
    if (value("website")) return; // robô preencheu o campo escondido
    if (!value("nome")) { show("Informe o seu nome.", false); form.elements.nome.focus(); return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value("email"))) { show("Informe um e-mail válido.", false); form.elements.email.focus(); return; }
    if (!form.elements.consentimento.checked) { show("Marque a concordância para podermos responder.", false); return; }
    var interesse = (form.querySelector('input[name="interesse"]:checked') || {}).value || "";

    if (form.dataset.mode === "mailto") {
      var lines = ["Nome: " + value("nome"), "E-mail: " + value("email"), "Empresa: " + value("empresa"),
        "Telefone: " + value("telefone"), "Pedido: " + interesse, "O que proteger: " + value("ambiente"), "Origem: " + value("origem")];
      location.href = "mailto:" + form.dataset.email + "?subject=" + encodeURIComponent("ProntoBackup: " + interesse) +
        "&body=" + encodeURIComponent(lines.join("\n"));
      show("Abrimos o seu programa de e-mail com a mensagem pronta. Se ele não abriu, escreva para " + form.dataset.email + ".", true);
      return;
    }
    var btn = form.querySelector("button[type=submit]");
    btn.disabled = true;
    btn.textContent = "Enviando…";
    fetch(form.action, { method: "POST", body: new FormData(form), headers: { Accept: "application/json" } })
      .then(function (res) {
        if (!res.ok) throw new Error(String(res.status));
        location.href = form.dataset.next;
      })
      .catch(function () {
        btn.disabled = false;
        btn.textContent = "Enviar";
        show("Não conseguimos enviar agora. Tente de novo em instantes.", false);
      });
  });
})();
