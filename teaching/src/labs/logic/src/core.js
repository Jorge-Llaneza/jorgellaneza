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
