
/* ===== 100 more concept questions (format: question|right|wrong|wrong|note) ===== */
(function(){
const T=`#u1
A computer executes…|algorithms|only data|only files|It receives inputs, processes data and produces outputs.
The ISA is level…|2|0|5|0 digital logic, 1 microarchitecture, 2 ISA.
The microarchitecture is…|an implementation of an ISA|the instruction set itself|the operating system|Pipelined, superscalar, multicore…
Which one is a CISC architecture?|x86|MIPS|ARM|Also Motorola 68000.
“Make the common case fast” follows from…|Amdahl’s law|The iron law|Flynn’s taxonomy|Optimise what is used most.
A component used 50 % of the time becomes 2× faster. Speedup?|1.33|2|1.5|1/(0.5 + 0.25).
Response time measures…|latency|bandwidth|power only|Time to complete one task.
20 tasks/s, one task at a time. Response time?|0.05 s|20 s|2 s|1/20.
Adding a second CPU to run single-thread tasks improves…|throughput|response time of each task|CPI|Only throughput.
Normal distribution: about 95 % of values lie in…|mean ± 2σ|mean ± σ|mean ± 4σ|
The sample standard deviation divides by…|n − 1|n|n²|
A real workload is…|real applications run on the computer|fake programs|a mathematical model|
An analytic workload uses…|mathematical models|real programs|random numbers|
Frequency increases are limited mainly by…|heat dissipation|memory size|instruction count|The power wall.
Instruction count halves and CPI doubles. CPU time…|stays the same|doubles|halves|
2 s at 1 GHz. Same I and CPI at 2 GHz?|1 s|4 s|2 s|
The arithmetic mean of ratios…|depends on the reference machine|does not|equals the geometric mean|
A stack machine computes C = A + B with…|push, push, add, pop|load, add, store|load, load, add, store|
An accumulator machine computes C = A + B with…|load A, add B, store C|push A, push B|load r1, A|
Which is NOT part of CPU time?|I/O time|user time|system time|
MIPS stands for…|millions of instructions per second|memory in MB per second|megahertz|
Performance relates to response time…|inversely|directly|not at all|Perf = 1/RT.
The memory of a Von Neumann machine stores…|programs and data|only data|only programs|
A virtual machine M1 runs language L1 by…|translation or interpretation|only hardware|only the OS|
Dependability via redundancy is…|a basic architecture principle|an ISA type|a cache policy|
#u2
The IF stage…|fetches the instruction|accesses data memory|writes registers|
The MEM stage…|accesses data memory|decodes instructions|fetches instructions|
Branch resolved early in ID: stall penalty…|1 cycle|3 cycles|0 cycles always|
Always-not-taken prediction is right when the branch…|is not taken|is taken|never|
A BTB stores…|branch targets and prediction bits|register values|cache tags|
RAW means…|read after write|write after read|write after write|
WAR means…|write after read|read after write|write after write|
Instruction scheduling by the compiler reduces…|data hazard stalls|cache size|clock period|
Pipeline registers add…|delay in each stage|more memory|fewer stages|
Deeper pipelines make control hazards…|more costly|cheaper|irrelevant|
Reservation stations hold…|instructions waiting for operands|cache lines|page tables|
The reorder buffer ensures…|in-order retirement|faster fetch|bigger caches|
A divide by zero is a(n)…|exception|I/O interrupt|service call|
A request from an I/O device is a(n)…|interrupt|exception|service call|
A service call is requested by…|the running program|a device|the timer|
The OS runs in which privilege level?|Supervisor|User|Neither|
A type 1 hypervisor runs…|directly on the hardware|on top of a host OS|inside a VM|
SIMD executes…|one instruction on several data|several instructions on one datum|one instruction on one datum|
The memory wall means…|memory speed limits performance|there are too many cores|heat limits frequency|
Multicore improves mainly…|throughput|single-thread response time|the CPI of one thread|
A structural hazard comes from…|a shared resource|a data dependency|a branch|
VLIW packages instructions…|statically, at compile time|at run time|by the OS|
IPC is…|instructions per cycle|cycles per instruction|instructions per second|
Moving a dependent instruction away from its producer can…|hide a stall|add a hazard|do nothing|
Thread-level parallelism requires…|programmer participation|only the compiler|nothing|
Forwarding needs…|extra bypass paths and multiplexers|more memory|more registers|
daddi uses which addressing mode?|Immediate|PC-relative|Pseudo-direct|
#u3
SRAM is used for…|caches|main memory|disks|
DRAM needs…|periodic refresh|no power|magnetic media|
Spatial locality means using…|nearby addresses|the same address|random addresses|
A cache miss brings from memory…|a whole block|one byte|a page|
In a direct-mapped cache the line is chosen by…|the index bits|LRU|chance|
Set associativity mainly reduces…|conflict misses|compulsory misses|writes|
FIFO replacement removes…|the oldest block|the least used block|a random block|
A replacement policy is irrelevant in…|direct-mapped caches|fully associative caches|set associative caches|
Write allocate on a write miss…|loads the block into the cache|writes only to memory|ignores the write|
No-write-allocate on a write miss…|writes only to memory|loads the block|invalidates the line|
The dirty bit is set when…|the cached block is modified|the block is read|the block is evicted|
The valid bit says…|the line holds valid data|the line is modified|the line is recently used|
8 KiB cache with 32-byte lines: number of lines?|256|32|8192|8192/32.
Fully associative, 16-bit address, 16-byte blocks: tag bits?|12|16|4|16 − 4.
4 KiB pages: offset bits?|12|4|20|
A page table entry holds…|frame number and flags|cache tag only|TLB index|
Present bit = 0 means…|the page is not in memory|read only|supervisor page|
After a TLB miss…|the page table is consulted|a page fault always occurs|the cache is flushed|
The MMU is located…|in the CPU|in the disk|in the DRAM|
Paging provides…|protection and sharing|a faster clock|more cores|
The page file is…|the lowest level of the hierarchy|a cache|a TLB|
MESI state M means…|modified, only copy|shared|invalid|
MESI state E means…|exclusive and clean|modified|shared dirty|
Snooping watches…|bus address and control lines|page tables|the disk|
The memory hierarchy aims at…|large, fast and cheap memory|only speed|only low cost|
Far from the CPU, block size tends to be…|larger|smaller|zero|
Split L1 caches increase…|concurrent accesses|hit rate|capacity|
A low main-memory hit rate means…|many disk accesses|faster execution|fewer page faults|
#u4
An interrupt service routine is…|code run when an interrupt occurs|a device|a register|
DMA completion is notified by…|an interrupt|polling only|the ALU|
The status register holds…|ready/busy state|the data|the address|
Memory-mapped I/O benefit:|same instructions as memory|extra control lines|specific instructions|
IOPL controls…|the use of in/out|the cache|DMA|
A serial link has…|fewer lines and less interference|more lines|lower speed per line|
Multiplexed channels…|share lines for address and data|use more lines|write faster|
Plug and Play means…|automatic device configuration|hot swapping|DMA|
16-bit bus at 100 MHz: bandwidth?|200 MB/s|1600 MB/s|100 MB/s|
SATA at 3 GHz with 8b/10b: data rate?|300 MB/s|3 GB/s|375 MB/s|
PCIe x16, both directions:|8 GB/s|4 GB/s|16 GB/s|As in the sheet.
1 TB SSD, DWPD 2, 5 years. TBW?|3650 TB|730 TB|10 TB|
DDR3-1600 (800 MHz clock, 64 bits):|12.8 GB/s|6.4 GB/s|1.6 GB/s|
SSDs are not defragmented because…|it adds writes that wear the drive|it is slower|it is illegal|
Track 0 of a disk is…|the outermost|the innermost|in the middle|
A cylinder is…|the same track on all surfaces|a group of sectors|one surface|
Paravirtualisation uses…|a specific driver in the guest|hardware only|no driver|
SR-IOV is…|device sharing through several interfaces|emulation|a bus|
A GPU as I/O processor has…|its own CPU and bus mastering|no memory|to be polled|`;
let u='';T.split('\n').forEach(l=>{if(l[0]==='#'){u=l.slice(1);return}const [q,r,a,b,w]=l.split('|'),c=[r,a,b].sort(()=>Math.random()-.5);XQ.push({u,q,c,a:c.indexOf(r),w:w||''})});
})();
(function(){[['u2','The ILP of a program is limited by…',['true data dependencies and branches','the size of the cache','the OS version']],['u3','A cache with 1 line per set is called…',['direct-mapped','fully associative','4-way set associative']],['u4','Polling and interrupts are two ways of…',['synchronising the CPU with the device','copying data without the CPU','encoding bits']]].forEach(([u,q,c])=>{const s=c.slice().sort(()=>Math.random()-.5);XQ.push({u,q,c:s,a:s.indexOf(c[0]),w:''})})})();
