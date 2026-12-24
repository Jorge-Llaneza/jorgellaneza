
/* ===== Declutter: collapsible cards, one open at a time by default, single-line tab rows ===== */
(function(){
const st=document.createElement('style');st.textContent=`
.mpacc>h2:first-child,.mpacc>h3:first-child{cursor:pointer;user-select:none;display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:0}
.mpacc>h2:first-child::after,.mpacc>h3:first-child::after{content:'▾';font-size:.8em;opacity:.6;transition:transform .2s}
.mpacc.closed>h2:first-child::after,.mpacc.closed>h3:first-child::after{transform:rotate(-90deg)}
.mpacc.closed>*:not(:first-child){display:none!important}
.mpacc:not(.closed)>h2:first-child,.mpacc:not(.closed)>h3:first-child{margin-bottom:10px}
.mpacc.closed:hover{background:#8881}
.mpctl{text-align:right;margin:-4px 0 8px}.mpctl button{font-size:12px;padding:4px 10px;opacity:.85}
#u1T,#u4T,.xT,.exS{flex-wrap:nowrap!important;overflow-x:auto;padding-bottom:6px;scrollbar-width:thin}
#u1T button,#u4T button,.xT button{white-space:nowrap;flex:none}`;
document.head.appendChild(st);
const run=()=>{['u1','u2','u3','u4'].forEach(u=>{const w=document.getElementById(u);if(!w)return;
 const cards=[...w.querySelectorAll('.card')].filter(c=>c.parentElement.closest('.card')===null&&/^H[23]$/.test((c.firstElementChild||{}).tagName||'')&&(u==='u1'||u==='u4'||/^(📝|➕|🔁 MESI simulator)/u.test(c.firstElementChild.textContent.trim())));
 let any=cards.some(c=>c.dataset.acc);
 cards.forEach((c,i)=>{if(c.dataset.acc)return;c.dataset.acc=1;c.classList.add('mpacc');if(!((u==='u1'||u==='u4')&&i===0&&!any))c.classList.add('closed')});
 if((u==='u1'||u==='u4')&&cards.length>1&&!w.querySelector('.mpctl')){const d=document.createElement('div');d.className='mpctl';d.innerHTML='<button>Expand all</button>';
  d.firstChild.onclick=e=>{const cs=w.querySelectorAll('.mpacc'),open=[...cs].some(c=>c.classList.contains('closed'));cs.forEach(c=>c.classList.toggle('closed',!open));e.target.textContent=open?'Collapse all':'Expand all'};
  const h=w.querySelector('h1');h?h.after(d):w.prepend(d)}})};
document.addEventListener('click',e=>{const h=e.target.closest('.mpacc>h2:first-child,.mpacc>h3:first-child');if(h&&!e.target.closest('button,a,input,select')){const c=h.parentElement;c.classList.toggle('closed');if(!c.classList.contains('closed'))setTimeout(()=>c.scrollIntoView({behavior:'smooth',block:'nearest'}),50)}});
let q=0;new MutationObserver(()=>{if(!q)q=requestAnimationFrame(()=>{q=0;run()})}).observe(document.body,{childList:true,subtree:true});
run();
})();
