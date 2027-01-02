import { tr } from './i18n.js';

// Slow start and goal, in pulses (left hand) per minute. The goal is where the rhythm lives in
// real music; PR.parse lowers it when tapping can't be told apart that fast.
export const TEMPO = {
  '3:2': [60, 170], '2:3': [90, 255], '4:3': [60, 300], '3:4': [80, 360],
  'g3+3+2|4': [50, 100], 'g3+3+2+2+2|3': [70, 140], 'g3+3+3+3+4|4': [70, 130],
  'g2+2+2+1+2+1+2+2+2|4': [50, 100],
  'g3+3+4+2+4|4': [70, 105], 'g3+3+4+2+4|4~8': [70, 105], 'g3+4+3+2+4|4': [70, 105],
  'g2+2+1+2+2+2+1|3': [57, 120], 'g2+2+1+2+2+2+1|4': [43, 90],
  '5:2': [50, 140], '5:3': [50, 160], '5:4': [55, 150], '4:5': [70, 190],
  'g2+1|4': [40, 80], 'g3+2|2': [90, 170], 'g2+2+3|2': [90, 170],
  '3:2+1': [60, 170], '4:3+1': [60, 300],
  '7:2': [40, 100], '7:3': [45, 120], '7:4': [50, 130], '7:5': [60, 150],
  '3:2:4': [50, 110], '4:3:2': [60, 180], '5:3:2': [50, 130],
  'g2+2+2+2|4': [60, 140], '6:2': [50, 110], 'g1+1+1+1+1+1+1+1|4': [40, 90], 'g2+1+1+2+1+1|4': [45, 100], 'g1+1+2+1+1+2|4': [45, 100], 'g3+1+3+1|4': [50, 110],
  'g4+4|4~2': [60, 140], 'g1+2+1+1+2+1|4': [40, 90], 'g2+4+2|4': [60, 140], 'g2+1+2+1+2|4': [45, 95], 'g3+3+4+3+3|4': [70, 105],
  '8:3': [45, 110], '9:4': [50, 120], '8:5': [60, 140], '11:4': [45, 110], '13:8': [38, 57],
};

// The route, in learning order: sections, and in each one its families. Each rhythm's id is parsed by
// PR.parse (engine.js).
// mirror: same drawing as another entry with the hands changed over, so it gets fewer exercises; so do
// the plain figures (short).
// say: a phrase whose syllables fall on the combined rhythm, [syllable, strong] in order.
export const SECTIONS = [
  {
    id: 'figuras',
    title: tr('Figuras'),
    note: tr('Una mano toca la figura y la otra lleva las negras.'),
    families: [{ items: [
      { id: 'g2+2+2+2|4', short: true, name: tr('Corcheas'), where: tr('Dos notas iguales por pulso.') },
      { id: '6:2', short: true, name: tr('Tresillo de corcheas'), where: tr('Tres notas iguales por pulso. El blues lento y el shuffle salen de aquí.') },
      { id: 'g1+1+1+1+1+1+1+1|4', short: true, name: tr('Semicorcheas'), where: tr('Cuatro notas iguales por pulso.') },
      { id: 'g2+1+1+2+1+1|4', short: true, name: tr('Galope'), where: tr('Una corchea y dos semicorcheas.') },
      { id: 'g1+1+2+1+1+2|4', short: true, name: tr('Galope invertido'), where: tr('Dos semicorcheas y una corchea.') },
      { id: 'g3+1+3+1|4', short: true, name: tr('Puntillo y semicorchea'), where: tr('La nota corta se pega a la siguiente. Si suena a tresillo, le falta tensión.') },
    ] }],
  },
  {
    id: 'sincopas',
    title: tr('Síncopas'),
    note: tr('La nota empieza fuera del pulso y se alarga por encima de él.'),
    families: [{ items: [
      { id: 'g4+4|4~2', short: true, name: tr('Contratiempo'), where: tr('La derecha suena siempre entre dos negras: el ska y el reggae.') },
      { id: 'g1+2+1+1+2+1|4', short: true, name: tr('Síncopa de semicorcheas'), where: tr('Corta, larga, corta, dentro de cada pulso. El ragtime.') },
      { id: 'g2+4+2|4', short: true, name: tr('Síncopa de corcheas'), where: tr('Corchea, negra, corchea. En el segundo pulso la derecha no ataca: la negra viene de antes.') },
      { id: 'g2+2+2+1+2+1+2+2+2|4', name: tr('Corcheas con síncopa'), where: tr('Un 4/4 de corcheas que se adelanta una semicorchea en el centro. En el tercer pulso la derecha calla y solo suena la izquierda.') },
      { id: 'g3+3+3+3+4|4', name: tr('Grupos de tres sobre el cuatro'), where: tr('Cinco golpes sobre cuatro tiempos: ragtime, rock y pop. El último grupo se alarga para cuadrar el compás.') },
    ] }],
  },
  {
    id: 'claves',
    title: tr('Claves y campanas'),
    note: tr('Patrón cruzado: las dos manos comparten la misma subdivisión y el mismo compás, pero la derecha la agrupa en trozos desiguales que tiran contra el pulso.'),
    families: [{ items: [
      { id: 'g3+3+2|4', name: tr('Tresillo cubano'), where: tr('La habanera, el reguetón y la primera mitad de la clave de son. El segundo y el tercer golpe caen fuera del pulso.') },
      { id: 'g2+1+2+1+2|4', name: tr('Cinquillo cubano'), where: tr('El tresillo cubano con dos notas más: danzón y contradanza.') },
      { id: 'g3+3+4+2+4|4', name: tr('Clave de son 3-2'), where: tr('Dos compases de 2/4 que ordenan toda la salsa.') },
      { id: 'g3+3+4+2+4|4~8', name: tr('Clave de son 2-3'), where: tr('La misma clave empezando por el compás de dos golpes. El uno queda vacío.') },
      { id: 'g3+4+3+2+4|4', name: tr('Clave de rumba 3-2'), where: tr('Como la de son, con el tercer golpe una semicorchea más tarde.') },
      { id: 'g3+3+4+3+3|4', name: 'Bossa nova', where: tr('Como la clave de son, con el último golpe una semicorchea más tarde.') },
      { id: 'g3+3+2+2+2|3', name: tr('Sesquiáltera'), where: tr('Dos grupos de tres y tres de dos: «America», de West Side Story, y medio folclore latinoamericano.') },
      { id: 'g2+2+1+2+2+2+1|3', name: tr('Campana de 12/8'), where: tr('El patrón de siete golpes de África Occidental, sobre cuatro pulsos ternarios.') },
      { id: 'g2+2+1+2+2+2+1|4', name: tr('La campana sobre tres'), where: tr('La misma campana, sentida en tres pulsos en vez de cuatro.') },
    ] }],
  },
  {
    id: 'compases',
    title: tr('Compases cruzados'),
    note: tr('Dos compases distintos a la vez, con la misma corchea. El acento marca dónde empieza cada compás; escucha cómo se separan y cuándo vuelven a empezar juntos.'),
    families: [{ items: [
      { id: 'g2+1|4', name: tr('3/8 contra 4/8'), where: tr('Largo-corto, largo-corto, mientras la izquierda marca cada cuatro corcheas. Los dos compases vuelven a empezar juntos cada 12 corcheas.') },
      { id: 'g3+2|2', name: tr('5/8 contra negras'), where: tr('El 5/8 empieza una vez a tiempo y la siguiente a contratiempo.') },
      { id: 'g2+2+3|2', name: tr('7/8 contra negras'), where: tr('Un compás balcánico con un bombo a negras debajo: empiezan juntos cada dos compases de 7.') },
    ] }],
  },
  {
    id: 'polirritmos',
    title: tr('Polirritmos'),
    note: tr('Las dos manos dividen la misma vuelta en partes distintas.'),
    families: [
      {
        title: tr('Tres y dos'),
        note: tr('Polirritmo: las dos manos dividen la misma vuelta en partes distintas. Aquí hay un solo cruce, el golpe de la mano de dos que cae justo en medio de dos de la otra.'),
        items: [
          { id: '3:2', name: tr('Tres contra dos'), say: [[tr('Sol, '), 1], [tr('lu'), 1], [tr('na, '), 0], [tr('mar'), 1]],
            where: tr('Tresillo contra dos corcheas: la Arabesca n.º 1 de Debussy está llena.') },
          { id: '2:3', mirror: true, name: tr('Dos contra tres'), say: [[tr('Sol, '), 1], ['lu', 1], ['na, ', 0], ['mar', 1]],
            where: tr('El mismo dibujo con el pulso en el tres. El Vals op. 42 de Chopin: la melodía va a dos sobre un bajo a tres.') },
        ],
      },
      {
        title: tr('Cuatro y tres'),
        note: tr('Juntas, un par apretado, un golpe solo en el centro y otro par apretado. Casi todo el mundo aplasta los pares: ahí está el trabajo.'),
        items: [
          { id: '4:3', name: tr('Cuatro contra tres'), say: [[tr('Da'), 1], [tr('me el '), 0], [tr('pan '), 1], [tr('con '), 0], [tr('a'), 1], [tr('jo'), 0]],
            where: tr('La Fantasía-Impromptu de Chopin: semicorcheas en la derecha y tresillos en la izquierda, cuatro contra tres en cada negra. A su tempo va mucho más deprisa de lo que aquí se puede medir; llega a la meta y termínalo en el piano.') },
          { id: '3:4', mirror: true, name: tr('Tres contra cuatro'), say: [[tr('Da'), 1], [tr('me el '), 0], ['pan ', 1], ['con ', 0], ['a', 1], ['jo', 0]],
            where: tr('El tresillo de blancas sobre cuatro negras, en cualquier balada de jazz.') },
        ],
      },
      {
        title: tr('Con cinco'),
        note: tr('Aquí el conteo todavía ayuda, pero hay que empezar a oír cada mano como una línea que va por su cuenta.'),
        items: [
          { id: '5:2', name: tr('Cinco contra dos'), where: tr('El segundo golpe de la izquierda parte en dos el hueco entre el 3 y el 4 de la derecha.') },
          { id: '5:3', name: tr('Cinco contra tres'), where: tr('Los dos golpes de dentro de la izquierda rodean al centro: uno justo antes del 3 y otro justo después del 4.') },
          { id: '5:4', name: tr('Cinco contra cuatro'), where: tr('El quintillo de un compás entero. Los golpes se van separando y se vuelven a juntar.') },
          { id: '4:5', mirror: true, name: tr('Cuatro contra cinco'), where: tr('El mismo dibujo con el pulso en cinco: cuatro golpes iguales repartidos en un 5/4.') },
        ],
      },
      {
        title: tr('Desplazados'),
        note: tr('El polirritmo de siempre con la derecha desplazada un paso. La coincidencia cambia de sitio: ya no cae en el uno.'),
        items: [
          { id: '3:2+1', name: tr('Tres contra dos, desplazado'), where: tr('El uno es solo de la izquierda; las manos se juntan en el segundo golpe de cada una.') },
          { id: '4:3+1', name: tr('Cuatro contra tres, desplazado'), where: tr('La derecha entra justo detrás del uno y las manos se juntan en el segundo golpe.') },
        ],
      },
      {
        title: tr('Con siete'),
        note: tr('A tempo ya no da tiempo a contar hasta 28. Ancla los golpes de la izquierda y reparte los siete entre ellos.'),
        items: [
          { id: '7:2', name: tr('Siete contra dos'), where: tr('La izquierda parte en dos el hueco entre el 4 y el 5.') },
          { id: '7:3', name: tr('Siete contra tres'), where: tr('Los dos golpes de dentro caen pegados al 3 y al 6 de la derecha.') },
          { id: '7:4', name: tr('Siete contra cuatro'), where: tr('El 3 de la izquierda cae en mitad del hueco entre el 4 y el 5 de la derecha.') },
          { id: '7:5', name: tr('Siete contra cinco'), where: tr('Territorio de los estudios de Ligeti: ninguna de las dos manos suena a acompañamiento.') },
        ],
      },
      {
        title: tr('Tres voces'),
        note: tr('Las dos manos y el pie. El pie se toca con la barra espaciadora o con el pedal de resonancia del teclado MIDI.'),
        items: [
          { id: '3:2:4', name: tr('Tres, dos y cuatro'), where: tr('El tres contra dos de siempre, con el pie al doble que la izquierda.') },
          { id: '4:3:2', name: tr('Cuatro, tres y dos'), where: tr('El pie es la mitad de la derecha: primero júntalo con ella.') },
          { id: '5:3:2', name: tr('Cinco, tres y dos'), where: tr('Tres números primos: solo coinciden en el uno.') },
        ],
      },
      {
        title: tr('Largos'),
        note: tr('Repertorio de concierto. Una mano mantiene el pulso y la otra reparte sus notas por encima, sin contar.'),
        items: [
          { id: '8:3', name: tr('Ocho contra tres'), where: tr('Ocho corcheas contra un tresillo de blancas.') },
          { id: '9:4', name: tr('Nueve contra cuatro'), where: tr('Nueve notas iguales sobre cuatro negras.') },
          { id: '8:5', name: tr('Ocho contra cinco'), where: tr('El tercer y el cuarto golpe de la izquierda dejan entre medias el centro de la vuelta, donde cae el quinto de la derecha.') },
          { id: '11:4', name: tr('Once contra cuatro'), where: tr('La izquierda va a tiempo; las once de la derecha, como un adorno de Chopin.') },
          { id: '13:8', name: tr('Trece contra ocho'), where: tr('El final de la ruta. El nocturno en si bemol menor pone 22 contra 12.') },
        ],
      },
    ],
  },
];
/** Every family, whatever its section. */
export const ROUTE = SECTIONS.flatMap((s) => s.families);

// More to try in the lab.
export const LAB_TRY = [
  ['g3+3+3+3+3+3+3+3+3+3+2|4', tr('Grupos de tres en ocho negras')],
  ['5:4+1', tr('Cinco contra cuatro, desplazado')],
  ['5:3:4', tr('Cinco, tres y cuatro')],
];
