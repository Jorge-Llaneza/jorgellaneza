
/* ===== 36 more questions + MESI two-processor simulator ===== */
(function(){
const T=`#u1
The output of an algorithm depends on…|its inputs and its program|only the clock|only the memory size|
MIPS depends on…|the clock frequency and the CPI|only the ISA|only the compiler|
A synthetic benchmark is typically…|easy to reproduce|the real application|a mathematical model|
!The speedup limit of Amdahl’s law is…|1/(1−F)|F|1/F|F = fraction that can be enhanced.
!A runs a program in 12 s and B in 8 s. Speedup of B over A?|1.5|0.67|4|12/8.
!40 % of instructions have CPI 1 and 60 % have CPI 3. Average CPI?|2.2|2.0|1.8|0.4 + 1.8.
!A 100 MIPS CPU runs 5·10⁸ instructions. Time?|5 s|0.5 s|50 s|
!Two runs take 2.0 s and 4.0 s. Mean and sample standard deviation?|3.0 s and 1.41 s|3.0 s and 1.0 s|3.0 s and 2.0 s|√(2/(2−1)).
!Enhancing 90 % of the time gives an overall speedup of 3. Enhancement factor?|≈3.86|3|9|1/(0.1 + 0.9/S) = 3.
#u2
The program counter holds…|the address of the next instruction|the last result|the stack depth|
A taken branch with always-not-taken prediction causes…|a penalty (stall or flush)|no penalty|a RAW hazard|
SMT shares between threads…|the functional units of one core|the whole memory|nothing|
The kernel is entered through…|service calls, interrupts and exceptions|only jumps|only DMA|
!25 % of instructions are loads followed by a dependent instruction; full forwarding. CPI?|1.25|1.5|1.0|One stall per load-use.
!A 3-issue CPU reaches IPC 2.1 on 630 instructions. Cycles?|300|210|1890|630/2.1.
!Which technique removes WAR and WAW dependencies?|Register renaming|Forwarding|Branch prediction|
!90 % of a program is parallel and runs on 8 cores. Speedup?|4.71|7.2|8|1/(0.1 + 0.9/8).
!A type 2 hypervisor adds overhead because…|it runs on top of a host OS|it has no VMs|it needs DMA|
#u3
Compulsory misses are reduced by…|larger blocks|more associativity|more sets|Spatial locality.
Conflict misses are reduced by…|higher associativity|a smaller cache|smaller pages|
A TLB miss is resolved by…|walking the page table|restarting the program|flushing the cache|
Larger pages tend to…|reduce the page table size|increase it|not change it|
!Direct-mapped cache of 2¹⁰ lines, 32-bit address, 32-byte lines. Tag bits?|17|22|15|32 − 10 − 5.
!4-way cache with 8 sets and 16-byte lines. Capacity?|512 B|128 B|2 KiB|4·8·16.
!LRU, one 2-way set, accesses A B C A (same set). Hits?|0|1|2|C evicts A.
!8 KiB pages, 32-bit virtual and 30-bit physical addresses. Frame number bits?|17|19|13|30 − 13.
!Write-back: 10 % misses, half of the replaced blocks dirty. Block transfers per 1000 accesses?|150|100|50|100 reads + 50 write-backs.
#u4
!Memory-mapped I/O interfaces are accessed with…|ordinary load/store instructions|in/out only|DMA only|
!2 GHz CPU, 5000 cycles per interrupt, 2000 interrupts/s. CPU fraction?|0.5 %|5 %|0.05 %|10⁷/(2·10⁹).
Parallel channels suffer from…|skew and interference|too few lines|no clock|
!Full rotation time of a 6000 rpm disk?|10 ms|5 ms|16.7 ms|
!SATA at 6 GHz with 8b/10b. Rate?|600 MB/s|750 MB/s|6 GB/s|6·10⁹·0.8/8.
!PCIe x4 (2.5 GHz, 8b/10b), one direction?|1 GB/s|0.5 GB/s|2.5 GB/s|4·250 MB/s.
A device that masters the bus can…|access memory without the CPU|execute the OS|disable the MMU|
!Point-to-point channels for 10 devices?|45|10|90|10·9/2.
!Paravirtualisation beats emulation because…|the guest driver cooperates with the VMM|no VMM is needed|it uses DMA|`;
let u='';T.split('\n').forEach(l=>{if(l[0]==='#'){u=l.slice(1);return}const d=l[0]==='!';if(d)l=l.slice(1);const [q,r,a,b,w]=l.split('|'),c=[r,a,b].sort(()=>Math.random()-.5);XQ.push({u,q,c,a:c.indexOf(r),w:w||'',d:d?1:0})});
/* MESI */
const R=n=>Math.floor(Math.random()*n),g=(b,k,j)=>b.querySelector(`[data-q="${k}"][data-j="${j}"]`),mk=(e,c)=>{e.style.outline='2px solid '+(c?'#2e7d32':'#c62828')};
const sel=(k,j)=>`<select data-q="${k}" data-j="${j}"><option value=""></option><option>M</option><option>E</option><option>S</option><option>I</option></select>`;
const mesi=()=>{let st=['I','I'];const ops=[],res=[];for(let i=0;i<5;i++){const p=R(2),w=Math.random()<.45;ops.push({p,w});const o=1-p;
  if(w){st[p]='M';st[o]='I'}else if(st[p]==='I'){if(st[o]==='I')st[p]='E';else{st[p]='S';st[o]='S'}}
  res.push(st.slice())}
 return{tag:'MESI protocol',html:k=>`<p>Two processors share <b>one memory block</b>. Write-back, invalidation-based MESI. Both caches start <b>Invalid</b>. Give the state of the block in each cache after every operation.</p><table class="mt"><tr><th>#</th><th>Operation</th><th>P1</th><th>P2</th></tr>${ops.map((o,i)=>`<tr><td>${i+1}</td><td>P${o.p+1} ${o.w?'writes':'reads'}</td><td>${sel(k,2*i)}</td><td>${sel(k,2*i+1)}</td></tr>`).join('')}</table>`,
 grade:(b,k)=>{let ok=0;res.forEach((r,i)=>r.forEach((s,j)=>{const x=g(b,k,2*i+j),c=x.value===s;if(c)ok++;mk(x,c)}));
  return{p:ok/10,ex:'Read miss: E if nobody else has it, otherwise both S (an M copy is written back first). Write: M, all other copies I.<br>'+ops.map((o,i)=>`${i+1}. P${o.p+1} ${o.w?'writes':'reads'} → P1 = <b>${res[i][0]}</b>, P2 = <b>${res[i][1]}</b>`).join('<br>')}}}};
window.SIMS.push({name:'MESI protocol',u:'u3',make:mesi});
const sp=window.simPractice;window.simPractice=()=>{sp();};
})();
