/* Toute l’offre KWK-COM est ici. Montants hors taxes.
   Chaque prix a un montant rond par devise. La clé (en euros) est celle des balises <data value="…"> de index.html. */
var OFFRE = {
  tel: "2250710387033", mail: "contact@kwk-com.com",
  prix: {
    825: { xof: 540000, mad: 9000 },
    320: { xof: 210000, mad: 3500 },
    500: { xof: 330000, mad: 5500 },
    60: { xof: 40000, mad: 700 }, /* page de site supplémentaire */
    /* clients déjà équipés */
    305: { xof: 200000, mad: 3400 }, /* refonte de site */
    380: { xof: 250000, mad: 4200 }, /* boutique ajoutée */
    185: { xof: 120000, mad: 2000 }, /* création de 3 réseaux ; paiement en ligne */
    460: { xof: 300000, mad: 5000 }, /* site neuf ; refonte site et réseaux */
    535: { xof: 350000, mad: 5900 }, /* refonte de boutique */
    /* options */
    40: { xof: 25000, mad: 450 }, /* réseau en plus ; entretien d’un site, par mois */
    105: { xof: 70000, mad: 1200 }, /* blog et 3 articles */
    150: { xof: 100000, mad: 1700 }, /* logo et identité */
    75: { xof: 50000, mad: 850 } /* entretien d’une boutique, par mois */
  },
  offres: [
    { id: "lancement", nom: "Lancement", prix: 825, unique: 1 },
    { id: "presence", nom: "Présence", prix: 320 },
    { id: "croissance", nom: "Croissance", prix: 500 },
    { id: "elite", nom: "Élite" } /* sur devis : pas de prix */
  ]
};
var DEVISE = "xof";
function milliers(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, "\u202f"); }
function dh(n) { return milliers(n) + "\u00a0FCFA"; }
/* additionne des prix de l’offre dans la devise affichée */
function somme(l) {
  var t = l.reduce(function (s, p) { return s + (DEVISE === "eur" ? p : OFFRE.prix[p][DEVISE]); }, 0);
  return DEVISE === "xof" ? dh(t) : milliers(t) + "\u00a0" + (DEVISE === "mad" ? "DH" : "€");
}
function montant(p) { return somme([p]); }
