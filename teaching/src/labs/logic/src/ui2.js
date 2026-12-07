/* ===== Computability domain: tutorial, labs and wiring ===== */
(function(){
const {cEx,cJudge,cgen,pre,esc,num,trT,tmSplit,tmGo,idsHTML,tmOut,PR,TM_ADD,TM_DBL,TM_ERASE,TM_SUCC,TM_LOOP,NM,fmtV}=CPQ;
const L=a=>a.join('\n'),Q='begin\n  X1:=0\nend';
const isC=e=>e&&typeof e.c=='string'&&e.c.startsWith('c_');

/* ---------- categories, modes ---------- */
CATS.comp={c_sem:'Semantic function',c_trace:'State vector',c_et:'Macro-test E_T',c_wpd:'Write a program',c_tmq:'Turing: result',c_tmd:'Design a TM',c_smn:'s-m-n',c_par:'s-m-n choice',c_rice:'Rice',c_red:'Reductions',c_uns:'Unsolvability',c_con:'Concepts'};
const CMODES={tut:'Tutorial',prac:'Practice',rand:'Random',wp:'While lab',tm:'Turing lab',fr:'Code · U · s-m-n',mist:'Mistakes'};window.CMODES=CMODES;

const oldNav=nav,oldGo=go,oldGen=gen,oldExH=exH,oldJudge=judge,oldMi=mi,oldPal=pal;
nav=function(){
 $('#n1').innerHTML=[['prop','Propositional logic'],['pred','Predicate logic'],['comp','Computability']].map(([k,v])=>`<button class="${S.d==k?'on':''}" onclick="setDom('${k}')">${v}</button>`).join('');
 const M=S.d=='comp'?CMODES:MODES;
 $('#n2').innerHTML=Object.entries(M).map(([k,v])=>`<button class="${S.m==k?'on':''}" onclick="S.m='${k}';S.i=0;go()">${v}${k=='mist'?' ('+S.mist.length+')':''}</button>`).join('')+`<span class=mu style="align-self:center">⭐ ${SV.xp} · ✓ ${S.ok} ✗ ${S.no} · 🔥 ${SV.streak}</span>`;
 $('#n3').innerHTML=S.m=='prac'||S.m=='rand'?Object.entries(CATS[S.d]).map(([k,v])=>`<button class="${S.c==k?'on':''}" onclick="S.c='${k}';S.i=0;go()">${v}</button>`).join(''):''};
window.setDom=k=>{S.d=k;const M=k=='comp'?CMODES:MODES;if(!(S.m in M))S.m='tut';S.c=Object.keys(CATS[k])[0];S.i=0;go()};
go=function(){if(S.d!='comp')return oldGo();nav();({tut:()=>CTUT(),prac:ex,rand:ex,wp:wpLab,tm:tmLab,fr:frLab,mist:()=>mi()})[S.m]()};
gen=function(c){return isC({c})?cgen(c):oldGen(c)};
exH=function(e){return isC(e)?cEx(e):oldExH(e)};
judge=function(e,a){return isC(e)?cJudge(e,a):oldJudge(e,a)};
mi=function(){const n=S.mist.length;if(n){const k=(S.mi+1)%n;if(isC(S.mist[k])){S.mi=k;S.ex=S.mist[k];S.d='comp';$('#M').innerHTML=exH(S.ex)+'<div class=row><button onclick="mi()">Next mistake</button></div>';pal();nav();return}}oldMi()};
const cpal=()=>'<div class=row>'+[':=','∸','≠','≤','≥','∧','∨','¬','(',')'].map(s=>`<button onmousedown="event.preventDefault()" onclick="cins('${s}')">${s}</button>`).join('')+'</div>';
pal=function(){if(S.d=='comp')$('#M').insertAdjacentHTML('beforeend',cpal());else oldPal()};
window.cins=s=>{const t=(typeof last!=='undefined'&&last&&document.body.contains(last))?last:$('textarea,input');if(!t)return;t.focus();const a=t.selectionStart??t.value.length,b=t.selectionEnd??a;t.value=t.value.slice(0,a)+s+t.value.slice(b);t.selectionStart=t.selectionEnd=a+s.length};

/* ---------- While lab ---------- */
const MUL=L(['begin','  Z:=0;','  U:=0;','  while U≠Y do','  begin','    V:=0;','    while V≠X do','    begin','      V:=succ(V);','      Z:=succ(Z)','    end;','    U:=succ(U)','  end','end']);
const WPX=[
 ['Z := X + Y',L(['begin','  Z:=X;','  U:=0;','  while U≠Y do','  begin','    Z:=succ(Z);','    U:=succ(U)','  end','end']),'X=3, Y=4','Z'],
 ['Z := X ∸ Y',L(['begin','  Z:=X;','  U:=0;','  while U≠Y do','  begin','    Z:=pred(Z);','    U:=succ(U)','  end','end']),'X=3, Y=5','Z'],
 ['Z := X * Y (basic statements only)',MUL,'X=3, Y=4','Z'],
 ['Z := X div Y',L(['begin','  W:=succ(X);','  Z:=0;','  U:=0;','  while W≠U do','  begin','    Z:=succ(Z);','    W:=W∸Y','  end;','  Z:=pred(Z)','end']),'X=17, Y=5','Z'],
 ['Z := X mod Y',L(['begin','  W:=succ(X);','  Z:=0;','  U:=0;','  while W≠U do','  begin','    Z:=W;','    W:=W∸Y','  end;','  Z:=pred(Z)','end']),'X=17, Y=5','Z'],
 ['φ³(x,y,z) = ⌊(x+y)/2⌋ + z (slides)',PR.half,'3, 2, 1',''],
 ['Slide program: X1 := 0 then count up',PR.p1,'4, 2',''],
 ['Macro-test: while (X1<X2) ∨ (X2≥X3)',PR.mt,'1, 5, 2',''],
 ['if-then-else (max)',PR.max,'3, 8',''],
 ['repeat … until',PR.rep,'5',''],
 ['Universal macro  Z := U(X, Y)  (X = code of "X1 := succ(X1)")','begin\n  Z:=U(X,Y)\nend',()=>'X='+CP.cod('begin\n  X1:=succ(X1)\nend')+', Y=7','Z']];
function wpLab(){const s=S.wp||{ex:0};
 $('#M').innerHTML=`<div class=card><h3>While program</h3><div class=row><select id=wpex onchange="wpLoad(+this.value)">${WPX.map((x,i)=>`<option value=${i}>${esc(x[0])}</option>`).join('')}</select></div>
<textarea id=wpsrc class=code rows=13 spellcheck=false></textarea>
<div class=row><input id=wpin style="flex:2;min-width:150px" placeholder="Input:  3, 2, 1   or   X=3, Y=4"><input id=wpout style="flex:1;min-width:90px" placeholder="output var"></div>
${cpal()}<div class=row><button class=on onclick="wpRun()">Run</button></div>
<span class=mu>Positional inputs go to X1, X2, … and the result is X1: that is the semantic function φ<sub>P</sub><sup>(j)</sup>. With named inputs choose the output variable. Macros (X+Y, X∸Y, X*Y, div, mod, tests, if, repeat, Z:=n, U(X,Y)) run directly; they mean the same as their expansion.</span></div>
<div id=wpres></div>
<div class=card><h3>Macro-tests: building E<sub>T</sub></h3><input id=etin placeholder="e.g.  Z≥Y ∨ Z>X"><input id=ets style="margin-top:6px" placeholder="optional state, e.g.  X=2, Y=1, Z=5"><div class=row><button class=on onclick="etRun()">Build E_T</button></div></div><div id=etres></div>`;
 wpLoad(s.ex,s)}
window.wpLoad=(i,s)=>{const e=WPX[i];$('#wpex').value=i;$('#wpsrc').value=s&&s.src!=null?s.src:e[1];$('#wpin').value=s&&s.inp!=null?s.inp:(typeof e[2]=='function'?e[2]():e[2]);$('#wpout').value=s&&s.out!=null?s.out:e[3];S.wp={ex:i};wpRun()};
function pin(s){s=s.trim();const init={};let pos=null;if(!s)return{init,pos:[]};
 if(/=/.test(s))s.split(/[,;]/).forEach(x=>{const m=x.match(/^\s*([A-Za-z_]\w*)\s*=\s*(\d+)\s*$/);if(!m)throw Error('Cannot read "'+x.trim()+'". Use X=3, Y=4 or 3, 4');init[m[1]]=BigInt(m[2])});
 else{pos=s.split(/[,;\s]+/).filter(Boolean).map(x=>{if(!/^\d+$/.test(x))throw Error('Inputs are natural numbers: "'+x+'"');return BigInt(x)});pos.forEach((v,i)=>init['X'+(i+1)]=v)}
 return{init,pos}}
window.wpRun=()=>{S.wp={...S.wp,src:$('#wpsrc').value,inp:$('#wpin').value,out:$('#wpout').value};out(()=>{
 const P=CP.parse($('#wpsrc').value),{init,pos}=pin($('#wpin').value),r=CP.run(P,init,{trace:true,max:300000}),F=CP.feats(P);
 const ov=$('#wpout').value.trim()||(pos?'X1':(P.vars.includes('Z')?'Z':'X1'));
 const val=r.ok?String(r.st[ov]||0n):null,k=r.vk.length;
 let h=r.ok?'<b class=ok>Halts</b> · ':'<b class=no>Does not halt</b> within 300000 statements (or a division by 0 / huge number): the semantic function is <b>⊥</b>.<br>';
 if(r.ok)h+=(pos?'φ<sub>P</sub><sup>('+pos.length+')</sup>('+pos.join(', ')+') = ':ov+' = ')+'<b>'+val+'</b>';
 if(pos&&P.vk.every(v=>/^X\d+$/.test(v)))h+='<br><span class=mu>k = '+k+' variable'+(k>1?'s':'')+', j = '+pos.length+': '+(k>=pos.length?'k ≥ j, â₀ = '+fmtV(r.v0):'k < j, only the first '+k+' inputs are used, â₀ = '+fmtV(r.v0))+'</span>';
 h+='<br><span class=mu>'+r.steps+' statements executed · variables: '+r.vk.join(', ')+'</span><br><span class=mu>Macros used: '+(F.size?[...F].map(x=>NM[x]).join(', '):'none, only basic statements')+'</span>'+(r.ok?'':'')+trT(r);return h},'#wpres')};
window.etRun=()=>out(()=>{const T=CP.parseTest($('#etin').value);const lines=[];const seen=new Set();
 (function w(t){const s=CP.ts(t,1);if(seen.has(s))return;seen.add(s);(t.and||t.or||(t.not?[t.not]:[])).forEach(w);lines.push('E<sub>'+esc(s)+'</sub> = '+esc(CP.etExpr(t)))})(T);
 let h='<b>T = '+esc(CP.ts(T,1))+'</b><div class=f style="font-size:15px">'+lines.map(x=>'<div class=ln>'+x+'</div>').join('')+'</div><span class=mu>Bottom-up from the inductive rules: E<sub>X&lt;Y</sub> = Y∸X, E<sub>T1∧T2</sub> = E<sub>T1</sub>*E<sub>T2</sub>, E<sub>T1∨T2</sub> = E<sub>T1</sub>+E<sub>T2</sub>, E<sub>¬T</sub> = 1∸E<sub>T</sub>.</span><br>Then <code>while T do δ</code> becomes:'+pre(L(['begin','  U := E_T;','  V := 0;','  while U≠V do','  begin','    δ;','    U := E_T   (recomputed: δ may change T)','  end','end']));
 const st=$('#ets').value.trim();if(st){const m={};st.split(/[,;]/).forEach(x=>{const q=x.match(/^\s*([A-Za-z_]\w*)\s*=\s*(\d+)\s*$/);if(!q)throw Error('State: X=2, Y=1');m[q[1]]=BigInt(q[2])});const g=n=>m[n]||0n;h+='At this state T is <b class='+(CP.evalT(T,g)?'ok>true':'no>false')+'</b> and E<sub>T</sub> = <b>'+CP.evalE(CP.parseExpr(CP.etExpr(T).replace(/∸/g,'-')),g)+'</b>.'}
 return h},'#etres');

/* ---------- Turing lab ---------- */
const TMX=[
 ['x + y (slides)',L([TM_ADD,'final: q2']),'2, 1'],
 ['2x (slides)',L([TM_DBL,'final: qf']),'3'],
 ['x + 1',L([TM_SUCC,'final: qf']),'4'],
 ['f(x) = 0 (erase)',L([TM_ERASE,'final: q0']),'4'],
 ['Composition I: φ(x) = f(0,x), f = x+y',L(['(p0, 1, 1, L, p0)','(p0, 0, 0, L, p1)','(p1, 0, 1, N, q0)','// M1 = x+y',TM_ADD,'final: q2']),'3'],
 ['Composition II: x+1 if y=0, else g(x,y) = x+y',L(['(p0, 1, 1, R, p0)','(p0, 0, 0, R, p1)','(p1, 1, 1, R, p2)','(p2, 0, 0, L, p3)','(p3, 1, 0, N, qf)','(p2, 1, 1, L, p4)','(p4, 1, 1, L, p4)','(p5, 1, 1, L, p5)','(p5, 0, 0, R, q0)','(p4, 0, 0, L, p5)','// M1 = x+y',TM_ADD,'final: q2, qf']),'2, 3'],
 ['Composition III: φ(x,y) = g(2x,y), g = x+y',L(['(p0, 1, 1, R, p1)','(p1, 1, 0, L, p2)','(p2, 1, 1, L, p2)','(p2, 0, 1, R, p3)','(p3, 1, 1, R, p3)','(p3, 0, 1, R, p1)','(p1, 0, 0, L, p4)','(p4, 1, 1, L, p4)','(p4, 0, 0, R, q0)','// M1 = x+y',TM_ADD,'final: q2']),'2, 3'],
 ['Never halts',L([TM_LOOP,'final: q1']),'2']];
function tmLab(){const s=S.tmx||{ex:0};
 $('#M').innerHTML=`<div class=card><h3>Turing machine</h3><div class=row><select id=tmex onchange="tmLoad(+this.value)">${TMX.map((x,i)=>`<option value=${i}>${esc(x[0])}</option>`).join('')}</select></div>
<textarea id=tmsrc class=code rows=12 spellcheck=false></textarea>
<div class=row><input id=tmin style="flex:1" placeholder="Input, e.g.  2, 1"></div>
<div class=row><button class=on onclick="tmRun()">Run</button></div>
<span class=mu>One transition per line: <code>(q0, 1, 0, R, q1)</code> = in q0 reading 1: write 0, move right, go to q1 (or <code>T(q0,1)=(0,R,q1)</code>). Moves L, R, N, H (halt). The first line fixes the initial state; <code>final: q2, qf</code> lists the final states (if omitted, states without outgoing transitions). Blank = 0; <code>//</code> starts a comment. The input is unary, n ↦ n+1 ones, blocks separated by one 0, head on the first 1. The result is the number of 1s when the machine halts in a final state.</span></div><div id=tmres></div>`;
 tmLoad(s.ex,s)}
window.tmLoad=(i,s)=>{const e=TMX[i];$('#tmex').value=i;$('#tmsrc').value=s&&s.src!=null?s.src:e[1];$('#tmin').value=s&&s.inp!=null?s.inp:e[2];S.tmx={ex:i};tmRun()};
function pargs(s){const a=s.split(/[,;\s]+/).filter(Boolean).map(x=>{if(!/^\d+$/.test(x))throw Error('Inputs are natural numbers separated by commas');return +x});if(!a.length)throw Error('Write at least one input number');return a}
function tapeHTML(id){const p=id.split(' ');let l='',q,r;if(p.length==3)[l,q,r]=p;else[q,r]=p;
 const cells=[...l].map(c=>({c})).concat([...(r||'0')].map((c,i)=>({c,h:i==0})));const pad=()=>({c:'0',b:1});
 return '<div class=tape>'+[pad(),pad(),...cells,pad(),pad()].map(x=>`<div class=cw><small>${x.h?esc(q):'&nbsp;'}</small><div class="cell ${x.h?'hd':''} ${x.b?'mu':''}">${x.c}</div></div>`).join('')+'</div>'}
window.tmShow=k=>{const r=S.tmr;if(!r)return;k=Math.max(0,Math.min(r.ids.length-1,k));$('#tmk').value=k;$('#tmv').innerHTML='<b>Step '+k+'</b> of '+(r.ids.length-1)+' · <code>'+esc(r.ids[k])+'</code>'+tapeHTML(r.ids[k])};
window.tmRun=()=>{S.tmx={...S.tmx,src:$('#tmsrc').value,inp:$('#tmin').value};out(()=>{
 const args=pargs($('#tmin').value),g=tmGo($('#tmsrc').value,args,null,5000),r=g.r;S.tmr=r;
 return '<b>'+(r.final?'<span class=ok>Halts in a final state</span>':r.halted?'<span class=no>Halts in a non-final state</span>':'<span class=no>Does not halt</span>')+'</b><br>φ<sub>M</sub><sup>('+args.length+')</sup>('+args.join(', ')+') '+(r.final?'= <b>'+r.result+'</b> (number of 1s on the tape)':'= ⊥')+'<br><span class=mu>'+r.steps+' moves · initial state '+esc(g.M.init)+' · final states {'+[...g.fin].map(esc).join(', ')+'}</span>'
  +'<div class=row><button onclick="tmShow(+$(\'#tmk\').value-1)">←</button><input type=range id=tmk min=0 max='+(r.ids.length-1)+' value=0 style="flex:1;width:auto;min-width:120px" oninput="tmShow(+this.value)"><button onclick="tmShow(+$(\'#tmk\').value+1)">→</button></div><div id=tmv></div>'
  +'<details class=card><summary>Whole computation sequence</summary>'+idsHTML(r.ids)+'</details>'},'#tmres');if(S.tmr&&$('#tmk'))tmShow(0)};

/* ---------- Code, universality, s-m-n ---------- */
const FRX=[['successor: X1 := succ(X1)','begin\n  X1:=succ(X1)\nend','7'],['doubling: X1 := X1 + X1','begin\n  X1:=X1+X1\nend','5'],['x ∸ y (arity 2: y∸x)',PR.sub,'3, 9'],['x * y',PR.mul,'4, 6'],['Slide example (X1 := 0)',Q,'3']];
function frLab(){const s=S.fr||{};
 $('#M').innerHTML=`<div class=card><h3>1 · Encoding: cod and decod</h3><div class=row><select id=frex onchange="frEx(+this.value)">${FRX.map((x,i)=>`<option value=${i}>${esc(x[0])}</option>`).join('')}</select></div>
<textarea id=frp class=code rows=7 spellcheck=false>${esc(s.p!=null?s.p:Q)}</textarea>
<div class=row><button class=on onclick="frCod()">cod(P)</button></div><div id=frc></div>
<h3>decod(n)</h3><input id=frn placeholder="a natural number n" value="${esc(s.n||'')}"><div class=row><button class=on onclick="frDec()">decod(n)</button><button onclick="$('#frn').value='0';frDec()">n = 0</button><button onclick="$('#frn').value='33482460930773914958281235596343704383076';frDec()">n from the slides</button></div><div id=frd></div></div>
<div class=card><h3>2 · Universality: Φ(e, x₁,…,x<sub>j</sub>) = φ<sub>e</sub><sup>(j)</sup>(x₁,…,x<sub>j</sub>)</h3>
<div class=row><input id=fre style="flex:2;min-width:150px" placeholder="e (the code of a program)" value="${esc(s.e||'')}"><input id=frx style="flex:1;min-width:100px" placeholder="x₁, …, x_j" value="${esc(s.x||'')}"></div>
<div class=row><button class=on onclick="frUni()">Compute Φ</button><button onclick="$('#fre').value=String(CP.cod($('#frp').value));frUni()">e := cod(P) above</button></div><div id=fru></div>
<span class=mu>Φ is computable: decode e, simulate the program on the inputs and return the result. In a while program it is the macro <code>Z := U(X, Y)</code> (try it in the While lab); if φ<sub>e</sub> is undefined the macro never ends.</span></div>
<div class=card><h3>3 · Parametrization (s-m-n)</h3>
<textarea id=frq class=code rows=8 spellcheck=false>${esc(s.q!=null?s.q:PR.mul)}</textarea>
<div class=row><input id=frC style="flex:1" placeholder="constants C₁,…,C_m (fixed)" value="${esc(s.C||'5')}"><input id=frX style="flex:1" placeholder="free inputs x₁,…,x_n (to test)" value="${esc(s.X||'4')}"></div>
<div class=row><button class=on onclick="frSmn()">Build Q</button></div><div id=frs></div></div>`;
 frCod();frDec();frUni();frSmn()}
window.frEx=i=>{const e=FRX[i];$('#frp').value=e[1];$('#frx').value=e[2];$('#fre').value=String(CP.cod(e[1]));frCod();frUni()};
const keep=()=>{S.fr={p:$('#frp').value,n:$('#frn').value,e:$('#fre').value,x:$('#frx').value,q:$('#frq').value,C:$('#frC').value,X:$('#frX').value}};
const big=s=>{s=String(s).trim().replace(/[\s_]/g,'');if(!/^\d+$/.test(s))throw Error('Write a natural number');return BigInt(s)};
window.frCod=()=>{keep();out(()=>{const src=CP.asc($('#frp').value);const c=CP.cod(src),bs=CP.bits(src);
 const cut=bs.length>40;
 return '<b>cod(P)</b> = <div class=f style="word-break:break-all;white-space:normal">'+c+'</div><span class=mu>'+String(c).length+' digits · '+src.length+' characters × 8 bits = '+src.length*8+' bits</span>'+
 '<div class=sc><table><tr><th>char<th>ASCII<th>8 bits</tr>'+[...src].slice(0,cut?40:src.length).map((ch,i)=>'<tr><td>'+(ch=='\n'?'⏎ (newline)':ch==' '?'␣ (space)':esc(ch))+'<td>'+ch.charCodeAt(0)+'<td>'+bs[i]+'</tr>').join('')+'</table></div>'+(cut?'<span class=mu>… first 40 characters shown</span><br>':'')+
 '<span class=mu>Symbols outside ASCII are written as in the keyboard (≠ as !=, ∸ as -, ≤ as &lt;=). The binary expansion of cod(P) is the concatenation of the 8-bit codes. Newlines and spaces count, so rewriting the same program with other spacing gives another code. cod is total, one-to-one and computable.</span>'},'#frc')};
window.frDec=()=>{keep();if(!$('#frn').value.trim()){$('#frd').innerHTML='';return}out(()=>{const n=big($('#frn').value),d=CP.decod(n);
 return (d.ok?'<b class=ok>n codes a program:</b>':'<b class=no>n does not code any program</b>, so decod(n) = Q (a fixed program):')+pre(d.src)+'cod(decod(n)) '+(CP.cod(d.src)==n?'= n ✓':'= '+String(CP.cod(d.src)).slice(0,60)+(String(CP.cod(d.src)).length>60?'…':'')+' ≠ n')+'<br><span class=mu>decod(cod(P)) = P always, but cod(decod(n)) = n only when n is the code of a program (cod is not onto: 0 codes nothing). decod is total: it returns Q = begin X1:=0 end otherwise.</span>'},'#frd')};
window.frUni=()=>{keep();if(!$('#fre').value.trim()){$('#fru').innerHTML='';return}out(()=>{const e=big($('#fre').value),xs=$('#frx').value.split(/[,;\s]+/).filter(Boolean).map(big);if(!xs.length)throw Error('Write the inputs x₁,…,x_j');
 const d=CP.decod(e),r=CP.sem(d.P,xs.map(String),{max:300000,trace:false});
 return 'P = decod(e):'+pre(d.src)+(d.ok?'':'<span class=mu>(e is not a code: decod returns Q.)</span><br>')+'Φ<sup>('+(xs.length+1)+')</sup>(e, '+xs.join(', ')+') = φ<sub>e</sub><sup>('+xs.length+')</sup>('+xs.join(', ')+') = <b>'+(r.ok?String(r.st.X1||0n):'⊥ (does not halt)')+'</b>'},'#fru')};
window.frSmn=()=>{keep();out(()=>{const C=$('#frC').value.split(/[,;\s]+/).filter(Boolean).map(big),X=$('#frX').value.split(/[,;\s]+/).filter(Boolean).map(big);if(!C.length||!X.length)throw Error('Write at least one constant and one free input');
 const m=C.length,n=X.length,Qs=CP.smn($('#frq').value,m,n,C.map(String)),Pp=CP.parse($('#frq').value),Qp=CP.parse(Qs);
 const vq=CP.out(Qp,X.map(String),{max:300000}),vp=CP.out(Pp,[...C,...X].map(String),{max:300000});
 return 'm = '+m+' fixed, n = '+n+' free. The new program Q:'+pre(Qs)+'φ<sub>Q</sub><sup>('+n+')</sup>('+X.join(', ')+') = <b>'+(vq===null?'⊥':vq)+'</b> &nbsp; φ<sub>P</sub><sup>('+(m+n)+')</sup>('+[...C,...X].join(', ')+') = <b>'+(vp===null?'⊥':vp)+'</b> '+(vq===vp?'<b class=ok>equal ✓</b>':'<b class=no>different</b>')+'<br>cod(Q) = <span style="word-break:break-all">'+CP.cod(Qs)+'</span><br><span class=mu>s<sub>n</sub><sup>m</sup>(e, C₁,…,C_m) = cod(Q): it is computed by pure text manipulation from cod(P) and the constants, so it is total and computable. φ<sub>s(e,C)</sub><sup>(n)</sup>(x) = φ<sub>e</sub><sup>(m+n)</sup>(C, x).</span>'},'#frs')};

/* ---------- Tutorial ---------- */
const openWP=i=>{S.m='wp';S.wp={ex:i};go()},openTM=i=>{S.m='tm';S.tmx={ex:i};go()};
window.openWP=openWP;window.openTM=openTM;window.openFR=()=>{S.m='fr';go()};


/* ---------- finish ---------- */
const st=document.createElement('style');st.textContent='textarea.code{font:14px/1.35 ui-monospace,Menlo,Consolas,monospace;white-space:pre;overflow:auto;tab-size:2}.tape{display:flex;flex-wrap:wrap;gap:2px;margin:8px 0}.cw{text-align:center;width:30px}.cw small{display:block;height:15px;font:600 11px ui-monospace,monospace;color:var(--ac);overflow:hidden}.cell{border:1px solid var(--bd);border-radius:4px;font:16px ui-monospace,monospace;padding:2px 0}.cell.hd{background:var(--ac);color:var(--bg);border-color:var(--ac);font-weight:700}.cell.mu{opacity:.55}';document.head.appendChild(st);
nav();
})();
