/* ===== fourth batch: smallest banks ===== */
(function(){
const L=a=>a.join('\n');
const add=(k,items)=>{(B[k]=B[k]||[]).push(...items)};
const n0=PUZST.length;
PUZST.push(
 {t:'A: “C is guilty” · B: “A is innocent or C is innocent” · C: “B is guilty”',f:['¬C','A∨C','¬B']},
 {t:'A: “B is innocent” · B: “if A is innocent then C is guilty” · C: “A and B are not both guilty”',f:['B','A→¬C','A∨B']},
 {t:'A: “I am innocent and B is guilty” · B: “C is innocent” · C: “A is guilty or B is guilty”',f:['A∧¬B','C','¬A∨¬B']},
 {t:'A: “B and C are not both innocent” · B: “A is guilty” · C: “A and B are both innocent”',f:['¬(B∧C)','¬A','A∧B']},
 {t:'A: “C is innocent if and only if B is guilty” · B: “A is innocent” · C: “B is innocent or A is guilty”',f:['C↔¬B','A','B∨¬A']});
add('puz',PUZST.slice(n0).flatMap((_,i)=>[0,1,2].map(k=>[k,n0+i])));
add('c_tmd',[
 {t:'f(x) = x + 5',f:x=>x+5,ins:[[0],[1],[3]],ref:L(['(q0, 1, 1, L, q1)','(q1, 0, 1, L, q2)','(q2, 0, 1, L, q3)','(q3, 0, 1, L, q4)','(q4, 0, 1, H, qf)','final: qf']),hint:'Write four extra 1s to the left of the input.'},
 {t:'f(x, y) = x + y + 2',f:(x,y)=>x+y+2,ins:[[0,0],[2,1],[3,4],[0,5]],ref:L(['(q0, 1, 1, H, qf)','final: qf']),hint:'The tape already holds exactly x+y+2 ones: just halt.'},
 {t:'f(x) = x ∸ 4',f:x=>Math.max(0,x-4),ins:[[0],[3],[4],[7]],ref:L(['(q0, 1, 0, R, q1)','(q1, 1, 0, R, q2)','(q2, 1, 0, R, q3)','(q3, 1, 0, R, q4)','(q4, 1, 0, R, q5)','final: q1, q2, q3, q4, q5']),hint:'Erase up to five 1s (the input has x+1).'},
 {t:'f(x, y) = 0',f:(x,y)=>0,ins:[[0,0],[2,1],[3,4],[0,5]],ref:L(['(q0, 1, 0, R, q0)','(q0, 0, 0, R, q1)','(q1, 1, 0, R, q1)','final: q1']),hint:'Erase both blocks, crossing the separator.'},
 {t:'f(x, y) = y + 2',f:(x,y)=>y+2,ins:[[0,0],[2,1],[3,4],[0,5]],ref:L(['(q0, 1, 0, R, q0)','(q0, 0, 0, R, q1)','(q1, 1, 1, L, q2)','(q2, 0, 1, H, qf)','final: qf']),hint:'Erase the first block, then add one 1 where the separator was.'}]);
add('c_smn',[
 {p:L(['begin','  X1:=X1*X2','end']),m:1,C:[5],x:[5]},
 {p:L(['begin','  X1:=X1+X2','end']),m:1,C:[9],x:[0]},
 {p:L(['begin','  X1:=X1*X2+X3','end']),m:1,C:[3],x:[2,4]},
 {p:L(['begin','  X1:=X2∸X1','end']),m:1,C:[1],x:[0]},
 {p:L(['begin','  X1:=X1*X2*X3','end']),m:2,C:[1,7],x:[6]},
 {p:L(['begin','  X1:=X1∸X2','end']),m:1,C:[2],x:[7]},
 {p:L(['begin','  X1:=X1+X2*X2','end']),m:1,C:[1],x:[4]},
 {p:L(['begin','  X3:=0;','  while X2≠X3 do','  begin','    X1:=X1+X1;','    X3:=succ(X3)','  end','end']),m:1,C:[3],x:[3]}]);
add('c_trace',[
 {p:L(['begin','  X2:=succ(X1);','  X3:=succ(X2);','  X1:=0','end']),a:[2,0,0]},
 {p:L(['begin','  X3:=0;','  while X3≠X2 do','  begin','    X1:=succ(X1);','    X3:=succ(X3)','  end;','  X2:=0','end']),a:[2,3,0]},
 {p:L(['begin','  X3:=X1;','  X1:=X2;','  X2:=X3;','  X3:=0','end']),a:[7,2,5]},
 {p:L(['begin','  while X1≠0 do','  begin','    X2:=X2+X2;','    X1:=pred(X1)','  end','end']),a:[3,1]},
 {p:L(['begin','  X2:=0;','  while X2≠X1 do','  begin','    X3:=X3+3;','    X2:=succ(X2)','  end','end']),a:[2,0,1]},
 {p:L(['begin','  X1:=pred(X1);','  X2:=pred(X2);','  X3:=succ(X1)','end']),a:[3,0,0]},
 {p:L(['begin','  X3:=0;','  while X3≠X1 do','  begin','    X2:=pred(X2);','    X3:=succ(X3)','  end','end']),a:[2,5,0]},
 {p:L(['begin','  X2:=X1;','  X3:=X1;','  X1:=0','end']),a:[6,0,0]}]);
add('c_wpd',[
 {t:'Z := X + 2·Y',in:['X','Y'],f:(x,y)=>x+2*y,allow:['asg','add'],ins:[[0,0],[3,4],[5,0],[0,3]],ref:L(['begin','  Z:=X+Y;','  Z:=Z+Y','end'])},
 {t:'Z := 4 (constant)',in:['X'],f:x=>4,allow:[],ins:[[0],[2],[6]],ref:L(['begin','  Z:=0;','  Z:=succ(Z);','  Z:=succ(Z);','  Z:=succ(Z);','  Z:=succ(Z)','end']),note:'Only basic statements.'},
 {t:'Z := 1 if X = 0, otherwise Z := 0',in:['X'],f:x=>x==0?1:0,allow:null,ins:[[0],[1],[4]],ref:L(['begin','  if X=0 then Z:=1 else Z:=0','end'])},
 {t:'Z := min(X, Y) + 1',in:['X','Y'],f:(x,y)=>Math.min(x,y)+1,allow:null,ins:[[0,0],[3,4],[5,2],[6,6]],ref:L(['begin','  if X<Y then Z:=succ(X) else Z:=succ(Y)','end'])},
 {t:'Z := X · Y · 2',in:['X','Y'],f:(x,y)=>x*y*2,allow:null,ins:[[0,0],[3,4],[5,0],[2,2]],ref:L(['begin','  Z:=X*Y;','  Z:=Z+Z','end'])},
 {t:'Z := Y if X = 0, otherwise Z := X',in:['X','Y'],f:(x,y)=>x==0?y:x,allow:null,ins:[[0,5],[3,4],[0,0],[6,1]],ref:L(['begin','  if X=0 then Z:=Y else Z:=X','end'])},
 {t:'Z := (X ∸ Y) + (Y ∸ X)',in:['X','Y'],f:(x,y)=>Math.abs(x-y),allow:['asg','sub','add'],ins:[[0,0],[3,4],[5,2],[6,6]],ref:L(['begin','  Z:=(X∸Y)+(Y∸X)','end'])}]);
const PRE=['∀X∃Y','∃X∀Y','∀X∀Y∃Z','∃X¬∀Y','∀X∃Y∀Z','¬∀X∃Y','¬∃X∀Y','∀X¬∃Y'],KER=['(p(X,Y)→(q(Y)∨r(X)))','¬(p(X)∧q(Y,X))','(p(X)↔q(Y,X))','(p(X,Y)→(q(Z)∧r(Y)))','(¬p(X)→(q(Y)→r(X)))'];
const all=[];for(const a of PRE)for(const k of KER){if(/Z/.test(k)&&!/Z/.test(a))continue;all.push(a+k)}
let sd=99;const R=n=>{sd=(sd*1103515245+12345)&0x7fffffff;return(sd>>8)%n};
const pick=n=>{const o=[];while(o.length<n){const f=all[R(all.length)];if(!B.nfi.includes(f)&&!B.snf.includes(f)&&!o.includes(f))o.push(f)}return o};
const sn=pick(10);add('nfi',sn);add('snf',sn);
add('pres',[
 ['Birds',['∀X(sparrow(X)→bird(X))','∀X(bird(X)→flies(X))','sparrow(s)'],'flies(s)'],
 ['Everyone owns',['∀X∃Y owns(X,Y)','∀X∀Y(owns(X,Y)→rich(X))'],'rich(a)'],
 ['Wrong converse',['∀X(p(X)→q(X))','∀X(q(X)→r(X))'],'∀X(r(X)→p(X))'],
 ['Union',['∀X(p(X)→q(X))','∀X(r(X)→q(X))'],'∀X(p(X)∨r(X)→q(X))'],
 ['Intersection',['∀X(p(X)→q(X))','∀X(p(X)→r(X))'],'∀X(p(X)→q(X)∧r(X))'],
 ['Existential instance',['∃X(p(X)∧q(X))','∀X(q(X)→r(X))'],'∃X(p(X)∧r(X))'],
 ['Not all, not some',['∀X(p(X)→q(X))','∃X ¬q(X)'],'∃X ¬p(X)'],
 ['Order',['∀X∀Y(lt(X,Y)→¬lt(Y,X))','lt(a,b)'],'¬lt(b,a)'],
 ['Function symbol',['∀X(p(X)→p(s(X)))','p(z)'],'p(s(s(z)))'],
 ['Drinker-lite',['∃X p(X)'],'∀X(p(X)→p(X))'],
 ['Two variables',['∀X∀Y(r(X,Y)→s(Y,X))','r(a,b)'],'s(b,a)'],
 ['Quantifier trap',['∀X(p(X)∨q(X))'],'∀X p(X)∨∀X q(X)']]);
})();
