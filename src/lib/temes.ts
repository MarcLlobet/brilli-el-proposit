import type { Element } from "./astres.ts";
import type { Lloc } from "./llocs.ts";

export interface Tema {
  /** Propòsit tal com surt al formulari; completa «El 2027 vull…» */
  proposit: string;
  /** Arrels que el delaten quan algú se l’escriu a mà (català i castellà, sense accents) */
  pistes: RegExp;
  /** Zona de la cara que li correspon a la fisiognomia xinesa */
  lloc: Lloc;
  palau: string;
  raoLloc: string;
  /** Com hi ajuda cada element, quan és el que falta */
  elements: Record<Element, string>;
}

export const TEMES: Tema[] = [
  {
    proposit: "fer més esport",
    pistes:
      /\b(?:esport|deport|gimn|gym|corr|marat|escala|nedar|nadar|ioga|yoga|bici|entren|moure|mover|(?:pes|sa|cos)\b|peso|salut|salud|futbol|padel|ball|bail)/,
    lloc: "pomul",
    palau: "Els pòmuls són les muntanyes de la cara",
    raoLloc:
      "Qui llegia rostres hi mirava la força d’una persona. El brilli marca el cim, i pujar-hi ja és cosa de les teves cames.",
    elements: {
      fusta:
        "Fa créixer múscul com fa créixer branques: a poc a poc i sense saltar-se cap setmana.",
      foc: "És l’escalf abans d’arrencar. Sense foc, l’esport es queda a la bossa.",
      terra: "És el terra que et torna la força a cada gambada.",
      metall: "És la disciplina: l’hora marcada que no es negocia.",
      aigua: "És la suor, i també el que et fa continuar quan el cos ja no vol.",
    },
  },
  {
    proposit: "anar amb més calma",
    pistes:
      /\b(?:calma|tranquil|estres|estress|dormi|descans|relax|medit|pausa|poc a poc|paciencia|ansie|respira|parar|silenci)/,
    lloc: "arrel",
    palau: "L’arrel del nas és el palau de la salut",
    raoLloc:
      "És on es pessiga la gent quan ja no pot més. Avui, en lloc de dos dits, hi va un brilli.",
    elements: {
      fusta: "Un arbre no té pressa i sempre acaba arribant a dalt.",
      foc: "És el foc de l’espelma, no el de l’incendi. Te’n faltava del que escalfa sense cremar.",
      terra: "És pes a la planta dels peus, just quan el cap et marxa.",
      metall: "Talla tot el que no toca avui. La calma és el que queda.",
      aigua: "Es fa plana tota sola quan ningú no la remena.",
    },
  },
  {
    proposit: "enamorar-me",
    pistes:
      /\b(?:enamor|amor|parella|pareja|novi|nuvi|lligar|ligar|cita|casar-me|casarme|estimar|querer|tinder|peto\b|beso|sexe|follar)/,
    lloc: "cuaUll",
    palau: "La cua de l’ull és el palau del matrimoni",
    raoLloc: "S’hi llegien els amors que han de venir. Si hi brilla alguna cosa, és que en ve un.",
    elements: {
      fusta: "L’amor també és una planta: cal regar-la i, sobretot, sortir a plantar-la.",
      foc: "Et faltava la guspira. Ara la portes a la cara i només cal algú que s’hi acosti.",
      terra: "Enamorar-se és caure, i la terra és qui et recull.",
      metall: "Et treu la por de sobre d’un tall. Digues-li hola.",
      aigua: "Deixa’t portar una mica. No es pot nedar sense mullar-se.",
    },
  },
  {
    proposit: "canviar de feina",
    pistes:
      /\b(?:feina|trabaj|treball|curro|sou\b|sueldo|ascens|negoci|empresa|client|jefe|projecte|proyecto|carrera|emprend|empren|autonom)/,
    lloc: "front",
    palau: "El mig del front és el palau de la carrera",
    raoLloc: "Com més clar i lluminós, més amunt s’arriba. El teu ja no pot ser més lluminós.",
    elements: {
      fusta: "És la branca nova. No surt fins que deixes d’aferrar-te a la vella.",
      foc: "És el que es nota quan parles d’una feina que sí que vols.",
      terra: "Fa que puguis saltar: ningú no agafa impuls des del fang.",
      metall: "És el coratge de tallar. La carta de renúncia també és una eina.",
      aigua: "Troba la sortida encara que li tanquin el pas.",
    },
  },
  {
    proposit: "estalviar",
    pistes:
      /\b(?:estalvi|ahorr|diner|euro|gastar|hipoteca|pis\b|piso|casa\b|deute|deuda|rica?\b|invert|comprar)/,
    lloc: "nas",
    palau: "El nas és el palau de la riquesa",
    raoLloc:
      "Les aletes són les portes de la caixa, i per això s’escapen els diners. El brilli hi fa de pany.",
    elements: {
      fusta: "Els diners tranquils creixen com els boscos: sense que ningú els miri.",
      foc: "Encén el llum abans de pagar. Molts tiquets, amb llum, no es firmen.",
      terra: "És la guardiola: guarda el que hi enterres i no pregunta.",
      metall: "És la moneda mateixa. Se’n va amb qui no en porta.",
      aigua: "A la Xina l’aigua són diners. Et falta aixeta, i també et falta tap.",
    },
  },
  {
    proposit: "viatjar més",
    pistes:
      /\b(?:viatj|viaj|xina|china|japo|mon\b|mundo|vacanc|vacacion|avio|avion|volar|platja|playa|muntany|montan|interrail|conduir)/,
    lloc: "templa",
    palau: "Les temples són el palau dels viatges",
    raoLloc: "S’hi miraven els camins llargs i les cases lluny de casa. El teu mapa comença aquí.",
    elements: {
      fusta: "Fa que les arrels no et lliguin: també hi ha llavors que viatgen.",
      foc: "És el sol de l’altre hemisferi, que ara mateix escalfa algú que no ets tu.",
      terra: "És el camí. Se’n fa trepitjant-ne.",
      metall: "És l’ala, el rail i l’àncora quan es lleva.",
      aigua: "És el mar que hi ha entre tu i el lloc on vols anar.",
    },
  },
  {
    proposit: "aprendre coses noves",
    pistes:
      /\b(?:apren|estudi|llegi|leer|idioma|angles|ingles|frances|alemany|catala|xines|chino|italia|japones|curs|llibre|libro|examen|oposici|universi|master|carnet|saber|cuinar|cocinar|programar)/,
    lloc: "dalt",
    palau: "Dalt del front hi ha el palau dels pares",
    raoLloc:
      "És el lloc de tots els qui t’han ensenyat alguna cosa. El brilli guarda cadira per al següent.",
    elements: {
      fusta: "És el paper, el llapis i el brot verd: tot el que cal per començar.",
      foc: "Il·lumina. Aprendre és encendre un llum en una habitació que ja tenies.",
      terra: "Fa que el que aprens s’hi quedi, en lloc de marxar amb el vent.",
      metall: "Esmola. Una hora cada dia deixa més fil que un cap de setmana sencer.",
      aigua: "És la saviesa dels vells xinesos: omple qualsevol forma que li donis.",
    },
  },
  {
    proposit: "crear més",
    pistes:
      /\b(?:crea|escri|pint|dibuix|dibuj|music|cancon|cancion|canta|guitarra|piano|arte?\b|foto|peli|curt|film|teatre|disseny|disen|novel|poesi|fer un|cosir|ceramic)/,
    lloc: "llagrima",
    palau: "Sota l’ull hi ha el palau dels fills",
    raoLloc:
      "Allà hi miraven tot el que una persona portaria al món. Les teves obres també compten.",
    elements: {
      fusta: "És la llavor. Fins i tot les idees estranyes necessiten un test.",
      foc: "És la mania que no et deixa dormir. Et convé una mica d’insomni bo.",
      terra: "És el fang de les mans: les idees no existeixen fins que embruten.",
      metall: "Et dona el tall. Acabar una obra és saber què en treus.",
      aigua: "És d’on surten les imatges. No la forcis: obre l’aixeta cada dia.",
    },
  },
  {
    proposit: "veure més els amics",
    pistes:
      /\b(?:amic|amig|famili|fill|hij|pare|mare|padre|madre|avi|abuel|germa|herman|gent\b|quedar|trucar|llamar|social|veure mes)/,
    lloc: "cella",
    palau: "Les celles són el palau dels germans",
    raoLloc: "I els amics són els germans que es trien. El brilli els fa lloc a taula.",
    elements: {
      fusta: "Els amics fan ombra, però de la bona. Rega’ls amb trucades.",
      foc: "És la llar on s’ajunta tothom. Algú l’ha d’encendre: et toca.",
      terra: "És la taula parada. Tu posa-la, que ells ja vindran.",
      metall: "És la data tancada. «A veure si quedem» no és cap metall.",
      aigua: "Porta la gent d’una banda a l’altra. Deixa’t arrossegar a plans que no són teus.",
    },
  },
  {
    proposit: "deixar un mal hàbit",
    pistes:
      /\b(?:(?:deixar|dejar)(?! (?:la feina|el curro|el traba))|fumar|tabac|beure|beber|alcohol|mobil|movil|pantall|instagram|tiktok|vici|habit|ungles|unas|sucre|azucar|procrast|menys|menos|no tornar)/,
    lloc: "piga",
    palau: "La boca és la porta d’entrades i sortides",
    raoLloc: "El rostre hi tenia un funcionari que vigilava què passava. El brilli n’és la placa.",
    elements: {
      fusta: "Allà on treus una mala herba, cal plantar-hi una altra cosa.",
      foc: "Crema el que sobra. Avui és nit de fogueres petites.",
      terra: "Aguanta. El mal hàbit fa soroll deu minuts i després passa.",
      metall: "És el tall net. No serveix de res anar tallant una mica cada dia.",
      aigua: "Se l’emporta. No t’hi baralles: el mires passar.",
    },
  },
  {
    proposit: "dir que no",
    pistes:
      /\b(?:(?:dir|decir) que no|limit|dir el que|valent|por\b|miedo|segur|autoestim|confian|(?:parlar|hablar)(?! (?:be |millor |mejor )?(?:angl|ingl|xin|chin|catal|franc|alem|ital|jap))|vergony|verguen|defens)/,
    lloc: "barbeta",
    palau: "La barbeta és la muntanya del nord",
    raoLloc: "És la que no es mou quan bufa el vent. A partir d’avui, a tu tampoc no et mouran.",
    elements: {
      fusta: "Dona-li al teu no un bon tronc: que es pugui vinclar i no es trenqui.",
      foc: "Dona escalfor a la veu, perquè el no surti sencer i a la primera.",
      terra: "És la línia a terra. Fins aquí, i de bon rotllo.",
      metall: "És el fil: un no curt fa menys mal que un sí llarg.",
      aigua: "No discuteix amb la pedra: l’envolta i continua fent la seva.",
    },
  },
  {
    proposit: "passar-m’ho millor",
    pistes:
      /\b(?:passar-m|passar-ho|pasarl|pasarme|riure|reir|festa|fiesta|divert|gaudi|disfrut|feli[cz]|(?:viure|vivir) la vida|alegr|sortir|salir)/,
    lloc: "clotet",
    palau: "Als racons de la boca s’hi guarda la sort",
    raoLloc: "Si miren amunt, la recullen; si miren avall, vessa. El brilli estira cap amunt.",
    elements: {
      fusta: "Et torna verd. Algú massa madur ja no puja a les taules a ballar.",
      foc: "És la festa. No en tenies, i això s’arregla aquesta mateixa nit.",
      terra: "Fa que gaudeixis del que ja tens al plat, sense mirar el del costat.",
      metall: "És el dring de dues copes. Compta quantes en falten.",
      aigua: "Fa que les hores llisquin. Si mires el rellotge, no val.",
    },
  },
];

/** Per als propòsits escrits a mà que no s’assemblen a cap dels altres. */
export const TEMA_LLIURE: Omit<Tema, "proposit" | "pistes"> = {
  lloc: "entrecelles",
  palau: "Entre les celles hi ha el palau del destí",
  raoLloc:
    "És el primer lloc que miraven els endevins, i on guardaven els desitjos que no s’assemblen a cap altre.",
  elements: {
    fusta: "Fa créixer coses que encara no tenen nom, i la teva n’és una.",
    foc: "Encén el que els altres encara no veuen. A tu ja et fa llum.",
    terra: "Posa terra sota una idea que encara volava.",
    metall: "Retalla el desig fins que li queda una forma clara.",
    aigua: "No té camí marcat, com el teu propòsit. El va fent mentre baixa.",
  },
};
