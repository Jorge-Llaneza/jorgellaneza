
/* ===== Calmer visuals + larger question bank for tests ===== */
(function(){
const st=document.createElement('style');st.textContent=`
@keyframes mpfade{from{opacity:0;transform:translateY(3px)}to{opacity:1;transform:none}}
@keyframes mppop{0%{transform:scale(1)}50%{transform:scale(1.02)}100%{transform:scale(1)}}
@keyframes mpshake{25%,75%{transform:translateX(-2px)}50%{transform:translateX(2px)}}
#mpFab{animation:none!important}
#mpToast{background:#37474f;font-weight:600}
.card{box-shadow:0 1px 2px #0001}.card:hover{box-shadow:0 2px 8px #0002}
.mpacc:not(.closed){border-left:3px solid var(--acc,#fb8c00)}
.card>h2:first-child{letter-spacing:.2px}`;
document.head.appendChild(st);
const B=[
['u1','Computer A does 30 tasks/s, B does 20. A is…',['1.5× faster','0.67× faster','10× faster'],'Throughput ratio 30/20 = 1.5.'],
['u1','Amdahl with F = 0.5 and an infinite enhancement: maximum speedup?',['2','∞','1.5'],'1/(1−0.5) = 2.'],
['u1','CPU time depends on…',['Instructions, CPI and clock frequency','Only the frequency','Only the instruction count'],'Iron law: T = I·CPI/f.'],
['u1','Doubling the clock frequency with the same I and CPI…',['Halves the CPU time','Doubles the CPU time','Changes nothing'],'T = I·CPI/f.'],
['u1','The standard deviation of the response time over several runs is usually…',['Not zero','Zero','Negative'],'Times vary between runs.'],
['u1','Which workload is easy to reproduce?',['Synthetic','Real','Both equally'],'Real workloads are hard to reproduce.'],
['u1','Which usually has the lower CPI?',['RISC','CISC','Both the same'],'Simple instructions, low CPI.'],
['u1','Adding cores to a CPU improves…',['Throughput','The response time of any single-thread task','Both always'],'A single-thread task cannot use extra cores.'],
['u1','Which machine model accesses memory only with load/store?',['Register-register','Stack','Accumulator'],'MIPS is register-register.'],
['u1','Response time includes…',['CPU time, I/O and waiting for other tasks','Only user time','Only system time'],'CPU time is just one part.'],
['u2','Stalls because two instructions need the same functional unit are…',['Structural hazards','Data hazards','Control hazards'],'Same resource, same time.'],
['u2','Which stall remains even with full forwarding?',['A use right after a load','dadd followed by a dependent dadd','A taken jump with prediction'],'Load-use needs 1 cycle.'],
['u2','CPI of an ideal pipelined CPU tends to…',['1','5','0.2'],'One instruction finishes per cycle.'],
['u2','A WAW dependency is on…',['The same destination register','A register that is read','Memory only'],'Two writes to the same register.'],
['u2','Register renaming removes…',['WAW and WAR dependencies','RAW dependencies','Structural hazards'],'They are false dependencies.'],
['u2','2-bit predictor in state 11 and the branch is not taken. New state?',['10','00','11'],'Each N moves one step down.'],
['u2','Ideal speedup of a pipeline with k balanced stages:',['k','1','k²'],'k instructions in flight.'],
['u2','The pipeline clock cycle is set by…',['The slowest stage','The fastest stage','The average stage'],'All stages share the clock.'],
['u2','Non-maskable interrupts are…',['Always served','Ignored when the flag is reset','Only for I/O'],'They cannot be disabled.'],
['u2','VirtualBox on a Windows host is…',['A type 2 hypervisor','A type 1 hypervisor','Not a hypervisor'],'It runs on top of a host OS.'],
['u2','Minimum CPI of a superscalar CPU with issue width 4:',['0.25','4','1'],'1/4.'],
['u2','Which dependency cannot be avoided by renaming?',['RAW','WAW','WAR'],'RAW is a true data dependency.'],
['u3','Temporal locality means…',['Recently used data is likely used again soon','Nearby addresses are used together','Data is never reused'],'Reuse in time.'],
['u3','20-bit address, direct-mapped cache of 16 lines of 16 bytes. Tag bits?',['12','16','8'],'20 − 4 (index) − 4 (offset).'],
['u3','A write-back cache needs…',['A dirty bit per line','Nothing extra','A TLB'],'It marks modified blocks.'],
['u3','A fully associative cache has…',['No index field','No tag field','No offset'],'Any block can go in any line.'],
['u3','Number of page table entries equals…',['Number of virtual pages','Number of frames','Number of cache lines'],'One per virtual page.'],
['u3','The TLB caches…',['Page table entries','Cache blocks','Disk sectors'],'Recent translations.'],
['u3','MESI: a write hit on a Shared line makes the other copies…',['Invalid','Shared','Modified'],'They are invalidated.'],
['u3','A page fault on a page stored on disk is…',['Recoverable','Always fatal','Ignored'],'The OS loads the page.'],
['u3','Virtual and physical addresses share…',['The offset','The page number','The tag'],'Only the page number is translated.'],
['u3','LRU replaces…',['The least recently used block','The oldest loaded block','A random block'],'Based on recent use.'],
['u4','Which technique frees the CPU from copying the data?',['DMA','Polling','Interrupts alone'],'The DMA controller moves it.'],
['u4','A hub interconnecting n devices uses how many channels?',['n','n(n−1)/2','1'],'One per device.'],
['u4','8b/10b encoding gives an efficiency of…',['80 %','125 %','100 %'],'8 useful bits out of 10.'],
['u4','Estimated rotational latency of a disk:',['Half a rotation','A full rotation','The seek time'],'On average.'],
['u4','Which unit does an SSD erase?',['Block','Page','Cell'],'Pages are written, blocks erased.'],
['u4','in/out instructions indicate…',['A separate I/O address space','Memory-mapped I/O','DMA'],'Dedicated instructions.'],
['u4','Device passthrough means…',['One VM owns the device','All VMs share it','The VMM emulates it'],'Best performance, one VM.'],
['u4','DDR memory transfers data…',['On both clock edges','Only on the rising edge','Only on the falling edge'],'Twice per cycle.']
];
B.forEach(([u,q,c,w])=>{const t=c[0],s=c.slice().sort(()=>Math.random()-.5);XQ.push({u,q,c:s,a:s.indexOf(t),w})});
})();
