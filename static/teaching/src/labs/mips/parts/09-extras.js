
/* ===== Extras: study panel (stats, mock exam, cheat sheet, theme, reset) ===== */
(function(){
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;');
const J=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))||d}catch(e){return d}};
const today=()=>Math.floor(Date.now()/864e5);
const touch=()=>{const d=J('mp64days',[]),t=today();if(!d.includes(t)){d.push(t);try{localStorage.setItem('mp64days',JSON.stringify(d.slice(-400)))}catch(e){}}};
touch();document.addEventListener('click',touch);
const streak=()=>{const d=new Set(J('mp64days',[]));let t=today(),n=0;if(!d.has(t))t--;while(d.has(t)){n++;t--}return n};
const st=document.createElement('style');st.textContent=`
#mpFab{position:fixed;right:12px;bottom:12px;z-index:99998;height:48px;padding:0 18px 0 14px;border-radius:26px;display:flex;align-items:center;gap:8px;font:700 14px/1 system-ui,sans-serif;background:var(--acc,#fb8c00);color:#fff;border:0;box-shadow:0 3px 12px #0006;animation:mppulse 1.8s ease 3}
#mpFab svg{width:24px;height:24px;flex:none}
@keyframes mppulse{0%{box-shadow:0 3px 12px #0006,0 0 0 0 #fb8c00aa}70%{box-shadow:0 3px 12px #0006,0 0 0 14px #fb8c0000}100%{box-shadow:0 3px 12px #0006,0 0 0 0 #fb8c0000}}
#mpHint{position:fixed;right:12px;bottom:70px;z-index:99998;max-width:240px;background:#263238;color:#fff;padding:10px 28px 10px 12px;border-radius:12px;font:13px/1.35 system-ui,sans-serif;box-shadow:0 4px 14px #0006;animation:mpfade .4s}
#mpHint:after{content:'';position:absolute;right:30px;bottom:-6px;border:6px solid transparent;border-top-color:#263238;border-bottom:0}
#mpHint b{display:block;margin-bottom:2px}#mpHint i{position:absolute;right:8px;top:6px;cursor:pointer;font-style:normal;opacity:.7}
@media(max-width:420px){#mpFab span{display:none}#mpFab{padding:0 12px}}
#mpModal{position:fixed;inset:0;background:#000a;z-index:100000;display:none;align-items:flex-start;justify-content:center;padding:4vh 10px;overflow:auto}
#mpModal.on{display:flex;animation:mpfade .2s}
#mpBox{background:var(--card,Canvas);color:var(--fg,CanvasText);max-width:780px;width:100%;border-radius:16px;padding:16px 18px;box-shadow:0 10px 40px #0008}
#mpBox h2{margin:0 0 8px}.mpRow{display:flex;gap:8px;flex-wrap:wrap;margin:10px 0}
.mpStat{flex:1;min-width:110px;text-align:center;padding:10px;border-radius:12px;background:#8881}.mpStat b{display:block;font-size:24px}
@media print{body>*:not(#mpModal){display:none!important}#mpModal{position:static;background:none;display:block}#mpFab,.mpNoPrint{display:none!important}}`;
document.head.appendChild(st);
const fab=document.createElement('button');fab.id='mpFab';fab.title='Study tools: mock exam, formula sheet, progress';fab.setAttribute('aria-label','Open study tools');fab.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11.5V16c0 1.5 3 3 6 3s6-1.5 6-3v-4.5"/><path d="M22 9v6"/></svg><span>Study tools</span>';document.body.appendChild(fab);
const M=document.createElement('div');M.id='mpModal';M.innerHTML='<div id="mpBox"></div>';document.body.appendChild(M);
const box=M.firstChild,open=()=>{M.classList.add('on')},close=()=>{M.classList.remove('on');clearInterval(tm)};
M.addEventListener('click',e=>{if(e.target===M)close()});document.addEventListener('keydown',e=>{if(e.key==='Escape')close()});
let tm=null;
const cnt=k=>Object.keys(J(k,{})).filter(x=>!/^dn/.test(x)).length;
function home(){clearInterval(tm);const lessons=cnt('mp64u1')+cnt('mp64u4')+cnt('mp64learn')+cnt('mp64u3learn'),ex=cnt('mp64exu1')+cnt('mp64exu2')+cnt('mp64exu3')+cnt('mp64exu4');
 box.innerHTML=`<h2>🎓 Study tools <button class="mpNoPrint" id="mpX" style="float:right">✕</button></h2>
 <p class="mut" style="margin:0">Practise for the exam and see how you are doing.</p><div class="mpRow"><div class="mpStat"><b>🔥 ${streak()}</b>day streak</div><div class="mpStat"><b>📘 ${lessons}</b>lessons done</div><div class="mpStat"><b>📝 ${ex}</b>exercises solved</div><div class="mpStat"><b>📅 ${J('mp64days',[]).length}</b>days studied</div></div>
 <p style="margin:0"><b>Next up:</b> ${nextUp()||'everything done 🎉'}</p><div class="mpRow"><button class="pri" id="mpE">🎯 Mock exam (5 true/false, 8 min)</button><button id="mpC">📋 Cheat sheet of all formulas</button><button id="mpK2">🃏 Flashcards (32)</button><button id="mpD">✍️ Random calculation exercise</button><button id="mpL">🧮 Toolbox & converters</button><button id="mpT">🌓 Light / dark</button><button id="mpR">🗑 Reset progress</button></div><p class="mut" style="font-size:12px;margin:6px 0 0">⌨️ Shortcuts: Enter checks your answer · ← → switch lessons · 🎓 buttons guide you step by step</p>`;
 box.querySelector('#mpX').onclick=close;box.querySelector('#mpE').onclick=exam;box.querySelector('#mpC').onclick=sheet;box.querySelector('#mpK2').onclick=cards;box.querySelector('#mpD').onclick=drill;box.querySelector('#mpL').onclick=tools;
 box.querySelector('#mpT').onclick=()=>{const d=document.documentElement;d.dataset.theme=d.dataset.theme==='dark'?'light':'dark'};
 box.querySelector('#mpR').onclick=()=>{if(confirm('Delete all your progress (lessons, exercises, streak)?')){Object.keys(localStorage).filter(k=>/^mp64/.test(k)&&k!=='mp64unit').forEach(k=>localStorage.removeItem(k));location.reload()}}}
function sheet(){let h=`<h2>📋 Cheat sheet <span class="mpNoPrint" style="float:right"><button id="mpP">🖨 Print</button> <button id="mpB">← Back</button></span></h2>`;
 [['u1','Unit 1 · Introduction & performance'],['u2','Unit 2 · CPU & pipeline'],['u3','Unit 3 · Memory hierarchy'],['u4','Unit 4 · I/O system']].forEach(([u,n])=>{const f=[...document.querySelectorAll('#'+u+' .formula')].filter(x=>!x.closest('.exB'));if(f.length)h+=`<h3>${n}</h3>`+f.map(x=>`<div class="formula">${x.innerHTML}</div>`).join('')});
 box.innerHTML=h;box.querySelector('#mpB').onclick=home;box.querySelector('#mpP').onclick=()=>window.print()}
function exam(){const L=EXD.filter(e=>e.tf).sort(()=>Math.random()-.5).slice(0,5);let left=480;
 const tick=()=>{const t=box.querySelector('#mpTm');if(t)t.textContent=Math.floor(left/60)+':'+String(left%60).padStart(2,'0');if(left--<=0)fin()};
 box.innerHTML=`<h2>🎯 Mock exam <span id="mpTm" style="float:right"></span></h2><div class="bar"><i style="width:0"></i></div>`+L.map((e,k)=>`<div class="mis"><b>Q${k+1} (Unit ${e.u[1]}, Ex ${e.n}).</b> ${esc(e.q)}`+e.st.map(s=>`<label style="display:block;margin:4px 0"><input type="checkbox" data-q="${k}" data-l="${s[0]}"> ${esc(s)}</label>`).join('')+`</div>`).join('')+`<div class="btns"><button class="pri" id="mpF">Finish</button><button id="mpB">Quit</button></div><div id="mpO"></div>`;
 box.querySelector('#mpB').onclick=home;box.querySelector('#mpF').onclick=()=>fin();
 const fin=()=>{clearInterval(tm);let ok=0,h='';L.forEach((e,k)=>{const g=[...box.querySelectorAll(`[data-q="${k}"]:checked`)].map(x=>x.dataset.l).join(''),r=g===e.ans.join('');if(r)ok++;else h+=`<div class="mis" style="border-color:#c62828">Q${k+1} · you: <b>${g||'none'}</b> · correct: <b>${e.ans.join('')||'NONE'}</b>${e.why?'<br>'+esc(e.why):''}</div>`});
  box.querySelector('.bar i').style.width=ok/L.length*100+'%';box.querySelector('#mpO').innerHTML=`<h3>Score: ${ok}/${L.length}</h3>${h||'<b style="color:#2e7d32">✔ Perfect — all correct!</b>'}`;box.querySelector('#mpF').disabled=true};
 tick();tm=setInterval(tick,1000)}

const DECK=[
['Response time vs throughput','Response time = time to finish one task (latency). Throughput = tasks completed per unit of time.'],
['Speedup of A over B','Perf A / Perf B = RT B / RT A = Throughput A / Throughput B'],
['Amdahl’s law','Speedup = 1 / [(1−F) + F/S]. The gain is limited by the fraction F that can use the enhancement.'],
['Iron law of CPU time','T = Instructions × CPI × cycle time = I × CPI / f'],
['Why not compare CPUs with MIPS?','It depends on the ISA and the instruction mix, so different ISAs are not comparable.'],
['RISC vs CISC','RISC: simple instructions, low CPI, more instructions. CISC: complex instructions, fewer instructions, higher CPI.'],
['Which mean for ratios?','Geometric mean: it does not depend on which machine is the reference.'],
['Real vs synthetic workload','Real: realistic but hard to reproduce. Synthetic: easy to reproduce but may not match real performance.'],
['RAW hazard','An instruction reads a register before the previous one writes it → stall, or forward the value.'],
['Load-use hazard','Even with forwarding it costs 1 stall: the loaded value is only ready after MEM.'],
['Control hazard options','Stall the fetch, predict not taken, or a 2-bit predictor; resolving the branch early (ID) cuts the penalty.'],
['2-bit predictor','Needs two wrong guesses in a row to change its prediction.'],
['Cache address fields','tag | index | offset. offset = log₂(block), index = log₂(sets).'],
['Write-through vs write-back','Write-through writes memory on every write. Write-back sets a dirty bit and writes the block when it is replaced.'],
['Average read time','t = Ac·tc + (1−Ac)·B·tp  (B = words per block)'],
['What is a TLB?','A small cache of page-table entries that speeds up address translation.'],
['MESI states','Modified, Exclusive, Shared, Invalid. A write invalidates the other copies.'],
['Memory-mapped vs separate I/O space','Shared space: simple, same instructions. Separate space: in/out instructions and extra control lines.'],
['Polling vs interrupts','Polling: the CPU loops on the status register. Interrupts: the device requests the CPU, an ISR runs, the CPU is busy only while transferring.'],
['Maskable vs non-maskable interrupt','Maskable can be disabled with a flag; non-maskable is always served.'],
['Vectored interrupt','The interface sends its vector, which selects its interrupt service routine.'],
['DMA','A controller moves data between peripheral and memory without the CPU and interrupts when done.'],
['I/O processor','A device with its own CPU and bus mastering; the main CPU sends high-level commands (GPU, DSP).'],
['Channels needed per topology','Point to point: n(n−1)/2 · hub: n · bus: 1'],
['Synchronous vs asynchronous channel','Sync: clock, faster, short length (clock skew). Async: control signals, longer, mixed device speeds.'],
['PCIe vs PCI','PCIe: point to point, serial lanes, 2.5 GHz, 8b/10b. PCI: shared parallel bus at 33 MHz.'],
['What does 8b/10b do?','Sends 10 bits for every 8 data bits → 80 % efficiency (and keeps the clock recoverable).'],
['HDD access time','seek + latency (½ rotation) + transfer'],
['SSD page vs block','Page = minimum read/write unit. Block = minimum erasable unit.'],
['Why not defragment an SSD?','Little gain, and the extra writes wear it out.'],
['Passthrough vs sharing','Passthrough: whole device to one VM (fastest). Sharing (SR-IOV): the device exposes several interfaces.'],
['What does the IOMMU do?','Translates guest physical addresses to host physical addresses for device DMA.']];
function cards(){const known=new Set(J('mp64fc',[]));let q=DECK.map((c,i)=>i).filter(i=>!known.has(i)).sort(()=>Math.random()-.5),flip=0;
 const draw=()=>{if(!q.length){box.innerHTML=`<h2>🃏 Flashcards</h2><div class="bar"><i style="width:100%"></i></div><p><b>🎉 You know all ${DECK.length} cards!</b></p><div class="btns"><button id="mpB">← Back</button><button id="mpZ">Start over</button></div>`;box.querySelector('#mpB').onclick=home;box.querySelector('#mpZ').onclick=()=>{try{localStorage.removeItem('mp64fc')}catch(e){}cards()};return}
  const c=DECK[q[0]];box.innerHTML=`<h2>🃏 Flashcards <button id="mpB" style="float:right">← Back</button></h2><div class="bar"><i style="width:${known.size/DECK.length*100}%"></i></div><small class="mut">${known.size} known of ${DECK.length} · tap the card to flip</small><div id="mpCard" style="cursor:pointer;margin:12px 0;padding:34px 18px;min-height:110px;text-align:center;border-radius:16px;background:${flip?'#43a04722':'#8881'};border:2px solid ${flip?'#43a047':'var(--acc,#fb8c00)'};font-size:1.15em;animation:mpfade .25s">${flip?esc(c[1]):'<b>'+esc(c[0])+'</b>'}</div><div class="btns"><button id="mpN" class="pri" ${flip?'':'disabled'}>✔ I knew it</button><button id="mpA" ${flip?'':'disabled'}>↻ Again later</button></div>`;
  box.querySelector('#mpB').onclick=home;box.querySelector('#mpCard').onclick=()=>{flip=!flip;draw()};
  box.querySelector('#mpN').onclick=()=>{known.add(q.shift());flip=0;try{localStorage.setItem('mp64fc',JSON.stringify([...known]))}catch(e){}draw()};
  box.querySelector('#mpA').onclick=()=>{q.push(q.shift());flip=0;draw()}};draw()}
const TOOLS=[
['Amdahl speedup',[['Fraction enhanced F (0–1)',.4],['Enhancement S',2]],v=>1/((1-v[0])+v[0]/v[1])],
['Iron law: CPU time (s)',[['Instructions',1e9],['CPI',2],['f (GHz)',2]],v=>v[0]*v[1]/(v[2]*1e9)],
['Bus bandwidth (MB/s)',[['Data bits',16],['Clock (MHz)',100],['Transfers per cycle',1]],v=>v[0]/8*v[1]*v[2]],
['MB → MiB',[['MB (10⁶ B)',200]],v=>v[0]*1e6/1048576],
['Address bits for a size',[['Size in bytes',4096]],v=>Math.log2(v[0])],
['Decimal → hex / binary',[['Decimal',255]],v=>Math.round(v[0]).toString(16).toUpperCase()+'h  =  '+Math.round(v[0]).toString(2)+'b']];
function tools(){box.innerHTML=`<h2>🧮 Toolbox <button id="mpB" style="float:right">← Back</button></h2><p class="mut" style="margin:0">Type numbers and read the result instantly — handy to check your own work.</p>`+TOOLS.map((t,k)=>`<div class="mis"><b>${t[0]}</b><div class="frm">${t[1].map((f,j)=>`<label>${f[0]}<input type="number" step="any" data-t="${k}" value="${f[1]}" style="width:130px"></label>`).join('')}</div><div class="formula" id="mpT${k}"></div></div>`).join('');
 const up=k=>{const v=[...box.querySelectorAll(`[data-t="${k}"]`)].map(i=>parseFloat(i.value)),r=TOOLS[k][2](v);box.querySelector('#mpT'+k).innerHTML='= <b>'+(typeof r==='number'?(isFinite(r)?String(Number(r.toPrecision(6))):'—'):r)+'</b>'};
 TOOLS.forEach((t,k)=>{up(k)});box.querySelectorAll('[data-t]').forEach(i=>i.oninput=()=>up(+i.dataset.t));box.querySelector('#mpB').onclick=home}
function drill(){const L=EXD.filter(e=>!e.tf&&parseSol(e.sol).length>=2),e=L[Math.floor(Math.random()*L.length)],ps=parseSol(e.sol);
 box.innerHTML=`<h2>✍️ Random calculation exercise <button id="mpB" style="float:right">← Back</button></h2><p class="mut" style="margin:0">Unit ${e.u[1]} · Exercise ${e.n}. Solve it line by line, like the solution.</p><pre style="white-space:pre-wrap;font:inherit;border-left:4px solid var(--acc,#fb8c00);background:#8881;padding:10px 12px;border-radius:0 10px 10px 0">${esc(e.q)}</pre><div class="mis">`+ps.map((x,k)=>`<p style="margin:6px 0"><code>${esc(x.p)}</code> <input type="number" step="any" data-s="${k}" style="width:120px"></p>`).join('')+`</div><div class="btns"><button class="pri" id="mpK">Check</button><button id="mpS">Show solution</button><button id="mpN">🎲 Another one</button></div><div id="mpO"></div>`;
 const ins=[...box.querySelectorAll('[data-s]')];ins.forEach(i=>i.oninput=()=>{const ok=okv(parseFloat(i.value),ps[+i.dataset.s].v);i.style.outline=isNaN(parseFloat(i.value))?'':'2px solid '+(ok?'#2e7d32':'#c62828')});
 box.querySelector('#mpB').onclick=home;box.querySelector('#mpN').onclick=drill;
 box.querySelector('#mpK').onclick=()=>{const all=ins.every(i=>okv(parseFloat(i.value),ps[+i.dataset.s].v));box.querySelector('#mpO').innerHTML=all?'<b style="color:#2e7d32">✔ All lines correct!</b>':'<b style="color:#c62828">Check the red lines.</b>'};
 box.querySelector('#mpS').onclick=()=>{ins.forEach(i=>{i.value=ps[+i.dataset.s].v;i.style.outline='2px solid #2e7d32'});box.querySelector('#mpO').innerHTML=`<div class="formula"><pre style="white-space:pre-wrap;font:inherit;margin:0">${esc(e.sol)}</pre></div>`}}
const nextUp=()=>{const o=[];['u1','u2','u3','u4'].forEach(u=>{const d=J('mp64ex'+u,{}),l=EXD.filter(e=>e.u===u&&!d[e.n]).slice(0,3).map(e=>e.n);if(l.length)o.push(`Unit ${u[1]}: Ex ${l.join(', ')}`)});return o.join(' · ')};
fab.onclick=()=>{const h=document.getElementById('mpHint');h&&h.remove();home();open()};
if(!localStorage.getItem('mp64hint')){const h=document.createElement('div');h.id='mpHint';h.innerHTML='<b>👋 Study tools</b>Mock exam, formula cheat sheet and your progress are here.<i>✕</i>';document.body.appendChild(h);const x=()=>{h.remove();try{localStorage.setItem('mp64hint','1')}catch(e){}};h.querySelector('i').onclick=x;setTimeout(x,12000)}
})();
