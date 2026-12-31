/* Conversation simulée de l’assistance IA (Atelier Koffi, entreprise fictive).
   Aucun service extérieur : les règles ci-dessous comprennent la demande, s’en souviennent et relancent.
   koffi() ouvre une conversation et rend une fonction : question -> réponse. */
function koffi() {
  var PRIX = { costume: 120000, boubou: 85000, chemise: 25000, retouche: 5000 };
  var NOMS = { costume: ["costume", "costumes"], boubou: ["boubou", "boubous"], chemise: ["chemise", "chemises"], retouche: ["retouche", "retouches"] };
  var NB = { un: 1, une: 1, deux: 2, trois: 3, quatre: 4, cinq: 5, six: 6, sept: 7, huit: 8, neuf: 9, dix: 10 };
  var JOURS = ["dimanche", "lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi"];
  var MOIS = ["janvier", "fevrier", "mars", "avril", "mai", "juin", "juillet", "aout", "septembre", "octobre", "novembre", "decembre"];
  var N = "(\\d{1,2}|un|une|deux|trois|quatre|cinq|six|sept|huit|neuf|dix)";
  var m = { art: {}, delai: null, rdv: null, nom: null, fete: null, attend: null, vu: 0, clos: 0 };
  var nb = function (x) { return NB[x] || parseInt(x, 10) || 1; };
  var simple = function (t) { return t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[’`]/g, "'").replace(/\s+/g, " ").trim(); };
  var liste = function () { return Object.keys(m.art).map(function (k) { return (m.art[k] === 1 ? (k === "chemise" || k === "retouche" ? "une " : "un ") : m.art[k] + " ") + NOMS[k][m.art[k] > 1 ? 1 : 0]; }).join(" et "); };
  var pieces = function () { return Object.keys(m.art).reduce(function (s, k) { return s + (k === "retouche" ? 0 : m.art[k]); }, 0); };
  var total = function () { return Object.keys(m.art).reduce(function (s, k) { return s + m.art[k] * PRIX[k]; }, 0); };
  var duree = function (j) { return j >= 60 ? Math.round(j / 30) + " mois" : j === 30 ? "un mois" : j >= 14 && j % 7 === 0 ? j / 7 + " semaines" : j === 7 ? "une semaine" : j + (j > 1 ? " jours" : " jour"); };

  return function (texte) {
    var q = simple(texte), a = function (r) { return r.test(q); }, rep = [], compris = 0, x;
    var dit = function (t) { compris = 1; if (t) rep.push(t); };
    var avant = m.attend; m.attend = null;

    /* prénom */
    if ((x = texte.match(/(?:je m['’]appelle|mon nom est|au nom de|moi c['’]est)\s+([\p{L}' -]{2,40})/iu))) { m.nom = x[1].trim(); compris = 1; }

    /* articles et quantités */
    var plainte = a(/pas (du tout )?(satisfait|content)|retard|pas (encore )?recu|decu|mecontent|scandale|arnaque|\bnul\b|en colere/), grand = a(/trop (grand|petit|large|serre|long|court)/), refus = a(/pas (le |ce )?(lundi|mardi|mercredi|jeudi|vendredi|samedi|demain)|(pas|plus) (dispo|libre)/);
    var diff = a(/difference|costume ou (un )?boubou|boubou ou (un )?costume/), veutBudget = q.replace(/(\d) (?=\d{3})/g, "$1").match(/(\d{5,7})/);
    if (a(/(plutot|finalement|a la place)/) && a(/costume|boubou|chemise|retouche/)) m.art = {};
    var neuf = 0;
    if (!plainte && !grand && !diff) [["costume", "costumes?|costard|smoking|veste"], ["boubou", "boubous?|bazin|tenue traditionnelle"], ["chemise", "chemises?"], ["retouche", "retouches?|ourlets?|raccourcir|elargir|reprendre un|ajuster"]].forEach(function (c) {
      var r = q.match(new RegExp("(?:" + N + "\\s+)?(?:" + c[1] + ")(?![a-z])"));
      if (r && !new RegExp("pas (de |d'un |un )?(" + c[1] + ")").test(q)) { var n = r[1] ? nb(r[1]) : m.art[c[0]] || 1; if (m.art[c[0]] !== n) neuf = 1; m.art[c[0]] = n; compris = 1; }
    });
    if ((x = q.match(new RegExp("mes " + N + " (temoins|garcons|freres|fils|amis|collegues|cousins)")))) { var g = nb(x[1]) + (a(/\bmoi\b|\bje\b/) ? 1 : 0); m.art.costume = g; neuf = 1; compris = 1; rep.push("Pour vous tous, cela fait " + g + " costumes assortis, chacun à ses mesures."); }
    else if (!neuf && pieces() && avant !== "heure" && avant !== "nom" && (x = q.match(new RegExp("(?:^|(?:il (?:m'|nous )?en faut|j'en veux|plutot|pour|on est|nous sommes|on sera|alors|finalement|non,?) )" + N + "(?: personnes?)?[ .!?]*$"))) && !a(/\d ?h/)) { var k0 = Object.keys(m.art)[0]; m.art[k0] = nb(x[1]); neuf = 1; compris = 1; }

    /* occasion et date */
    if ((x = q.match(/mariage|marie\b|noces|bapteme|dot\b|funerailles|enterrement|anniversaire|entretien|ceremonie|fete|tabaski|noel|remise de diplome|soiree|bureau|travail/))) { m.fete = /^marie|noces/.test(x[0]) ? "mariage" : x[0]; compris = 1; }
    var date = null, aDom = a(/se deplacer|(venir|passer|vous deplacer) (a la maison|chez|au bureau|a domicile)|venez (a|chez)/);
    if (a(/cadeau|offrir|surprise/)) dit("Belle idée. Nous pouvons préparer un bon à offrir, ou prendre ses mesures discrètement à partir d’un vêtement qui lui va bien.");
    if (aDom) dit("Oui, un tailleur peut se déplacer à Abidjan pour prendre les mesures, pour " + dh(5000) + ". Dites-moi le quartier et je le note."), m.attend = "lieu";
    if (a(/anglais|english|dioula|baoule|arabe/)) dit("Oui, vous pouvez m’écrire en français ou en anglais, et l’équipe parle aussi dioula à l’atelier.");
    if (a(/n'importe quoi|tu comprends (rien|pas)|c'est pas (ca|ma question)|pas repondu|bete\b/)) { dit("Pardon, je vous ai mal compris. Dites-moi en une phrase ce que vous cherchez : un prix, un délai, un rendez-vous ? Sinon, une personne de l’atelier vous rappelle demain à 9 h."); m.attend = "libre"; }
    if ((x = q.match(new RegExp("(?:dans|d'ici|sous|en|reste|a|^) ?" + N + " ?(jours?|semaines?|mois)")))) date = nb(x[1]) * (/^j/.test(x[2]) ? 1 : /^s/.test(x[2]) ? 7 : 30);
    else if (a(/semaine prochaine/) && !a(/rendez|rdv|passer|venir/)) date = 7;
    else if (a(/mois prochain/)) date = 30;
    else if (a(/(ce|le) week ?-?end/)) date = 4;
    else if (a(/(pour|avant) demain|apres[- ]demain/)) date = 2;
    else if ((x = q.match(new RegExp("(\\d{1,2})(?:er)? (" + MOIS.join("|") + ")")))) { var auj = new Date(), d = new Date(auj.getFullYear(), MOIS.indexOf(x[2]), +x[1]); if (d < auj) d.setFullYear(d.getFullYear() + 1); date = Math.max(1, Math.ceil((d - auj) / 864e5)); }
    else if ((x = q.match(/(?:pour|avant) (?:ce |le )?(lundi|mardi|mercredi|jeudi|vendredi|samedi|dimanche)/)) && avant !== "rdv" && avant !== "heure" && !refus && !a(/rendez|rdv|passer|venir|mesure/)) date = (JOURS.indexOf(x[1]) - new Date().getDay() + 7) % 7 || 7;
    if (date !== null) {
      m.delai = date; compris = 1;
      rep.push(date < 10 ? "En " + duree(date) + ", c’est trop court pour une pièce cousue sur mesure : il nous faut dix jours au minimum. Je peux demander à l’atelier s’il reste une veste à ajuster à votre taille."
        : date < 21 ? "En " + duree(date) + ", c’est possible en express : dix jours de travail et un supplément de " + dh(20000) + "."
        : "C’est tout à fait jouable" + (m.fete === "mariage" ? " pour votre mariage" : "") + " : il faut trois semaines, avec deux essayages. Vous avez " + duree(date) + " devant vous.");
    }

    /* tenues de groupe, comparaison, budget */
    if (a(/uniforme|tenues? (de travail|pour (mes|notre|nos|mon))|equipe|employes|personnel\b/)) { m.groupe = 1; dit("Oui, nous habillons aussi les équipes. Une chemise à vos couleurs est à " + dh(25000) + ", avec 10 % de remise dès trois pièces. Le logo peut être brodé."); if (!m.art.chemise) { m.attend = "nombre"; rep.push("Vous êtes combien ?"); } }
    if ((x = q.match(new RegExp("(?:^|on est|nous sommes|on sera|environ) ?" + N + "(?: personnes?)?[ .!]*$"))) && avant === "nombre") { m.art = { chemise: nb(x[1]) }; neuf = 1; compris = 1; }
    if (diff) dit("Le costume est une veste et un pantalon ajustés, à " + dh(120000) + ". Le boubou est une tenue ample et brodée, plus légère et plus traditionnelle, à " + dh(85000) + ". Pour le travail, je dirais le costume. Pour une cérémonie en famille, le boubou.");
    if (veutBudget) {
      var bu = +veutBudget[1], du = total();
      dit(du && du <= bu ? "Votre budget suffit : " + liste() + ", c’est " + dh(du) + "." : bu >= 120000 ? "Avec " + dh(bu) + ", vous pouvez avoir un costume complet" + (bu >= 145000 ? " et une chemise" : "") + "." : bu >= 85000 ? "Avec " + dh(bu) + ", le boubou de cérémonie à " + dh(85000) + " rentre dans votre budget. Pour un costume, il manquerait " + dh(120000 - bu) + ", mais vous ne payez que la moitié à la commande." : bu >= 25000 ? "Avec " + dh(bu) + ", je vous propose une chemise sur mesure à " + dh(25000) + "." : "Avec " + dh(bu) + ", nous pouvons redonner vie à une tenue que vous avez déjà, avec une retouche.");
    }

    /* prix */
    var delaiQ = a(/combien de (temps|jours|semaines)|\bdelai|pret(e|s)? quand/);
    var prix = !veutBudget && !diff && a(/prix|tarif|combien|cout|\bcb\b|c'est a cmb|cmb|budget/) && !delaiQ && !a(/livraison|livre/);
    if (Object.keys(m.art).length && !veutBudget && (prix || neuf && !delaiQ)) {
      var t = total(), seul = Object.keys(m.art).length === 1 && pieces() + (m.art.retouche || 0) === 1;
      if (m.art.retouche && seul) dit("Les retouches commencent à " + dh(5000) + ", et c’est prêt sous 48 heures.");
      else dit((seul ? "Comptez " + dh(t) + " pour " + liste() + " sur mesure, essayages compris." : "Pour " + liste() + ", cela fait " + dh(t) + ".") + (pieces() >= 3 ? " À partir de trois pièces, vous avez 10 % de remise : " + dh(Math.round(t * .9)) + "." : ""));
    } else if (prix) dit("Le costume deux pièces est à " + dh(120000) + ", le boubou à " + dh(85000) + ", la chemise à " + dh(25000) + ". Les essayages sont compris.");

    /* questions sur l’atelier */
    var heures = a(/ouvert|ouvre|ferme|horaire|a quelle heure|dimanche/);
    if (heures) dit(a(/dimanche/) ? "Le dimanche, l’atelier est fermé. Nous sommes ouverts du lundi au samedi, de 9 h à 18 h." : a(/samedi/) ? "Oui, le samedi aussi, de 9 h à 18 h." : "L’atelier est ouvert du lundi au samedi, de 9 h à 18 h. Ce soir il est fermé, mais je peux déjà préparer votre visite.");
    if (a(/ou (etes|se trouve|est l|es[- ]tu|vous etes|c'est)|vous etes ou|c'est ou|adresse|situe|quartier|localisation|cocody|yopougon|plan\b/)) dit("L’atelier est à Cocody, à Abidjan. Je vous envoie la position exacte avec la confirmation du rendez-vous.");
    if (!aDom && a(/livr|domicile|expedi|envoyer a|envoi|bouake|yamoussoukro|san pedro|a l'interieur|etranger|france/)) dit(a(/bouake|yamoussoukro|san pedro|interieur/) ? "Oui, nous envoyons par car dans tout le pays. Il faut juste venir une fois pour les mesures." : a(/france|etranger/) ? "Nous pouvons expédier à l’étranger, avec des frais calculés selon le pays. L’atelier vous donnera le montant exact." : "Oui, nous livrons à Abidjan pour " + dh(2000) + ". Les mesures, elles, se prennent à l’atelier.");
    if (a(/pay|wave|orange money|\bmomo\b|mtn|moov|carte|especes|cash|virement/)) dit("Vous pouvez payer par Wave, Orange Money, MTN ou en espèces" + (a(/carte/) ? ". Nous ne prenons pas encore la carte bancaire." : ".") + (a(/fois|tranche|echelonn/) ? " Et oui, en deux fois : la moitié à la commande, le reste à la livraison." : ""));
    else if (a(/acompte|avance|deux fois|plusieurs fois|tranche|credit/)) dit("Vous réglez la moitié à la commande et le reste quand vous récupérez votre tenue.");
    if (a(/\bchere?s?\b|remise|reduction|diminu|dernier prix|rabais|negoci|\bmoins\b|promo|baisse|faveur|un geste/)) dit(pieces() >= 3 ? "La remise de 10 % est déjà comptée. C’est le mieux que je puisse vous proposer." : "Je comprends. Le prix comprend le tissu, la coupe et deux essayages. Pour une seule pièce il est fixe, mais dès trois pièces vous avez 10 % de remise.");
    if (a(/tissu|matiere|\blaine|coton|\blin\b|wax|pagne/)) dit(a(/(mon|propre|apporter|ramener|j'ai (deja )?(un|le|mon)).*(tissu|pagne|wax)/) ? "Oui, vous pouvez apporter votre tissu : nous retirons alors son prix de la facture. Prévoyez trois mètres pour un costume." : a(/chaleur|chaud|leger/) ? "Avec la chaleur, je vous conseille un lin ou une laine froide : c’est léger et ça se froisse peu." : "Nous travaillons la laine froide, le lin, le coton, le wax et le bazin. Pour Abidjan, la laine froide est idéale : légère et toujours nette.");
    else if (a(/chaleur|chaud|leger|transpir/)) dit("Avec la chaleur, je vous conseille un lin ou une laine froide : c’est léger et ça se froisse peu.");
    if (a(/couleur|bleu|noir|blanc|gris|beige|vert|bordeaux|marron|rouge/)) dit((x = q.match(/bleu|noir|blanc|gris|beige|vert|bordeaux|marron|rouge/)) ? (x[0] === "noir" ? "Le noir est très élégant le soir. En journée, un bleu nuit est souvent plus doux sur les photos." : "Très bon choix, le " + x[0] + ". Nous en avons plusieurs nuances, à voir en vrai à l’atelier.") : (m.fete === "mariage" ? "Pour un mariage, le bleu nuit et le beige sont les plus demandés." : "Toutes les couleurs courantes sont possibles. Le bleu nuit va à presque tout le monde.") + " Nous vous montrons les échantillons à l’atelier.");
    if (!diff && a(/conseil|recommand|quoi mettre|que mettre|je ne sais pas|j'hesite|proposez|suggere|quel (modele|style|genre)|difference entre/) && !a(/tissu|matiere|couleur|chaud/)) dit(m.fete === "mariage" ? "Pour un mariage, je vous conseille un costume bleu nuit en laine froide, avec une chemise blanche. Si la cérémonie est traditionnelle, un boubou brodé est magnifique." : m.fete === "entretien" || m.fete === "bureau" || m.fete === "travail" ? "Pour le travail, un costume gris ou bleu marine, sobre et bien coupé, vous servira toute l’année." : "Un costume bleu nuit passe partout : cérémonie, travail, soirée. Pour une fête traditionnelle, je choisirais plutôt un boubou brodé.");
    if (a(/enfant|fils\b|garcon|bebe|petit/) && !a(/mes \w+ (fils|garcons)/)) dit((x = q.match(/(\d{1,2}) ans/)) ? "À " + x[1] + " ans, c’est tout à fait possible. Comptez " + dh(70000) + " le costume, avec un peu de marge dans les ourlets pour qu’il suive sa croissance." : "Oui, nous habillons aussi les enfants. Le costume enfant est à " + dh(70000) + ". Quel âge a-t-il ?");
    if (a(/recrut|embauche|stage|emploi|travailler (chez|avec) vous|apprenti/) && !a(/entretien/)) dit("Envoyez-moi quelques lignes sur votre parcours, je les transmets au patron. Il répond lui-même aux candidatures.");
    if (a(/qualite|solide|serieux|confiance/)) dit("Chaque pièce est coupée à la main, essayée deux fois, et reprise gratuitement pendant un mois si besoin. Vous pouvez venir voir les finitions à l’atelier avant de vous décider.");
    if (a(/machine a coudre|cousez|fabriqu|fait main|a la main/)) dit("Tout est coupé à la main et cousu à l’atelier, à Cocody. Vous pouvez voir les tailleurs travailler quand vous venez.");
    if (a(/cheque/)) dit("Nous ne prenons pas les chèques. Vous pouvez régler par Wave, Orange Money, MTN ou en espèces.");
    if (a(/depuis (quand|combien)|experience|anciennete/)) dit("Le patron coud depuis plus de quinze ans, et l’atelier compte quatre tailleurs.");
    if (a(/parking|garer|taxi/)) dit("Vous pouvez vous garer devant l’atelier, et les taxis connaissent bien l’adresse.");
    if (a(/facture|\brecu\b/) && !plainte) dit("Oui, nous faisons une facture au nom de votre entreprise.");
    if (a(/femme|fille\b|robe|dame|tailleur pour/)) dit("Pour les femmes, nous faisons des tailleurs-pantalons sur mesure, à partir de " + dh(130000) + ". Les robes, en revanche, ne sont pas notre spécialité.");
    if (!grand && a(/\btaille|\bgros|\bgrand|mince|\bronde?s?\b|xxl|corpulen|ventre/)) dit("Tout est cousu sur vos mesures, donc toutes les tailles vont, au même prix.");
    if (a(/photo|modele|exemple|catalogue|realisation|voir (vos|ce que)/)) dit("Vous avez nos modèles dans le catalogue de ce compte. Vous pouvez aussi m’envoyer la photo d’une tenue qui vous plaît : l’atelier s’en inspire.");
    if (a(/combien de temps|delai|combien de (jours|semaines)|pret(e|s)? (quand|en)|quand.*pret|duree|\burgent|express|vite|rapide|presse\b/) && date === null) dit("Il faut trois semaines, avec deux essayages. En express, nous livrons en dix jours, pour " + dh(20000) + " de plus.");
    if (a(/garantie|trop (grand|petit|large|serre|long|court)|si (ca|c'est|elle|il) .*(pas|mal)|rembours|probleme|rate|defaut/) && !plainte) dit("S’il y a quoi que ce soit à reprendre, nous corrigeons gratuitement pendant un mois.");
    if (plainte) dit("Je suis désolée pour cette situation. Je préviens tout de suite le responsable, qui vous appelle demain à 9 h. Pouvez-vous me donner votre nom et la date de la commande ?");
    var qui = a(/robot|\bia\b|intelligence artificielle|humain|vraie personne|qui (es[- ]tu|etes[- ]vous)|une machine|(vous etes|tu es) qui|ton nom|comment tu t'appelles/);
    if (qui) dit("Je suis l’assistante virtuelle de l’Atelier Koffi : une IA, pas une personne. Je connais les tarifs, les délais et l’agenda, et je passe la main à l’équipe quand il le faut.");
    else if (a(/parler a (quelqu|une personne|un|m)|conseiller|responsable|appelez|m'appeler|telephone|numero|joindre/)) dit("Bien sûr. Je transmets notre conversation à l’équipe : quelqu’un vous rappelle demain dès 9 h, vous n’aurez rien à répéter.");
    if (a(/que (faites|fais|proposez|vendez)|vous faites quoi|tu fais quoi|vos services|vous vendez|c'est quoi/) && !compris) dit("Nous sommes tailleurs : costumes, boubous, chemises et retouches, tout sur mesure. Je peux vous donner un prix, vérifier un délai ou réserver vos essayages.");
    if (a(/chaussure|cravate|ceinture|noeud|accessoire|parfum|montre\b/)) dit("Nous ne vendons pas d’accessoires, mais nous vous conseillons pour les assortir. Apportez vos chaussures à l’essayage : la longueur du pantalon en dépend.");
    if (a(/apporter|ramener|prevoir|preparer/) && !a(/tissu|pagne|wax/)) dit("Venez avec les chaussures que vous porterez, et une photo du style que vous aimez si vous en avez une.");

    /* rendez-vous */
    var h = q.match(/(\d{1,2}) ?(?:h|heures?)(?:\b|\d)/) || (avant === "heure" ? q.match(/(\d{1,2})/) : null), j = heures || date !== null || refus ? null : q.match(/lundi|mardi|mercredi|jeudi|vendredi|samedi|demain/);
    var veut = !aDom && a(/rendez|rdv|passer|venir|reserver|mesures?\b|dispo|creneau|essayage/) && !a(/ce (n'est|soir)/);
    if (a(/annul|deplacer|reporter|changer (le|mon|de) (rendez|rdv|jour|heure)/) && m.rdv) { m.rdv = null; m.clos = 0; dit("C’est annulé, pas de souci. Quel autre jour vous arrange ?"); m.attend = "rdv"; }
    else if (refus && !m.rdv) { dit("Pas de souci. J’ai aussi jeudi à 17 h ou lundi à 9 h. Qu’est-ce qui vous arrange ?"); m.attend = "rdv"; }
    else if (h && !j && m.rdv && +h[1] >= 9 && +h[1] <= 17) { compris = 1; m.rdv = m.rdv.split(" ")[0] + " à " + h[1] + " h"; m.clos = 0; }
    else if (j || (h && (avant === "rdv" || avant === "heure" || veut))) {
      var jour = j ? j[0] : m.jour || "samedi", he = h ? +h[1] : 0; compris = 1;
      if (h && (he < 9 || he > 17)) { m.jour = jour; rep.push("À " + he + " h, l’atelier est fermé. Le dernier rendez-vous est à 17 h. Quelle heure vous irait ?"); m.attend = "heure"; }
      else if (h) { m.jour = jour; m.rdv = jour + " à " + he + " h"; m.clos = 0; }
      else { m.jour = jour; rep.push((jour === "demain" ? "Demain" : "Le " + jour) + ", j’ai 10 h ou 16 h. Qu’est-ce qui vous arrange ?"); m.attend = "heure"; }
    } else if (veut && !m.rdv) dit();

    /* oui, non, nom donné en réponse */
    var oui = a(/^(oui|ouais|ok|okay|d'accord|dac|ca marche|parfait|c'est bon|volontiers|bien sur|yes|vas[- ]y|allez|super|exact)/), non = a(/^(non|nan|pas (maintenant|encore|vraiment)|plus tard|je vais reflechir|je reflechis)/) || a(/reflechir|je reviens vers/);
    if (non && a(/reflech/)) oui = false;
    if (oui && avant === "rdv" && !m.rdv) { m.rdv = "samedi à 10 h"; compris = 1; }
    else if (oui && avant === "heure" && !m.rdv) { m.rdv = (m.jour || "samedi") + " à 10 h"; compris = 1; }
    else if (oui && avant === "aide" && !compris) { dit("C’est noté, je leur demande s’il reste une veste à ajuster. Vous aurez la réponse demain à 9 h. Quelle taille portez-vous d’habitude ?"); m.attend = "libre"; }
    else if (oui && !compris) dit("Très bien. Dites-moi ce que vous souhaitez, je m’en occupe.");
    else if (non && !m.attend) { dit(a(/reflech|plus tard|reviens/) ? "Prenez votre temps. Je garde vos informations, vous n’aurez rien à répéter." : "Pas de souci. Dites-moi ce qui vous conviendrait mieux."); m.attend = "libre"; }
    if (!compris && avant === "nom" && q.split(" ").length <= 4 && !/\?|\d/.test(q)) { m.nom = texte.replace(/^(c['’]est|moi|au nom de)\s+/i, "").replace(/[.!]+$/, "").trim(); compris = 1; }

    if (!compris && (x = q.match(/^(?:du |taille |je (?:fais|porte) du )?(\d{2}|s|m|l|xl|xxl)$/))) { dit("Merci, je note la taille " + x[1].toUpperCase() + " pour l’atelier."); m.attend = "libre"; }

    if (!compris && avant === "lieu") { dit("C’est noté : " + texte.trim().replace(/[.!?]+$/, "") + ". L’atelier vous confirme demain matin l’heure de passage du tailleur."); m.attend = "libre"; }

    /* politesse */
    var salut = a(/^(bonjour|bonsoir|salut|slt|bjr|bsr|hello|coucou|hey|hi\b)/), va = a(/^(\S+ )?ca va( bien)?( \?|\?)?$|vous allez bien|comment (allez|vas|tu vas)|la forme/);
    if (va) dit("Je vais bien, merci !");
    var merci = a(/merci|c'est gentil/), adieu = a(/au revoir|bonne (soiree|nuit|journee)|a bientot|a demain|bye/);
    if (salut && !compris && q.split(" ").length <= 4) dit("Bonsoir, ravie de vous lire !");
    if ((merci || adieu) && !rep.length && !non) { m.attend = "libre"; return (m.rdv ? "Avec plaisir" + (m.nom ? ", " + m.nom : "") + ". À " + m.rdv.split(" ")[0] + " !" : "Avec plaisir. Écrivez-moi quand vous voulez, je réponds aussi la nuit.") + (adieu ? " Bonne soirée." : ""); }
    if (salut && rep.length && !m.vu && !va && q.split(" ").length > 4) rep.unshift("Bonsoir !");
    m.vu++;

    /* hors sujet ou inconnu : elle répond quand même, puis revient au besoin */
    if (!compris) {
      if (a(/meteo|pluie|foot|match|president|politique|musique|film|blague|recette|histoire|capitale|\d ?[+x*] ?\d|dieu|amour|celibataire/)) rep.push(a(/blague/) ? "Pourquoi le tailleur ne se perd jamais ? Parce qu’il suit toujours le fil ! Revenons à votre tenue." : a(/celibataire|amour/) ? "Je suis mariée à mon agenda ! Par contre, je peux vous rendre très élégant." : "Là-dessus, l’équipe vous répondrait mieux que moi. Mon domaine, c’est la couture sur mesure.");
      else if (q.length < 3 || !/[aeiouy]/.test(q) || q.split(" ").length === 1) rep.push(["Je n’ai pas bien saisi. Vous pouvez m’en dire un peu plus ?", "Pardon, je n’ai pas compris ce mot. Vous parlez du prix, du délai ou du rendez-vous ?"][m.vu % 2]);
      else {
        var ex = texte.trim().replace(/[?!.\s]+$/, ""); if (ex.length > 60) ex = ex.slice(0, 57).trim() + "…";
        rep.push(["Je note votre question, « " + ex + " », et je la transmets à l’atelier : vous aurez une réponse précise demain à 9 h.", "Je préfère ne pas inventer pour « " + ex + " ». Un tailleur vous répond demain matin.", "Bonne question. Je la passe à l’équipe pour vous donner une réponse sûre."][m.vu % 3]);
      }
    }

    /* relance : une seule question, celle qui manque */
    if (m.rdv && m.nom && !m.clos) {
      m.clos = 1;
      rep.push("C’est réservé, " + m.nom + " : " + m.rdv + ", à l’atelier de Cocody" + (Object.keys(m.art).length ? ", pour " + liste() : "") + ". Vous recevrez un rappel la veille.");
      m.attend = "libre";
    } else if (m.rdv && !m.nom && !m.attend) { rep.push("Je bloque " + m.rdv + ". À quel nom ?"); m.attend = "nom"; }
    if (!m.attend && !m.rdv) {
      var suite = veut || (Object.keys(m.art).length && (m.delai !== null || m.fete && m.demDate)) ? "rdv" : Object.keys(m.art).length && m.delai === null ? "date" : m.delai !== null || m.fete ? "art" : "but";
      if (suite === "date") m.demDate = 1;
      if (suite === "rdv" && m.delai !== null && m.delai < 10 && !veut) suite = "aide";
      if (suite !== m.dern || veut) rep.push({ rdv: "Pour les mesures, samedi à 10 h vous conviendrait ?", date: m.fete ? "Le " + (m.fete === "ceremonie" ? "jour de la cérémonie" : "jour J") + ", c’est quand ?" : "C’est pour quelle date ?", art: "Vous pensez plutôt à un costume ou à un boubou ?", but: "Vous cherchez une tenue pour une occasion particulière ?", aide: "Voulez-vous que je pose la question ?" }[suite]);
      m.dern = suite; m.attend = suite;
    }
    return rep.join(" ");
  };
}
if (typeof module !== "undefined") module.exports = koffi;
