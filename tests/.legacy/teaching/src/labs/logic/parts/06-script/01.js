
const CP=(function(){
const KW=/^(begin|end|while|do|if|then|else|repeat|until|succ|pred|div|mod|and|or|not)$/i;
const RELS={'#':'≠','=':'=','<':'<','>':'>','$':'≤','%':'≥'};
const Q='begin\n  X1:=0\nend';
const CAP=1n<<4096n;
function lex(s){
 s=s.replace(/\r/g,'').replace(/∸/g,'-').replace(/≠|!=|<>/g,'#').replace(/≤|<=/g,'$').replace(/≥|>=/g,'%').replace(/∧|&&?/g,' and ').replace(/∨|\|\|?/g,' or ').replace(/¬|!(?!=)/g,' not ');
 return s.match(/:=|\*\*|[A-Za-z_][A-Za-z_0-9]*|\d+|[#$%<>=+\-*(),;]|\S/g)||[];
}
function parser(t){
 let i=0;const vars=[];
 const pk=()=>t[i],lw=()=>t[i]===undefined?undefined:t[i].toLowerCase();
 const nx=()=>{if(i>=t.length)throw Error('The program ends unexpectedly');return t[i++]};
 const isId=x=>x!==undefined&&/^[A-Za-z_]/.test(x)&&!KW.test(x);
 const reg=n=>{if(!vars.includes(n))vars.push(n);return n};
 function atom(){const x=nx();
  if(/^\d+$/.test(x))return{n:BigInt(x)};
  if(x=='('){const e=expr();if(nx()!=')')throw Error('Missing )');return e}
  const l=x.toLowerCase();
  if((l=='succ'||l=='pred')&&pk()=='('){nx();const e=expr();if(nx()!=')')throw Error('Missing )');return{f:l,a:e}}
  if(x=='U'&&pk()=='('){nx();const a=[expr()];while(pk()==','){nx();a.push(expr())}if(nx()!=')')throw Error('Missing )');return{u:a}}
  if(isId(x))return{v:reg(x)};
  throw Error('Unexpected "'+x+'" in an expression');
 }
 function pow(){const a=atom();if(pk()=='**'){nx();return{op:'**',a,b:pow()}}return a}
 function term(){let a=pow();for(;;){const l=lw();if(pk()=='*'||l=='div'||l=='mod'){const o=nx().toLowerCase();a={op:o,a,b:pow()}}else return a}}
 function expr(){let a=term();while(pk()=='+'||pk()=='-'){const o=nx();a={op:o,a,b:term()}}return a}
 function tAtom(){
  if(lw()=='not'){nx();return{not:tAtom()}}
  if(pk()=='('){const s=i;try{nx();const c=tOr();if(nx()!=')')throw Error('x');return c}catch(e){i=s}}
  const a=expr();const r=nx();
  if(!RELS[r])throw Error('Expected a comparison (≠ = < > ≤ ≥) but found "'+r+'"');
  return{rel:r,a,b:expr()};
 }
 function tAnd(){let a=tAtom();while(lw()=='and'){nx();a={and:[a,tAtom()]}}return a}
 function tOr(){let a=tAnd();while(lw()=='or'){nx();a={or:[a,tAnd()]}}return a}
 function stmt(){
  const x=nx(),l=x.toLowerCase();
  if(l=='begin'){const b=[];while(lw()!='end'){if(pk()===undefined)throw Error('Missing end');if(pk()==';'){nx();continue}b.push(stmt())}nx();return{k:'b',b}}
  if(l=='while'){const c=tOr();if(lw()!='do')throw Error('Missing do after the while test');nx();return{k:'w',c,s:stmt()}}
  if(l=='if'){const c=tOr();if(lw()!='then')throw Error('Missing then');nx();const a=stmt();let e=null;
   if(pk()==';'&&t[i+1]&&t[i+1].toLowerCase()=='else')nx();
   if(lw()=='else'){nx();e=stmt()}return{k:'i',c,a,e}}
  if(l=='repeat'){const b=[];while(lw()!='until'){if(pk()===undefined)throw Error('Missing until');if(pk()==';'){nx();continue}b.push(stmt())}nx();return{k:'r',s:{k:'b',b},c:tOr()}}
  if(isId(x)){if(nx()!=':=')throw Error('Expected := after '+x);return{k:'a',x:reg(x),e:expr()}}
  throw Error('Unexpected "'+x+'"');
 }
 return{stmt,expr,tOr,vars,end:()=>{if(i<t.length)throw Error('Unexpected "'+t[i]+'"')}};
}
function mkvk(vars){
 const nums=vars.length&&vars.every(v=>/^X\d+$/.test(v));
 if(nums){const mx=Math.max(...vars.map(v=>+v.slice(1)));return Array.from({length:mx},(_,i)=>'X'+(i+1))}
 return vars.slice();
}
function parse(src){
 const p=parser(lex(src));const ast=p.stmt();p.end();
 if(ast.k!='b')throw Error('A while program is a compound statement: begin … end');
 return{ast,vars:p.vars,vk:mkvk(p.vars),src};
}
function parseTest(src){const p=parser(lex(src));const t=p.tOr();p.end();return t}
function parseExpr(src){const p=parser(lex(src));const e=p.expr();p.end();return e}
// printing
function es(e,top){
 if(e.n!==undefined)return String(e.n);
 if(e.v)return e.v;
 if(e.f)return e.f+'('+es(e.a,1)+')';
 if(e.u)return 'U('+e.u.map(x=>es(x,1)).join(', ')+')';
 const s=es(e.a)+' '+(e.op=='-'?'∸':e.op)+' '+es(e.b);return top?s:'('+s+')';
}
function ts(t,top){
 let s;
 if(t.rel)s=es(t.a,1)+' '+RELS[t.rel]+' '+es(t.b,1);
 else if(t.not)return '¬'+ts(t.not);
 else if(t.and)s=ts(t.and[0])+' ∧ '+ts(t.and[1]);
 else s=ts(t.or[0])+' ∨ '+ts(t.or[1]);
 return top?s:'('+s+')';
}
function etExpr(t){
 if(t.rel){const A=es(t.a),B=es(t.b);
  switch(t.rel){
   case'<':return '('+B+' ∸ '+A+')';
   case'>':return '('+A+' ∸ '+B+')';
   case'$':return '(1 ∸ ('+A+' ∸ '+B+'))';
   case'%':return '(1 ∸ ('+B+' ∸ '+A+'))';
   case'#':return '(('+B+' ∸ '+A+') + ('+A+' ∸ '+B+'))';
   case'=':return '((1 ∸ ('+B+' ∸ '+A+')) * (1 ∸ ('+A+' ∸ '+B+')))';
  }}
 if(t.and)return '('+etExpr(t.and[0])+' * '+etExpr(t.and[1])+')';
 if(t.or)return '('+etExpr(t.or[0])+' + '+etExpr(t.or[1])+')';
 return '(1 ∸ '+etExpr(t.not)+')';
}
function tvars(t,s){s=s||new Set;const E=e=>{if(e.v)s.add(e.v);else if(e.f)E(e.a);else if(e.u)e.u.forEach(E);else if(e.op){E(e.a);E(e.b)}};
 if(t.rel){E(t.a);E(t.b)}else(t.and||t.or||[t.not]).forEach(x=>tvars(x,s));return s}
// evaluation
function evalE(e,g,U){
 if(e.n!==undefined)return BigInt(e.n);
 if(e.v)return g(e.v);
 if(e.f){const a=evalE(e.a,g,U);return e.f=='succ'?a+1n:(a>0n?a-1n:0n)}
 if(e.u){if(!U)throw 'DIV';return U(e.u.map(x=>evalE(x,g,U)))}
 const a=evalE(e.a,g,U),b=evalE(e.b,g,U);let r;
 switch(e.op){
  case'+':r=a+b;break;
  case'-':r=a>b?a-b:0n;break;
  case'*':r=a*b;break;
  case'div':if(b==0n)throw 'DIV';r=a/b;break;
  case'mod':if(b==0n)throw 'DIV';r=a%b;break;
  case'**':if(b>2000n&&a>1n)throw 'DIV';r=a**b;break;
 }
 if(r>=CAP)throw 'DIV';return r;
}
function evalT(t,g,U){
 if(t.rel){const a=evalE(t.a,g,U),b=evalE(t.b,g,U);
  switch(t.rel){case'#':return a!=b;case'=':return a==b;case'<':return a<b;case'>':return a>b;case'$':return a<=b;case'%':return a>=b}}
 if(t.and)return evalT(t.and[0],g,U)&&evalT(t.and[1],g,U);
 if(t.or)return evalT(t.or[0],g,U)||evalT(t.or[1],g,U);
 return !evalT(t.not,g,U);
}
// encoding
const asc=s=>String(s).replace(/\r/g,'').replace(/≠/g,'!=').replace(/∸/g,'-').replace(/≤/g,'<=').replace(/≥/g,'>=').replace(/∧/g,'&&').replace(/∨/g,'||').replace(/¬/g,'!');
function cod(src){
 src=asc(src);let b='';
 for(const ch of src){const c=ch.charCodeAt(0);if(c>255)throw Error('Only 8-bit characters can be encoded: "'+ch+'"');b+=c.toString(2).padStart(8,'0')}
 if(!b)throw Error('Empty program');
 return BigInt('0b'+b);
}
function bits(src){return asc(src).split('').map(ch=>ch.charCodeAt(0).toString(2).padStart(8,'0'))}
function decodText(n){let h=n.toString(16);if(h.length%2)h='0'+h;let s='';for(let k=0;k<h.length;k+=2)s+=String.fromCharCode(parseInt(h.substr(k,2),16));return s}
function decod(n){const s=decodText(BigInt(n));try{return{P:parse(s),src:s,ok:true}}catch(e){return{P:parse(Q),src:Q,ok:false}}}
// running
function run(P,init,o){
 o=o||{};const st={};for(const k in init)st[k]=BigInt(init[k]);
 const max=o.max||300000;let steps=0;const tr=o.trace?[]:null;
 const g=n=>st[n]||0n;const vk=P.vk;const vec=()=>vk.map(n=>String(g(n)));const v0=vec();
 const U=args=>{const d=decod(args[0]);const i2={};args.slice(1).forEach((a,i)=>i2['X'+(i+1)]=a);
  const r=run(d.P,i2,{max:max-steps});if(!r.ok)throw 'DIV';steps+=r.steps;return r.st.X1||0n};
 const tick=()=>{if(++steps>max)throw 'DIV'};
 const rec=a=>{if(tr&&tr.length<400)tr.push({a,v:vec()})};
 function x(s){tick();
  switch(s.k){
   case'a':st[s.x]=evalE(s.e,g,U);rec(s.x+':='+es(s.e,1));return;
   case'b':for(const q of s.b)x(q);return;
   case'w':for(;;){const c=evalT(s.c,g,U);rec(ts(s.c,1)+' ['+(c?'T':'F')+']');tick();if(!c)break;x(s.s)}return;
   case'i':{const c=evalT(s.c,g,U);rec(ts(s.c,1)+' ['+(c?'T':'F')+']');if(c)x(s.a);else if(s.e)x(s.e);return}
   case'r':for(;;){x(s.s);const c=evalT(s.c,g,U);rec(ts(s.c,1)+' ['+(c?'T':'F')+']');if(c)break}return;
  }}
 try{x(P.ast);return{ok:true,st,steps,tr,v0,vk}}catch(e){if(e==='DIV')return{ok:false,steps,tr,v0,vk};throw e}
}
function sem(P,args,o){const init={};args.forEach((a,i)=>init['X'+(i+1)]=BigInt(a));return run(P,init,o)}
function out(P,args,o){const r=sem(P,args,o);return r.ok?(r.st.X1||0n):null}
// features used (to check which macros a program uses)
function feats(P){
 const F=new Set();
 const E=e=>{if(e.f){if(!e.a.v)F.add('expr');E(e.a)}else if(e.u){F.add('U');e.u.forEach(E)}else if(e.op){F.add({'+':'add','-':'sub','*':'mul','div':'div','mod':'mod','**':'pow'}[e.op]);E(e.a);E(e.b)}};
 const atomB=e=>e.v||(e.n!==undefined&&e.n==0n);
 const T=(t,top)=>{if(t.rel){E(t.a);E(t.b);if(!(t.rel=='#'&&atomB(t.a)&&atomB(t.b)&&top))F.add('test')}else{F.add('test');(t.and||t.or||[t.not]).forEach(x=>T(x,0))}};
 const S=s=>{switch(s.k){
  case'a':{const e=s.e;if(e.n!==undefined){if(e.n!=0n)F.add('num')}else if(e.v)F.add('asg');else E(e);break}
  case'b':s.b.forEach(S);break;
  case'w':T(s.c,1);S(s.s);break;
  case'i':F.add('test');T(s.c,0);S(s.a);if(s.e)S(s.e);break;
  case'r':F.add('test');T(s.c,0);S(s.s);break;
 }};
 S(P.ast);return F;
}
// parametrization
function smn(src,m,n,C){
 const L=['begin'];
 for(let k=n;k>=1;k--)L.push('  X'+(m+k)+':=X'+k+';');
 for(let k=1;k<=m;k++)L.push('  X'+k+':='+C[k-1]+';');
 L.push(src.replace(/\r/g,'').split('\n').map(l=>'  '+l).join('\n'));
 L.push('end');
 return L.join('\n');
}
// Turing machines
function parseTM(txt){
 const R={};let init=null;const states=new Set();
 const lines=txt.replace(/\r/g,'').split(/\n|;/).map(s=>s.trim()).filter(s=>s&&!s.startsWith('//'));
 if(!lines.length)throw Error('Write at least one transition');
 const mv=m=>m.toUpperCase().includes('H')?'H':m.toUpperCase()[0];
 for(const L of lines){
  let m=L.match(/^\(\s*(\w+)\s*,\s*(\S)\s*,\s*(\S)\s*,\s*([LRNHlrnh](?:\s*\/\s*[LRNHlrnh])?)\s*,\s*(\w+)\s*\)$/),a,b,d,q,q2;
  if(m){q=m[1];a=m[2];b=m[3];d=mv(m[4]);q2=m[5]}
  else{
   m=L.match(/^T\(\s*(\w+)\s*,\s*(\S)\s*\)\s*=\s*\(\s*(\S)\s*,\s*([LRNHlrnh](?:\s*\/\s*[LRNHlrnh])?)\s*,\s*(\w+)\s*\)$/i);
   if(!m)throw Error('Cannot read the transition "'+L+'". Use (q0, 1, 0, R, q1) or T(q0,1)=(0,R,q1)');
   q=m[1];a=m[2];b=m[3];d=mv(m[4]);q2=m[5];
  }
  const k=q+'|'+a;
  if(R[k]&&(R[k].b!=b||R[k].d!=d||R[k].q!=q2))throw Error('Contradictory transitions for ('+q+', '+a+')');
  R[k]={b,d,q:q2};if(init===null)init=q;states.add(q);states.add(q2);
 }
 return{R,init,states:[...states]};
}
const tmEnc=args=>args.map(n=>'1'.repeat(Number(n)+1)).join('0');
function runTM(M,fin,args,o){
 o=o||{};const max=o.max||5000;const start=o.init||M.init;
 const s=tmEnc(args);const tape=new Map();for(let i=0;i<s.length;i++)tape.set(i,s[i]);
 let head=0,q=start,lo=0,hi=s.length-1,steps=0,halted=false;
 const ids=[];
 const id=()=>{let l='',r='';for(let p=lo;p<head;p++)l+=(tape.get(p)||'0');for(let p=head;p<=hi;p++)r+=(tape.get(p)||'0');
  return (l?l+' ':'')+q+' '+(r||'0')};
 ids.push(id());
 while(steps<max){
  const a=tape.get(head)||'0';const r=M.R[q+'|'+a];
  if(!r){halted=true;break}
  tape.set(head,r.b);if(r.b=='1')hi=Math.max(hi,head);
  if(r.d=='R')head++;else if(r.d=='L')head--;
  lo=Math.min(lo,head);hi=Math.max(hi,head);q=r.q;steps++;ids.push(id());
  if(r.d=='H'){halted=true;break}
 }
 let ones=0;tape.forEach(v=>{if(v=='1')ones++});
 const isF=fin.has(q);
 return{halted,final:halted&&isF,q,ones,steps,ids,result:halted&&isF?ones:null,loop:!halted};
}
return{Q,asc,parse,parseTest,parseExpr,es,ts,etExpr,tvars,evalE,evalT,cod,bits,decod,decodText,run,sem,out,feats,smn,parseTM,runTM,tmEnc,lex};
})();
if(typeof module!=='undefined')module.exports=CP;

/* ===== Computability domain: banks, questions, judges ===== */
(function(){
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
const pre=s=>'<pre class=f>'+esc(s)+'</pre>';
const rnd=n=>Math.random()*n|0,pk=a=>a[rnd(a.length)];
const num=s=>{s=String(s).trim().replace(/[\s_.]/g,'');return /^\d+$/.test(s)?BigInt(s):null};
const bot=s=>/^(⊥|undef|undefined|none|inf|∞|loop|diverge|nohalt|no)/i.test(String(s).trim());
const L=a=>a.join('\n');
const NM={asg:'assignment Z := X',num:'constant assignment Z := n',add:'+',sub:'∸',mul:'*',div:'div',mod:'mod',pow:'**',test:'macro-tests / if / repeat',expr:'nested succ/pred expressions',U:'U(X,Y)'};
const fmtV=a=>'('+a.join(', ')+')';

/* ---------- programs ---------- */
const PR={
 sub:L(['begin','  X3:=0;','  while X1≠X3 do','  begin','    X2:=pred(X2);','    X1:=pred(X1)','  end;','  X1:=X2','end']),
 half:L(['begin','  X4:=X1+X2;','  while X4 > X5 do','  begin','    X5:=succ(X5);','    X4:=pred(X4)','  end;','  X1:=X4;','  while X3≠0 do','  begin','    X1:=succ(X1);','    X3:=pred(X3)','  end','end']),
 up:L(['begin','  while X1≠X2 do','    X1:=succ(X1)','end']),
 sq:L(['begin','  X2:=X1;','  X3:=0;','  while X2≠0 do','  begin','    X3:=X3+X1;','    X2:=pred(X2)','  end;','  X1:=X3','end']),
 rep:L(['begin','  X2:=0;','  repeat','  begin','    X2:=X2+2;','    X1:=pred(X1)','  end','  until X1≤1;','  X1:=X2','end']),
 max:L(['begin','  if X1<X2 then X3:=X2 else X3:=X1;','  X1:=X3','end']),
 mt:L(['begin','  while (X1<X2) ∨ (X2≥X3) do','  begin','    X1:=succ(X1);','    X2:=pred(X2)','  end','end']),
 p1:L(['begin','  X1:=0;','  while X1≠X2 do','    X1:=succ(X1)','end']),
 p2:L(['begin','  X2:=X1;','  while X2≠X4 do','  begin','    X3:=succ(X3);','    X2:=pred(X2);','    while X3≠X2 do','      X3:=succ(X3)','  end','end']),
 mul:L(['begin','  X3:=0;','  X4:=0;','  while X3≠X2 do','  begin','    X4:=X4+X1;','    X3:=succ(X3)','  end;','  X1:=X4','end'])
};

/* ---------- banks ---------- */
B.c_sem=[
 {p:PR.sub,a:[2,7,1]},{p:PR.sub,a:[4]},{p:PR.sub,a:[3,9,1,1,1]},
 {p:PR.half,a:[3,2,1]},{p:PR.half,a:[7]},{p:PR.half,a:[8,3,4]},
 {p:PR.up,a:[2,5]},{p:PR.up,a:[5,2]},{p:PR.sq,a:[6]},{p:PR.rep,a:[5]},{p:PR.rep,a:[0]},
 {p:PR.max,a:[3,8]},{p:PR.max,a:[9,4]},{p:PR.mt,a:[1,5,2]},{p:PR.mt,a:[1,5,0]}];
B.c_trace=[{p:PR.p1,a:[4,2]},{p:PR.p2,a:[3,4,0,2]},{p:PR.sub,a:[2,5,0]},{p:PR.half,a:[3,0,0,0,0]},{p:PR.half,a:[4,0,0,0,0]},{p:PR.mul,a:[3,4,0,0]}];
B.c_et=['Z≥Y ∨ Z>X','X=Y','(X<Y) ∨ (Y≥Z)','X≠Y ∧ Y<Z','¬(X<Y)','X≤Y ∧ Y≤Z','X=Y ∨ X=Z','¬(X=Y) ∧ ¬(Y=Z)'];
const A1=['begin','  Z:=X;','  U:=0;','  while U≠Y do','  begin','    Z:=succ(Z);','    U:=succ(U)','  end','end'];
B.c_wpd=[
 {t:'Z := X',in:['X'],f:x=>x,allow:[],ins:[[0],[3],[7]],ref:L(['begin','  Z:=succ(X);','  Z:=pred(Z)','end']),note:'Only basic statements (succ, pred, 0, while X≠Y).'},
 {t:'Z := X + Y',in:['X','Y'],f:(x,y)=>x+y,allow:['asg'],ins:[[0,0],[3,4],[5,0],[0,6],[7,2]],ref:L(A1)},
 {t:'Z := X ∸ Y (bounded difference)',in:['X','Y'],f:(x,y)=>Math.max(0,x-y),allow:['asg'],ins:[[0,0],[5,2],[2,5],[4,4],[0,3]],ref:L(A1).replace('succ(Z)','pred(Z)')},
 {t:'Z := X * Y',in:['X','Y'],f:(x,y)=>x*y,allow:['asg','add'],ins:[[0,0],[3,4],[5,0],[0,6],[7,2]],ref:L(['begin','  Z:=0;','  U:=0;','  while U≠Y do','  begin','    Z:=Z+X;','    U:=succ(U)','  end','end'])},
 {t:'Z := X div Y (assume Y > 0)',in:['X','Y'],f:(x,y)=>Math.floor(x/y),allow:['asg','sub'],ins:[[0,3],[7,2],[9,3],[8,5],[4,7]],ref:L(['begin','  W:=succ(X);','  Z:=0;','  U:=0;','  while W≠U do','  begin','    Z:=succ(Z);','    W:=W∸Y','  end;','  Z:=pred(Z)','end'])},
 {t:'Z := X mod Y (assume Y > 0)',in:['X','Y'],f:(x,y)=>x%y,allow:['asg','sub'],ins:[[0,3],[7,2],[9,3],[8,5],[4,7]],ref:L(['begin','  W:=succ(X);','  Z:=0;','  U:=0;','  while W≠U do','  begin','    Z:=W;','    W:=W∸Y','  end;','  Z:=pred(Z)','end']),note:'Z must keep the value W had before the last subtraction.'},
 {t:'Z := max(X, Y)',in:['X','Y'],f:(x,y)=>Math.max(x,y),allow:null,ins:[[0,0],[3,4],[5,2],[6,6],[0,3]],ref:L(['begin','  if X<Y then Z:=Y else Z:=X','end'])},
 {t:'Z := 1 if X = Y, otherwise Z := 0',in:['X','Y'],f:(x,y)=>x==y?1:0,allow:null,ins:[[0,0],[3,4],[5,2],[6,6],[0,3]],ref:L(['begin','  if X=Y then Z:=1 else Z:=0','end'])},
 {t:'Z := X!  (factorial)',in:['X'],f:x=>[1,1,2,6,24,120,720][x],allow:null,ins:[[0],[1],[3],[4],[5]],ref:L(['begin','  Z:=1;','  U:=0;','  while U≠X do','  begin','    U:=succ(U);','    Z:=Z*U','  end','end'])},
 {t:'Z := 2^X',in:['X'],f:x=>2**x,allow:null,ins:[[0],[1],[3],[5]],ref:L(['begin','  Z:=1;','  U:=0;','  while U≠X do','  begin','    Z:=Z+Z;','    U:=succ(U)','  end','end'])}];
const TM_ADD=L(['(q0, 1, 0, R, q1)','(q1, 1, 1, R, q1)','(q1, 0, 0, R, q2)','(q2, 1, 0, N/H, q2)']);
const TM_DBL=L(['(q0, 1, 0, R, q1)','(q1, 1, 0, R, q2)','(q2, 1, 1, R, q2)','(q2, 0, 0, R, q3)','(q3, 0, 1, L, q4)','(q4, 0, 0, L, q5)','(q3, 1, 1, R, q3)','(q4, 1, 1, L, q4)','(q5, 1, 1, L, q5)','(q5, 0, 1, R, q1)','(q1, 0, 0, H, qf)']);
const TM_ERASE='(q0, 1, 0, R, q0)',TM_SUCC='(q0, 1, 1, H, qf)';
const TM_LOOP=L(['(q0, 1, 1, R, q0)','(q0, 0, 0, L, q1)','(q1, 1, 1, R, q0)']);
const TM_NF=L(['(q0, 1, 1, R, q1)','(q1, 1, 1, N, q2)']);
const TM_FST=L(['(q0, 1, 0, R, q1)','(q1, 1, 1, R, q1)','(q1, 0, 0, R, q2)','(q2, 1, 0, R, q2)']);
B.c_tmq=[{tm:TM_ADD,fin:['q2'],a:[2,1],n:2},{tm:TM_ADD,fin:['q2'],a:[3,0],n:2},{tm:TM_DBL,fin:['qf'],a:[3],n:1},{tm:TM_DBL,fin:['qf'],a:[0],n:1},{tm:TM_ERASE,fin:['q0'],a:[4],n:1},{tm:TM_SUCC,fin:['qf'],a:[5],n:1},{tm:TM_LOOP,fin:['q1'],a:[2],n:1},{tm:TM_NF,fin:['q1'],a:[1],n:1},{tm:TM_FST,fin:['q2'],a:[3,2],n:2}];
B.c_tmd=[
 {t:'f(x) = x + 1',ins:[[0],[1],[3]],f:x=>x+1,ref:L([TM_SUCC,'final: qf']),hint:'The input already has x+1 ones. Halt in a final state without touching the tape.'},
 {t:'f(x, y) = x + y',ins:[[0,0],[2,1],[3,4],[0,5],[4,0]],f:(x,y)=>x+y,ref:L([TM_ADD,'final: q2']),hint:'The tape has x+y+2 ones: delete one 1 from each block.'},
 {t:'f(x) = 0',ins:[[0],[1],[4]],f:()=>0,ref:L([TM_ERASE,'final: q0']),hint:'Erase every 1. When the head reaches a blank there is no transition and the machine halts.'},
 {t:'f(x, y) = x',ins:[[0,0],[2,1],[3,4],[0,5],[4,0]],f:x=>x,ref:L([TM_FST,'final: q2']),hint:'Remove one 1 from the first block (x+1 → x) and every 1 of the second block.'},
 {t:'f(x) = 2x',ins:[[0],[1],[2],[3]],f:x=>2*x,ref:L([TM_DBL,'final: qf']),hint:'Mark a 1 (turn it into 0), copy it to the right, restore the mark, repeat. Use 0 as a separator.'}];
B.c_smn=[
 {p:PR.sub,m:1,C:[3],x:[10]},{p:PR.sub,m:1,C:[8],x:[2]},{p:PR.mul,m:1,C:[5],x:[4]},{p:PR.mul,m:1,C:[0],x:[9]},{p:PR.half,m:2,C:[4,2],x:[1]}];
B.c_con=[
 {q:'What is <code>pred(0)</code> in a while program?',o:['It is undefined','0','−1','The program loops forever'],a:1,e:'The domain is ℕ, so pred(0)=0. This is why X∸Y is a bounded difference.'},
 {q:'Which is the <i>only</i> test allowed in a while statement?',o:['X < Y','X = Y','X ≠ Y','X ≥ Y'],a:2,e:'Everything else (X<Y, ∧, ∨, ¬) is a macro-test, rewritten through an arithmetic expression E_T.'},
 {q:'For a macro-test T the equivalent expression satisfies:',o:['E_T > 0 if T is true, E_T = 0 otherwise','E_T = 1 if T is true, 0 otherwise','E_T = 0 if T is true, E_T > 0 otherwise','E_T is the truth value of T as a boolean'],a:0,e:'T is true ⇔ E_T > 0. Base: E_(X<Y) = Y∸X; E_(T1∧T2)=E_T1*E_T2; E_(T1∨T2)=E_T1+E_T2; E_(¬T)=1∸E_T.'},
 {q:'A 2-variable while program is used with the semantic function of arity 5. What is the initial state vector?',o:['(a1, a2, 0, 0, 0)','(a1, a2, a3, a4, a5)','(a1, a2)','The result is always ⊥'],a:2,e:'If k < j only the first k components fit: â0 = (a1,…,ak). If k ≥ j the rest of the variables are set to 0.'},
 {q:'Where does a while program leave its result?',o:['In the last variable','In X1','In the variable named Z','In every variable'],a:1,e:'The output is the final value of X1 when the program halts. Otherwise φ is undefined (⊥).'},
 {q:'You embed a k-variable program Pg inside another program. Where can you safely save values you will need later?',o:['X1, X2, …','Variables from X(k+1) on','Any variable, Pg restores them','Nowhere, composition is impossible'],a:1,e:'Pg may overwrite X1…Xk. Save needed values in X(k+1)… and set X(j+1)…Xk to 0 before running Pg.'},
 {q:'How is the number n written on the tape of a Turing machine?',o:['As n ones','As n+1 consecutive ones','In binary','As n zeros between ones'],a:1,e:'Unary with n+1 ones, so that 0 is a block of one 1. A vector is separated by single 0s: 1…1 0 1…1 0 …'},
 {q:'A Turing machine halts in a state that is NOT final. The result is:',o:['The number of 1s on the tape','0','Undefined (⊥)','Whatever is under the head'],a:2,e:'Final state: result = number of 1s (consecutive or not). Halting in a non-final state, or not halting, gives ⊥.'},
 {q:'In the TM model of the course, where does the head start?',o:['On the first non-blank symbol (left end of the input)','On the rightmost 1','On the first blank to the left','At the middle of the input'],a:0,e:'The input is placed on the tape, padded with blanks, and the head is over the first 1 with the machine in its initial state.'},
 {q:'Which pairs of models are equivalent in computing power?',o:['While programs and Turing machines','Only multi-tape and one-tape Turing machines','Only models with the same cost','None, each model computes different functions'],a:0,e:'Every Turing-computable function is while-computable and conversely (each simulates the other). All the usual models are equivalent.'},
 {q:'Why is the Church–Turing statement a thesis and not a theorem?',o:['Nobody has found a proof yet but it is surely provable','"Effectively calculable" is not a precise mathematical notion','It was proved false for some models','It only holds for Turing machines'],a:1,e:'"Algorithm / effective procedure" has no formal definition in a theory from which a proof could be extracted.'},
 {q:'The code of a program is built by:',o:['Concatenating the 8-bit ASCII codes of its symbols','Counting its statements','Hashing its variables','Using its semantic function'],a:0,e:'cod(P) is the natural number whose binary expansion is the concatenation of the 8-bit codes of all characters of P (newlines and spaces included).'},
 {q:'Which statement about <code>decod(cod(P))</code> and <code>cod(decod(n))</code> is right?',o:['Both are always equal to their argument','decod(cod(P)) = P always; cod(decod(n)) = n only if n codes a program','cod(decod(n)) = n always; decod(cod(P)) = P only sometimes','Neither can be computed'],a:1,e:'cod is one-to-one but not onto: numbers like 0 code no program, and decod returns the fixed program Q for them, so cod(decod(0)) = cod(Q) ≠ 0.'},
 {q:'How many different while programs compute a given computable function?',o:['Exactly one','Exactly two','Infinitely many','As many as variables it uses'],a:2,e:'Adding a harmless instruction such as X2 := 0 at the end gives a new program with the same semantic function, infinitely often.'},
 {q:'The universal function Φ(e, x1,…,xj) = φ_e^(j)(x1,…,xj) is:',o:['Not computable, it would solve the halting problem','Computable: decode e, then simulate the program on the inputs','Computable only for j = 1','Total'],a:1,e:'Universality Theorem: obtain P = decod(e), simulate P on the inputs, return the result. It is what a compiler or interpreter does. It is not total: φ_e may be undefined.'},
 {q:'What happens when the macro Z := U(X, Y) is executed and φ_X(Y) is undefined?',o:['Z gets 0','The program stops with an error','The program is stuck forever in the macro','Z gets X'],a:2,e:'The macro simulates decod(X) on input Y; if that computation never halts, neither does the macro.'},
 {q:'The Parametrization (s-m-n) Theorem says that s_n^m is:',o:['A total computable function giving the code of the program with m inputs fixed','A partial function, undefined if φ_e is undefined','Not computable in general','The identity function'],a:0,e:'There is a total computable s_n^m with φ_{s(e,y1..ym)}^(n)(x1..xn) = φ_e^(m+n)(y1..ym, x1..xn). It only manipulates the text (code) of the program.'},
 {q:'To fix m inputs of P and keep n free, the new program first:',o:['Copies X1…Xn to X(m+1)…X(m+n), then assigns the constants to X1…Xm, then runs P','Runs P and then assigns the constants','Replaces every variable of P by a constant','Deletes the first m statements of P'],a:0,e:'Copy the free inputs upwards (starting with Xn so none is overwritten), put C1…Cm in X1…Xm, then run P.'}];

/* ---------- random generators ---------- */
/* ---------- Unsolvability / Fundamental results extras ---------- */
const sx=(m,n,a)=>`s<sup>${m}</sup><sub>${n}</sub>(${a})`;
const PQ0='We consider <i>e</i> such that ';
const parQ=(f,fs,g,gs)=>PQ0+'φ<sub>e</sub>'+f+' = '+fs+' (that is, <i>e</i> is the number that encodes a while program whose semantic function is '+fs.replace(/^/,'f'+f+' = ')+'). Applying the <b>parametrization theorem</b>, which of the following would be a number <i>a</i> encoding a while program with semantic function <b>g'+g+' = '+gs+'</b> (φ<sub>a</sub>'+g+' = '+gs+')?';
const parE=(m,n,c)=>'The superscript <b>m = '+m+'</b> is the number of variables fixed to constants, the subscript <b>n = '+n+'</b> the number that stay free. The first argument of s is the code <i>e</i> of the program we parametrize; the second is the value the fixed variable takes: <b>'+c+'</b>.';
B.c_par=[
 {q:parQ('(X,Y)','3X − 2Y','(Y)','6 − 2Y'),o:[sx(1,1,'e, 6'),sx(1,1,'e, 3'),sx(1,1,'e, 2'),'s<sup>6</sup><sub>e</sub>(2, Y)'],a:2,e:parE(1,1,'3X = 6, so X = 2')},
 {q:parQ('(X,Y)','2X · Y','(Y)','10 · Y'),o:[sx(1,1,'e, 10'),sx(1,1,'e, 5'),sx(1,1,'e, 1'),'s<sup>6</sup><sub>e</sub>(5, Y)'],a:1,e:parE(1,1,'2X = 10, so X = 5')},
 {q:PQ0+'φ<sub>e</sub>(X,Y) = 1 if Y>X and φ<sub>e</sub>(X,Y) = 0 if Y≤X. Applying the parametrization theorem, which of the following would be a number <i>a</i> encoding a program with semantic function <b>g(Y) = 1 if Y>3 and g(Y) = 0 if Y≤3</b>?',o:[sx(1,1,'e, 3'),'s<sup>1</sup><sub>e</sub>(Y, 3)',sx(1,1,'Y, Y'),'s<sup>3</sup><sub>e</sub>(X, Y)'],a:0,e:parE(1,1,'X = 3')},
 {q:PQ0+'φ<sub>e</sub>(X,Y,Z) = Y if X>0 and φ<sub>e</sub>(X,Y,Z) = Z if X=0. Applying the parametrization theorem, which of the following would be a number <i>a</i> encoding a program with semantic function <b>g(Y,Z) = Y</b>?',o:[sx(1,2,'e, 0'),sx(2,1,'e, 1'),sx(2,1,'e, Y'),sx(1,2,'e, 1')],a:3,e:parE(1,2,'X = 1 makes the test X>0 true, so the program returns Y')}];
(function(){const R=n=>Math.floor(Math.random()*n),pk=a=>a[R(a.length)],sh=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=R(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
 const uniq=(arr,ok)=>{const s=new Set(),o=[];for(const x of arr){if(!s.has(x[0])){s.add(x[0]);o.push(x)}}return o};
 function parGen(){const t=R(5);let q,opts,c=2+R(3);
  const co=(k)=>k==1?'':k;
  if(t<=1){const a=2+R(3),b=1+R(3),plus=t==0;if(a==c||a*c==c||a*c==a)return parGen();const f=`${a}X ${plus?'+':'−'} ${co(b)}Y`,g=`${a*c} ${plus?'+':'−'} ${co(b)}Y`;
   q=parQ('(X,Y)',f,'(Y)',g);opts=[[c,1],[a*c,0],[a,0]];if(new Set([c,a*c,a]).size<3)return parGen();
   return{q,o:sh([sx(1,1,'e, '+c),sx(1,1,'e, '+a*c),sx(1,1,'e, '+a),'s<sup>'+a*c+'</sup><sub>e</sub>('+c+', Y)']),a:null,ans:sx(1,1,'e, '+c),e:parE(1,1,`${a}X = ${a*c}, so X = ${c}`)}}
  if(t==2){const a=2+R(3);if(a==c||a*c==c||a*c==a)return parGen();return{q:parQ('(X,Y)',`${a}X · Y`,'(Y)',`${a*c} · Y`),o:sh([sx(1,1,'e, '+c),sx(1,1,'e, '+a*c),sx(1,1,'e, '+a),'s<sup>1</sup><sub>e</sub>('+c+', Y)']),ans:sx(1,1,'e, '+c),e:parE(1,1,`${a}X = ${a*c}, so X = ${c}`)}}
  if(t==3){const c3=1+R(5);return{q:PQ0+`φ<sub>e</sub>(X,Y) = 1 if Y>X and φ<sub>e</sub>(X,Y) = 0 if Y≤X. Applying the parametrization theorem, which of the following would be a number <i>a</i> encoding a program with semantic function <b>g(Y) = 1 if Y>${c3} and g(Y) = 0 if Y≤${c3}</b>?`,o:sh([sx(1,1,'e, '+c3),sx(1,1,'e, '+(c3+1)),sx(1,1,'Y, '+c3),'s<sup>'+c3+'</sup><sub>e</sub>(X, Y)']),ans:sx(1,1,'e, '+c3),e:parE(1,1,'X = '+c3)}}
  const first=R(2)==0;return{q:PQ0+`φ<sub>e</sub>(X,Y,Z) = Y if X>0 and φ<sub>e</sub>(X,Y,Z) = Z if X=0. Applying the parametrization theorem, which of the following would be a number <i>a</i> encoding a program with semantic function <b>g(Y,Z) = ${first?'Y':'Z'}</b>?`,o:sh([sx(1,2,'e, '+(first?1:0)),sx(1,2,'e, '+(first?0:1)),sx(2,1,'e, '+(first?1:0)),sx(1,1,'e, '+(first?1:0))]),ans:sx(1,2,'e, '+(first?1:0)),e:parE(1,2,first?'X = 1 makes X>0 true, so the program returns Y':'X = 0 makes X=0 true, so the program returns Z')}}
 window.__parGen=()=>{const d=parGen();d.a=d.o.indexOf(d.ans);return d};
})();
const RW=(a,b)=>'Witnesses — has the property: <code>'+a+'</code> · does not have it: <code>'+b+'</code>.';
const RS=(a,b)=>'Both programs compute the same function, but the property differs: <code>'+a+'</code> vs <code>'+b+'</code>. So it is <b>not</b> semantic.';
const RO=['Semantic and non-trivial: undecidable (Rice’s Theorem)','Not a semantic property: Rice’s Theorem cannot be applied (it depends on the code)','Semantic but trivial: decidable (it is always true or always false)'];
B.c_rice=[
 {p:'The program halts on every input.',a:0,e:'Only the computed function matters (total or not). '+RW('begin X1:=0 end','begin while X1=X1 do X1:=succ(X1) end')},
 {p:'The program returns 0 for at least one input.',a:0,e:RW('begin X1:=0 end','begin X1:=1 end')},
 {p:'The program returns 2 for at least one input.',a:0,e:RW('begin X1:=2 end','begin X1:=1 end')+' (This is the example of the “how to” notes.)'},
 {p:'The program always returns the same value.',a:0,e:RW('begin X1:=0 end','begin end (computes the identity)')},
 {p:'The program computes the identity function.',a:0,e:RW('begin end','begin X1:=0 end')},
 {p:'The program halts on input 3.',a:0,e:RW('begin X1:=0 end','a loop that never ends')},
 {p:'The program computes a function that is defined for infinitely many inputs.',a:0,e:RW('begin X1:=0 end','a program that never halts')},
 {p:'The program returns an even number on every input where it halts.',a:0,e:RW('begin X1:=0 end','begin X1:=1 end')},
 {p:'The program computes the same function as a fixed program P0.',a:0,e:'It depends only on φ, and it holds for P0 and not for programs computing other functions: semantic and non-trivial.'},
 {p:'The program never halts on any input.',a:0,e:RW('a loop that never ends','begin X1:=0 end')},
 {p:'The program computes a function φ with φ(5) = 7.',a:0,e:RW('begin X1:=7 end','begin X1:=0 end')},
 {p:'The program has an even number of lines.',a:1,e:RS('begin X2:=0; X1:=0 end (even)','begin X1:=0 end (odd)')+' Both compute φ(x)=0.'},
 {p:'The program uses the variable X5.',a:1,e:RS('begin X5:=0; X1:=0 end','begin X1:=0 end')},
 {p:'The program contains no pred instruction.',a:1,e:RS('begin X1:=0 end','begin X1:=0; X2:=pred(X2) end')+' Both compute φ(x)=0.'},
 {p:'The program has at most 10 lines.',a:1,e:'Adding useless lines to a short program gives a longer program with the same function, so the property is not semantic.'},
 {p:'The program contains a while loop.',a:1,e:RS('begin X1:=0; while X1≠X1 do X1:=succ(X1) end','begin X1:=0 end')},
 {p:'The code number of the program (its cod) is even.',a:1,e:'Equivalent programs can have different codes (add a dead statement): the property depends on the text, not on φ.'},
 {p:'The program contains the statement X1:=succ(X1) at least twice.',a:1,e:'It is a syntactic property: an equivalent program can avoid it.'},
 {p:'The program computes a function of one argument.',a:2,e:'Every program computes a unary function (semantic function of arity 1): the property always holds, so it is trivial and decidable (answer “yes”).'},
 {p:'The program computes a computable function.',a:2,e:'Every program computes a computable function by definition: trivially true, hence decidable.'},
 {p:'The program computes a function that is not computable.',a:2,e:'No program does: always false, so trivial and decidable (answer “no”).'},
 {p:'φ<sub>P</sub>(x) = φ<sub>P</sub>(x) for every x.',a:2,e:'Always true: trivial.'},
 {p:'The program computes a function that is either defined or undefined at 0.',a:2,e:'Every function is one or the other: trivial.'}];
const RDQ='To prove that the following problem is unsolvable by <b>reduction from the Halting Problem</b>, given a code <i>c</i> and an input <i>k</i> we must build a program P<sub>c,k</sub> that has the property if and only if program <i>c</i> halts on input <i>k</i>. Problem: ';
const RDE=(a,b)=>'If <i>c</i> halts on <i>k</i>: '+a+'. If it does not: '+b+'. So an algorithm for the problem would solve the Halting Problem, a contradiction.';
B.c_red=[
 {q:RDQ+'<b>“P returns 2 for at least one input.”</b> Which program works?',o:['<code>X1:=2</code>','<code>X1:=U(c,k); X1:=2</code>','<code>X1:=U(c,k)</code>','<code>X1:=U(X1,k); X1:=2</code>'],a:1,e:RDE('it returns 2 for every input','it returns nothing for any input')+' <code>X1:=2</code> always returns 2 (no link with c and k); <code>X1:=U(c,k)</code> returns whatever c returns.'},
 {q:RDQ+'<b>“P halts on every input”</b> (Totality Problem). Which program works?',o:['<code>X1:=U(c,k)</code>','<code>X1:=U(c,X1)</code>','<code>X1:=0</code>','<code>while X1=X1 do X1:=succ(X1)</code>'],a:0,e:RDE('it halts on every input','it halts on none')+' In <code>U(c,k)</code> both c and k are constants, so the program does not depend on its input.'},
 {q:RDQ+'<b>“P returns 0 for at least one input.”</b> Which program works?',o:['<code>X1:=0</code>','<code>X1:=U(c,k); X1:=0</code>','<code>X1:=U(c,k)</code>','<code>X1:=U(c,k); X1:=1</code>'],a:1,e:RDE('it returns 0 for every input','it returns nothing')},
 {q:RDQ+'<b>“P computes the constant function 7.”</b> Which program works?',o:['<code>X1:=7</code>','<code>X2:=U(c,k); X1:=7</code>','<code>X1:=U(c,k)</code>','<code>X2:=U(c,k); X1:=X1</code>'],a:1,e:RDE('it computes the constant function 7','it computes the nowhere defined function, which is not the constant 7')},
 {q:RDQ+'<b>“P halts on input 0.”</b> Which program works?',o:['<code>X1:=U(c,0)</code>','<code>X2:=U(c,k); X1:=0</code>','<code>X1:=0</code>','<code>X1:=U(X1,k)</code>'],a:1,e:RDE('it halts on every input, in particular on 0','it halts on none')},
 {q:'<b>Rice’s Theorem.</b> S is a non-trivial semantic property. N is a program that halts on no input and does <b>not</b> have S; Q has S. Which program, built from c and k, has S if and only if <i>c</i> halts on <i>k</i>?',o:['<code>X2:=U(c,k); X2:=0; Q</code>','<code>Q; X2:=U(c,k)</code>','<code>X2:=U(c,k); Q</code>','<code>Q</code>'],a:0,e:'If c halts on k the program behaves like Q (it has S); otherwise it never halts (it behaves like N, no S). The reset <code>X2:=0</code> makes sure Q starts with the variables it expects. <code>Q</code> alone does not depend on c and k.'}];
B.c_uns=[
 {q:'What is a <b>decision problem</b>?',o:['A question with a yes/no answer that depends on some input parameters','Any problem solved by a loop','A function from naturals to naturals','A problem with a unique solution'],a:0,e:'Coding the inputs as natural numbers turns it into a function returning 0 (no) or 1 (yes): its characteristic function.'},
 {q:'What is the <b>characteristic function</b> of a decision problem?',o:['The function that returns 1 when the answer is yes and 0 when it is no','The function that computes the input','The function that halts','The inverse of the problem'],a:0,e:'A problem is solvable exactly when its characteristic function is computable.'},
 {q:'Which of these problems is <b>decidable</b>?',o:['Is a propositional formula a tautology?','Is a predicate logic formula valid?','Does a program halt on a given input?','Does a program halt on every input?'],a:0,e:'Truth tables decide propositional logic. Validity in predicate logic, halting and totality are all undecidable.'},
 {q:'Which of these problems is <b>undecidable</b>?',o:['Is a first-order formula valid?','Is a number prime?','Is a program syntactically correct?','Is a propositional formula satisfiable?'],a:0,e:'Entscheidungsproblem: no algorithm decides validity of first-order formulas (it can be shown with the Halting Problem). Resolution only gives a semi-decision.'},
 {q:'What did Hilbert and Ackermann ask for in 1928 (Entscheidungsproblem)?',o:['An algorithm deciding whether a first-order statement is valid','A proof that arithmetic is complete','A faster sorting algorithm','A model of computation'],a:0,e:'It was shown that no such algorithm exists (Church and Turing, 1936).'},
 {q:'What is the <b>Halting Problem</b> for while programs?',o:['Decide whether a given program returns a value for a given input','Decide whether a program has a loop','Decide whether two programs are equal','Decide whether a program is correct'],a:0,e:'Input: a code p and an input a. Output: yes if program p halts on a.'},
 {q:'In the proof that the Halting Problem is unsolvable, which technique is used?',o:['Proof by contradiction (a self-referential program)','Induction on program length','Exhaustive search','Truth tables'],a:0,e:'Assume a macro H(p,a) decides halting and build a program that does the opposite of what H predicts about itself.'},
 {q:'The program built in the proof is <code>X2:=H(X1,X1); if X2=0 then X1:=0 else while X1=X1 do X1:=succ(X1)</code>. If it has code c and receives c, and H(c,c)=0, what happens?',o:['It halts, but H(c,c) should be 1: contradiction','It loops forever, which agrees with H','It returns 1','It is not a valid program'],a:0,e:'H(c,c)=0 says “c does not halt on c”, but then the program halts and returns 0.'},
 {q:'Same program, but H(c,c)=1. What happens?',o:['It enters an infinite loop, but H(c,c) should be 0: contradiction','It halts, which agrees with H','It returns 0','H is not defined'],a:0,e:'H(c,c)=1 says “c halts on c”, but the else branch loops forever.'},
 {q:'Why is the program of the proof a valid while program?',o:['H is a macro, so it expands into a normal while program','It has no loops','It does not use variables','Every text is a valid program'],a:0,e:'Macros are shorthand for basic statements: the program has a code, so it can be fed with its own code.'},
 {q:'What does it mean that problem P is <b>reducible</b> to P′ (P ≤ P′)?',o:['From an algorithm solving P′ we can build an algorithm that solves P','P′ is easier than P','P and P′ have the same answer','P is a special case of P′ with fewer inputs'],a:0,e:'P is not harder than P′.'},
 {q:'We know that P is unsolvable and P ≤ P′. What follows?',o:['P′ is unsolvable too','P′ is solvable','Nothing can be said','P is solvable'],a:0,e:'If P′ had an algorithm, P would have one too.'},
 {q:'To show that a new problem is unsolvable by reduction, we reduce…',o:['the Halting Problem to the new problem','the new problem to the Halting Problem','the new problem to itself','a solvable problem to the new one'],a:0,e:'Halting ≤ new problem: the new problem is at least as hard.'},
 {q:'Common mistake: to show that problem P′ is unsolvable we reduce P′ to the Halting Problem. Is that correct?',o:['No: that only shows P′ is not harder than Halting','Yes, it is the usual method','Yes, but only for semantic properties','Only for totality'],a:0,e:'The direction matters: a known unsolvable problem must be reduced <b>to</b> the new one.'},
 {q:'What is the <b>Totality Problem</b>?',o:['Decide whether a program halts on every input','Decide whether a program uses all variables','Decide whether two programs are total','Decide whether a program halts on input 0'],a:0,e:'Equivalently: is the semantic function computed by the program total? It is unsolvable.'},
 {q:'In the reduction of Halting to Totality, why does <code>X1:=U(c,k)</code> work?',o:['It halts on every input iff c halts on k, because it ignores its input','It is always total','It never halts','It depends on the input'],a:0,e:'c and k are constants, so the program halts on all inputs or on none. The code d is obtained with the Parametrization Theorem.'},
 {q:'Which theorem is used to compute the code d of the program built from c and k?',o:['The Parametrization (s-m-n) Theorem','Rice’s Theorem','The Church–Turing thesis','The Universality Theorem'],a:0,e:'d = s(code, c, k) is a total computable function of c and k.'},
 {q:'What is a <b>semantic property</b> of programs?',o:['A property that depends only on the semantic function the program computes','A property of the program text','A property of the program length','A property that is always true'],a:0,e:'If two programs compute the same function, either both have the property or none does.'},
 {q:'How do you prove that a property is <b>not</b> semantic?',o:['Find two programs with the same semantic function, one with the property and one without','Show that it is undecidable','Show that no program has it','Show that all programs have it'],a:0,e:'Example: “has an even number of lines”: <code>begin X2:=0; X1:=0 end</code> and <code>begin X1:=0 end</code> both compute φ(x)=0.'},
 {q:'When is a semantic property <b>non-trivial</b>?',o:['It holds for at least one program and fails for at least one other','It holds for all programs','It holds for no program','It is easy to check'],a:0,e:'To prove it, write a program P1 that has the property and a program P2 that does not.'},
 {q:'<b>Rice’s Theorem</b> says that…',o:['deciding a non-trivial semantic property of programs is undecidable','all properties of programs are decidable','the Halting Problem is decidable','every semantic property is trivial'],a:0,e:'Two checks are enough: the property is semantic and it is non-trivial.'},
 {q:'Can Rice’s Theorem be used to prove that “the program has no pred instructions” is undecidable?',o:['No: the property is not semantic','Yes: it is semantic and non-trivial','Yes: it is trivial','No: Rice’s Theorem only covers totality'],a:0,e:'Rice needs a semantic property. For others use a direct reduction (or note that syntactic properties are often decidable).'},
 {q:'A property holds for <b>all</b> programs. Is it decidable?',o:['Yes: the algorithm always answers “yes”','No, by Rice’s Theorem','Only if it is semantic','Only for arity 1'],a:0,e:'Trivial properties are decidable.'},
 {q:'Which technique is the fastest to show that “P returns 2 for at least one input” is unsolvable?',o:['Rice’s Theorem (semantic, with <code>X1:=2</code> and <code>X1:=1</code> as witnesses)','Truth tables','Diagonalization of the programs list','Counting lines'],a:0,e:'The property depends only on the values returned; <code>begin X1:=2 end</code> has it, <code>begin X1:=1 end</code> does not.'},
 {q:'In the proof of Rice’s Theorem, why is the program <code>X2:=U(c,k); X2:=0; Q</code> useful?',o:['It computes the same function as Q if c halts on k and the nowhere defined function otherwise','It always halts','It decides S','It is independent of c and k'],a:0,e:'So R(d) (the supposed decider for S) would answer the Halting Problem.'},
 {q:'Which ingredients do the unsolvability proofs use about real computers?',o:['Coding of programs and a universal interpreter','Only memory size','Only clock speed','Parallelism'],a:0,e:'Binary code, emulators, virtual machines and interpreters are all coding + universality, so the results transfer to real languages.'},
 {q:'Why is the <b>perfect antivirus</b> impossible?',o:['A program can ask the antivirus about itself and then do the opposite (Cohen, 1987)','Viruses change too fast','Antiviruses are too slow','It needs infinite memory'],a:0,e:'Same self-reference as the Halting Problem: if AV says “virus” the program behaves nicely; if AV says “harmless” it does damage.'},
 {q:'Which problem about context-free grammars is undecidable?',o:['Whether a CFG is ambiguous','Whether a CFG generates the empty language','Whether a CFG has an unused symbol','Whether a word is generated by a CFG'],a:0,e:'Ambiguity, equivalence, universality and regularity of CFGs are undecidable (Post Correspondence Problem). Emptiness and membership are decidable.'},
 {q:'Which statement about logic is correct?',o:['Propositional tautology is decidable; predicate-logic validity is undecidable','Both are decidable','Both are undecidable','Only propositional logic is undecidable'],a:0,e:'For a program p and input a one can write a formula H<sub>p,a</sub> valid iff p halts on a: Halting ≤ validity.'},
 {q:'By the Church–Turing thesis, if a problem is unsolvable with while programs…',o:['it is unsolvable with any (reasonable) model of computation','a stronger model may solve it','it is solvable on real computers','it becomes solvable with more memory'],a:0,e:'All known models are equivalent.'},
 {q:'What is the Universality macro U(e, a<sub>1</sub>,…,a<sub>n</sub>)?',o:['It leaves in X the output of the program of code e applied to (a<sub>1</sub>,…,a<sub>n</sub>)','It leaves in X the code of a program','It runs the universal program on e only','It halts always'],a:0,e:'It is how a program can run another program given as data.'}];

const rvar=()=>pk(['X','Y','Z']),rat=()=>{const a=rvar();return Math.random()<.25?pk(['2','3',rvar()]):a};
