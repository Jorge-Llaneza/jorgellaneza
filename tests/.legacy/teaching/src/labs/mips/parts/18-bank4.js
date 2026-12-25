
/* ===== 64 more questions (lines starting with ! are hard) ===== */
(function(){
const T=`#u1
Speedup of A over B if RT(A) = 4 s and RT(B) = 6 s?|1.5|0.67|2|6/4.
Which quantity depends on the program’s instruction count?|CPU time|Clock period|Clock frequency|
CPI 4, 2 GHz, 10⁸ instructions. CPU time?|0.2 s|0.4 s|0.05 s|10⁸·4/(2·10⁹).
Benchmarks should be…|representative of the real workload|as short as possible|written in assembly|
Throughput is measured in…|tasks per unit of time|seconds|cycles|
The clock period is…|1/f|f|CPI/f|
More repetitions of a measurement mainly give…|a more reliable mean|a shorter program|a different CPI|
CPU time + I/O time + waiting for other tasks =|response time|CPI|throughput|
!80 % of a program parallelises ideally over 4 processors. Speedup?|2.5|4|3.2|1/(0.2 + 0.8/4).
!70 % of instructions have CPI 1 and 30 % have CPI 4. Average CPI?|1.9|2.5|1.5|0.7 + 1.2.
!Same CPU: the CPI-4 class improves to CPI 2. Speedup?|1.46|1.9|2.0|New CPI 1.3; 1.9/1.3.
!A: 800 MHz, CPI 2. B: 1 GHz, CPI 3. Same program. A is faster by…|1.2×|1.5×|1.25×|2.5 ns vs 3 ns per instruction.
!100 s = 80 s CPU + 20 s I/O. The CPU gets 2× faster every year. After 3 years?|30 s|20 s|50 s|80/8 + 20.
!Ratios C1/C2 are 4 on B1 and 1 on B2. Geometric mean?|2|2.5|4|√4.
!Frequency goes from 1 to 2 GHz but CPI rises from 1.2 to 1.8. Speedup?|1.33|2|0.67|2/(1.8/1.2).
!CPU 50 %, memory 30 %, I/O 20 % of the time. Which single 2× improvement helps most?|The CPU|The memory|The I/O|The largest fraction.
#u2
In ID the CPU…|reads registers and decodes|writes memory|forwards results|
In WB the CPU…|writes the result to the register file|accesses memory|fetches the instruction|
Two instructions writing the same register cause a…|WAW dependency|RAW dependency|WAR dependency|
Jumps compute their target…|in ID|nowhere|in the data cache|
Exceptions are handled by…|an OS handler|the compiler|the ALU|
Which interrupts can be disabled?|Maskable|Non-maskable|Exceptions|
Hyper-threading is a form of…|SMT|VLIW|SIMD|
Shared-memory multicore processors are…|MIMD|SISD|MISD|
!IPC 1.6 at 3 GHz gives…|4800 MIPS|1875 MIPS|3000 MIPS|1.6·3000.
!ld r1,0(r2); dadd r3,r1,r1; dsub r4,r3,r5 with full forwarding. Cycles?|8|7|9|7 + 1 load-use stall.
!Same code with no forwarding (read in ID, write in first half of WB). Cycles?|11|10|9|2 stalls twice.
!A branch every 5 instructions, 90 % predicted, 2-cycle penalty on a miss. CPI (base 1)?|1.04|1.1|1.2|0.2·0.1·2 = 0.04.
!Why is the ILP wall inherent to programs?|Dependencies and branches limit independent instructions|Transistors are too large|The OS blocks parallelism|
!The main risk of a 20-stage pipeline versus 5 stages is…|More costly mispredicted branches|Fewer instructions per second|Smaller registers|
!In an out-of-order CPU, instruction 2 executes before a slow older ddiv. When can instruction 2 retire?|After the ddiv retires|Immediately|Never|Retirement is in order.
!Code compiled for a wide VLIW CPU, run on a narrower one…|Generally needs recompiling|Works unchanged|Runs faster|Packaging is static.
#u3
The offset field selects…|a byte within the block|the line|the set|
The index field selects…|the line or set|the byte|the page|
The tag is compared…|on every access to detect a hit|only on writes|only on misses|
64-byte lines hold how many 8-byte words?|8|64|4|
A page fault occurs when…|the present bit is 0|the TLB hits|the cache misses|
The TLB stores…|recent virtual-to-physical translations|data|instructions|
Which write policy needs a dirty bit?|Write-back|Write-through|None|
The R/W protection bit prevents…|writing to read-only pages|reading|fetching|
!8 KiB cache, 32-byte lines, 2-way. Sets?|128|256|64|256 lines / 2.
!64 KiB direct-mapped cache, 16-byte lines, 24-bit addresses. Tag bits?|8|16|12|24 − 12 − 4.
!L1: 2 ns, 10 % miss. L2: 10 ns, 20 % miss. Memory: 100 ns. AMAT?|5 ns|3 ns|7 ns|2 + 0.1·(10 + 0.2·100).
!Write-through with no-write-allocate: a write hit costs…|The main memory time|The cache time|Nothing|The memory is written too.
!A two-level page table mainly reduces…|The memory used by page tables|TLB misses to zero|The page size|
!A virtual cache needs, on a context switch,…|A flush or task identifiers|The MMU to be disabled|A larger page size|
!16 KiB, 4-way cache with 64-byte lines. Index bits?|6|8|4|256 lines → 64 sets.
!P1 holds a block in E and P2 reads it. States?|Both S|P1 I, P2 E|P1 M, P2 S|Both become shared.
#u4
Which channel sends one bit at a time?|Serial|Parallel|Wide bus|
A DMA controller needs…|bus mastering|a GPU|a TLB|
The drawback of a bus is…|no parallel transfers|too many channels|expensive multicast|
Which is a storage peripheral?|SSD|Mouse|Display|
ISR stands for…|interrupt service routine|input status register|internal serial route|
The sector is…|the minimum unit of a disk|a group of tracks|a platter|
PCIe differs from PCI by being…|point to point and serial|a shared parallel bus|slower|
Hot plug is especially useful in…|24×7 systems|battery systems only|old BIOS only|
!HDD at 10 000 rpm, seek 5 ms, transfer 0.1 ms. Access time?|8.1 ms|11 ms|5.1 ms|3 + 5 + 0.1.
!A polling loop waits for a very slow device. CPU usage during the wait?|All of it (busy-waiting)|Almost none|10 %|
!DMA moves 100 MB/s on a 400 MB/s bus. Fraction of the bus?|25 %|4 %|40 %|
!32-bit PCI at 66 MHz. Bandwidth?|264 MB/s|132 MB/s|66 MB/s|4 B·66 MHz.
!1 GHz serial link, 1 line, both edges, 8b/10b. Useful rate?|200 MB/s|250 MB/s|160 MB/s|2 Gbit/s·0.8/8.
!SSD with 4 KiB pages and 256 KiB blocks. Pages per block?|64|256|4|256/4.
!How many VMs can use a device with passthrough and with SR-IOV?|One, and several|One, and one|Several, and several|
!Advantage of vectored interrupts over polling to identify the device?|The CPU does not query every interface|No ISR is needed|Faster disks|`;
let u='';T.split('\n').forEach(l=>{if(l[0]==='#'){u=l.slice(1);return}const d=l[0]==='!';if(d)l=l.slice(1);const [q,r,a,b,w]=l.split('|'),c=[r,a,b].sort(()=>Math.random()-.5);XQ.push({u,q,c,a:c.indexOf(r),w:w||'',d:d?1:0})});
})();
