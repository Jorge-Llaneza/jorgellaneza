
/* ===== Test tab: full exams ===== */
(function(){
const root=document.getElementById('u5');const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;');
const hist=()=>{try{return JSON.parse(localStorage.getItem('mp64tests'))||[]}catch(e){return[]}};
let tm=null;const shuf=a=>a.slice().sort(()=>Math.random()-.5);
function setup(){clearInterval(tm);const h=hist();
 root.innerHTML=`<h1>▌Test — take an exam</h1><p class="sub">A mix of true/false, calculation and concept questions from your sheets. Timed, graded out of 10.</p>
 <div class="card"><h2>📝 New test</h2><p class="mut">${XQ.length} concept questions · ${EXD.length} exam-sheet exercises · ${GEN.length} random calculation types · ${SIMS.length} simulators</p>
 <div class="frm"><label><input type="radio" name="tK" value="g" checked> Global (all units)</label><label><input type="radio" name="tK" value="u"> Unit (choose)</label><label><input type="radio" name="tK" value="s"> Usual</label></div>
 <div id="tUw" class="frm" style="display:none">${[1,2,3,4].map(n=>`<label><input type="checkbox" class="tUc" value="u${n}"${n===1?' checked':''}> Unit ${n}</label>`).join('')}</div>
 <div id="tSw" class="frm" style="display:none"><select id="tUs"><option value="u1,u2">Units 1 &amp; 2</option><option value="u3,u4">Units 3 &amp; 4</option></select></div>
 <div class="frm"><label>Questions <select id="tN"><option>6</option><option selected>10</option><option>15</option><option>20</option><option>30</option><option>40</option></select></label><label>Difficulty <select id="tD"><option value="">Mixed</option><option value="h">Hard questions only</option></select></label></div>
 <p class="mut">Time: 1.5 minutes per question.</p><div class="btns"><button class="pri" id="tG">▶ Start test</button></div></div>
 <div class="card"><h2>🧪 Simulator practice</h2><p class="mut">One exercise at a time with instant feedback: cache trace, branch predictor, paging, pipeline timeline and MESI.</p><div id="tSP"></div></div>
 <div class="card"><h2>📈 Your last tests</h2>${h.length?h.slice(-6).reverse().map(x=>`<div class="mis" style="border-left:6px solid ${x.g>=5?'#43a047':'#e53935'}"><b>${x.g.toFixed(1)}/10</b> · ${x.s==='all'?'Global':/^u\d$/.test(x.s)?'Unit '+x.s[1]:x.s} · ${x.n} questions · ${x.d}</div>`).join(''):'<p class="mut">No tests yet.</p>'}</div>`;
 const kind=()=>root.querySelector('[name=tK]:checked').value,sync=()=>{root.querySelector('#tUw').style.display=kind()==='u'?'flex':'none';root.querySelector('#tSw').style.display=kind()==='s'?'flex':'none'};
 root.querySelectorAll('[name=tK]').forEach(r=>r.onchange=sync);
 root.querySelector('#tG').onclick=()=>{const k=kind();let sc=['u1','u2','u3','u4'],lb='Global';
  if(k==='u'){sc=[...root.querySelectorAll('.tUc:checked')].map(c=>c.value);if(!sc.length)sc=['u1'];lb='Unit '+sc.map(x=>x[1]).join('+')}
  if(k==='s'){sc=root.querySelector('#tUs').value.split(',');lb='Usual '+sc.map(x=>x[1]).join('+')}
  start(sc,+root.querySelector('#tN').value,!!root.querySelector('#tD').value,lb)};simPractice()}
function start(scope,n,hard,label){const ok=e=>scope.includes(e.u);
 const TF=shuf(EXD.filter(e=>e.tf&&ok(e))),CA=shuf(EXD.filter(e=>!e.tf&&ok(e)&&parseSol(e.sol).length>=1)),MC=shuf(XQ.filter(x=>ok(x)&&(!hard||x.d)));
 const SM=SIMS.filter(z=>scope.includes(z.u)),nT=Math.round(n*.1),nC=Math.round(n*.25),nG=Math.round(n*.15),nS=SM.length?Math.round(n*.25):0;let Q=[...TF.slice(0,nT).map(e=>({t:'tf',e})),...CA.slice(0,nC).map(e=>({t:'ca',e,ps:parseSol(e.sol)})),...Array.from({length:nG},()=>{let g,t=0;do{g=GEN[Math.floor(Math.random()*GEN.length)]()}while(!scope.includes(g.u)&&t++<40);return{t:'gn',g}}),...Array.from({length:nS},()=>({t:'sim',s:SM[Math.floor(Math.random()*SM.length)].make()})),...MC.slice(0,n-nT-nC-nG-nS).map(x=>({t:'mc',x}))];
 const rest=shuf([...TF.slice(nT),...CA.slice(nC),...MC.slice(n-nT-nC-nG-nS)]);
 while(Q.length<n&&rest.length){const e=rest.pop();Q.push(e.tf!==undefined?(e.tf?{t:'tf',e}:{t:'ca',e,ps:parseSol(e.sol)}):{t:'mc',x:e})}
 Q=shuf(Q);let left=Math.round(n*90);
 root.innerHTML=`<div class="card" style="position:sticky;top:60px;z-index:5"><b>📝 Test · ${Q.length} questions</b> <span id="tT" style="float:right;font-weight:700"></span><div class="bar"><i id="tP" style="width:0"></i></div></div><div id="tQ"></div><div class="btns"><button class="pri" id="tF">Finish test</button><button id="tX">Quit</button></div><div id="tR"></div>`;
 const box=root.querySelector('#tQ');
 box.innerHTML=Q.map((q,k)=>{let b='';
  if(q.t==='tf')b=`<p>${esc(q.e.q)}</p>`+q.e.st.map(s=>`<label style="display:block;margin:4px 0"><input type="checkbox" data-q="${k}" data-l="${s[0]}"> ${esc(s)}</label>`).join('');
  else if(q.t==='ca')b=`<pre style="white-space:pre-wrap;font:inherit;border-left:4px solid var(--acc,#fb8c00);padding:8px 12px;background:#8881;border-radius:0 10px 10px 0">${esc(q.e.q)}</pre>`+q.ps.map((x,j)=>`<p style="margin:5px 0"><code>${esc(x.p)}</code> <input type="number" step="any" data-q="${k}" data-j="${j}" style="width:110px"></p>`).join('');
  else if(q.t==='sim')b=q.s.html(k);
  else if(q.t==='gn')b=`<p>${q.g.q}</p><p><input type="number" step="any" data-q="${k}" data-j="0" style="width:130px"></p>`;
  else b=`<p>${q.x.q}</p>`+q.x.c.map((c,j)=>`<label style="display:block;margin:4px 0"><input type="radio" name="q${k}" data-q="${k}" data-j="${j}"> ${c}</label>`).join('');
  return `<div class="card" id="tc${k}"><h2>Q${k+1} <small class="mut">${q.t==='tf'?'true/false · select the TRUE statements':q.t==='ca'?'calculation · fill each line':q.t==='sim'?'simulation · '+q.s.tag:q.t==='gn'?'calculation · type the result':'concept'}</small></h2>${b}</div>`}).join('');
 const tick=()=>{root.querySelector('#tT').textContent='⏱ '+Math.floor(left/60)+':'+String(left%60).padStart(2,'0');const a=box.querySelectorAll('input:checked').length+[...box.querySelectorAll('input[type=number]')].filter(i=>i.value!=='').length;root.querySelector('#tP').style.width=Math.min(100,a/Q.length*100)+'%';if(left--<=0)fin()};
 const fin=()=>{clearInterval(tm);let sc=0,h='';
  Q.forEach((q,k)=>{let p=0,ex='';const c=document.getElementById('tc'+k);
   if(q.t==='tf'){const g=[...box.querySelectorAll(`[data-q="${k}"]:checked`)].map(i=>i.dataset.l).join('');p=g===q.e.ans.join('')?1:0;ex=`True: <b>${q.e.ans.join(', ')||'NONE'}</b> (you: ${g||'none'})${q.e.why?'<br>'+esc(q.e.why):''}`}
   else if(q.t==='ca'){let ok=0;q.ps.forEach((x,j)=>{const i=box.querySelector(`[data-q="${k}"][data-j="${j}"]`);const r=okv(parseFloat(i.value),x.v);if(r)ok++;i.style.outline='2px solid '+(r?'#2e7d32':'#c62828')});p=ok/q.ps.length;ex=`<pre style="white-space:pre-wrap;font:inherit;margin:0">${esc(q.e.sol)}</pre>`}
   else if(q.t==='sim'){const r=q.s.grade(box,k);p=r.p;ex=r.ex}
   else if(q.t==='gn'){const i=box.querySelector(`[data-q="${k}"]`),r=okv(parseFloat(i.value),q.g.a);p=r?1:0;i.style.outline='2px solid '+(r?'#2e7d32':'#c62828');ex=q.g.w}
   else{const s=box.querySelector(`[data-q="${k}"]:checked`);p=s&&+s.dataset.j===q.x.a?1:0;ex=`Correct: <b>${q.x.c[q.x.a]}</b>. ${q.x.w}`}
   sc+=p;c.style.borderLeft='6px solid '+(p===1?'#43a047':p>0?'#fb8c00':'#e53935');c.insertAdjacentHTML('beforeend',`<div class="formula"><b>${p===1?'✔ Correct':p>0?'◐ Partly ('+Math.round(p*100)+'%)':'✘ Wrong'}</b><br>${ex}</div>`)});
  const g=sc/Q.length*10,hs=hist();hs.push({g,n:Q.length,s:label,d:new Date().toLocaleDateString()});try{localStorage.setItem('mp64tests',JSON.stringify(hs.slice(-20)))}catch(e){}
  root.querySelector('#tR').innerHTML=`<div class="card" style="text-align:center"><h2>${g>=5?'Passed':'Keep practising'}</h2><div style="font-size:42px;font-weight:800">${g.toFixed(1)}<small>/10</small></div><div class="btns" style="justify-content:center"><button class="pri" id="tA">New test</button></div></div>`;
  root.querySelector('#tF').disabled=true;root.querySelector('#tA').onclick=setup;root.querySelector('#tR').scrollIntoView({behavior:'smooth'})};
 root.querySelector('#tF').onclick=fin;root.querySelector('#tX').onclick=()=>{if(confirm('Quit this test?'))setup()};tick();tm=setInterval(tick,1000)}
addEventListener('load',setup);
})();
