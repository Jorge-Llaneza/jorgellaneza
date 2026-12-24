/* Problemas de cálculo al azar: { st: enunciado, ans, unit, choice?: opciones, steps } (enunciado y pasos en HTML). */
import { pick } from '#lib/random.js';

export const LET = 'ABCDE';
const r3=x=>Math.round(x*1000)/1000, L2=Math.log2;
export const fmt=x=>String(r3(x)).replace(".",",");
export const GEN={
  fitts:{name:"Ley de Fitts",make(){ const D=pick([2,3,4,5,6,7,8,9,10,12,15]), A=pick([0.5,1,1.5,2,2.5,3,4]); const x=D/A+1, T=0.1*L2(x);
    return {st:`Un botón mide <b>${fmt(A)} cm</b> de ancho (en la dirección del movimiento) y está a <b>${fmt(D)} cm</b> del cursor. Estima el tiempo de apuntar con la ley de Fitts (Im = 100 ms = 0,1 s).`,ans:T,unit:"s",
      steps:["T = Im · log₂(D/A + 1)",`D/A + 1 = ${fmt(D)}/${fmt(A)} + 1 = ${fmt(x)}`,`log₂(${fmt(x)}) = ${fmt(L2(x))}`,`T = 0,1 · ${fmt(L2(x))} = <b>${fmt(T)} s</b>`]}; }},
  fittsCmp:{name:"Fitts: ¿qué botón es más rápido?",make(){ let ts; do{ ts=[0,1,2].map(()=>{ const D=pick([2,3,4,5,6,8,8.5,10,12]), A=pick([0.5,1,1.5,2,2.5,3]); return {D,A,T:0.1*L2(D/A+1)}; }); }while(new Set(ts.map(t=>r3(t.T))).size<3);
    const best=ts.reduce((b,t,i)=>t.T<ts[b].T?i:b,0);
    return {st:`¿Qué objetivo se alcanza antes? (Im = 0,1 s)<br>${ts.map((t,i)=>`<b>${LET[i]}</b>: D = ${fmt(t.D)} cm, A = ${fmt(t.A)} cm`).join("<br>")}`,choice:["A","B","C"],ans:best,
      steps:ts.map((t,i)=>`${LET[i]}: 0,1·log₂(${fmt(t.D)}/${fmt(t.A)} + 1) = 0,1·log₂(${fmt(t.D/t.A+1)}) = ${fmt(t.T)} s`).concat([`Más rápido: <b>${LET[best]}</b>. No basta con mirar la distancia: importa el cociente D/A.`])}; }},
  hick:{name:"Ley de Hick",make(){ const n=pick([2,3,4,5,6,7,8,9,10,11,12,15,20]); const H=L2(n+1), T=0.15*H;
    return {st:`Un menú tiene <b>${n} opciones</b>. Estima el tiempo de decisión con la ley de Hick (Ic = 150 ms/bit = 0,15 s/bit).`,ans:T,unit:"s",steps:["T = Ic · H,  con H = log₂(n + 1)",`H = log₂(${n} + 1) = log₂(${n+1}) = ${fmt(H)} bits`,`T = 0,15 · ${fmt(H)} = <b>${fmt(T)} s</b>`]}; }},
  power:{name:"Power Law of Practice",make(){ const T1=pick([4,5,6,8,10,12,15,20,30]), n=pick([2,3,4,5,8,10,16,20,32]); const f=Math.pow(n,-0.4), Tn=T1*f;
    return {st:`Una tarea tarda <b>${T1} s</b> la primera vez. ¿Cuánto tardará en el intento número <b>${n}</b>? (a = 0,4)`,ans:Tn,unit:"s",steps:["Tn = T1 · n^(−a)",`${n}^(−0,4) = ${fmt(f)}`,`Tn = ${T1} · ${fmt(f)} = <b>${fmt(Tn)} s</b>`]}; }},
  hp:{name:"Human Processor",make(){ const k=pick([1,2,3]); const T=100+70*k+70;
    return {st:`Con los tiempos medios del Human Processor Model (perceptivo 100 ms, cognitivo 70 ms, motor 70 ms), ¿cuánto tarda una reacción que necesita <b>1 ciclo perceptivo, ${k} ${k>1?"ciclos cognitivos":"ciclo cognitivo"} y 1 ciclo motor</b>? (en ms)`,ans:T,unit:"ms",steps:[`T = τP + ${k}·τC + τM`,`T = 100 + ${k}·70 + 70 = <b>${T} ms</b>`, k===1?"Es la reacción media de 240 ms del tema (rango 105–470 ms).":"Cada decisión extra añade un ciclo cognitivo de 70 ms."]}; }},
  gomsMenu:{name:"GOMS: menú de 2 niveles",make(){ const n=pick([3,5,7,8,9,11,15]), m=pick([2,3,4,5,7]); const M1=0.15*L2(n+1), M2=0.15*L2(m+1); const T=M1+1.1+0.2+0.25+M2+1.1+0.2;
    return {st:`Un usuario elige una opción de un menú principal con <b>${n} opciones</b> (decide con Hick, apunta con el ratón y hace clic), espera a que se despliegue el submenú (R) y elige entre <b>${m} opciones</b> de la misma forma. Usa P = 1,1 s, K = 0,2 s, R = 0,25 s y M = 0,15·log₂(n + 1). Tiempo total:`,ans:T,unit:"s",
      steps:[`M₁ = 0,15·log₂(${n+1}) = ${fmt(M1)} s`,"P = 1,1 s; K = 0,2 s (clic)","R = 0,25 s (aparece el submenú)",`M₂ = 0,15·log₂(${m+1}) = ${fmt(M2)} s`,"P = 1,1 s; K = 0,2 s",`T = ${fmt(M1)} + 1,1 + 0,2 + 0,25 + ${fmt(M2)} + 1,1 + 0,2 = <b>${fmt(T)} s</b>`,"Es el mismo esquema que el ejemplo de Amazon del tema (3,71 s)."]}; }},
  gomsLogin:{name:"GOMS: login novato vs experto",make(){ const u=pick([6,8,10,12]), p=pick([6,8,10,12]); const expert=Math.random()<0.5;
    const nov=1.1+0.2+0.4+u*0.2 + 0.4+1.1+0.2+0.4+p*0.2 + 0.4+1.1+0.2;
    const exp=1.1+0.2+0.4+u*0.2 + 0.2 + p*0.2 + 0.2;
    return expert?{st:`Login con usuario de <b>${u}</b> caracteres y contraseña de <b>${p}</b>. El usuario <b>experto</b> empieza con la mano en el ratón, apunta y hace clic en el primer campo, pasa al teclado y luego usa <b>Tab</b> para cambiar de campo e <b>Intro</b> para enviar (botón por defecto). K = 0,2; H = 0,4; P = 1,1. Tiempo:`,ans:exp,unit:"s",
      steps:["P (apuntar al usuario) 1,1 + K (clic) 0,2 + H (al teclado) 0,4",`${u}·K = ${fmt(u*0.2)} s (escribir el usuario)`,"K (Tab) = 0,2",`${p}·K = ${fmt(p*0.2)} s (contraseña)`,"K (Intro) = 0,2",`T = <b>${fmt(exp)} s</b>`,"Con 10 + 10 caracteres sale 6,1 s, frente a 9,5 s del novato."]}
    :{st:`Login con usuario de <b>${u}</b> caracteres y contraseña de <b>${p}</b>. El usuario <b>novato</b> empieza con la mano en el ratón y usa el ratón para ir de campo en campo y pulsar el botón “Sign in”. K = 0,2; H = 0,4; P = 1,1. Tiempo:`,ans:nov,unit:"s",
      steps:["P + K + H (al primer campo y al teclado) = 1,1 + 0,2 + 0,4",`${u}·K = ${fmt(u*0.2)} s`,"H (vuelta al ratón) + P + K + H = 0,4 + 1,1 + 0,2 + 0,4",`${p}·K = ${fmt(p*0.2)} s`,"H + P + K (al botón y clic) = 0,4 + 1,1 + 0,2",`T = <b>${fmt(nov)} s</b>`,"Cada cambio de dispositivo cuesta H = 0,4 s y cada apuntado P = 1,1 s: por eso el experto con teclado es más rápido."]}; }},
  gomsPoint:{name:"GOMS: P con Fitts",make(){ const D=pick([4,6,8,10,12,16]), Sz=pick([1,2,4]); const P=0.1*L2(2*D/Sz+1), T=P+0.2;
    return {st:`Con el operador P calculado con Fitts, Tpos = 0,1·log₂(2D/S + 1), ¿cuánto se tarda en apuntar a un botón de <b>S = ${Sz} cm</b> situado a <b>D = ${D} cm</b> y hacer clic (K = 0,2 s)?`,ans:T,unit:"s",
      steps:["Tpos = 0,1·log₂(2D/S + 1)",`2D/S + 1 = 2·${D}/${Sz} + 1 = ${fmt(2*D/Sz+1)}`,`P = 0,1·log₂(${fmt(2*D/Sz+1)}) = ${fmt(P)} s`,`T = P + K = ${fmt(P)} + 0,2 = <b>${fmt(T)} s</b>`,"Ojo: en GOMS el tema usa 2D/S + 1; en la fórmula general de Fitts, D/A + 1."]}; }}
};

/** ¿Es `value` la solución? Admite coma decimal y un margen del 3%; null si no es un número. */
export function isRight(problem, value) {
  if (problem.choice) return value === problem.ans;
  const x = parseFloat(String(value).replace(',', '.'));
  return isNaN(x) ? null : Math.abs(x - problem.ans) <= Math.max(0.011, Math.abs(problem.ans) * 0.03);
}
