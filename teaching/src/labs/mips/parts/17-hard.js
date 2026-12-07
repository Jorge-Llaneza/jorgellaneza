
/* ===== Hard questions (multi-step reasoning), flagged d:true ===== */
(function(){
const T=`#u1
60 % CPU time and 40 % I/O time. The CPU becomes 3× faster and I/O 2× faster. Overall speedup?|2.5|2.0|3.0|New time = 0.6/3 + 0.4/2 = 0.4.
A: 2 GHz, CPI 1.5. B: 3 GHz, CPI 2.4. Same ISA and program. Which is faster?|A, about 1.07×|B, about 1.07×|They are equal|Time per instruction: A = 0.75 ns, B = 0.8 ns.
10⁹ instructions, CPI 2, 2 GHz (1 s). A compiler cuts instructions by 20 % but CPI rises to 2.5. New time?|1 s (unchanged)|0.8 s|1.25 s|0.8·10⁹·2.5/2·10⁹ = 1 s.
Enhance 30 % of the time by 5× or 50 % of the time by 2×. Which gives the larger speedup?|The 50 % part by 2×|The 30 % part by 5×|They are equal|1.333 vs 1.316.
Speedup 4 is wanted and the enhanced part is 90 % of the time. Required enhancement factor?|6|4|9|1/(0.1 + 0.9/S) = 4 ⇒ S = 6.
A 4-core server serves 4× more requests per second, but a request takes the same time. Which is true?|Throughput improves, response time does not|Both improve 4×|Response time improves 4×|
Geometric mean of the ratios 2 and 8:|4|5|16|√16 = 4.
Response times 2.0, 3.0 and 4.0 s. Sample standard deviation?|1.0 s|0.82 s|2.0 s|√(2/(3−1)) = 1.
400 MIPS on a program with CPI 2.5. Clock frequency?|1 GHz|160 MHz|1.6 GHz|f = MIPS·CPI·10⁶.
Base CPI 1.2; 20 % branches, 30 % of them mispredicted, 3 cycles of penalty. Effective CPI?|1.38|1.2|1.8|1.2 + 0.2·0.3·3.
A program takes 10 s: 4 s of I/O, 6 s of CPU. The CPU becomes 9× faster. New time?|4.67 s|1.11 s|6.0 s|6/9 + 4.
Frequency doubles but CPI rises from 1 to 1.5. Speedup?|1.33|2|0.67|2/1.5.
#u2
ld r1,0(r2) followed by dadd r3,r1,r4. 5-stage pipeline with full forwarding. Stall cycles?|1|0|2|Load-use hazard.
Same code with no forwarding (write in first half of WB, read in ID). Stall cycles?|2|1|3|The value is available in WB.
100 instructions in an ideal 5-stage pipeline. Total clock cycles?|104|100|500|k + n − 1.
Stages of 100, 150, 120 and 130 ps. Pipelined clock period?|150 ps|125 ps|500 ps|The slowest stage.
Same stages. Ideal throughput speedup over the sequential CPU?|3.33|4|3.0|500/150.
2-bit predictor starts at 00 and sees T, T, T, N, T. Mispredictions?|3|2|4|N,N,T,T,T are predicted; misses at 1, 2 and 4.
Superscalar CPU, 400 instructions, IPC 2.5. Cycles?|160|100|1000|400/2.5.
Two independent ddiv back to back on a non-pipelined 4-cycle unit cause…|A structural hazard|A RAW hazard|No stall|The unit is busy.
dadd r1,r2,r3; dsub r4,r1,r5; xor r1,r6,r7. With renaming, what remains?|Only RAW (dadd → dsub)|WAW and WAR|RAW and WAW|Renaming removes false dependencies.
Branch penalty of 1 cycle, 20 % branches, always stalling. CPI?|1.2|1.02|2.0|1 + 0.2.
2 GHz with CPI 0.5. Throughput?|4000 MIPS|1000 MIPS|2000 MIPS|IPC = 2.
Why does out-of-order retirement complicate precise exceptions?|A younger instruction may write results before an older one faults|Instructions are fetched twice|The pipeline has more stages|
#u3
Hit rate 95 %, tc = 1 ns, tp = 50 ns, block of 8 words. Average read time?|20.95 ns|3.45 ns|2.5 ns|0.95·1 + 0.05·50·8.
16-bit addresses, direct-mapped cache of 8 lines with 16-byte blocks. Tag bits?|9|12|5|16 − 3 − 4.
32-bit addresses, 32 KiB 4-way cache with 64-byte lines. Number of sets?|128|512|32|512 lines / 4.
Same cache. Tag bits?|19|25|13|32 − 7 − 6.
32-bit virtual addresses, 4 KiB pages, 4-byte entries. Page table size?|4 MiB|1 MiB|4 KiB|2²⁰·4 B.
Virtual address 0x12345 with 4 KiB pages. Virtual page number?|0x12|0x123|0x45|Offset = 0x345.
A dirty block is evicted from a write-back cache. Memory accesses?|A write of the evicted block (plus the read of the new one)|None|Only a read|
Hit time 1 ns, miss penalty 100 ns, miss rate 2 %. AMAT?|3 ns|2 ns|102 ns|1 + 0.02·100.
MESI: P1 and P2 both hold a block in S and P1 writes. States?|P1 = M, P2 = I|P1 = E, P2 = S|P1 = S, P2 = M|The write invalidates P2.
Direct-mapped cache with 4 lines, blocks 0, 4, 0, 4. Hits?|0|2|1|Blocks 0 and 4 conflict.
Same sequence in a 2-way cache with 4 lines (2 sets). Hits?|2|0|4|Both blocks fit in set 0.
TLB hit rate 98 %, TLB 1 ns, page walk 100 ns. Average translation time?|3 ns|100 ns|2 ns|1 + 0.02·100.
#u4
Polling a device at 8 MB/s costs 40 cycles per byte on a 400 MHz CPU. CPU fraction?|80 %|8 %|40 %|8·10⁶·40 / 4·10⁸.
1000 interrupts/s, 2000 cycles each, 1 GHz CPU. CPU fraction?|0.2 %|2 %|20 %|2·10⁶ / 10⁹.
Disk at 7200 rpm. Average rotational latency?|4.17 ms|8.33 ms|2.08 ms|Half a rotation.
HDD: 3 surfaces, 1000 tracks, 200 sectors/track, 512 B. Capacity?|≈293 MiB|≈307 MiB|≈586 MiB|307 200 000 B.
12 Gbit/s must be carried by lanes of 2 Gbit/s useful each. Lanes?|6|5|12|12/2.
64-bit bus at 200 MHz with DDR transfers. Bandwidth?|3.2 GB/s|1.6 GB/s|12.8 GB/s|8 B·2·200·10⁶.
Channels needed for 6 devices: point to point and hub?|15 and 6|30 and 6|15 and 1|n(n−1)/2 and n.
SSD of 2 TB, 0.5 DWPD, 3 years. TBW?|1095 TB|3 TB|730 TB|2·0.5·3·365.
Why can DMA break coherence with a write-back cache?|The device may read or write memory while the cache holds newer data|DMA flushes the TLB|Interrupts are disabled|
Guest DMA uses guest-physical addresses but the device needs host-physical ones. What fixes it?|The IOMMU|The TLB|The guest MMU|
Main difference between an I/O processor and DMA?|The I/O processor runs commands with its own CPU; DMA only moves data|DMA uses polling|The I/O processor has no memory access|
An interface present in both address spaces can be accessed…|With normal loads/stores and with in/out|Only with in/out|Only with DMA|`;
let u='';T.split('\n').forEach(l=>{if(l[0]==='#'){u=l.slice(1);return}const [q,r,a,b,w]=l.split('|'),c=[r,a,b].sort(()=>Math.random()-.5);XQ.push({u,q,c,a:c.indexOf(r),w:w||'',d:1})});
})();
