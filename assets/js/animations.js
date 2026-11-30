/* ==========================================================================
   animations.js — Reveal-on-scroll
   - Le masquage n'existe que lorsque ce script tourne (classe .anim-ready) :
     sans JavaScript, tout le contenu reste visible.
   - Ce qui est déjà à l'écran au chargement s'affiche tout de suite, sans fondu.
   - En défilant normalement, un bloc qui entre par le bas de l'écran apparaît en fondu.
   - S'il arrive directement au milieu de l'écran (défilement rapide, saut, capture
     d'écran pleine page), il s'affiche d'un coup : jamais de carte vide ou à moitié affichée.
   - Arrivée par une ancre (#btp, #logistique…) : la section visée s'affiche aussitôt.
   - Impression : tout s'affiche.
   ========================================================================== */
(function () {
  "use strict";

  var targets = Array.prototype.slice.call(document.querySelectorAll("[data-animate]"));
  if (!targets.length) return;

  var prefersReduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (prefersReduced || !("IntersectionObserver" in window)) return; // rien n'est masqué

  var root = document.documentElement;
  var io = null;

  function show(el) {
    el.classList.add("is-visible");
    if (io) io.unobserve(el);
  }

  // 1. Ce qui est visible (ou au-dessus) au chargement : affiché avant d'activer le masquage, donc sans clignotement.
  var limit = window.innerHeight * 1.15;
  targets.forEach(function (el) {
    if (el.getBoundingClientRect().top < limit) el.classList.add("is-visible");
  });

  // Affichage immédiat, sans fondu (le bloc est déjà en plein écran quand on le découvre).
  function showNow(el) {
    el.style.transition = "none";
    show(el);
    void el.offsetHeight; // applique l'état visible avant de rendre la transition
    window.requestAnimationFrame(function () { el.style.transition = ""; });
  }

  // 2. Le reste : fondu s'il entre par le bas de l'écran, affichage immédiat sinon.
  io = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;
      if (entry.boundingClientRect.top < window.innerHeight * 0.92) showNow(entry.target);
      else show(entry.target);
    });
  }, { threshold: 0 });
  targets.forEach(function (el) {
    if (!el.classList.contains("is-visible")) io.observe(el);
  });
  root.classList.add("anim-ready");

  // 3. Section visée par une ancre : affichée tout de suite (chargement et changement d'ancre).
  function revealHash() {
    var id = decodeURIComponent((location.hash || "").slice(1));
    var target = id && document.getElementById(id);
    if (!target) return;
    var scope = target.closest("section") || target;
    if (scope.hasAttribute("data-animate")) showNow(scope);
    Array.prototype.forEach.call(scope.querySelectorAll("[data-animate]"), showNow);
  }
  revealHash();
  window.addEventListener("hashchange", revealHash);

  // 4. Impression : tout le contenu.
  window.addEventListener("beforeprint", function () { targets.forEach(show); });
})();
