/* Toute l’offre KWK-COM est ici. Montants hors taxes.
   Chaque prix a un montant rond par devise. La clé (en euros) est celle des balises <data value="…"> de index.html. */
var OFFRE = {
  tel: "2250710387033", mail: "contact@kwk-com.com",
  prix: {
    825: { xof: 540000, mad: 9000 },
    275: { xof: 180000, mad: 3000 },
    415: { xof: 270000, mad: 4500 },
    75: { xof: 50000, mad: 850 } /* page de site supplémentaire */
  },
  offres: [
    { id: "lancement", nom: "Lancement", prix: 825, unique: 1 },
    { id: "presence", nom: "Présence", prix: 275 },
    { id: "croissance", nom: "Croissance", prix: 415 }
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
