// Formulário da landing page. Sem JavaScript, o navegador envia direto ao
// endereço configurado. Com JavaScript: ajusta o título ao pedido (?interesse=),
// valida, guarda a origem da visita (utm_*), envia e leva ao agradecimento.
(function () {
  "use strict";
  var form = document.getElementById("lead");
  if (!form) return;
  var msg = document.getElementById("lead-msg");
  var params = new URLSearchParams(location.search);
  var TEXT = {
    teste: ["Versão de avaliação · 14 dias", "Cadastre-se para testar grátis", "Obter meu teste grátis"],
    especialista: ["Fale com um especialista", "Conte sobre o seu ambiente", "Quero falar com um especialista"],
    equipe: ["Já é cliente", "Fale com nossa equipe", "Enviar para a equipe"]
  };
  var want = (params.get("interesse") || "teste").replace(/[^a-z]/g, "");
  if (!TEXT[want]) want = "teste";
  form.elements.interesse.value = want;
  document.getElementById("lp-eyebrow").textContent = TEXT[want][0];
  document.getElementById("form-title").textContent = TEXT[want][1];
  var btn = document.getElementById("lead-btn");
  btn.textContent = TEXT[want][2];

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
  var REQUIRED = [["nome", "o seu nome"], ["sobrenome", "o seu sobrenome"], ["email", "o seu e-mail"], ["telefone", "um telefone"], ["empresa", "a empresa"], ["estado", "o estado"]];

  form.addEventListener("submit", function (ev) {
    ev.preventDefault();
    if (value("website")) return; // robô preencheu o campo escondido
    for (var i = 0; i < REQUIRED.length; i++) {
      if (!value(REQUIRED[i][0])) { show("Informe " + REQUIRED[i][1] + ".", false); form.elements[REQUIRED[i][0]].focus(); return; }
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value("email"))) { show("Informe um e-mail válido.", false); form.elements.email.focus(); return; }

    if (form.dataset.mode === "mailto") {
      var lines = ["Pedido: " + TEXT[want][1], "Nome: " + value("nome") + " " + value("sobrenome"), "E-mail: " + value("email"),
        "Telefone: " + value("telefone"), "Empresa: " + value("empresa"), "Estado: " + value("estado"),
        "Quer novidades: " + (form.elements.marketing.checked ? "sim" : "não"), "Origem: " + value("origem")];
      location.href = "mailto:" + form.dataset.email + "?subject=" + encodeURIComponent("ProntoBackup: " + TEXT[want][1]) +
        "&body=" + encodeURIComponent(lines.join("\n"));
      show("Abrimos o seu programa de e-mail com a mensagem pronta. Se ele não abriu, escreva para " + form.dataset.email + ".", true);
      return;
    }
    var label = btn.textContent;
    btn.disabled = true;
    btn.textContent = "Enviando…";
    // Corpo urlencoded: o Apps Script (D-106) só lê os campos assim, e é um pedido
    // "simples" (sem consulta prévia de CORS). A resposta é JSON {ok: true|false}.
    fetch(form.action, { method: "POST", body: new URLSearchParams(new FormData(form)), headers: { Accept: "application/json" } })
      .then(function (res) {
        if (!res.ok) throw new Error(String(res.status));
        return res.json().catch(function () { return { ok: true }; });
      })
      .then(function (d) {
        if (d && d.ok === false) throw new Error(d.erro || "falha");
        location.href = form.dataset.next;
      })
      .catch(function () {
        btn.disabled = false;
        btn.textContent = label;
        show("Não conseguimos enviar agora. Tente de novo em instantes.", false);
      });
  });
})();
