/* CPM · Final. Los generadores del segundo parcial y los del tema 5. */
import { rand as R, pick, shuffled as shuffle } from '#lib/random.js';
import { esc } from '#lib/html.js';
import { decimal } from '#lib/lang.js';
import { GEN as CPM_GEN, NONE, finish } from '#lib/study/cpm/gen.js';
import { tr } from '#lib/study/cpm/i18n.js';

/* ---------- Tema 5: Fitts, Hick, ley de la práctica, Human Processor y GOMS ----------
   Respuesta numérica como test: la buena entre los errores típicos (olvidar el +1, cambiar la constante,
   usar 2D/S + 1 donde no toca, olvidar un operador…). Opciones en inglés con punto decimal; pasos en castellano. */
const L2=Math.log2;
const es=(x,d)=>decimal(x.toFixed(d));
function numQ(q,right,wrongs,unit,d,steps,extra){
  const f=x=>x.toFixed(d)+" "+unit, r=f(right);
  const ws=wrongs.filter(x=>isFinite(x)&&x>0).map(f).filter(s=>s!==r);
  [1.5,0.6,1.25,0.8,2].forEach(m=>{ if(new Set(ws).size<4) ws.push(f(right*m)); });
  const fin=finish(r,ws,4,0.15);
  const e=`<ol class="tight">${steps.map(s=>`<li>${s}</li>`).join("")}</ol>${extra?`<p>${extra}</p>`:""}${fin.none?tr('<p>El resultado, {a}, no está entre las opciones: la respuesta es <b>None of the answers is right</b>.</p>', { a: esc(r) }):""}`;
  return {q,o:fin.o,a:fin.a,e,eh:1};
}
function genFitts(){
  const D=pick([2,3,4,5,6,7,8,9,10,12,15]), A=pick([0.5,1,1.5,2,2.5,3,4]), x=D/A+1, T=0.1*L2(x);
  return numQ(`A button is ${A} cm wide (in the direction of the movement) and is ${D} cm away from the pointer. According to Fitts' law, with Im = 100 ms, how long does it take to point at it?`,T,
    [0.1*L2(D/A),0.1*L2(2*D/A+1),0.15*L2(x),0.1*L2(A/D+1),0.1*Math.log(x)],"s",3,
    ["T = Im · log₂(D/A + 1)",`D/A + 1 = ${es(D,1)}/${es(A,1)} + 1 = ${es(x,3)}`,`log₂(${es(x,3)}) = ${es(L2(x),3)}`,tr('T = 0,1 · {a} = <b>{b} s</b>', { a: es(L2(x),3), b: es(T,3) })],
    tr('Errores típicos: olvidar el +1, usar el 2D/S + 1 del operador P de GOMS o la constante de Hick (0,15).'));
}
function genFittsCmp(){
  let ts; do{ ts=[0,1,2].map(()=>{ const D=pick([2,3,4,5,6,8,8.5,10,12]), A=pick([0.5,1,1.5,2,2.5,3]); return {D,A,T:0.1*L2(D/A+1)}; }); }while(new Set(ts.map(t=>t.T.toFixed(3))).size<3);
  const best=ts.reduce((b,t,i)=>t.T<ts[b].T?i:b,0), L="ABC";
  return {q:"According to Fitts' law (Im = 100 ms), which target can be reached in the shortest time?",
    o:ts.map((t,i)=>`Target ${L[i]}: D = ${t.D} cm, A = ${t.A} cm`).concat(["All of them take the same time",NONE]),a:best,ns:1,
    e:tr('<ol class="tight">{a}</ol><p>El más rápido es el <b>{b}</b>. No basta con mirar la distancia: manda el cociente D/A.</p>', { a: ts.map((t,i)=>tr('<li>{a}: 0,1 · log₂({b}/{c} + 1) = 0,1 · log₂({d}) = {e} s</li>', { a: L[i], b: es(t.D,1), c: es(t.A,1), d: es(t.D/t.A+1,3), e: es(t.T,3) })).join(""), b: L[best] }),eh:1};
}
function genHick(){
  const n=pick([2,3,4,5,6,7,8,9,10,11,12,15,20]), H=L2(n+1), T=0.15*H;
  return numQ(`A menu has ${n} options, all equally likely. According to Hick's law (Ic = 150 ms/bit), how long does the user take to decide which one to choose?`,T,
    [0.15*L2(n),0.1*H,0.15*Math.log(n+1),0.15*L2(2*n+1),0.15*n/2],"s",3,
    [tr('T = Ic · H, con H = log₂(n + 1)'),`H = log₂(${n} + 1) = ${es(H,3)} bits`,tr('T = 0,15 · {a} = <b>{b} s</b>', { a: es(H,3), b: es(T,3) })],
    tr('Hick usa <b>n + 1</b> (cuenta también la opción de no elegir) y su constante es 150 ms/bit; los 100 ms son de Fitts.'));
}
function genPower(){
  const T1=pick([4,5,6,8,10,12,15,20,30]), n=pick([2,3,4,5,8,10,16,20,32]), f=Math.pow(n,-0.4), Tn=T1*f;
  return numQ(`A task takes ${T1} s the first time it is done. According to the Power Law of Practice (a = 0.4), how long will it take on attempt number ${n}?`,Tn,
    [T1*Math.pow(n,-0.2),T1*Math.pow(n,-0.6),n>2?T1*Math.pow(n-1,-0.4):0,T1/n,T1*Math.pow(0.4,n-1)],"s",2,
    ["Tn = T1 · n<sup>−a</sup>",tr('{n}<sup>−0,4</sup> = {a}', { n, a: es(f,3) }),`Tn = ${T1} · ${es(f,3)} = <b>${es(Tn,2)} s</b>`],
    tr('a = 0,4 es el valor típico (entre 0,2 y 0,6). Seibel, 1963.'));
}
function genHP(){
  const k=pick([1,2,3]), T=100+70*k+70;
  return numQ(`Using the average cycle times of the Model Human Processor (perceptual 100 ms, cognitive 70 ms, motor 70 ms), how long does a reaction take that needs one perceptual cycle, ${k} cognitive cycle${k>1?"s":""} and one motor cycle?`,T,
    [100+70*k,70*k+70,100*k+140,k>1?240:310,100+100*k+70,(100+70+70)*k],"ms",0,
    [`T = τP + ${k}·τC + τM`,`T = 100 + ${k}·70 + 70 = <b>${T} ms</b>`],
    k===1?tr('Es la reacción media de 240 ms del tema (rango 105–470 ms).'):tr('Cada decisión extra añade un ciclo cognitivo de 70 ms.'));
}
function genGomsMenu(){
  const n=pick([3,5,7,8,9,11,15]), m=pick([2,3,4,5,7]), M1=0.15*L2(n+1), M2=0.15*L2(m+1), T=M1+1.1+0.2+0.25+M2+1.1+0.2;
  return numQ(`Using GOMS, a user picks an option from a main menu with ${n} options (decides with Hick's law, points with the mouse and clicks), waits for the submenu to open (R) and then picks one of its ${m} options in the same way. With P = 1.1 s, K = 0.2 s, R = 0.25 s and M = 0.15·log₂(n + 1), how long does it take?`,T,
    [T-0.25,0.15*L2(n)+0.15*L2(m)+2.85,T-M1-M2+2.7,T-1.3,T+0.4],"s",2,
    [tr('M₁ = 0,15 · log₂({a}) = {b} s', { a: n+1, b: es(M1,3) }),tr('P = 1,1 s y K = 0,2 s (apuntar y clic)'),tr('R = 0,25 s (se despliega el submenú)'),tr('M₂ = 0,15 · log₂({a}) = {b} s', { a: m+1, b: es(M2,3) }),tr('P = 1,1 s y K = 0,2 s'),tr('T = {a} + 1,1 + 0,2 + 0,25 + {b} + 1,1 + 0,2 = <b>{c} s</b>', { a: es(M1,3), b: es(M2,3), c: es(T,2) })],
    tr('Es el mismo esquema que el ejemplo de Amazon del tema (3,71 s).'));
}
function genGomsLogin(){
  const u=pick([6,8,10,12]), p=pick([6,8,10,12]), expert=Math.random()<0.5;
  const nov=1.1+0.2+0.4+u*0.2+0.4+1.1+0.2+0.4+p*0.2+0.4+1.1+0.2, exp=1.1+0.2+0.4+u*0.2+0.2+p*0.2+0.2;
  const T=expert?exp:nov, other=expert?nov:exp;
  const q=`Using GOMS (K = 0.2 s, H = 0.4 s, P = 1.1 s), a user logs in with a ${u}-character user name and a ${p}-character password, starting with the hand on the mouse. `+(expert?"The expert user points and clicks on the first field, moves to the keyboard, then uses Tab to change field and Enter to submit (default button). How long does it take?":"The novice user uses the mouse to move from field to field and to press the Sign in button. How long does it take?");
  const steps=expert?[tr('P + K + H (al primer campo y al teclado) = 1,1 + 0,2 + 0,4'),tr('{u}·K = {a} s (usuario)', { u, a: es(u*0.2,1) }),tr('K (Tab) = 0,2'),tr('{p}·K = {a} s (contraseña)', { p, a: es(p*0.2,1) }),tr('K (Intro) = 0,2'),`T = <b>${es(exp,2)} s</b>`]
    :[tr('P + K + H (al primer campo y al teclado) = 1,1 + 0,2 + 0,4'),`${u}·K = ${es(u*0.2,1)} s`,tr('H (vuelta al ratón) + P + K + H = 0,4 + 1,1 + 0,2 + 0,4'),`${p}·K = ${es(p*0.2,1)} s`,tr('H + P + K (al botón y clic) = 0,4 + 1,1 + 0,2'),`T = <b>${es(nov,2)} s</b>`];
  return numQ(q,T,[other,T-0.4,T+0.4,T-1.1,T-0.2],"s",2,steps,tr('Cada cambio de dispositivo cuesta H = 0,4 s y cada apuntado P = 1,1 s: por eso el experto, con el teclado, es más rápido.'));
}
function genGomsPoint(){
  const D=pick([4,6,8,10,12,16]), Sz=pick([1,2,4]), x=2*D/Sz+1, P=0.1*L2(x), T=P+0.2;
  return numQ(`In GOMS, the operator P can be computed with Fitts' law as Tpos = 0.1·log₂(2D/S + 1). How long does it take to point at a button of size S = ${Sz} cm located at D = ${D} cm and click it (K = 0.2 s)?`,T,
    [0.1*L2(D/Sz+1)+0.2,P,1.3,0.1*L2(2*D/Sz)+0.2,P+0.4],"s",3,
    [tr('Tpos = 0,1 · log₂(2D/S + 1)'),`2D/S + 1 = 2·${D}/${Sz} + 1 = ${es(x,3)}`,tr('P = 0,1 · log₂({a}) = {b} s', { a: es(x,3), b: es(P,3) }),tr('T = P + K = {a} + 0,2 = <b>{b} s</b>', { a: es(P,3), b: es(T,3) })],
    tr('Ojo: en el P de GOMS el tema usa 2D/S + 1; en la fórmula general de Fitts, D/A + 1.'));
}

export const GEN={
  fitts:{t:"t5",name:tr('Ley de Fitts'),desc:tr('Tiempo de apuntar a un objetivo según su anchura y su distancia.'),make:genFitts},
  fittsCmp:{t:"t5",name:tr('Fitts: ¿qué objetivo es más rápido?'),desc:tr('Tres botones con distinta distancia y tamaño: manda el cociente D/A.'),make:genFittsCmp},
  hick:{t:"t5",name:tr('Ley de Hick'),desc:tr('Tiempo de decidir en un menú de n opciones.'),make:genHick},
  power:{t:"t5",name:tr('Ley de la práctica'),desc:tr('Cuánto tarda el intento n según la Power Law of Practice.'),make:genPower},
  hp:{t:"t5",name:tr('Human Processor'),desc:tr('Ciclos perceptivo, cognitivo y motor de una reacción.'),make:genHP},
  gomsMenu:{t:"t5",name:tr('GOMS: menú de dos niveles'),desc:tr('Hick para decidir, P y K para apuntar y pulsar, R para esperar al submenú.'),make:genGomsMenu},
  gomsLogin:{t:"t5",name:tr('GOMS: login novato o experto'),desc:tr('Ratón de campo en campo o Tab e Intro: suma los operadores.'),make:genGomsLogin},
  gomsPoint:{t:"t5",name:tr('GOMS: P con Fitts'),desc:tr('Operador P calculado con 0,1·log₂(2D/S + 1), más el clic.'),make:genGomsPoint},
  ...CPM_GEN
};
