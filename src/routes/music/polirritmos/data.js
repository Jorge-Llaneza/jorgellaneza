// Slow start and goal, in pulses (left hand) per minute. The goal is where the rhythm lives in
// real music; PR.parse lowers it when tapping can't be told apart that fast.
export const TEMPO = {
  '3:2': [60, 170], '2:3': [90, 255], '4:3': [60, 300], '3:4': [80, 360],
  'g3+3+2|4': [50, 100], 'g3+3+2+2+2|3': [70, 140], 'g3+3+3+3+4|4': [70, 130],
  'g3+3+4+2+4|4': [70, 105], 'g3+3+4+2+4|4~8': [70, 105], 'g3+4+3+2+4|4': [70, 105],
  'g2+2+1+2+2+2+1|3': [57, 120], 'g2+2+1+2+2+2+1|4': [43, 90],
  '5:2': [50, 140], '5:3': [50, 160], '5:4': [55, 150], '4:5': [70, 190],
  'g2+1|4': [40, 80], 'g3+2|2': [90, 170], 'g2+2+3|2': [90, 170],
  '3:2+1': [60, 170], '4:3+1': [60, 300],
  '7:2': [40, 100], '7:3': [45, 120], '7:4': [50, 130], '7:5': [60, 150],
  '3:2:4': [50, 110], '4:3:2': [60, 180], '5:3:2': [50, 130],
  '8:3': [45, 110], '9:4': [50, 120], '8:5': [60, 140], '11:4': [45, 110], '13:8': [38, 57],
};

// The route, in learning order. Each entry's id is parsed by PR.parse (engine.js).
// mirror: same drawing as another entry with the hands changed over, so it gets fewer exercises.
// say: a phrase whose syllables fall on the combined rhythm, [syllable, strong] in order.
export const ROUTE = [
  {
    title: 'Tres y dos',
    note: 'Polirritmo: las dos manos dividen la misma vuelta en partes distintas. Aquí hay un solo cruce, el golpe de la mano de dos que cae justo en medio de dos de la otra.',
    items: [
      { id: '3:2', name: 'Tres contra dos', say: [['Sol, ', 1], ['lu', 1], ['na, ', 0], ['mar', 1]],
        where: 'Tresillo contra dos corcheas: la Arabesca n.º 1 de Debussy está llena.' },
      { id: '2:3', mirror: true, name: 'Dos contra tres', say: [['Sol, ', 1], ['lu', 1], ['na, ', 0], ['mar', 1]],
        where: 'El mismo dibujo con el pulso en el tres. El Vals op. 42 de Chopin: la melodía va a dos sobre un bajo a tres.' },
    ],
  },
  {
    title: 'Cuatro y tres',
    note: 'Juntas, un par apretado, un golpe solo en el centro y otro par apretado. Casi todo el mundo aplasta los pares: ahí está el trabajo.',
    items: [
      { id: '4:3', name: 'Cuatro contra tres', say: [['Da', 1], ['me el ', 0], ['pan ', 1], ['con ', 0], ['a', 1], ['jo', 0]],
        where: 'La Fantasía-Impromptu de Chopin: semicorcheas en la derecha y tresillos en la izquierda, cuatro contra tres en cada negra. A su tempo va mucho más deprisa de lo que aquí se puede medir; llega a la meta y termínalo en el piano.' },
      { id: '3:4', mirror: true, name: 'Tres contra cuatro', say: [['Da', 1], ['me el ', 0], ['pan ', 1], ['con ', 0], ['a', 1], ['jo', 0]],
        where: 'El tresillo de blancas sobre cuatro negras, en cualquier balada de jazz.' },
    ],
  },
  {
    title: 'Patrones sobre el pulso',
    note: 'Patrón cruzado: las dos manos comparten la misma subdivisión y el mismo compás, pero la derecha la agrupa en trozos desiguales que tiran contra el pulso.',
    items: [
      { id: 'g3+3+2|4', name: 'Tresillo cubano', where: 'La habanera, el reguetón y la primera mitad de la clave de son. El segundo y el tercer golpe caen fuera del pulso.' },
      { id: 'g3+3+2+2+2|3', name: 'Sesquiáltera', where: 'Dos grupos de tres y tres de dos: «America», de West Side Story, y medio folclore latinoamericano.' },
      { id: 'g3+3+3+3+4|4', name: 'Grupos de tres sobre el cuatro', where: 'Cinco golpes sobre cuatro tiempos: ragtime, rock y pop. El último grupo se alarga para cuadrar el compás.' },
      { id: 'g3+3+4+2+4|4', name: 'Clave de son 3-2', where: 'Dos compases de 2/4 que ordenan toda la salsa.' },
      { id: 'g3+3+4+2+4|4~8', name: 'Clave de son 2-3', where: 'La misma clave empezando por el compás de dos golpes. El uno queda vacío.' },
      { id: 'g3+4+3+2+4|4', name: 'Clave de rumba 3-2', where: 'Como la de son, con el tercer golpe una semicorchea más tarde.' },
      { id: 'g2+2+1+2+2+2+1|3', name: 'Campana de 12/8', where: 'El patrón de siete golpes de África Occidental, sobre cuatro pulsos ternarios.' },
      { id: 'g2+2+1+2+2+2+1|4', name: 'La campana sobre tres', where: 'La misma campana, sentida en tres pulsos en vez de cuatro.' },
    ],
  },
  {
    title: 'Con cinco',
    note: 'Aquí el conteo todavía ayuda, pero hay que empezar a oír cada mano como una línea que va por su cuenta.',
    items: [
      { id: '5:2', name: 'Cinco contra dos', where: 'El segundo golpe de la izquierda parte en dos el hueco entre el 3 y el 4 de la derecha.' },
      { id: '5:3', name: 'Cinco contra tres', where: 'Los dos golpes de dentro de la izquierda rodean al centro: uno justo antes del 3 y otro justo después del 4.' },
      { id: '5:4', name: 'Cinco contra cuatro', where: 'El quintillo de un compás entero. Los golpes se van separando y se vuelven a juntar.' },
      { id: '4:5', mirror: true, name: 'Cuatro contra cinco', where: 'El mismo dibujo con el pulso en cinco: cuatro golpes iguales repartidos en un 5/4.' },
    ],
  },
  {
    title: 'Polimetría',
    note: 'Dos compases distintos a la vez, con la misma corchea. El acento marca dónde empieza cada compás; escucha cómo se separan y cuándo vuelven a empezar juntos.',
    items: [
      { id: 'g2+1|4', name: '3/8 contra 4/8', where: 'Largo-corto, largo-corto, mientras la izquierda marca cada cuatro corcheas. Los dos compases vuelven a empezar juntos cada 12 corcheas.' },
      { id: 'g3+2|2', name: '5/8 contra negras', where: 'El 5/8 empieza una vez a tiempo y la siguiente a contratiempo.' },
      { id: 'g2+2+3|2', name: '7/8 contra negras', where: 'Un compás balcánico con un bombo a negras debajo: empiezan juntos cada dos compases de 7.' },
    ],
  },
  {
    title: 'Desplazados',
    note: 'El polirritmo de siempre con la derecha desplazada un paso. La coincidencia cambia de sitio: ya no cae en el uno.',
    items: [
      { id: '3:2+1', name: 'Tres contra dos, desplazado', where: 'El uno es solo de la izquierda; las manos se juntan en el segundo golpe de cada una.' },
      { id: '4:3+1', name: 'Cuatro contra tres, desplazado', where: 'La derecha entra justo detrás del uno y las manos se juntan en el segundo golpe.' },
    ],
  },
  {
    title: 'Con siete',
    note: 'A tempo ya no da tiempo a contar hasta 28. Ancla los golpes de la izquierda y reparte los siete entre ellos.',
    items: [
      { id: '7:2', name: 'Siete contra dos', where: 'La izquierda parte en dos el hueco entre el 4 y el 5.' },
      { id: '7:3', name: 'Siete contra tres', where: 'Los dos golpes de dentro caen pegados al 3 y al 6 de la derecha.' },
      { id: '7:4', name: 'Siete contra cuatro', where: 'El 3 de la izquierda cae en mitad del hueco entre el 4 y el 5 de la derecha.' },
      { id: '7:5', name: 'Siete contra cinco', where: 'Territorio de los estudios de Ligeti: ninguna de las dos manos suena a acompañamiento.' },
    ],
  },
  {
    title: 'Tres voces',
    note: 'Las dos manos y el pie. El pie se toca con la barra espaciadora o con el pedal de resonancia del teclado MIDI.',
    items: [
      { id: '3:2:4', name: 'Tres, dos y cuatro', where: 'El tres contra dos de siempre, con el pie al doble que la izquierda.' },
      { id: '4:3:2', name: 'Cuatro, tres y dos', where: 'El pie es la mitad de la derecha: primero júntalo con ella.' },
      { id: '5:3:2', name: 'Cinco, tres y dos', where: 'Tres números primos: solo coinciden en el uno.' },
    ],
  },
  {
    title: 'Largos',
    note: 'Repertorio de concierto. Una mano mantiene el pulso y la otra reparte sus notas por encima, sin contar.',
    items: [
      { id: '8:3', name: 'Ocho contra tres', where: 'Ocho corcheas contra un tresillo de blancas.' },
      { id: '9:4', name: 'Nueve contra cuatro', where: 'Nueve notas iguales sobre cuatro negras.' },
      { id: '8:5', name: 'Ocho contra cinco', where: 'El tercer y el cuarto golpe de la izquierda dejan entre medias el centro de la vuelta, donde cae el quinto de la derecha.' },
      { id: '11:4', name: 'Once contra cuatro', where: 'La izquierda va a tiempo; las once de la derecha, como un adorno de Chopin.' },
      { id: '13:8', name: 'Trece contra ocho', where: 'El final de la ruta. El nocturno en si bemol menor pone 22 contra 12.' },
    ],
  },
];

// Two more to try in the lab.
export const LAB_TRY = [
  ['g3+3+4+3+3|4', 'Bossa nova'],
  ['g3+3+3+3+3+3+3+3+3+3+2|4', 'Grupos de tres en ocho negras'],
  ['5:4+1', 'Cinco contra cuatro, desplazado'],
  ['5:3:4', 'Cinco, tres y cuatro'],
];
