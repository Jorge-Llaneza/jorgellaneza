
/* ===== UX polish: look, progress, shortcuts, feedback ===== */
(function(){
const st=document.createElement('style');st.textContent=`
html{scroll-behavior:smooth}
.card{border-radius:14px;box-shadow:0 1px 3px #0002;transition:box-shadow .2s,transform .2s}
.card:hover{box-shadow:0 4px 14px #0003}
button{transition:transform .08s,filter .15s,background .15s;cursor:pointer}
button:hover{filter:brightness(1.08)}button:active{transform:scale(.96)}
button:focus-visible,input:focus-visible,select:focus-visible{outline:3px solid #fb8c00;outline-offset:1px}
input[type=number]{border-radius:8px;transition:outline-color .15s,box-shadow .15s}
#unitNav{position:sticky;top:0;z-index:50;padding:8px 6px;background:var(--bg,#fff);backdrop-filter:blur(6px);border-radius:0 0 12px 12px}
#unitNav button{border-radius:10px;font-size:13px;line-height:1.25}
.wrap:not([hidden]){animation:mpin .3s ease}
@keyframes mpin{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
.bar{height:8px;border-radius:6px;background:#8883;margin:4px 0 10px;overflow:hidden}
.bar i{display:block;height:100%;background:linear-gradient(90deg,#43a047,#66bb6a);border-radius:6px;transition:width .4s}
.mis{border-radius:12px;padding:10px 12px;margin:10px 0}
.formula{border-radius:0 8px 8px 0}
#mpToast{position:fixed;left:50%;bottom:22px;transform:translate(-50%,40px);opacity:0;background:#2e7d32;color:#fff;padding:10px 18px;border-radius:24px;font-weight:700;z-index:99999;transition:.3s;pointer-events:none;box-shadow:0 4px 14px #0005}
#mpToast.on{opacity:1;transform:translate(-50%,0)}
.kb{font:11px ui-monospace,monospace;opacity:.7;margin:6px 0}
@media(max-width:600px){#unitNav button{min-width:46%;font-size:12px}.card{padding:12px}}
@media(prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}`;
document.head.appendChild(st);
const T=document.createElement('div');T.id='mpToast';document.body.appendChild(T);let tm;
const toast=m=>{T.textContent=m;T.classList.add('on');clearTimeout(tm);tm=setTimeout(()=>T.classList.remove('on'),1600)};
const MSG=['Correct'];let LI=0;['click','keydown'].forEach(e=>addEventListener(e,()=>{LI=Date.now()},true));
new MutationObserver(ms=>{for(const m of ms)for(const n of m.addedNodes)if(n.nodeType===1&&Date.now()-LI<1500&&/✔ (Correct|All lines)/.test(n.textContent||'')){toast(MSG[Math.floor(Math.random()*MSG.length)]);return}}).observe(document.body,{childList:true,subtree:true});
/* progress on the unit buttons */
const J=k=>{try{return JSON.parse(localStorage.getItem(k)||'{}')}catch(e){return{}}};
const len=k=>Object.keys(J(k)).filter(x=>!/^dn/.test(x)).length;
const TOT={u1:15,u2:33,u3:36,u4:17},DONE={u1:()=>len('mp64u1')+len('mp64exu1'),u2:()=>len('mp64learn')+len('mp64exu2'),u3:()=>len('mp64u3learn')+len('mp64exu3'),u4:()=>len('mp64u4')+len('mp64exu4')};
const nb=[...document.querySelectorAll('#unitNav button')];nb.forEach(b=>b.dataset.t=b.textContent);
const prog=()=>{const nv0=document.getElementById('unitNav');nv0.style.background=getComputedStyle(document.body).backgroundColor;nb.forEach(b=>{const u=b.dataset.u;if(u==='u5')return;const p=Math.min(100,Math.round(DONE[u]()/TOT[u]*100));b.textContent=b.dataset.t+' · '+p+'%';b.style.backgroundImage=`linear-gradient(90deg,rgba(76,175,80,.35) ${p}%,transparent ${p}%)`})};
prog();setInterval(prog,1500);
/* Enter = check, arrows = lessons, auto-focus on new exercise */
document.addEventListener('keydown',e=>{const a=document.activeElement,typing=a&&/INPUT|TEXTAREA|SELECT/.test(a.tagName);
 if(e.key==='Enter'&&a&&a.type==='number'){const c=a.closest('.card,.mis')&&(a.closest('.card')||document).querySelector('button.pri[id$=C],button.pri.k,button.pri.c');if(c){e.preventDefault();c.click()}}
 if(!typing&&(e.key==='ArrowRight'||e.key==='ArrowLeft')){const v=[...document.querySelectorAll('.wrap:not([hidden]) button')].find(b=>/^(Next →|← Prev)$/.test(b.textContent.trim())&&b.textContent.trim()===(e.key==='ArrowRight'?'Next →':'← Prev')&&!b.className.includes('exN'));if(v)v.click()}});
document.addEventListener('click',e=>{const b=e.target.closest('button');if(b&&/New exercise|🎲/.test(b.textContent))setTimeout(()=>{const i=b.closest('.card')&&b.closest('.card').querySelector('input[type=number]');i&&i.focus({preventScroll:true})},60)});

})();

/* ===== micro-animations ===== */
(function(){
const st=document.createElement('style');st.textContent=`
@keyframes mpfade{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}
@keyframes mppop{0%{transform:scale(1)}40%{transform:scale(1.08);box-shadow:0 0 0 4px #43a04766}100%{transform:scale(1)}}
@keyframes mpshake{20%,60%{transform:translateX(-5px)}40%,80%{transform:translateX(5px)}}
@keyframes mpcell{from{opacity:0;transform:scale(.6)}to{opacity:1;transform:none}}
.mpf{animation:mpfade .3s ease both}.mpp{animation:mppop .4s}.mps{animation:mpshake .35s}
.mpc{animation:mpcell .25s ease both}
details[open]>*:not(summary){animation:mpfade .25s ease}
.m3sec:not([hidden]){animation:mpfade .3s ease}
.tabs button,#m3tabs button{transition:background .2s,color .2s,transform .1s}
.tabs button:hover,#m3tabs button:hover{transform:translateY(-1px)}
select,input,textarea{transition:border-color .15s,box-shadow .15s}
input:focus,select:focus,textarea:focus{box-shadow:0 0 0 3px #fb8c0044}`;
document.head.appendChild(st);
const flash=(el,c)=>{el.classList.remove('mpp','mps');void el.offsetWidth;el.classList.add(c);setTimeout(()=>el.classList.remove(c),450)};
new MutationObserver(ms=>{let n=0;for(const m of ms){
 if(m.type==='attributes'){const el=m.target,o=el.style&&el.style.outline||'';if(/46, ?125, ?50|2e7d32/i.test(o))flash(el,'mpp');else if(/198, ?40, ?40|c62828/i.test(o))flash(el,'mps');continue}
 for(const a of m.addedNodes){if(a.nodeType!==1||n>60||a.id==='mpToast'||a.closest('#mpToast'))continue;n++;
  const p=a.parentElement;if(p&&/\bgrid\b/.test(p.className)){a.style.animationDelay=Math.min(450,[...p.children].indexOf(a)*12)+'ms';a.classList.add('mpc')}else a.classList.add('mpf')}}
}).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['style']});
})();

/* ===== visual long text: key terms, bullet cards, example callouts, formula boxes ===== */
(function(){
const st=document.createElement('style');st.textContent=`
.card p b,.card li b{background:linear-gradient(transparent 58%,#fb8c0044 0);padding:0 2px;border-radius:3px}
.card code{background:#8882;padding:1px 6px;border-radius:6px;font-size:.92em}
.mpl{list-style:none;padding:0;margin:8px 0}
.mpl li{position:relative;padding:7px 10px 7px 32px;margin:6px 0;border-radius:10px;background:#8881;animation:mpfade .3s ease both}
.mpl li:before{content:'✦';position:absolute;left:11px;top:7px;color:var(--acc,#fb8c00)}
.mpex{border-left:4px solid #1e88e5;background:#1e88e51a;border-radius:0 10px 10px 0;padding:8px 12px}
.mpex:before{content:'💡 Example · '}
.formula{font-size:1.04em;padding:10px 14px;background:linear-gradient(90deg,#fb8c0020,transparent);border-radius:0 10px 10px 0}
.formula:before{content:'🧮 ';opacity:.8}
[id$=B]>p:first-of-type,.lsn p.mpl0{font-size:1.07em}
.exB pre{border-left:4px solid var(--acc,#fb8c00);background:#8881;padding:10px 12px;border-radius:0 10px 10px 0}
table.mt{border-radius:10px;overflow:hidden}
table.mt tr:nth-child(even) td{background:#8881}
table.mt th{background:var(--acc,#fb8c00);color:#fff;padding:6px 10px;text-align:left}
table.mt td{padding:6px 10px}`;
document.head.appendChild(st);
let q=0;
const run=()=>{q=0;document.querySelectorAll('.card p:not([data-vz])').forEach(p=>{
 p.dataset.vz=1;if(p.querySelector('input,button,select,textarea')||p.closest('.mis,.hud,.out'))return;
 const t=p.textContent.trim();
 if(/^Example\b/i.test(t)){p.classList.add('mpex');p.innerHTML=p.innerHTML.replace(/^\s*Example:?\s*/i,'');return}
 if(t.length>260){const parts=p.innerHTML.split(/(?<=[.!?])\s+(?=[A-Z<(])/);
  if(parts.length>=3){const ul=document.createElement('ul');ul.className='mpl';ul.dataset.vz=1;ul.innerHTML=parts.map(x=>`<li>${x}</li>`).join('');p.replaceWith(ul)}}})};
new MutationObserver(()=>{if(!q)q=requestAnimationFrame(run)}).observe(document.body,{childList:true,subtree:true});
run();
})();

(function(){const st=document.createElement('style');st.textContent=`
.formula:before{content:none!important}
.lsn .formula:before,[id$=B] .formula:before,[id$=F] .formula:before,.xB .formula:before,#m3s-ref .formula:before{content:'🧮 '!important;opacity:.8}
.mesiL .mis,.xB .mis,.exB .mis,#u1 .mis,#u4 .mis,#u5 .mis,#mpBox .mis{background:#8881;border:1px solid #8883;border-left:4px solid var(--acc,#c62828);box-shadow:none}`;document.head.appendChild(st)})();
(function(){const st=document.createElement('style');st.textContent=`
#u1 p,#u4 p,.exB p,#tQ p,#mpBox p{overflow-wrap:anywhere}
#u1 code,#u4 code,.exB code,#tQ code,#mpBox code{white-space:normal;overflow-wrap:anywhere}
@media(max-width:600px){#u1 input[type=number],#u4 input[type=number],.exB input[type=number],#tQ input[type=number],#mpBox input[type=number]{max-width:46vw}}`;document.head.appendChild(st)})();
(function(){const st=document.createElement('style');st.textContent=`#u1 .mis,#u4 .mis,.exB .mis,#u5 .mis,#mpBox .mis,.xB .mis,.mesiL .mis{display:block}`;document.head.appendChild(st)})();
(function(){const st=document.createElement('style');st.textContent=`@media(max-width:700px){#unitNav{position:static!important}#u5 .card[style*="sticky"]{top:0!important}}`;document.head.appendChild(st)})();
