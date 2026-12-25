/* Problemas de cálculo al azar: { st: enunciado, ans, unit, choice?: opciones, steps } (enunciado y pasos en HTML). */
import { decimal } from '#lib/lang.js';
import { pick } from '#lib/random.js';
import { tr } from './i18n.js';

export const LET = 'ABCDE';
const r3=x=>Math.round(x*1000)/1000, L2=Math.log2;
export const fmt=x=>decimal(r3(x));
export const GEN={
  fitts:{name:tr('Ley de Fitts'),make(){ const D=pick([2,3,4,5,6,7,8,9,10,12,15]), A=pick([0.5,1,1.5,2,2.5,3,4]); const x=D/A+1, T=0.1*L2(x);
    return {st:tr('Un botón mide <b>{a} cm</b> de ancho (en la dirección del movimiento) y está a <b>{b} cm</b> del cursor. Estima el tiempo de apuntar con la ley de Fitts (Im = 100 ms = 0,1 s).', { a: fmt(A), b: fmt(D) }),ans:T,unit:"s",
      steps:["T = Im · log₂(D/A + 1)",`D/A + 1 = ${fmt(D)}/${fmt(A)} + 1 = ${fmt(x)}`,`log₂(${fmt(x)}) = ${fmt(L2(x))}`,tr('T = 0,1 · {a} = <b>{b} s</b>', { a: fmt(L2(x)), b: fmt(T) })]}; }},
  fittsCmp:{name:tr('Fitts: ¿qué botón es más rápido?'),make(){ let ts; do{ ts=[0,1,2].map(()=>{ const D=pick([2,3,4,5,6,8,8.5,10,12]), A=pick([0.5,1,1.5,2,2.5,3]); return {D,A,T:0.1*L2(D/A+1)}; }); }while(new Set(ts.map(t=>r3(t.T))).size<3);
    const best=ts.reduce((b,t,i)=>t.T<ts[b].T?i:b,0);
    return {st:tr('¿Qué objetivo se alcanza antes? (Im = 0,1 s)<br>{a}', { a: ts.map((t,i)=>`<b>${LET[i]}</b>: D = ${fmt(t.D)} cm, A = ${fmt(t.A)} cm`).join("<br>") }),choice:["A","B","C"],ans:best,
      steps:ts.map((t,i)=>tr('{a}: 0,1·log₂({b}/{c} + 1) = 0,1·log₂({d}) = {e} s', { a: LET[i], b: fmt(t.D), c: fmt(t.A), d: fmt(t.D/t.A+1), e: fmt(t.T) })).concat([tr('Más rápido: <b>{a}</b>. No basta con mirar la distancia: importa el cociente D/A.', { a: LET[best] })])}; }},
  hick:{name:tr('Ley de Hick'),make(){ const n=pick([2,3,4,5,6,7,8,9,10,11,12,15,20]); const H=L2(n+1), T=0.15*H;
    return {st:tr('Un menú tiene <b>{n} opciones</b>. Estima el tiempo de decisión con la ley de Hick (Ic = 150 ms/bit = 0,15 s/bit).', { n }),ans:T,unit:"s",steps:[tr('T = Ic · H,  con H = log₂(n + 1)'),`H = log₂(${n} + 1) = log₂(${n+1}) = ${fmt(H)} bits`,tr('T = 0,15 · {a} = <b>{b} s</b>', { a: fmt(H), b: fmt(T) })]}; }},
  power:{name:"Power Law of Practice",make(){ const T1=pick([4,5,6,8,10,12,15,20,30]), n=pick([2,3,4,5,8,10,16,20,32]); const f=Math.pow(n,-0.4), Tn=T1*f;
    return {st:tr('Una tarea tarda <b>{T1} s</b> la primera vez. ¿Cuánto tardará en el intento número <b>{n}</b>? (a = 0,4)', { T1, n }),ans:Tn,unit:"s",steps:["Tn = T1 · n^(−a)",`${n}^(−0,4) = ${fmt(f)}`,`Tn = ${T1} · ${fmt(f)} = <b>${fmt(Tn)} s</b>`]}; }},
  hp:{name:"Human Processor",make(){ const k=pick([1,2,3]); const T=100+70*k+70;
    return {st:tr('Con los tiempos medios del Human Processor Model (perceptivo 100 ms, cognitivo 70 ms, motor 70 ms), ¿cuánto tarda una reacción que necesita <b>1 ciclo perceptivo, {k} {a} y 1 ciclo motor</b>? (en ms)', { k, a: k>1?tr('ciclos cognitivos'):tr('ciclo cognitivo') }),ans:T,unit:"ms",steps:[`T = τP + ${k}·τC + τM`,`T = 100 + ${k}·70 + 70 = <b>${T} ms</b>`, k===1?tr('Es la reacción media de 240 ms del tema (rango 105–470 ms).'):tr('Cada decisión extra añade un ciclo cognitivo de 70 ms.')]}; }},
  gomsMenu:{name:tr('GOMS: menú de 2 niveles'),make(){ const n=pick([3,5,7,8,9,11,15]), m=pick([2,3,4,5,7]); const M1=0.15*L2(n+1), M2=0.15*L2(m+1); const T=M1+1.1+0.2+0.25+M2+1.1+0.2;
    return {st:tr('Un usuario elige una opción de un menú principal con <b>{n} opciones</b> (decide con Hick, apunta con el ratón y hace clic), espera a que se despliegue el submenú (R) y elige entre <b>{m} opciones</b> de la misma forma. Usa P = 1,1 s, K = 0,2 s, R = 0,25 s y M = 0,15·log₂(n + 1). Tiempo total:', { n, m }),ans:T,unit:"s",
      steps:[tr('M₁ = 0,15·log₂({a}) = {b} s', { a: n+1, b: fmt(M1) }),tr('P = 1,1 s; K = 0,2 s (clic)'),tr('R = 0,25 s (aparece el submenú)'),tr('M₂ = 0,15·log₂({a}) = {b} s', { a: m+1, b: fmt(M2) }),tr('P = 1,1 s; K = 0,2 s'),tr('T = {a} + 1,1 + 0,2 + 0,25 + {b} + 1,1 + 0,2 = <b>{c} s</b>', { a: fmt(M1), b: fmt(M2), c: fmt(T) }),tr('Es el mismo esquema que el ejemplo de Amazon del tema (3,71 s).')]}; }},
  gomsLogin:{name:tr('GOMS: login novato vs experto'),make(){ const u=pick([6,8,10,12]), p=pick([6,8,10,12]); const expert=Math.random()<0.5;
    const nov=1.1+0.2+0.4+u*0.2 + 0.4+1.1+0.2+0.4+p*0.2 + 0.4+1.1+0.2;
    const exp=1.1+0.2+0.4+u*0.2 + 0.2 + p*0.2 + 0.2;
    return expert?{st:tr('Login con usuario de <b>{u}</b> caracteres y contraseña de <b>{p}</b>. El usuario <b>experto</b> empieza con la mano en el ratón, apunta y hace clic en el primer campo, pasa al teclado y luego usa <b>Tab</b> para cambiar de campo e <b>Intro</b> para enviar (botón por defecto). K = 0,2; H = 0,4; P = 1,1. Tiempo:', { u, p }),ans:exp,unit:"s",
      steps:[tr('P (apuntar al usuario) 1,1 + K (clic) 0,2 + H (al teclado) 0,4'),tr('{u}·K = {a} s (escribir el usuario)', { u, a: fmt(u*0.2) }),tr('K (Tab) = 0,2'),tr('{p}·K = {a} s (contraseña)', { p, a: fmt(p*0.2) }),tr('K (Intro) = 0,2'),`T = <b>${fmt(exp)} s</b>`,tr('Con 10 + 10 caracteres sale 6,1 s, frente a 9,5 s del novato.')]}
    :{st:tr('Login con usuario de <b>{u}</b> caracteres y contraseña de <b>{p}</b>. El usuario <b>novato</b> empieza con la mano en el ratón y usa el ratón para ir de campo en campo y pulsar el botón “Sign in”. K = 0,2; H = 0,4; P = 1,1. Tiempo:', { u, p }),ans:nov,unit:"s",
      steps:[tr('P + K + H (al primer campo y al teclado) = 1,1 + 0,2 + 0,4'),`${u}·K = ${fmt(u*0.2)} s`,tr('H (vuelta al ratón) + P + K + H = 0,4 + 1,1 + 0,2 + 0,4'),`${p}·K = ${fmt(p*0.2)} s`,tr('H + P + K (al botón y clic) = 0,4 + 1,1 + 0,2'),`T = <b>${fmt(nov)} s</b>`,tr('Cada cambio de dispositivo cuesta H = 0,4 s y cada apuntado P = 1,1 s: por eso el experto con teclado es más rápido.')]}; }},
  gomsPoint:{name:tr('GOMS: P con Fitts'),make(){ const D=pick([4,6,8,10,12,16]), Sz=pick([1,2,4]); const P=0.1*L2(2*D/Sz+1), T=P+0.2;
    return {st:tr('Con el operador P calculado con Fitts, Tpos = 0,1·log₂(2D/S + 1), ¿cuánto se tarda en apuntar a un botón de <b>S = {Sz} cm</b> situado a <b>D = {D} cm</b> y hacer clic (K = 0,2 s)?', { Sz, D }),ans:T,unit:"s",
      steps:[tr('Tpos = 0,1·log₂(2D/S + 1)'),`2D/S + 1 = 2·${D}/${Sz} + 1 = ${fmt(2*D/Sz+1)}`,tr('P = 0,1·log₂({a}) = {b} s', { a: fmt(2*D/Sz+1), b: fmt(P) }),tr('T = P + K = {a} + 0,2 = <b>{b} s</b>', { a: fmt(P), b: fmt(T) }),tr('Ojo: en GOMS el tema usa 2D/S + 1; en la fórmula general de Fitts, D/A + 1.')]}; }}
};

/** ¿Es `value` la solución? Admite coma decimal y un margen del 3%; null si no es un número. */
export function isRight(problem, value) {
  if (problem.choice) return value === problem.ans;
  const x = parseFloat(String(value).replace(',', '.'));
  return isNaN(x) ? null : Math.abs(x - problem.ans) <= Math.max(0.011, Math.abs(problem.ans) * 0.03);
}
