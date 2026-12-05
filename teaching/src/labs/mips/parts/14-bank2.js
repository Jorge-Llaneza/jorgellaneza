
/* ===== More test questions: extra concept bank + random numeric generators ===== */
(function(){
const B=[
['u1','A task takes 100 s, 40 s of it I/O. Making the CPU 4× faster gives a total time of…',['55 s','25 s','40 s'],'60/4 + 40 = 55 s.'],
['u1','Amdahl with F = 0.8: the maximum possible speedup is…',['5','1.25','8'],'1/(1−0.8) = 5.'],
['u1','MIPS can mislead because it ignores…',['The instruction set and instruction mix','The clock','The program'],'Different ISAs do different work per instruction.'],
['u1','The geometric mean is preferred for…',['Normalised ratios','Times of one machine','Memory sizes'],'It does not depend on the reference machine.'],
['u1','CPU time does NOT include…',['I/O waiting and other tasks','User time','System time'],'It is user + system time.'],
['u1','In memory systems, throughput is measured as…',['Bandwidth','Latency','CPI'],'Data per second.'],
['u1','In a Von Neumann machine the data travels on the…',['SDB','SAB','SCB'],'System Data Bus.'],
['u1','Lower CPI with the same I and f means…',['Shorter CPU time','Longer CPU time','The same time'],'T = I·CPI/f.'],
['u2','Which forwarding path removes the stall between two dependent ALU instructions?',['Output EX → input EX','Output WB → input IF','None'],'The result is forwarded straight back.'],
['u2','The problem of out-of-order retirement is…',['Imprecise exceptions','More cache misses','A longer clock'],'The state may not match program order.'],
['u2','Precise exceptions need…',['In-order retirement','A bigger cache','More cores'],'Commit in program order.'],
['u2','In which design does the compiler resolve dependencies?',['VLIW','Superscalar','Both'],'Static packaging.'],
['u2','The clock of a single-cycle CPU is set by…',['The longest instruction path','The average instruction','The shortest instruction'],'Every instruction takes one cycle.'],
['u2','The ILP wall means…',['Parallelism is limited by the programs','Heat limits the frequency','Memory is too slow'],'Inherent to programs.'],
['u2','The power wall means…',['Heat and power limit the frequency','Programs lack parallelism','Memory is too slow'],'Frequency cannot grow freely.'],
['u2','SMT lets a core…',['Run several threads concurrently','Double its clock','Skip the OS'],'Replicated functional units.'],
['u2','Context switches between tasks are performed by…',['The OS','The compiler','The ALU'],'The OS manages the CPU time.'],
['u3','Which policy writes main memory on every write?',['Write-through','Write-back','Neither'],'Memory is always updated.'],
['u3','4-way set associative cache with 1024 lines: how many sets?',['256','1024','4'],'1024/4.'],
['u3','Blocks of 32 bytes: how many offset bits?',['5','32','3'],'log₂32 = 5.'],
['u3','A compulsory (cold) miss is…',['The first access to a block','A conflict between blocks','Caused by a small cache'],'The block was never loaded.'],
['u3','A DMA device reads a block that is dirty in a write-back cache:',['Coherence problem','No problem','The cache is invalidated'],'Memory holds stale data.'],
['u3','The U/S bit of a page table entry distinguishes…',['User and supervisor pages','Read and write','Present and absent'],'Privilege level.'],
['u3','Two tasks share memory when…',['Their page table entries point to the same frame','Pages are copied','They share the TLB'],'Same physical frame.'],
['u3','A virtually indexed, physically tagged cache avoids…',['Waiting for the TLB before indexing','Having tags','Page tables'],'Indexing starts in parallel with translation.'],
['u3','With a 100 % cache hit rate the average access time equals…',['The cache access time','The memory access time','The disk time'],'Only the cache is used.'],
['u4','Polling is inefficient because…',['The CPU stays busy waiting','It needs DMA','It uses interrupts'],'The CPU loops on the status register.'],
['u4','A vectored interrupt identifies…',['The interface through its vector','Only maskable ones','The CPU'],'The vector selects the ISR.'],
['u4','Which topology allows parallel transfers?',['Point to point','Bus','Neither'],'Independent channels.'],
['u4','Clock skew limits…',['The length of synchronous channels','Disk capacity','DMA'],'Signals arrive at different times.'],
['u4','Hot plug means…',['Connecting devices without powering off','A faster disk','A hot CPU'],'Ideal for 24×7 systems.'],
['u4','Why is an IOMMU needed for virtualisation?',['Devices use host physical addresses, guests use guest physical ones','Disks are slow','The cache is small'],'It translates GPA → HPA for DMA.'],
['u4','Which has the lower cost per GiB?',['HDD','SSD','The same'],'HDD wins on cost.'],
['u4','An example of an I/O processor is…',['A GPU','An ALU','A cache'],'It has its own CPU.']
];
B.forEach(([u,q,c,w])=>{const t=c[0],s=c.slice().sort(()=>Math.random()-.5);XQ.push({u,q,c:s,a:s.indexOf(t),w})});
const P=a=>a[Math.floor(Math.random()*a.length)],f=n=>String(Number(Number(n).toPrecision(5)));
window.GEN=[
()=>{const F=P([.2,.4,.5,.6,.8]),S=P([2,3,4,5]),a=1/((1-F)+F/S);return{u:'u1',q:`A program spends ${F*100}% of its time in a part that becomes ${S}× faster. Overall speedup?`,a,w:`1/((1−${F})+${F}/${S}) = ${f(a)}`}},
()=>{const I=P([100,200,500]),c=P([1.5,2,3]),g=P([1,2,4]),a=I*c/g;return{u:'u1',q:`${I} million instructions, CPI ${c}, ${g} GHz. CPU time in ms?`,a,w:`${I}·10⁶·${c}/(${g}·10⁹) = ${f(a)} ms`}},
()=>{const A=P([30,45,60]),B=P([20,25,40]),a=A/B;return{u:'u1',q:`A does ${A} tasks/s, B does ${B}. Speedup of A over B?`,a,w:`${A}/${B} = ${f(a)}`}},
()=>{const w=P([16,32,64]),m=P([33,66,100,133]),a=w/8*m;return{u:'u4',q:`Parallel synchronous bus, ${w} bits, ${m} MHz. Bandwidth in MB/s?`,a,w:`${w/8} B × ${m} MHz = ${a} MB/s`}},
()=>{const s=P([512,1024]),sec=P([16,18,32]),tr=P([80,100,200]),su=P([2,4]),a=s*sec*tr*su/1048576;return{u:'u4',q:`HDD with ${su} surfaces, ${tr} tracks/surface, ${sec} sectors/track, ${s} B/sector. Capacity in MiB?`,a,w:`${s}·${sec}·${tr}·${su} B = ${f(a)} MiB`}},
()=>{const r=P([5400,7200,10000]),s=P([4,8,12]),t=P([.05,.1]),l=30000/r,a=s+l+t;return{u:'u4',q:`HDD at ${r} rpm, seek ${s} ms, transfer ${t} ms. Access time in ms (latency = half a rotation)?`,a,w:`${s} + ${f(l)} + ${t} = ${f(a)} ms`}},
()=>{const T=[0,0,0,0,0].map(()=>P([40,50,60,70])),a=T.reduce((x,y)=>x+y)/Math.max(...T);return{u:'u2',q:`Sequential CPU with 5 stages of ${T.join(', ')} ns. Ideal throughput speedup of the pipelined version?`,a,w:`${T.reduce((x,y)=>x+y)} / ${Math.max(...T)} = ${f(a)}`}},
()=>{const A=P([20,24,32]),k=P([4,8,16,32]),L=P([16,32,64]),a=A-Math.log2(k*1024/L)-Math.log2(L);return{u:'u3',q:`${A}-bit addresses, direct-mapped cache of ${k} KiB with ${L}-byte lines. Number of tag bits?`,a,w:`${A} − ${Math.log2(k*1024/L)} (index) − ${Math.log2(L)} (offset) = ${a}`}},
()=>{const Ac=P([.9,.95,.98,.99]),tc=P([1,2]),tp=P([20,50]),B=P([4,8,16]),a=Ac*tc+(1-Ac)*tp*B;return{u:'u3',q:`Hit rate ${Ac}, cache ${tc} ns, memory ${tp} ns, block of ${B} words. Average read time in ns?`,a,w:`${Ac}·${tc} + ${f(1-Ac)}·${tp}·${B} = ${f(a)} ns`}},
()=>{const V=P([20,24,32]),k=P([4,8]),a=2**(V-Math.log2(k*1024));return{u:'u3',q:`${V}-bit virtual addresses, ${k} KiB pages. How many virtual pages (page table entries)?`,a,w:`2^(${V} − ${Math.log2(k*1024)}) = ${a}`}}
];
})();
