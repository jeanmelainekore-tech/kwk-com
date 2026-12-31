/* Toute l’offre KWK-COM est ici. Montants hors taxes.
   Chaque prix a un montant rond par devise. La clé (en euros) est celle des balises <data value="…"> de index.html. */
var OFFRE = {
  tel: "2250710387033", mail: "contact@kwk-com.com",
  prix: {
    825: { xof: 540000, mad: 9000 },
    320: { xof: 210000, mad: 3500 },
    500: { xof: 330000, mad: 5500 },
    75: { xof: 50000, mad: 850 }, /* page de site supplémentaire */
    /* clients déjà équipés */
    460: { xof: 300000, mad: 5000 }, /* refonte de site */
    185: { xof: 120000, mad: 2000 }, /* création de 3 réseaux */
    535: { xof: 350000, mad: 5900 }, /* site neuf */
    380: { xof: 250000, mad: 4200 }, /* boutique ajoutée */
    610: { xof: 400000, mad: 6700 }, /* refonte de boutique */
    490: { xof: 320000, mad: 5400 }, /* refonte site et réseaux */
    /* options */
    45: { xof: 30000, mad: 500 }, /* réseau en plus */
    115: { xof: 75000, mad: 1250 }, /* blog et 3 articles */
    230: { xof: 150000, mad: 2500 }, /* logo et identité ; paiement en ligne */
    55: { xof: 35000, mad: 600 }, /* entretien d’un site, par mois */
    90: { xof: 60000, mad: 1000 } /* entretien d’une boutique, par mois */
  },
  offres: [
    { id: "lancement", nom: "Lancement", prix: 825, unique: 1 },
    { id: "presence", nom: "Présence", prix: 320 },
    { id: "croissance", nom: "Croissance", prix: 500 }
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
