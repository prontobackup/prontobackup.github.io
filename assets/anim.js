// Animações do site: itens aparecem ao rolar e os números do painel de exemplo
// contam ao abrir. Quem pediu menos movimento no sistema não vê animação; sem
// JavaScript, tudo aparece normalmente.
(function () {
  "use strict";
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce || !("IntersectionObserver" in window)) return;
  document.documentElement.classList.add("anim");

  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      e.target.classList.add("shown");
      io.unobserve(e.target);
    });
  }, { rootMargin: "0px 0px -8% 0px", threshold: 0.12 });
  var items = document.querySelectorAll(".reveal");
  items.forEach(function (el) {
    var sib = el.parentElement ? Array.prototype.indexOf.call(el.parentElement.children, el) : 0;
    el.style.setProperty("transition-delay", Math.min(sib, 5) * 70 + "ms");
    io.observe(el);
  });

  // "12 de 12", "62%", "há 2 h": conta só o primeiro número do texto.
  document.querySelectorAll("[data-count]").forEach(function (el) {
    var text = el.textContent, m = text.match(/\d+/);
    if (!m) return;
    var target = parseInt(m[0], 10), start = null, dur = 1100;
    function frame(t) {
      if (start === null) start = t;
      var k = Math.min(1, (t - start) / dur), v = Math.round(target * (1 - Math.pow(1 - k, 3)));
      el.textContent = text.replace(m[0], String(v));
      if (k < 1) requestAnimationFrame(frame);
    }
    el.textContent = text.replace(m[0], "0");
    setTimeout(function () { requestAnimationFrame(frame); }, 350);
  });
})();

// Vídeo "veja em ação" (U6): toca sozinho, mudo e em repetição; pausa fora da tela;
// quem pediu "reduzir movimento" vê a capa com o botão de play.
(function () {
  var v = document.getElementById("pb-video");
  if (!v) return;
  var box = v.parentNode, play = box.querySelector('[data-vid="play"]'), tog = box.querySelector('[data-vid="toggle"]'), full = box.querySelector('[data-vid="full"]');
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var wanted = !reduce;
  function sync() { tog.textContent = v.paused ? "Assistir" : "Pausar"; play.hidden = !v.paused || wanted; }
  function start() { wanted = true; var p = v.play(); if (p && p.catch) p.catch(function () { wanted = false; sync(); }); sync(); }
  function stop() { v.pause(); sync(); }
  if (reduce) { v.removeAttribute("autoplay"); v.pause(); }
  v.addEventListener("play", sync); v.addEventListener("pause", sync);
  play.addEventListener("click", start);
  tog.addEventListener("click", function () { if (v.paused) { start(); } else { wanted = false; stop(); } });
  full.addEventListener("click", function () {
    var el = box.requestFullscreen ? box : v;
    try { (el.requestFullscreen || el.webkitRequestFullscreen || v.webkitEnterFullscreen).call(el); } catch (e) {}
    if (v.paused) start();
  });
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (!e.isIntersecting) { if (!v.paused) { v.pause(); } } else if (wanted && v.paused) { start(); } });
    }, { threshold: 0.2 }).observe(v);
  }
  sync();
})();
