// Lista de espera da landing page de pré-lançamento (D-111). Valida, guarda a
// origem da visita (utm_*), envia ao Google Apps Script (D-106) e mostra a
// posição na lista. A resposta é JSON {ok, posicao?, erro?}.
(function () {
  "use strict";
  var form = document.getElementById("lista-form");
  if (!form) return;
  var msg = document.getElementById("lista-msg");
  var btn = document.getElementById("lista-btn");
  var params = new URLSearchParams(location.search);

  var origin = [];
  ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"].forEach(function (k) {
    var v = params.get(k);
    if (v) origin.push(k + "=" + v.slice(0, 80));
  });
  if (document.referrer && document.referrer.indexOf(location.host) < 0) origin.push("ref=" + document.referrer.slice(0, 120));
  form.elements.origem.value = origin.join("; ") || "site";
  form.elements.pagina.value = location.pathname;

  function show(text) {
    msg.textContent = text;
    msg.className = "form-msg err";
    msg.hidden = false;
  }
  function value(n) { return (form.elements[n] && form.elements[n].value || "").trim(); }

  form.addEventListener("submit", function (ev) {
    ev.preventDefault();
    if (value("website")) return; // robô preencheu o campo escondido
    if (value("nome").length < 2) { show("Informe o seu nome."); form.elements.nome.focus(); return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value("email"))) { show("Informe um e-mail válido."); form.elements.email.focus(); return; }
    if (value("whatsapp").replace(/\D/g, "").length < 10) { show("Informe o WhatsApp com DDD."); form.elements.whatsapp.focus(); return; }
    if (!form.elements.aviso.checked) { show("Marque a opção de receber o aviso: é por ela que mandamos o link do teste."); form.elements.aviso.focus(); return; }

    var label = btn.textContent;
    btn.disabled = true;
    btn.textContent = "Enviando…";
    // Corpo urlencoded: o Apps Script só lê os campos assim, e é um pedido
    // "simples" (sem consulta prévia de CORS).
    fetch(form.action, { method: "POST", body: new URLSearchParams(new FormData(form)), headers: { Accept: "application/json" } })
      .then(function (res) {
        if (!res.ok) throw new Error(String(res.status));
        return res.json();
      })
      .then(function (d) {
        if (!d || d.ok !== true) throw new Error((d && d.erro) || "falha");
        var pos = Number(d.posicao) || 0;
        var txt = "Cadastro recebido.";
        if (pos > 0 && pos <= 30) txt = "Você é o nº " + pos + " da lista: está entre os 30 primeiros e vai testar por 30 dias.";
        else if (pos > 30) txt = "Você é o nº " + pos + " da lista.";
        document.getElementById("lista-pos").textContent = txt;
        form.hidden = true;
        var ok = document.getElementById("lista-ok");
        ok.hidden = false;
        ok.focus();
      })
      .catch(function (err) {
        btn.disabled = false;
        btn.textContent = label;
        if (String(err && err.message) === "limite") show("Muitos cadastros neste momento. Tente de novo daqui a pouco.");
        else if (String(err && err.message) === "dados") show("Confira o nome e o WhatsApp com DDD.");
        else show("Não conseguimos enviar agora. Tente de novo em instantes.");
      });
  });
})();
