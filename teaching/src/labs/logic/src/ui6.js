/* ===== extra exercises for every category ===== */
(function(){
const L=a=>a.join('\n');
const add=(k,items)=>{(B[k]=B[k]||[]).push(...items)};
/* ---- propositional ---- */
add('wff',['((p→q)↔r)','¬(p∨q','p∧∨q','¬¬p','(p∧q)∨(¬r→s)','p q','¬→p','p↔(q↔r)','(p∨)','¬(p∧(q∨¬r))','(p→(q→(r→s)))','→p∧q','((p)∧q)','(p∧q)¬r']);
add('formal',[
 ['If it rains and I have no umbrella, I get wet. (p: rains, q: umbrella, r: wet)','p∧¬q→r'],
 ['I go out only if I have finished my homework. (p: go out, q: finished)','p→q'],
 ['Either the exam is easy or I fail, but not both. (p: easy, q: fail)','¬(p↔q)'],
 ['It is not true that I am both tired and happy. (p: tired, q: happy)','¬(p∧q)'],
 ['I will pass unless I skip the final. (p: pass, q: skip)','¬q→p'],
 ['Neither the bus nor the train is on time. (p: bus, q: train)','¬p∧¬q'],
 ['The program is correct if and only if it passes all the tests. (p: correct, q: passes)','p↔q'],
 ['If it is sunny I go to the beach, otherwise I study. (p: sunny, q: beach, r: study)','(p→q)∧(¬p→r)'],
 ['Being rich is necessary for being happy. (p: rich, q: happy)','q→p'],
 ['Being punctual is sufficient to get the job. (p: punctual, q: job)','p→q']]);
add('cnf',['(p∨q)→(r∧s)','¬(p→q)∨r','(p↔q)→r','¬(p∧q)→(r∨s)','p→(q→(r→s))','(p∧q)∨(r∧s)','¬((p∨q)∧(r→s))','(p→q)↔(¬q→¬p)','¬(p↔(q∧r))','(p∨q∨r)→(p∧q∧r)']);
add('cnfi',['(p∨q)→(r∧s)','¬(p→q)∨r','(p↔q)→r','¬(p∧q)→(r∨s)','(p∧q)∨(r∧s)','¬((p∨q)∧(r→s))']);
add('class',['(p→q)→(¬q→¬p)','p∧(q→¬p)∧q','(p∨q)→(p∧q)','¬(p∧q)↔(¬p∨¬q)','(p→q)∧(q→r)∧¬(p→r)','((p→q)→p)→p','(p∨q)∧(¬p∨q)∧(p∨¬q)∧(¬p∨¬q)','(p↔q)→(p→q)','(p∧¬q)→(q∨r)','¬(p→q)∧¬(q→p)']);
add('entail',[
 ['Modus tollens',['p→q','¬q'],'¬p'],
 ['Hypothetical syllogism',['p→q','q→r'],'p→r'],
 ['Affirming the consequent',['p→q','q'],'p'],
 ['Denying the antecedent',['p→q','¬p'],'¬q'],
 ['Disjunctive syllogism',['p∨q','¬p'],'q'],
 ['Constructive dilemma',['p∨q','p→r','q→s'],'r∨s'],
 ['Contraposition',['p→q'],'¬q→¬p'],
 ['Exam (a)',['s→r','¬r'],'¬s'],
 ['Party (b)',['(p∨q)→r','p∧s'],'r'],
 ['Chain with ↔',['p↔q','q↔r'],'p↔r'],
 ['Weak premise',['p∨q','r→p'],'r∧q'],
 ['De Morgan',['¬(p∧q)'],'¬p∨¬q']]);
/* ---- predicate ---- */
add('pev',[
 ['∀x∃y p(x,y)','dom=A,B,C; p={(A,B),(B,C),(C,A)}'],
 ['∃x∀y p(x,y)','dom=A,B; p={(A,A),(A,B)}'],
 ['∀x(q(x)→q(f(x)))','dom=A,B,C; q={A,B}; f(A)=B; f(B)=C; f(C)=C'],
 ['∀x∀y(p(x,y)→p(y,x))','dom=A,B; p={(A,B),(B,A),(A,A)}'],
 ['∃x(q(x)∧¬p(x,x))','dom=A,B; p={(A,A)}; q={A,B}'],
 ['∀x p(x,f(f(x)))','dom=A,B; p={(A,A),(B,B)}; f(A)=B; f(B)=A'],
 ['∀x(p(x,x)→q(x))','dom=A,B,C; p={(A,A),(C,C)}; q={A}'],
 ['∃x∃y(p(x,y)∧p(y,x)∧¬E(x,y))'.replace('¬E(x,y)','q(x)'),'dom=A,B; p={(A,B),(B,A)}; q={A}'],
 ['¬∃x∀y p(y,x)','dom=A,B; p={(A,B),(B,B)}'],
 ['∀x(q(x)→∃y p(x,y))','dom=A,B,C; q={A,C}; p={(A,B),(C,C)}']]);
add('pform',[
 ['Every student reads some book. [S,B,R]','∀x(S(x)→∃y(B(y)∧R(x,y)))'],
 ['Some student reads every book. [S,B,R]','∃x(S(x)∧∀y(B(y)→R(x,y)))'],
 ['Nobody likes everybody. [L]','¬∃x∀y L(x,y)'],
 ['There is a number greater than all others. [G]','∃x∀y G(x,y)'],
 ['All dogs are animals but not all animals are dogs. [D,A]','∀x(D(x)→A(x))∧¬∀x(A(x)→D(x))'],
 ['Whoever is a friend of a friend of Ann is a friend of Ann. [F,a]','∀x∀y(F(x,y)∧F(y,a)→F(x,a))'],
 ['Only teachers grade exams. [T,G]','∀x(G(x)→T(x))'],
 ['Someone loves nobody. [L]','∃x∀y¬L(x,y)'],
 ['Pedro knows a professor who teaches Logic. [P,T,k,p,l]','∃x(P(x)∧K(p,x)∧T(x,l))'.replace('K(p,x)','k(p,x)')],
 ['If somebody cheats, everybody is punished. [C,P]','∃x C(x)→∀y P(y)']]);
add('snf',['∀X(p(X)→∃Y q(X,Y))','∃X∀Y(p(X)∨¬q(Y))','∀X∃Y∀Z(p(X,Y)→q(Z))','¬∀X∃Y p(X,Y)','∃X(p(X)∧∀Y(q(Y)→r(X,Y)))','∀X(∃Y p(X,Y)→∃Z q(X,Z))','¬∃X∀Y(p(X,Y)↔q(Y))','∀X∀Y∃Z(p(X,Y)→(q(Z)∧r(Z,X)))']);
add('nfi',['∀X(p(X)→∃Y q(X,Y))','∃X∀Y(p(X)∨¬q(Y))','¬∀X∃Y p(X,Y)','∃X(p(X)∧∀Y(q(Y)→r(X,Y)))']);
add('unif',['p(X,Y), p(a,b)','p(f(X),Y), p(Z,g(a))','p(X,f(X)), p(a,Y)','p(X,X), p(a,b)','p(f(X),X), p(Y,g(Y))','q(X,g(Y),Z), q(f(a),g(b),h(X))','p(g(X),Y,f(Y)), p(Z,f(a),W)','p(X,f(Y),Z), p(g(Z),f(a),Y)','p(f(X,Y),g(Z)), p(f(a,b),g(c))','p(X,Y,Z), p(Y,Z,a)','p(a,X), p(X,b)','p(f(X),f(Y)), p(f(a),f(X))']);
add('pres',[
 ['Barber-lite',['∀X(student(X)→smart(X))','student(ann)'],'smart(ann)'],
 ['Existential',['∀X(p(X)→q(X))','∃X p(X)'],'∃X q(X)'],
 ['Two steps',['∀X(a(X)→b(X))','∀X(b(X)→c(X))','a(k)'],'c(k)'],
 ['Wrong direction',['∀X(p(X)→q(X))','q(a)'],'p(a)'],
 ['Universal instantiation',['∀X p(X)'],'p(a)'],
 ['Relation',['∀X∀Y(r(X,Y)→r(Y,X))','r(a,b)'],'r(b,a)'],
 ['Not sound: ∃ to ∀',['∃X p(X)'],'∀X p(X)'],
 ['Everyone has a parent',['∀X∃Y parent(Y,X)','∀X∀Y(parent(Y,X)→older(Y,X))'],'∀X∃Y older(Y,X)']]);
/* ---- computability ---- */
add('c_sem',[
 {p:L(['begin','  X2:=0;','  while X2≠X1 do','  begin','    X3:=X3+2;','    X2:=succ(X2)','  end;','  X1:=X3','end']),a:[4]},
 {p:L(['begin','  X3:=0;','  while X3≠X2 do','  begin','    X1:=succ(X1);','    X3:=succ(X3)','  end','end']),a:[3,4]},
 {p:L(['begin','  X2:=X1;','  X1:=0;','  while X2≠0 do','  begin','    X1:=succ(X1);','    X2:=pred(X2)','  end','end']),a:[5]},
 {p:L(['begin','  while X1≠0 do','  begin','    X1:=pred(X1);','    X2:=succ(X2)','  end;','  X1:=X2','end']),a:[3,2]},
 {p:L(['begin','  X3:=0;','  while X2≠X3 do','  begin','    X1:=pred(X1);','    X3:=succ(X3)','  end','end']),a:[7,3]},
 {p:L(['begin','  X2:=succ(X1);','  X3:=0;','  while X3≠X2 do','  begin','    X1:=X1+X3;','    X3:=succ(X3)','  end','end']),a:[3]},
 {p:L(['begin','  X2:=0;','  X3:=succ(0);','  while X1≠0 do','  begin','    X2:=X3;','    X3:=X3+X3;','    X1:=pred(X1)','  end;','  X1:=X2','end']),a:[4]}]);
add('c_trace',[
 {p:L(['begin','  X2:=succ(X1);','  X3:=X2','end']),a:[3,0,0]},
 {p:L(['begin','  X3:=0;','  while X3≠X1 do','  begin','    X2:=succ(X2);','    X3:=succ(X3)','  end','end']),a:[3,1,0]},
 {p:L(['begin','  X1:=pred(X1);','  X1:=pred(X1);','  X2:=succ(X1)','end']),a:[1,5]},
 {p:L(['begin','  while X1≠0 do','  begin','    X2:=succ(X2);','    X1:=pred(X1)','  end','end']),a:[4,0]},
 {p:L(['begin','  X3:=succ(X3);','  while X3≠X2 do','    X3:=succ(X3);','  X1:=X3','end']),a:[0,3,0]}]);
add('c_et',['X<Y ∧ Y<Z','X≥Y','¬(X≠Y)','(X≤Y) ∨ (Z=0)','X>Y ∧ ¬(Y=Z)','X≠Y ∨ Y≠Z','¬(X<Y) ∧ ¬(Y<X)','X≤Y ∧ X≥Z']);
add('c_wpd',[
 {t:'Z := X + 2',in:['X'],f:x=>x+2,allow:[],ins:[[0],[3],[7]],ref:L(['begin','  Z:=succ(X);','  Z:=succ(Z)','end']),note:'Only basic statements (succ, pred, 0, while X≠Y).'},
 {t:'Z := 2·X',in:['X'],f:x=>2*x,allow:['asg','add'],ins:[[0],[1],[4],[7]],ref:L(['begin','  Z:=X+X','end'])},
 {t:'Z := X² (square)',in:['X'],f:x=>x*x,allow:['asg','add'],ins:[[0],[1],[3],[5]],ref:L(['begin','  Z:=0;','  U:=0;','  while U≠X do','  begin','    Z:=Z+X;','    U:=succ(U)','  end','end'])},
 {t:'Z := 1 if X > 0, otherwise Z := 0',in:['X'],f:x=>x>0?1:0,allow:null,ins:[[0],[1],[4]],ref:L(['begin','  if X=0 then Z:=0 else Z:=1','end'])},
 {t:'Z := min(X, Y)',in:['X','Y'],f:(x,y)=>Math.min(x,y),allow:null,ins:[[0,0],[3,4],[5,2],[6,6],[0,3]],ref:L(['begin','  if X<Y then Z:=X else Z:=Y','end'])},
 {t:'Z := |X − Y| (absolute difference)',in:['X','Y'],f:(x,y)=>Math.abs(x-y),allow:null,ins:[[0,0],[3,4],[5,2],[6,6],[0,3]],ref:L(['begin','  if X<Y then Z:=Y∸X else Z:=X∸Y','end'])},
 {t:'Z := 0 + 1 + … + X (sum)',in:['X'],f:x=>x*(x+1)/2,allow:null,ins:[[0],[1],[3],[5]],ref:L(['begin','  Z:=0;','  U:=0;','  while U≠X do','  begin','    U:=succ(U);','    Z:=Z+U','  end','end'])},
 {t:'Z := X^Y (power)',in:['X','Y'],f:(x,y)=>x**y,allow:null,ins:[[2,0],[2,3],[3,2],[0,2],[1,5]],ref:L(['begin','  Z:=1;','  U:=0;','  while U≠Y do','  begin','    Z:=Z*X;','    U:=succ(U)','  end','end'])}]);
add('c_tmq',[
 {tm:TM_ADD0(),fin:['q2'],a:[0,0],n:2},{tm:TM_ADD0(),fin:['q2'],a:[1,4],n:2},{tm:TM_DBL0(),fin:['qf'],a:[1],n:1},{tm:TM_DBL0(),fin:['qf'],a:[2],n:1},
 {tm:'(q0, 1, 1, L, q1)\n(q1, 0, 1, H, qf)',fin:['qf'],a:[3],n:1},{tm:TM_FST0(),fin:['q2'],a:[0,4],n:2},{tm:TM_LOOP0(),fin:['q1'],a:[0],n:1},{tm:TM_ERASE0(),fin:['q0'],a:[0],n:1}]);
function TM_ADD0(){return CPQ.TM_ADD}function TM_DBL0(){return CPQ.TM_DBL}function TM_FST0(){return CPQ.TM_FST}function TM_LOOP0(){return CPQ.TM_LOOP}function TM_ERASE0(){return CPQ.TM_ERASE}
add('c_tmd',[
 {t:'f(x) = x + 2',f:x=>x+2,ins:[[0],[1],[3]],ref:L(['(q0, 1, 1, L, q1)','(q1, 0, 1, H, qf)','final: qf']),hint:'There are x+1 ones. Step left onto the blank and write a 1 there.'},
 {t:'f(x, y) = y',f:(x,y)=>y,ins:[[0,0],[2,1],[3,4],[0,5],[4,0]],ref:L(['(q0, 1, 0, R, q0)','(q0, 0, 0, R, q1)','(q1, 1, 0, H, q2)','final: q2']),hint:'Erase the whole first block, cross the separating 0, then delete one 1 of the second block.'},
 {t:'f(x) = 3',f:x=>3,ins:[[0],[1],[4]],ref:L(['(q0, 1, 0, R, q0)','(q0, 0, 1, R, q1)','(q1, 0, 1, R, q2)','(q2, 0, 1, H, qf)','final: qf']),hint:'Erase every 1, then write three new 1s on the blank cells.'},
 {t:'f(x) = x ∸ 1',f:x=>Math.max(0,x-1),ins:[[0],[1],[2],[5]],ref:L(['(q0, 1, 0, R, q1)','(q1, 1, 0, H, q2)','final: q1, q2']),hint:'The input has x+1 ones: delete the first two (if there is a second one).'}]);
add('c_smn',[
 {p:L(['begin','  X3:=0;','  while X2≠X3 do','  begin','    X1:=succ(X1);','    X3:=succ(X3)','  end','end']),m:1,C:[4],x:[5]},
 {p:L(['begin','  X1:=X1*X2','end']),m:1,C:[6],x:[7]},
 {p:L(['begin','  X1:=X1∸X2','end']),m:1,C:[9],x:[4]},
 {p:L(['begin','  X1:=X1+X2+X3','end']),m:2,C:[1,2],x:[3]},
 {p:L(['begin','  X1:=X1*X1;','  X1:=X1+X2','end']),m:1,C:[3],x:[5]}]);
add('c_con',[
 {q:'What does the <b>universal function</b> Φ(e, x) compute?',o:['φ_e(x): the result of running program number e on input x','The code of program x','The identity on ℕ','The halting function'],a:0,e:'Φ(e,x)=φ_e(x): one fixed program U that simulates any program given its code e.'},
 {q:'How is a while program <b>coded</b> as a natural number?',o:['Its ASCII text is read as a base-2 number','By counting its statements','By its number of variables','Random numbers per symbol'],a:0,e:'cod(P): every character is written with 8 bits and the whole bit string is read as a number.'},
 {q:'What does the <b>s-m-n theorem</b> say?',o:['Fixing m inputs of a program gives another program, computed effectively from the code','Every program halts','Every function is computable','Programs cannot be coded'],a:0,e:'There is a computable total function s such that φ_s(e,c)(x)=φ_e(c,x): parametrization.'},
 {q:'Which statement about the <b>Church–Turing thesis</b> is correct?',o:['Every intuitively computable function is Turing computable (not a theorem, a thesis)','It has been formally proved','It says all functions are computable','It only applies to while programs'],a:0,e:'It links the informal notion of algorithm with the formal models; it cannot be proved, only supported.'},
 {q:'What is the result of a Turing machine on input n?',o:['The number of 1s on the tape when it halts in a final state','The final state number','The position of the head','The number of steps'],a:0,e:'Input n is n+1 ones; if the machine halts in a final state the output is the count of 1s, otherwise undefined.'},
 {q:'How many ones represent the input <b>0</b> on a Turing machine tape?',o:['One','Zero','Two','None, the tape is empty'],a:0,e:'Unary with a shift: n is written as n+1 ones so that 0 is not an empty tape.'},
 {q:'Which of these is a <b>macro</b> and not a basic statement?',o:['X:=Y+Z','X:=succ(X)','X:=pred(X)','while X≠Y do S'],a:0,e:'Basic: X:=0, succ, pred, while X≠Y. Addition is a macro that expands into a loop.'},
 {q:'Are <b>while programs</b> and <b>Turing machines</b> equally powerful?',o:['Yes: they compute exactly the same functions','No, Turing machines are stronger','No, while programs are stronger','Only for total functions'],a:0,e:'Both models are equivalent: each can simulate the other.'},
 {q:'What is φ<sub>P</sub>(x) when the program never leaves a loop (its test never becomes false)?',o:['Undefined (⊥), the program does not halt','0','x','1'],a:0,e:'The semantic function is partial: a non-halting computation has no value, written ⊥.'},
 {q:'In a <b>macro-test</b>, which expression corresponds to X&lt;Y?',o:['Y ∸ X (positive iff X&lt;Y)','X ∸ Y','X + Y','X * Y'],a:0,e:'Y∸X is positive exactly when X&lt;Y; every other comparison is built from it.'},
 {q:'How does a macro-test encode <b>A ∧ B</b>?',o:['E_A * E_B','E_A + E_B','E_A ∸ E_B','1 ∸ E_A'],a:0,e:'A product is positive only if both factors are; a sum gives ∨; 1∸E gives ¬.'},
 {q:'What does a state vector â contain?',o:['The current value of every variable','Only X1','The program text','The number of steps executed'],a:0,e:'A configuration of a while program is the vector of values of its variables.'}]);
})();
