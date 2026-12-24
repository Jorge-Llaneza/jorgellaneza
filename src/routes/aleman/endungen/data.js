// Material para generar las frases. Aquí no se guarda progreso: el progreso va por casilla de la
// tabla (tipo de artículo × caso × género) y por persona del posesivo, así que NOUNS, MASS, ADJ y
// TEMPLATES se pueden ampliar, reordenar o corregir libremente (POSS no: ver abajo).

// Sustantivos contables. k: "p" persona o animal, "t" cosa. gs: genitivo singular. pl: plural
// (el dativo plural se forma solo: +n salvo que acabe en -n o -s).
export const NOUNS = [
  { w: "Vater", g: "m", gs: "Vaters", pl: "Väter", k: "p", es: "padre" },
  { w: "Bruder", g: "m", gs: "Bruders", pl: "Brüder", k: "p", es: "hermano" },
  { w: "Freund", g: "m", gs: "Freundes", pl: "Freunde", k: "p", es: "amigo" },
  { w: "Onkel", g: "m", gs: "Onkels", pl: "Onkel", k: "p", es: "tío" },
  { w: "Lehrer", g: "m", gs: "Lehrers", pl: "Lehrer", k: "p", es: "profesor" },
  { w: "Sohn", g: "m", gs: "Sohnes", pl: "Söhne", k: "p", es: "hijo" },
  { w: "Hund", g: "m", gs: "Hundes", pl: "Hunde", k: "p", es: "perro" },
  { w: "Chef", g: "m", gs: "Chefs", pl: "Chefs", k: "p", es: "jefe" },
  { w: "Mutter", g: "f", gs: "Mutter", pl: "Mütter", k: "p", es: "madre" },
  { w: "Schwester", g: "f", gs: "Schwester", pl: "Schwestern", k: "p", es: "hermana" },
  { w: "Freundin", g: "f", gs: "Freundin", pl: "Freundinnen", k: "p", es: "amiga" },
  { w: "Tante", g: "f", gs: "Tante", pl: "Tanten", k: "p", es: "tía" },
  { w: "Lehrerin", g: "f", gs: "Lehrerin", pl: "Lehrerinnen", k: "p", es: "profesora" },
  { w: "Tochter", g: "f", gs: "Tochter", pl: "Töchter", k: "p", es: "hija" },
  { w: "Katze", g: "f", gs: "Katze", pl: "Katzen", k: "p", es: "gata" },
  { w: "Nachbarin", g: "f", gs: "Nachbarin", pl: "Nachbarinnen", k: "p", es: "vecina" },
  { w: "Kind", g: "n", gs: "Kindes", pl: "Kinder", k: "p", es: "niño" },
  { w: "Mädchen", g: "n", gs: "Mädchens", pl: "Mädchen", k: "p", es: "chica" },
  { w: "Baby", g: "n", gs: "Babys", pl: "Babys", k: "p", es: "bebé" },
  { w: "Pferd", g: "n", gs: "Pferdes", pl: "Pferde", k: "p", es: "caballo" },
  { w: "Tisch", g: "m", gs: "Tisches", pl: "Tische", k: "t", es: "mesa" },
  { w: "Stuhl", g: "m", gs: "Stuhls", pl: "Stühle", k: "t", es: "silla" },
  { w: "Mantel", g: "m", gs: "Mantels", pl: "Mäntel", k: "t", es: "abrigo" },
  { w: "Schlüssel", g: "m", gs: "Schlüssels", pl: "Schlüssel", k: "t", es: "llave" },
  { w: "Koffer", g: "m", gs: "Koffers", pl: "Koffer", k: "t", es: "maleta" },
  { w: "Schrank", g: "m", gs: "Schranks", pl: "Schränke", k: "t", es: "armario" },
  { w: "Tasche", g: "f", gs: "Tasche", pl: "Taschen", k: "t", es: "bolso" },
  { w: "Lampe", g: "f", gs: "Lampe", pl: "Lampen", k: "t", es: "lámpara" },
  { w: "Jacke", g: "f", gs: "Jacke", pl: "Jacken", k: "t", es: "chaqueta" },
  { w: "Uhr", g: "f", gs: "Uhr", pl: "Uhren", k: "t", es: "reloj" },
  { w: "Wohnung", g: "f", gs: "Wohnung", pl: "Wohnungen", k: "t", es: "piso" },
  { w: "Kamera", g: "f", gs: "Kamera", pl: "Kameras", k: "t", es: "cámara" },
  { w: "Haus", g: "n", gs: "Hauses", pl: "Häuser", k: "t", es: "casa" },
  { w: "Auto", g: "n", gs: "Autos", pl: "Autos", k: "t", es: "coche" },
  { w: "Buch", g: "n", gs: "Buches", pl: "Bücher", k: "t", es: "libro" },
  { w: "Fahrrad", g: "n", gs: "Fahrrads", pl: "Fahrräder", k: "t", es: "bici" },
  { w: "Bett", g: "n", gs: "Betts", pl: "Betten", k: "t", es: "cama" },
  { w: "Handy", g: "n", gs: "Handys", pl: "Handys", k: "t", es: "móvil" },
];

// Incontables: son los que llevan adjetivo sin artículo en singular («kalter Kaffee»).
export const MASS = [
  { w: "Kaffee", g: "m", gs: "Kaffees", es: "café" },
  { w: "Tee", g: "m", gs: "Tees", es: "té" },
  { w: "Wein", g: "m", gs: "Weins", es: "vino" },
  { w: "Saft", g: "m", gs: "Saftes", es: "zumo" },
  { w: "Käse", g: "m", gs: "Käses", es: "queso" },
  { w: "Milch", g: "f", gs: "Milch", es: "leche" },
  { w: "Suppe", g: "f", gs: "Suppe", es: "sopa" },
  { w: "Butter", g: "f", gs: "Butter", es: "mantequilla" },
  { w: "Schokolade", g: "f", gs: "Schokolade", es: "chocolate" },
  { w: "Wasser", g: "n", gs: "Wassers", es: "agua" },
  { w: "Brot", g: "n", gs: "Brotes", es: "pan" },
  { w: "Bier", g: "n", gs: "Biers", es: "cerveza" },
  { w: "Obst", g: "n", gs: "Obstes", es: "fruta" },
];

// Adjetivos regulares (sin teuer → teure ni hoch → hohe), con los tipos de sustantivo que admiten.
export const ADJ = [
  { w: "alt", k: "pt", es: "viejo" },
  { w: "neu", k: "pt", es: "nuevo" },
  { w: "klein", k: "pt", es: "pequeño" },
  { w: "groß", k: "pt", es: "grande" },
  { w: "jung", k: "p", es: "joven" },
  { w: "nett", k: "p", es: "majo" },
  { w: "freundlich", k: "p", es: "amable" },
  { w: "lieb", k: "p", es: "querido" },
  { w: "schön", k: "t", es: "bonito" },
  { w: "rot", k: "t", es: "rojo" },
  { w: "schwarz", k: "t", es: "negro" },
  { w: "billig", k: "tm", es: "barato" },
  { w: "modern", k: "t", es: "moderno" },
  { w: "schwer", k: "t", es: "pesado" },
  { w: "frisch", k: "m", es: "fresco" },
  { w: "kalt", k: "m", es: "frío" },
  { w: "warm", k: "m", es: "caliente" },
  { w: "gut", k: "m", es: "bueno" },
  { w: "deutsch", k: "m", es: "alemán" },
  { w: "lecker", k: "m", es: "rico" },
];

// Frases. "_" es el hueco del sintagma; {sg|pl} concuerda el verbo con el número.
// k: tipos de sustantivo que encajan (p persona, t cosa, m incontable). why: por qué ese caso.
// Nada de bei/von/zu/in/an delante de artículo: con dem se contraen (beim, vom, zum…) y el hueco
// del artículo dejaría de tener sentido. «Zu _» solo vale con k: "m" (siempre sin artículo).
export const TEMPLATES = [
  { c: "N", t: "_ {ist|sind} schon da.", k: "pt", why: "sujeto → nominativo" },
  { c: "N", t: "Da {kommt|kommen} _.", k: "p", why: "sujeto → nominativo" },
  { c: "N", t: "_ {wartet|warten} draußen.", k: "p", why: "sujeto → nominativo" },
  { c: "N", t: "Das {ist|sind} _.", k: "pt", why: "das ist + nominativo" },
  { c: "N", t: "Wo {ist|sind} _?", k: "pt", why: "sujeto → nominativo" },
  { c: "N", t: "_ {steht|stehen} im Flur.", k: "t", why: "sujeto → nominativo" },
  { c: "N", t: "_ schmeckt mir nicht.", k: "m", why: "sujeto → nominativo" },
  { c: "N", t: "Hier ist _ sehr billig.", k: "m", why: "sujeto → nominativo" },
  { c: "A", t: "Ich sehe _.", k: "pt", why: "sehen: objeto directo → acusativo" },
  { c: "A", t: "Wir suchen _.", k: "pt", why: "suchen: objeto directo → acusativo" },
  { c: "A", t: "Kennst du _?", k: "p", why: "kennen: objeto directo → acusativo" },
  { c: "A", t: "Ich brauche _.", k: "tm", why: "brauchen: objeto directo → acusativo" },
  { c: "A", t: "Sie kauft _.", k: "tm", why: "kaufen: objeto directo → acusativo" },
  { c: "A", t: "Das Geschenk ist für _.", k: "p", why: "für + acusativo" },
  { c: "A", t: "Er fährt ohne _ los.", k: "pt", why: "ohne + acusativo" },
  { c: "A", t: "Wir warten auf _.", k: "p", why: "warten auf + acusativo" },
  { c: "A", t: "Ich nehme _.", k: "m", why: "nehmen: objeto directo → acusativo" },
  { c: "D", t: "Ich helfe _.", k: "p", why: "helfen rige dativo" },
  { c: "D", t: "Wir danken _.", k: "p", why: "danken rige dativo" },
  { c: "D", t: "Das Buch gehört _.", k: "p", why: "gehören rige dativo" },
  { c: "D", t: "Er spricht mit _.", k: "p", why: "mit + dativo" },
  { c: "D", t: "Sie wohnt mit _ zusammen.", k: "p", why: "mit + dativo" },
  { c: "D", t: "Er schreibt _ eine Karte.", k: "p", why: "a quién: objeto indirecto → dativo" },
  { c: "D", t: "Was machst du mit _?", k: "t", why: "mit + dativo" },
  { c: "D", t: "Die Katze schläft neben _.", k: "t", why: "neben + ¿dónde? → dativo" },
  { c: "D", t: "Ich koche mit _.", k: "m", why: "mit + dativo" },
  { c: "D", t: "Zu _ passt das gut.", k: "m", why: "zu + dativo" },
  { c: "G", t: "Das ist das Zimmer _.", k: "p", why: "«de alguien» → genitivo" },
  { c: "G", t: "Kennst du den Namen _?", k: "p", why: "«de alguien» → genitivo" },
  { c: "G", t: "Mir gefällt die Farbe _.", k: "t", why: "«de algo» → genitivo" },
  { c: "G", t: "Der Preis _ ist zu hoch.", k: "tm", why: "«de algo» → genitivo" },
  { c: "G", t: "Ich mag den Geschmack _.", k: "m", why: "«de algo» → genitivo" },
  { c: "G", t: "Wegen _ kommen wir später.", k: "p", why: "wegen + genitivo" },
];

// Posesivos: pronombre → raíz. conf: la raíz con la que se suele confundir.
// El progreso de cada persona se guarda por su posición (p:0 … p:8): solo añadir al final.
export const POSS = [
  { p: "ich", stem: "mein", es: "de mí", conf: "dein" },
  { p: "du", stem: "dein", es: "de ti", conf: "mein" },
  { p: "er", stem: "sein", es: "de él", conf: "ihr" },
  { p: "sie", stem: "ihr", es: "de ella", conf: "sein" },
  { p: "es", stem: "sein", es: "de ello (das Kind…)", conf: "ihr" },
  { p: "wir", stem: "unser", es: "de nosotros", conf: "euer" },
  { p: "ihr", stem: "euer", es: "de vosotros", conf: "ihr" },
  { p: "sie ·pl", stem: "ihr", es: "de ellos", conf: "euer" },
  { p: "Sie", stem: "Ihr", es: "de usted", conf: "sein" },
];
