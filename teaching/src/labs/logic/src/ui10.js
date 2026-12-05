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
