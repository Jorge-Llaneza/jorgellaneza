/* CPM · Final. Interfaz, repetición espaciada, talleres y simulacros de los temas 1 a 8.
   Arranca cuando kv.js ha cargado los datos guardados (KV.ready). */
"use strict";
KV.ready.then(main);

function main(){
/* ============================ DATOS ============================ */
const TOPICS={
  t1:{name:"T1 · GUI en Java: AWT y Swing",short:"T1 GUI",color:"var(--t1)"},
  t2:{name:"T2 · Fundamentos HCI y usabilidad",short:"T2 Usabilidad",color:"var(--t2)"},
  t3:{name:"T3 · Diseño centrado en el usuario",short:"T3 DCU",color:"var(--t3)"},
  t4:{name:"T4 · Gestión de eventos",short:"T4 Eventos",color:"var(--t4)"},
  t5:{name:"T5 · Factor humano y modelado del usuario",short:"T5 Modelado",color:"var(--t5)"},
  d:{name:"T6 · Técnicas de diseño y guías de estilo",short:"T6 Diseño",color:"var(--td)"},
  i:{name:"T7 · Internacionalización: conceptos",short:"T7 i18n",color:"var(--ti)"},
  j:{name:"T7 · Internacionalización en Java",short:"T7 Java",color:"var(--tj)"},
  h:{name:"T8 · Soporte al usuario y ayuda",short:"T8 Ayuda",color:"var(--th)"},
  k:{name:"T8 · JavaHelp, instalador y classpath",short:"T8 JavaHelp",color:"var(--tk)"},
  c:{name:"Prácticas 8–11 · Componentes, menús y layouts",short:"P8–P11",color:"var(--tc)"}
};
const TK=Object.keys(TOPICS);
const hash=s=>{ let h=5381; for(let i=0;i<s.length;i++) h=((h<<5)+h+s.charCodeAt(i))|0; return (h>>>0).toString(36); };
const Q=Q0.concat(Q1,Q2).map(q=>Object.assign({},q,{id:"q"+hash(q.q+"|"+q.o.join("|"))}));
(function(){ const seen={}; Q.forEach((q,i)=>{ if(seen[q.id]) q.id+="-"+i; seen[q.id]=1; }); })();
const F=F0.concat(F_RAW).map(x=>({id:"f"+hash(x[1]),t:x[0],f:x[1],b:x[2]}));
const GEN=G.GEN, GK=Object.keys(GEN);

/* ============================ ESTADO ============================ */
const KEY="cpm-final-v1", MIN=6e4, HOUR=36e5, DAY=864e5;
function defState(){ return {q:{},f:{},read:{},sims:[],conf:{sure:[0,0],doubt:[0,0],guess:[0,0]},gen:{},settings:{examDate:"2026-12-18",n:30,minutes:60,pen:0.25,gens:3},days:[],theme:""}; }
let S=(function(){ try{ const raw=KV.getItem(KEY); if(raw){ const s=JSON.parse(raw), d=defState(); return Object.assign(d,s,{settings:Object.assign(d.settings,s.settings||{}),conf:Object.assign(d.conf,s.conf||{})}); } }catch(e){} return defState(); })();
function save(){ try{ KV.setItem(KEY,JSON.stringify(S)); }catch(e){} }
const dayKey=d=>d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");
function touchDay(){ const t=dayKey(new Date()); if(!S.days.includes(t)){ S.days.push(t); save(); } renderStreak(); }
function streak(){ let n=0; const set=new Set(S.days), d=new Date(); if(!set.has(dayKey(d))) d.setDate(d.getDate()-1);
  while(set.has(dayKey(d))){ n++; d.setDate(d.getDate()-1); } return n; }
function renderStreak(){ const n=streak(); document.getElementById("hdrStreak").textContent=n+(n===1?" día":" días")+" seguidos"; }

/* ============================ UTILIDADES ============================ */
const $=s=>document.querySelector(s);
const esc=G.esc, shuffle=G.shuffle, pick=G.pick;
const LET="ABCDEF";
const isMeta=o=>/^(None of|None$|More than one|All of|All the answers|Every answer|Both\b|Only [A-E]\b|\(?[a-e]\)|[A-E] and [A-E]\b|Answers? [a-e]\))/i.test(o);
function optOrder(q){ if(q.ns) return q.o.map((_,i)=>i); const mv=[],fx=[]; q.o.forEach((o,i)=>(isMeta(o)?fx:mv).push(i)); return shuffle(mv).concat(fx); }
function examMs(){ if(!S.settings.examDate) return null; const t=new Date(S.settings.examDate+"T17:00:00").getTime(); return isNaN(t)?null:t; }
function daysLeft(){ const t=examMs(); return t==null?null:Math.ceil((t-Date.now())/DAY); }
const expl=q=>q.eh?q.e:`<p style="margin:.4em 0 0">${esc(q.e)}</p>`;
const tpill=t=>`<span class="pill"><span class="tdot" style="background:${TOPICS[t].color}"></span>${TOPICS[t].short}</span>`;
const fmt=(x,d=2)=>x.toFixed(d).replace(".",",");
const dateStr=t=>new Date(t).toLocaleDateString("es-ES",{day:"numeric",month:"short"});
const dateTimeStr=t=>new Date(t).toLocaleString("es-ES",{day:"numeric",month:"short",hour:"2-digit",minute:"2-digit"});

/* ============================ REPETICIÓN ESPACIADA ============================
   Cajas 0-6. Un fallo vuelve a los 10 minutos (y una vez más en la misma sesión).
   Un acierto no vuelve antes de 20 horas: «Seguro» salta al menos a la caja 3 (3 días),
   «Dudo» al menos a la 2 (1 día) y «A ojo» cuenta como suerte (1 día, misma caja).
   Con fecha de examen, los intervalos se acortan para que todo vuelva al menos una vez antes. */
const STEP=[0,10*MIN,DAY,3*DAY,7*DAY,16*DAY,35*DAY];
function capByExam(d){ const ex=examMs(); if(ex){ const left=ex-Date.now(); if(left>0) d=Math.min(d,Math.max(left*0.5,20*HOUR)); } return d; }
function schedule(st,ok,conf){
  const now=Date.now();
  if(!ok){ st.box=1; st.due=now+10*MIN; st.lastOk=false; return; }
  st.lastOk=true;
  if(conf==="guess"){ st.box=Math.max(st.box||0,1); st.due=now+capByExam(DAY); return; }
  st.box=Math.min(6,Math.max(conf==="sure"?3:2,(st.box||0)+(conf==="sure"?2:1)));
  st.due=now+capByExam(STEP[st.box]);
}
const qst=id=>S.q[id]||(S.q[id]={box:0,due:0,ok:0,ko:0,seen:0});
const sq=id=>S.q[id]||{};
function recordQ(id,ok,conf){ const st=qst(id); st.seen++; ok?st.ok++:st.ko++; st.last=Date.now(); schedule(st,ok,conf); touchDay(); save(); }
const dueQ=()=>{ const now=Date.now(); return Q.filter(q=>{ const s=sq(q.id); return s.seen&&s.due<=now; }); };
const wrongQ=()=>Q.filter(q=>sq(q.id).lastOk===false);
const unseenQ=t=>Q.filter(q=>(!t||q.t===t)&&!sq(q.id).seen);
const masteredQ=t=>Q.filter(q=>(!t||q.t===t)&&(sq(q.id).box||0)>=4&&sq(q.id).lastOk!==false);
function mastery(t){ const qs=Q.filter(q=>!t||q.t===t); return qs.reduce((s,q)=>{ const x=sq(q.id); return s+(x.lastOk===false?0:Math.min(x.box||0,4)/4); },0)/qs.length; }
const PBOX=[0.25,0.4,0.6,0.75,0.88,0.93,0.96];
function predicted(){
  const pen=S.settings.pen;
  const ev=Q.reduce((s,q)=>{ const x=sq(q.id), p=x.lastOk===false?0.35:PBOX[x.box||0]; return s+Math.max(0,p-(1-p)*pen); },0)/Q.length;
  let g=ev*10; const sims=S.sims.slice(-2);
  if(sims.length){ g=0.5*g+0.5*sims.reduce((s,x)=>s+x.grade,0)/sims.length; }
  return Math.max(0,Math.min(10,g));
}
const dueF=()=>{ const now=Date.now(); return F.filter(f=>{ const s=S.f[f.id]; return !s||s.due<=now; }); };

/* ejercicios generados */
function genItem(k){ const g=GEN[k]; return Object.assign(g.make(),{t:g.t,gen:k,id:"g:"+k}); }
function weakGenKeys(){ return shuffle(GK).sort((a,b)=>mastery(GEN[a].t)-mastery(GEN[b].t)); }

/* puntuación tipo examen: +1 / −pen (con +4/−1, pen = 0,25); varias correctas como Moodle */
function scoreQ(q,sel){
  if(!q.m){ if(sel==null) return {ok:false,blank:true,pts:0}; const ok=sel===q.a; return {ok,blank:false,pts:ok?1:-S.settings.pen}; }
  const arr=[...(sel||[])]; if(!arr.length) return {ok:false,blank:true,pts:0};
  const nG=q.a.length, nB=q.o.length-nG, g=arr.filter(i=>q.a.includes(i)).length, b=arr.length-g;
  return {ok:g===nG&&b===0,blank:false,pts:Math.max(0,g/nG-(nB?b/nB:0))};
}
const rightLetters=(q,order)=>(q.m?q.a:[q.a]).map(i=>LET[order.indexOf(i)]).sort().join(", ");

/* ============================ PREGUNTAS ============================ */
function optsHTML(q,order,sel,lock){
  const isSel=i=>q.m?sel.has(i):sel===i, good=i=>q.m?q.a.includes(i):q.a===i;
  return order.map((oi,pos)=>{ let cls="opt"+(q.m?" multi":"");
    if(lock){ cls+=" lock"; if(good(oi)) cls+=isSel(oi)||!q.m?" right":" missed"; else if(isSel(oi)) cls+=" wrong"; }
    else if(isSel(oi)) cls+=" sel";
    return `<button class="${cls}" data-oi="${oi}"><span class="let">${LET[pos]}</span><span>${esc(q.o[oi])}</span></button>`; }).join("");
}
function qBody(q){
  return `${q.c?`<pre>${esc(q.c)}</pre>`:""}<div class="qtext">${esc(q.q)}</div>${q.m?`<div class="small muted">Puede haber varias correctas: marca todas las que lo sean.</div>`:""}`;
}

/* ============================ NAVEGACIÓN ============================ */
let VIEW="home", timerInt=null;
const views={home,learn,practice,lab,flash,exam,strategy};
function setNav(v){ document.querySelectorAll("#nav button").forEach(b=>b.classList.toggle("on",b.dataset.v===v)); }
function go(v,arg){ VIEW=v; setNav(v); window.scrollTo(0,0); views[v](arg); }
document.getElementById("nav").addEventListener("click",e=>{ const b=e.target.closest("button"); if(b) go(b.dataset.v); });

/* ============================ INICIO ============================ */
function nextStep(){
  const unread=TK.filter(t=>!S.read[t]), seen=Q.filter(q=>sq(q.id).seen).length;
  const dq=dueQ().length, df=dueF().filter(f=>S.f[f.id]).length, dl=daysLeft();
  if(!seen&&unread.length===TK.length) return {t:"Empieza por el tema 1",d:"Lee el resumen de GUI en Java (10 minutos) y haz su test justo después. Así, tema a tema hasta el 8.",b:"Ir al tema 1",a:()=>go("learn","t1")};
  if(dq+df>=8) return {t:`Repasos pendientes: ${dq} preguntas y ${df} flashcards`,d:"Son las que estás a punto de olvidar. Lo que ya dominas no vuelve hasta su fecha.",b:dq?"Repasar preguntas":"Repasar flashcards",a:()=>dq?startPractice("due"):go("flash")};
  if(dl!=null&&dl>=0&&dl<=1&&S.sims.length<2) return {t:"Haz un simulacro",d:"El examen es ya: comprueba tu estrategia de blancos con un simulacro cronometrado.",b:"Empezar simulacro",a:()=>go("exam")};
  if(unread.length){ const t=unread[0]; return {t:`Aprende: ${TOPICS[t].name}`,d:"Lee el resumen y haz el test del tema a continuación.",b:"Ir al tema",a:()=>go("learn",t)}; }
  const weak=TK.map(t=>[t,mastery(t)]).sort((a,b)=>a[1]-b[1])[0];
  if(weak[1]<0.6&&unseenQ(weak[0]).length) return {t:`Refuerza tu tema más flojo: ${TOPICS[weak[0]].name}`,d:`Dominio actual: ${Math.round(weak[1]*100)}%.`,b:"Practicar este tema",a:()=>startPractice(weak[0])};
  const labN=Object.values(S.gen).reduce((s,x)=>s+(x.ok||0)+(x.ko||0),0);
  if(labN<12) return {t:"Prueba los talleres",d:"Fitts, Hick, GOMS, classpath, JavaHelp, HelpBroker y ResourceBundle generados al momento: cada ejercicio es nuevo.",b:"Ir a Talleres",a:()=>go("lab")};
  if(unseenQ().length) return {t:"Repaso inteligente",d:`Te quedan ${unseenQ().length} preguntas nuevas. El repaso las mezcla con lo pendiente.`,b:"Empezar",a:()=>startPractice("smart")};
  return {t:"Haz un simulacro",d:`${S.settings.n} preguntas con tiempo y penalización, como el examen.`,b:"Empezar simulacro",a:()=>go("exam")};
}
function home(){
  const g=predicted(), dl=daysLeft(), ns=nextStep();
  const seen=Q.filter(q=>sq(q.id).seen).length, mast=masteredQ().length, dq=dueQ().length, wr=wrongQ().length;
  const c=S.conf, pct=a=>a[0]+a[1]?Math.round(a[0]/(a[0]+a[1])*100)+"%":"—";
  const thr=Math.round(S.settings.pen/(1+S.settings.pen)*100);
  $("#app").innerHTML=`
  <h1>Examen final de teoría</h1>
  <p class="muted" style="margin-top:-.2em">Temas 1 a 8 y fundamentos teóricos de las prácticas · viernes 18 de diciembre</p>
  <div class="split">
    <div class="card next"><div class="small muted">SIGUIENTE PASO</div><h2 style="margin:.15em 0">${esc(ns.t)}</h2><p class="muted">${esc(ns.d)}</p><button class="btn" id="nsBtn">${esc(ns.b)} →</button></div>
    <div class="card"><div class="small muted">Nota estimada</div><div class="kpi" style="color:${g>=8?"var(--ok)":g>=5?"var(--warn)":"var(--ko)"}">${fmt(g,1)} <small>/ 10</small></div>
      <div class="bar" style="margin-top:8px"><i style="width:${g*10}%;background:${g>=8?"var(--ok)":"var(--accent)"}"></i></div>
      <div class="small muted" style="margin-top:6px">Según lo asentada que está cada pregunta y tus dos últimos simulacros.</div></div>
  </div>
  <div class="grid g3">
    <div class="card"><div class="small muted">Banco de ${Q.length} preguntas</div><div class="kpi">${seen}<small> vistas</small></div>
      <div class="small muted">${mast} dominadas · ${unseenQ().length} nuevas</div></div>
    <div class="card"><div class="small muted">Para hoy</div><div class="kpi">${dq}<small> repasos</small></div>
      <div class="small muted">${wr} en «Mis fallos» · ${dueF().filter(f=>S.f[f.id]).length} flashcards</div></div>
    <div class="card"><div class="small muted">Examen</div><div class="kpi">${dl==null?"—":dl<0?"Pasado":dl===0?"Hoy":dl+"<small> días</small>"}</div>
      <label class="small muted">Fecha: <input type="date" id="exDate" value="${esc(S.settings.examDate)}"></label></div>
  </div>
  <div class="card"><h2 style="margin-top:0">Dominio por tema</h2>
    ${TK.map(t=>{ const m=mastery(t); return `<div style="margin:12px 0"><div class="row" style="justify-content:space-between"><span><span class="tdot" style="background:${TOPICS[t].color}"></span> ${TOPICS[t].name} ${S.read[t]?'<span class="tag">leído</span>':""}</span><span class="small muted">${Math.round(m*100)}% · ${Q.filter(q=>q.t===t).length} preguntas</span></div>
      <div class="bar" style="margin-top:4px"><i style="width:${m*100}%;background:${TOPICS[t].color}"></i></div>
      <div class="row" style="margin-top:6px"><button class="btn ghost sm" data-learn="${t}">Leer</button><button class="btn ghost sm" data-prac="${t}">Practicar</button></div></div>`; }).join("")}
    <p class="small muted">Una pregunta cuenta como dominada al llegar a la caja 4: varios aciertos repartidos en una semana o más.</p>
  </div>
  <div class="grid g2">
    <div class="card"><h2 style="margin-top:0">Tu calibración</h2>
      <p class="small muted">Con +4 / −1, responder compensa si aciertas más del <b>${thr}%</b> de las veces.</p>
      <table><tr><th>Cuando dices…</th><th>Aciertas</th><th>Respuestas</th></tr>
      <tr><td>Seguro</td><td>${pct(c.sure)}</td><td>${c.sure[0]+c.sure[1]}</td></tr>
      <tr><td>Dudo</td><td>${pct(c.doubt)}</td><td>${c.doubt[0]+c.doubt[1]}</td></tr>
      <tr><td>A ojo</td><td>${pct(c.guess)}</td><td>${c.guess[0]+c.guess[1]}</td></tr></table>
      <p class="small">${calAdvice()}</p></div>
    <div class="card"><h2 style="margin-top:0">Simulacros</h2>
      ${S.sims.length?`<div class="hist">${S.sims.slice(-10).map(s=>`<div style="height:${Math.max(4,s.grade*7)}px;background:${s.grade>=8?"var(--ok)":"var(--accent)"}" title="${dateStr(s.date)}"><span>${fmt(s.grade,1)}</span></div>`).join("")}</div>
      <p class="small muted">Últimas notas (en verde, 8 o más).</p>`:`<p class="muted">Aún no has hecho ninguno. Cuando hayas visto medio banco, haz uno al día.</p>`}
      <button class="btn ghost sm" id="goExam">Ir a Simulacro</button></div>
  </div>
  <div class="card"><h2 style="margin-top:0">Cómo funciona</h2>
    <ol class="tight">
      <li><b>Aprender</b>: resumen de cada tema con lo que cae en los exámenes y sus trampas.</li>
      <li><b>Practicar</b>: sesiones de 10 con lo pendiente, preguntas nuevas y 2 ejercicios generados. Lo que aciertas con seguridad tarda días en volver; lo que fallas vuelve en la misma sesión.</li>
      <li><b>Talleres</b>: Fitts, Hick, GOMS, classpath, qué tocar en JavaHelp, HelpBroker y ResourceBundle generados sin fin.</li>
      <li><b>Flashcards</b> para definiciones, ficheros, métodos y reglas.</li>
      <li><b>Simulacro</b>: preguntas con tiempo y +4/−1, sin corrección hasta entregar.</li>
    </ol>
    <p class="small muted">El progreso se guarda en este navegador y, si inicias sesión con Google, en tu cuenta, así que te sigue a cualquier dispositivo. Atajos: <span class="kbd">1</span>–<span class="kbd">6</span> eligen opción, <span class="kbd">Q</span> <span class="kbd">W</span> <span class="kbd">E</span> marcan la seguridad, <span class="kbd">Enter</span> avanza y <span class="kbd">Espacio</span> gira una flashcard.</p>
    <button class="btn ghost sm" id="resetBtn">Borrar todo el progreso</button></div>`;
  $("#nsBtn").onclick=ns.a; $("#goExam").onclick=()=>go("exam");
  $("#exDate").onchange=e=>{ S.settings.examDate=e.target.value; save(); home(); };
  document.querySelectorAll("[data-learn]").forEach(b=>b.onclick=()=>go("learn",b.dataset.learn));
  document.querySelectorAll("[data-prac]").forEach(b=>b.onclick=()=>startPractice(b.dataset.prac));
  $("#resetBtn").onclick=e=>{ const b=e.target; if(b.dataset.c){ S=defState(); save(); home(); renderStreak(); } else { b.dataset.c=1; b.textContent="¿Seguro? Pulsa otra vez para borrarlo todo"; b.classList.add("ko"); } };
}
function calAdvice(){
  const d=S.conf.doubt, n=d[0]+d[1], thr=S.settings.pen/(1+S.settings.pen);
  if(n<10) return "Marca tu seguridad en cada pregunta: con unas 10 respuestas «Dudo» sabrás si te conviene contestar las dudosas en el examen.";
  const p=d[0]/n;
  return p>thr+0.05?`Cuando dudas aciertas el ${Math.round(p*100)}%: <b>responde las dudosas</b>.`:p<thr-0.05?`Cuando dudas solo aciertas el ${Math.round(p*100)}%: <b>déjalas en blanco</b> salvo que hayas descartado opciones.`:"Estás justo en el umbral: responde solo si has descartado al menos una opción.";
}

/* ============================ APRENDER ============================ */
function learn(topic){
  $("#app").innerHTML=document.getElementById("tpl-learn").innerHTML;
  const toc=$("#learnToc");
  const tocHTML=()=>TK.map(t=>`<button class="btn ghost sm" data-goto="${t}"><span class="tdot" style="background:${TOPICS[t].color}"></span>${TOPICS[t].short}${S.read[t]?" ✓":""}</button>`).join("");
  toc.innerHTML=tocHTML();
  toc.onclick=e=>{ const b=e.target.closest("[data-goto]"); if(b) document.querySelector(`section[data-topic="${b.dataset.goto}"]`).scrollIntoView({behavior:"smooth"}); };
  document.querySelectorAll("[data-read]").forEach(c=>{ c.checked=!!S.read[c.dataset.read]; c.onchange=()=>{ S.read[c.dataset.read]=c.checked; touchDay(); save(); toc.innerHTML=tocHTML(); }; });
  document.querySelectorAll("[data-quiz]").forEach(b=>b.onclick=()=>{ S.read[b.dataset.quiz]=true; save(); startPractice(b.dataset.quiz); });
  document.querySelectorAll("[data-labgo]").forEach(b=>b.onclick=()=>go("lab",b.dataset.labgo));
  if(topic) setTimeout(()=>{ const s=document.querySelector(`section[data-topic="${topic}"]`); if(s) s.scrollIntoView(); },30);
}

/* ============================ PRACTICAR ============================ */
let P=null;
function practice(){
  const dq=dueQ().length, wr=wrongQ().length, ahead=Q.filter(q=>{ const s=sq(q.id); return s.seen&&s.due>Date.now(); }).length;
  $("#app").innerHTML=`<h1>Practicar</h1>
  <p class="muted">Sesiones de 10 preguntas con corrección inmediata. Antes de ver la solución te pregunto lo seguro que estás: así sabrás cuándo compensa dejar una en blanco, y lo que aciertas con seguridad tarda días en volver.</p>
  <div class="card next"><h2 style="margin:0">Repaso inteligente</h2><p class="small muted">Primero lo pendiente de hoy (${dq}), después preguntas nuevas de tus temas más flojos (${unseenQ().length} nuevas) y 2 ejercicios generados. Nunca te enseña una pregunta acertada antes de su fecha.</p><button class="btn" data-m="smart">Empezar</button></div>
  <div class="grid g2">
   <div class="card"><h3 style="margin-top:0">Pendientes</h3><p class="small muted">${dq} preguntas tocan hoy.</p><button class="btn ghost" data-m="due" ${dq?"":"disabled"}>Repasar</button></div>
   <div class="card"><h3 style="margin-top:0">Mis fallos</h3><p class="small muted">${wr} preguntas cuya última respuesta fue incorrecta. Salen de la lista en cuanto las aciertas.</p><button class="btn ghost" data-m="wrong" ${wr?"":"disabled"}>Repasar fallos</button></div>
  </div>
  <div class="card"><h3 style="margin-top:0">Por tema</h3><p class="small muted">Lo pendiente y lo nuevo del tema; cuando no quede nada, ejercicios generados (si el tema los tiene).</p>
   <div class="row">${TK.map(t=>`<button class="btn ghost sm" data-m="${t}"><span class="tdot" style="background:${TOPICS[t].color}"></span>${TOPICS[t].short} (${unseenQ(t).length} nuevas)</button>`).join("")}</div></div>
  <div class="card"><h3 style="margin-top:0">Adelantar repaso</h3><p class="small muted">${ahead} preguntas que ya acertaste y aún no tocan. Solo si quieres repasar antes de tiempo, por ejemplo la víspera del examen.</p><button class="btn ghost sm" data-m="ahead" ${ahead?"":"disabled"}>Adelantar</button></div>`;
  document.querySelectorAll("[data-m]").forEach(b=>b.onclick=()=>startPractice(b.dataset.m));
}
function buildSession(mode,n=10){
  const now=Date.now(), st=sq;
  const due=dueQ().sort((a,b)=>(st(a.id).lastOk===false?0:1)-(st(b.id).lastOk===false?0:1)||(st(a.id).box||0)-(st(b.id).box||0)||st(a.id).due-st(b.id).due);
  let items=[], note="";
  if(mode==="due") items=due.slice(0,n);
  else if(mode==="wrong") items=shuffle(wrongQ()).slice(0,n);
  else if(mode==="ahead") items=shuffle(Q.filter(q=>st(q.id).seen&&st(q.id).due>now).sort((a,b)=>(st(a.id).box||0)-(st(b.id).box||0)||st(a.id).due-st(b.id).due).slice(0,n));
  else if(TOPICS[mode]){
    const d=due.filter(q=>q.t===mode), u=shuffle(unseenQ(mode));
    items=d.slice(0,Math.ceil(n/2)).concat(u); if(items.length<n) items=items.concat(d.slice(Math.ceil(n/2))); items=shuffle(items.slice(0,n));
    const gk=GK.filter(k=>GEN[k].t===mode);
    if(items.length<n&&gk.length){ if(!items.length) note="No te quedan preguntas nuevas ni repasos en este tema, así que van ejercicios generados."; while(items.length<n) items.push(genItem(pick(gk))); }
  } else {
    const nS=n-2, out=due.slice(0,Math.ceil(nS*0.6));
    const pools=TK.slice().sort((a,b)=>mastery(a)-mastery(b)).map(t=>shuffle(unseenQ(t)));
    let k=0; while(out.length<nS&&pools.some(p=>p.length)){ const p=pools[k%pools.length]; if(p.length) out.push(p.shift()); k++; }
    for(const q of due){ if(out.length>=nS) break; if(!out.includes(q)) out.push(q); }
    items=shuffle(out);
    if(!out.length) note="Has visto todo el banco y no tienes repasos pendientes, así que hoy tocan ejercicios generados, que son nuevos cada vez.";
    const gk=weakGenKeys(); let i=0;
    while(items.length<n){ items.splice(Math.floor(Math.random()*(items.length+1)),0,genItem(gk[i++%gk.length])); }
  }
  return {items,note};
}
function startPractice(mode){
  VIEW="practice"; setNav("practice");
  const {items,note}=buildSession(mode);
  if(!items.length){ $("#app").innerHTML=`<h1>Practicar</h1><div class="card"><h2 style="margin-top:0">Todo al día</h2><p>Aquí no hay nada pendiente: lo que acertaste volverá cuando le toque. Puedes hacer otra cosa o adelantar el repaso si el examen está cerca.</p><div class="row"><button class="btn" id="eBack">Volver a Practicar</button><button class="btn ghost" id="eLab">Ir a Talleres</button></div></div>`; $("#eBack").onclick=()=>go("practice"); $("#eLab").onclick=()=>go("lab"); return; }
  P={mode,items,i:0,res:[],note,sel:null,stage:"choose",order:null};
  prepP(); renderP(); window.scrollTo(0,0);
}
function prepP(){ const q=P.items[P.i]; P.order=optOrder(q); P.sel=q.m?new Set():null; P.stage="choose"; }
function renderP(){
  const q=P.items[P.i], st=q.gen?null:sq(q.id), lock=P.stage==="done";
  const hasSel=q.m?P.sel.size>0:P.sel!=null;
  let h=(P.note&&P.i===0?`<div class="card mnemo" style="margin-top:0">${esc(P.note)}</div>`:"")+
  `<div class="row" style="justify-content:space-between">${tpill(q.t)}<span class="small muted">${P.i+1}/${P.items.length} · ${q.gen?"ejercicio generado":q.again?"repetición de un fallo":st.seen?`vista ${st.seen} ${st.seen===1?"vez":"veces"}`:"nueva"}${q.x?` · ${esc(q.x)}`:""}</span></div>
  <div class="bar" style="margin:8px 0 4px"><i style="width:${P.i/P.items.length*100}%"></i></div>
  <div class="card">${qBody(q)}<div id="opts">${optsHTML(q,P.order,P.sel,lock)}</div>`;
  if(!lock&&hasSel) h+=`<div class="conf"><div class="small" style="font-weight:600;margin-bottom:6px">¿Cuánta seguridad tienes? <span class="muted">(en el examen decidirías si responder o dejarla en blanco)</span></div>
    <div class="row"><button class="btn ok sm" data-c="sure">Seguro <span class="kbd">Q</span></button><button class="btn warn sm" data-c="doubt">Dudo <span class="kbd">W</span></button><button class="btn ko sm" data-c="guess">A ojo <span class="kbd">E</span></button></div></div>`;
  if(!lock) h+=`<div class="row" style="margin-top:8px"><button class="btn ghost sm" id="blankBtn">No lo sé: la dejaría en blanco</button></div>`;
  if(lock){ const r=P.res[P.i];
    h+=`<div class="fb ${r.blank?"na":r.ok?"ok":"ko"}"><b>${r.blank?"En blanco (0 puntos).":r.ok?"Correcto.":q.m&&r.pts>0?`Parcialmente correcto (${fmt(r.pts)} de 1).`:"Incorrecto."}</b> ${r.ok?"":`${q.m?"Opciones correctas":"La correcta es"}: <b>${rightLetters(q,P.order)}</b>.`}${expl(q)}</div>
    <div class="row" style="margin-top:12px"><button class="btn" id="nextBtn">${P.i+1<P.items.length?"Siguiente":"Ver resultados"} <span class="kbd" style="background:transparent;color:inherit">↵</span></button></div>`; }
  h+=`</div>`;
  $("#app").innerHTML=h;
  if(!lock) $("#opts").onclick=e=>{ const b=e.target.closest(".opt"); if(b) pickP(+b.dataset.oi); };
  document.querySelectorAll("[data-c]").forEach(b=>b.onclick=()=>answerP(b.dataset.c));
  const bb=$("#blankBtn"); if(bb) bb.onclick=()=>answerP(null);
  const nb=$("#nextBtn"); if(nb){ nb.onclick=nextP; nb.focus(); }
}
function pickP(oi){ const q=P.items[P.i]; if(q.m){ P.sel.has(oi)?P.sel.delete(oi):P.sel.add(oi); } else P.sel=oi; renderP(); }
function answerP(conf){
  const q=P.items[P.i], r=scoreQ(q,conf===null?(q.m?new Set():null):P.sel);
  r.conf=conf; P.res[P.i]=r;
  if(q.gen){ const g=S.gen[q.gen]||(S.gen[q.gen]={ok:0,ko:0}); r.ok?g.ok++:g.ko++; touchDay(); save(); }
  else if(!q.again) recordQ(q.id,r.ok,conf);
  if(conf&&!r.blank){ S.conf[conf][r.ok?0:1]++; save(); }
  if(!r.ok&&!q.again){ const copy=Object.assign({},q,{again:true}); P.items.splice(Math.min(P.items.length,P.i+4),0,copy); }
  P.stage="done"; renderP();
}
function nextP(){
  if(P.i+1<P.items.length){ P.i++; prepP(); renderP(); window.scrollTo(0,0); return; }
  const firsts=P.items.map((q,i)=>[q,P.res[i]]).filter(([q])=>!q.again);
  const ok=firsts.filter(([,r])=>r.ok).length, bl=firsts.filter(([,r])=>r.blank).length, ko=firsts.length-ok-bl;
  const pts=firsts.reduce((s,[,r])=>s+r.pts,0), g=Math.max(0,pts)/firsts.length*10;
  const failed=firsts.filter(([,r])=>!r.ok).map(([q])=>q);
  $("#app").innerHTML=`<h1>Resultado de la sesión</h1>
  <div class="grid g3"><div class="card"><div class="small muted">Aciertos</div><div class="kpi" style="color:var(--ok)">${ok}<small> / ${firsts.length}</small></div></div>
  <div class="card"><div class="small muted">Fallos / en blanco</div><div class="kpi">${ko} / ${bl}</div></div>
  <div class="card"><div class="small muted">Nota con +4 / −1</div><div class="kpi" style="color:${g>=8?"var(--ok)":"var(--warn)"}">${fmt(g,1)}</div></div></div>
  ${failed.length?`<div class="card"><h3 style="margin-top:0">Lo que fallaste (vuelve en 10 minutos, y hasta que lo aciertes)</h3>${failed.map(q=>`<div style="border-top:1px solid var(--border);padding:8px 0"><b>${esc(q.q)}</b><div style="color:var(--ok)">${(q.m?q.a:[q.a]).map(i=>"✔ "+esc(q.o[i])).join("<br>")}</div></div>`).join("")}</div>`:`<div class="card"><p>Sesión perfecta. Estas preguntas no volverán en unos días.</p></div>`}
  <div class="row"><button class="btn" id="againBtn">Otra sesión</button><button class="btn ghost" id="homeBtn">Volver al inicio</button></div>`;
  $("#againBtn").onclick=()=>startPractice(P.mode==="due"&&!dueQ().length?"smart":P.mode==="wrong"&&!wrongQ().length?"smart":P.mode);
  $("#homeBtn").onclick=()=>go("home");
}

/* ============================ TALLERES ============================ */
let LB=null;
function lab(arg){
  if(arg&&GEN[arg]){ newLab(arg); return; }
  const stat=k=>{ const s=S.gen[k]; return s&&(s.ok+s.ko)?`<span class="tag">${s.ok}/${s.ok+s.ko} bien</span>`:""; };
  const card=k=>`<div class="card gencard"><div class="row" style="justify-content:space-between">${tpill(GEN[k].t)}${stat(k)}</div><h3>${GEN[k].name}</h3><p class="small muted" style="margin:0">${GEN[k].desc}</p><div><button class="btn sm" data-g="${k}">Empezar</button></div></div>`;
  $("#app").innerHTML=`<h1>Talleres</h1>
  <p class="muted">Ejercicios del estilo del examen generados al momento, con la solución explicada. No se repiten: haz todos los que quieras.</p>
  <h2>Modelado del usuario: Fitts, Hick y GOMS</h2><div class="grid g3">${GK.filter(k=>GEN[k].t==="t5").map(card).join("")}</div>
  <h2>JavaHelp, instalador y classpath</h2><div class="grid g3">${GK.filter(k=>GEN[k].t==="k").map(card).join("")}</div>
  <h2>Internacionalización en Java</h2><div class="grid g3">${GK.filter(k=>GEN[k].t==="j").map(card).join("")}</div>`;
  document.querySelectorAll("[data-g]").forEach(b=>b.onclick=()=>newLab(b.dataset.g));
}
function newLab(k){ VIEW="lab"; setNav("lab"); const q=genItem(k); LB={k,q,order:optOrder(q),sel:q.m?new Set():null,done:false,r:null}; renderLab(); window.scrollTo(0,0); }
function renderLab(){
  const {k,q,order,sel,done}=LB, hasSel=q.m?sel.size>0:sel!=null;
  let h=`<div class="row" style="justify-content:space-between"><button class="btn ghost sm" id="lbBack">← Talleres</button>${tpill(q.t)}</div>
  <h1 style="margin-top:.4em">${GEN[k].name}</h1><div class="card">${qBody(q)}<div id="opts">${optsHTML(q,order,sel,done)}</div>`;
  if(!done) h+=`<div class="row" style="margin-top:10px"><button class="btn" id="lbChk" ${hasSel?"":"disabled"}>Comprobar <span class="kbd" style="background:transparent;color:inherit">↵</span></button></div>`;
  else { const r=LB.r; h+=`<div class="fb ${r.ok?"ok":"ko"}"><b>${r.ok?"Correcto.":q.m&&r.pts>0?`Parcialmente correcto (${fmt(r.pts)} de 1).`:"Incorrecto."}</b> ${r.ok?"":`${q.m?"Opciones correctas":"La correcta es"}: <b>${rightLetters(q,order)}</b>.`}<div style="margin-top:8px">${expl(q)}</div></div>
    <div class="row" style="margin-top:12px"><button class="btn" id="lbNext">Otro ejercicio <span class="kbd" style="background:transparent;color:inherit">↵</span></button></div>`; }
  h+=`</div>`;
  $("#app").innerHTML=h;
  $("#lbBack").onclick=()=>go("lab");
  if(!done) $("#opts").onclick=e=>{ const b=e.target.closest(".opt"); if(!b) return; const oi=+b.dataset.oi; if(q.m){ sel.has(oi)?sel.delete(oi):sel.add(oi); } else LB.sel=oi; renderLab(); };
  const c=$("#lbChk"); if(c) c.onclick=checkLab;
  const n=$("#lbNext"); if(n){ n.onclick=()=>newLab(k); n.focus(); }
}
function checkLab(){ const q=LB.q; if(q.m?!LB.sel.size:LB.sel==null) return; LB.r=scoreQ(q,LB.sel); LB.done=true;
  const g=S.gen[LB.k]||(S.gen[LB.k]={ok:0,ko:0}); LB.r.ok?g.ok++:g.ko++; touchDay(); save(); renderLab(); }

/* ============================ FLASHCARDS ============================ */
let FC=null;
function flash(){
  const due=dueF(), news=due.filter(f=>!S.f[f.id]).length, rev=due.length-news;
  $("#app").innerHTML=`<h1>Flashcards</h1>
  <p class="muted">Di la respuesta en voz alta o escríbela antes de girar la tarjeta, y puntúate con sinceridad: lo que sabías tarda días en volver y lo que no, vuelve en esta misma tanda.</p>
  <div class="card"><div class="row" style="justify-content:space-between"><span><b>${rev}</b> por repasar · <b>${news}</b> nuevas · ${F.length} en total</span>
  <select id="fcTopic" aria-label="Tema"><option value="">Todos los temas</option>${TK.map(t=>`<option value="${t}">${TOPICS[t].name}</option>`).join("")}</select></div>
  <div class="row" style="margin-top:10px"><button class="btn" id="fcStart" ${due.length?"":"disabled"}>Empezar (${Math.min(due.length,20)})</button><button class="btn ghost" id="fcAll">Repasar el tema entero</button></div>
  ${due.length?"":`<p class="small muted">No hay nada pendiente: vuelve mañana o repasa un tema entero.</p>`}</div>
  <div class="card"><h3 style="margin-top:0">Cajas</h3>${[0,1,2,3,4,5,6].map(b=>{ const n=F.filter(f=>((S.f[f.id]||{}).box||0)===b).length; return `<div class="row small" style="margin:4px 0"><span style="width:110px">${b===0?"Nuevas":"Caja "+b}</span><div class="bar" style="flex:1"><i style="width:${n/F.length*100}%"></i></div><span style="width:30px;text-align:right">${n}</span></div>`; }).join("")}</div>`;
  const run=all=>{ const t=$("#fcTopic").value; let pool=(all?F:dueF()).filter(f=>!t||f.t===t); if(!pool.length) return;
    pool=all?shuffle(pool):shuffle(pool).sort((a,b)=>((S.f[a.id]||{}).box||0)-((S.f[b.id]||{}).box||0));
    FC={cards:pool.slice(0,all?pool.length:20),i:0,flip:false,done:0,requeued:new Set()}; renderFC(); };
  $("#fcStart").onclick=()=>run(false); $("#fcAll").onclick=()=>run(true);
}
function renderFC(){
  if(FC.i>=FC.cards.length){ $("#app").innerHTML=`<h1>Flashcards</h1><div class="card"><p>Has repasado ${FC.done} tarjetas.</p><div class="row"><button class="btn" id="fcBack">Volver</button><button class="btn ghost" id="fcPrac">Ahora, preguntas tipo test →</button></div></div>`; $("#fcBack").onclick=flash; $("#fcPrac").onclick=()=>startPractice("smart"); return; }
  const c=FC.cards[FC.i];
  $("#app").innerHTML=`<h1>Flashcards</h1><div class="row" style="justify-content:space-between">${tpill(c.t)}<span class="small muted">${FC.i+1}/${FC.cards.length}</span></div>
  <div class="card flash" id="fcCard"><div class="front">${esc(c.f)}</div>${FC.flip?`<div class="back">${esc(c.b)}</div>`:`<div class="small muted" style="margin-top:14px">Piensa la respuesta y pulsa para girar <span class="kbd">Espacio</span></div>`}</div>
  ${FC.flip?`<div class="row" style="justify-content:center"><button class="btn ko" data-r="0">No la sabía <span class="kbd">1</span></button><button class="btn warn" data-r="1">A medias <span class="kbd">2</span></button><button class="btn ok" data-r="2">La sabía <span class="kbd">3</span></button></div>`:""}`;
  $("#fcCard").onclick=()=>{ if(!FC.flip){ FC.flip=true; renderFC(); } };
  document.querySelectorAll("[data-r]").forEach(b=>b.onclick=()=>rateFC(+b.dataset.r));
}
function rateFC(r){
  const c=FC.cards[FC.i], st=S.f[c.id]||(S.f[c.id]={box:0,due:0}), now=Date.now();
  if(r===0){ st.box=1; st.due=now+10*MIN; if(!FC.requeued.has(c.id)){ FC.requeued.add(c.id); FC.cards.splice(Math.min(FC.cards.length,FC.i+5),0,c); } }
  else if(r===1){ st.box=Math.max(1,st.box); st.due=now+capByExam(DAY); }
  else { st.box=Math.min(6,Math.max(2,st.box+1)); st.due=now+capByExam(STEP[st.box]); }
  FC.done++; FC.i++; FC.flip=false; touchDay(); save(); renderFC();
}

/* ============================ SIMULACRO ============================ */
let EX=null;
function exam(){
  if(EX&&!EX.finished){ renderEx(); return; }
  const s=S.settings;
  $("#app").innerHTML=`<h1>Simulacro</h1>
  <p class="muted">Como el examen: no se corrige nada hasta entregar, con tiempo y penalización. Puedes dejar preguntas en blanco y marcar las dudosas.</p>
  <div class="card"><h3 style="margin-top:0">Configuración</h3><div class="row">
  <label>Preguntas <select id="sN">${[10,15,20,25,30,40].map(n=>`<option ${n==s.n?"selected":""}>${n}</option>`).join("")}</select></label>
  <label>Minutos <input type="number" id="sMin" value="${s.minutes}" min="5" max="180" style="width:70px"></label>
  <label>Penalización por fallo (sobre 1) <input type="number" id="sPen" value="${s.pen}" step="0.05" min="0" max="1" style="width:80px"></label>
  <label>Ejercicios generados <select id="sGen">${[0,1,2,3,4,5].map(n=>`<option ${n==s.gens?"selected":""}>${n}</option>`).join("")}</select></label></div>
  <p class="small muted">0,25 equivale al +4 / −1 de los exámenes de años anteriores. Las preguntas del banco se reparten entre los temas, eligiendo primero las que no has visto o no dominas, y evita las que acertaste en los últimos 3 días. En las de varias correctas cada opción buena suma su parte y cada mala resta, sin bajar de 0.</p>
  <button class="btn" id="sGo">Empezar el simulacro</button></div>
  ${S.sims.length?`<div class="card"><h3 style="margin-top:0">Historial</h3><div class="tablewrap"><table><tr><th>Fecha</th><th>Nota</th><th>✔ / ✘ / en blanco</th><th>Dejando en blanco las marcadas</th></tr>${S.sims.slice().reverse().slice(0,10).map(x=>`<tr><td>${dateTimeStr(x.date)}</td><td><b>${fmt(x.grade)}</b></td><td>${x.right} / ${x.wrong} / ${x.blank}</td><td>${x.alt!=null?fmt(x.alt):"—"}</td></tr>`).join("")}</table></div></div>`:""}`;
  $("#sGo").onclick=()=>{ s.n=+$("#sN").value; s.minutes=+$("#sMin").value||60; const pen=parseFloat($("#sPen").value); s.pen=isNaN(pen)?0.25:Math.min(1,Math.max(0,pen)); s.gens=+$("#sGen").value; save(); startEx(); };
}
function pickExam(n,gens){
  const now=Date.now(), nS=n-gens, quota={}; let sum=0;
  TK.forEach(t=>{ quota[t]=Math.floor(nS*Q.filter(q=>q.t===t).length/Q.length); sum+=quota[t]; });
  const ord=shuffle(TK); let i=0; while(sum<nS){ quota[ord[i++%TK.length]]++; sum++; }
  const rank=q=>{ const s=sq(q.id); if(!s.seen) return 0; let r=s.lastOk===false?1:s.due<=now?2:(s.box||0)<4?3:4; if(s.lastOk&&now-(s.last||0)<3*DAY) r+=3; return r; };
  let qs=[]; TK.forEach(t=>qs.push(...shuffle(Q.filter(q=>q.t===t)).sort((a,b)=>rank(a)-rank(b)).slice(0,quota[t])));
  shuffle(GK).slice(0,gens).forEach(k=>qs.push(genItem(k)));
  return shuffle(qs);
}
function startEx(){
  const qs=pickExam(S.settings.n,Math.min(S.settings.gens,S.settings.n));
  EX={qs,orders:qs.map(optOrder),ans:qs.map(q=>q.m?new Set():null),flag:qs.map(()=>false),i:0,end:Date.now()+S.settings.minutes*MIN,finished:false};
  if(timerInt) clearInterval(timerInt);
  timerInt=setInterval(()=>{ const left=EX.end-Date.now(); if(left<=0){ finishEx(); return; } const t=$("#exTimer"); if(t&&VIEW==="exam") t.textContent=mmss(left); },1000);
  renderEx();
}
const mmss=ms=>{ const s=Math.max(0,Math.round(ms/1000)); return String(Math.floor(s/60)).padStart(2,"0")+":"+String(s%60).padStart(2,"0"); };
const answered=k=>{ const a=EX.ans[k]; return a instanceof Set?a.size>0:a!=null; };
function renderEx(){
  const q=EX.qs[EX.i], ord=EX.orders[EX.i];
  $("#app").innerHTML=`<div class="row" style="justify-content:space-between"><h1 style="margin:0">Simulacro</h1><span class="pill timer"><span id="exTimer">${mmss(EX.end-Date.now())}</span> restantes</span></div>
  <div class="card"><div class="navgrid">${EX.qs.map((_,k)=>`<button data-j="${k}" class="${answered(k)?"ans":""} ${EX.flag[k]?"flag":""} ${k===EX.i?"cur":""}" aria-label="Pregunta ${k+1}">${k+1}</button>`).join("")}</div>
  <p class="small muted" style="margin:.6em 0 0">${EX.qs.filter((_,k)=>answered(k)).length} respondidas · ${EX.flag.filter(Boolean).length} marcadas · pulsa otra vez una opción elegida para quitarla</p></div>
  <div class="card"><div class="small muted">Pregunta ${EX.i+1} de ${EX.qs.length}</div>${qBody(q)}<div id="opts">${optsHTML(q,ord,EX.ans[EX.i],false)}</div>
  <div class="row" style="margin-top:10px;justify-content:space-between">
   <label class="row small"><input type="checkbox" id="flagC" ${EX.flag[EX.i]?"checked":""}> Marcar como dudosa</label>
   <div class="row"><button class="btn ghost sm" id="prevB" ${EX.i?"":"disabled"}>← Anterior</button><button class="btn ghost sm" id="nextB" ${EX.i<EX.qs.length-1?"":"disabled"}>Siguiente →</button></div></div></div>
  <div class="row"><button class="btn" id="finB">Entregar</button><span class="small muted" id="finMsg"></span></div>`;
  document.querySelectorAll(".navgrid [data-j]").forEach(b=>b.onclick=()=>{ EX.i=+b.dataset.j; renderEx(); });
  $("#opts").onclick=e=>{ const b=e.target.closest(".opt"); if(b) exPick(+b.dataset.oi); };
  $("#flagC").onchange=e=>{ EX.flag[EX.i]=e.target.checked; renderEx(); };
  $("#prevB").onclick=()=>{ EX.i--; renderEx(); }; $("#nextB").onclick=()=>{ EX.i++; renderEx(); };
  $("#finB").onclick=e=>{ const bl=EX.qs.filter((_,k)=>!answered(k)).length; if(!e.target.dataset.c){ e.target.dataset.c=1; e.target.textContent="Confirmar entrega"; $("#finMsg").textContent=bl?`Te quedan ${bl} en blanco.`:"Todas respondidas."; } else finishEx(); };
}
function exPick(oi){ const q=EX.qs[EX.i]; if(q.m){ const s=EX.ans[EX.i]; s.has(oi)?s.delete(oi):s.add(oi); } else EX.ans[EX.i]=EX.ans[EX.i]===oi?null:oi; renderEx(); }
function finishEx(){
  if(!EX||EX.finished) return; clearInterval(timerInt); timerInt=null; EX.finished=true;
  let R=0,W=0,B=0,pts=0,alt=0; const per={};
  const res=EX.qs.map((q,k)=>{ const r=scoreQ(q,EX.ans[k]); per[q.t]=per[q.t]||[0,0,0];
    if(r.blank){ B++; per[q.t][2]++; } else if(r.ok){ R++; per[q.t][0]++; } else { W++; per[q.t][1]++; }
    pts+=r.pts; if(!EX.flag[k]) alt+=r.pts;
    if(!r.blank&&!q.gen) recordQ(q.id,r.ok,"doubt");
    if(q.gen){ const g=S.gen[q.gen]||(S.gen[q.gen]={ok:0,ko:0}); r.ok?g.ok++:g.ko++; }
    return r; });
  const n=EX.qs.length, grade=Math.max(0,pts)/n*10, altG=Math.max(0,alt)/n*10;
  const hasFlags=EX.flag.some((f,k)=>f&&answered(k));
  S.sims.push({date:Date.now(),grade,right:R,wrong:W,blank:B,n,alt:hasFlags?altG:null}); save();
  VIEW="exam"; setNav("exam");
  $("#app").innerHTML=`<h1>Resultado del simulacro</h1>
  <div class="grid g3"><div class="card"><div class="small muted">Nota</div><div class="kpi" style="color:${grade>=8?"var(--ok)":grade>=5?"var(--warn)":"var(--ko)"}">${fmt(grade)}</div><div class="small muted">${fmt(pts)} de ${n} puntos</div></div>
  <div class="card"><div class="small muted">Aciertos / fallos o parciales / en blanco</div><div class="kpi">${R} / ${W} / ${B}</div></div>
  <div class="card"><div class="small muted">Si hubieras dejado en blanco las marcadas</div><div class="kpi">${hasFlags?fmt(altG):"—"}</div><div class="small muted">${hasFlags?(altG>grade?"Habría sido mejor dejarlas en blanco.":altG<grade?"Hiciste bien en responderlas.":"No habría cambiado nada."):"No marcaste ninguna como dudosa."}</div></div></div>
  <div class="card"><h3 style="margin-top:0">Por tema</h3><div class="tablewrap"><table><tr><th>Tema</th><th>✔</th><th>✘</th><th>—</th></tr>${TK.filter(t=>per[t]).map(t=>`<tr><td><span class="tdot" style="background:${TOPICS[t].color}"></span> ${TOPICS[t].name}</td><td>${per[t][0]}</td><td>${per[t][1]}</td><td>${per[t][2]}</td></tr>`).join("")}</table></div></div>
  <div class="card"><h3 style="margin-top:0">Revisión</h3>${EX.qs.map((q,k)=>{ const r=res[k];
    return `<div class="aowrap"><div class="small" style="font-weight:700;color:${r.blank?"var(--warn)":r.ok?"var(--ok)":"var(--ko)"}">${k+1}. ${r.blank?"En blanco":r.ok?"Correcta":q.m&&r.pts>0?`Parcial (${fmt(r.pts)})`:"Incorrecta"} · ${fmt(r.pts)} puntos${EX.flag[k]?" · marcada como dudosa":""}${q.gen?" · ejercicio generado":""}</div>
    ${qBody(q)}<div>${optsHTML(q,EX.orders[k],EX.ans[k],true)}</div><details class="self"><summary>Explicación</summary>${expl(q)}</details></div>`; }).join("")}</div>
  <div class="row"><button class="btn" id="exAgain">Otro simulacro</button><button class="btn ghost" id="exWrong">Repasar mis fallos</button></div>`;
  $("#exAgain").onclick=()=>{ EX=null; exam(); }; $("#exWrong").onclick=()=>startPractice("wrong");
  touchDay(); window.scrollTo(0,0);
}

/* ============================ ESTRATEGIA ============================ */
function strategy(){
  $("#app").innerHTML=document.getElementById("tpl-strategy").innerHTML;
  $("#cN").value=S.settings.n;
  const calc=()=>{ const N=+$("#cN").value||15, Rr=+$("#cR").value||0, W=+$("#cW").value||0;
    const raw=4*Rr-W, g=Math.max(0,raw)/(4*N)*10; $("#cOut").innerHTML=`${fmt(g)} <small>/ 10 · ${raw} de ${4*N} puntos · ${Math.max(0,N-Rr-W)} en blanco</small>`; $("#cOut").style.color=g>=5?"var(--ok)":"var(--text)";
    const need5=Math.ceil((0.5*4*N+W)/4-1e-9); $("#cHint").textContent=Rr+W>N?"Los aciertos y los fallos no pueden sumar más que el número de preguntas.":`Para un 5 con ${W} fallos necesitas ${need5} aciertos de ${N}; para un 8, ${Math.ceil((0.8*4*N+W)/4-1e-9)}.`; };
  ["cN","cR","cW"].forEach(i=>$("#"+i).oninput=calc); calc();
}

/* ============================ TECLADO, TEMA, ARRANQUE ============================ */
document.addEventListener("keydown",e=>{
  if(e.target.matches("input,select,textarea")||e.ctrlKey||e.metaKey||e.altKey) return;
  const k=e.key.toLowerCase();
  if(VIEW==="practice"&&P&&$("#opts")){
    const q=P.items[P.i];
    if(P.stage!=="done"&&/^[1-6]$/.test(k)){ const oi=P.order[+k-1]; if(oi!=null) pickP(oi); }
    else if(P.stage!=="done"&&(q.m?P.sel.size:P.sel!=null)&&{q:1,w:1,e:1}[k]) answerP({q:"sure",w:"doubt",e:"guess"}[k]);
    else if(P.stage==="done"&&k==="enter"){ e.preventDefault(); nextP(); }
  } else if(VIEW==="lab"&&LB&&$("#opts")&&$("#lbBack")){
    if(!LB.done&&/^[1-6]$/.test(k)){ const oi=LB.order[+k-1]; if(oi!=null){ if(LB.q.m){ LB.sel.has(oi)?LB.sel.delete(oi):LB.sel.add(oi); } else LB.sel=oi; renderLab(); } }
    else if(k==="enter"){ e.preventDefault(); if(LB.done) newLab(LB.k); else checkLab(); }
  } else if(VIEW==="flash"&&FC&&$("#fcCard")){
    if(k===" "){ e.preventDefault(); if(!FC.flip){ FC.flip=true; renderFC(); } }
    else if(FC.flip&&/^[1-3]$/.test(k)) rateFC(+k-1);
  } else if(VIEW==="exam"&&EX&&!EX.finished&&$(".navgrid")){
    if(/^[1-6]$/.test(k)){ const oi=EX.orders[EX.i][+k-1]; if(oi!=null) exPick(oi); }
    else if(k==="arrowright"&&EX.i<EX.qs.length-1){ EX.i++; renderEx(); }
    else if(k==="arrowleft"&&EX.i>0){ EX.i--; renderEx(); }
  }
});
/* ============================ AVISO DE INICIO DE SESIÓN ============================
   El progreso solo llega a otros dispositivos con la sesión de Google iniciada (kv.js sincroniza
   la clave de esta app). Sin sesión, una barra bajo la navegación lo avisa; se puede ocultar una semana. */
const syncbar=document.getElementById("syncbar");
let syncMsg="";
function renderSyncBar(){
  const a=KV.account, st=a.state;
  if(syncMsg){ syncbar.className="syncbar ok"; syncbar.innerHTML=`<div class="in"><p>${syncMsg}</p><button class="x" id="sbX" aria-label="Cerrar">×</button></div>`; syncbar.hidden=false; $("#sbX").onclick=()=>{ syncMsg=""; renderSyncBar(); }; return; }
  const snoozed=Date.now()<(S.syncHide||0);
  if(st==="signedout"&&!snoozed){
    syncbar.className="syncbar";
    syncbar.innerHTML=`<div class="in"><p><b>Tu progreso solo se guarda en este navegador.</b> Inicia sesión con Google para tenerlo en el móvil y en el ordenador, y no perderlo si el navegador borra sus datos.</p><button class="btn sm" id="sbIn">Iniciar sesión con Google</button><button class="x" id="sbX" title="Ocultar una semana" aria-label="Ocultar una semana">×</button></div>`;
    syncbar.hidden=false;
    $("#sbIn").onclick=e=>{ const b=e.target.closest("button"); b.disabled=true;
      KV.account.signIn().then(()=>{
        if(KV.account.state==="denied") syncMsg="<b>Sesión iniciada, pero el servidor ha rechazado esta cuenta.</b> Tu progreso sigue en este navegador.";
        else syncMsg=`<b>Sesión iniciada como ${esc(KV.account.email||"tu cuenta de Google")}.</b> Tu progreso te sigue a cualquier dispositivo donde inicies sesión.`;
        renderSyncBar(); setTimeout(()=>{ syncMsg=""; renderSyncBar(); },8000);
      }).catch(err=>{ const code=err&&err.code||""; b.disabled=false;
        if(code==="auth/popup-closed-by-user"||code==="auth/cancelled-popup-request") return;
        alertBar(code==="auth/popup-blocked"?"El navegador ha bloqueado la ventana de inicio de sesión. Permite las ventanas emergentes de jorgellaneza.es y vuelve a probar.":"No se ha podido iniciar sesión: "+(err&&err.message?err.message:"error desconocido")+"."); });
    };
    $("#sbX").onclick=()=>{ S.syncHide=Date.now()+7*DAY; save(); renderSyncBar(); };
    return;
  }
  syncbar.hidden=true;
}
function alertBar(msg){ const p=syncbar.querySelector("p"); if(p) p.innerHTML=`<b>${esc(msg)}</b>`; }
window.addEventListener("kv-account",renderSyncBar);
renderSyncBar(); KV.account.prepare();

function applyTheme(){ if(S.theme) document.documentElement.setAttribute("data-theme",S.theme); else document.documentElement.removeAttribute("data-theme"); }
document.getElementById("themeBtn").onclick=()=>{ const dark=S.theme?S.theme==="dark":matchMedia("(prefers-color-scheme: dark)").matches; S.theme=dark?"light":"dark"; save(); applyTheme(); };
applyTheme(); renderStreak(); go("home");
}
