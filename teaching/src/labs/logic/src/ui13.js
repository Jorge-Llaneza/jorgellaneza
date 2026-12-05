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
const ph=(c,y)=>BigInt(CP.out(CP.decod(c).P,[y]));
const L=a=>a.join('\n');
const AL=['asg','U','mul','add'];
B.c_wpd.push(
 {t:'Z := φ<sub>X</sub>(W) · φ<sub>Y</sub>(W). Inputs: X and Y are codes of programs, W is the argument',in:['X','Y','W'],f:(x,y,w)=>ph(x,w)*ph(y,w),allow:AL,ins:[[c1,c2,3n],[c2,c3,5n],[c1,c1,0n]],ref:L(['begin','  Z:=U(X,W)*U(Y,W)','end']),note:'Universality macro, assignment and product allowed (Exercise I of the Fundamental Results sheet).'},
 {t:'Z := φ<sub>X</sub>(Y) + 1 (X is the code of a program)',in:['X','Y'],f:(x,y)=>ph(x,y)+1n,allow:AL,ins:[[c1,3n],[c2,4n],[c3,0n]],ref:L(['begin','  Z:=U(X,Y);','  Z:=succ(Z)','end']),note:'Use the Universality macro.'},
 {t:'Z := φ<sub>X</sub>(φ<sub>X</sub>(Y)) (apply the program of code X twice)',in:['X','Y'],f:(x,y)=>ph(x,ph(x,y)),allow:AL,ins:[[c2,3n],[c2,0n],[c1,5n],[c3,7n]],ref:L(['begin','  Z:=U(X,Y);','  Z:=U(X,Z)','end']),note:'Use the Universality macro twice.'},
 {t:'Z := φ<sub>X</sub>(W) + φ<sub>Y</sub>(W). Inputs: X and Y are codes, W is the argument',in:['X','Y','W'],f:(x,y,w)=>ph(x,w)+ph(y,w),allow:AL,ins:[[c1,c2,3n],[c2,c2,4n],[c3,c1,2n]],ref:L(['begin','  Z:=U(X,W)+U(Y,W)','end']),note:'Universality and + allowed.'});

/* ---- Exam from the Fundamental Results exercise sheet ---- */
const P=B.c_par,U=B.c_uns,E=(c,d)=>({c,d});
window.TEXAMS.push({id:'fr1',title:'Fundamental Results · exercise sheet',src:'University of Oviedo · Computability (parametrization, universality, unsolvability)',pen:0,qs:[
 {kind:'ex',pts:2,e:E('c_wpd',B.c_wpd[B.c_wpd.length-4]),sol:'Official: <code>begin X1:=U(X1,X3); X2:=U(X2,X3); X1:=X1*X2 end</code>.'},
 {kind:'ex',pts:1.5,e:E('c_par',P[0]),sol:'Official: c) a = s¹₁(e, 2), since 3X = 6 gives X = 2.'},
 {kind:'ex',pts:1.5,e:E('c_par',P[1]),sol:'Official: b) a = s¹₁(e, 5), since 2X = 10 gives X = 5.'},
 {kind:'ex',pts:1.5,e:E('c_par',P[2]),sol:'Official: a) a = s¹₁(e, 3).'},
 {kind:'ex',pts:1.5,e:E('c_par',P[3]),sol:'Official: d) fix X = 1 (m=1) and leave Y, Z free (n=2).'},
 {kind:'ex',pts:1.5,e:E('c_uns',U[U.length-1]),sol:'Official: b) U leaves in X the output of the program of code e applied to (a1,…,an).'}]});
})();
