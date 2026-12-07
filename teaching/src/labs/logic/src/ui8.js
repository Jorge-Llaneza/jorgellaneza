/* ===== third batch: boost the smaller banks + new puzzle stories ===== */
(function(){
const L=a=>a.join('\n');
const add=(k,items)=>{(B[k]=B[k]||[]).push(...items)};
let sd=777;const R=n=>{sd=(sd*1103515245+12345)&0x7fffffff;return(sd>>8)%n};const pk=a=>a[R(a.length)];
/* puzzles: stories (A,B,C = innocent) */
const ST=[
 {t:'A: “B is guilty” · B: “A and C are innocent” · C: “A is guilty”',f:['¬B','A∧C','¬A']},
 {t:'A: “B or C is innocent” · B: “A is guilty” · C: “A and B are innocent”',f:['B∨C','¬A','A∧B']},
 {t:'A: “if B is guilty, so is C” · B: “C is innocent” · C: “A or B is guilty”',f:['¬B→¬C','C','¬A∨¬B']},
 {t:'A: “B and C are both innocent or both guilty” · B: “C is guilty” · C: “A is innocent”',f:['B↔C','¬C','A']},
 {t:'A: “one of A and B is guilty” · B: “A is innocent and C is guilty” · C: “B is guilty”',f:['¬A∨¬B','A∧¬C','¬B']},
 {t:'A: “if C is innocent, B is too” · B: “A is guilty and C is innocent” · C: “not both A and B are innocent”',f:['C→B','¬A∧C','¬(A∧B)']}];
window.PUZST=ST;const PQ=['Can all three statements be true? Who is guilty?','All three innocent: who is lying?','Innocent tell the truth, guilty lie: who is guilty?'];
add('puz',ST.flatMap((_,s)=>[0,1,2].map(k=>[k,s])));
window.PZW={};const oPS=PS.slice();
const swap=d=>{if(d&&d.length>1){PS.splice(0,3,...ST[d[1]].f)}};
const unswap=()=>{PS.splice(0,3,...oPS)};window.PZW={swap,unswap};
const oEx=exH;
exH=function(e){if(e.c=='puz'&&e.d.length>1){swap(e.d);let h;try{h=oEx(e)}finally{unswap()}
 return h.replace(/<b>A: "B did it[^]*?<\/b><br>[^<]*/,'<b>'+ST[e.d[1]].t+'</b><br>'+PQ[e.d[0]])}return oEx(e)};
const oJ=judge;
judge=function(e,a){if(e.c=='puz'&&e.d.length>1){swap(e.d);try{return oJ(e,a)}finally{unswap()}}return oJ(e,a)};
/* more formalization */
add('formal',[
 ['I will go to the party unless I have to work. (p: party, q: work)','¬q→p'],
 ['If the engine is hot and the oil is low, the light turns on. (p: hot, q: low oil, r: light)','p∧q→r'],
 ['The test passes only if both the input is valid and the code is correct. (p: pass, q: valid, r: correct)','p→q∧r'],
 ['Either it is a cat or it is a dog, never both. (p: cat, q: dog)','¬(p↔q)'],
 ['If you do not pay, you do not get in. (p: pay, q: in)','¬p→¬q'],
 ['I am happy exactly when I sleep well. (p: happy, q: sleep)','p↔q'],
 ['Not both the server and the backup are down. (p: server, q: backup)','¬(p∧q)'],
 ['It is false that either I win or I draw. (p: win, q: draw)','¬(p∨q)'],
 ['If I study, then I pass if the exam is fair. (p: study, q: pass, r: fair)','p→(r→q)'],
 ['I get the job if I am qualified and I interview well. (p: job, q: qualified, r: interview)','q∧r→p'],
 ['The door opens only when the code is right or the master key is used. (p: opens, q: code, r: key)','p→q∨r'],
 ['If it does not rain, I walk; if it rains, I take the bus. (p: rain, q: walk, r: bus)','(¬p→q)∧(p→r)']]);
/* more CNF/normal-form trainers */
const gf=(d,V,O)=>{const g=d=>{if(d==0||(d<3&&R(4)==0))return pk(V);const o=pk(O);if(o=='¬')return'¬'+g(d-1);return'('+g(d-1)+o+g(d-1)+')'};return g(d)};
const cn=[];while(cn.length<12){const f=gf(3,['p','q','r'],['∧','∨','→','↔','¬']);if(f.length>=9&&f.length<=22&&!B.cnfi.includes(f)&&!cn.includes(f))cn.push(f)}
add('cnfi',cn);
const PRE=['∀X∃Y','∃X∀Y','∀X∀Y','∃X∃Y','¬∀X∃Y','¬∃X∀Y','∀X¬∃Y','∃X¬∀Y'],KER=['(p(X,Y)→q(X))','(p(X)∨¬q(X,Y))','(p(X)↔q(Y))','(p(X,Y)∧q(Y,X))→r(X)','¬(p(X)∧q(Y))'];
const sn=[];while(sn.length<14){const f=pk(PRE)+pk(KER);if(!B.nfi.includes(f)&&!sn.includes(f))sn.push(f)}
add('nfi',sn);add('snf',sn.slice(0,6).map(f=>f));
add('pres',[
 ['Even numbers',['∀X(even(X)→¬odd(X))','even(two)'],'¬odd(two)'],
 ['Chain',['∀X(a(X)→b(X))','∀X(b(X)→c(X))','∀X(c(X)→d(X))','a(k)'],'d(k)'],
 ['Existence',['∃X(p(X)∧q(X))'],'∃X p(X)'],
 ['Existence (bad)',['∃X p(X)','∃X q(X)'],'∃X(p(X)∧q(X))'],
 ['All and some',['∀X p(X)','∃X q(X)'],'∃X(p(X)∧q(X))'],
 ['Contrapositive',['∀X(p(X)→q(X))','¬q(a)'],'¬p(a)'],
 ['Symmetric',['∀X∀Y(friend(X,Y)→friend(Y,X))','friend(ann,bob)'],'friend(bob,ann)'],
 ['Parents',['∀X∀Y(parent(X,Y)→anc(X,Y))','∀X∀Y∀Z(parent(X,Y)∧anc(Y,Z)→anc(X,Z))','parent(a,b)','parent(b,c)'],'anc(a,c)'],
 ['Negated universal',['¬∀X p(X)'],'∃X ¬p(X)'],
 ['Negated existential',['¬∃X p(X)'],'∀X ¬p(X)'],
 ['Disjunctive',['∀X(p(X)∨q(X))','∀X ¬p(X)'],'∀X q(X)'],
 ['Equality-like',['∀X r(X,X)','∀X∀Y(r(X,Y)→r(Y,X))'],'∃X∃Y r(X,Y)']]);
/* computability extras */
add('c_trace',[
 {p:L(['begin','  X2:=X1;','  X1:=pred(X2);','  X3:=succ(X1)','end']),a:[4,0,0]},
 {p:L(['begin','  X3:=0;','  while X3≠X1 do','  begin','    X2:=X2+2;','    X3:=succ(X3)','  end','end']),a:[2,1,0]},
 {p:L(['begin','  while X2≠0 do','  begin','    X1:=succ(X1);','    X2:=pred(X2)','  end','end']),a:[3,4]},
 {p:L(['begin','  X2:=X1;','  X1:=X3;','  X3:=X2','end']),a:[5,0,2]},
 {p:L(['begin','  X3:=0;','  while X3≠X2 do','  begin','    X1:=X1+X1;','    X3:=succ(X3)','  end','end']),a:[3,2,0]},
 {p:L(['begin','  X2:=0;','  while X2≠X1 do','  begin','    X3:=succ(X3);','    X2:=succ(X2)','  end;','  X1:=0','end']),a:[3,0,0]},
 {p:L(['begin','  X1:=pred(X1);','  X1:=pred(X1);','  X1:=pred(X1)','end']),a:[2]},
 {p:L(['begin','  X3:=succ(0);','  while X1≠0 do','  begin','    X3:=X3+X3;','    X1:=pred(X1)','  end;','  X2:=X3','end']),a:[3,0,0]},
 {p:L(['begin','  X2:=succ(X2);','  X2:=succ(X2);','  X1:=X1+X2','end']),a:[1,0]},
 {p:L(['begin','  X3:=X1;','  while X3≠X2 do','    X3:=pred(X3)','end']),a:[2,2,0]}]);
add('c_smn',[
 {p:L(['begin','  X1:=X1*X2','end']),m:1,C:[2],x:[9]},
 {p:L(['begin','  X1:=X1+X2','end']),m:1,C:[0],x:[6]},
 {p:L(['begin','  X1:=X2∸X1','end']),m:1,C:[5],x:[3]},
 {p:L(['begin','  X1:=X1*X2+X3','end']),m:2,C:[2,3],x:[4]},
 {p:L(['begin','  X1:=X1+X2+X3','end']),m:2,C:[5,5],x:[0]},
 {p:L(['begin','  X1:=X1*X1','end']),m:1,C:[7],x:[1]},
 {p:L(['begin','  X1:=X1*X2*X3','end']),m:1,C:[3],x:[2,5]},
 {p:L(['begin','  X1:=X1+X1+X2','end']),m:1,C:[4],x:[1]},
 {p:L(['begin','  X1:=X1∸X2∸X3','end']),m:1,C:[10],x:[3,2]},
 {p:L(['begin','  X3:=0;','  while X2≠X3 do','  begin','    X1:=succ(X1);','    X3:=succ(X3)','  end','end']),m:1,C:[1],x:[1]}]);
add('c_tmd',[
 {t:'f(x) = x + 4',f:x=>x+4,ins:[[0],[1],[3]],ref:L(['(q0, 1, 1, L, q1)','(q1, 0, 1, L, q2)','(q2, 0, 1, L, q3)','(q3, 0, 1, H, qf)','final: qf']),hint:'Add three 1s to the left of the input.'},
 {t:'f(x, y) = x + 1',f:(x,y)=>x+1,ins:[[0,0],[2,1],[3,4],[0,5]],ref:L(['(q0, 1, 1, R, q1)','(q1, 1, 1, R, q1)','(q1, 0, 0, R, q2)','(q2, 1, 0, R, q2)','final: q2']),hint:'Keep the first block (x+1 ones) and erase the second block.'},
 {t:'f(x) = x ∸ 3',f:x=>Math.max(0,x-3),ins:[[0],[2],[3],[6]],ref:L(['(q0, 1, 0, R, q1)','(q1, 1, 0, R, q2)','(q2, 1, 0, R, q3)','(q3, 1, 0, R, q4)','final: q1, q2, q3, q4']),hint:'Erase four 1s at most.'.replace('four','up to four')},
 {t:'f(x, y) = y + 1',f:(x,y)=>y+1,ins:[[0,0],[2,1],[3,4],[0,5]],ref:L(['(q0, 1, 0, R, q0)','(q0, 0, 0, R, q1)','(q1, 1, 1, H, q2)','final: q2']),hint:'Erase the first block, skip the separator, and leave the second block alone (y+1 ones).'}]);
add('c_wpd',[
 {t:'Z := 2·X + 1',in:['X'],f:x=>2*x+1,allow:['asg','add'],ins:[[0],[1],[4]],ref:L(['begin','  Z:=X+X;','  Z:=succ(Z)','end'])},
 {t:'Z := X + Y + 2',in:['X','Y'],f:(x,y)=>x+y+2,allow:['asg','add'],ins:[[0,0],[3,4],[5,0]],ref:L(['begin','  Z:=X+Y;','  Z:=succ(Z);','  Z:=succ(Z)','end'])},
 {t:'Z := X + 1 if X is even, X otherwise',in:['X'],f:x=>x%2==0?x+1:x,allow:null,ins:[[0],[1],[4],[7]],ref:L(['begin','  if (X mod 2)=0 then Z:=succ(X) else Z:=X','end'])},
 {t:'Z := X · Y + 1',in:['X','Y'],f:(x,y)=>x*y+1,allow:null,ins:[[0,0],[3,4],[5,0]],ref:L(['begin','  Z:=X*Y;','  Z:=succ(Z)','end'])},
 {t:'Z := 1 if X is even, otherwise Z := 0',in:['X'],f:x=>x%2==0?1:0,allow:null,ins:[[0],[1],[4],[7]],ref:L(['begin','  if (X mod 2)=0 then Z:=1 else Z:=0','end'])},
 {t:'Z := 1 if X < Y, otherwise Z := 0',in:['X','Y'],f:(x,y)=>x<y?1:0,allow:null,ins:[[0,0],[3,4],[5,2],[6,6]],ref:L(['begin','  if X<Y then Z:=1 else Z:=0','end'])},
 {t:'Z := X ∸ 1',in:['X'],f:x=>Math.max(0,x-1),allow:[],ins:[[0],[1],[5]],ref:L(['begin','  Z:=pred(X)','end']),note:'Only basic statements.'},
 {t:'Z := (X + Y) div 2',in:['X','Y'],f:(x,y)=>Math.floor((x+y)/2),allow:null,ins:[[0,0],[3,4],[5,2],[6,6]],ref:L(['begin','  Z:=(X+Y) div 2','end'])}]);
})();
