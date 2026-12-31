(function () {
  var $ = function (i) { return document.getElementById(i); }, tous = function (s) { return [].slice.call(document.querySelectorAll(s)); };
  var lien = function (t) { return "https://wa.me/" + OFFRE.tel + "?text=" + encodeURIComponent(t); };
  var mem = {};
  function garde(k, v) { mem[k] = v; try { localStorage.setItem("kwk-" + k, JSON.stringify(v)); } catch (e) {} }
  function lit(k) { if (k in mem) return mem[k]; try { return JSON.parse(localStorage.getItem("kwk-" + k)); } catch (e) { return null; } }

  /* menu */
  $("menu").onclick = function () { var o = $("nav").classList.toggle("on"); this.setAttribute("aria-expanded", o); };
  $("nav").addEventListener("click", function () { $("nav").classList.remove("on"); $("menu").setAttribute("aria-expanded", false); });

  /* aperçu en une page : une vue par adresse #nom */
  var vues = tous("[data-vue]");
  function route() {
    var h = location.hash.slice(1) || "accueil", cible = $(h), vue = cible && cible.closest("[data-vue]");
    if (!vue) return;
    vues.forEach(function (v) { v.hidden = v !== vue; });
    tous("[data-nav]").forEach(function (a) { a.dataset.nav === vue.id ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current"); });
    var t = vue.querySelector("h1"); document.title = (vue.id === "accueil" || !t ? "" : t.textContent + " | ") + "KWK-COM agence digitale";
    if (cible === vue) window.scrollTo({ top: 0, behavior: "instant" }); else cible.scrollIntoView({ behavior: "instant" });
    entete();
    if (vue.id === "contact") remplirDevis();
  }

  /* en-tête posé sur la photo tant qu’on est en haut de l’accueil */
  function entete() { document.body.classList.toggle("haut", !!document.querySelector(".ph1") && document.querySelector(".ph1").getBoundingClientRect().height > 0 && scrollY < 40); }
  addEventListener("scroll", entete, { passive: true });

  /* plans animés : chargés et joués seulement quand ils sont visibles ; la photo reste dessous */
  var films = tous(".film"), arret = false;
  if (films.length && "IntersectionObserver" in window && !matchMedia("(prefers-reduced-motion:reduce)").matches && !(navigator.connection && navigator.connection.saveData)) {
    var joue = function (v) {
      if (arret || !v.dataset.ok) { v.pause(); return; }
      if (!v.src) v.src = v.dataset.src;
      var p = v.play(); if (p) p.catch(function () {});
    };
    var oeil = new IntersectionObserver(function (l) { l.forEach(function (e) { e.target.dataset.ok = e.isIntersecting ? "1" : ""; joue(e.target); }); }, { rootMargin: "80px" });
    films.forEach(function (v) { v.muted = true; v.addEventListener("playing", function () { v.classList.add("vu"); }); oeil.observe(v); });
    /* ouverture : cinq images en fondu, 6 secondes chacune ; la suivante est chargée à l’avance */
    var ouv = $("alt") && $("alt").parentNode, vues5 = ouv ? tous("#alt .alt") : [], rang = -1;
    var charge = function (n) { var im = vues5[n] && vues5[n].firstElementChild; if (im && !im.src) im.src = im.dataset.src; return im; };
    if (ouv) {
      charge(0);
      setInterval(function () {
        var r = ouv.getBoundingClientRect(), n = rang + 1 < vues5.length ? rang + 1 : -1, im = charge(n), avant = vues5[rang];
        if (arret || document.hidden || !r.height || r.bottom < 200 || (im && !(im.complete && im.naturalWidth))) return;
        rang = n; charge(n + 1);
        if (n < 0) avant.classList.remove("on");
        else { vues5[n].classList.add("on"); if (avant) setTimeout(function () { avant.classList.remove("on"); }, 1900); }
        ouv.classList.toggle("jour", n >= 0 && vues5[n].classList.contains("jour"));
      }, 6000);
    }
  }

  /* services : l’image suit la ligne survolée */
  tous("#serv > li").forEach(function (x, i, t) { ["mouseenter", "focusin"].forEach(function (e) { x.addEventListener(e, function () { t.forEach(function (y) { y.classList.toggle("on", y === x); }); }); }); });

  /* composer sa demande : offres, prestations à la carte et options. Le prix de chaque ligne est celui de sa balise <data>. */
  var offre = function (id) { return OFFRE.offres.filter(function (o) { return o.id === id; })[0]; };
  var lignes = tous("#composer [data-l]");
  function nombre(x, n) {
    var i = x.querySelector("input"), q = x.querySelector("output");
    if (n === undefined) return i ? +i.checked : +q.textContent;
    if (i) i.checked = !!n; else { q.textContent = n; x.querySelector("[data-d='-1']").disabled = !n; x.querySelector("[data-d='1']").disabled = n > 19; }
  }
  function choisi() {
    var m = document.querySelector("[name=mois]:checked"), p = {};
    lignes.forEach(function (x) { var n = nombre(x); if (n) p[x.id] = n; });
    return { l: $("c-lancement").checked, m: m ? m.value : "", p: p, o: tous("[data-opt]").filter(function (c) { return c.checked; }).map(function (c) { return c.dataset.opt; }) };
  }
  function pose(c) {
    $("c-lancement").checked = !!c.l; $("c-" + (offre(c.m) ? c.m : "aucun")).checked = true;
    lignes.forEach(function (x) { nombre(x, (c.p || {})[x.id] || 0); });
    tous("[data-opt]").forEach(function (x) { x.checked = (c.o || []).indexOf(x.dataset.opt) >= 0; });
  }
  /* ce que l’offre choisie comprend déjà ne se paie pas deux fois */
  function comprises(c) {
    lignes.forEach(function (x) {
      if (!x.dataset.dans) return;
      var d = x.dataset.dans.split(" ").filter(function (k) { return k === "lancement" ? c.l : c.m === k; })[0], n = x.querySelector(".in");
      if (!n) { n = document.createElement("em"); n.className = "in"; x.appendChild(n); }
      if (d) nombre(x, 0);
      x.classList.toggle("inc", !!d); x.querySelector("input").disabled = !!d; n.hidden = !d; n.textContent = d ? "Compris dans " + offre(d).nom : "";
    });
  }
  function calcule(garder) {
    comprises(choisi());
    var c = choisi(), m = offre(c.m), noms = [], det = [], une = [], mois = [];
    function ajoute(nom, prix, n, parMois, base) {
      var p = []; while (n--) p.push(prix);
      det.push({ nom: nom, p: p, mois: parMois, base: base }); [].push.apply(parMois ? mois : une, p);
    }
    if (c.l) { noms.push("Lancement"); ajoute("Lancement", offre("lancement").prix, 1, false, true); }
    if (m) { noms.push(m.nom); ajoute(m.nom, m.prix, m.prix ? 1 : 0, true, true); }
    var elite = m && !m.prix;
    lignes.forEach(function (x) { var n = c.p[x.id]; if (n) ajoute(x.dataset.l + (n > 1 ? " × " + n : ""), +x.querySelector("data").value, n, "mois" in x.dataset); });
    var l = det.map(function (d) { return d.nom + " : " + (!d.p.length ? "sur devis" : (d.base ? "à partir de " : "") + somme(d.p) + " HT" + (d.mois ? " par mois" : "")); });
    if (une.length > 1) l.push("Total à payer une fois : " + somme(une) + " HT");
    if (mois.length > 1 || (elite && mois.length)) l.push("Total par mois : " + somme(mois) + " HT" + (elite ? ", plus Élite sur devis" : ""));
    if (c.o.length) l.push("Sur devis : " + c.o.join(", "));
    $("t-nom").textContent = noms.length ? noms.join(" puis ") : det.length ? "Votre sélection" : c.o.length ? "Un projet sur devis" : "Votre demande";
    $("t-det").textContent = "";
    det.forEach(function (d) {
      var li = document.createElement("li"), b = document.createElement("b");
      li.textContent = d.nom; b.textContent = d.p.length ? somme(d.p) + (d.mois ? " / mois" : "") : "Sur devis"; li.appendChild(b); $("t-det").appendChild(li);
    });
    document.querySelector(".tot .tn").hidden = l.length > 0; document.querySelector(".tot dl").hidden = !l.length;
    $("t-une").textContent = une.length ? somme(une) : "Rien"; $("t-mois").textContent = mois.length ? somme(mois) + (elite ? " + devis" : "") : elite ? "Sur devis" : "Rien";
    $("t-optl").hidden = !c.o.length; $("t-opt").textContent = c.o.length + (c.o.length > 1 ? " demandes" : " demande");
    $("t-bar").hidden = !det.length; $("t-bart").textContent = "";
    [une.length && somme(une) + " une fois", mois.length && somme(mois) + " / mois", elite && "Élite sur devis"].filter(Boolean).forEach(function (t) { var x = document.createElement("span"); x.textContent = t; $("t-bart").appendChild(x); });
    $("t-wa").href = lien(l.length ? "Bonjour KWK-COM, voici ma sélection.\n" + l.join("\n") : "Bonjour KWK-COM, je souhaite un devis.");
    if (garder) { garde("compo", c); garde("choix", l.join("\n")); }
  }
  /* la ligne touchée reste sous le doigt */
  function choix(el) { var y = el.getBoundingClientRect().top; calcule(true); scrollBy({ top: el.getBoundingClientRect().top - y, behavior: "instant" }); }
  pose(lit("compo") || {});
  $("composer").addEventListener("change", function (e) {
    var x = e.target.closest("[data-g]");
    if (x && e.target.checked) lignes.forEach(function (y) { if (y !== x && y.dataset.g && y.dataset.g.split(" ").some(function (g) { return x.dataset.g.split(" ").indexOf(g) >= 0; })) nombre(y, 0); });
    choix(e.target);
  });
  tous("#composer [data-d]").forEach(function (b) { b.onclick = function () { var x = b.closest("[data-l]"); nombre(x, Math.max(0, nombre(x) + +b.dataset.d)); choix(b); }; });
  $("t-bar").onclick = function () { document.querySelector(".tot").scrollIntoView({ block: "center" }); };
  $("t-dev").addEventListener("click", function () { calcule(true); });
  tous("[data-offre]").forEach(function (a) { a.addEventListener("click", function () {
    var c = choisi(), id = a.dataset.offre; if (id === "lancement") c.l = true; else c.m = id; pose(c); calcule(true);
  }); });
  tous("[data-besoin]").forEach(function (a) { a.addEventListener("click", function () { $("d-bes").value = a.dataset.besoin; }); });

  /* parcours client : avance seul, s’arrête dès qu’on choisit une étape */
  if ($("hist")) {
    var et = tous("#hist li"), ec = tous(".pile > div"), pos = 0, minuteur;
    var montre = function (n) { pos = n; et.forEach(function (x, i) { x.classList.toggle("on", i === n); }); ec.forEach(function (x, i) { x.classList.toggle("on", i === n); }); };
    et.forEach(function (x, i) { x.firstChild.onclick = function () { clearInterval(minuteur); $("hist").classList.add("fixe"); montre(i); }; });
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) minuteur = setInterval(function () { if (!document.hidden) montre((pos + 1) % et.length); }, 5000);
    else $("hist").classList.add("fixe");
  }

  /* trois façons de répondre : WhatsApp Business simple, automatisé, assistance IA (réponses préparées) */
  if ($("essai")) {
    var fil = $("e-fil"), tour = 0;
    var bulle = function (t, moi, note) {
      var li = document.createElement("li"); li.textContent = t; if (moi) li.className = "m";
      if (note) { var n = document.createElement("small"); n.textContent = note; li.appendChild(n); }
      fil.appendChild(li); fil.scrollTop = fil.scrollHeight; return li;
    };
    var boutons = function (l) {
      $("e-rep").innerHTML = "";
      l.forEach(function (x) { var b = document.createElement("button"); b.type = "button"; b.textContent = x[0]; b.onclick = function () { x[1](x[0]); }; $("e-rep").appendChild(b); }); fil.scrollTop = fil.scrollHeight;
    };
    /* affiche « … », puis la réponse ; un changement de démonstration annule l’attente */
    var repond = function (t, note, suite, delai) {
      var k = tour, p = bulle("…"); p.className = "att";
      boutons([]);
      setTimeout(function () { if (k !== tour) return; fil.removeChild(p); bulle(t, 0, note); if (suite) suite(); }, delai || 900);
    };
    var AUTO = "Réponse automatique, 20 h 16", HUM = "Écrit par l’atelier, le lendemain à 9 h 05";
    var simple = function () {
      var q = function (rep) { return function (t) { bulle(t, 1); repond("Bonsoir et merci de votre message. L’atelier est fermé, nous vous répondons demain dès 9 h.", "Message d’absence, 20 h 16", function () { repond(rep, HUM, menuS, 1700); }); }; };
      var menuS = function () { boutons([["Quel prix pour un costume ?", q("Bonjour. Un costume deux pièces est à " + dh(120000) + ", avec deux essayages.")], ["Êtes-vous ouverts samedi ?", q("Bonjour. Oui, samedi de 9 h à 18 h.")], ["Je voudrais un rendez-vous", q("Bonjour. Samedi à 10 h, cela vous convient ?")]]); };
      bulle("Bienvenue à l’Atelier Koffi, tailleur sur mesure à Abidjan. Que pouvons-nous faire pour vous ?", 0, "Message d’accueil"); menuS();
    };
    var auto = function () {
      var menu = function () { boutons([["Prix", prix], ["Horaires", heures], ["Rendez-vous", rdv], ["Parler à une personne", pers]]); };
      var prix = function (t) { bulle(t, 1); repond("Costume deux pièces : " + dh(120000) + "\nBoubou de cérémonie : " + dh(85000) + "\nRetouches : dès " + dh(5000), AUTO, menu); };
      var heures = function (t) { bulle(t, 1); repond("Du lundi au samedi, de 9 h à 18 h.", AUTO, menu); };
      var rdv = function (t) { bulle(t, 1); repond("Quel créneau vous convient ?", AUTO, function () { boutons(["Jeudi 17 h", "Samedi 10 h", "Lundi 9 h"].map(function (c) { return [c, function (x) { bulle(x, 1); repond("C’est réservé : " + c.toLowerCase() + ", pour la prise de mesures. L’atelier est prévenu.", AUTO, menu); }]; })); }); };
      var pers = function (t) { bulle(t, 1); repond("Votre demande est transmise à l’équipe. Une personne vous répond demain dès 9 h.", AUTO, menu); };
      bulle("Bonsoir, bienvenue à l’Atelier Koffi. Que souhaitez-vous ?", 0, AUTO); menu();
    };
    var ia = function () {
      var parle = koffi(), idees = function () { boutons(["Je me marie dans deux mois", "C’est un peu cher, non ?", "Vous êtes un robot ?"].map(function (x) { return [x, demande]; })); };
      var demande = function (t) { bulle(t, 1); repond(parle(t), "Assistance IA, 20 h 16", null, 1100); };
      $("e-form").onsubmit = function (e) { e.preventDefault(); var t = $("e-txt").value.trim(); if (!t || fil.querySelector(".att")) return; $("e-txt").value = ""; demande(t); };
      bulle("Bonsoir, je suis l’assistante de l’Atelier Koffi. Dites-moi ce que vous cherchez, comme vous le diriez à une personne.", 0, "Assistance IA, 20 h 16"); idees();
    };
    var lance = function (m) {
      tour++; fil.innerHTML = ""; $("e-form").hidden = m !== "ia";
      $("e-mode").textContent = { simple: "WhatsApp Business", auto: "WhatsApp automatisé", ia: "Assistance IA" }[m];
      ({ simple: simple, auto: auto, ia: ia })[m]();
    };
    tous("[name=essai]").forEach(function (r) { r.onchange = function () { lance(r.value); }; });
    lance((document.querySelector("[name=essai]:checked") || { value: "simple" }).value);
  }

  /* démonstrations */
  var D = {
    createur: { nom: "Yann Kobé", titre: "Votre marque, dans mes vidéos", img: "createur", c: "#2F4BE0", multi: 1, creneaux: ["Ce mois-ci", "Le mois prochain"], art: [["Vidéo dédiée", "60 secondes, publiée sur TikTok", 150000], ["Citation dans une vidéo", "15 secondes", 60000], ["Présence à un événement", "Une demi-journée à Abidjan", 200000]], intro: "Bonjour Yann, notre marque souhaite :", rep: "Merci ! Je vous envoie mes disponibilités et mes statistiques." },
    couture: { nom: "Atelier Koffi", titre: "Le costume, à vos mesures", img: "couture", c: "#8A5A24", creneaux: ["Jeu. 17 h", "Sam. 10 h", "Lun. 9 h"], art: [["Costume deux pièces", "Trois semaines, deux essayages", 120000], ["Boubou de cérémonie", "Broderie au choix", 85000], ["Retouches", "Sous 48 heures", 5000]], intro: "Bonjour, je souhaite prendre mes mesures pour :", rep: "C’est noté. Apportez les chaussures que vous porterez." },
    btp: { nom: "Lagune Construction", titre: "Bâtir, du plan aux clés", img: "btp", c: "#A84A12", sansPrix: 1, creneaux: ["Dans le mois", "Sous 3 mois", "Je me renseigne"], art: [["Maison individuelle", "Étude, gros œuvre, finitions", 0], ["Bureaux et commerces", "Construction ou extension", 0], ["Rénovation", "Diagnostic sur place", 0]], intro: "Bonjour, je souhaite un devis pour :", rep: "Merci. Un ingénieur vous appelle demain matin." },
    bois: { nom: "Atelier Anfa", titre: "Le noyer, fait pour durer", img: "bois", c: "#85502A", sansPrix: 1, creneaux: ["Livraison Casablanca", "Livraison Rabat", "Retrait à l’atelier"], art: [["Fauteuil Anfa", "Noyer et cuir", 0], ["Table basse", "Dimensions au choix", 0], ["Bibliothèque", "Sur mesure", 0]], intro: "Bonjour, je souhaite un prix pour :", rep: "Avec plaisir. Pouvez-vous m’envoyer vos dimensions ?" },
    immo: { nom: "Résidences Lagune", titre: "Votre appartement à Cocody", img: "immo", c: "#1A35C4", sansPrix: 1, creneaux: ["Sam. 10 h", "Sam. 15 h", "Lun. 17 h"], art: [["Appartement 3 pièces", "Grand balcon, parking", 0], ["Appartement 4 pièces", "Vue jardin", 0], ["Duplex", "Terrasse, piscine commune", 0]], intro: "Bonjour, je souhaite visiter :", rep: "Avec plaisir. Votre visite est réservée, à très bientôt." },
    salon: { nom: "Salon Adjoua", titre: "Vos tresses, sans l’attente", img: "salon", c: "#7A4B2A", creneaux: ["Jeu. 11 h", "Jeu. 15 h 30", "Sam. 9 h"], art: [["Tresses", "2 h 30", 15000], ["Soin capillaire", "45 minutes", 12000], ["Manucure", "40 minutes", 7000]], intro: "Bonjour, je souhaite réserver :", rep: "C’est noté. Nous vous rappelons la veille." }
  };
  var ouvre;
  if ($("ecran")) {
    var cle = "createur", pris = [1, 0, 0], cr = 0;
    var dessine = function () {
      var d = D[cle], tot = 0, l = [];
      d.art.forEach(function (a, i) { if (pris[i]) { tot += pris[i] * a[2]; l.push((d.multi ? pris[i] + " x " : "") + a[0]); } });
      $("ecran").innerHTML = '<div class="ph" style="background-image:url(img/' + d.img + '.jpg)"><div><p>' + d.nom + "</p><h3>" + d.titre + '</h3></div></div><div class="co2" style="--c:' + d.c + '">' + d.art.map(function (a, i) {
        return '<div class="art"><div><b>' + a[0] + "</b><small>" + a[1] + "</small></div>" + (d.sansPrix ? "" : "<b>" + dh(a[2]) + "</b>") + '<button type="button" id="art-' + i + '" ' + (d.multi ? 'aria-label="Ajouter ' + a[0] + '">+' + (pris[i] || "") : 'aria-pressed="' + !!pris[i] + '" aria-label="Choisir ' + a[0] + '">' + (pris[i] ? "Choisi" : "Choisir")) + "</button></div>";
      }).join("") + '<div class="crx">' + d.creneaux.map(function (c, i) { return '<button type="button" class="puce" id="cr-' + i + '" aria-pressed="' + (i === cr) + '">' + c + "</button>"; }).join("") + (d.multi ? '<button type="button" class="puce" id="vider">Vider</button>' : "") + "</div></div>";
      $("telephone").innerHTML = '<div class="tel"><div class="wa"><header>Nouveau client<small>Message reçu par ' + d.nom + '</small></header><ol><li>' + (l.length ? d.intro + "\n" + l.join("\n") + "\n" + d.creneaux[cr] + (tot ? "\n" + (d.multi ? "Total : " : "Prix : ") + dh(tot) : "") : "Choisissez un article sur le site.") + "</li>" + (l.length ? '<li class="m">' + d.rep + "</li>" : "") + "</ol></div></div>";
      d.art.forEach(function (a, i) { $("art-" + i).onclick = function () { if (d.multi) pris[i] = Math.min(9, pris[i] + 1); else pris = d.art.map(function (_, j) { return +(j === i); }); dessine(); $("art-" + i).focus(); }; });
      d.creneaux.forEach(function (c, i) { $("cr-" + i).onclick = function () { cr = i; dessine(); $("cr-" + i).focus(); }; });
      if (d.multi) $("vider").onclick = function () { pris = [0, 0, 0]; dessine(); $("vider").focus(); };
    };
    tous("[data-demo]").forEach(function (b) { b.onclick = function () { cle = b.dataset.demo; pris = [1, 0, 0]; cr = 0; tous("[data-demo]").forEach(function (x) { x.setAttribute("aria-pressed", x === b); }); dessine(); }; });
    ouvre = function (k) { var b = document.querySelector('[data-demo="' + k + '"]'); if (b) b.click(); };
    if (lit("demo")) { ouvre(lit("demo")); garde("demo", null); } else dessine();
  }
  tous("[data-vers]").forEach(function (a) { a.addEventListener("click", function () { if ($("ecran")) ouvre(a.dataset.vers); else garde("demo", a.dataset.vers); }); });

  /* diagnostic : question, points, priorité si non */
  var Z = [
    ["Votre fiche Google est-elle complète, avec horaires et photos ?", 15, "Compléter votre fiche Google"],
    ["Avez-vous un site internet à jour ?", 15, "Créer ou moderniser votre site"],
    ["Votre site s’affiche-t-il bien et vite sur un téléphone ?", 10, "Rendre votre site rapide sur téléphone"],
    ["Peut-on vous écrire sur WhatsApp en un geste ?", 10, "Ajouter un bouton WhatsApp partout"],
    ["Publiez-vous au moins une fois par semaine ?", 10, "Publier chaque semaine"],
    ["Répondez-vous aux messages dans la journée ?", 15, "Répondre aux messages le jour même"],
    ["Rappelez-vous les personnes qui ont demandé un prix ?", 15, "Relancer les demandes de prix"],
    ["Savez-vous combien de demandes vous recevez par mois ?", 10, "Compter vos demandes chaque mois"]];
  if ($("quiz")) {
    var rep = [];
    $("quiz").innerHTML = Z.map(function (z, i) { return '<fieldset class="qq"><legend>' + z[0] + '</legend><span><button type="button" class="puce" id="oui-' + i + '" aria-pressed="false">Oui</button><button type="button" class="puce" id="non-' + i + '" aria-pressed="false">Non</button></span></fieldset>'; }).join("");
    var note = function () {
      var s = 0, n = 0, m = [];
      Z.forEach(function (z, i) { if (rep[i] !== undefined) { n++; if (rep[i]) s += z[1]; else m.push(i); } $("oui-" + i).setAttribute("aria-pressed", rep[i] === true); $("non-" + i).setAttribute("aria-pressed", rep[i] === false); });
      m.sort(function (a, b) { return Z[b][1] - Z[a][1]; });
      var fini = n === Z.length, f = OFFRE.offres[m.some(function (i) { return i < 4; }) ? 0 : m.indexOf(6) >= 0 ? 2 : 1];
      $("q-et").textContent = fini ? "Votre résultat" : n + " réponse" + (n > 1 ? "s" : "") + " sur " + Z.length;
      $("q-sc").textContent = s; $("q-sc").parentNode.hidden = !fini; $("q-ja").style.width = (fini ? s : n / Z.length * 100) + "%";
      $("q-ti").textContent = !fini ? "Vos priorités apparaîtront ici" : !m.length ? "Vos bases sont solides" : s >= 60 ? "De bonnes bases, quelques fuites" : "Des clients vous échappent";
      $("q-pr").innerHTML = m.slice(0, 3).map(function (i) { return "<li>" + Z[i][2] + "</li>"; }).join("");
      $("q-fo").textContent = !fini ? "" : m.length ? "Point de départ conseillé : " + f.nom + ", à partir de " + montant(f.prix) + (f.unique ? " HT, une seule fois." : " HT par mois.") : "Un audit complet vous dira où chercher la suite.";
      $("q-wa").hidden = !fini;
      $("q-wa").href = lien("Bonjour KWK-COM, je voudrais mon diagnostic gratuit.\nMon score : " + s + "/100" + (m.length ? "\nMes priorités : " + m.slice(0, 3).map(function (i) { return Z[i][2]; }).join(", ") : "") + "\nMon entreprise et mes pages : ");
    };
    Z.forEach(function (z, i) { $("oui-" + i).onclick = function () { rep[i] = true; note(); }; $("non-" + i).onclick = function () { rep[i] = false; note(); }; });
    note();
  }

  /* avant / après */
  if ($("curseur")) $("curseur").oninput = function () { $("compare").style.setProperty("--x", this.value + "%"); };

  /* FCFA, dirham ou euro */
  function devise(d) {
    DEVISE = d; garde("devise2", d);
    tous("[data-devise]").forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.devise === d); });
    calcule(); if ($("quiz")) note();
    tous("data").forEach(function (x) { x.textContent = montant(+x.value); });
  }
  tous("[data-devise]").forEach(function (b) { b.onclick = function () { devise(b.dataset.devise); if (lit("choix")) calcule(true); remplirDevis(); }; });

  /* accueil : les packs se déroulent sous « Nos offres » */
  if ($("b-offres")) $("b-offres").onclick = function () { var o = $("nos-offres").hidden; $("nos-offres").hidden = !o; this.setAttribute("aria-expanded", o); };

  /* devis */
  function remplirDevis() { var s = lit("choix") || ""; $("d-sell").hidden = !s; $("d-sel").value = s; $("d-sel").rows = Math.max(5, s.split("\n").length + 1); }
  if ($("devis")) {
    var texte = function () {
      var v = function (i) { return $(i).value.trim(); }, l = ["Bonjour KWK-COM, je souhaite un devis.", "Nom : " + v("d-nom")];
      if (v("d-ent")) l.push("Entreprise : " + v("d-ent")); l.push("Téléphone : " + v("d-tel")); if (v("d-ville")) l.push("Ville : " + v("d-ville"));
      l.push("Besoin : " + v("d-bes"), "Budget : " + v("d-bud")); if (!$("d-sell").hidden && v("d-sel")) l.push(v("d-sel")); if (v("d-msg")) l.push("Message : " + v("d-msg"));
      return l.join("\n");
    };
    var envoi = function (e) {
      var ko = ["d-nom", "d-tel"].filter(function (i) { var x = !$(i).value.trim() || (i === "d-tel" && $(i).value.replace(/\D/g, "").length < 9); $(i).setAttribute("aria-invalid", x); return x; });
      $("d-err").hidden = !ko.length;
      if (ko.length) { e.preventDefault(); $("d-err").textContent = ko[0] === "d-nom" ? "Indiquez votre nom pour que nous puissions vous répondre." : "Indiquez un numéro de téléphone complet."; $(ko[0]).focus(); return; }
      $("d-wa").href = lien(texte()); $("d-mail").href = "mailto:" + OFFRE.mail + "?subject=" + encodeURIComponent("Demande de devis") + "&body=" + encodeURIComponent(texte());
    };
    $("d-wa").addEventListener("click", envoi); $("d-mail").addEventListener("click", envoi);
    $("devis").addEventListener("submit", function (e) { e.preventDefault(); $("d-wa").click(); });
    remplirDevis();
  }
  devise({ mad: "mad", eur: "eur" }[lit("devise2")] || "xof");
  if (lit("choix")) { calcule(true); remplirDevis(); }
  if (vues.length) { addEventListener("hashchange", route); route(); }

  /* aperçu : garder la saisie si la page est republiée */
  var h = null;
  if (h && h.ready && $("devis")) {
    var champs = ["d-nom", "d-ent", "d-tel", "d-ville", "d-bes", "d-bud", "d-msg"];
    h.snapshot(function () { return { f: champs.map(function (i) { return $(i).value; }) }; });
    h.ready(function (d) { if (d && d.f) champs.forEach(function (i, n) { if (d.f[n]) $(i).value = d.f[n]; }); });
  }
})();
