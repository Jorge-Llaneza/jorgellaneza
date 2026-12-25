
/* ===== Test tab UI: segmented setup, question navigator, score ring, mistake review ===== */
(function(){
const st=document.createElement('style');st.textContent=`
#u5 .frm{gap:8px;flex-wrap:wrap;align-items:center;margin:8px 0}
#u5 .frm label:has(>input[type=radio]),#u5 .frm label:has(>input.tUc){display:inline-flex;align-items:center;gap:7px;padding:8px 14px;border:1.5px solid #8884;border-radius:999px;cursor:pointer;transition:border-color .15s,background .15s;flex-direction:row!important}
#u5 .frm label{margin-right:10px}
#u5 .frm label:has(>input:checked){border-color:var(--acc,#fb8c00);background:#fb8c0018;font-weight:600}
#u5 .frm input[type=radio],#u5 .frm input.tUc{accent-color:var(--acc,#fb8c00)}
#u5 select{padding:7px 12px;border-radius:10px}
#u5 #tG{font-size:16px;padding:10px 24px;border-radius:12px}
#u5 #tT{padding:2px 12px;border-radius:999px;background:#8882;font-variant-numeric:tabular-nums}
#tQ .card{padding:16px 18px;margin:12px 0}
#tQ .card h2 small{display:inline-block;margin-left:8px;padding:2px 10px;border-radius:999px;background:#8882;font-weight:500;font-size:.62em;vertical-align:middle}
#tQ label{padding:5px 8px;border-radius:8px;transition:background .15s}
#tQ label:hover{background:#8881}
#tQ label:has(input:checked){background:#fb8c0018}
.tNav{display:flex;gap:6px;flex-wrap:wrap;margin-top:8px}
.tNav button{width:30px;height:30px;padding:0;border-radius:50%;font-size:12px;border:1.5px solid #8885;background:transparent}
.tNav button.on{background:#fb8c0033;border-color:var(--acc,#fb8c00)}
.tNav button.ok{background:#43a047;color:#fff;border-color:#43a047}
.tNav button.part{background:#fb8c00;color:#fff;border-color:#fb8c00}
.tNav button.bad{background:#e53935;color:#fff;border-color:#e53935}
.tRing{position:relative;width:130px;height:130px;margin:6px auto}
.tRing svg{transform:rotate(-90deg)}.tRing div{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;font-size:34px;font-weight:800}
.tRing small{font-size:12px;font-weight:500;opacity:.7}
.tSum{display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin:6px 0 10px}.tSum span{padding:3px 12px;border-radius:999px;background:#8882;font-size:13px}`;
document.head.appendChild(st);
let q=0;
const run=()=>{q=0;const r=document.getElementById('u5');if(!r)return;const Q=r.querySelector('#tQ');
 if(Q&&!r.querySelector('.tNav')){const head=r.querySelector('.card'),nav=document.createElement('div');nav.className='tNav';
  nav.innerHTML=[...Q.children].map((c,i)=>`<button data-i="${i}" title="Question ${i+1}">${i+1}</button>`).join('');head.appendChild(nav);
  nav.onclick=e=>{const b=e.target.closest('button');if(b)Q.children[b.dataset.i].scrollIntoView({behavior:'smooth',block:'center'})};
  const upd=()=>[...Q.children].forEach((c,i)=>{if(nav.children[i].classList.contains('ok')||nav.children[i].classList.contains('bad')||nav.children[i].classList.contains('part'))return;const d=[...c.querySelectorAll('input,select')].some(x=>x.type==='checkbox'||x.type==='radio'?x.checked:x.value!=='');nav.children[i].classList.toggle('on',d)});
  Q.addEventListener('input',upd);Q.addEventListener('change',upd)}
 const t=r.querySelector('#tT');if(t){const m=t.textContent.match(/(\d+):(\d+)/);if(m){const s=+m[1]*60+ +m[2];t.style.color=s<=20?'#c62828':s<=60?'#e65100':''}}
 const res=r.querySelector('#tR .card');
 if(res&&!res.dataset.ui&&Q){res.dataset.ui=1;const nav=r.querySelector('.tNav');let ok=0,pt=0,bad=0;
  [...Q.children].forEach((c,i)=>{const col=c.style.borderLeftColor||'',k=/67,\s*160,\s*71/.test(col)?'ok':/251,\s*140,\s*0/.test(col)?'part':'bad';c.dataset.res=k;ok+=k==='ok';pt+=k==='part';bad+=k==='bad';if(nav){const b=nav.children[i];b.classList.remove('on');b.classList.add(k)}});
  const big=res.querySelector('div[style*="font-size:42px"]');
  if(big){const g=parseFloat(big.textContent)||0,C=2*Math.PI*52,col=g>=5?'#43a047':'#fb8c00';
   const ring=document.createElement('div');ring.className='tRing';ring.innerHTML=`<svg width="130" height="130"><circle cx="65" cy="65" r="52" fill="none" stroke="#8883" stroke-width="10"/><circle cx="65" cy="65" r="52" fill="none" stroke="${col}" stroke-width="10" stroke-linecap="round" stroke-opacity="${g>0?1:0}" stroke-dasharray="${C*g/10} ${C}" style="transition:stroke-dasharray .8s ease"/></svg><div>${g.toFixed(1)}<small>out of 10</small></div>`;big.replaceWith(ring)}
  const sum=document.createElement('div');sum.className='tSum';sum.innerHTML=`<span>✔ ${ok} correct</span><span>◐ ${pt} partial</span><span>✘ ${bad} wrong</span>`;res.querySelector('.tRing,h2').after(sum);
  const f=document.createElement('div');f.className='btns';f.style.justifyContent='center';f.innerHTML='<button class="pri" data-f="all">All questions</button><button data-f="bad">Review mistakes only</button>';
  res.appendChild(f);const tr=r.querySelector('#tR');Q.parentNode.insertBefore(tr,Q);const hd=r.querySelector('.card');hd.style.position='static';const tt=r.querySelector('#tT');if(tt){tt.textContent='Finished';tt.style.color=''}tr.style.scrollMarginTop='80px';setTimeout(()=>tr.scrollIntoView({behavior:'smooth',block:'start'}),50);f.onclick=e=>{const b=e.target.closest('button[data-f]');if(!b)return;[...Q.children].forEach(c=>c.style.display=b.dataset.f==='bad'&&c.dataset.res==='ok'?'none':'');Q.scrollIntoView({behavior:'smooth'})}}};
new MutationObserver(()=>{if(!q)q=requestAnimationFrame(run)}).observe(document.body,{childList:true,subtree:true});
})();
