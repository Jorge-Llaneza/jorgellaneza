
/* ===== Solvers: "Show solution" on every exercise + a custom Solver mode ===== */
(function(){
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;');
const st=document.createElement('style');st.textContent=`
.sxr{display:flex;justify-content:center;overflow-x:auto;padding:6px 0}
.sxn{display:flex;flex-direction:column;align-items:center;padding:0 4px;position:relative}
.sxl{background:var(--ac);color:#fff;border-radius:14px;min-width:26px;text-align:center;padding:2px 9px;font-family:monospace;font-size:14px}
.sxl.v{background:transparent;color:inherit;border:2px solid var(--ac)}
.sxc{display:flex;margin-top:12px;position:relative}
.sxc:before{content:"";position:absolute;top:-12px;left:50%;height:12px;border-left:2px solid var(--ac)}
.sxc>.sxn:before{content:"";position:absolute;top:-12px;left:0;right:0;border-top:2px solid var(--ac)}
.sxc>.sxn:first-child:before{left:50%}.sxc>.sxn:last-child:before{right:50%}.sxc>.sxn:only-child:before{display:none}
.sxc>.sxn:after{content:"";position:absolute;top:-12px;left:50%;height:12px;border-left:2px solid var(--ac)}
.sol{border-left:4px solid #2e9e5b}
.solb{display:inline-block;background:#2e9e5b;color:#fff;border-radius:10px;padding:1px 9px;font-size:12px;margin-bottom:6px}
.sch{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0}`;
document.head.appendChild(st);
/* syntax tree for propositional formulas */
const LB={n:'¬',a:'∧',o:'∨',i:'→',e:'↔'},NAME={n:'negation',a:'conjunction',o:'disjunction',i:'implication',e:'biconditional'};
const kids=n=>n.t=='v'?[]:n.t=='n'?[n.a]:[n.l,n.r];
const tree=n=>`<div class=sxn><div class="sxl ${n.t=='v'?'v':''}">${n.t=='v'?n.n:LB[n.t]}</div>${kids(n).length?'<div class=sxc>'+kids(n).map(tree).join('')+'</div>':''}</div>`;
const recap=c=>{const h=window.HOW&&HOW[c];return h?`<div class=mu style="margin-top:6px">Method · ${h.t}</div><div class=hsteps>${h.s.map((s,i)=>`<div class=hs><i>${i+1}</i><span class=sp>${s[1]}</span></div>`).join('')}</div>`:''};
const ev1=I=>{const o={};I.split(', ').forEach(x=>o[x[0]]=x[2]=='T');return o};
/* the correct answer of an exercise, so the checker prints its full explanation */
function oracle(e){const c=e.c,d=e.d;
 switch(c){
  case'formal':case'pform':return d[1];
  case'evalp':return ev(parse(d.f),ev1(d.I))?'T':'F';
  case'cnf':return cs(cnf(parse(d)));
  case'class':return cls(parse(d)).type;
  case'entail':return ent(d[1].map(x=>parse(x)),parse(d[2]))?'n':'s';
  case'pev':return pev(parse(d[0],1),pint(d[1]))?'T':'F';
  case'snf':return'';
  case'unif':return FO.unifyHTML(d).r.ok?'y':'n';
  case'pres':return FO.resolveHTML(d[1],d[2]).ok?'s':'n';
  case'c_wpd':case'c_tmd':return d.ref;
  case'c_con':case'c_par':case'c_rice':case'c_uns':case'c_red':return String(d.a);
  case'c_et':return CP.etExpr(CP.parseTest(d));
  case'c_sem':{const v=CP.out(CP.parse(d.p),d.a,{max:200000});return v===null?'⊥':String(v)}
  case'c_trace':{const r=CP.run(CP.parse(d.p),Object.fromEntries(d.a.map((v,i)=>['X'+(i+1),BigInt(v)])));return r.vk.map(v=>String(r.st[v]||0n)).join(',')}
  case'c_tmq':{const g=CPQ.tmGo(d.tm,d.a,new Set(d.fin));return g.r.final?String(g.r.result):'⊥'}
  case'c_smn':{const Q=CP.smn(d.p,d.m,d.x.length,d.C);const v=CP.out(CP.parse(Q),d.x,{max:200000});return v===null?'⊥':String(v)}}
 return''}
function solve(e){const c=e.c,d=e.d;
 if(c=='wff'){let f;try{f=parse(d)}catch(x){return`<p class=no>✗ Not well formed</p><p>${esc(x.message)}.</p><div class=f>${esc(d)}</div>`}
  return`<p class=ok>✓ Well formed</p><p>Main connective: <b>${f.t=='v'?'none (an atom)':NAME[f.t]+' '+LB[f.t]}</b>. Syntax tree:</p><div class=sxr>${tree(f)}</div><div class=f>${esc(sh(f))}</div>`}
 if(c=='cnfi')return solve({c:'cnf',d});
 if(c=='nfi')return solve({c:'snf',d});
 if(c=='snf'){const f=FO.parseFO(d),r=FO.clausify(f,FO.names(f));return'Clausal form: <b>'+esc(r.steps[r.steps.length-1].f)+'</b>'+FO.stepsHTML(r.steps,1)}
 if(c=='puz'){PZW.swap(d);let s;try{s=puzSol(d[0])}finally{PZW.unswap()}S.pz=s;const r=judge(e,'');S.pz='';return r.h}
 const a=oracle(e);
 if(c.startsWith('c_'))return CPQ.cJudge(e,a).h;
 return judge(e,a).h}
window.solveHTML=e=>{try{return solve(e)}catch(x){return`<p class=no>Could not solve this: ${esc(x.message)}</p>`}};
const solCard=e=>`<div class="card sol"><span class=solb>✓ Solution — not scored</span>${recap(e.c)}${solveHTML(e)}</div>`;
window.showSol=()=>{const e=S.ex;if(!e)return;$('#sol').innerHTML=solCard(e);$('#sol').scrollIntoView({behavior:'smooth',block:'nearest'})};
const oExH=exH;
exH=function(e){return oExH(e)+(window.NOHELP?'':`<div class=row style="margin:8px 0"><button onclick="showSol()">👁 Show solution <span class=mu>(not scored)</span></button></div><div id=sol></div>`)};
/* ---------------- custom Solver mode ---------------- */
const I=(id,l,ph,ex,ta)=>({id,l,ph,ex,ta});
const SOLV={
 prop:[
  {c:'wff',n:'Well formed?',inp:[I('f','Formula','(p∧q)→¬r','¬(p∨q)→(r∧s)')],build:v=>v.f},
  {c:'evalp',n:'Evaluate',inp:[I('f','Formula','¬(p∧q)→r','¬(p∧q)→r'),I('v','Values','p=T q=F r=F','p=T q=F r=F')],build:v=>{const m=[...v.v.matchAll(/([a-z])\s*[:=]\s*([TFtf10])/g)];if(!m.length)throw Error('Give values like p=T q=F');return{f:v.f,I:m.map(x=>x[1]+':'+('Tt1'.includes(x[2])?'T':'F')).join(', ')}}},
  {c:'cnf',n:'CNF',inp:[I('f','Formula','¬(p∨q)→r','(p→q)∧((q→r)→r)')],build:v=>v.f},
  {c:'class',n:'Truth table',inp:[I('f','Formula','p→(q→p)','(p→q)→(¬q→¬p)')],build:v=>v.f},
  {c:'entail',n:'Soundness',inp:[I('p','Premises (one per line or separated by ;)','p∨q\n¬p','p∨q\n¬p',1),I('q','Conclusion','q','q')],build:v=>['Custom',v.p.split(/[\n;]/).map(x=>x.trim()).filter(Boolean),v.q]}],
 pred:[
  {c:'pev',n:'Evaluate in a model',inp:[I('f','Formula','∀x∃y p(x,y)','∀x∃y p(x,y)'),I('m','Model','dom=A,B; p={(A,B),(B,B)}','dom=A,B; p={(A,B),(B,B)}')],build:v=>[v.f,v.m]},
  {c:'snf',n:'Normal form',inp:[I('f','Formula','∀X(p(X)→∃Y q(X,Y))','∀X(p(X)→∃Y q(X,Y))')],build:v=>v.f},
  {c:'unif',n:'Unification',inp:[I('f','Expressions, separated by commas','p(X,f(a)), p(b,Y)','p(X,f(a)), p(b,Y)')],build:v=>v.f},
  {c:'pres',n:'Resolution',inp:[I('p','Premises (one per line)','∀X(p(X)→q(X))\np(a)','∀X(p(X)→q(X))\np(a)',1),I('q','Conclusion','q(a)','q(a)')],build:v=>['Custom',v.p.split(/[\n;]/).map(x=>x.trim()).filter(Boolean),v.q]}],
 comp:[
  {c:'c_sem',n:'Run a program',inp:[I('p','While program','begin\n  X2:=0;\n  while X2≠X1 do\n  begin\n    X2:=succ(X2);\n    X3:=succ(X3)\n  end;\n  X1:=X3\nend','begin\n  X2:=0;\n  while X2≠X1 do\n  begin\n    X2:=succ(X2);\n    X3:=succ(X3)\n  end;\n  X1:=X3\nend',1),I('a','Inputs (numbers)','3','3')],build:v=>({p:v.p,a:nums(v.a)})},
  {c:'c_trace',n:'State vector',inp:[I('p','While program','begin\n  X1:=succ(X2);\n  X2:=pred(X1)\nend','begin\n  X1:=succ(X2);\n  X2:=pred(X1)\nend',1),I('a','Initial values X1, X2, …','0, 3','0, 3')],build:v=>({p:v.p,a:nums(v.a)})},
  {c:'c_et',n:'Macro-test E_T',inp:[I('f','Test','X>Y ∧ Z=0','X>Y ∧ Z=0')],build:v=>v.f},
  {c:'c_tmq',n:'Turing machine',inp:[I('tm','Transitions (+ optional final: line)','(q0, 1, 0, R, q1)\n(q1, 1, 1, R, q1)\n(q1, 0, 0, R, q2)\n(q2, 1, 0, N/H, q2)\nfinal: q2','(q0, 1, 0, R, q1)\n(q1, 1, 1, R, q1)\n(q1, 0, 0, R, q2)\n(q2, 1, 0, N/H, q2)\nfinal: q2',1),I('a','Inputs','2, 1','2, 1')],build:v=>{const a=nums(v.a),g=CPQ.tmGo(v.tm,a,null);return{tm:v.tm,fin:[...g.fin],a,n:a.length}}},
  {c:'c_smn',n:'s-m-n',inp:[I('p','Program P','begin\n  X1:=X1*X2\nend','begin\n  X1:=X1*X2\nend',1),I('m','m (how many inputs to fix)','1','1'),I('C','Constants C','3','3'),I('x','Free inputs x','5','5')],build:v=>({p:v.p,m:+v.m,C:nums(v.C),x:nums(v.x)})}]};
const nums=s=>{const a=String(s).split(/[\s,;]+/).filter(Boolean).map(Number);if(a.some(x=>!Number.isInteger(x)||x<0))throw Error('Use natural numbers separated by commas');return a};
const SS={};
window.SOLVER=()=>{const d=S.d,T=SOLV[d],cur=SS[d]||T[0].c,t=T.find(x=>x.c==cur);SS[d]=cur;
 $('#M').innerHTML=`<div class=card><h3>🧠 Solver</h3><p class=mu>Type your own problem and get the full step-by-step solution.</p><div class=sch>${T.map(x=>`<button class="${x.c==cur?'on':''}" onclick="solPick('${x.c}')">${x.n}</button>`).join('')}</div></div>
 <div class=card>${t.inp.map(i=>`<div class=mu style="margin-top:6px">${i.l}</div>${i.ta?`<textarea id=si_${i.id} rows=6 placeholder="${esc(i.ph)}" style="width:100%;font-family:monospace"></textarea>`:`<input id=si_${i.id} placeholder="${esc(i.ph)}" style="width:100%">`}`).join('')}<div class=row style="margin-top:8px"><button class=on onclick="solRun()">Solve</button><button onclick="solEx()">Example</button></div></div><div id=sout></div>`};
window.solPick=c=>{SS[S.d]=c;SOLVER()};
const cur=()=>SOLV[S.d].find(x=>x.c==SS[S.d]);
window.solEx=()=>{cur().inp.forEach(i=>$('#si_'+i.id).value=i.ex);solRun()};
window.solRun=()=>{const t=cur(),v={};t.inp.forEach(i=>v[i.id]=$('#si_'+i.id).value.trim());
 let e;try{if(t.inp.some(i=>!v[i.id]&&i.id!='q'||false))throw Error('Fill in all the fields');e={c:t.c,d:t.build(v)};
  if(t.c=='entail'||t.c=='pres'){if(!e.d[2])throw Error('Write a conclusion')}}catch(x){$('#sout').innerHTML=`<div class=card><p class=no>${esc(x.message)}</p></div>`;return}
 const h=solveHTML(e),bad=h.startsWith('<p class=no>Could not');
 $('#sout').innerHTML=bad?`<div class=card>${h}<p class=mu>Check the syntax of your input (every ∧ ∨ → ↔ needs a formula on both sides, brackets must match). Use the Example button to see the expected format.</p></div>`:`<div class="card sol"><span class=solb>✓ Solution</span>${recap(t.c)}${h}</div>`;
 $('#sout').scrollIntoView({behavior:'smooth',block:'nearest'})};
/* register the modes (before Mistakes) */
for(const M of [MODES,CMODES]){const m=M.mist;delete M.mist;M.solve='Solver 🧠';M.mist=m}
const oGo=go;go=function(){if(S.m=='solve'){nav();SOLVER();return}oGo()};
nav();go();
})();

/* ===== final polish: layout, accessibility, consistency ===== */
(function(){
const st=document.createElement('style');st.id='polish';st.textContent=`
body{padding-bottom:70px;-webkit-text-size-adjust:100%}
#M svg{max-width:620px;height:auto;display:block;margin:6px auto}
select,input,textarea{max-width:100%;box-sizing:border-box}
button{transition:background .15s,border-color .15s,transform .06s}
button:hover{border-color:var(--ac)}button:active{transform:scale(.97)}
button:focus-visible,summary:focus-visible,input:focus-visible,textarea:focus-visible,select:focus-visible{outline:3px solid color-mix(in srgb,var(--ac) 45%,transparent);outline-offset:2px}
summary{cursor:pointer}
/* "How to solve this" box: same look as other cards, cleaner steps */
details.how{background:var(--cd);border:1px solid var(--bd);border-left:4px solid var(--ac);border-radius:12px;padding:10px 14px;margin:8px 0}
details.how>summary{list-style:none;display:block;position:relative;padding-right:22px}
details.how>summary::-webkit-details-marker{display:none}
details.how>summary:after{content:"▾";position:absolute;right:2px;top:0;color:var(--mu)}
details.how:not([open])>summary:after{content:"▸"}
.hsteps{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:6px}
.hs{display:flex;gap:7px;align-items:flex-start;flex:none;padding:7px 9px}
.hs i{float:none;flex:none;margin:0}
.hs .ico{display:inline;margin:0 4px 0 0;opacity:1;font-size:13px}
.hs>.sp{flex:1;min-width:0}
.hex{background:color-mix(in srgb,var(--ac) 5%,transparent)}
.hbtn{font-size:13px;padding:5px 12px}
/* the app's theme CSS leaks the "dopamine" gradient onto every details.card (comma-list bug): restore normal cards */
html:not([data-xt="dopamine"]) details.card{animation:none!important;border:1px solid var(--bd)!important;background:var(--cd)!important;background-size:auto!important}
html:not([data-xt="dopamine"]) details.how{border-left:4px solid var(--ac)!important}
/* solutions */
.card.sol{border-left:4px solid var(--ok)}
.solb{background:var(--ok)!important}
/* compact navigation on small screens */
@media(max-width:600px){#n1 button,#n2 button,#n3 button,#n4 button{padding:5px 9px;font-size:13px}.row{gap:5px}#mpback{opacity:.75}}
@media(prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}
@media print{#mpback,#n1,#n2,#n3{display:none}}`;
document.head.appendChild(st);
})();

/* ===== Tests tab: past exams (Oviedo) + random test generator ===== */
(function(){
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;');
const PREDC=['pev','pform','snf','nfi','unif','pres'];
const domOf=c=>c==='nd'?'prop':c.startsWith('c_')?'comp':PREDC.includes(c)?'pred':'prop';
const withDom=(d,f)=>{const o=S.d;S.d=d;try{return f()}finally{S.d=o}};
const pk=a=>a[Math.floor(Math.random()*a.length)];
const shuf=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const TMODES={exams:'Past exams',gen:'Random test',hist:'My results',ref:'ND rules'};
CATS.test={x:'x'};

/* ---------- Natural deduction templates (lines: formula, rule, box depth) ---------- */
const NDT=[
 {id:'A',pred:0,prem:['q→r','¬r↔¬s'],goal:'q∨s→r',L:[['q→r','Premise',0],['¬r↔¬s','Premise',0],['¬r→¬s','↔E 2',0],['q∨s','Assumption',1],['s','Assumption',2],['¬r','Assumption',3],['¬s','→E 3,6',3],['s∧¬s','∧I 5,7',3],['r','¬E 6-8',2],['s→r','→I 5-9',1],['r','∨E 4,1,10',1],['q∨s→r','→I 4-11',0]],
  gf:[2,3,5,6,8,10],gr:[7,8,10,11]},
 {id:'B',pred:1,prem:['∃x p(x)','∀x(q(x)→¬p(x))'],goal:'∃x¬q(x)',L:[['∃x p(x)','Premise',0],['∀x(q(x)→¬p(x))','Premise',0],['p(a)','Assumption (a free)',1],['q(a)→¬p(a)','∀E 2',1],['q(a)','Assumption',2],['¬p(a)','→E 4,5',2],['p(a)∧¬p(a)','∧I 3,6',2],['¬q(a)','¬I 5-7',1],['∃x¬q(x)','∃I 8',1],['∃x¬q(x)','∃E 1,3-9',0]],
  gf:[5,7],gr:[3,5,6,7,8,9]},
 {id:'C',pred:0,prem:['p→q','q→r'],goal:'p→r',L:[['p→q','Premise',0],['q→r','Premise',0],['p','Assumption',1],['q','→E 1,3',1],['r','→E 2,4',1],['p→r','→I 3-5',0]]},
 {id:'D',pred:0,prem:['p∧q'],goal:'q∧p',L:[['p∧q','Premise',0],['p','∧E 1',0],['q','∧E 1',0],['q∧p','∧I 3,2',0]]},
 {id:'E',pred:0,prem:['p→q','¬q'],goal:'¬p',L:[['p→q','Premise',0],['¬q','Premise',0],['p','Assumption',1],['q','→E 1,3',1],['q∧¬q','∧I 4,2',1],['¬p','¬I 3-5',0]]},
 {id:'F',pred:1,prem:['∀x(p(x)→q(x))','p(a)'],goal:'q(a)',L:[['∀x(p(x)→q(x))','Premise',0],['p(a)','Premise',0],['p(a)→q(a)','∀E 1',0],['q(a)','→E 3,2',0]]},
 {id:'G',pred:1,prem:['∀x p(x)'],goal:'∃x p(x)',L:[['∀x p(x)','Premise',0],['p(a)','∀E 1',0],['∃x p(x)','∃I 2',0]]},
 {id:'H',pred:0,prem:['p∨q','p→r','q→r'],goal:'r',L:[['p∨q','Premise',0],['p→r','Premise',0],['q→r','Premise',0],['r','∨E 1,2,3',0]]},
 {id:'J',pred:1,prem:['∀x(p(x)∧q(x))'],goal:'∀x p(x)',L:[['∀x(p(x)∧q(x))','Premise',0],['p(a)∧q(a)','∀E 1',0],['p(a)','∧E 2',0],['∀x p(x)','∀I 3',0]]},
 {id:'K',pred:0,prem:['p∧q→r','p','q'],goal:'r',L:[['p∧q→r','Premise',0],['p','Premise',0],['q','Premise',0],['p∧q','∧I 2,3',0],['r','→E 1,4',0]]},
 {id:'M',pred:0,prem:['p↔q','p'],goal:'q',L:[['p↔q','Premise',0],['p','Premise',0],['p→q','↔E 1',0],['q','→E 3,2',0]]}];
function ndQ(t,pts,fixed){const T=NDT.find(x=>x.id==t.id||x===t)||t;let gf,gr;
 if(fixed&&T.gf){gf=T.gf;gr=T.gr}else{const n=T.L.length;gf=[];gr=[];for(let i=0;i<n;i++){if(T.L[i][1]=='Premise')continue;if(i<n-1&&Math.random()<.3)gf.push(i);if(Math.random()<.45)gr.push(i)}
  if(gf.length+gr.length<3){gr.push(...T.L.map((_,i)=>i).filter(i=>T.L[i][1]!='Premise'&&!gr.includes(i)).slice(0,3))}}
 return{kind:'nd',pts,T,gf,gr,pred:T.pred}}

/* ---------- past exams ---------- */
const EX=[
 {id:'e2021',title:'Exam 2020-21 · Model 1',src:'University of Oviedo · Logic & Computability',pen:0,qs:[
  {kind:'ex',pts:1,e:{c:'formal',d:['“Only if you have finished studying I will let you go to the party, and for me to let you go to the party it is necessary that you do not misbehave.”<br><span class=mu>p: you have finished studying · q: I let you go to the party · r: you misbehave</span>','(q→p)∧(q→¬r)']},sol:'Official: <code>(q→p)∧(q→¬r)</code> (or <code>q→p∧¬r</code>).'},
  {kind:'ex',pts:1.5,e:{c:'pform',d:['“Not all authors write well. However, authors that write well are read by somebody.”<br><span class=mu>A(x): x is an author · W(x): x writes well · R(x,y): x reads y</span>','¬∀x(A(x)→W(x))∧∀x(A(x)∧W(x)→∃y R(y,x))']},sol:'Official: <code>¬∀x(A(x)→W(x)) ∧ ∀x(A(x)∧W(x) → ∃y R(y,x))</code>.'},
  ndQ(NDT[0],2.5,true),
  {kind:'ex',pts:1.75,e:{c:'snf',d:'∀Y(¬∃X r(f(X),Y)→¬∃Z(q(Z)∨p(Y,Z)))'},sol:'Official: eliminate →, move ¬ inwards, move quantifiers left (<code>∀Y∃X∀Z</code>), eliminate ∃X with <code>X/g(Y)</code>, distribute: <code>{ r(f(g(Y)),Y) ∨ ¬q(Z), r(f(g(Y)),Y) ∨ ¬p(Y,Z) }</code>.'},
  {kind:'ex',pts:1.75,e:{c:'pres',d:['Exam 2020-21',['∀X∀Y(p(X)∨¬r(X,f(Y)))','∀X∀Y(q(X)∨r(X,Y))','¬p(a)'],'∃X q(X)']},sol:'Official: clauses <code>p(X)∨¬r(X,f(Y))</code>, <code>q(X)∨r(X,Y)</code>, <code>¬p(a)</code>, <code>¬q(X)</code>. R(1,3) with {X/a} gives <code>¬r(a,f(Y))</code>; R(2,5) gives <code>q(a)</code>; R(4,6) gives □. Sound.'},
  {kind:'ex',pts:1.5,e:{c:'pev',d:['∀Y¬∀X(p(X,Y)→q(X)∨r(Y))','dom=1,2; p={(1,1),(2,1),(2,2)}; q={1}; r={}']},sol:'Official: the formula is <b>true</b>. For Y=1 take X=2 (p(2,1) true, q(2) false, r(1) false); for Y=2 take X=2 as well.'}]},
 {id:'f2020',title:'Final exam · 14 July 2020',src:'University of Oviedo · Logic',pen:.25,qs:[
  {kind:'ex',pts:1,e:{c:'formal',d:['“I will have ice-cream for dessert unless they serve brownie or cheesecake.”<br><span class=mu>p: I will have ice-cream · q: they serve brownie · r: they serve cheesecake</span>','¬p→(q∨r)']},sol:'Official: <code>¬p → (q ∨ r)</code>.'},
  {kind:'ex',pts:1.5,e:{c:'pform',d:['“All those who play soccer like sports, however not all those who like sports play soccer.”<br><span class=mu>P(x,y): x plays y · L(x): x likes sports · a: soccer</span>','∀x(P(x,a)→L(x))∧∃x(L(x)∧¬P(x,a))']},sol:'Official: <code>∀x(P(x,a)→L(x)) ∧ ∃x(L(x)∧¬P(x,a))</code>.'},
  {kind:'ex',pts:1.5,pre:'Determine, <b>by contradiction</b>, whether this formula is valid. Try to find an interpretation that makes it false.',e:{c:'class',d:'(q→t)∧(t∨p→q)∧(p∨t↔r)→(q↔r)'},sol:'Official: suppose it is false: the antecedent is T and <code>q↔r</code> is F. Case q=T, r=F: (q→t) forces t=T, but then <code>p∨t↔r</code> is T↔F = F, contradiction. Case q=F, r=T: <code>t∨p→q</code> forces t=F and p=F, but then <code>p∨t↔r</code> is F↔T = F, contradiction. Every case fails, so the formula is <b>valid</b>.'},
  ndQ(NDT[1],2.5,true),
  {kind:'ex',pts:2.5,e:{c:'pres',d:['Final 14/07/2020',['∀X∀Y((¬r(Y,X)∧p(X))→¬q(Y,X))','∃X¬(p(X)→∃Y r(Y,X))'],'∃X(p(X)∧∀Y¬q(Y,X))']},sol:'Official clauses: <code>r(Y,X)∨¬p(X)∨¬q(Y,X)</code>, <code>p(a)</code>, <code>¬r(Y,a)</code>, <code>¬p(X)∨q(f(X),X)</code>. Resolving 1 and 3 gives <code>¬p(a)∨¬q(Y,a)</code>; with 4 gives <code>¬p(a)</code>; with 2 gives □. Sound.'},
  {kind:'mc',pts:1,pen:.25,q:'We have three formulas F, G and H. We know that <code>(H↔G)∨¬F</code> is <b>not</b> valid. Which one of the following formulas is necessarily satisfiable? (one right answer; a wrong answer costs 0.25)',o:['The formula G','The formula ¬F∨G','The formula G→F','The formula H→G'],a:2,sol:'Official: <b>c</b>. Not valid means some interpretation I falsifies it, so F is true and H, G differ in I. In I the formula <code>G→F</code> is true (F is true), so it is satisfiable. The others can be unsatisfiable (e.g. G = p∧¬p, H = ⊤, F = ⊤).'}]}];

/* ---------- history ---------- */
const HK='ll_tests';const hist=()=>{try{return JSON.parse(localStorage[HK]||'[]')}catch(e){return[]}};
const saveH=r=>{try{const h=hist();h.unshift(r);localStorage[HK]=JSON.stringify(h.slice(0,60))}catch(e){}};
const best=id=>Math.max(-1,...hist().filter(r=>r.id==id).map(r=>r.mark));

/* ---------- screens ---------- */
let TID=0;
window.TESTGO=()=>{if(S.test&&S.test.tid)clearInterval(S.test.tid);
 const m=S.m;({exams:TEX,gen:TGEN,hist:THIST,ref:TREF})[m in TMODES?m:'exams']()};
function TEX(){const live=S.test&&!S.test.done;
 $('#M').innerHTML=`<div class=card><h3>📝 Past exams</h3><p class=mu>Answer everything, then press <b>Finish &amp; grade</b>. You get a mark, the official-style solutions and your mistakes are saved for review.</p></div>`+
 (live?`<div class=card><b>${esc(S.test.title)}</b> is in progress. <div class=row><button class=on onclick="tResume()">Resume</button><button onclick="S.test=null;TESTGO()">Discard</button></div></div>`:'')+
 EX.map(x=>{const b=best(x.id),max=x.qs.reduce((a,q)=>a+q.pts,0);return`<div class=card><h3>${x.title}</h3><div class=mu>${x.src} · ${x.qs.length} questions · ${max} points${x.pen?' · wrong multiple-choice answers cost '+x.pen:''}</div>${b>=0?`<div style="margin-top:4px">Best mark: <b>${b.toFixed(1)}</b> / 10</div>`:''}<div class=row><button class=on onclick="tStart('${x.id}')">Start exam</button></div></div>`}).join('')}
window.TEXAMS=EX;
window.tStart=id=>{const x=EX.find(e=>e.id==id);startTest({id:x.id,title:x.title,pen:x.pen,qs:x.qs.map(q=>({...q}))})};
window.tResume=()=>showTest();
const GP={
 logic:{n:'Logic exam (like the past exams)',l:[['formal',1],['pform',1.5],['class',1.5],['nd',2.5],['snf',1.75],['pres',2.5],['pev',1.5]]},
 prop:{n:'Propositional',l:[['wff',.5],['formal',1],['evalp',1],['cnf',1.5],['class',1.5],['entail',2],['nd',2.5]]},
 pred:{n:'Predicate',l:[['pform',1.5],['pev',1.5],['snf',2],['unif',1.5],['pres',2.5],['nd',2.5]]},
 comp:{n:'Computability',l:[['c_sem',1.5],['c_trace',1],['c_et',1.5],['c_tmq',1.5],['c_smn',1.5],['c_wpd',2],['c_tmd',2],['c_par',1],['c_rice',1.5],['c_red',1.5],['c_uns',1],['c_con',1]]}};
GP.all={n:'Everything',l:[...GP.logic.l,...GP.prop.l,...GP.pred.l,...GP.comp.l]};
function TGEN(){const g=window.TG=window.TG||{p:'logic',n:7};
 $('#M').innerHTML=`<div class=card><h3>🎲 Random test generator</h3><p class=mu>Builds a fresh test from the exercise banks. Questions are graded all at once at the end, like an exam.</p>
 <div class=mu>Kind of test</div><div class=sch>${Object.entries(GP).map(([k,v])=>`<button class="${g.p==k?'on':''}" onclick="TG.p='${k}';TG.n=GP['${k}'].l.length>12?8:GP['${k}'].l.length;TGEN()">${v.n}</button>`).join('')}</div>
 ${g.p=='logic'?'<p class=mu>Seven questions with the same structure as the real exams: formalization, predicate formalization, validity, natural deduction, clausal form, resolution and evaluation.</p>':`<div class=mu style="margin-top:6px">Number of questions: <b id=tgn>${g.n}</b></div><input type=range min=3 max=14 value=${g.n} oninput="TG.n=+this.value;$('#tgn').textContent=this.value" style="width:100%">`}
 <div class=row><button class=on onclick="tGenerate()">Generate test</button></div></div>`}
window.GP=GP;
window.TGEN=TGEN;
function mkEx(c){let e;try{e=gen(c)}catch(x){}if(!e||e.d==null)e={c,d:pk(B[c])};return e}
window.tGenerate=()=>{const g=TG,P=GP[g.p];let list;
 if(g.p=='logic')list=P.l;else{const base=shuf(P.l);list=[];while(list.length<g.n)list.push(...(list.length?shuf(P.l):base));list=list.slice(0,g.n)}
 const seen=new Set(),qs=[];
 for(const [c,pts] of list){
  if(c=='nd'){const pool=NDT.filter(t=>g.p=='prop'?!t.pred:g.p=='pred'?t.pred:true);qs.push(ndQ(pk(pool),pts,false));continue}
  let e,k=0;do{e=mkEx(c);k++}while(seen.has(c+JSON.stringify(e.d))&&k<8);seen.add(c+JSON.stringify(e.d));
  if(c=='c_con'&&e.d&&Array.isArray(e.d.o)){qs.push({kind:'ex',pts,e});continue}
  qs.push({kind:'ex',pts,e})}
 startTest({id:'rnd-'+g.p,title:'Random test · '+P.n,pen:0,qs})};

function startTest(t){t.ans={};t.t0=Date.now();t.done=0;S.test=t;S.m=S.m;showTest()}

/* control html for one question */
function qHtml(q,i){
 const head=`<div class=mu style="display:flex;justify-content:space-between"><b>Question ${i+1}</b><span>${q.pts} point${q.pts==1?'':'s'}</span></div>${q.pre?`<p>${q.pre}</p>`:''}`;
 if(q.kind=='mc')return`<div class=card id=q${i}>${head}<p>${q.q}</p><div class=mcw>${q.o.map((o,k)=>`<button class=mco onclick="tMc(${i},${k},this)"><b>${'abcd'[k]}.</b> ${o}</button>`).join('')}</div></div>`;
 if(q.kind=='nd'){const T=q.T;return`<div class=card id=q${i}>${head}<p>Fill in <b>all the gaps</b> of the natural deduction scheme:</p><div class=f>{ ${T.prem.join(',  ')} } ⊢ ${T.goal}</div>`+T.L.map((l,n)=>{const f=q.gf.includes(n),r=q.gr.includes(n);
   return`<div class=ndl style="margin-left:${l[2]*14}px"><span class=ndn>${n+1}.</span><span class=ndf>${f?`<input id=nd${i}_${n}_f placeholder="formula" autocomplete=off>`:esc(l[0])}</span><span class=ndr>${r?`<input id=nd${i}_${n}_r list=rules placeholder="rule" autocomplete=off>`:`<span class=mu>${esc(l[1])}</span>`}</span></div>`}).join('')+`<div class=mu style="margin-top:4px">Rules look like <code>→E 3,6</code>, <code>→I 5-9</code>, <code>Assumption</code>, <code>Premise</code>. Indentation shows the open boxes.</div></div>`}
 window.NOHELP=true;let h;try{h=withDom(domOf(q.e.c),()=>exH(q.e))}finally{window.NOHELP=false}
 h=h.replace(/jd\(/g,`tj(${i},`).replace(/id=(["']?)ans(["']?)/g,`id=$1ans${i}$2`).replace(/\$\((["'])#ans\1\)/g,`$('#ans${i}')`).replace(/id=(["']?)fb(["']?)/g,`id=$1fb${i}$2`)
  .replace(/<button[^>]*Hint[^>]*>[^<]*<\/button>/g,'').replace(/>Check</g,'>Save answer<');
 return`<div class=card id=q${i}>${head}${q.pre?'':''}${h.replace(/^<div class=card>/,'<div>')}</div>`}
window.tj=(i,a)=>{const T=S.test;T.ans[i]=a;const b=event&&event.target;if(b&&b.tagName=='BUTTON'){const row=b.parentElement;if(!/Save answer/.test(b.textContent)){row.querySelectorAll('button').forEach(x=>x.classList.remove('on'));b.classList.add('on')}else{const fb=$('#fb'+i);if(fb)fb.innerHTML='<span class=mu>✓ saved</span>'}}tProg()};
window.tMc=(i,k,b)=>{S.test.ans[i]=k;b.parentElement.querySelectorAll('button').forEach(x=>x.classList.remove('on'));b.classList.add('on');tProg()};
const palRow=()=>'<div class=row>'+['¬','∧','∨','→','↔','∀','∃','⊥','(',')',';'].map(s=>`<button onmousedown="event.preventDefault()" onclick="cins('${s}')">${s}</button>`).join('')+'</div>';
function answered(T){return T.qs.filter((q,i)=>{if(q.kind=='nd')return[...document.querySelectorAll(`[id^=nd${i}_]`)].some(x=>x.value.trim());if(q.kind=='mc')return T.ans[i]!=null;const el=$('#ans'+i);return(el&&el.value.trim())||T.ans[i]!=null}).length}
window.tProg=()=>{const T=S.test,el=$('#tprog');if(el&&T)el.textContent=answered(T)+' / '+T.qs.length+' answered'};
function showTest(){const T=S.test;if(!T)return TEX();nav();
 const max=T.qs.reduce((a,q)=>a+q.pts,0);
 $('#M').innerHTML=`<div class="card tbar"><div><b>${esc(T.title)}</b><div class=mu>${max} points${T.pen?' · wrong multiple-choice answers cost '+T.pen:''}</div></div><div style="text-align:right"><div id=tclock class=f>00:00</div><div class=mu id=tprog></div></div></div>
 <datalist id=rules>${[...new Set([...RU.prop,...RU.pred])].map(r=>`<option value="${r}">`).join('')}<option value="Premise"><option value="Assumption"></datalist>`+
 T.qs.map(qHtml).map((h,i)=>h).join('')+palRow()+`<div class=row><button class=on onclick="tFinish()">Finish &amp; grade</button><button onclick="if(confirm('Leave this test? Your answers will be lost.')){S.test=null;TESTGO()}">Abandon</button></div>`;
 // restore saved choices
 T.qs.forEach((q,i)=>{const a=T.ans[i];if(a==null)return;if(q.kind=='mc'){const b=document.querySelectorAll(`#q${i} .mco`)[a];b&&b.classList.add('on')}else if(q.kind!='nd'){document.querySelectorAll(`#q${i} button`).forEach(b=>{if(b.getAttribute('onclick')&&b.getAttribute('onclick').includes(`tj(${i},'${a}')`))b.classList.add('on')})}});
 const tick=()=>{const c=$('#tclock');if(!c||S.test!==T||T.done){clearInterval(T.tid);return}const s=Math.floor((Date.now()-T.t0)/1000);c.textContent=String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0');tProg()};
 clearInterval(T.tid);T.tid=setInterval(tick,1000);tick();$('#M').oninput=tProg}

/* ---------- grading ---------- */
const nF=(x,pred)=>{try{return sh(pred?parse(x,1):parse(x))}catch(e){return String(x).replace(/\s+/g,'')}};
const nR=x=>{let s=String(x).replace(/\s+/g,'').replace(/->/g,'→').replace(/<->/g,'↔').replace(/Ù|\^|&/g,'∧').replace(/Ú/g,'∨').replace(/[Ì]/g,'¬');const m=s.match(/^([^0-9]*)(.*)$/);let n=m[1].replace(/[-.]/g,'').replace(/\(.*\)/,'').toLowerCase().replace('assumpt','assumption').replace('assumptionion','assumption'),r=m[2].split(/[,;]/).filter(Boolean).sort().join(',');return n+'|'+r};
function gradeNd(q,i){const T=q.T;let good=0,tot=0;const rows=[];
 T.L.forEach((l,n)=>{const f=q.gf.includes(n),r=q.gr.includes(n);let uf=l[0],ur=l[1],okf=true,okr=true;
  if(f){tot++;uf=($('#nd'+i+'_'+n+'_f')||{value:''}).value.trim();okf=!!uf&&nF(uf,T.pred)==nF(l[0],T.pred);if(okf)good++}
  if(r){tot++;ur=($('#nd'+i+'_'+n+'_r')||{value:''}).value.trim();okr=!!ur&&nR(ur)==nR(l[1]);if(okr)good++}
  rows.push(`<div class=ndl style="margin-left:${l[2]*14}px"><span class=ndn>${n+1}.</span><span class=ndf>${f?(okf?`<span class=ok>${esc(l[0])}</span>`:`<span class=no><s>${esc(uf||'—')}</s></span> ${esc(l[0])}`):esc(l[0])}</span><span class=ndr>${r?(okr?`<span class=ok>${esc(l[1])}</span>`:`<span class=no><s>${esc(ur||'—')}</s></span> ${esc(l[1])}`):`<span class=mu>${esc(l[1])}</span>`}</span></div>`)});
 return{got:q.pts*good/tot,ok:good==tot,h:`<div class=mu>${good} of ${tot} gaps correct. Correct scheme (your errors crossed out):</div>`+rows.join('')+'<p class=mu>Remember: a box opens at every <b>Assumption</b>; →I and ¬I/¬E close the box and cite its line range; ∀E/∃I replace a variable by a term; for ∃E the witness must be new.</p>'}}
window.tFinish=()=>{const T=S.test;if(!T)return;const n=answered(T);if(n<T.qs.length&&!confirm((T.qs.length-n)+' question(s) unanswered. Finish anyway?'))return;
 const res=T.qs.map((q,i)=>{let r;
  if(q.kind=='mc'){const a=T.ans[i];const ok=a===q.a;r={ok,got:a==null?0:ok?q.pts:-(q.pen||T.pen||0),h:`Correct answer: <b>${'abcd'[q.a]}. ${q.o[q.a]}</b>.`+(a==null?' <span class=mu>(blank: 0 points)</span>':'')}}
  else if(q.kind=='nd')r=gradeNd(q,i);
  else{const el=$('#ans'+i);let a=el&&el.value.trim()!==''?el.value.trim():T.ans[i];
   if(a==null||a===''){r={ok:false,got:0,h:'<span class=no>No answer.</span>'}}
   else{try{const x=withDom(domOf(q.e.c),()=>q.e.c.startsWith('c_')?CPQ.cJudge(q.e,a):judge(q.e,a));r={ok:!!x.ok,got:x.ok?q.pts:0,h:x.h}}catch(x){r={ok:false,got:0,h:'<span class=no>Could not check your answer: '+esc(x.message)+'</span>'}}}
   if(!r.ok&&S.mist.indexOf(q.e)<0)S.mist.push(q.e)}
  return r});
 const tot=Math.max(0,res.reduce((a,r)=>a+r.got,0)),max=T.qs.reduce((a,q)=>a+q.pts,0),mark=tot/max*10;
 T.done=1;clearInterval(T.tid);const secs=Math.round((Date.now()-T.t0)/1000);
 saveH({id:T.id,title:T.title,date:Date.now(),mark,score:tot,max,secs});
 try{addXP(Math.round(mark))}catch(e){}nav();
 const ok=res.filter(r=>r.ok).length;
 $('#M').innerHTML=`<div class="card tres"><div class=mu>${esc(T.title)}</div><div class=bigmark>${mark.toFixed(1)}<span> / 10</span></div><div class=pbar><i style="width:${Math.min(100,mark*10)}%"></i></div><div class=mu>${tot.toFixed(2)} of ${max} points · ${ok} of ${T.qs.length} fully correct · ${Math.floor(secs/60)}m ${secs%60}s</div><div class=row>${T.id.startsWith('rnd')?`<button class=on onclick="tGenerate()">New random test</button>`:`<button class=on onclick="tStart('${T.id}')">Retry exam</button>`}<button onclick="S.m='exams';S.i=0;go()">All exams</button><button onclick="S.m='mist';S.i=0;go()">Review mistakes (${S.mist.length})</button></div></div>`+
 T.qs.map((q,i)=>{const r=res[i],title=q.kind=='mc'?q.q:q.kind=='nd'?'Natural deduction: <code>{ '+q.T.prem.join(', ')+' } ⊢ '+q.T.goal+'</code>':null;
  let prompt='';if(!title){window.NOHELP=true;try{prompt=withDom(domOf(q.e.c),()=>exH(q.e)).replace(/<button[\s\S]*?<\/button>/g,'').replace(/<input[^>]*>|<textarea[\s\S]*?<\/textarea>/g,'').replace(/<div id=fb><\/div>/,'')}finally{window.NOHELP=false}}
  return`<div class="card ${r.ok?'rok':'rno'}"><div style="display:flex;justify-content:space-between"><b>${r.ok?'✓':'✗'} Question ${i+1}</b><span class=${r.ok?'ok':'no'}>${r.got>0?'+':''}${(+r.got.toFixed(2))} / ${q.pts}</span></div>${q.pre?`<p>${q.pre}</p>`:''}${title?`<p>${title}</p>`:`<div class=tp>${prompt.replace(/^<div class=card>|<\/div>$/g,'')}</div>`}${q.kind=='ex'?`<div class=mu>Your answer: <code>${esc(($('#ans'+i)&&$('#ans'+i).value)||T.ans[i]||'—')}</code></div>`:''}<div style="margin-top:6px">${r.h}</div>${q.sol?`<details class=card style="margin-top:6px"><summary><b>Official solution</b></summary><p>${q.sol}</p></details>`:''}${q.kind=='ex'?`<details class=card style="margin-top:6px"><summary><b>Step-by-step solution</b></summary>${solveHTML(q.e)}</details>`:''}</div>`}).join('')};

function THIST(){const h=hist();
 $('#M').innerHTML=`<div class=card><h3>📊 My results</h3>${h.length?`<p class=mu>${h.length} test${h.length>1?'s':''} taken · average mark <b>${(h.reduce((a,r)=>a+r.mark,0)/h.length).toFixed(1)}</b> / 10 · best <b>${Math.max(...h.map(r=>r.mark)).toFixed(1)}</b></p>`:'<p class=mu>No tests taken yet.</p>'}</div>`+
 h.map(r=>`<div class=card style="display:flex;justify-content:space-between;align-items:center"><div><b>${esc(r.title)}</b><div class=mu>${new Date(r.date).toLocaleString()} · ${Math.floor(r.secs/60)}m</div></div><div class="bigmark" style="font-size:24px">${r.mark.toFixed(1)}</div></div>`).join('')+(h.length?`<div class=row><button onclick="if(confirm('Delete all results?')){localStorage.removeItem('${HK}');THIST()}">Clear results</button></div>`:'')}
function TREF(){const row=(k)=>`<tr><td><b>${k}</b></td><td class=f style="font-size:14px">${esc(SC[k])}</td></tr>`;
 $('#M').innerHTML=`<div class=card><h3>📘 Natural deduction rules</h3><p class=mu>The rule sheet you get in the exam. A bracketed part <code>[A…B]</code> is a box: an assumption and what you derive inside it.</p><table class=rt>${RU.prop.map(row).join('')}</table></div><div class=card><h3>Predicate rules</h3><table class=rt>${['∀E','∀I','∃I','∃E'].map(row).join('')}</table><p class=mu><b>t free</b>: the term t must not appear in any earlier open box. For ∃E the witness must not appear in the conclusion B.</p></div>`}

/* ---------- wiring ---------- */
const oNav=nav,oGo=go,oSetDom=setDom;
nav=function(){oNav();if(S.d=='test'){$('#n2').innerHTML=Object.entries(TMODES).map(([k,v])=>`<button class="${S.m==k?'on':''}" onclick="S.m='${k}';S.i=0;go()">${v}</button>`).join('')+`<span class=mu style="align-self:center">⭐ ${SV.xp}</span>`;$('#n3').innerHTML=''}
 $('#n1').insertAdjacentHTML('beforeend',`<button class="${S.d=='test'?'on':''}" onclick="setDom('test')">Tests 📝</button>`)};
setDom=window.setDom=function(k){if(k=='test'){S.d='test';if(!(S.m in TMODES))S.m='exams';S.c='x';S.i=0;go();return}oSetDom(k)};
go=function(){if(S.d=='test'){nav();TESTGO();return}oGo()};
const st=document.createElement('style');st.textContent=`
.tbar{display:flex;justify-content:space-between;align-items:center;position:sticky;top:0;z-index:50}
.ndl{display:grid;grid-template-columns:28px minmax(0,1fr) minmax(90px,150px);gap:6px;align-items:center;padding:3px 0 3px 8px;border-left:2px solid var(--ac);margin-top:3px;font-family:ui-monospace,monospace;font-size:14px}
.ndl input{width:100%;font-size:14px;padding:3px 6px}
.ndn{color:var(--mu)}
.mcw{display:grid;gap:6px}.mco{text-align:left}
.bigmark{font-size:44px;font-weight:700;color:var(--ac)}.bigmark span{font-size:18px;color:var(--mu)}
.pbar{height:8px;border-radius:4px;background:var(--bd);overflow:hidden;margin:6px 0}.pbar i{display:block;height:100%;background:var(--ac)}
.card.rok{border-left:4px solid var(--ok)}.card.rno{border-left:4px solid var(--no)}
.rt{width:100%;border-collapse:collapse}.rt td{padding:5px 6px;border-bottom:1px solid var(--bd);vertical-align:top}
.tp .row,.tp button{display:none}`;
document.head.appendChild(st);
nav();go();
})();

/* ===== Unsolvability & Fundamental Results: chapters, HOW boxes, extra exercises, exams ===== */
(function(){
const {svg,bx,ar,card,key,ck,btn}=window.VZ,CH=window.CTCH,H=window.HOW;
const practice=(cat,t)=>btn('🎯 Practice: '+(t||CATS.comp[cat]),`S.d='comp';S.m='prac';S.c='${cat}';S.i=0;go()`);
const css=document.createElement('style');
css.textContent=`.cmp{display:grid;grid-template-columns:1fr 1fr;gap:8px}.cmp>div{border:1px solid var(--bd);border-radius:10px;padding:6px 10px}.cmp .y{border-color:var(--ok)}.cmp .n{border-color:var(--no)}@media(max-width:560px){.cmp{grid-template-columns:1fr}}
.stp4{counter-reset:s;list-style:none;padding:0;margin:6px 0}.stp4 li{counter-increment:s;position:relative;padding:6px 8px 6px 40px;margin:6px 0;border:1px solid var(--bd);border-radius:10px;background:var(--cd)}.stp4 li:before{content:counter(s);position:absolute;left:8px;top:5px;width:24px;height:24px;border-radius:50%;background:var(--ac);color:#fff;text-align:center;font-weight:700;line-height:24px}
table.rt{border-collapse:collapse;width:100%;font-size:13px}.tw{overflow-x:auto}table.rt td,table.rt th{border:1px solid var(--bd);padding:4px 8px;text-align:left}table.rt .yy{color:var(--ok);font-weight:700}table.rt .nn{color:var(--no);font-weight:700}`;
document.head.appendChild(css);
const pre=t=>`<pre class=f>${t.replace(/</g,'&lt;')}</pre>`;
const sx=(m,n,a)=>`s<sup>${m}</sup><sub>${n}</sub>(${a})`;

CH.push({t:'10 Unsolvability',f:()=>{
 const cmp=`<div class=cmp><div class=y><b>Decidable ✓</b><br>• Is n prime?<br>• Is a propositional formula a tautology?<br>• Is a while program syntactically correct?<br>• Does program P halt within 1000 steps?</div><div class=n><b>Undecidable ✗</b><br>• Is a first-order formula valid?<br>• Does program P halt on input a?<br>• Does P halt on <i>every</i> input?<br>• Is a CFG ambiguous?</div></div>`;
 const chr=svg(460,100,`${bx(8,28,110,44,'question','b')}${ar(118,50,160,50)}${bx(160,28,120,44,'numbers','b2')}${ar(280,50,322,50)}${bx(322,18,130,64,'f(x) ∈ {0,1}','g','characteristic')}`);
 const H1=svg(460,120,`${bx(8,10,110,36,'(p, a)','b')}${ar(118,28,160,28)}${bx(160,6,130,44,'H: halting?','b2','assumed to exist')}${ar(290,28,330,28)}${bx(330,10,122,36,'1 or 0','g')}${bx(8,70,444,40,'D does the opposite of what H predicts','b')}`);
 return card('What is unsolvability?',`<p>In 1928 Hilbert and Ackermann asked for an algorithm that decides whether a first-order formula is valid (the <b>Entscheidungsproblem</b>). Resolution only says “yes” for valid formulas, it may never answer “no”. It was proved that <b>no algorithm exists</b>.</p>${key('To show that no algorithm exists: fix a computation model (while programs), prove the problem cannot be solved in it (contradiction, diagonalization, <b>reduction</b>), then use the Church–Turing thesis.')}`)+
 card('Decision problems',`<p>A <b>decision problem</b> is a yes/no question that depends on input parameters. Coding the inputs as natural numbers, it becomes a function returning 1 (yes) or 0 (no): its <b>characteristic function</b>. The problem is <b>solvable</b> exactly when that function is computable.</p>${chr}${cmp}`)+
 card('The Halting Problem',`<p><b>Input:</b> a code p and an input a. <b>Output:</b> yes if program p halts on a, no otherwise.</p><p>Suppose a macro <code>H(p,a)</code> solves it (1 = halts, 0 = loops). Build:</p>${pre('begin\n  X2:=H(X1,X1);\n  if X2=0 then X1:=0\n  else while X1=X1 do X1:=succ(X1)\nend')}${H1}<div class=cmp><div class=n><b>If H(c,c) = 0</b><br>H says “c does not halt on c”… but D then returns 0: it <b>halts</b>. Contradiction.</div><div class=n><b>If H(c,c) = 1</b><br>H says “c halts on c”… but D then enters the loop: it <b>never halts</b>. Contradiction.</div></div>${key('Both cases are contradictory, so H cannot exist. The program D is valid because macros expand to basic statements: D has a code c and can receive its own code.')}`)+
 `<div class=row>${practice('c_uns')}</div>`}});

CH.push({t:'11 Reduction',f:()=>{
 const flow=svg(480,120,`${bx(6,10,92,34,'c , k','b')}${ar(98,27,130,27)}${bx(130,6,128,42,'build P(c,k)','b2','uses U(c,k)')}${ar(258,27,290,27)}${bx(290,6,90,42,'A','b','assumed')}${ar(380,27,408,27)}${bx(408,10,66,34,'yes/no','g')}${bx(6,66,468,44,'A’s answer = “does c halt on k?” ✗ impossible','b')}`);
 return card('Reduction: from a known hard problem to a new one',`<p>P is <b>reducible</b> to P′ (P ≤ P′) when an algorithm for P′ would give an algorithm for P. So if P is unsolvable, P′ is unsolvable too.</p>${key('Always reduce the <b>Halting Problem to the new problem</b> (Halting ≤ new). The opposite direction proves nothing.')}${flow}`)+
 card('The method, in four steps',`<ol class=stp4><li>Suppose an algorithm <b>A</b> solves the new problem.</li><li>Given <b>c</b> (a code) and <b>k</b> (an input), write a program <b>P<sub>c,k</sub></b> that has the property <b>if and only if</b> c halts on k. This is the only step that changes from problem to problem.</li><li>Obtain its code with the Parametrization Theorem (c and k are constants, so the code is a computable function of c and k).</li><li>Run A on that code: its answer solves the Halting Problem. Contradiction.</li></ol>`)+
 card('Worked example: “P returns 2 for at least one input”',`${pre('begin\n  X1:=U(c,k);\n  X1:=2\nend')}<div class=cmp><div class=y><b>c halts on k</b><br>the program returns 2 for <i>every</i> input ✓</div><div class=n><b>c does not halt on k</b><br>the program returns nothing for any input ✗</div></div><p class=mu>The values c and k are constants, so the program does not depend on its input. <code>U(c,k)</code> is the Universality macro.</p>`)+
 card('Same trick for other problems',`<div class=tw><table class=rt><tr><th>Problem<th>Program P<sub>c,k</sub><th>Why</tr><tr><td>Totality (halts on all inputs)<td><code>X1:=U(c,k)</code><td>all inputs or none</tr><tr><td>Returns 0 for some input<td><code>X1:=U(c,k); X1:=0</code><td>0 iff c halts</tr><tr><td>Computes the constant 7<td><code>X2:=U(c,k); X1:=7</code><td>7 iff c halts</tr></table></div>`)+
 `<div class=row>${practice('c_red')}${practice('c_wpd')}</div>`}});

CH.push({t:'12 Rice',f:()=>{
 const rows=[['Halts on every input','semantic','non-trivial','undecidable'],['Returns 2 for some input','semantic','non-trivial','undecidable'],['Computes the identity','semantic','non-trivial','undecidable'],['Has an even number of lines','not semantic','—','Rice not applicable'],['Contains a while loop','not semantic','—','Rice not applicable'],['Computes a computable function','semantic','trivial (always true)','decidable'],['Computes a non-computable function','semantic','trivial (always false)','decidable']];
 return card('Semantic properties',`<p>A property of programs is <b>semantic</b> if it depends only on the function the program computes: equivalent programs either both have it or none does.</p>${key('To show a property is <b>not</b> semantic: give two programs with the same semantic function, one with the property and one without.')}<div class=cmp><div class=y>“has an even number of lines”<br><code>begin X2:=0; X1:=0 end</code> ✓<br><code>begin X1:=0 end</code> ✗<br>Same function, different answer: <b>not semantic</b>.</div><div class=n>“returns 2 for some input”<br>Any two equivalent programs agree: <b>semantic</b>.</div></div>`)+
 card('Non-trivial properties',`<p>A semantic property is <b>trivial</b> if all programs have it or none does (then it is decidable: always answer yes, or always no). It is <b>non-trivial</b> if some program has it and some does not. To prove it, write one program of each kind.</p>`)+
 card('Rice’s Theorem',`<div class=ex2><div class=big>semantic</div><div class=big>+</div><div class=big>non-trivial</div><div class=big>⇒</div><div class=big>undecidable</div></div>${key('Deciding any non-trivial semantic property of programs is impossible.')}<p><b>Idea of the proof.</b> Let N be a program that halts on no input and does not have the property S, and Q a program that has it. From c and k build <code>X2:=U(c,k); X2:=0; Q</code>. If c halts on k it behaves like Q (has S); otherwise it never halts, like N (no S). A decider for S would solve the Halting Problem.</p>`)+
 card('Classify these',`<div class=tw><table class=rt><tr><th>Property<th>Semantic?<th>Non-trivial?<th>Conclusion</tr>${rows.map(r=>`<tr><td>${r[0]}<td class=${r[1]=='semantic'?'yy':'nn'}>${r[1]}<td>${r[2]}<td>${r[3]}</tr>`).join('')}</table></div>`)+
 `<div class=row>${practice('c_rice')}</div>`}});

CH.push({t:'13 Fundamentals',f:()=>{
 const sm=svg(480,110,`${bx(6,8,120,36,'φ<tspan font-size=10 dy=3>e</tspan>(X,Y)=3X−2Y','b')}${ar(126,26,160,26)}${bx(160,8,150,36,'fix X = 2 (3X=6)','b2')}${ar(310,26,344,26)}${bx(344,8,130,36,'φ<tspan font-size=10 dy=3>a</tspan>(Y)=6−2Y','g')}<text class=s x=240 y=76>a = s¹₁(e, 2)</text><text class=s x=240 y=96>m = 1 fixed, n = 1 free, then the value of X</text>`);
 return card('Reading s<sup>m</sup><sub>n</sub>(e, c₁,…,c<sub>m</sub>)',`${sm}<ul><li><b>m</b> (superscript): how many variables are fixed to constants.</li><li><b>n</b> (subscript): how many stay free.</li><li>First argument: the code <b>e</b> of the program we parametrize. Then the values of the fixed variables.</li><li><b>s is total and computable</b>: the code always exists.</li></ul>${key('Work out the constant that makes the original function match: 3X=6 gives X=2, 2X=10 gives X=5. Then count fixed and free variables.')}`)+
 card('Universality macro',`<p><code>X := U(e, a<sub>1</sub>,…,a<sub>n</sub>)</code> leaves in X the output of the <b>program of code e</b> applied to (a<sub>1</sub>,…,a<sub>n</sub>). If that program does not halt, the macro does not halt either.</p>`)+
 card('Exercise: the product of two computable functions',`<p>Prove that f(x)=φ<sub>e1</sub>(x)·φ<sub>e2</sub>(x) is computable and that its code depends only on e1 and e2.</p><ol class=stp4><li>Write a program for h(X,Y,Z) = φ<sub>X</sub>(Z)·φ<sub>Y</sub>(Z):${pre('begin\n  X1:=U(X1,X3);\n  X2:=U(X2,X3);\n  X1:=X1*X2\nend')}</li><li>Call its code e, so φ<sub>e</sub>(X,Y,Z) = h(X,Y,Z).</li><li>Parametrization with m=2, n=1: <b>${sx(2,1,'e, e1, e2')}</b> is the code of a program with φ(Z) = φ<sub>e</sub>(e1,e2,Z) = φ<sub>e1</sub>(Z)·φ<sub>e2</sub>(Z).</li><li>s is total, so the code exists for every e1, e2, and e is a fixed number.</li></ol>`)+
 card('Unsolvability in real life',`<ul><li><b>Perfect antivirus</b>: a program asks the antivirus about itself and does the opposite (same trick as the Halting Problem).</li><li><b>Context-free grammars</b>: ambiguity and equivalence are undecidable (emptiness and membership are decidable).</li><li><b>Logic</b>: propositional tautology is decidable, first-order validity is not.</li><li>Coding + universality (emulators, interpreters, virtual machines) hold for real languages too.</li></ul>`)+
 `<div class=row>${practice('c_par')}${practice('c_uns')}${practice('c_wpd')}</div>`}});

/* ---- HOW boxes ---- */
H.c_par={t:'Parametrization: which s?',ic:'🧷',s:[['🔍','Find which variables must be fixed and to what value'],['🔢','m = fixed variables, n = free variables'],['✍️','s^m_n(e, values of the fixed variables)'],['✅','Pick the option with the right m, n and constants']],
 q:'φ_e(X,Y)=3X−2Y, want g(Y)=6−2Y',w:[['3X must be 6','X = 2'],['1 fixed, 1 free','m=1, n=1'],['Write it','s¹₁(e, 2)']],a:'a = s¹₁(e, 2)'};
H.c_rice={t:'Rice’s Theorem checklist',ic:'📋',s:[['🔁','Semantic? Look for two equivalent programs that disagree'],['↔️','If they exist: not semantic, Rice cannot be used'],['⚖️','Non-trivial? One program has it, another does not'],['🏁','Semantic + non-trivial = undecidable; semantic + trivial = decidable']],
 q:'“P returns 2 for some input”',w:[['Depends only on φ','semantic'],['X1:=2 has it, X1:=1 not','non-trivial'],['Both hold','undecidable']],a:'Undecidable (Rice)'};
H.c_red={t:'Reduction from Halting',ic:'🔄',s:[['🧩','Take c and k (a program code and an input)'],['🛠️','Build P(c,k) starting with U(c,k)'],['🎯','Add statements so P has the property iff c halts on k'],['⚠️','Constants only: P must not read its own input']],
 q:'“P returns 2 for some input”',w:[['Run c on k first','X1:=U(c,k)'],['Then return 2','X1:=2'],['If c loops, P returns nothing','✓']],a:'X1:=U(c,k); X1:=2'};
H.c_uns={t:'Unsolvability concepts',ic:'🚫',s:[['📖','Recall: decision problem, characteristic function, reduction, semantic property'],['↕️','Check the direction of reductions (Halting → new problem)'],['❌','Cross out options that contradict it']],
 q:'Is first-order validity decidable?',w:[['Propositional logic: truth tables','decidable'],['First-order: reduces from Halting','undecidable']],a:'Undecidable'};

/* ---- Universality-macro writing exercises ---- */
const c1=CP.cod('begin\n  X1:=succ(X1)\nend'),c2=CP.cod('begin\n  X1:=X1+X1\nend'),c3=CP.cod('begin\n  X1:=0\nend');
