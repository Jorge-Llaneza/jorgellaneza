/* ===== Visual "How to solve this" box: icon step-flow + clickable worked example ===== */
(function(){
const H={};
const c=t=>`<code>${t}</code>`;
/* entry: t title, ic icon, s steps [icon,text], q worked problem, w [[what we do, result]], a final answer */
H.wff={t:'Is it well formed?',ic:'🔍',s:[['➕','Every <b>∧ ∨ → ↔</b> needs a formula on <b>both</b> sides'],['¬','<b>¬</b> needs exactly one formula right after it'],['( )','Brackets balanced, never empty'],['🚫','Two atoms side by side are never allowed']],
 q:c('(q∧∨r)'),w:[['Look at ∧: left side is q ✓','q ∧ …'],['Right side of ∧ is ∨ — not a formula ✗','∧ ∨']],a:'Not well formed ✗'};
H.formal={t:'Formalization',ic:'✍️',s:[['🔤','Name the <b>atoms</b>: one letter per simple sentence'],['🔁','Translate: <i>not</i> ¬ · <i>and</i> ∧ · <i>or</i> ∨ · <i>if…then</i> → · <i>only if</i> (p only if q) = p→q'],['( )','Add brackets for structure'],['✅','Test one row mentally']],
 q:'“We play only if it is not raining.”',w:[['Atoms: p = we play, q = it rains','p, q'],['“only if” means p → …','p → …'],['“not raining” is ¬q','p → ¬q'],['Check q=T,p=T: ¬q is F, so false ✓ (no play in rain)','✓']],a:c('p→¬q')};
H.evalp={t:'Evaluation',ic:'🧮',s:[['📝','Write T/F under every atom'],['🎯','Evaluate the <b>innermost</b> brackets first'],['➡️','Work outwards one connective at a time']],
 q:c('¬(p∧q)→r')+' with p=T, q=F, r=F',w:[['p∧q = T∧F','F'],['¬(p∧q) = ¬F','T'],['T → r = T → F','F']],a:'The formula is false'};
H.cnf={t:'CNF',ic:'🔧',s:[['','Remove <b>↔</b> and <b>→</b>: A→B ≡ ¬A∨B'],['','Push <b>¬</b> inward (De Morgan), cancel ¬¬'],['','Distribute: A∨(B∧C) ≡ (A∨B)∧(A∨C)'],['','Simplify duplicates and tautologies']],
 q:c('¬(p∨q)→r'),w:[['Remove →','¬¬(p∨q) ∨ r'],['Cancel ¬¬','(p∨q) ∨ r'],['Flatten: one clause','p ∨ q ∨ r']],a:'CNF = '+c('p∨q∨r')};
H.class={t:'Classification',ic:'📊',s:[['▦','Build the truth table (2ⁿ rows)'],['👀','Look at the result column'],['🟢','All T → <b>valid</b>  ·  🟡 mix → <b>satisfiable</b>  ·  🔴 all F → <b>unsatisfiable</b>']],
 q:c('p→(q→p)'),w:[['p=T,q=T: q→p = T, so T→T','T'],['p=T,q=F: q→p = T, so T→T','T'],['p=F,q=T: F→(…) is always','T'],['p=F,q=F: F→(…) is always','T']],a:'All rows true ⇒ valid'};
H.entail={t:'Soundness',ic:'⚖️',s:[['🔎','Keep rows where <b>all premises</b> are true'],['❓','Conclusion true in all of them? ⇒ <b>sound</b>. One row where it is false = <b>counterexample</b>'],['🧩','Or resolution: premises + <b>¬conclusion</b>; reaching □ means sound']],
 q:'{p∨q, ¬p} ⊨ q ?',w:[['Premises both true only if p=F, q=T','p=F q=T'],['In that row the conclusion q is','T ✓'],['Resolution check: clauses p∨q, ¬p, ¬q. (p∨q)+(¬p)','q'],['q + ¬q','□']],a:'Sound ✓'};
H.puz={t:'Puzzles',ic:'🧩',s:[['✍️','Write each statement as a formula'],['📋','List the possibilities (rows)'],['✂️','Keep rows where the story’s conditions hold; read off the answer']],
 q:'A says “B did it”. B says “I did not do it”.',w:[['A: formula B. B: formula ¬B','B, ¬B'],['The two statements are opposites','exactly one is true'],['Use the story’s extra condition to choose the row','…']],a:'Decide by the extra condition in the puzzle'};
H.cnfi={t:'CNF step trainer',ic:'🎮',s:[['💡','Stuck? the hint names the next rule'],['🔘','Pick a <b>rule</b> button'],['👆','Click the <b>connective</b> where it applies'],['🏁','Done when it is only clauses']],
 q:c('p→q'),w:[['Choose the → rule','→'],['Click the arrow in the formula','¬p ∨ q']],a:'A single clause: finished ✓'};
H.pev={t:'Evaluating in a model',ic:'🏛️',s:[['📦','List the <b>domain</b> and each predicate’s extension'],['∀','<b>∀x</b>: every element must work  ·  ∃<b>x</b>: one is enough'],['🪆','Nested: do the inner quantifier for each outer value']],
 q:'dom = {A,B}, p = {(A,B),(B,B)}; '+c('∀x∃y p(x,y)'),w:[['x=A: choose y=B, (A,B)∈p','✓'],['x=B: choose y=B, (B,B)∈p','✓']],a:'Every x has a partner ⇒ true'};
H.pform={t:'Predicate formalization',ic:'🗣️',s:[['🏷️','Pick predicates: D(x) = x is a dog'],['🧱','All S are P → ∀x(S→P) · Some S are P → ∃x(S∧P) · No S is P → ¬∃x(S∧P)'],['⚠️','Traps: never ∀x(S∧P), never ∃x(S→P)']],
 q:'“Every dog barks”',w:[['Predicates D(x), B(x)','D, B'],['“All S are P” pattern ∀x(S→P)','∀x(D(x)→B(x))']],a:c('∀x(D(x)→B(x))')};
H.snf={t:'Skolem normal form',ic:'🧪',s:[['','Remove ↔ →; push ¬ inward'],['','Rename variables apart'],['','Quantifiers to the front'],['','Replace ∃: constant, or f(preceding ∀ vars)'],['','Drop ∀, CNF the rest']],
 q:c('∀X(p(X)→∃Y q(X,Y))'),w:[['Remove →','∀X(¬p(X) ∨ ∃Y q(X,Y))'],['Pull ∃Y out','∀X∃Y(¬p(X) ∨ q(X,Y))'],['Y depends on X ⇒ Y := f(X)','∀X(¬p(X) ∨ q(X,f(X)))'],['Drop ∀','¬p(X) ∨ q(X,f(X))']],a:'One clause '+c('¬p(X)∨q(X,f(X))')};
H.nfi={t:'Normal form trainer',ic:'🎮',s:[['🔘','Pick a rule'],['👆','Click the symbol where it applies'],['🔁','Repeat until only clauses remain']],
 q:c('¬∀X p(X)'),w:[['Rule “¬ in”, click ¬','∃X ¬p(X)'],['Skolemize ∃X with constant a','¬p(a)']],a:c('¬p(a)')};
H.unif={t:'Unification',ic:'🔗',s:[['📄','Write the expressions one under the other'],['🔍','Find the first <b>disagreement</b>'],['🔀','Bind variable := term (occurs check!). Different functions ⇒ fail'],['🔁','Apply and repeat until identical']],
 q:c('p(X,f(a))')+' and '+c('p(b,Y)'),w:[['First difference: X vs b','X / b'],['Apply: p(b,f(a)) vs p(b,Y). Next: f(a) vs Y','Y / f(a)'],['Both identical now','mgu']],a:'mgu = {X/b, Y/f(a)}'};
H.pres={t:'Resolution',ic:'🧬',s:[['➕','Premises + <b>¬conclusion</b> as clauses'],['🧲','Pick clauses with complementary literals that unify'],['✂️','Apply the mgu, write the resolvent'],['🏆','□ derived ⇒ sound']],
 q:'{∀X(p(X)→q(X)), p(a)} ⊨ q(a)',w:[['Clauses: ¬p(X)∨q(X), p(a), ¬q(a)','3 clauses'],['Resolve 1+2 with X/a','q(a)'],['Resolve q(a) with ¬q(a)','□']],a:'□ reached ⇒ sound'};
H.c_sem={t:'Semantic function',ic:'⚙️',s:[['','Start vector: k≥j pad zeros · k&lt;j keep first k inputs'],['▶️','Run statement by statement'],['🔄','Re-check each loop test; never false ⇒ <b>⊥</b>'],['🎯','Answer is final <b>X1</b>']],
 q:c('X2:=0; while X2≠X1 do begin X2:=succ(X2); X3:=succ(X3) end; X1:=X3')+' on input 2',w:[['Start (X1,X2,X3)','(2,0,0)'],['Loop: X2≠X1 → +1 both','(2,1,1)'],['Loop again','(2,2,2)'],['X2=X1: stop. X1:=X3','(2,2,2)']],a:'φ(2) = 2'};
H.c_trace={t:'State vector',ic:'📈',s:[['📝','Write the initial vector'],['👣','Update after each statement'],['❓','Tests only choose; they don’t change values'],['🏁','Last vector is the answer']],
 q:c('X1:=succ(X2); X2:=pred(X1)')+' from (0,3)',w:[['Start','(0,3)'],['X1:=succ(X2)=4','(4,3)'],['X2:=pred(X1)=3','(4,3)']],a:'Final vector (4,3). pred never goes below 0'};
H.c_et={t:'Macro-test E_T',ic:'🔣',s:[['','Base: X&lt;Y ↦ Y∸X (others by swapping/negating)'],['','∧ ↦ <b>*</b> · ∨ ↦ <b>+</b> · ¬ ↦ <b>1∸E</b>'],['','Check: positive if true, 0 if false']],
 q:c('X>Y ∧ Z=0'),w:[['X>Y ↦ X∸Y','X∸Y'],['Z=0 ↦ 1∸Z','1∸Z'],['∧ ↦ *','(X∸Y)*(1∸Z)']],a:'X=3,Y=1,Z=0: 2·1=2>0 ✓; Z=2: 2·0=0 ✓'};
H.c_wpd={t:'Writing a while program',ic:'🛠️',s:[['💡','Find the idea (counter U up to a bound)'],['🏁','Initialise result and counter'],['🔄','Loop: body + U:=succ(U)'],['🧪','Test by hand on 0 and a small value']],
 q:'Z := 3·X',w:[['Idea: add X three times','counter 0→3'],['Init','Z:=0; U:=0; V:=3'],['Loop','while U≠V do Z:=Z+X; U:=succ(U)'],['Test X=2: Z = 0,2,4,6','6 ✓']],a:'<pre class=f>begin\n  Z:=0; U:=0; V:=3;\n  while U≠V do\n  begin Z:=Z+X; U:=succ(U) end\nend</pre>'};
H.c_tmq={t:'Running a Turing machine',ic:'🎞️',s:[['📼','Input n = n+1 ones, head on first 1'],['🔍','Read (state, symbol) → write, move, new state'],['🛑','Stop when no transition applies'],['🔢','In final state? count the 1s, else ⊥']],
 q:c('(q0,1,0,R,q1)')+', final {q1}, input 2',w:[['Tape 1 1 1, state q0','<b>q0</b> 1 1 1'],['Write 0, move R, go q1','0 <b>q1</b> 1 1'],['No rule for q1: halt in final state','halt']],a:'Two 1s left ⇒ φ(2) = 2'};
H.c_tmd={t:'Designing a Turing machine',ic:'🏗️',s:[['🎯','Write input form and desired output'],['💡','Plan the trick: erase, skip, copy…'],['📜','One transition per (state, symbol)'],['🧪','End in a final state; test 0 and small n']],
 q:'f(x) = x',w:[['Input x+1 ones, need x','erase one 1'],['Transition','(q0,1,0,H,qf)'],['Test x=2: 111 → 0 11','2 ones ✓']],a:'<pre class=f>(q0,1,0,H,qf)\nfinal: qf</pre>'};
H.c_smn={t:'Parametrization (s-m-n)',ic:'🧷',s:[['⬆️','Shift free inputs up: X(m+k):=Xk (last first)'],['✏️','Write constants into X1..Xm'],['▶️','Then run P'],['💡','So φ_Q(x) = φ_P(C, x)']],
 q:'P computes x·y, C=3, one free input',w:[['Shift free input','X2:=X1'],['Write the constant','X1:=3'],['Run P','P'],['Evaluate φ_P(3,5)','15']],a:'φ_Q(5) = 15'};
H.c_con={t:'Concept questions',ic:'💭',s:[['📖','Recall the definition the question refers to'],['❌','Cross out options that contradict it'],['📌','Read the explanation after answering']],
 q:'Which construct can make a while program run forever?',w:[['Statements are finite','✗ not them'],['Assignments always end','✗'],['A loop can repeat forever','✓ while']],a:'The while loop'};

const KEY='ll_how_closed';let closed={};try{closed=JSON.parse(localStorage[KEY]||'{}')}catch(e){}
const st=document.createElement('style');st.textContent=`
.how{border-left:4px solid var(--ac);padding:8px 10px}
.how summary{cursor:pointer;font-size:15px}
.hsteps{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0}
.hs{flex:1 1 130px;background:color-mix(in srgb,var(--ac) 8%,transparent);border-radius:10px;padding:6px 8px;font-size:13px;line-height:1.35;position:relative}
.hs i{font-style:normal;display:inline-flex;align-items:center;justify-content:center;min-width:22px;height:22px;border-radius:11px;background:var(--ac);color:#fff;font-size:11px;margin-right:5px;float:left;padding:0 3px}
.hs .ico:empty{display:none}.hs .ico{display:block;font-size:11px;opacity:.7;margin-bottom:2px}
.hex{border:2px dashed var(--ac);border-radius:10px;padding:8px;margin-top:6px}
.hex .hq{font-size:13px;margin-bottom:6px}
.hw{display:none;align-items:center;gap:6px;margin:4px 0;font-size:13px}
.hw.on{display:flex}.hw.cur{animation:hp .5s}
.hw .wh{flex:1}.hw .wr{background:var(--ac);color:#fff;border-radius:8px;padding:3px 8px;font-family:monospace;font-size:12px}
.hw .wn{background:var(--ac);color:#fff;border-radius:50%;min-width:20px;height:20px;text-align:center;line-height:20px;font-size:11px}
.hans{display:none;margin-top:6px;padding:6px 8px;border-radius:8px;background:#2e9e5b22;border:1px solid #2e9e5b;font-size:13px}
.hans.on{display:block}
.hbtn{margin-top:6px;font-size:13px}
@keyframes hp{from{transform:translateX(-8px);opacity:0}to{transform:none;opacity:1}}`;
document.head.appendChild(st);
window.howTog=el=>{closed[el.dataset.c]=!el.open;try{localStorage[KEY]=JSON.stringify(closed)}catch(e){}};
window.howNext=b=>{const d=b.closest('.hex'),ws=[...d.querySelectorAll('.hw')],n=ws.filter(x=>x.classList.contains('on')).length;
 ws.forEach(x=>x.classList.remove('cur'));
 if(n<ws.length){ws[n].classList.add('on','cur');}else if(!d.querySelector('.hans').classList.contains('on')){d.querySelector('.hans').classList.add('on');}else{ws.forEach(x=>x.classList.remove('on'));d.querySelector('.hans').classList.remove('on');}
 const m=ws.filter(x=>x.classList.contains('on')).length,a=d.querySelector('.hans').classList.contains('on');
 b.textContent=a?'↺ Restart':(m<ws.length?`▶ Next step (${m}/${ws.length})`:'✔ Show result');};
function howBox(k){const h=H[k];if(!h)return'';
 return `<details class="card how" data-c="${k}" ${closed[k]?'':'open'} ontoggle="howTog(this)"><summary>${h.ic} <b>How to solve this</b> · ${h.t}</summary>
<div class=hsteps>${h.s.map((s,i)=>`<div class=hs><i>${i+1}</i><span class=sp>${s[0]?`<span class=ico>${s[0]}</span>`:''}${s[1]}</span></div>`).join('')}</div>
<div class=hex><div class=hq>🧪 <b>Worked example</b> (a different problem than yours): ${h.q}</div>
${h.w.map((w,i)=>`<div class=hw><span class=wn>${i+1}</span><span class=wh>${w[0]}</span><span class=wr>${w[1]}</span></div>`).join('')}
<div class=hans>✅ <b>Answer:</b> ${h.a}</div>
<button class="hbtn" onclick="howNext(this)">▶ Next step (0/${h.w.length})</button></div></details>`}
window.HOW=H;
const oldExH=exH;
exH=function(e){return (window.NOHELP?'':howBox(e.c))+oldExH(e)};
})();
