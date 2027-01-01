/* KWK-COM, assistant du site : une petite abeille qui vole dans la page, se pose, propose son aide et mène à WhatsApp.
   Avec l’adresse IA ci-dessous, une IA répond et ouvre WhatsApp quand il faut une personne.
   Sans cette adresse, ou si l’IA ne répond pas, les réponses préparées prennent la suite. Leurs prix sont lus dans la page.
   Sans JavaScript, le bouton WhatsApp d’origine (.wab) reste en place. */
(function () {
  var d = document, w = window, vieux = d.querySelector(".wab");
  if (!vieux || !w.OFFRE && typeof OFFRE === "undefined") return;
  var IA = "https://assistant-kwk-com.assistant-site-kwk-com.workers.dev"; /* adresse du programme « assistant-site » ; vide : réponses préparées seulement */
  var TEL = OFFRE.tel;
  var calme = w.matchMedia && matchMedia("(prefers-reduced-motion:reduce)").matches;
  var garde = function (k, v) { try { if (v === undefined) return sessionStorage.getItem(k); sessionStorage.setItem(k, v); } catch (x) { return null; } };
  var lienWa = function (t) { return "https://wa.me/" + TEL + "?text=" + encodeURIComponent(t); };
  var el = function (b, c, t) { var x = d.createElement(b); if (c) x.className = c; if (t) x.textContent = t; return x; };
  var simple = function (t) { return t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[’`]/g, "'").replace(/\s+/g, " ").trim(); };
  var vue = function () { var v = [].filter.call(d.querySelectorAll("[data-vue]"), function (x) { return !x.hidden; })[0]; return v ? v.getAttribute("data-vue") : "accueil"; };

  /* ── l’abeille ── */
  var g = el("div", "guide");
  g.innerHTML = '<div class="g-bulle" hidden><button type="button" class="g-dit"></button><button type="button" class="g-non" aria-label="Fermer le message"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button></div>' +
    '<button type="button" class="g-perso" aria-haspopup="dialog" aria-expanded="false" aria-controls="g-panneau" aria-label="Ouvrir l’assistant KWK-COM"><i class="g-abeille" aria-hidden="true"></i></button>';
  var p = el("section", "g-panneau"); p.id = "g-panneau"; p.hidden = true; p.setAttribute("role", "dialog"); p.setAttribute("aria-label", "Assistant KWK-COM");
  p.innerHTML = '<div class="g-mur"><div class="g-nom"><b>KWK-COM</b><small>' + (IA ? "Assistant IA" : "Assistant, réponses automatiques") + '</small></div>' +
    '<div class="g-outils"><button type="button" class="g-pause" aria-pressed="false" aria-label="Garder l’abeille en place" title="Garder l’abeille en place"><svg class="la" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6v12M15 6v12"/></svg><svg class="va" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l10.5-6.5z"/></svg></button>' +
    '<button type="button" class="g-ferme" aria-label="Fermer l’assistant"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button></div>' +
    '<div class="g-accueil"><h2>Bonjour,<br>je vous écoute.</h2><p>Parlez-moi de votre activité et de ce qu’il vous faut. Je vous réponds tout de suite.</p></div></div>' +
    '<div class="g-fil" role="log" aria-live="polite" aria-label="Conversation"></div>' +
    '<form><textarea rows="1" maxlength="300" autocomplete="off" enterkeyhint="send" aria-label="Votre message" placeholder="Écrivez-moi ici"></textarea><button type="submit" aria-label="Envoyer"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V5M6 11l6-6 6 6"/></svg></button></form>' +
    '<footer><a class="g-wa" target="_blank" rel="noopener">Écrire à l’équipe sur WhatsApp</a>' + (IA ? '<a href="#confidentialite" class="g-info">Vos données</a>' : '') + '</footer>';
  d.body.appendChild(g); d.body.appendChild(p); vieux.hidden = true; vieux.style.display = "none";
  var q = function (s, r) { return (r || p).querySelector(s); };
  var bulle = q(".g-bulle", g), dit = q(".g-dit", g), perso = q(".g-perso", g), corps = q(".g-abeille", g), fil = q(".g-fil"), mur = q(".g-mur"), form = q("form"), champ = q("textarea"), wa = q(".g-wa"), pause = q(".g-pause");

  /* ── le vol : l’abeille vole, se pose sur un bord de la page, repart ── */
  var x = -90, y = 160, sens = 1, etat = "pose", fixe = calme || garde("g-fixe") === "1", survol = false, saisie = false;
  var but = null, perchoir = null, image = 0, anim = 0, tSuite, tScroll, souris = [-999, -999], tours = 0;
  var PIEDS = .845; /* hauteur des pattes dans l’image au repos */
  var T = function () { return perso.offsetWidth || 58; };
  var L = function () { return d.documentElement.clientWidth; }, H = function () { return w.innerHeight; };
  function dessine(px, py, angle, n) {
    g.style.transform = "translate3d(" + px.toFixed(1) + "px," + py.toFixed(1) + "px,0)";
    corps.style.transform = "scaleX(" + sens + ") rotate(" + (angle || 0).toFixed(1) + "deg)";
    corps.style.backgroundPosition = (n * 100 / 7) + "% 0";
    g.classList.toggle("droite", px + T() / 2 > L() / 2); g.classList.toggle("bas", py > 130);
  }
  function posee() { etat = "pose"; cancelAnimationFrame(anim); anim = 0; dessine(x, y, 0, 7); }
  function boucle(t) {
    anim = requestAnimationFrame(boucle);
    image++; var n = Math.floor(image / 2) % 7;
    if (etat === "vol") {
      var b = but; if (!b.t0) b.t0 = t;
      var k = Math.min(1, (t - b.t0) / b.duree), e = k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2, u = 1 - e;
      var nx = u * u * u * b.x0 + 3 * u * u * e * b.x1 + 3 * u * e * e * b.x2 + e * e * e * b.x3, ny = u * u * u * b.y0 + 3 * u * u * e * b.y1 + 3 * u * e * e * b.y2 + e * e * e * b.y3;
      var vx = nx - x; if (Math.abs(vx) > .5) sens = vx > 0 ? 1 : -1;
      x = nx; y = ny; b.v = (b.v || 0) * .85 + Math.min(16, Math.abs(vx) * 2.2) * .15;
      var o = Math.sin(Math.PI * k);
      dessine(x + Math.sin(t / 130) * 2.4 * o, y + Math.sin(t / 95) * 3.2 * o, b.v, n);
      if (k === 1) { b = but; but = null; if (b.air) { etat = "air"; } else { if (b.sens) sens = b.sens; posee(); } if (b.fin) b.fin(); }
    } else dessine(x + Math.sin(t / 420) * 3, y + Math.sin(t / 260) * 3.5, Math.sin(t / 700) * 3, n); /* sur place */
  }
  function vole(nx, ny, o) {
    o = o || {}; var dx = nx - x, dy = ny - y, D = Math.hypot(dx, dy);
    if (D < 4 && !o.air) { posee(); if (o.fin) o.fin(); return; }
    if (calme) { x = nx; y = ny; if (o.sens) sens = o.sens; posee(); if (o.fin) o.fin(); return; }
    var c = D < 40 ? D * .4 : Math.min(130, 30 + D * .28), s = Math.random() < .5 ? 1 : -1;
    but = { x0: x, y0: y, x3: nx, y3: ny, x1: x + dx * .25, y1: Math.max(10, y + dy * .15 - c), x2: x + dx * .8 + s * 20, y2: Math.max(10, ny - c * .7), duree: o.duree || Math.max(900, Math.min(3000, 700 + D * 2.3)), air: o.air, sens: o.sens, fin: o.fin };
    etat = "vol"; if (!anim) anim = requestAnimationFrame(boucle);
  }
  function fremit() { if (calme || etat !== "pose") return; var i = 0, t = setInterval(function () { if (etat !== "pose" || i > 8) { clearInterval(t); if (etat === "pose") dessine(x, y, 0, 7); return; } dessine(x, y, 0, i++ % 7); }, 34); }

  /* ce que l’abeille cacherait à cet endroit : un bouton coûte cher, un texte un peu, le vide rien */
  function gene(px, py) {
    var t = T(), n = 0; g.style.visibility = "hidden";
    [[.5, .45], [.1, .4], [.9, .4], [.25, .75], [.75, .75]].forEach(function (c) {
      var e = d.elementFromPoint(px + t * c[0], py + t * c[1]); if (!e) return;
      var a = e.closest("a,button,input,select,textarea,label,summary"), r = a && a.getBoundingClientRect();
      if (a && r.width * r.height < 60000) n += 100; /* une grande carte cliquable reste un bon endroit */
      else if ([].some.call(e.childNodes, function (k) { return k.nodeType === 3 && k.data.trim(); })) n += 2;
    });
    g.style.visibility = ""; return n;
  }
  /* chez elle : posée sur le bas de l’écran, à droite, à côté des liens et jamais dessus */
  function maison(fin) {
    perchoir = null; var t = T(), py = H() - t * PIEDS, i, c, m = null;
    for (i = 0; i < 6; i++) { c = [L() - t - 14 - i * t * .9, 0]; c[1] = gene(c[0], py); if (!m || c[1] < m[1]) m = c; if (!c[1]) break; }
    vole(m[0], py, { sens: -1, fin: fin });
  }
  /* un bord libre et visible : photo, carte, bouton, encadré */
  function bord() {
    var t = T(), l = [];
    [].forEach.call(d.querySelectorAll("main figure,main .of,main .mesure,main .pk,main .res,main .tot,main .bt,main video,main section.b,main details,main dl,main img"), function (e) {
      var r = e.getBoundingClientRect(); if (r.width < 90 || r.height < 30 || r.top < 135 || r.top > H() - 40) return;
      for (var i = 0; i < 3; i++) {
        var f = Math.random(), px = r.left + 6 + f * (r.width - t - 12), py = r.top - t * PIEDS;
        if (px < 4 || px > L() - t - 4 || Math.hypot(px - x, py - y) < 110) continue;
        if (gene(px, py) === 0) { l.push({ e: e, dx: px - r.left }); break; }
      }
    });
    return l.length ? l[Math.floor(Math.random() * l.length)] : null;
  }
  function suit() { if (!perchoir || etat !== "pose") return; var r = perchoir.e.getBoundingClientRect(); x = r.left + perchoir.dx; y = r.top - T() * PIEDS; if (y < 84 || y > H() - T() * .6 || !r.width) { y = Math.max(-60, Math.min(y, H())); maison(prochain); } else dessine(x, y, 0, 7); }
  function promene() {
    if (fixe || survol || saisie || !p.hidden || d.hidden || !bulle.hidden || etat !== "pose") return prochain();
    tours++; var b = tours % 3 ? bord() : null;
    if (!b) { /* aucun bord libre : un petit tour, une pause en l’air dans un endroit vide, puis retour */
      var c = null, t = T(), i, px, py; if (tours % 3 === 0) return maison(prochain);
      for (i = 0; i < 24 && !c; i++) { px = 10 + Math.random() * (L() - t - 20); py = 130 + Math.random() * (H() - 260); if (Math.hypot(px - x, py - y) > 160 && !gene(px, py)) c = [px, py]; }
      if (!c) return maison(prochain);
      perchoir = null; return vole(c[0], c[1], { air: true, fin: function () { clearTimeout(tSuite); tSuite = setTimeout(function () { if (etat === "air" && p.hidden && !survol) maison(prochain); }, 2600); } });
    }
    var r = b.e.getBoundingClientRect(); perchoir = null;
    vole(r.left + b.dx, r.top - T() * PIEDS, { fin: function () { perchoir = b; suit(); prochain(); } });
  }
  function prochain(ms) { clearTimeout(tSuite); if (!fixe) tSuite = setTimeout(promene, ms || 11000 + Math.random() * 7000); }

  /* elle se laisse approcher : près du curseur, elle s’arrête en vol */
  d.addEventListener("pointermove", function (e) {
    if (e.pointerType === "touch" || calme) return; souris = [e.clientX, e.clientY];
    var D = Math.hypot(e.clientX - x - T() / 2, e.clientY - y - T() / 2);
    if (etat === "vol" && but && D < 90 && p.hidden) { but = null; etat = "air"; clearTimeout(tSuite); }
    else if (etat === "air" && D > 170 && p.hidden) maison(prochain);
  }, { passive: true });
  perso.addEventListener("pointerenter", function (e) { survol = true; if (e.pointerType === "touch") return; fremit(); if (bulle.hidden && p.hidden) { dit.textContent = "Je vous écoute"; bulle.hidden = false; g.classList.add("bref"); } });
  g.addEventListener("pointerleave", function () { survol = false; if (g.classList.contains("bref")) cache(); });
  g.addEventListener("focusin", function () { survol = true; }); g.addEventListener("focusout", function () { survol = false; });
  d.addEventListener("focusin", function (e) { if (p.contains(e.target) || !e.target.matches || !e.target.matches("input:not([type=radio]):not([type=checkbox]),textarea,select")) return; saisie = true; g.classList.add("discret"); cache(); });
  d.addEventListener("focusout", function () { saisie = false; g.classList.remove("discret"); });
  addEventListener("scroll", function () {
    suit(); clearTimeout(tScroll);
    tScroll = setTimeout(function () { if (p.hidden && bulle.hidden && !perchoir && etat === "pose" && gene(x, y) >= 100) maison(); }, 700);
  }, { passive: true });
  addEventListener("resize", function () { if (!p.hidden) assis(); else if (perchoir) suit(); else maison(); });

  /* ── la bulle ── */
  var tB, tB2;
  function cache() { bulle.hidden = true; clearTimeout(tB2); g.classList.remove("bref"); }
  function parle(delai) {
    clearTimeout(tB); if (garde("g-dit") === "1") return;
    tB = setTimeout(function () {
      if (!p.hidden || saisie || garde("g-dit") === "1") return;
      garde("g-dit", "1"); dit.textContent = "Je peux faire quelque chose pour vous\u00a0?"; g.classList.remove("bref"); bulle.hidden = false; fremit();
      tB2 = setTimeout(function () { if (survol) { tB2 = setTimeout(cache, 4000); return; } cache(); }, 7000);
    }, delai);
  }
  q(".g-non", g).onclick = function () { cache(); perso.focus({ preventScroll: true }); };

  /* ── prix lus dans la page ── */
  function prix(zone, libelle) {
    var r = d.querySelector(zone), mieux = null, court = 1e9; if (!r) return "";
    [].forEach.call(r.querySelectorAll("data"), function (c) {
      var a = c, n = 0; while (a && a !== r && a.textContent.indexOf(libelle) < 0) { a = a.parentElement; n++; }
      if (a && a !== r && a.textContent.length < court) { court = a.textContent.length; mieux = c; }
    });
    return mieux ? mieux.textContent.trim().replace(/\s+/g, "\u00a0") : "";
  }
  var des = function (z, l, avant) { var v = prix(z, l); return v ? avant + v + " hors taxes" : ""; };

  /* ── réponses ── */
  var REGLES = [
    [/^(?!.*(whatsapp|assist|repond|chatbot|(tu|vous) (es|etes)|(es|etes)[- ](tu|vous))).*(utilis|images?|photos?|videos?|creez|faites|travaill).*(\bia\b|intelligence artificielle)/, function () { return ["Oui, mais seulement à votre demande et avec votre accord. Sinon, nos professionnels travaillent avec vos vraies photos et vos vraies vidéos, sans les modifier.", ["Lire notre charte", "#charte"]]; }],
    [/(es|etes)([- ](tu|vous))? (une? )?(vraie? )?(ia|robot|humain|intelligence)|qui (es|etes)|ton nom|intelligence artificielle \?/, function () { return ["Je suis l’assistant du site. Mes réponses sont préparées par l’agence, et une personne de l’équipe prend la suite sur WhatsApp."]; }],
    [/quelle offre|quel forfait|choisir|hesit|conseil|difference/, function () { return ["Tout est à créer ? Commencez par le forfait Lancement. Vous avez déjà un site et des pages ? Le forfait Présence les fait vivre chaque mois. Le forfait Croissance ajoute la publicité, l’assistance IA et les appels de relance. Avec le forfait Élite, nous venons aussi filmer chez vous chaque mois et nous cherchons de nouveaux clients pour vous.", ["Comparer les forfaits", "#forfaits"]]; }],
    [/\belite\b|prospect|tout (vous )?confier/, function () { return ["Le forfait Élite reprend tout le forfait Croissance. En plus, nous venons filmer chez vous chaque mois, nous cherchons de nouveaux clients et nous prenons les rendez-vous pour vous. Son prix dépend de votre activité, il se fait donc sur devis.", ["Voir les forfaits", "#forfaits"]]; }],
    [/gratuit|diagnostic|demonstration|echantillon|sans engagement|avant (et|ou|\/) ?apres/, function () { return ["Le diagnostic et la démonstration sont gratuits, sans engagement. Nous regardons votre site, votre boutique ou vos pages, puis nous vous montrons un échantillon, avant et après. Vous décidez ensuite.", ["Demander ma démonstration", lienWa("Bonjour KWK-COM, je voudrais une démonstration gratuite.\nVoici mon site ou mes pages : ")]]; }],
    [/horaire|ouvert|ferme|quelle heure/, function () { return ["Nous sommes joignables du lundi au vendredi, de 8 h à 19 h. Vous pouvez laisser un message à toute heure."]; }],
    [/delai|combien de temps|quand|rapid|urgent/, function () { return ["Le forfait Lancement est prêt 3 à 4 semaines après réception de vos éléments. Pour le reste, le devis précise le délai."]; }],
    [/refaire|refonte|ancien site|deja un site|moderniser/, function () { return ["Oui, nous refaisons votre site : nouveau design, lisible sur téléphone, avec vos textes et photos utiles repris." + des("#composer", "Refonte de votre site", " À partir de ") + ".", ["Voir la refonte", "#refonte"]]; }],
    [/boutique|vendre|e-?commerce|produits|panier/, function () { return ["Nous ajoutons une boutique à votre site, jusqu’à 25 produits. Vos clients commandent en ligne et paient à la livraison." + des("#composer", "Boutique ajoutée à votre site", " À partir de ") + ".", ["Voir la boutique", "#refonte"]]; }],
    [/whatsapp|chatbot|assistance ia|\bia\b|automatis|repondre a mes clients/, function () { return ["Trois niveaux possibles : WhatsApp Business simple, WhatsApp automatisé avec un menu, ou l’assistance IA qui comprend la question du client. Vous pouvez les essayer ici.", ["Essayer les démonstrations", "#essai"]]; }],
    [/reseau|facebook|instagram|tiktok|linkedin|youtube|publication|community/, function () { return ["Nous créons vos pages, puis nous publions pour vous : de 12 à 30 publications par mois. Vous validez le calendrier." + des("#forfaits", "12 publications par mois", " La gestion commence à ") + " par mois.", ["Voir ce service", "#communication"]]; }],
    [/video|montage|tournage|film|publicit|\bpub\b|sponsor|ads/, function () { return ["Nous réalisons des vidéos courtes et des vidéos publicitaires, et nous gérons vos campagnes sur Facebook, Instagram et Google. Le budget publicitaire se paie à part.", ["Voir ce service", "#communication"]]; }],
    [/logo|identite|charte|couleur|carte de visite/, function () { return ["Nous créons votre logo, vos couleurs, vos polices et vos modèles. C’est compris dans le forfait Lancement." + des("#composer", "Logo et identité visuelle", " Seul, à partir de ") + ".", ["Voir le forfait Lancement", "#lancement-detail"]]; }],
    [/blog|google|referencement|seo|maps/, function () { return ["Un blog répond aux questions que vos clients posent à Google, et la fiche Google vous fait apparaître sur Maps.", ["Voir ce service", "#blogs"]]; }],
    [/\bphotos?\b|(mes|nos|vos|des) images|naturel|retouch|logiciel/, function () { return ["Pour votre site, nous travaillons avec vos vraies photos, vos images et vos vidéos, sans les modifier et sans rien ajouter. L’intelligence artificielle, c’est seulement à votre demande et avec votre accord. Vous n’avez pas de photos ? Nous pouvons venir les faire sur place, en option.", ["Voir les sites", "#sites"]]; }],
    [/appartien|proprietaire|a qui (est|sont)/, function () { return ["Tout est à vous : le site, les comptes et le nom de domaine sont à votre nom."]; }],
    [/site|web|page internet/, function () { return ["Un site de 5 pages, pensé d’abord pour le téléphone, qui amène vos clients à vous écrire." + des("#composer", "Site neuf", " À partir de ") + ".", ["Voir les sites", "#sites"]]; }],
    [/prix|tarif|combien|cout|cher|budget|offre|forfait|devis/, function () {
      var a = prix("#forfaits", "Audit de votre présence"), b = prix("#forfaits", "12 publications par mois"), c = prix("#forfaits", "20 publications par mois");
      return [(a && b && c ? "Forfait Lancement : à partir de " + a + ", une seule fois.\nForfait Présence : à partir de " + b + " par mois.\nForfait Croissance : à partir de " + c + " par mois.\nForfait Élite : sur devis, selon votre activité.\nPrix hors taxes. " : "") + "Vous recevez un devis clair sous 2 jours ouvrés.", ["Voir les forfaits", "#forfaits"]];
    }],
    [/realisation|exemple|reference|deja fait|portfolio|cfcda|kanon/, function () { return ["Nous avons réalisé le site du CFCDA, un centre de formation à Casablanca, et la maquette de la boutique de bijoux Dame Kanon à Abidjan.", ["Voir les réalisations", "#realisations"]]; }],
    [/\bou (etes|se trouve|est)|(etes|situes?|trouvez?|bases?) ou\b|quelle ville|adresse|bureau|maroc|casablanca|abidjan|cote d'ivoire|numero|telephone/, function () { return ["Nous travaillons en Côte d’Ivoire et au Maroc. Côte d’Ivoire, par WhatsApp : +225 07 10 38 70 33. Maroc, par téléphone : +212 6 33 18 58 87. Notre bureau est au Maârif, à Casablanca.", ["Voir le contact", "#contact"]]; }],
    [/merci|parfait|super|d'accord|\bok\b/, function () { return ["Avec plaisir. Je reste là si vous avez une autre question."]; }],
    [/^(bonjour|bonsoir|salut|hello|coucou|bjr|slt)/, function () { return ["Bonjour ! Que puis-je faire pour vous ?"]; }]
  ];
  var etape = 0, demande = {}, derniere = "";
  var DEF = "Bonjour KWK-COM, je souhaite un renseignement.";
  var question = function () { return lienWa(derniere ? "Bonjour KWK-COM, j’ai une question : " + derniere : DEF); };
  if (IA) q(".g-info").onclick = function () { if (L() < 900) ferme(true); };
  function majWa() { if (wa) wa.href = question(); }
  /* la réponse : des paragraphes, des listes, les forfaits et les prix en gras */
  function riche(m, t) {
    var ul = null, n = 0;
    t.split(/\n+/).forEach(function (l) {
      l = l.trim().replace(/(\d) (?=[a-zà-ÿ])/gi, "$1\u00a0"); if (!l) return; var puce = /^[-•*]\s+(.*)/.exec(l), e;
      if (puce) { if (!ul) { ul = el("ul"); ul.style.animationDelay = n++ * 60 + "ms"; m.appendChild(ul); } e = el("li"); ul.appendChild(e); l = puce[1]; }
      else { ul = null; e = el("p"); e.style.animationDelay = n++ * 60 + "ms"; m.appendChild(e); }
      l.split(/(\*\*[^*]+\*\*|forfait (?:Lancement|Présence|Croissance|Élite)|\d[\d\s]*(?:FCFA|DH|€))/i).forEach(function (x, i) { if (x) e.appendChild(i % 2 ? el("b", /\d/.test(x) ? "fixe" : "", x.replace(/\*\*/g, "")) : d.createTextNode(x)); });
    });
  }
  function ligne(t, moi) { var m = el(moi ? "p" : "div", moi ? "moi" : "g-rep", moi ? t : ""); if (!moi) riche(m, t); fil.appendChild(m); return m; }
  function bas(m) { fil.scrollTop = m && fil.scrollHeight - m.offsetTop > fil.clientHeight ? m.offsetTop - 24 : fil.scrollHeight; }
  function cause() { p.classList.add("cause"); g.classList.add("cause"); }
  function points() { var m = el("p", "attend", "Un instant…"); m.setAttribute("aria-hidden", "true"); fil.appendChild(m); bas(); cause(); assis(true); return m; }
  function montre(t, lien) {
    var m = ligne(t); assis();
    if (lien) {
      var a = el("a", "g-lien", lien[0]); a.href = lien[1]; if (/^https/.test(lien[1])) { a.target = "_blank"; a.rel = "noopener"; a.classList.add("fort"); }
      else a.onclick = function () { if (L() < 900) ferme(true); };
      fil.appendChild(a);
    }
    bas(m); return m;
  }
  function repond(t, lien) { var m = points(); setTimeout(function () { m.remove(); memo([0, t, lien]); montre(t, lien); }, calme ? 0 : 900); }

  /* ── l’IA : elle répond, puis ouvre WhatsApp avec la demande déjà écrite ── */
  var PAGES = { offres: ["Voir les offres", "#forfaits"], refonte: ["Voir la refonte et la boutique", "#refonte"], realisations: ["Voir les réalisations", "#realisations"], essai: ["Essayer les démonstrations", "#essai"], contact: ["Voir le contact", "#contact"] };
  var attente = false, panne = false, idIA = "";
  function numero() {
    if (idIA || (idIA = garde("g-id"))) return idIA;
    var o = crypto.getRandomValues(new Uint8Array(16)), h = [].map.call(o, function (b) { return ("0" + b.toString(16)).slice(-2); }).join("");
    idIA = h.replace(/^(.{8})(.{4})(.{4})(.{4})/, "$1-$2-$3-$4-"); garde("g-id", idIA); return idIA;
  }
  function memo(l) { var h = []; try { h = JSON.parse(garde("g-fil") || "[]"); } catch (x) {} if (!l) return h; h.push(l); garde("g-fil", JSON.stringify(h.slice(-40))); }
  function demandeIA(t) {
    if (attente) return; attente = true; derniere = t; majWa(); ligne(t, 1); memo([1, t]); var m = points(), arret = new AbortController(), lent = setTimeout(function () { arret.abort(); }, 40000);
    fetch(IA + "/question", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: numero(), texte: t }), signal: arret.signal })
      .then(function (r) { if (!r.ok) throw r.status; return r.json(); })
      .then(function (r) {
        m.remove(); var lien = r.passer_a_whatsapp ? ["Continuer sur WhatsApp", lienWa(r.message_whatsapp || "Bonjour KWK-COM, j’ai une question : " + t)] : PAGES[r.page] || null;
        memo([0, r.message, lien]); montre(r.message, lien);
      })
      .catch(function () { m.remove(); panne = true; prepare(t); })
      .then(function () { clearTimeout(lent); attente = false; });
  }
  function recoit(t) { if (IA && !panne) return demandeIA(t); if (attente) return; ligne(t, 1); memo([1, t]); prepare(t); }
  function prepare(t) {
    var s = simple(t);
    if (/^(annuler|stop)$/.test(s)) { etape = 0; return repond("D’accord, on arrête là. Que voulez-vous savoir ?"); }
    if (etape === 1) { demande.metier = t; etape = 2; return repond("De quoi avez-vous besoin : un site, une boutique, vos réseaux sociaux ?"); }
    if (etape === 2) { demande.besoin = t; etape = 3; return repond("Dans quelle ville êtes-vous ?"); }
    if (etape === 3) {
      etape = 0; var texte = "Bonjour KWK-COM, je souhaite parler de mon projet.\nMétier : " + demande.metier + "\nBesoin : " + demande.besoin + "\nVille : " + t;
      return repond("Merci. Votre message est prêt : ouvrez-le dans WhatsApp, relisez-le, puis envoyez-le. L’équipe vous répond sous un jour ouvré.", ["Ouvrir mon message", lienWa(texte)]);
    }
    if (/parler a|humain|quelqu'un|conseiller|rappel|appeler|contact/.test(s)) return repond("Bien sûr. Écrivez à l’équipe sur WhatsApp, elle vous répond sous un jour ouvré.", ["Écrire sur WhatsApp", question()]);
    if (/(demarr|lanc|commenc|j'ai|parler).{0,24}\bprojet/.test(s)) { etape = 1; demande = {}; return repond("Très bien. Quel est votre métier ?"); }
    for (var i = 0; i < REGLES.length; i++) if (REGLES[i][0].test(s)) {
      if (!/^(merci|bonjour|bonsoir|salut)/.test(s)) { derniere = t; majWa(); }
      var r = REGLES[i][1](); return repond(r[0], r[1]);
    }
    derniere = t; majWa();
    repond("Je préfère que l’équipe vous réponde elle-même. Votre question est déjà écrite dans le message WhatsApp.", ["Envoyer ma question", question()]);
  }

  /* ── ouvrir, fermer ── */
  function assis(enVol) { /* au bord de la feuille : à droite pour accueillir, à gauche pendant la discussion ; en l’air quand elle cherche */
    var c = p.classList.contains("cause"), h = c ? parseFloat(getComputedStyle(mur).minHeight) : mur.offsetHeight, t = T();
    perchoir = null; vole(p.offsetLeft + (c ? 58 : p.offsetWidth - 92) - t / 2, p.offsetTop + h - t * PIEDS + 1 - (enVol ? 9 : 0), { sens: c ? 1 : -1, air: enVol, duree: Math.abs(x - p.offsetLeft - 30) < 30 && c ? 420 : 1100 });
  }
  function ouvre() {
    cache(); clearTimeout(tB); clearTimeout(tSuite); var debut = !fil.childNodes.length; p.hidden = false; g.classList.add("ouvert"); perso.setAttribute("aria-expanded", "true"); perso.tabIndex = -1;
    if (debut && IA && memo().length) { cause(); memo().forEach(function (l) { (l[0] ? ligne(l[1], 1) : montre(l[1], l[2])).classList.add("deja"); }); }
    assis(); bas();
    if (L() > 900) champ.focus({ preventScroll: true }); else q(".g-ferme").focus({ preventScroll: true });
  }
  function ferme(sansFocus) { p.hidden = true; g.classList.remove("ouvert"); perso.setAttribute("aria-expanded", "false"); perso.tabIndex = 0; survol = false; maison(prochain); if (sansFocus !== true) perso.focus({ preventScroll: true }); }
  perso.onclick = function () { if (p.hidden) ouvre(); else ferme(); };
  dit.onclick = ouvre; q(".g-ferme").onclick = ferme;
  d.addEventListener("keydown", function (e) { if (e.key !== "Escape") return; if (!p.hidden) ferme(); else if (!bulle.hidden) cache(); });
  form.onsubmit = function (e) { e.preventDefault(); var t = champ.value.trim(); if (!t || attente) return; champ.value = ""; taille(); recoit(t); };
  function taille() { champ.style.height = ""; if (champ.value) champ.style.height = Math.min(128, champ.scrollHeight) + "px"; form.classList.toggle("pret", !!champ.value.trim()); }
  champ.addEventListener("input", taille);
  champ.addEventListener("keydown", function (e) { if (e.key === "Enter" && !e.shiftKey && !e.isComposing) { e.preventDefault(); form.requestSubmit(); } });
  /* clavier du téléphone : la fenêtre reste au-dessus */
  if (w.visualViewport) visualViewport.addEventListener("resize", function () {
    var v = visualViewport, k = v.scale > 1.01 ? 0 : Math.max(0, H() - v.height - v.offsetTop); p.style.setProperty("--k", (k > 80 ? k : 0) + "px"); if (!p.hidden) { assis(attente); bas(); }
  });
  var libelle = function () { pause.setAttribute("aria-pressed", fixe); };
  if (calme) pause.hidden = true;
  pause.onclick = function () { fixe = !fixe; garde("g-fixe", fixe ? "1" : "0"); libelle(); clearTimeout(tSuite); };
  addEventListener("hashchange", function () { cache(); if (p.hidden && perchoir) maison(prochain); });

  /* ── arrivée ── */
  libelle(); majWa();
  var im = new Image();
  im.onload = function () {
    setTimeout(function () { y = H() * .42; dessine(x, y, 0, 0); g.classList.add("la"); if (!p.hidden) return assis(attente); maison(function () { parle(700); prochain(16000); }); }, 1100);
  };
  im.src = "img/abeille.webp";
})();
