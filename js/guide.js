/* KWK-COM, assistant du site : un petit personnage qui se promène, propose son aide et mène à WhatsApp.
   Réponses préparées, aucun service extérieur. Les prix sont lus dans la page, jamais recopiés ici.
   Sans JavaScript, le bouton WhatsApp d’origine (.wab) reste en place. */
(function () {
  var d = document, w = window, vieux = d.querySelector(".wab");
  if (!vieux || !w.OFFRE && typeof OFFRE === "undefined") return;
  var TEL = OFFRE.tel;
  var calme = w.matchMedia && matchMedia("(prefers-reduced-motion:reduce)").matches;
  var garde = function (k, v) { try { if (v === undefined) return sessionStorage.getItem(k); sessionStorage.setItem(k, v); } catch (x) { return null; } };
  var lienWa = function (t) { return "https://wa.me/" + TEL + "?text=" + encodeURIComponent(t); };
  var el = function (b, c, t) { var x = d.createElement(b); if (c) x.className = c; if (t) x.textContent = t; return x; };
  var simple = function (t) { return t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[’`]/g, "'").replace(/\s+/g, " ").trim(); };
  var vue = function () { var v = [].filter.call(d.querySelectorAll("[data-vue]"), function (x) { return !x.hidden; })[0]; return v ? v.getAttribute("data-vue") : "accueil"; };

  /* ── le personnage ── */
  var g = el("div", "guide");
  g.innerHTML = '<div class="g-bulle" hidden><button type="button" class="g-dit"></button><button type="button" class="g-non" aria-label="Fermer le message"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button></div>' +
    '<button type="button" class="g-perso" aria-haspopup="dialog" aria-expanded="false" aria-controls="g-panneau" aria-label="Ouvrir l’assistant KWK-COM"><svg viewBox="0 0 96 104" aria-hidden="true"><defs>' +
    '<radialGradient id="g-c" cx=".34" cy=".2" r=".95"><stop offset="0" stop-color="#fff"/><stop offset=".55" stop-color="#DCE5FF"/><stop offset="1" stop-color="#7F9BEF"/></radialGradient>' +
    '<linearGradient id="g-v" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1B2C78"/><stop offset="1" stop-color="#080C1B"/></linearGradient></defs>' +
    '<ellipse class="g-ombre" cx="48" cy="99" rx="21" ry="3.6"/><g class="g-corps">' +
    '<path d="M48 17V9" stroke="#AFC1F7" stroke-width="3.4" stroke-linecap="round"/><circle class="g-led" cx="48" cy="7" r="4.6"/>' +
    '<path class="g-bras g-bg" d="M17 63q-9 4-8 13" /><path class="g-bras g-bd" d="M79 63q9 4 8 13" />' +
    '<path d="M31 70h34q3 19-17 19T31 70Z" fill="url(#g-c)"/><path d="M48 75.500l1.700 3.600 3.600 1.700-3.600 1.700L48 86l-1.700-3.500-3.600-1.700 3.600-1.700Z" fill="#2F4BE0"/>' +
    '<rect x="11" y="16" width="74" height="56" rx="27" fill="url(#g-c)"/><rect x="19" y="25" width="58" height="38" rx="18" fill="url(#g-v)"/><path d="M28 32q6-4 14-4" stroke="#fff" stroke-opacity=".35" stroke-width="2.600" stroke-linecap="round" fill="none"/>' +
    '<g class="g-yeux"><rect x="33.500" y="37" width="8" height="13" rx="4"/><rect x="54.500" y="37" width="8" height="13" rx="4"/></g><path class="g-bouche" d="M43.500 54.500q4.500 3.600 9 0"/></g></svg></button>';
  var p = el("section", "g-panneau"); p.id = "g-panneau"; p.hidden = true; p.setAttribute("role", "dialog"); p.setAttribute("aria-label", "Assistant KWK-COM");
  p.innerHTML = '<header><div><b>Assistant KWK-COM</b><small>Réponses automatiques</small></div><button type="button" class="g-ferme" aria-label="Fermer l’assistant"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button></header>' +
    '<div class="g-fil" role="log" aria-live="polite" tabindex="0" aria-label="Conversation"></div><div class="g-choix"></div>' +
    '<form><input type="text" maxlength="300" autocomplete="off" aria-label="Votre message" placeholder="Écrivez votre question"><button type="submit" aria-label="Envoyer"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></button></form>' +
    '<footer><a class="g-wa" target="_blank" rel="noopener">Écrire sur WhatsApp</a><button type="button" class="g-pause" aria-pressed="false">Rester en place</button></footer>';
  d.body.appendChild(g); d.body.appendChild(p); vieux.hidden = true; vieux.style.display = "none";
  var q = function (s, r) { return (r || p).querySelector(s); };
  var bulle = q(".g-bulle", g), dit = q(".g-dit", g), perso = q(".g-perso", g), yeux = q(".g-yeux", g), fil = q(".g-fil"), choix = q(".g-choix"), form = q("form"), champ = q("input"), wa = q(".g-wa"), pause = q(".g-pause");

  /* ── déplacements ── */
  var x = 0, y = 0, fixe = calme || garde("g-fixe") === "1", survol = false, saisie = false, tDep, tFin, tScroll;
  var taille = function () { return { l: perso.offsetWidth, h: perso.offsetHeight }; };
  var L = function () { return d.documentElement.clientWidth; }, H = function () { return w.innerHeight; };
  function pose(nx, ny, sec) {
    var t = taille(), dx = nx - x;
    x = Math.max(8, Math.min(nx, L() - t.l - 8)); y = Math.max(8, Math.min(ny, H() - t.h - 8));
    var duree = sec === 0 || calme ? 0 : Math.max(.7, Math.min(3.4, Math.hypot(dx, ny - (g._y || ny)) / 260));
    g._y = y; g.style.transitionDuration = duree + "s"; g.style.transform = "translate3d(" + x + "px," + y + "px,0)";
    g.classList.toggle("droite", x + t.l / 2 > L() / 2); g.classList.toggle("bas", y > 210);
    g.style.setProperty("--p", duree ? Math.max(-9, Math.min(9, dx / 22)) + "deg" : "0deg");
    clearTimeout(tFin); tFin = setTimeout(function () { g.style.setProperty("--p", "0deg"); }, duree * 780);
  }
  var maison = function () { var t = taille(), m = L() > 900 ? 22 : 12; return [L() - t.l - m, H() - t.h - m]; };
  /* ce que le personnage cacherait à cet endroit : un bouton coûte cher, un texte un peu, le vide rien */
  function gene(px, py) {
    var t = taille(), n = 0; g.style.visibility = "hidden";
    [[.5, .5], [.12, .15], [.88, .15], [.12, .9], [.88, .9], [.5, .1], [.5, .95]].forEach(function (c) {
      var e = d.elementFromPoint(px + t.l * c[0], py + t.h * c[1]); if (!e) return;
      if (e.closest("a,button,input,select,textarea,label,summary")) n += 100;
      else if (e.closest("h1,h2,h3,h4,p,li,dt,dd,figure,blockquote,b,span,small")) n += 2;
    });
    g.style.visibility = ""; return n;
  }
  function promene() {
    if (fixe || survol || saisie || !p.hidden || d.hidden) return;
    var t = taille(), m = L() > 900 ? 22 : 10, bas = H() - t.h - m, l = [], i;
    for (i = 0; i < 7; i++) l.push([m + (L() - t.l - 2 * m) * i / 6, bas]);
    for (i = 1; i < 4; i++) { var h = 96 + (bas - 96) * i / 4; l.push([m, h], [L() - t.l - m, h]); }
    l = l.filter(function (c) { return Math.hypot(c[0] - x, c[1] - y) > 90; }).map(function (c) { return { c: c, n: gene(c[0], c[1]) + Math.random() }; });
    /* sur téléphone, il ne monte sur les côtés que si la place est vide */
    if (L() <= 900) l = l.filter(function (o) { return o.c[1] === bas || o.n < 1; });
    l = l.sort(function (a, b) { return a.n - b.n; });
    if (!l.length || l[0].n >= 100) { var k = maison(); return pose(k[0], k[1]); }
    var bons = l.filter(function (o) { return o.n < Math.floor(l[0].n) + 2 && o.n < 100; }), c = bons[Math.floor(Math.random() * bons.length)].c;
    pose(c[0], c[1]);
  }
  function rythme() { clearInterval(tDep); if (!fixe) tDep = setInterval(function () { if (bulle.hidden) promene(); }, 7500); }

  /* le regard suit la souris, et cligne */
  if (!calme) {
    d.addEventListener("pointermove", function (e) {
      if (e.pointerType === "touch") return;
      var r = perso.getBoundingClientRect(), a = e.clientX - r.left - r.width / 2, b = e.clientY - r.top - r.height / 2, n = Math.hypot(a, b) || 1, f = Math.min(1, n / 160);
      yeux.style.transform = "translate(" + (a / n * 5 * f).toFixed(1) + "px," + (b / n * 3.5 * f).toFixed(1) + "px)";
    }, { passive: true });
  }
  g.addEventListener("pointerenter", function () { survol = true; }); g.addEventListener("pointerleave", function () { survol = false; });
  g.addEventListener("focusin", function () { survol = true; }); g.addEventListener("focusout", function () { survol = false; });
  d.addEventListener("focusin", function (e) { if (p.contains(e.target) || !e.target.matches || !e.target.matches("input:not([type=radio]):not([type=checkbox]),textarea,select")) return; saisie = true; g.classList.add("discret"); cache(); });
  d.addEventListener("focusout", function () { saisie = false; g.classList.remove("discret"); });
  addEventListener("scroll", function () { clearTimeout(tScroll); tScroll = setTimeout(function () { if (p.hidden && bulle.hidden && !fixe && gene(x, y) >= 100) promene(); }, 900); }, { passive: true });
  addEventListener("resize", function () { if (p.hidden) { var k = maison(); pose(k[0], k[1], 0); } else assis(); });

  /* ── la bulle ── */
  var PHRASES = {
    accueil: "Bonjour ! Je peux faire quelque chose pour vous ?", services: "Je vous aide à choisir un service ?", forfaits: "Vous hésitez entre deux offres ?",
    realisations: "Vous voulez un site comme ceux-ci ?", audit: "Une question sur le diagnostic ?", "a-propos": "Vous voulez en savoir plus sur nous ?", contact: "Je prépare votre message avec vous ?"
  }, dites = {}, tB, tB2;
  function cache() { bulle.hidden = true; clearTimeout(tB2); g.classList.remove("salue"); }
  function parle(delai) {
    clearTimeout(tB);
    tB = setTimeout(function () {
      var v = vue(); if (!p.hidden || saisie || dites[v] || !PHRASES[v] || garde("g-muet") === "1") return;
      dites[v] = 1; dit.textContent = PHRASES[v]; bulle.hidden = false; g.classList.add("salue");
      tB2 = setTimeout(function () { if (survol) { tB2 = setTimeout(cache, 5000); return; } cache(); }, L() > 900 ? 11000 : 7500);
    }, delai);
  }
  q(".g-non", g).onclick = function () { garde("g-muet", "1"); cache(); perso.focus({ preventScroll: true }); };

  /* ── prix lus dans la page ── */
  function prix(zone, libelle) {
    var r = d.querySelector(zone), mieux = null, court = 1e9; if (!r) return "";
    [].forEach.call(r.querySelectorAll("data"), function (c) {
      var a = c, n = 0; while (a && a !== r && a.textContent.indexOf(libelle) < 0) { a = a.parentElement; n++; }
      if (a && a !== r && a.textContent.length < court) { court = a.textContent.length; mieux = c; }
    });
    return mieux ? mieux.textContent.replace(/\s+/g, " ").trim() : "";
  }
  var des = function (z, l, avant) { var v = prix(z, l); return v ? avant + v + " hors taxes" : ""; };

  /* ── réponses ── */
  var CH = { projet: "Démarrer mon projet", offres: "Voir les prix", choisir: "Quelle offre choisir ?", ex: "Voir vos réalisations", eq: "Parler à quelqu’un" };
  var SUITE = [CH.projet, CH.offres, CH.eq];
  var REGLES = [
    [/(es|etes)([- ](tu|vous))? (une? )?(vraie? )?(ia|robot|humain|intelligence)|qui (es|etes)|ton nom|intelligence artificielle \?/, function () { return ["Je suis l’assistant du site. Mes réponses sont préparées par l’agence, et une personne de l’équipe prend la suite sur WhatsApp."]; }],
    [/quelle offre|choisir|hesit|conseil|difference/, function () { return ["Tout est à créer ? Commencez par le Lancement. Vous avez déjà un site et des pages ? Présence les fait vivre chaque mois. Croissance ajoute la publicité, l’assistance IA et les appels de relance.", ["Comparer les offres", "#forfaits"]]; }],
    [/horaire|ouvert|ferme|quelle heure/, function () { return ["Nous sommes joignables du lundi au vendredi, de 8 h à 19 h. Vous pouvez laisser un message à toute heure."]; }],
    [/delai|combien de temps|quand|rapid|urgent/, function () { return ["Le Lancement est prêt 3 à 4 semaines après réception de vos éléments. Pour le reste, le devis précise le délai."]; }],
    [/refaire|refonte|ancien site|deja un site|moderniser/, function () { return ["Oui, nous refaisons votre site : nouveau design, lisible sur téléphone, avec vos textes et photos utiles repris." + des("#composer", "Refonte de votre site", " À partir de ") + ".", ["Voir la refonte", "#refonte"]]; }],
    [/boutique|vendre|e-?commerce|produits|panier/, function () { return ["Nous ajoutons une boutique à votre site, jusqu’à 25 produits. Vos clients commandent en ligne et paient à la livraison." + des("#composer", "Boutique ajoutée à votre site", " À partir de ") + ".", ["Voir la boutique", "#refonte"]]; }],
    [/whatsapp|chatbot|assistance ia|\bia\b|automatis|repondre a mes clients/, function () { return ["Trois niveaux possibles : WhatsApp Business simple, WhatsApp automatisé avec un menu, ou l’assistance IA qui comprend la question du client. Vous pouvez les essayer ici.", ["Essayer les démonstrations", "#essai"]]; }],
    [/reseau|facebook|instagram|tiktok|linkedin|youtube|publication|community/, function () { return ["Nous créons vos pages, puis nous publions pour vous : de 12 à 30 publications par mois. Vous validez le calendrier." + des("#forfaits", "12 publications par mois", " La gestion commence à ") + " par mois.", ["Voir ce service", "#communication"]]; }],
    [/video|montage|tournage|film|publicit|\bpub\b|sponsor|ads/, function () { return ["Nous réalisons des vidéos courtes et des vidéos publicitaires, et nous gérons vos campagnes sur Facebook, Instagram et Google. Le budget publicitaire se paie à part.", ["Voir ce service", "#communication"]]; }],
    [/logo|identite|charte|couleur|carte de visite/, function () { return ["Nous créons votre logo, vos couleurs, vos polices et vos modèles. C’est compris dans le Lancement." + des("#composer", "Logo et identité visuelle", " Seul, à partir de ") + ".", ["Voir le Lancement", "#lancement-detail"]]; }],
    [/blog|google|referencement|seo|maps/, function () { return ["Un blog répond aux questions que vos clients posent à Google, et la fiche Google vous fait apparaître sur Maps.", ["Voir ce service", "#blogs"]]; }],
    [/appartien|proprietaire|a qui (est|sont)/, function () { return ["Tout est à vous : le site, les comptes et le nom de domaine sont à votre nom."]; }],
    [/site|web|page internet/, function () { return ["Un site de 5 pages, pensé d’abord pour le téléphone, qui amène vos clients à vous écrire." + des("#composer", "Site neuf", " À partir de ") + ".", ["Voir les sites", "#sites"]]; }],
    [/prix|tarif|combien|cout|cher|budget|offre|forfait|devis/, function () {
      var a = prix("#forfaits", "Audit de votre présence"), b = prix("#forfaits", "12 publications par mois"), c = prix("#forfaits", "20 publications par mois");
      return [(a && b && c ? "Lancement : à partir de " + a + ", une seule fois. Présence : à partir de " + b + " par mois. Croissance : à partir de " + c + " par mois. Prix hors taxes. " : "") + "Vous recevez un devis clair sous 2 jours ouvrés.", ["Voir les offres", "#forfaits"]];
    }],
    [/realisation|exemple|reference|deja fait|portfolio|cfcda|kanon/, function () { return ["Nous avons réalisé le site du CFCDA, un centre de formation à Casablanca, et la maquette de la boutique de bijoux Dame Kanon à Abidjan.", ["Voir les réalisations", "#realisations"]]; }],
    [/\bou (etes|se trouve|est)|(etes|situes?|trouvez?|bases?) ou\b|quelle ville|adresse|bureau|maroc|casablanca|abidjan|cote d'ivoire|numero|telephone/, function () { return ["Nous travaillons en Côte d’Ivoire et au Maroc. Côte d’Ivoire, par WhatsApp : +225 07 10 38 70 33. Maroc, par téléphone : +212 6 33 18 58 87. Notre bureau est au Maârif, à Casablanca.", ["Voir le contact", "#contact"]]; }],
    [/merci|parfait|super|d'accord|\bok\b/, function () { return ["Avec plaisir. Je reste là si vous avez une autre question."]; }],
    [/^(bonjour|bonsoir|salut|hello|coucou|bjr|slt)/, function () { return ["Bonjour ! Dites-moi ce que vous cherchez, ou choisissez ci-dessous."]; }]
  ];
  var etape = 0, demande = {}, derniere = "";
  var DEF = "Bonjour KWK-COM, je souhaite un renseignement.";
  function majWa() { wa.href = lienWa(derniere ? "Bonjour KWK-COM, j’ai une question : " + derniere : DEF); }
  function ligne(t, moi) { var m = el("p", moi ? "moi" : "", t); fil.appendChild(m); return m; }
  function bas(m) { fil.scrollTop = m && m.offsetHeight > fil.clientHeight ? m.offsetTop : fil.scrollHeight; }
  function boutons(l) { choix.textContent = ""; l.forEach(function (t) { var b = el("button", "", t); b.type = "button"; b.onclick = function () { recoit(t); }; choix.appendChild(b); }); }
  function repond(t, lien, suite) {
    var m = el("p", "attend"); m.innerHTML = "<i></i><i></i><i></i>"; m.setAttribute("aria-hidden", "true"); fil.appendChild(m); choix.textContent = ""; bas();
    setTimeout(function () {
      m.remove(); m = ligne(t);
      if (lien) {
        var a = el("a", "g-lien", lien[0]); a.href = lien[1]; if (/^https/.test(lien[1])) { a.target = "_blank"; a.rel = "noopener"; a.classList.add("fort"); }
        else a.onclick = function () { if (L() < 900) ferme(true); };
        fil.appendChild(a);
      }
      boutons(suite || SUITE); bas(m);
    }, calme ? 0 : 650);
  }
  function recoit(t) {
    var s = simple(t); ligne(t, 1); bas();
    if (/^(annuler|stop)$/.test(s)) { etape = 0; return repond("D’accord, on arrête là. Que voulez-vous savoir ?"); }
    if (t === CH.projet) { etape = 1; demande = {}; return repond("Très bien. Quel est votre métier ?", null, ["Commerce", "Salon ou beauté", "Bâtiment", "Restaurant", "Services"]); }
    if (etape === 1) { demande.metier = t; etape = 2; return repond("De quoi avez-vous besoin ?", null, ["Un site internet", "Une boutique en ligne", "Mes réseaux sociaux", "Répondre à mes clients", "Je ne sais pas encore"]); }
    if (etape === 2) { demande.besoin = t; etape = 3; return repond("Dans quelle ville êtes-vous ?", null, ["Abidjan", "Casablanca"]); }
    if (etape === 3) {
      etape = 0; var texte = "Bonjour KWK-COM, je souhaite parler de mon projet.\nMétier : " + demande.metier + "\nBesoin : " + demande.besoin + "\nVille : " + t;
      return repond("Merci. Votre message est prêt : ouvrez-le dans WhatsApp, relisez-le, puis envoyez-le. L’équipe vous répond sous un jour ouvré.", ["Ouvrir mon message", lienWa(texte)], [CH.offres, CH.ex]);
    }
    if (t === CH.eq || /parler a|humain|quelqu'un|conseiller|rappel|appeler|contact/.test(s)) return repond("Bien sûr. Écrivez à l’équipe sur WhatsApp, elle vous répond sous un jour ouvré.", ["Écrire sur WhatsApp", lienWa(derniere ? "Bonjour KWK-COM, j’ai une question : " + derniere : DEF)], [CH.projet, CH.offres]);
    for (var i = 0; i < REGLES.length; i++) if (REGLES[i][0].test(s)) {
      if ([CH.offres, CH.choisir, CH.ex].indexOf(t) < 0 && !/^(merci|bonjour|bonsoir|salut)/.test(s)) { derniere = t; majWa(); }
      var r = REGLES[i][1](); return repond(r[0], r[1]);
    }
    derniere = t; majWa();
    repond("Je préfère que l’équipe vous réponde elle-même. Votre question est déjà écrite dans le message WhatsApp.", ["Envoyer ma question", wa.href], [CH.projet, CH.offres]);
  }

  /* ── ouvrir, fermer ── */
  function assis() { var r = p.getBoundingClientRect(), t = taille(); pose(r.left + 16, r.top - t.h + 16, 1); }
  function ouvre() {
    cache(); clearTimeout(tB); var debut = !fil.childNodes.length; p.hidden = false; g.classList.add("ouvert"); perso.setAttribute("aria-expanded", "true"); perso.setAttribute("aria-label", "Fermer l’assistant KWK-COM"); assis();
    if (debut) { ligne("Bonjour ! Je suis l’assistant de KWK-COM. Je peux faire quelque chose pour vous ?"); boutons([CH.projet, CH.offres, CH.choisir, CH.ex, CH.eq]); }
    if (L() > 900) champ.focus({ preventScroll: true }); else q(".g-ferme").focus({ preventScroll: true });
  }
  function ferme(sansFocus) { p.hidden = true; g.classList.remove("ouvert"); perso.setAttribute("aria-expanded", "false"); perso.setAttribute("aria-label", "Ouvrir l’assistant KWK-COM"); survol = false; var k = maison(); pose(k[0], k[1]); if (sansFocus !== true) perso.focus({ preventScroll: true }); }
  perso.onclick = function () { if (p.hidden) ouvre(); else ferme(); };
  dit.onclick = ouvre; q(".g-ferme").onclick = ferme;
  d.addEventListener("keydown", function (e) { if (e.key !== "Escape") return; if (!p.hidden) ferme(); else if (!bulle.hidden) cache(); });
  form.onsubmit = function (e) { e.preventDefault(); var t = champ.value.trim(); if (!t) return; champ.value = ""; recoit(t); };
  var etat = function () { pause.setAttribute("aria-pressed", fixe); pause.textContent = fixe ? "Se promener" : "Rester en place"; };
  if (calme) pause.hidden = true;
  pause.onclick = function () { fixe = !fixe; garde("g-fixe", fixe ? "1" : "0"); etat(); rythme(); };
  addEventListener("hashchange", function () { cache(); parle(6000); });

  /* ── arrivée ── */
  etat(); majWa();
  var k = maison(); pose(k[0], H() + 0, 0); 
  setTimeout(function () { g.classList.add("la"); var m = maison(); pose(m[0], m[1]); }, 900);
  parle(2600); rythme();
})();
