
/* ===== MESI explorer in the Unit 3 learning area ===== */
(function(){
const root=document.getElementById('m3s-learn');if(!root)return;
const COL={M:'#e53935',E:'#1e88e5',S:'#43a047',I:'#78909c'},NAME={M:'Modified',E:'Exclusive',S:'Shared',I:'Invalid'};
const c=document.createElement('div');c.className='card';
c.innerHTML=`<h2>🔁 MESI simulator — watch the states change</h2>
<p class="mut">Two processors share <b>one memory block</b> (write-back, invalidation-based). Press an operation and read the reason below. Try: P1 reads, P2 reads, P1 writes.</p>
<div class="mesiC" style="display:flex;gap:12px;flex-wrap:wrap;margin:8px 0"></div>
<div class="btns"><button class="pri" data-o="0r">P1 reads</button><button class="pri" data-o="0w">P1 writes</button><button class="pri" data-o="1r">P2 reads</button><button class="pri" data-o="1w">P2 writes</button><button data-o="x">↺ Reset</button></div>
<div class="mesiL" style="margin-top:8px"></div>
<table class="mt" style="margin-top:10px"><tr><th>State</th><th>Meaning</th></tr><tr><td><b style="color:${COL.M}">M</b></td><td>Only copy, modified (memory is stale)</td></tr><tr><td><b style="color:${COL.E}">E</b></td><td>Only copy, same as memory</td></tr><tr><td><b style="color:${COL.S}">S</b></td><td>Several copies, same as memory</td></tr><tr><td><b style="color:${COL.I}">I</b></td><td>No valid copy</td></tr></table>`;
root.appendChild(c);
let st=['I','I'],log=[];
const chips=()=>c.querySelector('.mesiC').innerHTML=[0,1].map(i=>`<div style="flex:1;min-width:130px;text-align:center;padding:12px;border-radius:12px;border:2px solid ${COL[st[i]]};background:${COL[st[i]]}22"><div class="mut">Processor ${i+1}</div><div style="font-size:34px;font-weight:800;color:${COL[st[i]]}">${st[i]}</div><small>${NAME[st[i]]}</small></div>`).join('');
const paint=()=>{chips();c.querySelector('.mesiL').innerHTML=log.slice(-6).reverse().map((l,k)=>`<div class="mis" style="margin:4px 0;opacity:${k?0.7:1}"><b>${l[0]}</b> → P1 = <b>${l[1]}</b>, P2 = <b>${l[2]}</b><br><small>${l[3]}</small></div>`).join('')};
const op=(p,w)=>{const o=1-p,s=st[p],t=st[o];let why;
 if(w){why=s==='M'?'Write hit on M: stays M, no bus traffic.':s==='E'?'Write hit on E: silently becomes M (no one else has it).':s==='S'?'Write hit on S: an invalidation is broadcast, the other copy becomes I and this one M.':'Write miss: the block is fetched'+(t==='M'?' (the M copy is written back first)':'')+', the other copy becomes I and this one M.';st[p]='M';st[o]='I'}
 else if(s!=='I')why='Read hit: the state does not change.';
 else if(t==='I'){why='Read miss and nobody else has the block: it is loaded as E.';st[p]='E'}
 else{why=t==='M'?'Read miss: the M copy is written back to memory and both copies become S.':'Read miss: the other cache has it too, so both copies become S.';st[p]='S';st[o]='S'}
 log.push([`P${p+1} ${w?'writes':'reads'}`,st[0],st[1],why])};
c.querySelectorAll('[data-o]').forEach(b=>b.onclick=()=>{const v=b.dataset.o;if(v==='x'){st=['I','I'];log=[]}else op(+v[0],v[1]==='w');paint()});
paint();
})();
