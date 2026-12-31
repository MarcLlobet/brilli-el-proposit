import type { Color } from "./brillis.ts";
import type { Lloc } from "./llocs.ts";

type Raons<T extends string> = [T, string][];

export interface Tema {
  /** Propòsit tal com surt al formulari; completa «El 2027 vull…» */
  proposit: string;
  /** Arrels que el delaten quan algú se l’escriu a mà (català i castellà, sense accents) */
  pistes: RegExp;
  llocs: Raons<Lloc>;
  colors: Raons<Color>;
}

export const TEMES: Tema[] = [
  {
    proposit: "fer més esport",
    pistes: /\b(?:esport|deport|gimn|gym|corr|marat|escala|nedar|nadar|ioga|yoga|bici|entren|moure|mover|(?:pes|sa|cos)\b|peso|salut|salud|futbol|padel|ball|bail)/,
    llocs: [
      ["templa", "A la templa s’hi nota el pols. Quan et toquis el brilli, el cor et recordarà que té ganes de feina."],
      ["pomul", "És la part de la cara que s’encén quan corres. Avui la portes encesa d’entrada; el 2027, te l’hauràs de guanyar."],
      ["front", "És d’on baixa la primera gota de suor. El brilli li guarda el lloc fins que hi arribi la de veritat."],
    ],
    colors: [
      ["vermell", "És el color de la sang quan circula de pressa. Et vol amb pulsacions, no amb excuses."],
      ["verd", "És el semàfor que et faltava: ja pots arrencar, i no cal esperar dilluns."],
      ["turquesa", "És aigua: la de la piscina, la de la dutxa de després i la que t’has de beure."],
    ],
  },
  {
    proposit: "anar amb més calma",
    pistes: /\b(?:calma|tranquil|estres|estress|dormi|descans|relax|medit|pausa|poc a poc|paciencia|ansie|respira|parar|silenci)/,
    llocs: [
      ["entrecelles", "És el que se t’arruga quan vas de bòlit. Si notes que el brilli es mou, afluixa."],
      ["nas", "La calma entra pel nas. Cada cop que el vegis brillar de reüll, una respiració ben llarga."],
      ["barbeta", "Els nervis s’agafen a la mandíbula. El brilli hi fa de pes: deixa-la caure, separa les dents."],
    ],
    colors: [
      ["turquesa", "És el mar un dia sense vent. Emporta-te’l a la cara i no caldrà esperar l’estiu."],
      ["lila", "És l’última llum del vespre, la que surt quan ja no toca fer res més."],
      ["plata", "És la lluna, que fa la volta sencera cada mes i mai no se l’ha vist córrer."],
    ],
  },
  {
    proposit: "enamorar-me",
    pistes: /\b(?:enamor|amor|parella|pareja|novi|nuvi|lligar|ligar|cita|casar-me|casarme|estimar|querer|tinder|peto\b|beso|sexe|follar)/,
    llocs: [
      ["piga", "Una piga vora els llavis fa que la gent es fixi en els llavis. La resta ja és cosa teva."],
      ["cuaUll", "Les mirades que compten es fan de reüll, i ara la teva deixa rastre."],
      ["pomul", "És on se’t noten els colors quan algú t’agrada. Així ja no cal que ho dissimulis."],
    ],
    colors: [
      ["fucsia", "És un vermell que ha perdut la vergonya. Per enamorar-se, primer t’han de veure."],
      ["vermell", "Fa segles que és el color de dir-ho sense dir-ho. No calia inventar res."],
      ["rosa", "És el color de les galtes quan arriba el missatge que esperaves."],
    ],
  },
  {
    proposit: "canviar de feina",
    pistes: /\b(?:feina|trabaj|treball|curro|sou\b|sueldo|ascens|negoci|empresa|client|jefe|projecte|proyecto|carrera|emprend|empren|autonom)/,
    llocs: [
      ["front", "És el primer que entra per la porta en una entrevista. Plantar cara comença aquí."],
      ["cella", "Una cella alçada a temps negocia millor que tres paràgrafs. Ara la teva té reforç."],
      ["entrecelles", "Quan se’t posa una cosa entre cella i cella, no hi ha qui te la tregui. Doncs que hi sigui aquesta."],
    ],
    colors: [
      ["daurat", "És el color de valer el que vals. Recorda’l quan et preguntin quant vols cobrar."],
      ["verd", "És el llum que diu que ja pots sortir. Portes massa estona amb el motor en marxa."],
      ["fucsia", "No hi ha cap currículum que passi desapercebut amb un punt fúcsia a la cara."],
    ],
  },
  {
    proposit: "estalviar",
    pistes: /\b(?:estalvi|ahorr|diner|euro|gastar|hipoteca|pis\b|piso|casa\b|deute|deuda|rica?\b|invert|comprar)/,
    llocs: [
      ["cuaUll", "Perquè recordis que tot allò que t’encapritxa costa un ull de la cara."],
      ["nas", "Per fer calés cal tenir nas. El teu, a partir d’avui, també té una pedra preciosa."],
      ["entrecelles", "És on s’arruga la cara quan et mires el preu dues vegades. Aquesta segona vegada és la que estalvia."],
    ],
    colors: [
      ["daurat", "És la primera moneda de la guardiola. No la gastis abans de les campanades."],
      ["plata", "És calderilla, i d’això es tracta: els estalvis comencen amb monedes que no fan soroll."],
      ["verd", "És el color dels bitllets de cent i de les plantes que ningú no toca: creixen soles."],
    ],
  },
  {
    proposit: "viatjar més",
    pistes: /\b(?:viatj|viaj|xina|china|japo|mon\b|mundo|vacanc|vacacion|avio|avion|volar|platja|playa|muntany|montan|interrail|conduir)/,
    llocs: [
      ["cuaUll", "És on surten les arrugues de mirar lluny amb el sol de cara. Les teves van de camí."],
      ["nas", "Els millors viatges es fan seguint el nas. El teu ja porta un far a la punta."],
      ["templa", "És on descansen les ulleres de sol. El brilli els guarda el lloc fins al primer vol."],
    ],
    colors: [
      ["turquesa", "És l’aigua de la foto que tens desada i encara no has fet tu."],
      ["llima", "És el tall de fruita a la vora del got, en un bar on no entens la carta."],
      ["plata", "És l’ala de l’avió des de la finestreta, just quan surt dels núvols."],
    ],
  },
  {
    proposit: "aprendre coses noves",
    pistes: /\b(?:apren|estudi|llegi|leer|idioma|angles|ingles|frances|alemany|catala|xines|chino|italia|japones|curs|llibre|libro|examen|oposici|universi|master|carnet|saber|cuinar|cocinar|programar)/,
    llocs: [
      ["front", "Just a darrere hi tens la part del cervell que es concentra. Avui li hem posat el llum de porteria."],
      ["cella", "És la que s’aixeca quan preguntes alguna cosa. El 2027 l’has de fer treballar molt."],
      ["templa", "És on et toques quan tens la paraula a la punta de la llengua. Ara hi trobaràs un botó."],
    ],
    colors: [
      ["llima", "És el subratllador. Marca el que importa: tu, avui, i la pàgina u."],
      ["lila", "És el color de la tinta que t’embruta els dits quan prens apunts de debò."],
      ["daurat", "És l’estrelleta que et posaven a la llibreta. Encara fa la mateixa il·lusió."],
    ],
  },
  {
    proposit: "crear més",
    pistes: /\b(?:crea|escri|pint|dibuix|dibuj|music|cancon|cancion|canta|guitarra|piano|arte?\b|foto|peli|curt|film|teatre|disseny|disen|novel|poesi|fer un|cosir|ceramic)/,
    llocs: [
      ["entrecelles", "Totes les coses que s’han acabat fent, algú les tenia entre cella i cella."],
      ["templa", "És on et poses el dit quan busques una idea. Avui, quan l’hi posis, ja n’hi haurà una."],
      ["cuaUll", "Les idees bones no venen de cara: es veuen de reüll. Aquesta ja l’has caçada."],
    ],
    colors: [
      ["fucsia", "El fúcsia no surt a l’arc de sant Martí: se l’inventa el cervell. Fes tu el mateix."],
      ["lila", "És el que passa quan dos colors que no tenien res a veure es posen a parlar."],
      ["llima", "És àcid i desperta. Més val una cosa estranya acabada que una de perfecta al calaix."],
    ],
  },
  {
    proposit: "veure més els amics",
    pistes: /\b(?:amic|amig|famili|fill|hij|pare|mare|padre|madre|avi|abuel|germa|herman|gent\b|quedar|trucar|llamar|social|veure mes)/,
    llocs: [
      ["clotet", "És on neix el riure, i el riure bo és el que es fa en colla."],
      ["pomul", "És on es fan els dos petons d’arribada. Avui qui te’ls faci s’emportarà una mica de brillantor."],
      ["llagrima", "És el camí que fan les llàgrimes de riure. En vols més, d’aquestes."],
    ],
    colors: [
      ["daurat", "És el color del cava quan algú proposa un brindis massa llarg i ningú no el talla."],
      ["rosa", "És el color de les galtes a les fotos de grup, passades les dues."],
      ["turquesa", "És el color dels estius compartits. Convoca el primer sopar abans de Reis."],
    ],
  },
  {
    proposit: "deixar un mal hàbit",
    pistes: /\b(?:(?:deixar|dejar)(?! (?:la feina|el curro|el traba))|fumar|tabac|beure|beber|alcohol|mobil|movil|pantall|instagram|tiktok|vici|habit|ungles|unas|sucre|azucar|procrast|menys|menos|no tornar)/,
    llocs: [
      ["piga", "La majoria de mals hàbits entren per la boca. Aquest brilli s’està a la porta i no deixa passar."],
      ["barbeta", "Per aguantar cal la barbeta alta. Si l’abaixes, el brilli deixa de lluir."],
      ["entrecelles", "Deixar-ho és posar-s’ho entre cella i cella. La resta és repetir-ho cada matí."],
    ],
    colors: [
      ["vermell", "És el color de parar. Mira’t al mirall abans de fer-ho i ja t’ho haurà dit."],
      ["verd", "És el color del que rebrota. Allà on arrenques una cosa, hi creix la següent."],
      ["plata", "És el color d’un mirall acabat de netejar. Comences sense cap marca."],
    ],
  },
  {
    proposit: "dir que no",
    pistes: /\b(?:(?:dir|decir) que no|limit|dir el que|valent|por\b|miedo|segur|autoestim|confian|(?:parlar|hablar)(?! (?:be |millor |mejor )?(?:angl|ingl|xin|chin|catal|franc|alem|ital|jap))|vergony|verguen|defens)/,
    llocs: [
      ["piga", "És a un dit de la boca, just per on ha de sortir el no. El brilli li va obrint camí."],
      ["barbeta", "Alça-la una mica i ja has dit la meitat del que volies dir."],
      ["cella", "Hi ha nos que es diuen només amb la cella. El teu ara se sentirà des de l’altra punta de la sala."],
    ],
    colors: [
      ["vermell", "És el color dels senyals de stop, i ningú no els demana explicacions."],
      ["lila", "És un color que fa anys que surt al carrer a dir que no és no."],
      ["fucsia", "És impossible fer veure que no l’has vist. Amb el teu no, passarà el mateix."],
    ],
  },
  {
    proposit: "passar-m’ho millor",
    pistes: /\b(?:passar-m|passar-ho|pasarl|pasarme|riure|reir|festa|fiesta|divert|gaudi|disfrut|feli[cz]|(?:viure|vivir) la vida|alegr|sortir|salir)/,
    llocs: [
      ["clotet", "És on s’enfonsa la galta quan rius. Si el brilli es mou, vas pel bon camí."],
      ["llagrima", "Que sigui l’única llàgrima de l’any, i que sigui de brillantor."],
      ["pomul", "És on toca primer la llum quan balles. Busca el focus i fes-hi una volta."],
    ],
    colors: [
      ["fucsia", "És el color que ningú no tria per quedar-se a casa."],
      ["daurat", "És una bombolla de cava que ha decidit no pujar."],
      ["llima", "És el color més escandalós de la làmina. T’estava esperant."],
    ],
  },
];

/** Per als propòsits escrits a mà que no s’assemblen a cap dels altres. */
export const TEMA_LLIURE: Omit<Tema, "proposit" | "pistes"> = {
  llocs: [
    ["entrecelles", "Un propòsit que només és teu es porta entre cella i cella, que és on costa més que te’l treguin."],
    ["front", "Al mig del front no te’l pots veure, però tothom te’n preguntarà. Cada cop que ho expliquis, serà una mica més de veritat."],
    ["pomul", "És el punt de la cara que agafa més llum. Allò que vols fer es mereix aquest lloc."],
  ],
  colors: [
    ["plata", "La plata agafa el color de tot el que té a prop. Per a un propòsit que no és com els altres, és l’única que s’hi adapta."],
    ["lila", "No és ni fred ni calent, i no demana permís. Com el que t’has proposat."],
    ["turquesa", "És el color d’un cel sense res programat. Hi cap exactament el que tu vulguis."],
  ],
};

export const RAO_BLAU =
  "De blau fosc n’hi ha quatre comptats a tota la làmina. Els guardem per a qui fa anys tocant a Cap d’Any, com tu, que sempre has hagut de compartir la festa.";

/** Any personal de la numerologia: dia + mes + 2027, reduït a una xifra. */
export const ANY_PERSONAL: Record<number, string> = {
  1: "És el número de començar. El que engeguis aquest any durarà.",
  2: "És el número de fer-ho amb algú. Explica-li el propòsit a una persona d’aquesta festa.",
  3: "És el número de dir les coses. Com més en parlis, més et creurà la gent.",
  4: "És el número dels fonaments. Una mica cada setmana et portarà més lluny que un gener heroic.",
  5: "És el número del moviment. Si el pla canvia pel camí, no l’has perdut.",
  6: "És el número de cuidar. Compta-t’hi a tu, també.",
  7: "És el número de mirar endins. Fes-ho sense públic i sortirà millor.",
  8: "És el número de recollir. Molt del que et cal ja ho tens sembrat.",
  9: "És el número de tancar. Per fer lloc al propòsit, abans hauràs de deixar anar alguna cosa.",
};
