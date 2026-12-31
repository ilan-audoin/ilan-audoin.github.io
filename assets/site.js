(function () {
  var d = document, racine = d.documentElement;
  function $(s) { return d.querySelector(s); }

  // Thème clair ou sombre
  $("#theme").addEventListener("click", function () {
    var actuel = racine.dataset.theme || (matchMedia("(prefers-color-scheme:dark)").matches ? "dark" : "light");
    racine.dataset.theme = actuel === "dark" ? "light" : "dark";
    try { localStorage.setItem("theme", racine.dataset.theme); } catch (e) {}
  });

  // Menus
  var barre = $(".barre"), bouton = $("#ouvrir-menu"), autres = $(".autres"), bAutres = autres.querySelector("button");
  function menu(o) { barre.classList.toggle("ouverte", o); bouton.setAttribute("aria-expanded", o); }
  function sousMenu(o) { autres.classList.toggle("ouvert", o); bAutres.setAttribute("aria-expanded", o); }
  bouton.addEventListener("click", function () { menu(!barre.classList.contains("ouverte")); });
  bAutres.addEventListener("click", function () { sousMenu(!autres.classList.contains("ouvert")); });
  d.addEventListener("click", function (e) { if (!autres.contains(e.target)) sousMenu(false); if (!barre.contains(e.target)) menu(false); });
  d.addEventListener("keydown", function (e) {
    if (e.key !== "Escape") return;
    if (autres.classList.contains("ouvert")) { sousMenu(false); bAutres.focus(); }
    if (barre.classList.contains("ouverte")) { menu(false); bouton.focus(); }
  });

  // Recherche de documents
  var dlg = $("#recherche"), champ = $("#requete"), liste = $("#resultats");
  function nu(t) { return t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[’']/g, " "); }
  function chercher() {
    var mots = nu(champ.value).split(/\s+/).filter(Boolean);
    var r = (window.DOCUMENTS || []).filter(function (x) { var t = nu(x.t + " " + x.d); return mots.every(function (m) { return t.indexOf(m) >= 0; }); });
    liste.textContent = "";
    if (!r.length) { var p = d.createElement("p"); p.textContent = "Aucun document ne correspond à cette recherche."; liste.appendChild(p); }
    r.forEach(function (x) {
      var li = d.createElement("li"), a = d.createElement("a"), s = d.createElement("small");
      a.href = x.u; a.textContent = x.t; s.textContent = x.d; a.appendChild(s);
      if (/\.pdf$/.test(x.u)) { a.target = "_blank"; a.rel = "noopener"; }
      li.appendChild(a); liste.appendChild(li);
    });
  }
  $("#ouvrir-recherche").addEventListener("click", function () { champ.value = ""; chercher(); dlg.showModal(); champ.focus(); });
  champ.addEventListener("input", chercher);
  champ.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); var a = liste.querySelector("a"); if (a && champ.value) a.click(); } });
  dlg.addEventListener("click", function (e) { if (e.target === dlg) dlg.close(); });

  // Sommaire : section en cours de lecture
  var liens = [].slice.call(d.querySelectorAll(".sommaire a"));
  if (liens.length) {
    var sections = liens.map(function (a) { return d.getElementById(a.getAttribute("href").slice(1)); });
    var suivre = function () {
      var n = 0;
      sections.forEach(function (s, i) { if (s.getBoundingClientRect().top < innerHeight * .35) n = i; });
      if (innerHeight + scrollY >= racine.scrollHeight - 4) n = sections.length - 1;
      liens.forEach(function (a, i) { a.parentNode.classList.toggle("ici", i === n); });
    };
    addEventListener("scroll", suivre, { passive: true }); suivre();
  }

  // Vidéo chargée au clic
  d.querySelectorAll("[data-video]").forEach(function (b) {
    b.addEventListener("click", function () {
      var f = d.createElement("iframe");
      f.src = "https://www.youtube-nocookie.com/embed/" + b.dataset.video + "?autoplay=1&start=" + b.dataset.debut;
      f.title = "Vidéo du Congrès Junior Pluridisciplinaire"; f.allow = "autoplay; encrypted-media; fullscreen"; f.referrerPolicy = "strict-origin-when-cross-origin";
      b.replaceWith(f);
    });
  });

  // CV : filtres
  var filtres = d.querySelectorAll("[data-filtre]");
  function filtrer(v) {
    filtres.forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.filtre === v); });
    d.querySelectorAll(".cv-cat").forEach(function (s) { s.hidden = !!v && s.dataset.cat !== v; });
    d.querySelectorAll(".piste").forEach(function (s) { s.classList.toggle("estompe", !!v && s.dataset.cat !== v); });
  }
  filtres.forEach(function (b) { b.addEventListener("click", function () { filtrer(b.dataset.filtre); }); });
  d.querySelectorAll(".barre-cv").forEach(function (a) {
    a.addEventListener("click", function () {
      var c = a.closest(".piste").dataset.cat, f = $("[data-filtre][aria-pressed=true]").dataset.filtre;
      if (f && f !== c) filtrer("");
    });
  });
})();

// Défilement doux seulement après le chargement, pour que les liens vers une section arrivent directement
addEventListener("load",()=>setTimeout(()=>document.documentElement.classList.add("pret"),100));
