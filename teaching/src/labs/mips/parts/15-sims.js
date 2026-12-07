
/* ===== Simulation-based exercises (cache trace, branch predictor, paging, pipeline) ===== */
(function(){
const R=n=>Math.floor(Math.random()*n),hx=(n,d)=>n.toString(16).toUpperCase().padStart(d,'0'),f=n=>String(Number(Number(n).toPrecision(5)));
const inp=(k,j,w=90)=>`<input type="number" step="any" data-q="${k}" data-j="${j}" style="width:${w}px">`;
const sel=(k,j,o)=>`<select data-q="${k}" data-j="${j}"><option value=""></option>${o.map(x=>`<option>${x}</option>`).join('')}</select>`;
const g=(b,k,j)=>b.querySelector(`[data-q="${k}"][data-j="${j}"]`),mk=(el,c)=>{el.style.outline='2px solid '+(c?'#2e7d32':'#c62828')};
const cache=()=>{const A=R(256),C=R(256),pool=[A,(A+8*(1+R(3)))&255,C,(C+1)&255],seq=Array.from({length:8},()=>pool[R(4)]<<4|R(16)),st=Array(8).fill(null);
 const res=seq.map(a=>{const b=a>>4,ix=b&7,tg=b>>3,h=st[ix]===tg;st[ix]=tg;return{a,ix,tg,h}}),hr=res.filter(r=>r.h).length/8*100;
 return{tag:'cache trace',html:k=>`<p>12-bit addresses, <b>direct-mapped</b> cache with 8 lines of 16 bytes, initially empty. For each access: Hit or Miss?</p><table class="mt"><tr><th>#</th><th>Address</th><th>Hit / Miss</th></tr>${res.map((r,j)=>`<tr><td>${j+1}</td><td>${hx(r.a,3)}h</td><td>${sel(k,j,['Hit','Miss'])}</td></tr>`).join('')}</table><p>Hit rate (%): ${inp(k,8)}</p>`,
 grade:(b,k)=>{let ok=0;res.forEach((r,j)=>{const s=g(b,k,j),c=s.value===(r.h?'Hit':'Miss');if(c)ok++;mk(s,c)});const i=g(b,k,8),c=okv(parseFloat(i.value),hr);mk(i,c);if(c)ok++;
  return{p:ok/9,ex:'offset = 4 bits, index = 3 bits, tag = 5 bits.<br>'+res.map((r,j)=>`${j+1}. ${hx(r.a,3)}h → index ${r.ix}, tag ${r.tg} → <b>${r.h?'Hit':'Miss'}</b>`).join('<br>')+`<br>Hit rate = ${f(hr)} %`}}}};
const b2=n=>n.toString(2).padStart(2,'0');
const bp=()=>{let s=R(4);const s0=s,res=Array.from({length:6},()=>{const t=Math.random()<.6,r={p:s>=2,t,s};s=t?Math.min(3,s+1):Math.max(0,s-1);return r});
 return{tag:'2-bit branch predictor',html:k=>`<p>2-bit predictor: states 00, 01 predict <b>not taken</b>; 10, 11 predict <b>taken</b>. Taken → +1, not taken → −1 (saturating). Initial state <b>${b2(s0)}</b>. What did it predict for each outcome?</p><table class="mt"><tr><th>#</th><th>Real outcome</th><th>Prediction</th></tr>${res.map((r,j)=>`<tr><td>${j+1}</td><td>${r.t?'Taken':'Not taken'}</td><td>${sel(k,j,['Taken','Not taken'])}</td></tr>`).join('')}</table><p>Final state: ${sel(k,6,['00','01','10','11'])}</p>`,
 grade:(b,k)=>{let ok=0;res.forEach((r,j)=>{const x=g(b,k,j),c=x.value===(r.p?'Taken':'Not taken');if(c)ok++;mk(x,c)});const x=g(b,k,6),c=x.value===b2(s);if(c)ok++;mk(x,c);
  return{p:ok/7,ex:res.map((r,j)=>`${j+1}. state ${b2(r.s)} → predicts <b>${r.p?'taken':'not taken'}</b> (${r.t?'taken':'not taken'}${r.p===r.t?'':' ✘ miss'})`).join('<br>')+`<br>Final state: <b>${b2(s)}</b>`}}}};
const pt=()=>{const fr=[0,1,2,3,4,5,6,7].sort(()=>Math.random()-.5),vp=[...Array(16).keys()].sort(()=>Math.random()-.5),tab={};for(let i=0;i<4;i++)tab[vp[i]]=fr[i];
 const Q=[vp[0],vp[1],vp[5]].sort(()=>Math.random()-.5).map(v=>({a:v<<8|R(256),v}));Q.forEach(q=>{q.pa=tab[q.v]===undefined?null:(tab[q.v]<<8|(q.a&255))});
 return{tag:'paging',html:k=>`<p>12-bit virtual addresses, <b>256-byte pages</b> (8-bit offset). Page table (all other pages are invalid):</p><table class="mt"><tr><th>VPN</th>${Object.keys(tab).map(v=>`<td>${(+v).toString(16).toUpperCase()}</td>`).join('')}</tr><tr><th>Frame</th>${Object.keys(tab).map(v=>`<td>${tab[v].toString(16).toUpperCase()}</td>`).join('')}</tr></table><p>Physical address in hex (type <b>fault</b> if there is a page fault):</p>${Q.map((q,j)=>`<p>${hx(q.a,3)}h → <input type="text" data-q="${k}" data-j="${j}" style="width:90px"></p>`).join('')}`,
 grade:(b,k)=>{let ok=0;Q.forEach((q,j)=>{const x=g(b,k,j),v=x.value.trim().toLowerCase().replace(/h$/,''),c=q.pa===null?/^(f|p)/.test(v):parseInt(v,16)===q.pa;if(c)ok++;mk(x,c)});
  return{p:ok/Q.length,ex:'VPN = top 4 bits, offset = low 8 bits; PA = frame ‖ offset.<br>'+Q.map(q=>`${hx(q.a,3)}h → VPN ${q.v.toString(16).toUpperCase()}, ${q.pa===null?'<b>page fault</b>':'<b>'+hx(q.pa,3)+'h</b>'}`).join('<br>')}}}};
const pipe=()=>{const n=5,fwd=Math.random()<.5,I=[],dst=[];for(let i=0;i<n;i++){const ld=Math.random()<.3,rd=1+R(8),dep=i&&Math.random()<.7?dst[R(dst.length)]:1+R(8);I.push({ld,rd,s:ld?[dep]:[dep,1+R(8)]});dst.push(rd)}
 const txt=x=>x.ld?`ld r${x.rd}, 0(r${x.s[0]})`:`dadd r${x.rd}, r${x.s[0]}, r${x.s[1]}`,e=[],d=[];let stl=0;
 I.forEach((x,i)=>{d[i]=i?e[i-1]+1:2;let v=d[i];x.s.forEach(r=>{let j=-1;for(let m=0;m<i;m++)if(I[m].rd===r)j=m;if(j>=0){if(!fwd)v=Math.max(v,e[j]+3);else if(I[j].ld)v=Math.max(v,e[j]+2)}});e[i]=v;stl+=v-d[i]});const T=e[n-1]+3;
 return{tag:'pipeline timeline',html:k=>`<p>Classic 5-stage pipeline (IF ID EX MEM WB), in-order, registers read in ID and written in the first half of WB. <b>${fwd?'Full forwarding is available.':'There is NO forwarding.'}</b></p><pre style="margin:6px 0">${I.map(txt).join('\n')}</pre><p>Stall cycles: ${inp(k,0)} &nbsp; Total clock cycles: ${inp(k,1)}</p>`,
 grade:(b,k)=>{let ok=0;[[0,stl],[1,T]].forEach(([j,v])=>{const x=g(b,k,j),c=parseFloat(x.value)===v;if(c)ok++;mk(x,c)});
  const cells=I.map((x,i)=>{const c=Array(T).fill('');c[d[i]-2]='IF';for(let m=d[i];m<=e[i];m++)c[m-1]='ID';c[e[i]]='EX';c[e[i]+1]='MEM';c[e[i]+2]='WB';return`<tr><td>${txt(x)}</td>${c.map(y=>`<td>${y}</td>`).join('')}</tr>`}).join('');
  return{p:ok/2,ex:`${stl} stall cycle(s), ${T} cycles in total.<div style="overflow-x:auto"><table class="mt" style="font-size:12px"><tr><th></th>${Array.from({length:T},(_,c)=>`<th>${c+1}</th>`).join('')}</tr>${cells}</table></div>`}}}};
window.SIMS=[{name:'Cache trace',u:'u3',make:cache},{name:'2-bit predictor',u:'u2',make:bp},{name:'Paging',u:'u3',make:pt},{name:'Pipeline timeline',u:'u2',make:pipe}];
window.simPractice=()=>{const r=document.getElementById('tSP');if(!r)return;r.innerHTML=SIMS.map((s,i)=>`<button data-i="${i}">${s.name}</button>`).join(' ')+'<div id="tSB"></div>';
 r.querySelectorAll('button').forEach(b=>b.onclick=()=>{const s=SIMS[+b.dataset.i].make(),o=r.querySelector('#tSB');o.innerHTML=`<div class="mis">${s.html(0)}</div><div class="btns"><button class="pri" id="tSC">Check</button><button id="tSN">New one</button></div><div id="tSX"></div>`;
  o.querySelector('#tSN').onclick=()=>b.click();o.querySelector('#tSC').onclick=()=>{const x=s.grade(o,0);o.querySelector('#tSX').innerHTML=`<div class="formula"><b>${Math.round(x.p*100)}% correct</b><br>${x.ex}</div>`}})};
})();
