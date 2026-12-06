// Busca da central de ajuda: filtra os artigos no navegador (sem servidor),
// ignorando acentos e maiúsculas. Sem JavaScript, a lista completa continua visível.
(function () {
  "use strict";
  var data = [];
  try { data = JSON.parse(document.getElementById("help-index").textContent || "[]"); } catch (e) { return; }
  var root = (document.currentScript && document.currentScript.getAttribute("data-root")) || "/";
  var q = document.getElementById("q");
  var groups = document.getElementById("groups");
  var results = document.getElementById("results");
  var status = document.getElementById("q-status");
  if (!q || !groups || !results) return;

  function fold(s) {
    return (s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
  }
  var docs = data.map(function (a) {
    return { a: a, title: fold(a.Title), kw: fold((a.Keywords || []).join(" ")), text: fold(a.Summary) };
  });

  function el(tag, text, cls) {
    var e = document.createElement(tag);
    if (text) e.textContent = text;
    if (cls) e.className = cls;
    return e;
  }

  function run() {
    var words = fold(q.value).split(/\s+/).filter(function (w) { return w.length >= 3; });
    if (words.length === 0) {
      results.hidden = true;
      groups.hidden = false;
      status.textContent = "";
      return;
    }
    var hits = [];
    docs.forEach(function (d) {
      var n = 0;
      words.forEach(function (w) {
        if (d.title.indexOf(w) >= 0) n += 3;
        if (d.kw.indexOf(w) >= 0) n += 2;
        if (d.text.indexOf(w) >= 0) n += 1;
      });
      if (n > 0) hits.push({ d: d, n: n });
    });
    hits.sort(function (x, y) { return y.n - x.n; });
    results.textContent = "";
    var ul = el("ul", "", "help-list");
    hits.forEach(function (h) {
      var li = el("li");
      var a = el("a");
      a.href = root + "ajuda/" + h.d.a.ID + "/";
      a.appendChild(el("strong", h.d.a.Title));
      a.appendChild(el("span", h.d.a.Summary));
      li.appendChild(a);
      ul.appendChild(li);
    });
    results.appendChild(ul);
    results.hidden = false;
    groups.hidden = true;
    status.textContent = hits.length === 0
      ? "Nenhum artigo encontrado. Tente outras palavras ou fale com o suporte."
      : hits.length + (hits.length === 1 ? " artigo encontrado." : " artigos encontrados.");
  }
  q.addEventListener("input", run);
  var initial = new URLSearchParams(location.search).get("q");
  if (initial) { q.value = initial; run(); }
})();
