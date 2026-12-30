// What each kind of exercise is called, and what is asked in it.
import { tr } from './i18n.js';

export const TOPICS = [
	{ kind: 'complexity', name: tr('Complejidad de un código'), asks: tr('El orden de cada fragmento') },
	{ kind: 'dijkstra', name: tr('Algoritmo de Dijkstra'), asks: tr('Qué entra en S y qué mejora') },
	{ kind: 'floyd', name: tr('Floyd y excentricidad'), asks: tr('Qué casillas mejora cada pivote') },
	{ kind: 'dfs', name: tr('Recorrido en profundidad'), asks: tr('Qué nodo toca visitar') },
	{ kind: 'prim', name: tr('Algoritmo de Prim'), asks: tr('La arista que entra en cada iteración') },
	{ kind: 'path', name: tr('Leer un resultado de Dijkstra'), asks: tr('Camino, coste y complejidad') },
	{ kind: 'bst', name: tr('Árbol binario de búsqueda'), asks: tr('Colgar claves, recorrer y borrar') },
	{ kind: 'avl', name: tr('Árbol AVL'), asks: tr('Ver el desequilibrio y rotar') },
	{ kind: 'btree', name: tr('Árbol B de orden 2'), asks: tr('Dónde entra y qué sube al partir') },
	{ kind: 'bdelete', name: tr('Borrar en árbol B'), asks: tr('Sustituir, pedir o unir') },
	{ kind: 'heap', name: tr('Montículo binario'), asks: tr('Hasta dónde sube o baja cada clave') },
	{ kind: 'hash', name: tr('Tablas hash'), asks: tr('En qué casilla cae cada clave') }
];

export const nameOf = (kind) => TOPICS.find((t) => t.kind === kind).name;
