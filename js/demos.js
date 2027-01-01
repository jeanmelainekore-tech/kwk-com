/* Accueil : deux démonstrations à essayer (meubles sur mesure, vente en gros).
   Tout est un exemple : rien n'est envoyé, aucun service extérieur. */
(function () {
  "use strict";
  var racine = document.getElementById("demos"); if (!racine) return;
  var $ = function (s, r) { return (r || racine).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || racine).querySelectorAll(s)); };
  var ESP = "\u00a0", F = function (n) { return String(n).replace(/\B(?=(\d{3})+$)/g, ESP) + ESP + "F"; }, M = function (n) { return (n / 100).toFixed(2).replace(".", ",") + ESP + "m"; };
  var calme = matchMedia("(prefers-reduced-motion:reduce)"), etroit = matchMedia("(max-width:1060px)");

  /* ---------- données ---------- */
  var PIECES = { "": "Tout", cuisine: "Cuisine", sdb: "Salle de bain", dressing: "Chambre", tv: "Salon" };
  var TYPES = {
    cuisine: { l: [180, 480], h: [200, 280], s: 0.97, prix: 165000, ref: 230, opt: "Four encastré", oprix: 45000 },
    sdb: { l: [60, 240], h: [30, 60], s: 1.5, prix: 120000, ref: 45, opt: "Miroir", oprix: 35000 },
    dressing: { l: [120, 440], h: [180, 280], s: 1.02, prix: 130000, ref: 240, opt: "Portes", oprix: 90000 },
    tv: { l: [120, 400], h: [30, 70], s: 1.12, prix: 85000, ref: 48, opt: "Étagères au mur", oprix: 40000 }
  };
  var FINI = { chene: ["Chêne clair", "#D2A876", 1], noyer: ["Noyer", "#704A30", 1.12], blanc: ["Blanc", "#F7F5F0", 0.94], sauge: ["Vert sauge", "#7F9478", 1.05] };
  var MODELES = [
    ["cuisine", "Cuisine droite", "mb-cuisine-chene", 380, 230, "chene", 1], ["cuisine", "Cuisine à tiroirs", "mb-cuisine-sauge", 360, 230, "sauge", 0],
    ["sdb", "Meuble vasque suspendu", "mb-vasque-noyer", 120, 45, "noyer", 1], ["sdb", "Double vasque", "mb-vasque-blanc", 180, 50, "blanc", 1],
    ["dressing", "Dressing ouvert", "mb-dressing", 300, 240, "noyer", 0], ["dressing", "Armoire fermée", "mb-armoire", 220, 230, "chene", 1],
    ["tv", "Meuble TV long", "mb-tv-noyer", 280, 48, "noyer", 0], ["tv", "Meuble TV bas", "mb-tv-sauge", 240, 45, "sauge", 0]
  ];
  var RAYONS = { sacs: "Sacs", chaussures: "Chaussures", accessoires: "Accessoires" };
  var ARTICLES = [
    ["sacs", "Sac à main cognac", 35000, "sac-cognac"], ["sacs", "Bandoulière noire", 24000, "sac-noir"], ["sacs", "Demi-lune bordeaux", 26000, "sac-bordeaux"], ["sacs", "Pochette en wax", 12000, "sac-wax"],
    ["chaussures", "Sandales tressées", 9000, "ch-sandales"], ["chaussures", "Escarpins bordeaux", 22000, "ch-escarpins"], ["chaussures", "Baskets blanches", 20000, "ch-baskets"], ["chaussures", "Mocassins noirs", 18000, "ch-mocassins"],
    ["accessoires", "Foulard en wax", 5000, "ac-foulard"], ["accessoires", "Lunettes de soleil", 8000, "ac-lunettes"], ["accessoires", "Ceinture en cuir", 10000, "ac-ceinture"], ["accessoires", "Chapeau de paille", 7500, "ac-chapeau"]
  ];
  var BUDGETS = [["Tous les prix", 0, 1e9], ["Moins de 10" + ESP + "000" + ESP + "F", 0, 9999], ["De 10" + ESP + "000 à 20" + ESP + "000" + ESP + "F", 10000, 20000], ["Plus de 20" + ESP + "000" + ESP + "F", 20001, 1e9]];
  var PALIERS = [[6, 10, "Demi-gros"], [12, 20, "Gros"]];

  /* ---------- structure ---------- */
  var lecture = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M8 5.5v13l10.500-6.500z" fill="currentColor"/></svg>';
  var puces = function (nom, l, cle) { return '<div class="dm-f" role="group" aria-label="' + nom + '">' + l.map(function (x, i) { return '<button type="button" data-' + cle + '="' + x[0] + '" aria-pressed="' + !i + '">' + x[1] + "</button>"; }).join("") + "</div>"; };
  var avant = function (t, q) { return '<div class="dm-av"><h3>Avant</h3><p>' + t + "</p><ul>" + q.map(function (x) { return "<li>" + x + "</li>"; }).join("") + "</ul></div>"; };
  var tete = function (t) { return '<div class="dm-t"><h3>Après</h3><p>' + t + '</p><button type="button" class="dm-vg" data-visite>' + lecture + "<span>Voir la visite guidée</span></button></div>"; };
  racine.innerHTML =
    '<div class="dm-o" role="tablist" aria-label="Choisir une démonstration">' +
      '<button type="button" role="tab" id="dm-o0" aria-controls="dm-0" aria-selected="true"><b>Sacs et chaussures</b><span>En gros et en demi-gros</span></button>' +
      '<button type="button" role="tab" id="dm-o1" aria-controls="dm-1" aria-selected="false" tabindex="-1"><b>Meubles sur mesure</b><span>Un catalogue et un devis guidé</span></button></div>' +
    '<div role="tabpanel" id="dm-1" class="dm-p bois" aria-labelledby="dm-o1" hidden>' +
      avant("Vos photos sont éparpillées sur vos réseaux. Pour connaître un prix, le client vous écrit et il attend.", ["C’est combien, une cuisine ?", "Vous faites les salles de bain ?", "Envoyez vos modèles svp", "Mon mur fait 3 m 20"]) +
      '<div class="dm-ap">' + tete("Il choisit un modèle et il donne ses mesures. Le meuble se dessine devant lui, avec le prix.") +
      '<div class="dm-s"><div class="dm-g"><h4>Nos réalisations <em>Exemple</em></h4>' + puces("Pièce", Object.keys(PIECES).map(function (k) { return [k, PIECES[k]]; }), "piece") + '<ul class="mo"></ul></div>' +
      '<form class="dm-d" novalidate><div class="cq"></div>' +
      '<div class="pv"><h4></h4><p><small>Prix estimé</small><output></output></p></div>' +
      '<div class="rg"><label><span>Largeur</span><output></output><input type="range" step="5" data-l></label><label><span>Hauteur</span><output></output><input type="range" step="5" data-h></label></div>' +
      '<div class="fo"><fieldset><legend>Finition</legend><div>' + Object.keys(FINI).map(function (k) { return '<button type="button" data-fini="' + k + '"><i class="f-' + k + '"></i>' + FINI[k][0] + "</button>"; }).join("") + '</div></fieldset>' +
      '<label class="op"><input type="checkbox"><span></span></label></div>' +
      '<button type="submit" class="bt dm-e">Préparer ma demande</button></form></div></div></div>' +
    '<div role="tabpanel" id="dm-0" class="dm-p gros" aria-labelledby="dm-o0">' +
      avant("Les revendeuses vous écrivent une par une. Vous répétez les prix et le minimum toute la journée.", ["Le prix en gros svp", "C’est à partir de combien ?", "Il reste des baskets ?", "Je peux mélanger ?"]) +
      '<div class="dm-ap">' + tete("Chaque article est dans son rayon, avec son prix. La cliente compose son lot. Le prix de demi-gros, puis de gros, se calcule tout seul.") +
      '<div class="dm-s"><div class="dm-g"><h4>La boutique <em>Exemple</em></h4>' + puces("Rayon", [["", "Tout"]].concat(Object.keys(RAYONS).map(function (k) { return [k, RAYONS[k]]; })), "rayon") + puces("Prix", BUDGETS.map(function (b, i) { return [i, b[0]]; }), "budget") + '<div class="ry"></div></div>' +
      '<form class="dm-d" novalidate><h4>Votre lot <output class="nb"></output></h4><p class="lg" aria-live="polite"></p>' +
      '<div class="jg"><div><i></i></div><ol>' + PALIERS.map(function (p) { return "<li><b>" + p[2] + "</b>dès " + p[0] + " articles, −" + p[1] + ESP + "%</li>"; }).join("") + '</ol></div><ul class="lot"></ul>' +
      '<dl><div><dt>Au prix de détail</dt><dd></dd></div><div><dt>Remise</dt><dd></dd></div><div class="t"><dt>Total</dt><dd></dd></div></dl>' +
      '<button type="submit" class="bt dm-e">Préparer ma commande</button></form></div></div></div>' +
    '<div class="dm-st" hidden><p aria-live="polite"></p><button type="button" data-stop>Arrêter</button></div>' +
    '<dialog class="dm-m" aria-labelledby="dm-mt"><button type="button" class="x" aria-label="Fermer"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></button><h3 id="dm-mt">Ce que vous recevez sur WhatsApp</h3><pre></pre><p>C’est une démonstration, rien n’est envoyé.</p><a class="bt" target="_blank" rel="noopener">Je veux le même</a></dialog>';

  /* ---------- message ---------- */
  var boite = $(".dm-m");
  var montrer = function (texte, outil) {
    $("pre", boite).textContent = texte;
    $("a", boite).href = "https://wa.me/2250710387033?text=" + encodeURIComponent("Bonjour KWK-COM, j’ai essayé votre démonstration « " + outil + " ». Je voudrais le même outil pour mon activité.");
    boite.showModal();
  };
  boite.addEventListener("click", function (e) { if (e.target === boite || e.target.closest(".x")) boite.close(); });

  /* ---------- meubles ---------- */
  var A = $("#dm-1"), etat = {}, piece = "";
  var R = function (x, y, w, h, c, r, o) { return '<rect x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + Math.max(0, w).toFixed(1) + '" height="' + Math.max(0, h).toFixed(1) + '" rx="' + (r || 0) + '" fill="' + c + '"' + (o || "") + "/>"; };
  var T = function (d, w, c) { return '<path d="' + d + '" stroke="' + (c || "#2A211B") + '" stroke-width="' + (w || 2) + '" stroke-linecap="round" stroke-linejoin="round" fill="none"/>'; };
  var JOINT = ' stroke="#1D1511" stroke-opacity=".38"', teinte = function (f) { return f === "chene" || f === "noyer" ? "url(#b-" + f + ")" : FINI[f][1]; };
  var porte = function (x, y, w, h, f, p) { var c = f === "noyer" ? "#1E1410" : "#2F2823"; return R(x + 1, y + 1, w - 2, h - 2, teinte(f), 1.5, JOINT) + (p ? T(p === "h" ? "M" + (x + w / 2 - 9) + " " + (y + 9) + "h18" : "M" + (p === "g" ? x + 8 : x + w - 8) + " " + (y + h * (p === "g" || p === "d" ? 0.5 : 0) - Math.min(14, h / 4)) + "v" + Math.min(28, h / 2), 3, c) : ""); };
  var grain = function (id, a, b, c) { return '<pattern id="b-' + id + '" width="46" height="150" patternUnits="userSpaceOnUse"><rect width="46" height="150" fill="' + a + '"/><g fill="none" stroke-width="1.300"><path stroke="' + b + '" d="M5 0c3 40-3 80 1 150M19 0c-4 50 5 90 0 150M37 0c4 45-4 95 1 150"/><path stroke="' + c + '" d="M12 0c2 60-3 90 0 150M28 0c-3 40 4 100 0 150"/></g></pattern>'; };
  var vetements = ["#E9E2D5", "#8A9384", "#C9B79E", "#4C5257", "#EFEAE0", "#A08468", "#6E7A74"];

  var dessiner = function () {
    var t = etat.t, d = TYPES[t], s = d.s, sol = 334, l = etat.l * s, h = etat.h * s, x = 352 - l / 2, f = etat.f, o = "", y, i, n, w, X, haut = sol - h;
    o += '<defs>' + grain("chene", "#D2A876", "#C69A68", "#DDB787") + grain("noyer", "#704A30", "#623F28", "#7B5337") + '<linearGradient id="b-v" x2="1" y2="1"><stop stop-color="#E4ECEC"/><stop offset=".5" stop-color="#C6D3D4"/><stop offset="1" stop-color="#DDE7E6"/></linearGradient></defs>';
    o += R(0, 0, 640, sol, "#F3EDE1") + R(0, sol, 640, 76, "#E2D5C0") + R(0, sol - 6, 640, 6, "#FFFDF8");
    /* une personne de 1,70 m, pour voir la taille */
    o += '<g transform="translate(58 ' + sol + ") scale(" + s + ')" fill="#B9AC99"><circle cy="-158" r="11.500"/><path d="M-22-131q0-12 12-12h20q12 0 12 12l-3 48q0 4-4 4l-2 79h-11l-2-74-2 74h-11l-2-79q-4 0-4-4z"/></g>';
    if (t === "cuisine") {
      var bas = 90 * s, hh = (etat.h - 148) * s, fh = f === "sauge" ? "noyer" : f, plan = f === "sauge" || f === "blanc" ? "#DAD3C6" : "#2B2A2A"; n = Math.max(3, Math.round(etat.l / 60)); w = l / n; var four = Math.floor(n / 2);
      o += R(x, haut + hh, l, sol - bas - haut - hh, "#FBF8F1") + R(x - 1, haut, l + 2, hh, teinte(fh), 2);
      for (i = 0; i < n; i++) o += porte(x + i * w, haut, w, hh, fh) + T("M" + (x + i * w + (i % 2 ? 7 : w - 7)) + " " + (haut + hh - 18) + "v11", 3, fh === "noyer" ? "#1E1410" : "#2F2823");
      o += R(x + 3, sol - 9 * s, l - 6, 9 * s, "#2A2522");
      for (i = 0; i < n; i++) { X = x + i * w; y = sol - bas;
        if (i === four && etat.o) o += R(X + 1, y + 1, w - 2, bas - 9 * s, "#1F1E1E", 2) + R(X + 6, y + 18, w - 12, bas - 9 * s - 26, "#3A3A3B", 2) + T("M" + (X + 8) + " " + (y + 12) + "h" + (w - 16), 2.500, "#A9A6A0");
        else if (i === four + 1) for (var j = 0; j < 3; j++) o += porte(X, y + j * (bas - 9 * s) / 3, w, (bas - 9 * s) / 3, f, "h");
        else o += porte(X, y, w, bas - 9 * s, f) + T("M" + (X + (i % 2 ? 7 : w - 7)) + " " + (y + 12) + "v14", 3, f === "noyer" ? "#1E1410" : "#2F2823"); }
      o += R(x - 4, sol - bas - 7, l + 8, 8, plan, 1) + R(x + four * w + 6, sol - bas - 9, w - 12, 3, "#111", 1);
      o += T("M" + (x + w * 1.2) + " " + (sol - bas - 7) + "v-24q0-7 7-7t7 7v4", 3, "#8E8A83");
      o += R(x + l - 30, sol - bas - 20, 14, 13, "#C98B5E", 2) + T("M" + (x + l - 23) + " " + (sol - bas - 20) + "q-9-8-8-20M" + (x + l - 23) + " " + (sol - bas - 20) + "q0-12 2-24M" + (x + l - 23) + " " + (sol - bas - 20) + "q8-6 10-16", 3, "#5F7A55");
    } else if (t === "sdb") {
      var dbl = etat.l >= 150; y = sol - 86 * s; n = dbl ? Math.round(etat.l / 45) : Math.max(1, Math.round(etat.l / 120)); w = l / n;
      o += '<g stroke="#E6DDCB" stroke-width="1">' + [0, 1, 2, 3, 4, 5, 6, 7, 8].map(function (k) { return '<path d="M100 ' + (k * 36 + 10) + 'H612"/>'; }).join("") + "</g>";
      if (etat.o) o += dbl ? R(x + l * 0.06, 34, l * 0.88, 104, "url(#b-v)", 3, ' stroke="#2A211B" stroke-width="3"') : '<circle cx="' + (x + l / 2) + '" cy="100" r="' + Math.min(60, Math.max(38, l * 0.34)) + '" fill="url(#b-v)" stroke="#B08A4C" stroke-width="4"/>';
      for (i = 0; i < n; i++) o += dbl ? porte(x + i * w, y, w, h, f) : porte(x + i * w, y, w, h / 2, f) + porte(x + i * w, y + h / 2, w, h / 2, f);
      o += dbl ? R(x - 3, y - 7, l + 6, 8, f === "blanc" || f === "sauge" ? "url(#b-chene)" : "#F4F1EA", 1) : R(x - 2, y - 11, l + 4, 12, "#FFFFFF", 2, JOINT);
      (dbl ? [0.25, 0.75] : [0.5]).forEach(function (p) { X = x + l * p; if (dbl) o += '<path d="M' + (X - 32) + " " + (y - 25) + "h64q-2 18-16 18h-32q-14 0-16-18z\" fill=\"#fff\" stroke=\"#1D1511\" stroke-opacity=\".3\"/>"; var b = dbl ? y - 26 : y - 11; o += T("M" + X + " " + b + "v-22h" + 12, 3.500, "#8E8A83"); });
    } else if (t === "dressing") {
      n = Math.max(2, Math.round(etat.l / 58)); w = l / n; o += R(x - 2, haut - 2, l + 4, h + 2, teinte(f), 2, JOINT);
      for (i = 0; i < n; i++) { X = x + i * w;
        if (etat.o) { var blanc = f === "chene" && i > 0 && i < n - 1; o += porte(X, haut, w, h, blanc ? "blanc" : f, i % 2 ? "g" : "d"); continue; }
        o += R(X + 3, haut + 4, w - 6, h - 8, f === "blanc" ? "#E4DFD5" : f === "noyer" ? "#4A3122" : f === "sauge" ? "#61745B" : "#B58C5C", 1);
        o += R(X + 3, haut + h * 0.15, w - 6, 4, teinte(f)) + R(X + 9, haut + h * 0.05, w - 22, h * 0.1, "#DCCBB0", 2);
        if (i % 3 === 1) { for (var q = 1; q < 5; q++) o += R(X + 3, haut + h * (0.15 + q * 0.155), w - 6, 4, teinte(f)) + R(X + 8, haut + h * (0.15 + q * 0.155) - 11, w * 0.55, 11, vetements[(q + i) % 7], 2); }
        else { o += T("M" + (X + 5) + " " + (haut + h * 0.2) + "H" + (X + w - 5), 2.500, "#D9D2C6"); var v = Math.max(3, Math.floor((w - 16) / 10)); for (q = 0; q < v; q++) o += R(X + 9 + q * (w - 18) / v, haut + h * 0.205, (w - 18) / v - 1.500, h * (0.3 + (q * 7 % 4) * 0.025), vetements[(q + i * 2) % 7], 2.500); }
        for (q = 0; q < 2; q++) o += porte(X + 2, haut + h * (0.79 + q * 0.1), w - 4, h * 0.1, f, "h"); }
    } else {
      n = Math.max(2, Math.round(etat.l / 65)); w = l / n; haut = sol - h; var ew = Math.min(l * 0.56, 150 * s), eh = ew * 0.57, ey = Math.min(sol - 150 * s, haut - 22 - eh);
      o += R(x + l / 2 - ew / 2, ey, ew, eh, "#161616", 3) + T("M" + (x + l / 2 - ew * 0.1) + " " + (ey + eh - 8) + "L" + (x + l / 2 + ew * 0.28) + " " + (ey + 8), 12, "rgba(255,255,255,.05)");
      if (etat.o) [0, 1].forEach(function (k) { var ex = k ? x + l / 2 + ew / 2 + 14 : x + l / 2 - ew / 2 - 14 - l * 0.19, yy = ey + eh * (k ? 0.35 : 0.72), el = l * 0.19; o += R(ex, yy, el, 6, teinte(f === "sauge" ? "chene" : f), 1, JOINT) + R(ex + 6, yy - 24, 7, 24, "#A65D3F") + R(ex + 14, yy - 20, 6, 20, "#3F5A50") + R(ex + 21, yy - 22, 8, 22, "#D9C7A6"); });
      o += R(x + 6, sol - 6, l - 12, 6, "#2A2522"); for (i = 0; i < n; i++) o += porte(x + i * w, haut, w, h - 5, f);
      o += R(x - 2, haut - 4, l + 4, 6, teinte(f === "sauge" ? "chene" : f), 1) + R(x + 12, haut - 18, 16, 14, "#EDE6D8", 3, JOINT) + T("M" + (x + 20) + " " + (haut - 18) + "q-10-8-12-20m12 20q0-14 1-27m-1 27q9-8 13-18", 3, "#5F7A55");
    }
    /* cotes */
    var yb = t === "sdb" ? sol - 86 * s + h : sol, yh = yb - h;
    o += T("M" + x + " 358H" + (x + l) + "M" + x + " 352v12M" + (x + l) + " 352v12", 1.500) + '<text x="' + (x + l / 2) + '" y="386" text-anchor="middle">' + M(etat.l) + "</text>";
    o += T("M" + (x + l + 16) + " " + yh + "V" + yb + "M" + (x + l + 10) + " " + yh + "h12M" + (x + l + 10) + " " + yb + "h12", 1.500) + '<text transform="translate(' + (x + l + 41) + " " + Math.min(yh + h / 2, yb - 34) + ') rotate(-90)" text-anchor="middle">' + M(etat.h) + "</text>" + '<text class="pe" x="58" y="386" text-anchor="middle">1,70' + ESP + "m</text>";
    $(".cq", A).innerHTML = '<svg viewBox="0 0 640 400" role="img" aria-label="' + etat.nom + ", " + M(etat.l) + " de large et " + M(etat.h) + ' de haut">' + o + "</svg>";
  };
  var prix = function () { var d = TYPES[etat.t]; return Math.round(((etat.l / 100) * d.prix * (0.55 + 0.45 * etat.h / d.ref) * FINI[etat.f][2] + (etat.o ? d.oprix : 0)) / 5000) * 5000; };
  var fini = function () { return etat.t === "cuisine" && etat.f === "sauge" ? "Vert sauge et noyer" : FINI[etat.f][0]; };
  var devis = function () {
    var d = TYPES[etat.t], r = $$(".rg label", A); dessiner();
    $(".pv h4", A).textContent = etat.nom; $(".pv output", A).textContent = F(prix());
    [["l", 0], ["h", 1]].forEach(function (k) { var i = $("input", r[k[1]]); i.min = d[k[0]][0]; i.max = d[k[0]][1]; i.value = etat[k[0]]; i.style.setProperty("--p", (100 * (etat[k[0]] - d[k[0]][0]) / (d[k[0]][1] - d[k[0]][0])) + "%"); i.setAttribute("aria-valuetext", M(etat[k[0]])); $("output", r[k[1]]).textContent = M(etat[k[0]]); });
    $$("[data-fini]", A).forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.fini === etat.f); });
    $(".op span", A).textContent = d.opt; $(".op input", A).checked = !!etat.o;
    $$("[data-m]", A).forEach(function (b) { b.setAttribute("aria-pressed", +b.dataset.m === etat.m); });
  };
  var choisir = function (k) { var m = MODELES[k]; etat = { m: k, t: m[0], nom: m[1], l: m[3], h: m[4], f: m[5], o: m[6] }; devis(); };
  var modeles = function () {
    $(".mo", A).innerHTML = MODELES.map(function (m, k) { return piece && m[0] !== piece ? "" : '<li><button type="button" data-m="' + k + '" aria-pressed="' + (k === etat.m) + '"><img src="img/' + m[2] + '.jpg" alt="" width="372" height="208" loading="lazy"><b>' + m[1] + "</b></button></li>"; }).join("");
    $$("[data-piece]", A).forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.piece === piece); });
  };
  A.addEventListener("click", function (e) {
    var b = e.target.closest("button"); if (!b) return; var d = b.dataset;
    if ("piece" in d) { piece = d.piece; modeles(); }
    else if (d.m) { choisir(+d.m); if (etroit.matches && e.isTrusted) $(".dm-d", A).scrollIntoView({ behavior: calme.matches ? "auto" : "smooth", block: "start" }); }
    else if (d.fini) { etat.f = d.fini; devis(); }
  });
  $("[data-l]", A).addEventListener("input", function () { etat.l = +this.value; devis(); });
  $("[data-h]", A).addEventListener("input", function () { etat.h = +this.value; devis(); });
  $(".op input", A).addEventListener("change", function () { etat.o = this.checked ? 1 : 0; devis(); });
  $("form", A).addEventListener("submit", function (e) { e.preventDefault();
    montrer("Bonjour, je voudrais un devis.\n\nModèle : " + etat.nom + "\nLargeur : " + M(etat.l) + "\nHauteur : " + M(etat.h) + "\nFinition : " + fini().toLowerCase() + "\n" + TYPES[etat.t].opt + " : " + (etat.o ? "oui" : "non") + "\nPrix estimé : " + F(prix()) + "\n\nJe peux vous envoyer une photo de la pièce.", "Meubles sur mesure"); });
  choisir(0); modeles();

  /* ---------- vente en gros ---------- */
  var B = $("#dm-0"), lot = { 0: 2, 6: 2 }, rayon = "", budget = 0;
  var unite = function (a, n) { return n + ESP + (a[0] === "chaussures" ? "paire" : "pièce") + (n > 1 ? "s" : ""); };
  var compte = function () { return Object.keys(lot).reduce(function (s, k) { return s + lot[k]; }, 0); };
  var remise = function (n) { return PALIERS.reduce(function (r, p) { return n >= p[0] ? p[1] : r; }, 0); };
  var calcul = function () { var d = Object.keys(lot).reduce(function (s, k) { return s + lot[k] * ARTICLES[k][2]; }, 0), r = Math.round(d * remise(compte()) / 100); return { d: d, r: r, t: d - r }; };
  var rayons = function () {
    var b = BUDGETS[budget], h = Object.keys(RAYONS).map(function (r) {
      var l = ARTICLES.map(function (a, k) { return a[0] !== r || (rayon && rayon !== r) || a[2] < b[1] || a[2] > b[2] ? "" : '<li><img src="img/' + a[3] + '.jpg?v=3" alt="" width="341" height="341" loading="lazy"><b>' + a[1] + '</b><span class="pz" data-px="' + k + '"></span><div class="pm"><button type="button" data-moins="' + k + '" aria-label="Un de moins, ' + a[1] + '">−</button><output data-q="' + k + '"></output><button type="button" data-plus="' + k + '" aria-label="Un de plus, ' + a[1] + '">+</button></div></li>'; }).join("");
      return l ? "<section><h5>" + RAYONS[r] + "</h5><ul>" + l + "</ul></section>" : "";
    }).join("");
    $(".ry", B).innerHTML = h || '<p class="vide">Aucun article à ce prix dans ce rayon.</p>';
    $$("[data-rayon]", B).forEach(function (x) { x.setAttribute("aria-pressed", x.dataset.rayon === rayon); });
    $$("[data-budget]", B).forEach(function (x) { x.setAttribute("aria-pressed", +x.dataset.budget === budget); });
    compter();
  };
  var compter = function () {
    var n = compte(), c = calcul(), r = remise(n), suite = PALIERS.filter(function (p) { return n < p[0]; })[0], dd = $$("dd", B);
    $$("[data-q]", B).forEach(function (x) { var k = x.dataset.q, q = lot[k] || 0; x.textContent = q ? unite(ARTICLES[k], q) : "0"; x.closest("li").classList.toggle("on", q > 0); });
    $$("[data-px]", B).forEach(function (x) { var p = ARTICLES[x.dataset.px][2]; x.innerHTML = r ? F(Math.round(p * (100 - r) / 100)) + " <s>" + F(p) + "</s>" : F(p); });
    $(".nb", B).textContent = n + (n > 1 ? " articles" : " article");
    $(".lg", B).textContent = !n ? "Ajoutez des articles pour commencer." : suite ? "Encore " + (suite[0] - n) + " article" + (suite[0] - n > 1 ? "s" : "") + " pour le prix de " + suite[2].toLowerCase() + "." : "Vous êtes au prix de gros.";
    var pos = Math.min(1, n / 12);
    $(".jg i", B).style.transform = "scaleX(" + pos + ")"; $$(".jg li", B).forEach(function (x, i) { x.classList.toggle("on", n >= PALIERS[i][0]); });
    $(".lot", B).innerHTML = Object.keys(lot).filter(function (k) { return lot[k]; }).map(function (k) { return '<li><img src="img/' + ARTICLES[k][3] + '.jpg?v=3" alt="" width="44" height="44"><span>' + ARTICLES[k][1] + "</span><b>" + unite(ARTICLES[k], lot[k]) + "</b></li>"; }).join("");
    dd[0].textContent = F(c.d); dd[1].textContent = r ? "−" + F(c.r) : "0" + ESP + "F"; dd[2].textContent = F(c.t);
    $(".t dt", B).textContent = n >= 12 ? "Votre prix de gros" : r ? "Votre prix de demi-gros" : "Total"; $(".dm-e", B).disabled = !n;
  };
  var ajouter = function (k, q) { lot[k] = Math.max(0, (lot[k] || 0) + q); compter(); };
  B.addEventListener("click", function (e) { var b = e.target.closest("button"); if (!b) return; var d = b.dataset;
    if ("rayon" in d) { rayon = d.rayon; rayons(); } else if ("budget" in d) { budget = +d.budget; rayons(); } else if (d.plus) ajouter(d.plus, 1); else if (d.moins) ajouter(d.moins, -1); });
  $("form", B).addEventListener("submit", function (e) { e.preventDefault(); var c = calcul(), n = compte(), r = remise(n);
    montrer("Bonjour, je voudrais commander :\n\n" + Object.keys(lot).filter(function (k) { return lot[k]; }).map(function (k) { return "• " + ARTICLES[k][1] + ", " + unite(ARTICLES[k], lot[k]); }).join("\n") + "\n\nEn tout : " + n + (n > 1 ? " articles" : " article") + (r ? "\nRemise de " + (n >= 12 ? "gros" : "demi-gros") + " : " + r + ESP + "%" : "") + "\nTotal : " + F(c.t) + "\n\nVous pouvez me confirmer le stock et la livraison ?", "Sacs et chaussures en gros"); });

  /* ---------- visite guidée ---------- */
  var visite = 0, sous = $(".dm-st");
  var pause = function (ms, v) { return new Promise(function (ok, non) { setTimeout(function () { v === visite ? ok() : non(); }, ms); }); };
  var suivre = true, libre = function () { suivre = false; };
  var viser = function (el) { $$(".vu").forEach(function (x) { x.classList.remove("vu"); }); if (!el) return; el.classList.add("vu"); var r = el.getBoundingClientRect(); if (suivre && (r.top < 90 || r.bottom > innerHeight - 90)) el.scrollIntoView({ behavior: calme.matches ? "auto" : "smooth", block: "center", inline: "center" }); };
  var glisser = function (cle, fin, v) { return new Promise(function (ok, non) { var d = etat[cle], t0 = performance.now(), T0 = calme.matches ? 1 : 1500; (function pas(t) { if (v !== visite) return non(); var p = Math.min(1, Math.max(0, (t - t0) / T0)); p = p < 0.5 ? 2 * p * p : 1 - Math.pow(2 - 2 * p, 2) / 2; etat[cle] = Math.round((d + (fin - d) * p) / 5) * 5; devis(); p < 1 ? requestAnimationFrame(pas) : ok(); })(t0); }); };
  var arreter = function () { if (!visite) return; visite = 0; viser(); $$("[data-visite]").forEach(function (b) { $("span", b).textContent = "Voir la visite guidée"; }); sous.hidden = true; removeEventListener("wheel", libre); removeEventListener("touchmove", libre); compter(); };
  var dire = function (p, t) { sous.hidden = false; $("p", sous).textContent = t; };
  var guide = async function (p, b) {
    var v = visite = Date.now(); $("span", b).textContent = "Arrêter la visite";
    suivre = true; addEventListener("wheel", libre, { passive: true }); addEventListener("touchmove", libre, { passive: true });
    try {
      if (p === A) {
        piece = ""; modeles(); choisir(0); dire(A, "1. Il choisit un modèle."); viser($('[data-m="1"]', A)); await pause(1300, v); choisir(1); viser($(".cq", A)); await pause(1500, v);
        dire(A, "2. Il donne la largeur de son mur."); viser($$(".rg label", A)[0]); await pause(700, v); await glisser("l", 450, v); await pause(500, v);
        dire(A, "3. Il règle la hauteur."); viser($$(".rg label", A)[1]); await pause(500, v); await glisser("h", 260, v); await pause(500, v);
        dire(A, "4. Il choisit le bois. Le prix suit."); viser($(".fo", A)); await pause(900, v); etat.f = "noyer"; devis(); await pause(1100, v); etat.o = 1; devis(); viser($(".pv", A)); await pause(1700, v);
        dire(A, "5. Il envoie. Vous recevez tout sur WhatsApp."); viser($(".dm-e", A)); await pause(1900, v);
      } else {
        lot = {}; rayon = ""; budget = 0; rayons(); dire(B, "1. Elle choisit ses articles."); var l = [0, 6, 6, 3, 10], i;
        for (i = 0; i < l.length; i++) { viser($('[data-plus="' + l[i] + '"]', B).closest("li")); await pause(500, v); ajouter(l[i], 1); await pause(450, v); }
        dire(B, "2. À 6 articles, elle passe au demi-gros."); viser($(".jg", B)); await pause(900, v); ajouter(5, 1); await pause(1900, v);
        dire(B, "3. À 12 articles, elle a le prix de gros."); for (i = 0; i < 6; i++) { ajouter([4, 7, 8, 4, 7, 8][i], 1); await pause(330, v); } await pause(1500, v);
        dire(B, "4. Elle envoie. Vous recevez la commande complète."); viser($(".dm-e", B)); await pause(1900, v);
      }
    } catch (x) { return; }
    var z = $(".dm-e", p).getBoundingClientRect(); arreter(); if (z.bottom > 0 && z.top < innerHeight) $("form", p).requestSubmit();
  };
  racine.addEventListener("click", function (e) { if (e.target.closest("[data-stop]")) return arreter(); var b = e.target.closest("[data-visite]"); if (!b) return; if (visite) arreter(); else guide(b.closest(".dm-p"), b); });
  racine.addEventListener("pointerdown", function (e) { if (visite && !e.target.closest("[data-visite]") && e.target.closest("button,input")) arreter(); }, true);
  racine.addEventListener("keydown", function (e) { if (visite && (e.key === "Escape" || e.target.closest("input"))) arreter(); });
  rayons();

  /* ---------- onglets ---------- */
  var onglets = $$('[role="tab"]');
  var ouvrir = function (i, suivre) { arreter(); onglets.forEach(function (o, k) { o.setAttribute("aria-selected", k === i); o.tabIndex = k === i ? 0 : -1; $("#dm-" + k).hidden = k !== i; }); if (suivre) onglets[i].focus(); };
  onglets.forEach(function (o, i) { o.addEventListener("click", function () { ouvrir(i); }); o.addEventListener("keydown", function (e) { if (e.key === "ArrowRight" || e.key === "ArrowLeft") { e.preventDefault(); ouvrir(1 - i, 1); } }); });
})();
