
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],V={};
const T=[["java","☕ 1 · Java GUI"],["hci","🧠 2 · HCI"],["ucd","🎯 3 · UCD"],["ev","⚡ 4 · Events"],["um","👤 5 · Users"],["dt","✏️ 6 · Design"],["i18n","🌍 7 · Internationalization"],["sp","🛟 8 · Support"],["cs","📋 Cheat sheet"],["lab","🧰 Lab code"],["test","📝 Test"],["game","🎮 Game"]];
$("#nav").innerHTML=T.map(t=>`<button data-t="${t[0]}">${t[1]}</button>`).join("");
function go(k){$$("#nav button").forEach(b=>b.classList.toggle("on",b.dataset.t==k));$("#app").innerHTML=V[k].html;V[k].init();scrollTo(0,0)}
$("#nav").onclick=e=>{const b=e.target.closest("button");b&&go(b.dataset.t)};
const pick=(box,sel,fn)=>$(box).addEventListener("click",e=>{const c=e.target.closest(sel);if(c){$$(box+" "+sel).forEach(x=>x.classList.remove("on"));c.classList.add("on");fn(c)}});

/* ---------- 1 · JAVA GUI ---------- */
V.java={html:`<h2>Java GUI</h2><p class="mut">JFC = AWT + Swing + Java2D</p>
<div class="grid"><div class="card"><div class="big">🖥️</div><h3>AWT</h3><div>Native OS widgets</div><div class="ok">✔ runs on every JDK</div><div class="no">✘ only what every OS has</div><div class="no">✘ behaves differently per OS</div><pre>java.awt.*\njava.awt.event.*</pre></div>
<div class="card"><div class="big">☕</div><h3>Swing · 1997 · in JDK since 1.2</h3><div>Pure Java, same look everywhere</div><div class="ok">✔ switch Look &amp; Feel at runtime</div><div class="ok">✔ tables · trees · sliders · spinners · progress bars</div><div class="ok">✔ borders · tooltips · key bindings</div><pre>javax.swing.*</pre></div></div>
<div class="card"><h3>🏗️ Build a window — tap a panel to select it</h3>
<div class="row" id="jadd"><button class="b" data-a="JButton">+ JButton</button><button class="b" data-a="JLabel">+ JLabel</button><button class="b" data-a="JTextArea">+ JTextArea</button><button class="b" data-a="JPanel">+ nested JPanel</button><button class="b" data-a="bad">+ straight into JFrame</button><button class="b" data-a="reset">↺</button></div>
<div class="win" id="win"><div class="tb"><span>JFrame</span><span>▁ ▢ ✕</span></div><div class="in" id="cp"></div></div><div class="say" id="jm">Components live in the contentPane.</div>
<div class="row" id="lf"><span class="mut">Look &amp; Feel:</span><button class="chip on" data-l="Metal">Metal</button><button class="chip" data-l="Dark">Dark</button><button class="chip" data-l="Sunny">Sunny</button><button class="chip" data-l="Glass">Glass</button></div>
<div class="mut">🌳 A container is also a component → <b>Composite pattern</b>: one tree, treated uniformly.</div></div>`,
init(){let id=1,root={id:0,t:"JPanel (contentPane)",k:[]},sel=root;
const find=(n,i)=>n.id==i?n:(n.k||[]).map(c=>find(c,i)).find(Boolean);
const W={JButton:'<button class="w">JButton</button>',JLabel:'<span class="w">JLabel</span>',JTextArea:'<textarea class="w" rows="2" title="Swing tooltip!">JTextArea</textarea>'};
const R=n=>n.k?`<div class="box${n===sel?" sel":""}" data-i="${n.id}"><i>${n.t}</i>${n.k.map(R).join("")}</div>`:W[n.t];
const draw=()=>$("#cp").innerHTML=R(root);draw();
$("#cp").onclick=e=>{const b=e.target.closest(".box");if(b&&e.target.classList.contains("box")||e.target.tagName=="I"){sel=find(root,e.target.closest(".box").dataset.i);draw()}};
$("#jadd").onclick=e=>{const a=e.target.dataset.a;if(!a)return;const m=$("#jm");
if(a=="bad"){$("#win").classList.remove("shake");void $("#win").offsetWidth;$("#win").classList.add("shake");m.innerHTML='<span class="no">✘ Not allowed:</span> add components to the contentPane (JPanel), not the JFrame.';return}
if(a=="reset"){id=1;root={id:0,t:"JPanel (contentPane)",k:[]};sel=root}
else if(a=="JPanel"){const n={id:id++,t:"JPanel",k:[]};sel.k.push(n);sel=n}else sel.k.push({id:id++,t:a});
m.innerHTML=a=="reset"?"Empty window.":`<span class="ok">✔</span> ${a} added inside <b>${sel.t}</b>`;draw()};
const th={Metal:["#eef1f5","#dfe5ec","#12233a"],Dark:["#2b2f36","#4a525e","#f1f1f1"],Sunny:["#fff3a8","#ffe14d","#3a3200"],Glass:["#dff3ff","#bfe6ff","#0b3a57"]};
pick("#lf",".chip",c=>{const t=th[c.dataset.l],s=$("#win").style;s.setProperty("--wb",t[0]);s.setProperty("--wc",t[1]);s.setProperty("--wt",t[2])})}};

/* ---------- 2 · HCI ---------- */
const PR={"Learnability":[["Prediction","🔮","Guess what comes next. Show which actions are available or not."],["Synthesis","📣","The system tells you what changed (best: immediately)."],["Familiarity","🗑️","Real-world metaphors you already know."],["Consistency","🔁","Same mechanism, same behaviour everywhere (F1 = Help)."]],
"Flexibility":[["Dialog initiative","🙋","User leads. Sometimes system leads: modal “Save as”."],["Task delegation","🤖","Hand work to the system: backups, spell checker."],["Replacement","🎨","Equivalent inputs: colour by name, hex or palette."],["Customization","🎛️","UI adapts to preferences and experience level."]],
"Robustness":[["Observability","👁️","The UI shows the internal state."],["Recoverability","↩️","Reach your goal after an error. Effort proportional to risk."],["Response times","⏱️","As short as possible, else say it’s working."],["Task advisability","🧭","Supports every task, the way users understand them."]]};
const sw=(Q,fn)=>Q(".chip[data-m]").forEach(c=>c.onclick=()=>{Q(".chip[data-m]").forEach(x=>x.classList.toggle("on",x==c));fn(c.dataset.m)});
const DM={
"Prediction":[`<div class="row"><button class="chip" id="a">Select text</button><button class="b" id="x" disabled>✂️ Cut</button><button class="b" id="y" disabled>📋 Copy</button></div><div class="mut">Greyed out = not possible now. You can predict what works.</div>`,(q)=>{q("#a").onclick=e=>{const on=e.target.classList.toggle("on");q("#x").disabled=q("#y").disabled=!on}}],
"Synthesis":[`<div class="row"><b>Immediate</b><button class="b" id="a">🛒 Add</button><span class="chip" id="n">0</span></div><div class="row"><b>On request</b><button class="b" id="b">🛒 Add</button><span class="chip" id="m">0</span><button class="chip" id="r">🔄 refresh</button></div><div class="mut">Best: the system shows the effect of your action right away.</div>`,(q)=>{let i=0,j=0;q("#a").onclick=()=>q("#n").textContent=++i;q("#b").onclick=()=>j++;q("#r").onclick=()=>q("#m").textContent=j}],
"Familiarity":[`<div class="row"><span class="big" id="f">📄</span><span>➜</span><button class="b" id="t"><span class="big">🗑️</span></button></div><div class="mut" id="c">Tap the bin. No manual needed.</div>`,(q)=>{let g=0;q("#t").onclick=()=>{g=!g;q("#f").textContent=g?"·":"📄";q("#c").textContent=g?"Gone! You already knew what a bin does. Tap again to restore.":"Tap the bin. No manual needed."}}],
"Consistency":[`<div class="row"><button class="chip on" data-m="1">Consistent</button><button class="chip" data-m="0">Inconsistent</button></div><div class="row" id="a"></div><div class="mut">Same action → same look and place. F1 = Help everywhere.</div>`,(q,Q)=>{const r=m=>q("#a").innerHTML=["Word","Excel","Paint"].map((n,i)=>`<span class="node">${n}<br><b>${m=="1"?"💾 Save":["Apply","💾","OK ✔"][i]}</b></span>`).join("");r("1");sw(Q,r)}],
"Dialog initiative":[`<div class="row"><button class="b" id="s">💾 Save as…</button><button class="b" id="o">📂 Open</button><button class="b" id="p">🖨️ Print</button></div><div class="say" id="m" hidden>🪟 <b>Modal</b> <input class="ti" style="width:auto" placeholder="file name"> <button class="b p" id="k">OK</button><button class="b" id="z">Cancel</button><br><span class="mut">The system leads: nothing else works until you answer.</span></div>`,(q)=>{const t=v=>{q("#m").hidden=!v;q("#o").disabled=q("#p").disabled=q("#s").disabled=!!v};q("#s").onclick=()=>t(1);q("#k").onclick=q("#z").onclick=()=>t(0)}],
"Task delegation":[`<label class="row"><input type="checkbox" id="d"> 🤖 Auto-save (delegated to the system)</label><input class="ti" id="t" placeholder="type something…"><div class="say" id="s">Type…</div>`,(q)=>{let tm;q("#t").oninput=()=>{q("#s").textContent="⚠️ unsaved";clearTimeout(tm);if(q("#d").checked)tm=setTimeout(()=>{const e=q("#s");if(e)e.textContent="💾 saved by the system ✔"},1200)};q("#d").onchange=()=>{if(!q("#d").checked)clearTimeout(tm)}}],
"Replacement":[`<div class="row"><div id="w" style="width:64px;height:64px;border-radius:14px;background:#4f6ef0"></div><div><div class="row"><button class="chip" data-m="#e2686e">red</button><button class="chip" data-m="#4cb391">green</button><button class="chip" data-m="#4f6ef0">blue</button></div><div class="row"><input class="ti" id="h" value="#4f6ef0" size="8" style="width:100px"><input type="color" id="p" value="#4f6ef0"></div></div></div><div class="mut">Name, hex or palette: equivalent ways to say the same thing.</div>`,(q,Q)=>{const st=c=>{q("#w").style.background=c;q("#h").value=c;q("#p").value=c};sw(Q,st);q("#h").oninput=e=>/^#[0-9a-f]{6}$/i.test(e.target.value)&&(q("#w").style.background=q("#p").value=e.target.value);q("#p").oninput=e=>st(e.target.value)}],
"Customization":[`<div class="row"><button class="chip on" data-m="b">🐣 Beginner</button><button class="chip" data-m="e">🚀 Expert</button></div><div class="row" id="a"></div><div class="mut">The UI adapts to the user’s level and preferences.</div>`,(q,Q)=>{const r=m=>q("#a").innerHTML=m=="b"?["💾 Save the file","📂 Open a file","🖨️ Print it"].map(x=>`<button class="b">${x}</button>`).join(""):["💾 ⌘S","📂 ⌘O","🖨️ ⌘P","⚡ Macro"].map(x=>`<button class="b" style="padding:3px 7px">${x}</button>`).join("");r("b");sw(Q,r)}],
"Observability":[`<div class="row"><button class="chip" id="k">🔒 Caps Lock</button><label class="row"><input type="checkbox" id="v" checked> show state</label><span class="chip" id="i" hidden>🔠 CAPS ON</span></div><input class="ti" id="t" placeholder="type here"><div class="mut">Hide the indicator and the UPPERCASE surprise appears.</div>`,(q)=>{let on=0;const u=()=>q("#i").hidden=!(on&&q("#v").checked);q("#k").onclick=e=>{on=e.target.classList.toggle("on");u()};q("#v").onchange=u;q("#t").oninput=e=>{if(on)e.target.value=e.target.value.toUpperCase()}}],
"Recoverability":[`<div class="big" id="w" style="font-size:22px">Hello brave new world</div><div class="row"><button class="b" id="d">✂️ Delete word</button><button class="b" id="u">↩ Undo</button></div><div class="mut">A mistake is cheap to fix.</div>`,(q)=>{const w=["Hello","brave","new","world"],h=[];const r=()=>q("#w").textContent=w.join(" ")||"…";q("#d").onclick=()=>{w.length&&h.push(w.pop());r()};q("#u").onclick=()=>{h.length&&w.push(h.pop());r()};r()}],
"Response times":[`<div class="row"><button class="chip on" data-m="0">⚡ 0.1 s</button><button class="chip" data-m="1">⏳ 1 s</button><button class="chip" data-m="4">🕒 4 s</button><button class="b p" id="r">Run</button></div><div style="height:14px;border-radius:8px;border:1px solid var(--bd);overflow:hidden;margin-top:6px"><div id="p" style="height:100%;width:0;background:var(--ok)"></div></div><div class="say" id="m">Pick a duration.</div>`,(q,Q)=>{let d=0;sw(Q,v=>d=+v);q("#r").onclick=()=>{const b=q("#p");b.style.transition="none";b.style.width="0";void b.offsetWidth;const m=q("#m");if(d==0){m.innerHTML='<span class="ok">✔ Done.</span> Instant: no feedback needed.';return}
m.textContent=d==1?"⏳ busy cursor…":"🕒 Working… about 4 s left";if(d==4){b.style.transition="width 4s linear";b.style.width="100%"}setTimeout(()=>m.innerHTML='<span class="ok">✔ Done.</span> '+(d==1?"A busy cursor is enough.":"Long wait: show progress and an estimate."),d*1000)}}],
"Task advisability":[`<div class="mut">Goal: print only page 2 of 12.</div><div class="row"><label class="row"><input type="checkbox" id="o"> UI has a “Pages” option</label><button class="b p" id="p">🖨️ Print</button></div><div class="say" id="m">Try with and without the option.</div>`,(q)=>{q("#p").onclick=()=>q("#m").innerHTML=q("#o").checked?'<span class="ok">✔ 1 page printed.</span> The UI supports the task.':'<span class="no">😬 12 pages printed.</span> The UI can’t express my task.'}]};
V.hci={html:`<h2>Foundations of HCI</h2><p class="mut">UI ≈ 50% of the code, &gt;70% of the effort. Bad UI → low productivity, errors, rejection.</p>
<div class="card"><h3>Usability = a specified user · a specified goal · a specified context</h3><svg viewBox="0 0 320 190" width="100%" style="max-width:420px;display:block;margin:auto"><polygon points="160,20 40,160 280,160" fill="var(--soft)" stroke="var(--ink)" stroke-width="3"/><text x="160" y="118" text-anchor="middle" font-weight="800" fill="var(--ink)" font-size="16">USABILITY</text>
<g id="tri" style="cursor:pointer" font-size="12" font-weight="700"><circle data-u="0" cx="160" cy="20" r="17" fill="var(--hi)" stroke="var(--ink)" stroke-width="3"/><text x="160" y="8" text-anchor="middle" fill="var(--ink)">Effectiveness</text><circle data-u="1" cx="40" cy="160" r="17" fill="var(--acc)" stroke="var(--ink)" stroke-width="3"/><text x="40" y="186" text-anchor="middle" fill="var(--ink)">Efficiency</text><circle data-u="2" cx="280" cy="160" r="17" fill="var(--ok)" stroke="var(--ink)" stroke-width="3"/><text x="280" y="186" text-anchor="middle" fill="var(--ink)">Satisfaction</text></g></svg>
<div class="say" id="us">Tap a corner 👆</div><div class="row"><span class="chip">📖 Learnability: easy to learn?</span><span class="chip">⚡ Efficiency: fast once learned?</span><span class="chip">🛟 Safety: few, recoverable errors?</span></div></div>
<h3>12 principles — tap one</h3><div class="grid" id="pr"></div><div class="say" id="pd">Pick a principle 👆 each one has a mini demo</div>
<div class="grid"><div class="card"><h3>☕ Coffee machine <span class="mut">(Prediction · Task advisability)</span></h3><div class="row" id="cv"><button class="chip on" data-v="bad">Original</button><button class="chip" data-v="good">Improved</button></div><div class="row" id="cs"></div><div class="say" id="co"></div></div>
<div class="card"><h3>↩️ Recoverability <span class="mut">(proportional effort)</span></h3><div class="big" id="fn">📄 report.docx</div><div class="row"><button class="b" id="rn">Rename</button><button class="b" id="dl">Delete</button></div><div class="say" id="fm">Easy to undo → one click. Hard to undo → ask first.</div></div>
<div class="card"><h3>⏱️ Response time <span class="mut">(Observability)</span></h3><label class="row">Delay <input type="range" id="dly" min="0" max="4" step=".5" value="3"> <b id="dv">3s</b></label><label class="row"><input type="checkbox" id="fb" checked> Show progress</label><button class="b p" id="sv">💾 Save</button><div style="height:14px;border:2px solid var(--ink);border-radius:8px;margin-top:8px;overflow:hidden"><div id="pb" style="height:100%;width:0;background:var(--ok)"></div></div><div class="say" id="sm">Try 3s with progress off 😬</div></div>
<div class="card"><h3>♿ Accessibility</h3><label class="row">Font <input type="range" id="fz" min="12" max="28" value="14"></label><div class="row"><button class="chip" id="hc">High contrast</button><button class="chip" id="gs">Colour-blind view</button></div>
<div id="ac" style="padding:10px;border:2px solid var(--ink);border-radius:8px;font-size:14px;margin-top:6px"><div>Colour only: <span style="color:#d22">●</span> <span style="color:#2a2">●</span> <span class="mut">(which is OK?)</span></div><div>Colour + icon + text: <span style="color:#d22">✘ Error</span> <span style="color:#2a2">✔ OK</span></div></div><div class="mut">Never use colour as the only signal.</div></div></div>
<p class="mut">🔄 Then: user-centered design →</p>`,
init(){const U=["Effectiveness: reach the goal completely and exactly.","Efficiency: reach it with optimal use of resources.","Satisfaction: comfort and acceptance."];
$("#tri").onclick=e=>{const u=e.target.dataset.u;u&&($("#us").textContent=U[u])};
$("#pr").innerHTML=Object.entries(PR).map(([k,v])=>`<div class="card"><h3>${k}</h3>${v.map(p=>`<button class="chip" data-p="${p[0]}">${p[1]} ${p[0]}</button>`).join("")}</div>`).join("");
$("#pr").onclick=e=>{const c=e.target.closest("[data-p]");if(!c)return;$$("#pr .chip").forEach(x=>x.classList.remove("on"));c.classList.add("on");const p=Object.values(PR).flat().find(x=>x[0]==c.dataset.p);$("#pd").innerHTML=`<span class="big">${p[1]}</span> <b>${p[0]}</b> — ${p[2]}<div id="dm" style="margin-top:10px"></div>`;const d=$("#dm"),D=DM[p[0]];d.innerHTML=D[0];D[1](x=>d.querySelector(x),x=>[...d.querySelectorAll(x)])};
let ver="bad",cup=0;const cs=()=>{const s=(ver=="good"?'<button class="b" data-c="cup">1 · Place cup 🥤</button>':"")+`<button class="b" data-c="x">${ver=="good"?2:1} · Coffee ☕</button><button class="b" data-c="x">${ver=="good"?3:2} · Sugar 🍬</button><button class="b p" data-c="go">${ver=="good"?4:3} · START ▶</button>`;$("#cs").innerHTML=s;$("#co").textContent="Press the steps in order."};cs();
pick("#cv",".chip",c=>{ver=c.dataset.v;cup=0;cs()});
$("#cs").onclick=e=>{const c=e.target.dataset.c;if(c=="cup"){cup=1;$("#co").textContent="🥤 Cup placed."}else if(c=="go")$("#co").innerHTML=cup?'<span class="ok">☕ Enjoy!</span>':'<span class="no">💥 Coffee on the floor!</span> Nobody said <i>you</i> bring the cup.'};
let nm=0;$("#rn").onclick=()=>{nm=!nm;$("#fn").textContent="📄 "+(nm?"report_v2.docx":"report.docx");$("#fm").innerHTML='<span class="ok">Renamed.</span> Click again to undo — cheap.'};
$("#dl").onclick=()=>{$("#fm").innerHTML='<span class="no">⚠️ Delete forever?</span> <button class="b" id="y">Yes, delete</button> <button class="b" id="n">Cancel</button>';$("#y").onclick=()=>{$("#fn").textContent="🗑️ (gone)";$("#fm").textContent="Hard to undo → needed confirmation."};$("#n").onclick=()=>$("#fm").textContent="Cancelled."};
$("#dly").oninput=e=>$("#dv").textContent=e.target.value+"s";
$("#sv").onclick=()=>{const d=+$("#dly").value*1000,fb=$("#fb").checked,pb=$("#pb");pb.style.transition="none";pb.style.width="0";$("#sm").textContent=fb?"Saving…":"… (silence) 🤔 did it work?";if(fb){void pb.offsetWidth;pb.style.transition=`width ${d}ms linear`;pb.style.width="100%"}setTimeout(()=>{const e=$("#sm");if(e)e.innerHTML='<span class="ok">✔ Saved</span>';pb.style.width="100%"},d)};
const ac=$("#ac");$("#fz").oninput=e=>ac.style.fontSize=e.target.value+"px";
$("#hc").onclick=e=>{e.target.classList.toggle("on");const o=e.target.classList.contains("on");ac.style.background=o?"#000":"";ac.style.color=o?"#ff0":""};
$("#gs").onclick=e=>{e.target.classList.toggle("on");ac.style.filter=e.target.classList.contains("on")?"grayscale(1)":""}}};

/* ---------- 3 · UCD ---------- */
const PH=[["📋","1 · Context of use",["👥 users & stakeholders","🧬 user traits","🎯 goals & tasks","🌍 technical · physical · social environment"]],["📝","2 · Requirements",["💬 needs & constraints","⚖️ business · tech · user","♿ ergonomics & accessibility","📏 usability goals","⚔️ resolve trade-offs"]],["✏️","3 · Design solutions",["💡 tons of ideas","🎬 scenarios","🧱 prototypes & mock-ups","🔧 change after feedback"]],["🧪","4 · Evaluate",["👥 user testing (real users)","🧑‍🏫 expert inspection (guidelines)"]]];
V.ucd={html:`<h2>User-Centered Design</h2><p class="mut">ISO 9241-210 · Dreyfuss: design is a process</p>
<div class="grid"><div class="card"><h3>3 models</h3><div class="row" style="justify-content:center"><span class="node">🧑‍🎨<br>Conceptual<br><span class="mut">designer offers</span></span>➜<span class="node">🖼️<br>UI<br><span class="mut">user sees</span></span>➜<span class="node">🧠<br>Mental<br><span class="mut">user understands</span></span></div></div>
<div class="card"><h3>Uncoordinated design</h3><div class="row"><span class="node">🧑‍🍼 Customer buys<br><b>“¡Me encanta!”</b></span><span class="node">👶 User sees a mobile…<br><b>upside down</b></span></div></div></div>
<div class="card"><h3>🔄 The iterative cycle</h3><div class="row" id="cy"></div><div class="row"><button class="b p" id="it">▶ Next step</button><span class="mut" id="ic">Iteration 1 · need identified</span></div><div class="say" id="cd">Tap a phase 👆</div></div>
<div class="grid"><div class="card"><h3>🌍 Context changes the UI</h3><div class="row" id="env"><button class="chip" data-e="0">🏢 Office</button><button class="chip" data-e="1">🎧 Call centre</button><button class="chip" data-e="2">🏭 Plant</button></div><div class="say" id="ev1"></div></div>
<div class="card"><h3>🎯 Requirements sweet spot</h3><svg viewBox="0 0 220 170" width="100%" style="max-width:260px;display:block;margin:auto"><circle id="c0" cx="110" cy="62" r="46" fill="#ffb703"/><circle id="c1" cx="72" cy="112" r="46" fill="#2f5bea"/><circle id="c2" cx="148" cy="112" r="46" fill="#12a37f"/></svg><div class="row" id="vn"><button class="chip" data-c="0">💼 Viable</button><button class="chip" data-c="1">🙂 Desirable</button><button class="chip" data-c="2">🛠️ Feasible</button></div><div class="say" id="vr">Toggle the circles.</div></div></div>
<div class="grid"><div class="card"><h3>👤 Persona + scenario</h3><div class="row"><span class="big">🧔</span><div><b>Jaime</b>, 23, student</div></div><div class="row"><span class="chip">🎰 balance 0</span>➜<span class="chip">💶 +10€</span>➜<span class="chip">🚫 20€ chip fails</span>➜<span class="chip">✅ 10€ works</span>➜<span class="chip">🚫 5€ · 🍺 fail</span>➜<span class="chip">😤 leaves</span></div><div class="mut">Fictional identity, <b>real data</b> · max 7–8 personas · no overlap.</div></div>
<div class="card"><h3>🧪 Two ways to evaluate</h3><div class="row"><button class="b" id="ut">👥 User test</button><button class="b" id="ex">🧑‍🏫 Expert review</button></div><div id="dots"></div><div class="say" id="es">Users and experts find <b>different</b> problems. Experts: quicker, cheaper.</div></div></div>`,
init(){const cy=$("#cy");let cur=-1,n=1;cy.innerHTML=PH.map((p,i)=>`<button class="chip" data-i="${i}">${p[0]} ${p[1]}</button>`).join('<span>➜</span>');
const show=i=>{cur=i;$$("#cy .chip").forEach((c,j)=>c.classList.toggle("on",j==i));$("#cd").innerHTML="<b>"+PH[i][1]+"</b><br>"+PH[i][2].map(x=>`<span class="chip">${x}</span>`).join("")};
cy.onclick=e=>{const c=e.target.closest(".chip");c&&show(+c.dataset.i)};
$("#it").onclick=()=>{const nx=(cur+1)%4;if(nx==0&&cur==3){n++;$("#ic").textContent="Iteration "+n+" · system doesn’t satisfy yet → loop"}show(nx)};
const E=[["⌨️ Mouse + keyboard, quiet","Dense forms, shortcuts, detailed screens."],["🎧 Headset, noise, speed","Few clicks, big status, keyboard-first, calm colours."],["🧤 Gloves, noise, dirt","Big buttons, high contrast, voice/sound alerts."]];
pick("#env",".chip",c=>$("#ev1").innerHTML=`<b>${E[c.dataset.e][0]}</b><br>→ ${E[c.dataset.e][1]}`);
const S=[0,0,0],msg={"100":"Viable only: nobody wants it.","010":"Desirable only: can’t build it or pay for it.","001":"Feasible only: a tech demo.","110":"Wanted &amp; profitable… but can’t be built.","011":"Wanted &amp; buildable… but no business.","101":"Profitable &amp; buildable… but nobody wants it.","111":"🎯 <b>Sweet spot!</b>","000":"Toggle the circles."};
$("#vn").onclick=e=>{const c=e.target.closest(".chip");if(!c)return;const i=+c.dataset.c;S[i]^=1;c.classList.toggle("on");$("#c"+i).style.opacity=S[i]?.55:.12;$("#vr").innerHTML=msg[S.join("")]};
[0,1,2].forEach(i=>$("#c"+i).style.opacity=.12);
const A=[1,2,4,7,9,10],B=[2,3,5,7,8,11],D=$("#dots");let fa=0,fb=0;
const dr=()=>{D.innerHTML=Array.from({length:12},(_,i)=>`<span class="dot${fa&&A.includes(i)?" a":""}${fb&&B.includes(i)?" e":""}">${i+1}</span>`).join("")};dr();
$("#ut").onclick=()=>{fa=1;dr()};$("#ex").onclick=()=>{fb=1;dr()}}};

/* ---------- 4 · EVENTS ---------- */
const EV={ActionEvent:["ActionListener","—","actionPerformed","Click button · pick list/menu item · Enter in a text field"],ComponentEvent:["ComponentListener","ComponentAdapter","componentHidden/Shown/Moved/Resized","Resize, move, show or hide"],ContainerEvent:["ContainerListener","ContainerAdapter","componentAdded/Removed","Add or remove a component"],FocusEvent:["FocusListener","FocusAdapter","focusGained · focusLost","Component gains or loses focus"],KeyEvent:["KeyListener","KeyAdapter","keyPressed · keyReleased · keyTyped","A key is pressed or released"],MouseEvent:["MouseListener + MouseMotionListener","MouseAdapter + MouseMotionAdapter","clicked · entered · exited · pressed · released · dragged · moved","Mouse operations"],WindowEvent:["WindowListener","WindowAdapter","opened · closing · closed · activated · deactivated · iconified · deiconified","Window operations"],ItemEvent:["ItemListener","—","itemStateChanged","Checkbox or item list selection"],TextEvent:["TextListener","—","textValueChanged","Text content changed"]};
const CH=(n,k=[])=>`<div class="tree"><button class="chip" data-ev="${n}">${n}</button>${k.join("")}</div>`;
V.ev={html:`<h2>Event handling</h2><p class="mut">Delegation: the <b>source</b> hands the event to a <b>listener</b> (Observer pattern).</p>
<div class="card"><div class="flow" id="fl"><div class="node">🔘 <b>Source</b><br><span class="mut">Subject</span></div><div class="node">✉️ <b>Event object</b><br><span class="mut">getSource()</span></div><div class="node">👂 <b>Listener</b><br><span class="mut">Observer</span></div><span class="pk" id="pk">✉️</span></div>
<pre>source.addXxxListener(listener);   // register</pre><div class="row"><button class="b p" id="snd">▶ Fire event</button><span class="chip">🧩 Inner class: sees main class members</span><span class="chip">💉 External class: pass reference in constructor</span></div></div>
<div class="card"><h3>🔬 Lab</h3><div class="row" id="lt"><button class="chip on" data-t="a">🔘 Action</button><button class="chip" data-t="f">🎯 Focus</button><button class="chip" data-t="m">🖱️ Mouse</button><button class="chip" data-t="k">⌨️ Key</button></div>
<div class="grid"><div><div class="win" id="lab"></div><div class="row" id="ctl"></div></div><div><pre id="cd2"></pre><div class="log" id="lg"></div></div></div></div>
<div class="card"><h3>🌳 Event classes — tap one</h3><div id="hi"></div><div class="say" id="hd">EventObject.getSource() → component that fired it.</div></div>`,
init(){const lg=$("#lg"),L=m=>{lg.innerHTML+=m+"<br>";lg.scrollTop=1e9};
$("#hi").innerHTML=CH("EventObject",[CH("AWTEvent",[CH("ActionEvent"),CH("AdjustmentEvent"),CH("ItemEvent"),CH("TextEvent"),CH("ComponentEvent",[CH("ContainerEvent"),CH("FocusEvent"),CH("InputEvent",[CH("KeyEvent"),CH("MouseEvent")]),CH("WindowEvent")])])]);
$("#hi").onclick=e=>{const n=e.target.dataset.ev;if(!n)return;$$("#hi .chip").forEach(c=>c.classList.toggle("on",c.dataset.ev==n));const d=EV[n];$("#hd").innerHTML=d?`<b>${n}</b><br>👂 ${d[0]}<br>🧰 Adapter: ${d[1]}<br>📞 ${d[2]}<br>💡 ${d[3]}`:`<b>${n}</b> — base class in the hierarchy.`};
$("#snd").onclick=()=>{const p=$("#pk");p.classList.remove("go");void p.offsetWidth;p.classList.add("go")};
const tabs={
a(){$("#lab").innerHTML='<div class="tb"><span>Ejemplo</span></div><div class="in"><div id="pn" style="height:80px;border-radius:6px;background:#eee;transition:.3s"></div><button class="w" id="az" accesskey="a" style="margin-top:6px"><u>A</u>zul</button></div>';
$("#ctl").innerHTML='<label class="chip"><input type="checkbox" id="rg" checked> addActionListener(pA)</label>';$("#cd2").textContent="btAzul.addActionListener(pA);\nclass ProcesaAccion\n  implements ActionListener {\n  public void actionPerformed(ActionEvent e){\n    cambiaColorPanel();\n  }\n}";
$("#az").onclick=()=>{L("ActionEvent · source=btAzul");if($("#rg").checked){L("→ ProcesaAccion.actionPerformed()");$("#pn").style.background="#2f5bea"}else L("(no listener registered → nothing happens)")}},
f(){$("#lab").innerHTML='<div class="tb"><span>Ejemplo con FocusEvent</span></div><div class="in">DNI <input id="dn" placeholder="8 digits"> <b id="vd"></b><br><br>Nombre <input id="nb"></div>';
$("#ctl").innerHTML='<button class="chip on" data-m="l">FocusListener</button><button class="chip" data-m="a">FocusAdapter</button>';let m="l";const code=()=>$("#cd2").textContent=m=="l"?"class ProcesaFoco implements FocusListener{\n  public void focusGained(FocusEvent e){} // empty\n  public void focusLost(FocusEvent e){\n    compruebaLongitud();\n  }\n}":"class ProcesaFoco extends FocusAdapter{\n  public void focusLost(FocusEvent e){\n    compruebaLongitud();\n  }\n}   // only what we need";code();
pick("#ctl",".chip",c=>{m=c.dataset.m;code()});
$("#dn").onfocus=()=>L("FocusEvent · focusGained()"+(m=="l"?" → empty body":" → inherited, empty"));
$("#dn").onblur=()=>{const ok=$("#dn").value.length==8;L("FocusEvent · focusLost() → compruebaLongitud()");$("#vd").innerHTML=ok?'<span class="ok">✔</span>':'<span class="no">✘ needs 8</span>'}},
m(){$("#lab").innerHTML='<div class="tb"><span>Tool bar</span></div><div class="in">'+[1,2,3].map(i=>`<button class="w mb" style="border-color:transparent;font-size:20px">${["✂️","📋","💾"][i-1]}</button>`).join("")+"</div>";$("#ctl").innerHTML='<span class="chip">1 listener (pB) · 3 registries</span>';
$("#cd2").textContent="class ProcesaBorde extends MouseAdapter{\n  mouseEntered(e){ tratarBorde(e,true); }\n  mouseExited(e){ tratarBorde(e,false); }\n}\nJButton b=(JButton)e.getSource();\nb.setBorderPainted(flag);";
$$(".mb").forEach((b,i)=>{b.onmouseenter=()=>{b.style.borderColor="var(--wt)";L(`MouseEvent · mouseEntered · getSource()=boton${i+1}`)};b.onmouseleave=()=>{b.style.borderColor="transparent";L(`MouseEvent · mouseExited · getSource()=boton${i+1}`)}})},
k(){$("#lab").innerHTML='<div class="tb"><span>Solo números</span></div><div class="in">DNI <input id="kd" placeholder="digits only"></div>';$("#ctl").innerHTML='<label class="chip"><input type="checkbox" id="fk" checked> filter active (add/removeKeyListener)</label>';
$("#cd2").textContent="public void keyTyped(KeyEvent e){\n  if(!Character.isDigit(e.getKeyChar()))\n    e.consume(); // stop the event here\n}\n// check box:\nsel ? addKeyListener(pT)\n    : removeKeyListener(pT);";
$("#kd").onkeypress=e=>{if(e.key.length>1)return;if($("#fk").checked&&!/\d/.test(e.key)){e.preventDefault();L(`KeyEvent · keyTyped '${e.key}' → ✋ consume()`)}else L(`KeyEvent · keyTyped '${e.key}' → accepted`)}}};
const open=t=>{lg.innerHTML="";$("#lab").className="win";tabs[t]()};open("a");pick("#lt",".chip",c=>open(c.dataset.t))}};
/* ---------- GAME ---------- */
const SC=[["🎨","Change the panel color when a button is clicked","ActionEvent","ActionListener","actionPerformed","Buttons fire an ActionEvent (click or Alt+A)."],
["🪪","Check the DNI length when its text field loses focus","FocusEvent","FocusListener","focusLost","focusGained exists too, but we leave it empty."],
["🖱️","Show a toolbar button’s border when the mouse gets close","MouseEvent","MouseListener","mouseEntered","One shared listener serves many buttons: getSource() says which."],
["🚪","Hide that border when the mouse moves away","MouseEvent","MouseListener","mouseExited","The twin of mouseEntered."],
["🔢","Reject a typed character that is not a digit","KeyEvent","KeyListener","keyTyped","e.consume() stops the event."],
["❌","Ask “save changes?” when the user closes the window","WindowEvent","WindowListener","windowClosing","WindowListener has 7 methods: opened, closing, closed…"],
["☑️","React when a checkbox is ticked","ItemEvent","ItemListener","itemStateChanged","Checkboxes and item lists fire ItemEvent."],
["📝","Know when the content of a text area changed","TextEvent","TextListener","textValueChanged","Text components fire TextEvent."],
["📐","Re-arrange the layout when the window is resized","ComponentEvent","ComponentListener","componentResized","Moved, shown, hidden, resized."],
["➕","Notice when a component is added to a panel","ContainerEvent","ContainerListener","componentAdded","Containers report added and removed."],
["✏️","Draw a line while the mouse is dragged","MouseEvent","MouseMotionListener","mouseDragged","Motion has its own listener: dragged and moved."],
["↵","Submit a form when Enter is pressed in a text field","ActionEvent","ActionListener","actionPerformed","Enter in a text field is an ActionEvent."]];
const EO=["Action","Component","Container","Focus","Item","Key","Mouse","Text","Window"].map(x=>x+"Event"),LO=[...EO.map(x=>x.replace("Event","Listener")),"MouseMotionListener"].sort(),MO=["actionPerformed","componentAdded","componentMoved","componentResized","focusGained","focusLost","itemStateChanged","keyPressed","keyTyped","mouseClicked","mouseDragged","mouseEntered","mouseExited","mouseMoved","textValueChanged","windowClosing","windowIconified","windowOpened"];
V.game={html:`<h2>🎮 Wire it up!</h2><p class="mut">Read the situation, then pick the <b>event</b>, its <b>listener</b> and the <b>method</b> that handles it. 3 tries each.</p>
<div class="card"><div class="row" style="justify-content:space-between"><b id="gp"></b><b id="gsc"></b></div>
<div class="say" style="text-align:center"><div class="big" id="ge"></div><div id="gt" style="font-weight:600;margin-top:6px"></div></div>
<div id="gg" style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-top:10px"><label>🧩 Event<select id="s0"></select></label><label>👂 Listener<select id="s1"></select></label><label>📞 Method<select id="s2"></select></label></div>
<div class="row"><button class="b p" id="gc">Check</button><button class="b p" id="gx" hidden>Next ➜</button></div><div id="gb"></div><div class="say" id="gm"></div><div class="mut">🟩 right piece (it locks) · 🟥 wrong piece · 3 ⭐ first try, 2 ⭐ second, 1 ⭐ third</div></div>`,
init(){let q,i,score,tries,done,fin;const sh=a=>[...a].sort(()=>Math.random()-.5);
const fill=()=>[EO,LO,MO].forEach((o,k)=>{const x=$("#s"+k);x.innerHTML='<option value="">— pick —</option>'+o.map(y=>`<option>${y}</option>`).join("");x.disabled=false});
const load=()=>{const s=q[i];tries=[];done=0;fill();$("#gg").hidden=0;$("#gp").textContent=`Situation ${i+1}/6`;$("#gsc").textContent="⭐ "+score;$("#ge").textContent=s[0];$("#gt").textContent=s[1];$("#gb").innerHTML="";$("#gm").textContent="Pick the three pieces, then Check.";$("#gx").hidden=1;$("#gc").hidden=0};
const start=()=>{q=sh(SC).slice(0,6);i=0;score=0;fin=0;load()};
$("#gc").onclick=()=>{if(done)return;const a=q[i].slice(2,5),v=[0,1,2].map(k=>$("#s"+k).value);if(v.includes("")){$("#gm").textContent="Pick all three pieces first 🙂";return}
tries.push(v);const r=v.map((x,k)=>x==a[k]);$("#gb").innerHTML=tries.map(t=>'<div class="tr">'+t.map((x,k)=>`<span class="tl ${x==a[k]?"g":"x"}">${x}</span>`).join("")+"</div>").join("");r.forEach((ok,k)=>{if(ok)$("#s"+k).disabled=true});
if(r.every(Boolean)){const p=4-tries.length;score+=p;done=1;$("#gm").innerHTML=`<span class="ok">✔ +${p} ⭐</span> ${q[i][5]}`}
else if(tries.length==3){done=1;$("#gm").innerHTML=`Answer: <b>${a.join(" → ")}</b><br>${q[i][5]}`}else $("#gm").textContent=`${3-tries.length} tries left. Fix the red pieces.`;
if(done){$("#gsc").textContent="⭐ "+score;$("#gc").hidden=1;$("#gx").hidden=0;$("#gx").textContent=i==5?"See result":"Next ➜"}};
$("#gx").onclick=()=>{if(fin){start();return}i++;if(i<6){load();return}fin=1;$("#gg").hidden=1;$("#gb").innerHTML="";$("#ge").textContent=score>=15?"🏆":score>=10?"👏":"📚";$("#gt").textContent=`${score}/18 ⭐`;$("#gm").textContent=score>=15?"You know your events.":score>=10?"Solid. Revisit the Events tab for the misses.":"Study the Events tab, then try again!";$("#gx").textContent="Play again"};
start()}};
/* ---------- 5 · USER MODELING ---------- */
const SL=(id,a,b,v,s=1)=>`<input type="range" id="${id}" min="${a}" max="${b}" step="${s}" value="${v}">`;
const OPS={K:["Key / click",.2],H:["Homing",.4],P:["Pointing",1.1],M:["Mental",1.35],R:["Response",.25]};
const KP={"Gmail · novice (mouse)":"P K H K*10 H P K H K*10 H P K R","Gmail · expert (keyboard)":"P K H K*10 K K*10 K R","Amazon · Books":"M11 P K R M4 P K"};
V.um={html:`<h2>User modeling</h2><p class="mut">Culture-based models are <b>local</b>, biology-based models are <b>universal</b>. Know the user, then design for the widest spectrum.</p>
<svg width="0" height="0" style="position:absolute"><defs><filter id="cbp"><feColorMatrix values=".567 .433 0 0 0 .558 .442 0 0 0 0 .242 .758 0 0 0 0 0 1 0"/></filter><filter id="cbd"><feColorMatrix values=".625 .375 0 0 0 .7 .3 0 0 0 0 .3 .7 0 0 0 0 0 1 0"/></filter><filter id="cbt"><feColorMatrix values=".95 .05 0 0 0 0 .433 .567 0 0 0 .475 .525 0 0 0 0 0 1 0"/></filter></defs></svg>
<div class="card"><h3>👁️ How do you see it?</h3><div class="row" id="cbm"><button class="chip on" data-m="none">Normal</button><button class="chip" data-m="cbp">Red-blind</button><button class="chip" data-m="cbd">Green-blind</button><button class="chip" data-m="cbt">Blue-blind</button><button class="chip" id="rc">➕ Redundant codes</button></div>
<div id="cb" style="padding:10px;border-radius:12px;background:var(--soft)"><div class="row"><button class="b" style="background:#9fc;color:#000">Accept</button><button class="b" style="background:#ff9;color:#000">Cancel</button><button class="b" style="background:#f99;color:#000">Help</button></div><div id="st" style="margin-top:8px"></div></div>
<div class="mut">Daltonism: 8% of men · 1% of women. Avoid red-green, blue-yellow, green-blue, red-blue pairs · font ≥ 11 · no ALL CAPS · no fancy fonts.</div></div>
<div class="grid"><div class="card"><h3>🧠 Human Processor</h3><div class="row"><span class="node">👁️ Perceptual<br><b>100 ms</b></span>+<span class="node">🧠 Cognitive<br><b>70 ms</b></span>+<span class="node">✋ Motor<br><b>70 ms</b></span></div><div class="mut">= 240 ms on average (range 105–470)</div><button class="b" id="hpa">▶ Animate the signal</button><div class="say" id="rt" style="text-align:center;cursor:pointer;user-select:none">👆 Tap to start, tap again when it turns green</div></div>
<div class="card"><h3>🧮 Short-term memory · 7 ± 2</h3><label class="row">Digits ${SL("ms",4,12,7)} <b id="mv">7</b></label><button class="b p" id="mg">▶ Show</button><div class="say" id="md" style="font-size:24px;letter-spacing:4px;text-align:center">· · ·</div><div class="row"><input class="ti" id="mi" placeholder="type them back" style="flex:1;width:auto"><button class="b" id="mc">Check</button></div><div class="mut">Help the STM: chunk (612·458·937), undo/redo, remember last data, paste. Help the LTM: recognition over recall.</div></div></div>
<div class="grid"><div class="card"><h3>🎯 Fitts’ law</h3><div class="row" id="fp1"><button class="chip" data-d="8,1">8 cm · 1</button><button class="chip" data-d="5,1">5 · 1</button><button class="chip" data-d="8.5,2.5">8.5 · 2.5 (big)</button><button class="chip" data-d="2,1">2 · 1</button></div><label class="row">D (distance) ${SL("fd",1,20,8,.5)} <b id="fdv"></b></label><label class="row">A (target size) ${SL("fa",.5,5,1,.5)} <b id="fav"></b></label><div class="trk"><i id="tg"></i><b id="cu2"></b></div><button class="b" id="fgo">▶ Move cursor (10× slower)</button><div class="say" id="fo"></div><div class="mut">T = 0.1·log₂(D/A+1) s. Big target + short distance = fast. Submenus should open next to the pointer.</div></div>
<div class="card"><h3>⚖️ Hick · Practice</h3><label class="row">Menu options n ${SL("hn",1,20,11)} <b id="hv"></b></label><div class="say" id="ho"></div><label class="row">First try T₁ (s) ${SL("pt",2,20,10)} <b id="pv"></b></label><div class="row" id="pw"></div><div class="mut">Hick: T = 0.15·log₂(n+1) s · Practice: Tₙ = T₁·n<sup>−0.4</sup></div></div></div>
<div class="card"><h3>⌨️ GOMS · Keystroke-level model</h3><div class="row" id="ko"></div><div class="row" id="kp"></div><div class="say" id="kt"></div><div class="mut">Tap operators to build a task, or load an example. Error ≈ 20%. Assumes experts that don’t make mistakes.</div></div>
<div class="card"><h3>👤 Which model?</h3><div class="row" id="mm"><button class="chip" data-m="0">🌍 Culture-based</button><button class="chip" data-m="1">🧬 Biology-based</button><button class="chip" data-m="2">✅ Personas pros</button><button class="chip" data-m="3">⚠️ Personas cons</button></div><div class="say" id="mo">Tap one 👆</div></div>`,
init(){const MS=["<b>Local (≈ culture).</b> Language, image processing, colour meaning, reading direction → <b>Personas</b> (Cooper, 1999): fictional characters with concrete details, built from real interviews.","<b>Universal (≈ biology).</b> Typing speed, motor precision, learning speed → Human Processor (Card, Moran, Newell), Fitts, Hick, GOMS.","Focus on people, not sales goals · an archetype makes requirements easy to meet · gives designers a human face.","No way to know how many users a persona represents · can’t be validated or falsified · not a scientific tool."];
pick("#mm",".chip",c=>$("#mo").innerHTML=MS[c.dataset.m]);
let fm="none",rd=0;const SEAT=["aoaoaa","ooaaoa","aaooaa"];
const dr=()=>{$("#cb").style.filter=fm=="none"?"":`url(#${fm})`;$("#st").innerHTML=SEAT.map(r=>`<div>${[...r].map(s=>`<span class="dot" style="width:30px;height:30px;line-height:26px;background:${s=="a"?"#4cb391":"#e2686e"};color:#000">${rd?(s=="a"?"✔":"✘"):""}</span>`).join("")}</div>`).join("")};dr();
pick("#cbm",".chip[data-m]",c=>{fm=c.dataset.m;dr()});$("#rc").onclick=e=>{rd^=1;e.target.classList.toggle("on",!!rd);dr()};
$("#hpa").onclick=async()=>{const ns=$("#rt").closest(".card").querySelectorAll(".node"),du=[800,560,560];for(let i=0;i<3;i++){ns[i].classList.add("lit");await new Promise(r=>setTimeout(r,du[i]));ns[i].classList.remove("lit")}};let st=0,t0=0,to;const rt=$("#rt");rt.onclick=()=>{if(st==0){st=1;rt.textContent="…wait for green…";rt.style.background="";to=setTimeout(()=>{st=2;t0=performance.now();rt.style.background="var(--ok)";rt.textContent="NOW!"},1000+Math.random()*2000)}else if(st==1){clearTimeout(to);st=0;rt.textContent="Too soon 😅 tap to retry"}else{st=0;rt.style.background="";rt.innerHTML=`⚡ ${Math.round(performance.now()-t0)} ms <span class="mut">(model: 240 ms · tap to retry)</span>`}};
let dg="";const ms=$("#ms");ms.oninput=()=>$("#mv").textContent=ms.value;$("#mg").onclick=()=>{dg=Array.from({length:+ms.value},()=>Math.floor(Math.random()*10)).join("");$("#md").textContent=dg;$("#mi").value="";setTimeout(()=>{const e=$("#md");if(e)e.textContent="· · ·"},1500+ms.value*250)};
$("#mc").onclick=()=>{const v=$("#mi").value.trim();$("#md").innerHTML=!dg?"Press Show first":v==dg?`<span class="ok">✔ ${dg.length} digits!</span>`:`<span class="no">✘</span> it was ${dg}`};
const fi=()=>{const D=+$("#fd").value,A=+$("#fa").value,t=.1*Math.log2(D/A+1);$("#fdv").textContent=D+" cm";$("#fav").textContent=A+" cm";$("#fo").innerHTML=`T = 0.1·log₂(${D}/${A}+1) = <b>${t.toFixed(3)} s</b>`;const tg=$("#tg");if(tg){const p=D/21*100;tg.style.left=(p-A*2.5)+"%";tg.style.width=A*5+"%";window._ft=[t,p]}};
$("#fd").oninput=$("#fa").oninput=fi;fi();$("#fgo").onclick=()=>{const c=$("#cu2"),[t,p]=window._ft;c.style.transition="none";c.style.left="1%";void c.offsetWidth;c.style.transition=`left ${t*10}s linear`;c.style.left=`calc(${p}% - 10px)`};$("#fp1").onclick=e=>{const d=e.target.dataset.d;if(!d)return;[$("#fd").value,$("#fa").value]=d.split(",");fi()};
const hp=()=>{const n=+$("#hn").value,T1=+$("#pt").value;$("#hv").textContent=n;$("#ho").innerHTML=`T = 0.15·log₂(${n}+1) = <b>${(.15*Math.log2(n+1)).toFixed(2)} s</b> to choose`;$("#pv").textContent=T1+" s";$("#pw").innerHTML=[1,2,5,10,20].map(k=>`<span class="chip">#${k}: <b>${(T1*Math.pow(k,-.4)).toFixed(1)}s</b></span>`).join("")};
$("#hn").oninput=$("#pt").oninput=hp;hp();
let seq=[];const kr=()=>{$("#kp").innerHTML=seq.map(s=>`<span class="chip on pop">${s[0]}</span>`).join("")||'<span class="mut">empty</span>';const T=seq.reduce((a,s)=>a+s[1],0);$("#kt").innerHTML=`⏱️ <b>${T.toFixed(2)} s</b> · ${seq.length} operators`};
$("#ko").innerHTML=Object.entries(OPS).map(([k,v])=>`<button class="b" data-o="${k}" title="${v[0]} ${v[1]}s">${k} ${v[1]}s</button>`).join("")+'<button class="b" data-o="u">↩</button><button class="b" data-o="c">🗑️</button>'+Object.keys(KP).map(k=>`<button class="chip" data-x="${k}">${k}</button>`).join("");
$("#ko").onclick=e=>{const o=e.target.dataset.o,x=e.target.dataset.x;if(o=="u")seq.pop();else if(o=="c")seq=[];else if(o)seq.push([o,OPS[o][1]]);else if(x){seq=[];KP[x].split(" ").forEach(t=>{const[m,r]=t.split("*"),c=m.match(/^M(\d+)$/);for(let i=0;i<(+r||1);i++)seq.push(c?["M",.15*Math.log2(+c[1]+1)]:[m,OPS[m][1]])})}else return;kr()};kr()}};

/* ---------- 6 · DESIGN TECHNIQUES ---------- */
const CS=[["Grados","s"],["Movilidad Erasmus","s"],["Becas de movilidad","s"],["Resultados de investigación","r"],["Convocatorias de personal","r"],["Servicio de Contratación","r"],["Coro universitario","l"],["Noticias","l"],["Historia de la Universidad","l"],["Listado de trámites","r"]];
const DS={Principles:["High-level, open ideas.","“Give feedback to the user.” “Support short-term memory.”"],Standards:["Mandatory rules from an authorised committee.","QWERTY layout · keyboard slope &lt; 25º · ISO 9241 · ISO 23973."],"Style guides":["Suggested practices that may or may not be followed; they enforce consistency.","Radio buttons: exclusive options, visually grouped, mouse + keyboard mnemonic. Java Look &amp; Feel Guidelines, Android design."]};
V.dt={html:`<h2>Design techniques</h2><p class="mut">Requirements ✔ · users modeled ✔ → now produce the design. Test with users <b>all the time</b>, from wireframe to prototype.</p>
<div class="card"><h3>📐 Wireframe ➜ Mockup ➜ Prototype</h3><div class="row" id="pm"><button class="chip on" data-m="wf">📐 Wireframe</button><button class="chip" data-m="mk">🎨 Mockup</button><button class="chip" data-m="pt">⚙️ Prototype</button></div><div class="win" id="ph" style="max-width:260px;margin:8px auto"></div><div class="say" id="pi"></div></div>
<div class="card"><h3>🗂️ Card sorting <span class="mut">(closed · tap a card, then a group)</span></h3><div class="row" id="cd"></div><div class="grid" id="cg"></div><div class="say" id="cm">Where would a user expect to find each concept? Open sort: users also name the groups.</div></div>
<div class="card"><h3>📏 Rules for GUI design</h3><div class="row" id="ds"></div><div class="say" id="dd">Tap one 👆</div><div class="row"><span class="chip">ISO</span><span class="chip">ANSI</span><span class="chip">IEEE</span><span class="chip">CEN</span><span class="chip">W3C</span></div></div>`,
init(){const PI={wf:"Space, priority of content, functionality, behaviour. No colour, type or graphics. Shows links between views.",mk:"Appearance: palette, typography, icons. A style guide can come from it. But it is static: nothing works.",pt:"Operational: navigation, interaction, basic functions. Tap a row. Used for usability tests with real users."};let m="wf";
const r=()=>{const wf=m=="wf";$("#ph").innerHTML=`<div class="tb"><span>${wf?"Wireframe":m=="mk"?"Mockup":"Prototype"}</span></div><div class="in">`+(wf?'<div class="w">☰ Menu · Search</div>':'<div style="background:var(--acc);color:var(--onacc);padding:6px 10px;border-radius:8px">☰ Contact · 🔍</div>')+[1,2,3].map(i=>wf?'<div class="row"><span class="w" style="width:36px;text-align:center">✕</span><span class="mut">Name<br>Details</span></div>':`<div class="row r" style="cursor:${m=="pt"?"pointer":"default"}"><span class="dot a">🙂</span><span><b>Lorem Ipsum</b><br><span class="mut">readable content</span></span><span class="n"></span></div>`).join("")+"</div>";$("#pi").textContent=PI[m]};r();
pick("#pm",".chip",c=>{m=c.dataset.m;r()});$("#ph").onclick=e=>{const x=e.target.closest(".r");if(x&&m=="pt"){const n=x.querySelector(".n");n.textContent=n.textContent?"":"✔"}};
let sel=-1,as={};const G={s:"📚 Studies",r:"🔬 Research & admin",l:"🎭 Life & news"};
const cr=()=>{$("#cd").innerHTML=CS.map((c,i)=>as[i]?"":`<button class="chip${sel==i?" on":""}" data-i="${i}">${c[0]}</button>`).join("")||'<span class="ok">All sorted ✔</span>';$("#cg").innerHTML=Object.entries(G).map(([k,v])=>`<div class="box" data-g="${k}"><i>${v}</i>${CS.map((c,i)=>as[i]==k?`<button class="chip${c[1]==k?"":" no"}" data-i="${i}">${c[0]}</button>`:"").join("")}</div>`).join("")};cr();
$("#cd").onclick=$("#cg").onclick=e=>{const c=e.target.closest(".chip");if(c&&c.dataset.i){sel=+c.dataset.i;delete as[sel];cr();return}const g=e.target.closest(".box");if(g&&sel>=0){as[sel]=g.dataset.g;sel=-1;cr();const n=Object.keys(as).length;if(n==CS.length){const ok=CS.filter((c,i)=>as[i]==c[1]).length;$("#cm").innerHTML=`${ok}/${CS.length} match the “expected” structure. Red = another mental model: ask more users before choosing names and navigation.`}}};
$("#ds").innerHTML=Object.keys(DS).map(k=>`<button class="chip" data-k="${k}">${k}</button>`).join("");pick("#ds",".chip",c=>{const d=DS[c.dataset.k];$("#dd").innerHTML=`<b>${c.dataset.k}</b> — ${d[0]}<br><span class="mut">${d[1]}</span>`})}};

/* ---------- 7 · INTERNATIONALIZATION ---------- */
const LC={"es-ES":["🇪🇸 es_ES","EUR","A4","street + number","m · °C"],"en-US":["🇺🇸 en_US","USD","Letter","number + street","ft · °F"],"en-GB":["🇬🇧 en_GB","GBP","A4","number + street","mi · °C"],"fr-FR":["🇫🇷 fr_FR","EUR","A4","number + street","m · °C"],"de-DE":["🇩🇪 de_DE","EUR","A4","street + number","m · °C"],"it-IT":["🇮🇹 it_IT","EUR","A4","street + number","m · °C"]};
const BN={es:["Hola","Escuela de Ingeniería Informática","Universidad de Oviedo"],en:["Hello","School of Computer Engineering","University of Oviedo"],fr:["Bonjour","École de Ingénierie Informatique","Université d’Oviedo"],it:["Ciao","Scuola di Ingegneria Informatica","Università di Oviedo"]};
const CU={"⬜ White":"USA: purity · Japan: death","🔴 Red":"West: stop · China: happiness, progress · Egypt: death","🚦 Green":"West: go… not in China!","✔ Tick":"Japan: it means wrong!","🔤 Text":"Some cultures write right-to-left · ¿ ¡ are not used everywhere · Greek question mark looks like “;”"};
V.i18n={html:`<h2>Internationalization (i18n)</h2><p class="mut">Make one program that can speak every language.</p>
<div class="row" style="justify-content:center"><span class="node">🧱 <b>i18n</b><br><span class="mut">prepare the code once</span></span>➜<span class="node">🌍 <b>l10n</b><br><span class="mut">add each language / region</span></span></div>
<div class="card pop"><h3>1 · Why keep text out of the code?</h3><div class="row" id="wy"><button class="chip" data-m="bad">❌ Copy the code per language</button><button class="chip on" data-m="good">✅ One code + text files</button></div><div id="fl" style="margin:8px 0"></div><div class="row"><button class="b p" id="al">➕ Add a language</button><span class="chip" id="fc"></span></div><div class="say" id="fs"></div></div>
<div class="card pop"><h3>2 · Do it in Java <span class="mut">4 steps</span></h3><div class="step" id="sp"></div><div class="say" id="sd"></div><pre id="sc"></pre><div class="row"><button class="b" id="sb">⬅ Back</button><button class="b p" id="sn">Next ➜</button></div></div>
<div class="card pop"><h3>3 · Locale lab <span class="mut">texts come from bundles · dates, numbers, money are formatted</span></h3><div class="row" id="lc"></div><div class="grid"><div><div class="say" id="lf"></div><button class="b" id="it">➕ Add Textos_it.properties</button></div><div><pre id="lj"></pre></div></div></div>
<div class="grid"><div class="card pop"><h3>📏 Translations change length</h3><div class="row" id="ex"></div><div class="mut">Fixed-width buttons clip text: leave room. Word order changes too (“268 errors in file” ↔ “Die Datei enthält 268 Fehler”).</div></div>
<div class="card pop"><h3>🎨 Symbols & culture</h3><div class="row" id="cu"></div><div class="say" id="cm2">Tap one 👆</div><div class="mut">💥 Mars Climate Orbiter was lost: English units used instead of metric.</div></div></div>`,
init(){let md="good",langs=["es","en","fr"];const pool=["it","pt","de","ja"];
const fr=()=>{const g=md=="good";$("#fl").innerHTML=(g?['<span class="file hot">☕ Saludo2.java</span>',...langs.map(l=>`<span class="file pop">📄 Textos_${l}.properties</span>`)]:langs.map(l=>`<span class="file pop">☕ Saludo_${l}.java</span>`)).join("");$("#fc").textContent=`${g?1:langs.length} code file(s) to maintain`;$("#fs").innerHTML=g?"New language = <b>one text file</b>. No recompiling, one version to fix.":`Every bug fix must be repeated in <b>${langs.length}</b> copies 😱`;$("#al").disabled=langs.length>=7};
pick("#wy",".chip",c=>{md=c.dataset.m;fr()});$("#al").onclick=()=>{langs.push(pool[langs.length-3]);fr()};fr();
const SP=[["Find the texts","Everything the user reads changes with the language.",'System.out.println("Hola a todos");\n// → becomes the key  texto1 = Hola'],["One file per language","Name = base_language.properties. Same keys, translated values.","# Textos_es.properties\ntexto1 = Hola\n# Textos_en.properties\ntexto1 = Hello"],["Ask for the Locale","Language + country of the user’s computer.",'Locale loc = Locale.getDefault(Locale.Category.FORMAT);\n// or fixed: new Locale("es")'],["Load the bundle, read by key","No matching file? Textos.properties (default) is used.",'ResourceBundle m = ResourceBundle.getBundle("Textos", loc);\nSystem.out.println(m.getString("texto1"));']];let si=0;
const sr=()=>{$("#sp").innerHTML=SP.map((_,i)=>`<i class="${i<=si?"on":""}"></i>`).join("");$("#sd").innerHTML=`<b>${si+1}. ${SP[si][0]}</b><br>${SP[si][1]}`;$("#sc").textContent=SP[si][2];$("#sb").disabled=!si;$("#sn").disabled=si==3};sr();$("#sb").onclick=()=>{si--;sr()};$("#sn").onclick=()=>{si++;sr()};
let loc="es-ES",it=0;const d=new Date(2012,1,29,20,32,0);
$("#lc").innerHTML=Object.entries(LC).map(([k,v])=>`<button class="chip" data-l="${k}">${v[0]}</button>`).join("");
const r=()=>{const L=LC[loc],lg=loc.split("-")[0],has=lg in BN&&(lg!="it"||it),b=BN[has?lg:"es"],f=o=>new Intl.DateTimeFormat(loc,o).format(d);
$$("#lc .chip").forEach(c=>c.classList.toggle("on",c.dataset.l==loc));
$("#lf").innerHTML=`📅 ${f({dateStyle:"full"})}<br>🕒 ${f({timeStyle:"medium"})}<br>🔢 ${new Intl.NumberFormat(loc).format(123456.78)}<br>💶 ${new Intl.NumberFormat(loc,{style:"currency",currency:L[1]}).format(1234.56)}<br>📄 ${L[2]} · 🏠 ${L[3]} · 📐 ${L[4]}<br>💬 <b>${b[0]}</b> · ${b[1]} · ${b[2]}`;
$("#lj").textContent=`Locale: ${loc.replace("-","_")}\n${has?`Textos_${lg}.properties found`:"no bundle → Textos.properties"}\ntexto1 = ${b[0]}\ntexto2 = ${b[1]}\ntexto3 = ${b[2]}`;$("#it").disabled=!!it;$("#it").textContent=it?"✔ Italian added, Java code unchanged":"➕ Add Textos_it.properties"};
pick("#lc",".chip",c=>{loc=c.dataset.l;r()});$("#it").onclick=()=>{it=1;loc="it-IT";r()};r();
$("#ex").innerHTML=[["TRIM","en"],["EFFACEMENTS DE BORDS","fr"],["ELIMINACIÓN DE BORDES","es"],["INPUT PROCESSING FEATURES","en"],["EINGABEVERARBEITUNGSFUNKTIONEN","de"]].map(x=>`<button class="b" style="width:130px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap" title="${x[0]}">${x[1]} · ${x[0]}</button>`).join("");
$("#cu").innerHTML=Object.keys(CU).map(k=>`<button class="chip" data-k="${k}">${k}</button>`).join("");pick("#cu",".chip",c=>$("#cm2").textContent=CU[c.dataset.k])}};
/* ---------- 8 · USER SUPPORT ---------- */
const SPT={intro:["Introduction","Welcome to <b>My Editor</b>. Start with <a data-go='nuevo'>Create a document</a>."],nuevo:["Create document","Choose File ▸ New. Then <a data-go='guardar'>save it</a>."],abrir:["Open document","Choose File ▸ Open and pick a file."],guardar:["Save","Saves with the current name. Need a new name? See <a data-go='guardarcomo'>Save as</a>."],guardarcomo:["Save as","Saves a copy with a new name."],colortexto:["Change text colour","Format ▸ Text colour."],colorfondo:["Change background colour","Format ▸ Background colour. Related: <a data-go='colortexto'>text colour</a>."]};
const TOCN=[[0,"My Editor","intro"],[1,"Using My Editor",null],[2,"Create document","nuevo"],[2,"Open document","abrir"],[2,"Save document",null],[3,"Save","guardar"],[3,"Save as","guardarcomo"],[2,"Editor format",null],[3,"Change text colour","colortexto"],[3,"Change background colour","colorfondo"]];
const IDX=[["change background colour","colorfondo"],["change text colour","colortexto"],["create document","nuevo"],["open document","abrir"],["save as","guardarcomo"],["save document","guardar"]];
const HSN=[["Documentation is part of the UI","Installation information, online help, messages, tutorials and any other product support. It must be considered in the usability tests."],["Quick reference guide","A reminder of the most common actions and tools the user is already used to."],["Online help","Used whenever the user finds a problem while doing a task."],["Manual","A complete and detailed guide about a tool."],["Tutorial","Specially useful for new users: step-by-step instructions on how to use the tool."]];
const HQ=[["Availability","Help must be reachable from every point of interaction without leaving the application."],["Precision and detail","It must match the current version of the product and cover the whole system, because we don’t know where the user will ask from."],["Consistency","Every section keeps the same contents, terminology and style."],["Robustness","It must give good support even when the application is not working well."],["Flexibility","Not a rigid, always-the-same message: let different kinds of users interact in the way that suits them. Hypertext does it."],["Not obstructive","It must never get in the way of the normal use of the application."]];
const AU=[["🌱 Novice","Not used to computing at all. Needs help to <b>learn tasks and term definitions</b> (in a game: the rules and how to play)."],["💻 Application novice","Knows computing but is new to this application."],["🧑‍💻 Intermediate","Has some knowledge of the application. Uses help just to <b>remind orders and functions</b>."],["🏆 Expert","Broad experience. Uses help only for <b>syntax, accelerators and shortcuts</b>."]];
const TXT=[["Language","Clear and concise."],["Extension","Not excessive: reading on screen is 30% slower than on paper. Short paragraphs."],["White space","Critical for readability."],["Highlighting","Different fonts, sizes and colours to stress concepts."],["Graphics","Useful: they transmit information effectively."],["Consistent design","Same colours in similar titles, same fonts…"]];
const JH=[["Create the HTML files","Write the topics with any text editor or HTML tool. Group related themes hierarchically, or at least keep them in a subfolder.",`<html>
<body>
  <h1>Save a document</h1>
  <p>Use File ▸ Save.</p>
</body>
</html>`],
["Create the Map file (.jhm)","Associates an identifier to each HTML file. <b>Mandatory.</b>",`<map version="1.0">
  <mapID target="introduccion" url="fuentes/introduccion.html"/>
  <mapID target="guardar" url="fuentes/guardar.html"/>
</map>`],
["Create the HelpSet file (.hs)","The only help file the application references. It holds the title, the map, the views and the home page. <b>Mandatory.</b>",`<helpset version="1.0">
  <title>Help Example</title>
  <maps>
    <homeID>introduccion</homeID>
    <mapref location="Map.jhm"/>
  </maps>
  <view>
    <name>TOC</name>
    <label>Table of Contents</label>
    <type>javax.help.TOCView</type>
    <data>TOC.xml</data>
  </view>
</helpset>`],
["Create the table of contents","Describes the structure of the contents. Each item has a text and a target defined in the map.",`<toc version="1.0">
  <tocitem text="My Editor">
    <tocitem text="Introduction" target="introduccion"/>
    <tocitem text="Save document">
      <tocitem text="Save" target="guardar"/>
    </tocitem>
  </tocitem>
</toc>`],
["Create the index","Keywords that point to topics through their map id.",`<index version="1.0">
  <indexitem text="save document" target="guardar"/>
  <indexitem text="document">
    <indexitem text="open document" target="abrir"/>
  </indexitem>
</index>`],
["Create the search database","jhindexer runs recursively over the HTML folder and creates the folder JavaHelpSearch (six files). Test with jhsearch or from the viewer.",`jhindexer sources
jhsearch JavaHelpSearch
hsviewer -helpset Help\\Help.hs`]];
const JE=[["Add jhall.jar","The library that contains all JavaHelp classes.","Eclipse: Project ▸ Properties ▸ Java Build Path ▸ Libraries ▸ Add External JARs ▸ jhall.jar"],
["Import the packages","HelpSet and HelpBroker are in javax.help, URL in java.net.",`import javax.help.*;
import java.net.*;`],
["Find the HelpSet and create the object","The path is looked up as a resource: keep the Help folder in a source folder.",`try {
  URL hsURL = HelpSet.findHelpSet(null, "Help/Help.hs");
  hs = new HelpSet(null, hsURL);
} catch (Exception ee) {
  JOptionPane.showMessageDialog(this, "HelpSet file not found");
  return;
}`],
["Create the HelpBroker","It manages how the help is rendered in your application.",`hb = hs.createHelpBroker();`],
["F1 opens the help","Configure the window so that F1 shows a topic.",`hb.enableHelpKey(getRootPane(), "introduccion", hs);`],
["Link a button or menu item","Clicking it opens the help.",`hb.enableHelpOnButton(btHelp, "introduccion", hs);`],
["Context-sensitive help","Each component shows its own page when F1 is pressed on it. The ids come from the map file.",`hb.enableHelp(btGuardar, "guardar", hs);
hb.enableHelp(btAbrir, "abrir", hs);`]];
const IN=[["Choose where the installer is stored","The installer is built with a tool such as InstallAnywhere. Usability tests also evaluate how easy the installation is.","Directory for the installer"],["Name things","Product name, installer name, folder that will contain the application, application name.","MyApp · MyApp Installer · C:\\Program Files\\MyApp"],["Add the files to distribute","Class files or the jar, resources, the Help folder.","MyApp.jar, Help/..."],["Specify the main class","The class that contains the main method.","com.myapp.MainFrame"],["Specify the classpath","Where the JVM will find classes and jars.","MyApp.jar;lib/jhall.jar"],["Target platform and JVM","Choose the platform and whether the JVM is bundled or not.","Windows · include JVM: yes/no"]];
const CPC={d:["Class in the default package","The classpath points at the <b>folder that contains the class</b>.",`Class:     c:\\program files\\utilities\\graphics\\aplicacion.class
CLASSPATH: c:\\program files\\utilities\\graphics`],p:["Class inside a package","The folder structure matches the package name: the classpath points at the <b>folder that contains the package</b> folder.",`Class:     com.graficos.application
Located:   c:\\program files\\utilities\\com\\graficos\\
CLASSPATH: c:\\program files\\utilities`],j:["Class inside a jar","The classpath points at the <b>full path of the jar, including its name</b>.",`Class inside graphics.jar
CLASSPATH: c:\\program files\\utilities\\graphics.jar`],s:["Set and read it","<code>set</code> shows the variables. Separate folders with a semicolon (Windows). Use %CLASSPATH% to extend without deleting.",`set
set CLASSPATH=C:\\JavaClasses
set CLASSPATH=C:\\JavaClasses;C:\\OtherClasses
set CLASSPATH=C:\\JavaClasses;%CLASSPATH%`]};
const HT=[["h1…h6","<h1>Heading</h1>"],["p","<p>Paragraph</p>"],["br","<br>"],["strong","<strong>bold</strong>"],["em","<em>italic</em>"],["u","<u>underline</u>"],["ol","<ol><li>One</li><li>Two</li></ol>"],["ul","<ul><li>New</li><li>Open</li></ul>"],["a","<a href='guardar.html'>Save a document</a>"],["img","<img src='image.gif' width='40%'>"]];
const stepper=(p,A)=>{let i=0;const r=()=>{$(`#${p}p`).innerHTML=A.map((_,k)=>`<i class="${k<=i?"on":""}"></i>`).join("");$(`#${p}d`).innerHTML=`<b>${i+1}. ${A[i][0]}</b><br>${A[i][1]}`;$(`#${p}c`).textContent=A[i][2];$(`#${p}b`).disabled=!i;$(`#${p}n`).disabled=i==A.length-1};$(`#${p}b`).onclick=()=>{i--;r()};$(`#${p}n`).onclick=()=>{i++;r()};r()};
const stp=(p,t,n)=>`<div class="card"><h3>${t} <span class="mut">${n} steps</span></h3><div class="step" id="${p}p"></div><div class="say" id="${p}d"></div><pre id="${p}c"></pre><div class="row"><button class="b" id="${p}b">⬅ Back</button><button class="b p" id="${p}n">Next ➜</button></div></div>`;
const sanH=h=>{const t=document.createElement("template");t.innerHTML=h;t.content.querySelectorAll("script,iframe,object,embed,link,style,meta,base,form").forEach(e=>e.remove());t.content.querySelectorAll("*").forEach(e=>{[...e.attributes].forEach(a=>{if(/^on/i.test(a.name)||/^\s*javascript:/i.test(a.value))e.removeAttribute(a.name)});if(e.tagName=="A")e.setAttribute("href","#");if(e.tagName=="IMG")e.setAttribute("src","data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='60'%3E%3Crect width='120' height='60' fill='%23ccc'/%3E%3Ctext x='60' y='35' text-anchor='middle' font-size='12'%3Eimage%3C/text%3E%3C/svg%3E")});return t.innerHTML};
V.sp={html:`<h2>User support</h2><p class="mut">Help, manuals and the installer are part of the user interface and of the usability tests.</p>
<div class="card"><h3>📚 Documentation</h3><div class="row" id="dc"></div><div class="say" id="dcd">Tap one 👆</div></div>
<div class="card"><h3>✅ What good help looks like</h3><div class="row" id="hq"></div><div class="say" id="hqd">Tap one 👆</div></div>
<div class="card"><h3>👥 Who is the user?</h3><div class="row" id="au"></div><div class="say" id="aud">Tap one 👆</div></div>
<div class="card"><h3>🔎 Try a help viewer</h3><div class="row" id="hvt"><button class="chip on" data-v="toc">📑 Contents</button><button class="chip" data-v="idx">🔤 Index</button><button class="chip" data-v="sea">🔍 Search</button></div><div class="grid"><div id="hvl"></div><div class="say" id="hvc"></div></div><div class="mut">Hierarchical (contents, index) · sequential · cross-references (hypertext) · search. Tap a link inside a topic.</div></div>
<div class="card"><h3>📝 Writing help text</h3><div class="row" id="tx"></div><div class="say" id="txd">Tap one 👆</div></div>
${stp("s1","☕ JavaHelp: build the help",6)}
<div class="card"><h3>📂 JavaHelp folder</h3><pre>Help/
  helpset.hs        ← the only file your app references
  map.jhm           ← id ➜ html
  toc.xml  index.xml
  sources/          ← Content1.html, Content2.html…
  JavaHelpSearch/   ← search database (jhindexer)</pre><div class="mut">Tools: <b>hsviewer</b> renders it · <b>jhindexer</b> builds the search DB · <b>jhsearch</b> queries it. Libraries: jh.jar (viewer), jhbasic.jar (no search), jhtools.jar (tools), jhall.jar (everything).</div></div>
${stp("s2","🔌 Plug the help into your app",7)}
<div class="card"><h3>🌐 HTML and CSS playground</h3><div class="row" id="ht"></div><textarea class="ti" id="hta" rows="5" style="width:100%;font-family:monospace"></textarea><div class="say" id="hpv"></div><div class="mut">HTML: Tim Berners-Lee, 1991, standardised by the W3C (HTML5). CSS rule = <code>selector {property:value;}</code>, applied inline, in <code>&lt;style&gt;</code> or in an external .css file. XML is a metalanguage: you define the tags.</div></div>
${stp("s3","📦 Installer (InstallAnywhere)",6)}
<div class="card"><h3>🧭 Path and ClassPath</h3><div class="row"><span class="node"><b>Path</b><br><span class="mut">where the system finds programs</span></span><span class="node"><b>ClassPath</b><br><span class="mut">where the JVM finds classes and jars</span></span></div><div class="row" id="cp"><button class="chip on" data-c="d">Default package</button><button class="chip" data-c="p">In a package</button><button class="chip" data-c="j">In a jar</button><button class="chip" data-c="s">Set it</button></div><div class="say" id="cpd"></div><pre id="cpc"></pre></div>`,
init(){const fill=(id,A,out)=>{$(id).innerHTML=A.map((x,i)=>`<button class="chip" data-i="${i}">${x[0]}</button>`).join("");pick(id,".chip",c=>$(out).innerHTML=`<b>${A[c.dataset.i][0]}</b> — ${A[c.dataset.i][1]}`)};
fill("#dc",HSN,"#dcd");fill("#hq",HQ,"#hqd");fill("#au",AU,"#aud");fill("#tx",TXT,"#txd");
let vw="toc";const show=k=>{$("#hvc").innerHTML=`<b>${SPT[k][0]}</b><br>${SPT[k][1]}`};
const lr=()=>{const L=$("#hvl");if(vw=="toc")L.innerHTML=TOCN.map(([l,t,k])=>k?`<div><button class="chip" style="margin-left:${l*10}px" data-go="${k}">${t}</button></div>`:`<div class="mut" style="margin:6px 0 2px ${l*10}px"><b>${t}</b></div>`).join("");
else if(vw=="idx")L.innerHTML=IDX.map(([t,k])=>`<div><button class="chip" data-go="${k}">${t}</button></div>`).join("");
else{L.innerHTML='<input class="ti" id="hvq" placeholder="search the help…"><div id="hvr"></div>';$("#hvq").oninput=()=>{const q=$("#hvq").value.toLowerCase();$("#hvr").innerHTML=(q&&Object.entries(SPT).filter(([k,v])=>(v[0]+v[1]).toLowerCase().includes(q)).map(([k,v])=>`<div><button class="chip" data-go="${k}">${v[0]}</button></div>`).join(""))||'<span class="mut">type a word…</span>'}}};
pick("#hvt",".chip",c=>{vw=c.dataset.v;lr()});lr();show("intro");
const go2=e=>{const g=e.target.closest("[data-go]");if(g)show(g.dataset.go)};$("#hvl").onclick=go2;$("#hvc").onclick=go2;
stepper("s1",JH);stepper("s2",JE);stepper("s3",IN);
$("#ht").innerHTML=HT.map((x,i)=>`<button class="chip" data-i="${i}">&lt;${x[0]}&gt;</button>`).join("");const ta=$("#hta"),pv=()=>$("#hpv").innerHTML=sanH(ta.value);
ta.value="<h1>Save a document</h1>\n<p>Use <strong>File</strong> ▸ Save.</p>\n<ul><li>New</li><li>Open</li></ul>";ta.oninput=pv;pv();
$("#ht").onclick=e=>{const c=e.target.closest("[data-i]");if(c){ta.value+=(ta.value?"\n":"")+HT[c.dataset.i][1];pv()}};
const cs=k=>{const x=CPC[k];$("#cpd").innerHTML=`<b>${x[0]}</b> — ${x[1]}`;$("#cpc").textContent=x[2]};pick("#cp",".chip",c=>cs(c.dataset.c));cs("d")}};

/* ---------- LEARNING AIDS ---------- */
function quiz(A){let i=0,s=0;const r=()=>{const z=$("#qz");if(i>=A.length){z.innerHTML=`<div class="big">${s==A.length?"🏆":"👏"}</div><b>${s}/${A.length}</b> <button class="b p" id="qr">Again</button>`;$("#qr").onclick=()=>{i=s=0;r()};return}const q=A[i];z.innerHTML=`<b>${i+1}/${A.length} · ${q[0]}</b>`+q[1].map((o,k)=>`<button class="b o" data-k="${k}">${o}</button>`).join("")+'<div class="say" id="qw" hidden></div>';z.onclick=e=>{const b=e.target.closest(".o"),w=$("#qw");if(!b||!w||w.dataset.d)return;w.dataset.d=1;const k=+b.dataset.k;if(k==q[2])s++;b.classList.add(k==q[2]?"ok2":"no2");$$("#qz .o")[q[2]].classList.add("ok2");w.hidden=0;w.innerHTML=q[3]+' <button class="b p" id="qn">Next ➜</button>';$("#qn").onclick=()=>{i++;r()}}};r()}
[["um","Model the user (culture = local, biology = universal), then use the laws to predict how long things take.",[["Which model is universal (biology-based)?",["Personas","Colour meaning","Fitts’ law"],2,"Fitts, Hick and the Human Processor describe bodies, not cultures."],["To click faster, make the target…",["Bigger and closer","Smaller and closer","Farther away"],0,"T = 0.1·log₂(D/A+1): small D, big A."],["Why add icons to coloured seats?",["They look nicer","Colour-blind users (8% of men)","They load faster"],1,"Use redundant codes: never colour alone."]]],
["dt","Wireframe = structure · Mockup = looks · Prototype = works. Test with users at every stage.",[["No colour, no typography: which one?",["Wireframe","Mockup","Prototype"],0,"It only shows layout, priority and behaviour."],["Looks final but nothing works?",["Wireframe","Mockup","Prototype"],1,"Mockups are static; prototypes operate."],["Card sorting decides…",["Button colours","Information structure and labels","Java layouts"],1,"Users group the concepts to reveal their mental model."]]],
["sp","Help, manuals and the installer count as usability. Build help as HTML + XML and plug it in with JavaHelp.",[["Which JavaHelp files are mandatory?",["Map and HelpSet","TOC and index","Index and search DB","Only HTML"],0,"TOC, index and search are optional views."],["Which HelpBroker method links F1 to the window?",["enableHelpKey","enableHelpOnButton","findHelpSet","createHelpBroker"],0,"enableHelpOnButton is for buttons, enableHelp for components."],["A class in package com.graficos: the classpath points at…",["The folder that contains the package folder","The package folder itself","The JDK","The Path variable"],0,"For a jar: the full path with its name."]]],
["i18n","Write the code once. Keep every text and format outside the code.",[["Where should “Hola” live?",["In Saludo.java","In a .properties bundle","In the .class file"],1,"Texts are loaded dynamically by key."],["To add Italian you…",["Create Textos_it.properties","Copy and recompile the code","Rewrite getString"],0,"The code never changes."],["1,234.56 vs 1.234,56 is…",["Translation","A locale format","Compilation"],1,"NumberFormat / DateFormat handle it."]]]].forEach(([k,t,qs])=>{const o=V[k].init;V[k].html=V[k].html.replace("</p>",`</p><div class="key pop">💡 ${t}</div>`)+'<div class="card qz"><h3>✅ Check yourself</h3><div id="qz"></div></div>';V[k].init=function(){o();quiz(qs)}});

/* ---------- LAB TIPS (Eclipse + WindowBuilder) ---------- */
const TP={
java:[["🪟","Create a window","Start every screen from a WindowBuilder file, not from an empty class.","File ▸ New ▸ Other ▸ <b>WindowBuilder ▸ Swing Designer ▸ JFrame</b>.<br>Use the <b>Design</b> tab (bottom of the editor) to draw, <b>Source</b> to read the code.","No Design tab? Right-click the file ▸ <b>Open With ▸ WindowBuilder Editor</b>. Still red? Run it once as a Java Application.",`contentPane = new JPanel();
setContentPane(contentPane);`],
["🧩","Add components","Pick from the Palette, click on the canvas, then set text, font and colour in <b>Properties</b>.","1. Palette ▸ JButton ▸ click the window.<br>2. Properties ▸ <b>text</b>.<br>3. Components tree (left) shows the nesting.","<b>Golden trick:</b> forgot the code? Do it by clicking, switch to <b>Source</b> and copy the generated line.",`JButton btnOk = new JButton("OK");
contentPane.add(btnOk);`],
["🖼️","Image on a button","Icons live on the classpath, so the image must be inside a source folder.","1. Copy the image into <b>src/img</b> (refresh with F5).<br>2. Select the JButton ▸ Properties ▸ <b>icon</b> ▸ “…” ▸ <b>Classpath resource</b> ▸ pick it.<br>3. Open Source: the line is written for you.","Image missing at runtime (NullPointerException)? The path is wrong or the file is outside a source folder. Never copy an absolute C:\\ path.",`btnOk.setIcon(new ImageIcon(
  MainFrame.class.getResource("/img/ok.png")));`],
["📐","Layouts that don’t fight you","Right-click a container ▸ <b>Set Layout</b>.","Start with <b>BorderLayout</b> for the frame, then put JPanels inside with FlowLayout / GridLayout. Nested simple panels beat one giant layout.","Components overlap or vanish when you resize? Absolute layout is fine for a sketch but swap to a real layout before delivering.",`contentPane.setLayout(new BorderLayout(0, 0));
contentPane.add(panel, BorderLayout.CENTER);`],
["🎨","Look & Feel","The toolbar has a <b>Choose Look and Feel</b> button to preview Metal, Nimbus, system…","Choose it in Design, then set it in code before creating the window.","Looks different on another PC? Set it explicitly in <b>main</b>.",`UIManager.setLookAndFeel(
  UIManager.getSystemLookAndFeelClassName());`],
["⚠️","Don’t break the designer","WindowBuilder re-reads your code. Weird edits in the generated part break the Design tab.","Put your logic in <b>separate methods or classes</b> and only call them from the handlers.","Design tab says “parse error”? Undo your last edit in initialize() / the constructor, or move that code out.",`private void doLogin() { /* my logic */ }`]],
hci:[["💬","Tooltips & mnemonics","Help users recognise instead of remember.","Select the widget ▸ Properties ▸ <b>toolTipText</b> and <b>mnemonic</b>.","Mnemonic needs a letter that exists in the text: Alt+A for “Accept”.",`btnOk.setToolTipText("Save and close");
btnOk.setMnemonic(KeyEvent.VK_A);`],
["🚫","Prediction: disable what can’t work","Grey out actions that aren’t possible yet.","Properties ▸ <b>enabled</b> = false, and enable it from a handler when the input is valid.","Button never wakes up? You enable it in the wrong handler: check the event actually fires.",`btnSave.setEnabled(false);
// later, when the form is valid:
btnSave.setEnabled(true);`],
["⏳","Response time","Long jobs must not freeze the window.","Show a busy cursor, or run the job in a <b>SwingWorker</b> and update a JProgressBar.","Window frozen? You are doing heavy work in the event handler.",`setCursor(Cursor.getPredefinedCursor(Cursor.WAIT_CURSOR));
// … work …
setCursor(Cursor.getDefaultCursor());`],
["♿","Accessibility","Font ≥ 11, never colour alone, enough contrast.","Properties ▸ <b>font</b>; add an icon + text next to any colour signal.","Test by switching your screen to grayscale.",`lblError.setText("✘ Invalid DNI");
lblError.setFont(lblError.getFont().deriveFont(14f));`]],
ucd:[["📋","Context of use first","Write who, goal and environment before opening Eclipse.","Make a short file <b>docs/context.md</b>: users, tasks, where it is used.","Can’t decide a design question? Go back to the persona and ask what they would do.",`// no code yet: requirements come first`],
["✏️","Prototype fast","WindowBuilder is a prototyping tool: draw the screens without logic.","One JFrame/JPanel per task. Buttons do nothing yet, only navigation (CardLayout).","Don’t polish. Time spent on colours before testing is wasted.",`cardLayout.show(contentPane, "login");`],
["🧪","Test with a classmate","Give one task, stay silent, take notes.","Ask: “Register and place a bet.” Count wrong clicks and hesitation, then fix and repeat.","Everyone gets stuck at the same place? That’s a design bug, not a user bug.",`// iteration 2: fix the top 3 problems`],
["🔁","Version each iteration","Keep every iteration to compare.","Commit after every round of changes with a clear message.","Broke something? Go back to the last good commit.",`git commit -m "Iteration 2: bigger Pay button"`]],
ev:[["⚡","Add a handler without remembering names","This is the big one for the lab.","In <b>Design</b>, right-click the component ▸ <b>Add event handler</b> ▸ choose the event (action, mouse, focus, key, window…) ▸ choose the method.","Forgot whether it’s ActionListener or MouseListener? Let the menu tell you, then read the generated code.",`btnOk.addActionListener(new ActionListener() {
  public void actionPerformed(ActionEvent e) {
    // your code
  }
});`],
["🔗","Convert local to field","A handler can’t see a component declared as a local variable.","Right-click the component ▸ <b>Convert local to field</b>, so any method can use it.","“Cannot refer to a non-final local variable”? This is the fix.",`private JTextField txtName;`],
["🔍","Which button fired?","One listener for many buttons.","Use <b>e.getSource()</b> and cast.","Same behaviour for 3 buttons? Don’t write 3 handlers.",`JButton b = (JButton) e.getSource();
b.setBorderPainted(true);`],
["🧰","Adapter instead of Listener","Avoid empty methods.","Extend <b>MouseAdapter / KeyAdapter / FocusAdapter / WindowAdapter</b> and override only what you need.","Need only focusLost? FocusAdapter.",`txtDni.addFocusListener(new FocusAdapter() {
  public void focusLost(FocusEvent e) { check(); }
});`],
["🔎","Nothing happens when I click","Debug in 10 seconds.","1. Is the listener registered (add…Listener)?<br>2. Put a System.out.println in the handler.<br>3. Is the component enabled?","Printed nothing = not registered. Printed but no effect = your logic.",`System.out.println("fired: " + e.getSource());`],
["✋","Filter typing","Reject non-digits.","Add a KeyListener ▸ keyTyped ▸ <b>e.consume()</b>.","Check e.getKeyChar(), not the key code.",`if (!Character.isDigit(e.getKeyChar())) e.consume();`]],
um:[["🎯","Fitts in your form","Put the main button near the last field and make it big.","Select the button ▸ drag it near the form; Properties ▸ <b>preferredSize</b> (or bounds with absolute layout).","Users miss the button? Increase height first, then reduce distance.",`btnOk.setPreferredSize(new Dimension(140, 40));`],
["⌨️","Enter = default button","Experts type, they don’t move the mouse (GOMS).","Set the default button after creating the components.","Enter does nothing? The button must be in the same window as the focused field.",`getRootPane().setDefaultButton(btnOk);`],
["🔢","Tab order & recognition","Tab must follow the visual order; use lists instead of typing.","Add components in reading order. Replace free text with <b>JComboBox</b> / JSpinner.","Tab jumps strangely? Re-add the components in the right order.",`comboCountry.setModel(new DefaultComboBoxModel(
  new String[] {"España", "France", "Italia"}));`],
["💾","Remember the last data","Short-term memory is limited.","Keep the last value in a field and put it back when the window opens.","Don’t make users retype what they already told you.",`txtName.setText(lastName);`]],
dt:[["📐","Wireframe → WindowBuilder","Sketch on paper, then build in Design with no colours.","Use a quick layout, grey default widgets and real labels.","Stuck on structure? Draw boxes on paper first: what is the most important thing on the screen?",`// Design tab only: no logic yet`],
["🗂️","Menus from card sorting","Let the card sort decide the menu names.","Palette ▸ <b>Menu</b> ▸ JMenuBar ▸ right-click ▸ add JMenu / JMenuItem.","Too many items in one menu? Re-sort the cards.",`menuBar.add(mnStudies);
mnStudies.add(miDegrees);`],
["🔘","Radio buttons the guide way","Exclusive options must be grouped.","Palette ▸ <b>ButtonGroup</b> ▸ select each JRadioButton ▸ Properties ▸ <b>buttonGroup</b>.","Two radios selected at once? They are not in the same ButtonGroup.",`buttonGroup.add(rdbMale);
buttonGroup.add(rdbFemale);`],
["📏","Be consistent","Same widget, same place, same name in every window.","Copy and paste a finished panel instead of redrawing it.","Write 5 style rules (font, margins, button order) and follow them.",`// e.g. OK on the right, Cancel next to it`]],
i18n:[["🌐","Externalize strings (the shortcut)","Build in Spanish, then let Eclipse extract every text.","In Design: right-click ▸ <b>Externalize strings…</b>, review keys and finish.","It creates the .properties file and replaces your texts with calls to it.",`btnOk.setText(Messages.getString("MainFrame.btnOk.text"));`],
["📄","Create the bundles","One file per language in the same folder.","Right-click <b>src</b> ▸ New ▸ File ▸ <b>Textos_es.properties</b>, <b>Textos_en.properties</b>…","MissingResourceException: Can’t find bundle? Wrong base name, wrong package, or the file isn’t in src.",`ResourceBundle m = ResourceBundle.getBundle("Textos", loc);`],
["🧪","Test another language","Don’t change Windows to test.","Set the locale at the very start of <b>main</b>, or use Run Configurations ▸ Arguments ▸ VM arguments.","Accents look broken? Check the file encoding (UTF-8 vs ISO-8859-1).",`Locale.setDefault(new Locale("en", "US"));
// or VM args: -Duser.language=fr -Duser.country=FR`],
["🔢","Format, don’t concatenate","Dates, numbers and money depend on the locale.","Use <b>DateFormat</b> and <b>NumberFormat</b> with the Locale.","Never build “12/03/2020” by hand.",`DateFormat.getDateInstance(DateFormat.LONG, loc).format(date);
NumberFormat.getCurrencyInstance(loc).format(12.5);`],
["📏","Leave room for longer text","German words are long.","Use layouts, not absolute positions, so buttons grow.","Text cut off? Test with the longest language.",`contentPane.setLayout(new GridLayout(0, 2));`]],
sp:[["📦","Add jhall.jar","The library with all the JavaHelp classes must be on the build path.","Right-click the project ▸ Properties ▸ Java Build Path ▸ Libraries ▸ <b>Add External JARs</b> ▸ jhall.jar.","NoClassDefFoundError: javax/help/…? The jar is missing from the build path, or not exported with your runnable jar.",`import javax.help.*;
import java.net.*;`],
["📁","Where to put the Help folder","HelpSet.findHelpSet looks the file up as a resource.","Create the <b>Help</b> folder inside a source folder (for example src), so Eclipse copies it to the classpath. Press F5 to refresh.","HelpSet file not found? The path is relative to the source folder and case-sensitive.",`hsURL = HelpSet.findHelpSet(null, "Help/Help.hs");`],
["🆘","A Help button in WindowBuilder","Draw the button, then link it.","Palette ▸ JButton ▸ <b>Convert local to field</b> so the code that creates the HelpBroker can see it.","Nothing happens on click? The HelpSet failed to load (return in the catch) or the id isn’t in the map.",`hb.enableHelpOnButton(btHelp, "introduccion", hs);`],
["⌨️","F1 and context help","One call per component.","Call them after creating the HelpBroker, in the window constructor or initialize().","F1 shows nothing? Use enableHelpKey on getRootPane(), and check the id exists in the .jhm.",`hb.enableHelpKey(getRootPane(), "introduccion", hs);
hb.enableHelp(btGuardar, "guardar", hs);`],
["🔎","Test the help without the app","Isolate the problem.","Run <b>hsviewer -helpset Help\\Help.hs</b> from a console. Then <b>jhsearch JavaHelpSearch</b> for the search DB.","If the viewer works but your app doesn’t, the bug is in your Java code, not in the help files.",`hsviewer -helpset Help\\Help.hs`],
["🌐","Check the HTML","A broken topic shows nothing.","Open each .html in a browser first. Keep one topic per file and link them with &lt;a href&gt;.","Search finds nothing? Re-run jhindexer after changing the HTML.",`<a href="guardar.html">Save a document</a>`],
["📤","Export a runnable jar","The installer needs your jar.","File ▸ Export ▸ Java ▸ <b>Runnable JAR file</b> ▸ choose the main class and copy the required libraries.","Could not find or load main class? Check the launch configuration and the classpath.",`java -jar MyApp.jar`]],
game:[["🧭","Stuck on event, listener or method?","Let WindowBuilder show you.","Right-click a component in Design ▸ <b>Add event handler</b> and read the three names it generates.","Then match them in the game: EventObject → Listener → method.",`// Event → Listener → method`]]};
Object.entries(TP).forEach(([k,L])=>{const o=V[k].init;V[k].html+=`<div class="card pop tp"><h3>🧪 Lab tips <span class="mut">Eclipse + WindowBuilder</span></h3><div class="key" style="margin:6px 0">🛠️ <b>Golden rule:</b> design it by clicking in the <b>Design</b> tab, then open <b>Source</b> and read the code it wrote. Next time you’ll know the line.</div><div class="row" id="tpc"></div><div class="say" id="tpd">Tap a tip 👆</div></div>`;
V[k].init=function(){o();$("#tpc").innerHTML=L.map((t,i)=>`<button class="chip" data-i="${i}">${t[0]} ${t[1]}</button>`).join("");pick("#tpc",".chip",c=>{const t=L[c.dataset.i],d=$("#tpd");d.innerHTML=`<b>📌 ${t[1]}</b> — ${t[2]}<br><br>🛠️ <b>How</b><br>${t[3]}<br><br>🆘 <b>If you get stuck</b><br>${t[4]}<pre></pre>`;d.querySelector("pre").textContent=t[5]})}});

/* ---------- ANIMATIONS & LEARNING DETAILS ---------- */
const FA={sp:["Reading on screen is about 30% slower than on paper: keep help short, with white space.","Only the HelpSet is referenced from your Java code. It points to the map, the contents, the index and the search database.","HTML was designed by Tim Berners-Lee in 1991 and is standardised by the W3C."],java:["Swing draws every widget itself, so it looks the same on every OS. AWT used native widgets.","A container is also a component: windows are one tree of nested components (Composite pattern)."],hci:["The UI is about 50% of the code and over 70% of the effort.","Usability = effectiveness + efficiency + satisfaction, for a specified user, goal and context."],ucd:["Users and experts find different problems. Experts are quicker and cheaper.","Design is iterative: evaluate, then go back and improve."],ev:["One listener can serve many buttons: getSource() tells you which one fired.","Adapters give you empty methods so you only override what you need."],um:["Average reaction time is 240 ms, but it ranges from 105 to 470 ms.","8% of men and 1% of women are colour-blind: never use colour alone.","Short-term memory holds about 7 ± 2 items: chunk information."],dt:["Wireframes skip colour and type on purpose: the goal is structure.","A mockup is static; a prototype works, even partially."],i18n:["The Mars Climate Orbiter was lost because of English vs metric units.","Adding a language to an internationalized app means adding one text file. No recompiling."]};
Object.entries(FA).forEach(([k,L])=>{V[k].html=V[k].html.replace("</p>",`</p><div class="fact" data-k="${k}"><span>🎲 ${L[0]}</span><button class="b" data-fx="1">Next fact</button></div>`)});
$("#app").addEventListener("click",e=>{const b=e.target.closest("[data-fx]");if(!b)return;const f=b.closest(".fact"),L=FA[f.dataset.k],i=((+f.dataset.i||0)+1)%L.length,s=f.firstElementChild;f.dataset.i=i;s.style.animation="none";void s.offsetWidth;s.style.animation="";s.textContent="🎲 "+L[i]});
function burst(el){const r=el.getBoundingClientRect();for(let i=0;i<8;i++){const s=document.createElement("span");s.className="fly";s.textContent=["🎉","⭐","✨"][i%3];s.style.left=r.left+r.width/2+"px";s.style.top=r.top+"px";s.style.setProperty("--dx",(Math.random()*160-80)+"px");document.body.append(s);setTimeout(()=>s.remove(),1000)}}
const _go=go;go=function(k){_go(k);const b=$(`#nav [data-t="${k}"]`);b&&b.classList.add("seen")};
const GL={"i18n":"Internationalization: design the app so it can be adapted to any language or region without engineering changes.","l10n":"Localization: adapting an internationalized app to one locale (texts, dates, currency).","Locale":"Language + country, e.g. es_ES.","ResourceBundle":"Loads the texts of a locale from a .properties file, by key.","Usability":"Effectiveness, efficiency and satisfaction for a specified user, goal and context.","Persona":"Fictional user archetype with concrete details, built from real research.","Wireframe":"Grey structure of the screen: layout, priority, behaviour.","Mockup":"Static visual design: colours, type, icons.","Prototype":"Operational version, used for usability tests.","Card sorting":"Users group concept cards; reveals the information structure.","STM":"Short-term memory: about 7 ± 2 items, fast.","LTM":"Long-term memory: unlimited but slow. Favour recognition.","Fitts’ law":"Pointing time grows with distance and shrinks with target size.","Hick’s law":"Decision time grows with log₂(n+1) options.","GOMS / KLM":"Estimate an expert’s task time by adding operators K, H, P, M, R.","Listener":"Object registered on a source to handle its events.","Adapter":"Listener with empty methods: override only what you need.","Composite":"Containers are components too: one uniform tree."};
{const b=document.createElement("button");b.id="glb";b.setAttribute("aria-label","Glossary");b.innerHTML="📖<span class=\"gt\"> Glossary</span>";const p=document.createElement("div");p.id="glp";p.hidden=true;p.innerHTML='<input class="ti" id="gs2" placeholder="search a term…"><div id="gl2"></div>';document.body.append(b,p);
const g=()=>{const q=$("#gs2").value.toLowerCase();$("#gl2").innerHTML=Object.entries(GL).filter(([k,v])=>(k+v).toLowerCase().includes(q)).map(([k,v])=>`<p style="margin:8px 0"><b>${k}</b><br><span class="mut">${v}</span></p>`).join("")||"No match"};
b.onclick=()=>{p.hidden=!p.hidden;g()};$("#gs2").oninput=g}

/* ---------- TEST MODE ---------- */
const TQ=[
["Java GUI","JFC is made of…",["AWT + Swing + Java2D","AWT + Applet + JavaFX","Swing + SWT + JNI","Swing + JSP + Java2D"],"JFC = AWT + Swing + Java2D."],
["Java GUI","Which package contains Swing?",["javax.swing","java.awt","java.swing","javax.awt"],"Swing lives in javax.swing."],
["Java GUI","Where do you add components of a JFrame?",["In its contentPane","Directly in the JFrame","In the Look & Feel","In the title bar"],"Components go in the contentPane (a JPanel)."],
["Java GUI","Main advantage of Swing over AWT?",["Same look on every OS and switchable Look & Feel","It uses native OS widgets","It only needs the widgets every OS has","It is not part of the JDK"],"Swing is pure Java; AWT wraps native widgets."],
["Java GUI","“A container is also a component” is the…",["Composite pattern","Observer pattern","Singleton pattern","Factory pattern"],"One uniform tree of nested components."],
["Java GUI","In WindowBuilder, where do you read the code your clicks generated?",["Source tab","Palette","Properties panel","Components tree"],"Design draws, Source shows the code."],
["HCI","Usability concerns a specified user, goal and…",["Context of use","Budget","Programming language","Screen brand"],"Specified user, goal and context."],
["HCI","The three usability criteria are…",["Effectiveness, efficiency, satisfaction","Speed, cost, beauty","Safety, price, colour","Learnability, memory, fun"],"ISO 9241 usability triangle."],
["HCI","Greying out Cut and Copy when nothing is selected shows…",["Prediction","Replacement","Customization","Response time"],"The user can predict which actions are available."],
["HCI","F1 = Help in every application is…",["Consistency","Familiarity","Synthesis","Task delegation"],"Same mechanism, same behaviour everywhere."],
["HCI","Auto-save is an example of…",["Task delegation","Observability","Replacement","Dialog initiative"],"Work handed to the system."],
["HCI","Effort to recover from an error should be proportional to…",["The risk of the action","The number of users","The screen size","The time of day"],"Easy to undo = one click; hard to undo = ask first."],
["HCI","A Caps Lock indicator provides…",["Observability","Recoverability","Consistency","Replacement"],"The UI shows its internal state."],
["UCD","Correct order of the user-centered cycle:",["Context → Requirements → Design → Evaluate","Design → Context → Evaluate → Requirements","Evaluate → Design → Context → Requirements","Requirements → Evaluate → Context → Design"],"Then iterate until the system satisfies the requirements."],
["UCD","The three models are conceptual, UI and…",["Mental","Physical","Logical","Data"],"Designer’s conceptual model, the UI, the user’s mental model."],
["UCD","The requirements sweet spot is…",["Viable + desirable + feasible","Fast + cheap + good","Useful + pretty + free","Legal + safe + fun"],"Business, user and technology meet."],
["UCD","Users and experts when evaluating…",["Find different problems","Find the same problems","Never find problems","Cost the same"],"Experts are quicker and cheaper, users find others."],
["UCD","A good number of personas is…",["Max 7–8, no overlap","Around 50","Exactly 1","As many as users"],"Few, distinct personas."],
["Events","In the delegation model the source hands the event to…",["A listener","A layout","The JVM","The Look & Feel"],"Source = Subject, Listener = Observer."],
["Events","Which listener handles a JButton click?",["ActionListener","ItemListener","TextListener","WindowListener"],"Buttons fire an ActionEvent."],
["Events","To react when a text field loses focus use…",["focusLost","focusGained","mouseExited","actionPerformed"],"FocusListener.focusLost."],
["Events","e.consume() inside keyTyped…",["Stops the event: the char isn’t typed","Closes the window","Registers a listener","Repeats the event"],"Used to reject non-digits."],
["Events","Why use an Adapter class?",["To avoid writing empty methods","To make events faster","To use native events","It’s required by Swing"],"Override only what you need."],
["Events","Which method says which component fired the event?",["getSource()","getTarget()","getOwner()","getParent()"],"EventObject.getSource()."],
["Events","How many methods has WindowListener?",["7","3","1","5"],"opened, closing, closed, activated, deactivated, iconified, deiconified."],
["Users","Which model is biology-based (universal)?",["Human Processor","Personas","Style guide","Card sorting"],"Personas are culture-based (local)."],
["Users","Average Human Processor reaction time:",["240 ms","24 ms","1 s","2.4 s"],"70 + 100 + 70 ms."],
["Users","Short-term memory capacity:",["7 ± 2 items","2 ± 1 items","20 ± 5 items","Unlimited"],"So chunk information."],
["Users","Fitts’ law: pointing time depends on…",["Target distance and size","Colour and font","Number of options","Practice"],"T = 0.1·log₂(D/A+1)."],
["Users","Hick’s law predicts…",["Decision time vs number of options","Pointing time","Memory decay","Learning curve"],"T = 0.15·log₂(n+1)."],
["Users","About what share of men are colour-blind?",["8%","1%","30%","0.1%"],"1% of women. Use redundant codes."],
["Users","In GOMS the M operator is…",["Mental","Mouse","Menu","Motor"],"Decide what to do next (≈1.35 s)."],
["Users","For long-term memory, design for…",["Recognition","Recall","Typing everything","Hidden shortcuts"],"Lists, menus, tooltips, shortcuts next to options."],
["Users","The Power Law of Practice says repeated actions…",["Get faster","Get slower","Stay constant","Become random"],"Tₙ = T₁·n^−0.4."],
["Design","A wireframe focuses on…",["Structure and priority of content","Colours and fonts","Final code","Marketing"],"No typography, colour or graphics."],
["Design","Static, looks like the final product:",["Mockup","Wireframe","Prototype","Persona"],"Mockups don’t work; prototypes do."],
["Design","Used for usability tests with real users (operational):",["Prototype","Wireframe","Mockup","Style guide"],"Operational, even partially."],
["Design","Card sorting is used to…",["Organise the information structure","Choose colours","Write code","Measure speed"],"Reveals the user’s mental model."],
["Design","Standards vs style guides:",["Standards are mandatory, guides are suggested","Standards are optional, guides mandatory","Both mandatory","Both optional"],"Style guides enforce consistency."],
["Design","Radio buttons should be used for…",["Exclusive options","Multiple selections","Free text","Commands"],"Visually grouped, mouse and keyboard."],
["Design","ISO 9241 deals with…",["Ergonomics of human-system interaction","Web markup","Java syntax","Paper sizes"],"ISO is the most active in UI standards."],
["i18n","An internationalized app loads its texts from…",["Resource bundles","Hard-coded strings","Each class","Images"],"Texts are not hard-coded."],
["i18n","Spanish bundle with base name “Textos”:",["Textos_es.properties","es_Textos.txt","Textos.es.java","Textos-spanish.xml"],"base_language.properties."],
["i18n","Which class gives the system’s language and country?",["Locale","ResourceBundle","NumberFormat","DateFormat"],"Locale.getDefault()."],
["i18n","No bundle for the locale? Java uses…",["Textos.properties (default)","An exception always","Empty texts","English"],"The default bundle."],
["i18n","To add Italian you…",["Create Textos_it.properties","Copy the code and recompile","Change getString","Translate in the code"],"The code never changes."],
["i18n","Which class formats numbers by locale?",["NumberFormat","ResourceBundle","Properties","Locale"],"DateFormat does dates."],
["i18n","In Europe and Latin America the comma separates…",["Decimals","Thousands","Nothing","Lists only"],"The USA uses it for thousands."],
["i18n","The Mars Climate Orbiter was lost because of…",["English vs metric units","A wrong language","A colour error","A missing icon"],"A unit mismatch in the software."],
["Java GUI","AWT was designed to…",["Run on every system and JDK using native components","Draw every widget in pure Java","Replace Swing","Run only on Windows"],"A standard API over the OS’s native components."],
["Java GUI","Main drawback of AWT?",["Only features present in every OS, and components behave differently per OS","Too many components","It is not in the JDK","It cannot handle events"],"Portable apps were very complicated to build."],
["Java GUI","Swing was published in…",["1997","1991","2005","2010"],"To solve the limitations of AWT."],
["Java GUI","Swing is part of the JDK since version…",["1.2","1.0","1.4","5"],"It works with Java 1.1 or newer as a library."],
["Java GUI","Which is NOT part of JFC?",["JSP","AWT","Swing","Java2D"],"JFC = AWT + Swing + Java2D."],
["Java GUI","The way components are placed in a container is decided by the…",["Layout","Listener","contentPane","Look & Feel"],"Containers place components applying a layout."],
["Java GUI","Which feature does Swing add over AWT?",["Look & Feel changeable at runtime","Containers","Events","Layouts"],"Also tables, trees, sliders, spinners, progress bars, borders and tooltips."],
["Java GUI","A component has properties, methods and…",["Events","Layouts","Threads","Packages"],"Events fire the code that the developer writes."],
["Java GUI","Which class implements a window as a high-level container?",["JFrame","JPanel","JButton","JLabel"],"Components go into its contentPane, not the JFrame."],
["Java GUI","The Composite pattern lets clients treat… uniformly:",["Individual objects and compositions","Only containers","Only listeners","Only layouts"],"Part-whole tree structures."],
["Java GUI","Swing components are…",["Written in Java, same look on every platform","Native OS widgets","Written in C","Windows only"],"That’s why the Look & Feel is homogeneous."],
["HCI","HCI is a discipline concerned with…",["Design, evaluation and implementation of interactive systems for human use","Only graphic design","Only hardware","Only programming"],"ACM SIGCHI definition."],
["HCI","The UI takes about what share of the source code?",["50%","10%","90%","5%"],"And over 70% of the development effort (Gartner Group)."],
["HCI","A consequence of a poor UI is…",["High error rates and frustration","Lower support costs","Faster training","Higher productivity"],"Also low productivity, unfeasible training and rejection of the system."],
["HCI","Efficiency means achieving goals…",["With optimal use of resources","Completely and exactly","With comfort","Without errors"],"Effectiveness = complete and exact; satisfaction = comfort and acceptance."],
["HCI","In the usability dimensions, Safety asks…",["Are errors few and recoverable?","Is it easy to learn?","Is it fast once learned?","Is it pretty?"],"L = learnability, E = efficiency, S = safety."],
["HCI","Prediction belongs to which group of principles?",["Learnability","Flexibility","Robustness","Accessibility"],"With synthesis, familiarity and consistency."],
["HCI","The ideal way to notify changes (synthesis) is…",["Immediately, without being asked","Only on request","Never","At the end of the session"],"Sporadic = only after user request."],
["HCI","Familiarity is improved using…",["Metaphors from the real world","More menus","Longer manuals","Random shortcuts"],"Like the recycle bin."],
["HCI","A modal “Save as” dialog is an example of…",["System initiative in the dialog","Task delegation","Customization","Observability"],"It blocks other windows until closed."],
["HCI","Choosing a colour by name, hex or palette is…",["Replacement capacity","Customization capacity","Task delegation","Observability"],"Equivalent parameters can replace each other."],
["HCI","An interface that adapts to the user’s experience level is…",["Customization capacity","Replacement","Prediction","Familiarity"],"Flexibility principle."],
["HCI","Observability belongs to…",["Robustness","Learnability","Flexibility","Accessibility"],"With recoverability, response times and task advisability."],
["HCI","Deleting a file is hard to undo, so the action should be…",["Harder to do (confirmation)","One click","Silent","Automatic"],"“Proportional effort”."],
["HCI","If a response is not short enough, you should…",["Tell the user it is being processed","Ignore it","Hide the window","Close the app"],"That is observability."],
["HCI","Task advisability is about…",["Supporting all the tasks users want to do, as they understand them","Colours","Memory","Speed only"],"Like printing just page 2."],
["HCI","Which is an accessibility strategy?",["Let users increase font size and choose high contrast","Use colour as the only signal","Fixed small fonts","Disable the keyboard"],"Never use only colours as an information source."],
["HCI","The coffee machine spilled coffee because…",["The steps never said to place the cup","The machine was broken","The coffee was cold","The user was careless"],"The improved design added “1. Place a cup”."],
["UCD","UCD is defined in ISO 13407, updated in…",["ISO 9241-210","ISO 23973","ISO 639","ISO 3166"],"UCD originates in civil engineering and architecture."],
["UCD","Who popularised design as a process (Bell telephones)?",["Henry Dreyfuss","Alan Cooper","Jakob Nielsen","Paul Fitts"],"Designing for People, 1955."],
["UCD","The conceptual model is…",["What the designer offers to users","What the user sees","What the user builds in mind","The source code"],"UI = what the user sees; mental model = what the user understands."],
["UCD","How many iterative phases has UCD?",["4","3","5","6"],"Context, requirements, design solutions, evaluation."],
["UCD","Light and noise conditions belong to the…",["Physical environment","Technical environment","Social environment","Organisation"],"Technical = hardware, bandwidth, software."],
["UCD","The needs and behaviours in a persona must be based on…",["Real data from users","Designer’s imagination","Marketing slogans","The latest trend"],"Only the identity (name, photo) is fictitious."],
["UCD","Two personas sharing too many properties…",["Are of little use: they represent the same archetype","Are ideal","Double the coverage","Must be merged with the code"],"Personas should not overlap."],
["UCD","A GPS app must be used outdoors: this requirement comes from…",["Needs and context of use","Ergonomics","Organisational rules","Marketing"],"Others: accessibility and usability objectives."],
["UCD","Which makes design solutions more concrete?",["Scenarios, simulations, prototypes, mock-ups","Contracts","Marketing plans","Code freeze"],"Then alter them with user feedback."],
["UCD","Beta testing in the real context is…",["Field validation (user-based testing)","Expert inspection","A style guide","A card sort"],"Users use the prototype and are observed."],
["UCD","Inspection-based evaluation is done by…",["Experts, using guidelines","End users","Customers","Salespeople"],"Simpler, quicker and cheaper."],
["UCD","When should you show the design to real users?",["As soon as possible","At the end","Never","After release"],"The sooner, the easier to see the user’s point of view."],
["Events","The Java event model is based on…",["Delegation","Inheritance","Polling","Threads"],"The source delegates handling to a listener."],
["Events","How do you register a listener?",["source.addXxxListener(listener)","listener.register(source)","source.setHandler()","new Source(listener)"],"Observer pattern: subject and observer."],
["Events","Which can fire an ActionEvent?",["Pressing Enter in a text field","Moving the mouse over a button","Resizing a window","Pressing a key in a text area"],"Also clicking a button or choosing a list or menu item."],
["Events","In the Observer pattern the listener is the…",["Observer","Subject","Event","Adapter"],"The source is the Subject."],
["Events","Two ways to let a listener access the main class:",["Inner class, or external class receiving a reference in its constructor","Static variables or goto","Native code or reflection","Cloning the window"],"Dependency injection by constructor."],
["Events","One cancel action from a menu and a button needs…",["One external listener and two registrations","Two copies of the code","Two listeners","Impossible"],"Share the same listener."],
["Events","How many methods has MouseListener?",["5","3","7","2"],"clicked, entered, exited, pressed, released."],
["Events","MouseMotionListener declares…",["mouseDragged and mouseMoved","mouseEntered and mouseExited","mousePressed only","mouseClicked only"],"Motion has its own listener."],
["Events","Why has ActionListener no Adapter?",["It has only one method","It is deprecated","It is native","It has too many methods"],"Adapters exist for listeners with more than one method."],
["Events","Which event fires on a checkbox or list selection?",["ItemEvent","TextEvent","FocusEvent","KeyEvent"],"ItemListener.itemStateChanged."],
["Events","How do you stop a listener from working?",["Unregister it with removeXxxListener","Delete the source","Restart the JVM","Set the event to null"],"Same way you add it."],
["Events","A ContainerEvent tells you that…",["A component was added or removed","A key was pressed","The window closed","Text changed"],"componentAdded / componentRemoved."],
["Events","KeyListener declares…",["keyPressed, keyReleased, keyTyped","keyDown, keyUp","keyClicked only","keyEntered, keyExited"],"Use consume() in keyTyped to filter characters."],
["Events","Events can be generated by…",["The user and the system","Only the user","Only the system","Only the mouse"],"The OS notifies the application."],
["Events","WindowBuilder registers the listener as…",["An inner (anonymous) class in the addXxxListener call","A global variable","A native method","An interface only"],"You then write the body of the method."],["Users","Personas were proposed by…",["Alan Cooper (1999)","Card, Moran and Newell","Paul Fitts","Rasmussen"],"Fictional characters representing user types."],
["Users","A drawback of personas is…",["They can’t be validated or falsified","They are too scientific","They need no research","They are free"],"They are not scientific tools."],
["Users","Perceptual processor cycle time (average):",["100 ms","70 ms","240 ms","1 s"],"Cognitive 70, motor 70."],
["Users","In GOMS, pressing a key (K) takes about…",["0.2 s","1.1 s","0.4 s","1.35 s"],"H = 0.4 s, P = 1.1 s when D and S are unknown."],
["Users","In GOMS, pointing (P) with unknown D and S takes…",["1.1 s","0.2 s","0.4 s","0.25 s"],"Otherwise use Fitts’ law."],
["Users","GOMS predictions have an error of about…",["20%","2%","50%","80%"],"A quick engineering tool to compare designs."],
["Users","Which helps short-term memory?",["Chunking the information","Hiding information","Removing undo","Longer texts"],"Also rehearsal, undo/redo and clipboard."],
["Users","Habituation means that…",["Constant stimuli make us stop noticing them","Memory is full","Typing gets faster","Users learn the menu"],"So avoid blinking backgrounds."],
["Design","A mockup uses the… as a template:",["Wireframe","Prototype","Persona","Style guide"],"It adds palette, typography and icons."],
["Design","In an open card sort, participants…",["Group the cards and name the groups","Receive the groups ready-made","Don’t see the cards","Only rate colours"],"Closed sort: categories are given."],
["Design","Which body publishes the web developer standards?",["W3C","ANSI","CEN","IEEE"],"World Wide Web Consortium."],
["Design","Which is a high-level, open idea?",["A principle","A standard","A style guide","A mockup"],"Rules (standards, style guides) are more specific."],
["Design","The main benefit of a style guide is…",["Consistency, so better usability","Faster compilation","Cheaper hardware","More colours"],"Commercial (Apple, Microsoft, Android) or corporate."],
["Design","The Java Look and Feel Design Guidelines were written by…",["Sun Microsystems","Microsoft","Apple","Google"],"They say when to use each widget and how."],
["Design","When can we do user testing?",["At every design stage","Only at the end","Only after launch","Never"],"From wireframes to prototypes."],
["Design","The QWERTY keyboard layout is an example of a…",["Standard","Persona","Prototype","Mockup"],"Standards make tasks easier by fixing common features."],
["i18n","Localization treats each country as…",["A distinct locale","The same locale","Only a language","Only a currency"],"Even if the language is shared (Spanish)."],
["i18n","In the USA the comma in numbers separates…",["Thousands","Decimals","Nothing","Lists"],"1,234.56 vs 1.234,56."],
["i18n","White means death in…",["Japan","The USA","Egypt","Brazil"],"In the USA it means purity."],
["i18n","US postal addresses write…",["Number + street name","Street name + number","City first","ZIP first"],"Most countries: street + number."],
["i18n","In “texto1 = Hola”, texto1 is the…",["Key","Base name","Locale","Value"],"The code looks strings up by key."],
["i18n","Supporting a new language does not require…",["Recompiling","Translating","A new bundle","Testing"],"Just add the new properties file."],
["i18n","Country codes for Locale come from…",["ISO 3166-1","ISO 639-2","ISO 9241","ISO 13407"],"ISO 639-2 for languages."],
["i18n","Duplicating the code for each language is wrong because…",["Every adaptation becomes another version to maintain","It is faster","It is cheaper","Java requires it"],"i18n keeps one version of the code."],["Java GUI","Which is NOT one of the four main AWT elements?",["Look & Feel themes","Components","Containers","Layouts"],"AWT provides components, containers, events and layouts."],
["Java GUI","Basic AWT classes live in package…",["java.awt (events in java.awt.event)","javax.swing","java.util","java.io"],"Swing is javax.swing."],
["Java GUI","Which exists in Swing but not in AWT?",["Tables and trees","Buttons","Labels","Frames"],"Also sliders, spinners, progress bars, internal frames and text components."],
["Java GUI","A hint that shows when the mouse rests on a Swing component is a…",["Tooltip","Border","Layout","Mnemonic"],"Swing components can have tooltips and borders."],
["Java GUI","A user clicks a button. In Swing terms this is…",["An event","A property","A layout","A container"],"Others: calling a method, modifying a property."],
["Java GUI","Who writes the code that manages each event of the interaction?",["The developer","The JVM","The operating system","The Look & Feel"],"Events fire code blocks implemented as methods."],
["Java GUI","A JPanel holds a JButton and a JTextArea. The JPanel is…",["A container, and also a component","Only a component","Only a listener","A layout"],"Containers are also components (Composite)."],
["Java GUI","Which line adds btn to the window’s content area?",[`<code>getContentPane().add(btn);</code>`,`<code>setContentPane(btn);</code>`,`<code>btn.add(getContentPane());</code>`,`<code>new JFrame(btn);</code>`],"Components go in the content pane (a JPanel)."],
["Java GUI","Nesting of a basic Swing window:",["JFrame → content pane (JPanel) → components","JPanel → JFrame → components","Components → JFrame → JPanel","JFrame → components → content pane"],"The JFrame contains the content pane, which contains the rest."],
["Java GUI","Swing’s architecture is based on…",["Containers and components, interacting through events","Native peers and threads","Applets and servlets","Layouts only"],"The system and the user interact through events."],
["Java GUI","Which statement about AWT is FALSE?",["It draws every widget in pure Java","It runs on every JDK version","It uses native OS components","Swing is based on it"],"Pure Java drawing is Swing."],
["Java GUI","Swing can change its Look & Feel…",["At runtime","Only at compile time","Never","Only on Linux"],"AWT can’t."],
["Java GUI","Which is a Swing improvement over AWT?",["Linking keyboard events to components","Fewer components","Native look only","No borders"],"Also tooltips and borders."],
["Java GUI","A component’s properties are…",["Attributes with default values","Event handlers","Layouts","Packages"],"Component = properties + methods + events."],
["HCI","A spell checker or automatic backup is…",["Task delegation","Prediction","Familiarity","Consistency"],"Control of a task passes to the system."],
["HCI","Greyed-out menu items that show unavailable operations support…",["Prediction (visibility of operations)","Synthesis","Customization","Task advisability"],"Users needn’t remember when an operation is possible."],
["HCI","A status bar that updates by itself is…",["Synthesis (immediate notification)","Replacement","Consistency","Customization"],"Sporadic would be only on request."],
["HCI","A system that forces you to remember the previous screen is not…",["Predictable","Flexible","Robust","Customizable"],"Prediction principle."],
["HCI","Which statement about usability is FALSE?",["It only means choosing colours and typography","It includes dialog design and online help","It lowers support and maintenance costs","It covers documentation quality"],"Usability goes further than colours."],
["HCI","A system is usable when it is easy to learn and…",["Easy to use","Cheap","Colourful","Fast to compile"],"Learn + use."],
["HCI","Ergonomics and aesthetics are…",["Other relevant dimensions besides L, E, S","The three main criteria","Safety principles","Learnability principles"],"Comfort/fatigue and satisfaction/happiness."],
["HCI","Which is NOT an HCI goal named in the course?",["Beauty","Security","Utility","Efficiency"],"Also effectiveness, but mainly usability."],
["HCI","Besides UI design, HCI involves…",["Psychological, ergonomic and organisational aspects","Only compilers","Only networking","Only databases"],"The course focuses on UI design and implementation."],
["HCI","An elderly user struggles with the mouse. This is an accessibility case of…",["Motor difficulty","Visual difficulty","Colour blindness","Device change"],"Also: difficulty with processes or navigation."],
["HCI","The same app opened on PC, phone and tablet means the UI must…",["Be prepared for all those devices","Support only the PC","Ignore screen size","Be printed"],"Anyone, anywhere, any device."],
["HCI","Showing only beginner options in a toolbar is…",["Customization capacity","Replacement capacity","Task delegation","Observability"],"Based on the user’s experience level."],
["HCI","Renaming a file should be…",["Easy to undo","Impossible to undo","Confirmed twice","Automatic"],"Recoverability: proportional effort."],
["HCI","A progress bar during a long copy mainly helps…",["Response times (observability)","Consistency","Replacement","Prediction"],"Tell the user the request is being processed."],
["HCI","What would break consistency?",["Changing what F1 does in one program","F1 = Help everywhere","Using a style guide","A common look & feel"],"Avoid changing known techniques."],
["HCI","Task delegation is part of…",["Flexibility","Learnability","Robustness","Accessibility"],"With initiative, replacement and customization."],
["HCI","The user interface is the set of…",["Interaction points between user and system, inputs and outputs","Only the screen","Only the keyboard","Only the source code"],"It involves every output and input."],
["UCD","The UPA defines UCD as an approach driven by…",["Information about the users","Technology choices","Sales forecasts","Developer preferences"],"Defined in ISO 13407 / 9241-210."],
["UCD","Dreyfuss studied how telephones were…",["Built, perceived and used","Sold, taxed and exported","Coded and compiled","Cheap, fast and small"],"He popularised design as a process."],
["UCD","Which is NOT one of the three main UCD concepts?",["The source model","The conceptual model","The user interface","The mental model"],"Conceptual model, UI, mental model."],
["UCD","UCD is not one process but…",["A family of iterative processes sharing a framework","A single waterfall","A coding standard","A testing tool"],"Four iterative phases."],
["UCD","Which phase comes first?",["Specify the context of use","Create design solutions","Evaluate designs","Specify requirements"],"Understand before you design."],
["UCD","Knowledge, skills, education and habits describe…",["The characteristics of the users","The environment","The tasks","The requirements"],"Part of the context-of-use description."],
["UCD","“How often, how long, effect on health and safety” belongs to…",["Goals and tasks of the users","Technical environment","Personas","Requirements"],"Also: can special users do the task?"],
["UCD","Work practice and organisational structure belong to the…",["Social and cultural environment","Technical environment","Physical environment","User goals"],"Technical: hardware, software, bandwidth."],
["UCD","Personas are contextualised with…",["Scenarios","UML diagrams","Test cases","Contracts"],"Specific use situations."],
["UCD","Requirements must balance business viability, technical feasibility and…",["User needs and desires","Developer comfort","Marketing slogans","Server cost only"],"The equilibrium."],
["UCD","Resolving conflicts between requirements is…",["Resolving trade-offs","Refactoring","Debugging","Deploying"],"Last step of specifying requirements."],
["UCD","Usability objectives with satisfaction criteria are part of the…",["User requirements","Context of use","Prototypes","Evaluation"],"Along with ergonomic, accessibility and organisational ones."],
["UCD","Communicating the design to those who implement it is part of…",["Creating design solutions","Evaluation","Requirements","Nothing"],"One of the design activities."],
["UCD","Evaluation is to good design what… is to software development.",["Quality testing","Marketing","Documentation","Licensing"],"Ideally with actual users."],
["Events","Who notifies the application that an event occurred?",["The operating system","The compiler","The layout","The listener"],"Then each application decides what to do."],
["Events","When an event occurs, Java creates…",["An object of the event’s class, sent to a handler","A thread per event","A new window","A properties file"],"Handled by a method."],
["Events","Which is an event source?",["A text field losing the focus","A listener","An adapter","A layout"],"Others: a button clicked, a window closed."],
["Events","All event classes derive from…",["EventObject","Component","Object only","AWTListener"],"getSource() is defined there."],
["Events","<code>btn.addActionListener(pA);</code> does what?",["Registers pA as listener of btn","Creates the listener","Removes the listener","Fires the event"],"source.addXxxListener(listener)."],
["Events","<code>if (!Character.isDigit(e.getKeyChar())) e.consume();</code> does what?",["Blocks any character that isn’t a digit","Blocks digits","Closes the window","Counts digits"],"consume() stops the event."],
["Events","<code>JButton b = (JButton) e.getSource();</code> gets…",["The button that fired the event","A new button","The listener","The window"],"Useful when many buttons share a listener."],
["Events","A listener <code>extends FocusAdapter</code> and writes only focusLost. Why is that fine?",["The adapter implements focusGained as an empty method","focusGained isn’t needed in Java","It gives a compile error","focusGained is static"],"Adapters implement every method as empty."],
["Events","A class <code>implements FocusListener</code> but writes only focusLost. Result?",["Compile error: all interface methods must be implemented","It works","Runtime warning","focusLost is skipped"],"That’s why adapters exist."],
["Events","In the colour example the source object is…",["The button btAzul","ProcesaAccion","The Color class","The content pane"],"The listener is ProcesaAccion."],
["Events","In the colour example the listener is…",["The inner class ProcesaAccion","The button","The panel","The JFrame"],"It implements ActionListener."],
["Events","Which event does the course list for pressing Enter in a text field?",["ActionEvent","ItemEvent","WindowEvent","ContainerEvent"],"Also: click a button, choose a list or menu item."],
["Events","Validating the DNI length when leaving the field uses…",["FocusEvent: focusLost","MouseEvent","WindowEvent","ItemEvent"],"Example 2."],
["Events","Toolbar buttons that paint their border on hover use…",["mouseEntered and mouseExited","mouseClicked and mousePressed","focusGained","itemStateChanged"],"Example 3 (MouseAdapter)."],
["Events","A checkbox switches a key filter on and off by…",["Adding or removing the KeyListener","Creating a new text field","Using a WindowListener","Restarting the app"],"Unregistering: removeKeyListener."],
["Events","Which listener has windowOpened and windowClosing?",["WindowListener","ComponentListener","ContainerListener","FocusListener"],"Seven methods."],
["Events","Which event covers moved, resized, shown and hidden?",["ComponentEvent","ContainerEvent","WindowEvent","ItemEvent"],"ComponentListener."],
["Events","mouseDragged belongs to…",["MouseMotionListener","MouseListener","KeyListener","ItemListener"],"With mouseMoved."],
["Events","TextListener’s method is…",["textValueChanged","textChanged","textEdited","onText"],"Content of a text field or area changed."],
["Events","A consumed event…",["Has no effect beyond this listener","Is delivered twice","Closes the app","Is queued"],"Stopped."],
["Events","Responsibility for handling an event is delegated to the…",["Listener","Operating system","Compiler","Layout"],"Delegation model."],
["Events","Why is the listener often an inner class?",["It can access all members of the main class","It is faster","It needs no methods","Java requires it"],"Alternative: external class + reference in the constructor."],
["Users","Fitts: D = 7 cm, A = 1 cm. T = 0.1·log₂(D/A+1) =",["0.30 s","0.70 s","0.07 s","3 s"],"log₂(8) = 3 → 0.3 s."],
["Users","Fitts: D = 15, A = 5. Time =",["0.2 s","0.3 s","0.4 s","1.5 s"],"log₂(15/5+1) = 2."],
["Users","Hick: choosing among 7 options = 0.15·log₂(n+1) =",["0.45 s","1.05 s","0.15 s","0.30 s"],"log₂(8) = 3."],
["Users","Hick: choosing among 3 options takes about…",["0.30 s","0.45 s","0.15 s","0.60 s"],"log₂(4) = 2."],
["Users","Power law: T₁ = 10 s. Time on the 32nd try (a = 0.4)?",["2.5 s","5 s","0.3 s","10 s"],"32^−0.4 = 0.25."],
["Users","GOMS: point to a button and click it:",["1.3 s","1.1 s","0.2 s","2.4 s"],"P + K = 1.1 + 0.2."],
["Users","GOMS: type a 10-character word:",["2.0 s","0.2 s","4.0 s","1.0 s"],"10 × 0.2 s."],
["Users","GOMS: choosing between 3 options mentally (0.15·log₂(n+1)):",["0.30 s","0.45 s","1.35 s","0.15 s"],"M can also be fixed at 1.35 s."],
["Users","Gmail login, expert (keyboard) vs novice (mouse): the expert saves about…",["3.4 s","0.4 s","10 s","1 s"],"≈6.35 s vs ≈9.75 s with the lab’s assumptions (10-char fields)."],
["Users","Auditory memory decays in about…",["1500 ms","200 ms","70 ms","5 s"],"Visual: 200 ms, ≈17 chars; audio: ≈5 chars."],
["Users","Text recommendation:",["Font ≥ 11 and proportional line spacing","Size 8, tight lines","CAPITALS for emphasis","Decorative fonts"],"Avoid complicated fonts."],
["Users","Red colour blindness is called…",["Protanopia","Deuteranopia","Tritanopia","Achromatopsia"],"Green = deuteranopia, blue = tritanopia."],
["Users","Tritanopia is…",["Blue blindness","Red blindness","Green blindness","Night blindness"],"Use redundant codes."],
["Users","Which colour pair should be avoided?",["Red and green","Black and white","Dark blue and white","Black and yellow"],"Also blue–yellow, green–blue, red–blue."],
["Users","A user model includes…",["Mental model, language, motor precision, reaction times","Only age","Only the password","Only the browser"],"A generalisation of what is known about a user."],
["Users","Knowing the user model, a system can…",["Enlarge fonts or buttons for older users","Delete accounts","Speed up the CPU","Change the OS"],"Adaptive, customised."],
["Users","Typing speed and motor precision are…",["Biology-based (universal)","Culture-based (local)","Personas only","Style guides"],"Culture: language, colour meaning, reading direction."],
["Users","Reading direction and colour meaning are…",["Culture-based (local)","Biology-based","Universal","Motor"],"Local."],
["Users","The Human Information System model is by…",["J. Rasmussen","Card, Moran and Newell","Paul Fitts","Alan Cooper"],"Human Processor = Card, Moran, Newell."],
["Users","The Human Processor has…",["Perceptual, cognitive and motor subsystems","Visual, audio and haptic","Input, output and storage","CPU, GPU and RAM"],"Each processor works independently."],
["Users","Information moves from sensory to short-term memory when…",["It attracts attention","It repeats forever","It is typed","It is forgotten"],"Sensory memory is received without attention."],
["Users","Which technique stimulates long-term memory?",["Recognition","Rehearsal","Habituation","Chunking"],"Rehearsal and chunking are for short-term memory."],
["Users","Multiplying 35×6 or holding a phone number uses…",["Short-term memory","Long-term memory","Sensory memory","Motor memory"],"The working memory."],
["Users","Shortcuts printed next to menu options use…",["Recognition (long-term memory)","Rehearsal","Habituation","Chunking"],"Also tooltips and default state."],
["Users","In Fitts’ law, A is…",["Target width or height along the movement","The distance","The time","The number of options"],"Direction of movement matters."],
["Users","Which law estimates the time to choose a menu item?",["Hick’s law","Fitts’ law","Power law","Weber’s law"],"Information in bits: log₂(n+1)."],
["Users","The Power Law of Practice estimates…",["The learning effect","Pointing time","Memory size","Colour vision"],"Tₙ = T₁·n^−a."],
["Users","GOMS stands for…",["Goals, Operators, Methods, Selection rules","Graphics, Objects, Menus, Screens","Goals, Options, Mouse, Speed","General Operating Model System"],"Also the Keystroke Model."],
["Users","A GOMS assumption is that…",["Users don’t make mistakes","Users are beginners","Response times are unknown","Parameters are unknown"],"Users know the tasks."],
["Users","Submenus should open…",["As close as possible to the pointer","In the screen corner","Far from the parent","In a new window"],"Fitts’ law."],
["Design","Wireframe goals include…",["Showing connections between views","Choosing the colour palette","Measuring speed","Writing code"],"Functionality, element location, view links."],
["Design","A style guide can be derived from the…",["Mockup","Persona","Card sort","Standard"],"Visual document of the product’s style."],
["Design","A prototype includes navigation, palette, iconography and…",["Interaction description and user experience","The final database","Marketing copy","Obfuscated code"],"It’s easily expandable and modifiable."],
["Design","A prototype benefit:",["Fewer versions and development hours","No need for users","It replaces the mockup","It is static"],"Detect problems before production."],
["Design","Order of design phases:",["Wireframe → mockup → prototype","Prototype → wireframe → mockup","Mockup → prototype → wireframe","Mockup → wireframe → prototype"],"After requirements and users are modelled."],
["Design","Card sorting reveals…",["The user’s mental model and navigation routes","CPU use","Code quality","Network speed"],"Also helps tag categories."],
["Design","Card sorting is especially useful for…",["Sites with many categories (stores, education, news)","Single-page tools","Command-line apps","Games"],"Optimise information architecture."],
["Design","Card sorting can be run…",["With post-its or online tools","Only online","Only by experts","Only with code"],"In person or digital."],
["Design","Which designer doubt does card sorting answer?",["How many categories and how to label them","Which CPU to use","Which language","Which licence"],"Also how to group content."],
["Design","A standard is based on…",["Tested principles or experience, agreed by an authorised committee","One designer’s taste","Marketing","A random vote"],"Locally, nationally or internationally."],
["Design","Hardware standards usually deal with…",["Ergonomics (e.g. keyboard slope < 25º)","Colours","Menus","Legal text"],"Software ones too."],
["Design","ISO 23973 deals with…",["Software ergonomics for web user interfaces","Paper sizes","Dates","Currencies"],"ISO 9241: ergonomics of human-system interaction."],
["Design","A radio-button style-guide rule:",["Visually grouped, usable by mouse and keyboard","For multiple selection","Hide the labels","Mouse only"],"Exclusive options."],
["Design","Commercial style guides come from…",["Companies like Apple, IBM, Microsoft, Sun","Only universities","Only governments","Users"],"Corporate ones are for internal use."],
["Design","Java Look and Feel Guidelines specify…",["When to use each widget and how to present and use it","How to compile","Network protocols","Licensing"],"Sun Microsystems."],
["Design","Rules (standards, style guides) are…",["More specific and easier to apply than principles","More ethereal","Open approaches","Unusable"],"Standards are mandatory, guides are suggested."],
["Design","Looking at a mockup you should know…",["What the final product looks like and roughly how it works","The source code","The database schema","Test results"],"It’s used to demonstrate and test a design to the client."],
["i18n","The goal of internationalization is to…",["Reach new international markets","Lower CPU use","Remove the UI","Avoid testing"],"Users differ in language and culture."],
["i18n","The wrong way to internationalize is…",["Build for one language, then duplicate and translate the code","Design for several languages from the start","Use resource bundles","Format by locale"],"You end up with many versions of the code."],
["i18n","Ishida (W3C): translating later is…",["More expensive and difficult than designing for several languages from the start","Cheaper","The same","Impossible"],"i18n benefits."],
["i18n","l10n adds…",["Locale-specific components and translated text","New algorithms","Faster code","A new JVM"],"To an internationalized app."],
["i18n","Spanish in different countries differs in…",["Currency, date format and number conventions","The alphabet","The Java version","Nothing"],"Each country is a distinct locale."],
["i18n","Where does a Windows user set the locale?",["Control Panel: regional and language options","Task Manager","BIOS","Notepad"],"Formats of numbers, currency, dates and time."],
["i18n","The date 1985-04-23 style appears in the slides for…",["Sweden","Spain","UK","Denmark"],"Spain: 23 de abril de 1985."],
["i18n","Besides Gregorian, calendars include…",["Buddhist, Chinese, Hebrew","Roman and Mayan","Only lunar","None"],"Date formats also vary."],
["i18n","Temperature units differ: Celsius vs…",["Fahrenheit","Kelvin","Rankine","Réaumur"],"USA uses Fahrenheit."],
["i18n","Paper sizes:",["DIN A3/A4 vs letter/legal/ledger","The same everywhere","A5 vs A6","Only letter"],"Europe vs USA."],
["i18n","¿ and ¡ are…",["Not used in many languages","Used everywhere","Math symbols","Java operators"],"Punctuation changes with locale."],
["i18n","The Greek question mark looks like…",["A semicolon (;)","A question mark (?)","An exclamation mark (!)","A period (.)"],"Punctuation."],
["i18n","Hand icons are offensive in…",["Greece and Brazil","USA and UK","Japan only","Nowhere"],"Check icons per culture."],
["i18n","A tick ✓ in Japan means…",["Wrong","Right","Pending","Paid"],"Icons carry culture."],
["i18n","Red in China means…",["Happiness and progress","Stop","Death","Purity"],"Egypt: death. West: stop."],
["i18n","Right-to-left writing cultures require…",["Mirroring layout and reading order","Smaller fonts","Colour changes","Nothing"],"Layout depends on language."],
["i18n","“There are 268 errors in file X” in German…",["May need its variables swapped","Never changes","Must be shorter","Isn’t translated"],"Compound messages."],
["i18n","Yahoo Spain and Italy list different options in different orders. This shows…",["Navigation order and options can vary by locale","A bug","Identical sites","Only font changes"],"Cultural priorities."],
["i18n","Possibly offensive content and legal restrictions are…",["Cultural aspects","Linguistic aspects","Technical aspects","Hardware aspects"],"Differ per country."],
["i18n","The i18n strategy is to…",["Decouple the source code from locale-sensitive data","Merge code and data","Duplicate the code","Hard-code strings"],"One code block plus several resource bundles."],
["i18n","In Java, dates, numbers and currency are…",["Formatted by code according to the locale","Read from bundles","Hard-coded","Images"],"Texts come from bundles."],
["i18n","<code>new Locale(\"es\")</code> creates…",["A Spanish locale","A Spanish file","A Spanish bundle","A Spanish date"],"Or Locale.getDefault(...) for the system’s."],
["i18n","For Locale fr, Java first looks for…",["Textos_fr.properties","Textos_es.properties","fr_Textos","Textos.fr"],"Falls back to Textos.properties."],
["i18n","<code>mensajes.getString(\"texto2\")</code> returns…",["The text whose key is texto2","The file name","The locale","A number"],"Keys are shared across the bundles."],
["i18n","Resource bundle .properties files contain only…",["Strings","Images","Objects","Classes"],"key = value."],
["i18n","<code>DateFormat.getDateInstance(DateFormat.LONG, loc)</code> gives…",["A long-style date formatter for loc","A text bundle","A number formatter","A locale"],"NumberFormat for numbers."],
["i18n","Titles and forms of address (Mr, Dr) are…",["Locale-specific elements to localise","Universal","Ignored","Java keywords"],"Along with addresses and units."],["Java GUI","Java’s first GUI library was…",["AWT","Swing","JavaFX","Applets"],"AWT came first; Swing in 1997."],
["Java GUI","Why do AWT apps look different on Windows and Linux?",["They use the native OS components","They use different JDKs","Swing overrides them","Colours differ"],"AWT delegates drawing to the platform."],
["Java GUI","Swing events are in package…",["javax.swing.event","java.awt.event only","java.util","java.io"],"AWT events: java.awt.event."],
["Java GUI","JFC stands for…",["Java Foundation Classes","Java Frame Components","Java Form Controls","Java Fast Core"],"AWT + Swing + Java2D."],
["Java GUI","Java2D is used for…",["Advanced 2D graphics","Network events","Databases","Sound"],"The third JFC library."],
["Java GUI","A JFrame is a… container.",["High-level (top-level)","Low-level","Invisible","Layout-only"],"It implements a window."],
["Java GUI","A JPanel is typically used to…",["Group components inside another container","Open a window","Handle events","Draw the title bar"],"Intermediate container."],
["Java GUI","Which Swing class takes a single line of text input?",["JTextField","JTextArea","JLabel","JComboBox"],"JTextArea is multi-line."],
["Java GUI","Which Swing class gives a drop-down list?",["JComboBox","JSpinner","JSlider","JTable"],"Choose from options instead of typing."],
["Java GUI","Mutually exclusive options use…",["JRadioButton in a ButtonGroup","JCheckBox","JLabel","JTextField"],"Check boxes are independent."],
["Java GUI","Which class shows a progress indicator?",["JProgressBar","JSlider","JSpinner","JLabel"],"Swing adds progress bars."],
["Java GUI","Swing class names start with…",["J","A","S","W"],"JButton, JFrame, JPanel…"],
["Java GUI","Which call makes a window appear?",["setVisible(true)","show(false)","open()","display()"],"Windows are hidden by default."],
["Java GUI","Closing the window ends the app if you set…",["setDefaultCloseOperation(EXIT_ON_CLOSE)","setExit(true)","close(true)","setVisible(false)"],"Otherwise it keeps running."],
["Java GUI","Which layout has North, South, East, West and Center?",["BorderLayout","FlowLayout","GridLayout","CardLayout"],"WindowBuilder uses it by default for the content pane."],
["Java GUI","Which layout arranges components in rows and columns?",["GridLayout","BorderLayout","FlowLayout","Absolute"],"Equal-sized cells."],
["Java GUI","In the Composite pattern, a JButton is a…",["Leaf","Composite","Listener","Layout"],"A JPanel is the composite."],
["Java GUI","Which WindowBuilder panel lists the component tree?",["Components","Palette","Properties","Source"],"Also shows nesting."],
["Java GUI","The Properties panel lets you set…",["Text, font, colour, icon…","Only layouts","Only events","The JDK version"],"Each change updates the Source."],
["Java GUI","A JLabel is used to…",["Show text or an image","Read user input","Group components","Draw a window"],"A passive component."],
["HCI","Which is a Flexibility principle?",["Dialog initiative","Prediction","Observability","Recoverability"],"With delegation, replacement, customization."],
["HCI","Which is a Robustness principle?",["Recoverability","Replacement","Familiarity","Customization"],"With observability, response times, advisability."],
["HCI","Which is a Learnability principle?",["Consistency","Task delegation","Task advisability","Replacement"],"With prediction, synthesis, familiarity."],
["HCI","A wizard guiding you step by step is…",["System-led dialog","User-led dialog","Delegation","Customization"],"The system has the initiative."],
["HCI","Undo (Ctrl+Z) is an example of…",["Recoverability","Prediction","Familiarity","Replacement"],"Going back to a previous state."],
["HCI","Menu, toolbar and shortcut for one action support…",["Flexibility (several ways to do it)","Consistency only","Observability","Prediction"],"Different users prefer different paths."],
["HCI","Accessibility means the system is usable…",["Regardless of the user’s abilities, device or context","Only by blind users","Only on mobile","Only on the web"],"Design for the widest spectrum."],
["HCI","Why not rely on colour alone?",["Colour-blind users can’t tell it apart","Colours load slowly","Printers hate it","Hosting costs"],"Add icons and text."],
["HCI","A usability benefit is lower…",["Training and support costs","Salaries","Screen size","Electricity only"],"Also lower production, use and maintenance costs."],
["HCI","Which is TRUE about UI effort?",["It exceeds 70% of development effort","It is 5%","It is irrelevant","It is only graphics"],"And about 50% of the code."],
["UCD","ISO 9241-210 is about human-centred design for…",["Interactive systems","Web servers","Software testing","Hardware"],"It updates ISO 13407."],
["UCD","The UCD cycle ends when…",["The system satisfies the user requirements","Time runs out","The code is complete","Marketing approves"],"Otherwise iterate."],
["UCD","Iteration means…",["Going back to earlier phases with evaluation feedback","Repeating coding only","Waiting for release","Skipping evaluation"],"Design is iterative."],
["UCD","A persona typically includes…",["Name, photo, goals, behaviours, scenario","Source code","Server specs","Licence"],"Fictional identity, real data."],
["UCD","Stakeholders are…",["Groups affected by or influencing the system","Only end users","Only developers","Only investors"],"Identify users and stakeholder groups."],
["UCD","The technical environment includes…",["Hardware, software and bandwidth","Light and noise","Work practice","Attitudes"],"Physical: light, noise, temperature."],
["UCD","The physical environment includes…",["Light, noise, temperature","Bandwidth","Organisation","Software"],"Social: work practice and attitudes."],
["UCD","Why involve users early?",["They reveal real needs and avoid late rework","They write the code","It is legally required","It removes testing"],"The sooner the better."],
["UCD","The customer pays; the user…",["Uses the product","Sells it","Designs it","Approves the budget"],"They are not always the same person."],
["UCD","A design that fits the conceptual model but not the mental model…",["Confuses users","Is perfect","Is faster","Has no UI"],"Mental model = what the user understands."],
["UCD","“Create design solutions” includes…",["Generating ideas and making them concrete with prototypes","Counting users","Writing contracts","Shipping"],"Then test and refine."],
["UCD","Evaluating with real users is…",["Usability testing","Code review","Unit testing","Profiling"],"User-based evaluation."],
["UCD","Which evaluation needs no users?",["Inspection by experts","Beta test","Field study","User interview"],"Inspection-based."],
["UCD","Personas and scenarios help most in the…",["Context-of-use phase","Deployment","Maintenance","Marketing"],"They make users concrete."],
["UCD","Accessibility and ergonomic requirements are derived from…",["The context of use","The evaluation","The code","The prototype"],"Along with usability and organisational ones."],
["UCD","A UCD principle is design based on…",["An explicit understanding of users, tasks and environments","The latest technology","The cheapest option","Competitors"],"ISO principle."],
["UCD","A UCD principle is design driven and refined by…",["User-centred evaluation","Coding speed","Fashion","Marketing"],"Hence iteration."],
["UCD","A UCD team should be…",["Multidisciplinary","Only developers","Only designers","Only managers"],"Different skills and perspectives."],
["UCD","Which phase yields usability objectives?",["Specify requirements","Context of use","Evaluation","Deployment"],"Along with trade-off resolution."],
["UCD","UCD’s first step is to understand…",["Who will use it, for what and where","Which language to code in","The budget","The server"],"Context of use."],
["Events","Which event does clicking a checkbox generate?",["ItemEvent","ActionEvent only","TextEvent","WindowEvent"],"ItemListener.itemStateChanged."],
["Events","A listener class must…",["Implement the listener interface or extend the adapter","Extend JFrame","Be static","Be final"],"Then be registered."],
["Events","Which FocusListener method fires when the field gets the cursor?",["focusGained","focusLost","focusEntered","focusOn"],"focusLost when it leaves."],
["Events","mouseClicked fires…",["After press and release","On press","On move","On drag"],"Five methods in MouseListener."],
["Events","KeyEvent.getKeyChar() returns…",["The typed character","The mouse position","The component","The window"],"Use it in keyTyped."],
["Events","Closing a window triggers…",["windowClosing (WindowEvent)","componentHidden","focusLost","itemStateChanged"],"WindowListener."],
["Events","The adapter for mouse motion is…",["MouseMotionAdapter","MouseAdapter only","MotionListener","DragAdapter"],"MouseMotionListener has two methods."],
["Events","The adapter for ComponentListener is…",["ComponentAdapter","ContainerAdapter","MoveAdapter","SizeAdapter"],"Four methods."],
["Users","User output to the computer happens through…",["Fingers, limbs, eyes, head and voice","Only the mouse","Only the eyes","Only the keyboard"],"Input into the human is through the senses."],
["Users","Visual memory holds about…",["17 characters","5 characters","70 characters","1 character"],"Auditory: about 5."],
["Users","The average reaction time ranges between…",["105 and 470 ms","10 and 47 ms","1 and 5 s","240 and 470 ms"],"Average 240 ms."],
["Users","The cognitive processor takes about…",["70 ms","100 ms","240 ms","1 s"],"Perceptual 100, motor 70."],
["Design","Wireframes help the team to…",["Outline the fundamentals and decide the structure","Write the final code","Pick the colours","Run tests"],"Space, priority, functions, behaviour."],
["Design","Which includes the colour palette?",["Mockup","Wireframe","Card sort","Standard"],"Plus typography and icons."],
["Design","A prototype is…",["An easily expandable and modifiable model","The final product","A static image","A contract"],"Interface plus basic functionality."],
["Design","Changes to a mockup can be made…",["With relatively little effort, agreed with the client","Never","Only after release","At very high cost"],"Hence its demo purpose."],
["Design","Prototyping supports evaluating…",["The interaction","The hardware","The licence","The database"],"Usability tests with real users."],
["Design","User testing during design validates…",["Design decisions and the persona-scenario work","Only code","Only hardware","Nothing"],"From wireframe to prototype."],
["Design","Wireframe and prototype test metrics…",["Validate design decisions","Replace requirements","Are useless","Are for marketing"],"Reports and metrics."],
["Design","A card sort’s “content map” is…",["The concepts of the digital product","A server map","The source tree","A network map"],"Cards are made from it."],
["Design","Card sorting results help to…",["Tag categories and navigation","Choose colours","Write code","Pick servers"],"Information architecture."],
["Design","Which card-sorting tool was shown?",["OptimalSort","Photoshop","Eclipse","Git"],"Used for the University of Oviedo site."],
["Design","Principles are usually…",["Abstract, highly ethereal","Mandatory","Very specific","Legal text"],"Rules are more specific."],
["Design","“Provide feedback to the user” is a…",["Principle","Standard","Style guide","Mockup"],"Also: support short-term memory."],
["Design","Style guides are…",["Suggested practices that may be followed or not","Mandatory rules","Hardware norms","Legal texts"],"Standards are mandatory."],
["Design","ANSI is the…",["American National Standards Institute","Advanced Network System Interface","Applied Numeric Standards Index","American Network Software Inc."],"One of the standard committees."],
["Design","CEN is the…",["European Committee for Standardization","Central Engineering Network","Computer Equipment Norm","Common English Notation"],"Comité Européen de Normalisation."],
["Design","IEEE standards relate to…",["Electrical and electronics engineering","Paper sizes","Languages","Colours"],"Institute of Electrical and Electronics Engineers."],
["Design","A good style guide must…",["Integrate efficiently into the development process","Replace testing","Be secret","Be optional"],"It offers criteria for every interface aspect."],
["Design","Style guides determine…",["When to use controls, how to organise them and the interaction","Server size","Contracts","Salaries"],"Widgets and interaction techniques."],
["Design","The Android design guide is a…",["Commercial style guide","Corporate guide","Hardware standard","Persona"],"Corporate guides are for internal use."],
["Design","The UPV style-guide PDF is an example of a…",["Corporate style guide","Commercial guide","Standard","Wireframe"],"Designed for internal use."],
["i18n","German formatting such as 1.234,56 shows…",["Different separators and symbol placement","Only language","Nothing","Colours"],"Currency formats vary."],
["i18n","A file without suffix, Textos.properties, is…",["The default bundle","The Spanish bundle","Invalid","The English bundle"],"Used when no locale matches."],
["i18n","Locale en_US means…",["English, United States","Spanish, USA","English, UK","US only"],"Language + country."],
["i18n","Locale es_ES means…",["Spanish, Spain","English, Spain","Spanish, Mexico","Spain only English"],"Language codes: ISO 639-2."],
["i18n","Language codes come from…",["ISO 639-2","ISO 3166-1","ISO 9241","ISO 13407"],"Country codes: ISO 3166-1."],
["i18n","Locale it, but no Textos_it.properties exists. Result?",["Falls back to Textos.properties","Crash always","Automatic Italian","Shows keys only"],"Create the file to support Italian."],
["i18n","A ResourceBundle contains…",["Locale-specific objects","Only images","Only dates","Source code"],"Here: the strings."],
["i18n","NumberFormat…",["Formats numbers according to the locale","Translates text","Reads bundles","Creates windows"],"DateFormat does dates."],
["i18n","Why not hard-code messages?",["Texts must be loaded dynamically per locale","Faster compile","The IDE forbids it","Less memory"],"Else you duplicate code."],
["i18n","Why put image alt texts in the bundle?",["They also need translation","They are code","They are colours","They are fonts"],"home.alt, mail.alt…"],
["i18n","Keys like menu.registeruser are…",["Same in every language file, referenced from code","Different per language","Translated","Compiled"],"Only the values change."],["Java GUI","Which is NOT a layout manager?",["JTable","FlowLayout","GridLayout","BorderLayout"],"JTable is a component that shows tables."],
["Java GUI","The default layout of a JPanel is…",["FlowLayout","BorderLayout","GridLayout","None"],"The JFrame content pane uses BorderLayout."],
["Java GUI","Absolute layout in WindowBuilder means…",["Components sit at fixed x, y coordinates","An automatic grid","A flowing row","No components"],"Fine for sketches."],
["Java GUI","The main downside of absolute positioning is that it…",["Doesn’t adapt to resizing or longer text","Is too fast","Isn’t supported","Needs native code"],"Use a real layout for the final version."],
["Java GUI","A check box is…",["JCheckBox","JRadioButton","JLabel","JList"],"Independent on/off options."],
["Java GUI","Tabular data is shown with…",["JTable","JTree","JLabel","JSpinner"],"A Swing-only component."],
["Java GUI","A hierarchy of nodes is shown with…",["JTree","JTable","JSlider","JButton"],"Swing improves on AWT here."],
["Java GUI","Choosing a value by dragging a knob uses…",["JSlider","JSpinner","JLabel","JTextArea"],"JSpinner uses arrows."],
["Java GUI","The Swing menu bar class is…",["JMenuBar","JMenu","JToolBar","JPopupMenu"],"It contains JMenu, which contains JMenuItem."],
["Java GUI","Showing a standard message or confirm dialog uses…",["JOptionPane","JFrame","JPanel","JLabel"],"Static methods like showMessageDialog."],
["Java GUI","Letting the user pick a file uses…",["JFileChooser","JColorChooser","JOptionPane","JTable"],"A ready-made dialog."],
["Java GUI","Adding scroll bars to a component uses…",["JScrollPane","JSlider","JSplitPane","JTabbedPane"],"Wrap the component in it."],
["Java GUI","Most Swing components extend…",["JComponent","Frame","Applet","Window"],"Top-level windows are the exception."],
["Java GUI","<code>setTitle(\"Login\")</code> changes…",["The window title","The button text","The layout","The icon"],"A JFrame method."],
["Java GUI","<code>setBounds(10, 10, 300, 200)</code> sets…",["Position and size","Colours","The layout","The title"],"x, y, width, height."],
["Java GUI","WindowBuilder’s generated main wraps window creation in…",["EventQueue.invokeLater","Thread.sleep","System.exit","Runtime.exec"],"Swing UI work belongs on the event dispatch thread."],
["Java GUI","Which method adds a component to a container?",["add()","put()","insert()","attach()"],"For example contentPane.add(btn)."],
["Java GUI","<code>pack()</code> does what?",["Sizes the window to fit its components","Closes the window","Compresses the file","Hides the window"],"Alternative: setSize."],
["Java GUI","The class that changes the Look & Feel is…",["UIManager","JFrame","Toolkit","Graphics"],"UIManager.setLookAndFeel(...)."],
["Java GUI","Swing’s pluggable Look & Feel means…",["The appearance can be swapped without changing the code","The code is plugged into hardware","Only one theme exists","It needs a plug-in per widget"],"Metal, Nimbus, system…"],
["Java GUI","Components that can hold other components are…",["Containers","Listeners","Layouts","Events"],"And containers are components too."],
["Java GUI","Why nest panels with simple layouts?",["To build complex screens without a complex layout","To avoid events","To save memory","Java requires it"],"A WindowBuilder trick."],
["Java GUI","A password field that hides the typed characters is…",["JPasswordField","JTextField","JTextArea","JLabel"],"It extends JTextField."],
["Java GUI","Which Swing class shows a list of selectable items?",["JList","JLabel","JSlider","JMenuBar"],"JComboBox shows a drop-down."],
["Java GUI","The code that WindowBuilder writes for your clicks is visible in…",["The Source tab","The Palette","The Properties panel","The Console"],"Learn by reading it."],
["HCI","An e-mail client that auto-completes addresses is…",["Task delegation","Consistency","Recoverability","Prediction"],"The system takes over part of the task."],
["HCI","Ctrl+C and Ctrl+V working in every application is…",["Consistency","Customization","Synthesis","Task advisability"],"Same behaviour everywhere."],
["HCI","A trash-can icon for deleting uses…",["Familiarity (a real-world metaphor)","Replacement","Customization","Prediction"],"Based on what users already know."],
["HCI","A Bold button that looks pressed while active shows…",["Synthesis (the state is visible)","Replacement","Customization","Delegation"],"The user sees the effect of past operations."],
["HCI","Asking confirmation before “Empty trash” follows…",["Proportional effort for hard-to-undo actions","Customization","Familiarity","Prediction"],"Recoverability."],
["HCI","An hourglass cursor while loading gives…",["Observability of the response time","Consistency","Replacement","Customization"],"The user knows the request is processing."],
["HCI","Choosing a dark or light theme is…",["Customization","Replacement","Prediction","Synthesis"],"Adapting the UI to the user."],
["HCI","Entering a colour as “red” or as #FF0000 is…",["Replacement capacity","Customization","Task delegation","Synthesis"],"Equivalent values."],
["HCI","A print dialog that lets you print only page 2 supports…",["Task advisability","Synthesis","Familiarity","Customization"],"Tasks as the user understands them."],
["HCI","A Submit button greyed out until the form is valid supports…",["Prediction","Replacement","Customization","Delegation"],"You can tell when the action is available."],
["HCI","Which is NOT a usability dimension (L, E, S)?",["Cost","Learnability","Efficiency","Safety"],"Learnability, efficiency, safety."],
["HCI","“Time to complete a task” measures…",["Efficiency","Effectiveness","Satisfaction","Safety"],"Resources used."],
["HCI","“Percentage of tasks completed” measures…",["Effectiveness","Efficiency","Satisfaction","Aesthetics"],"Completeness and accuracy."],
["HCI","A questionnaire about how pleasant the system was measures…",["Satisfaction","Efficiency","Effectiveness","Safety"],"Comfort and acceptance."],
["HCI","Utility means…",["The system does what the user needs","It looks pretty","It is fast","It is cheap"],"One of the HCI goals."],
["HCI","Security as an HCI goal means…",["Protecting users and data without hurting usability","Hiding the UI","Only encrypting","Locking users out"],"Together with utility and efficiency."],
["HCI","A seat map that uses colour as the only code fails…",["Accessibility","Efficiency","Consistency","Prediction"],"Add icons or text."],
["HCI","An option to enlarge the font mainly helps…",["Users with visual difficulties","Printers","Servers","Only mobile users"],"Also older users."],
["HCI","Keyboard-only operation helps…",["Users with motor difficulties and experts","Only beginners","Printers","Nobody"],"Accessibility and flexibility."],
["HCI","Subtitles on a video help…",["Deaf users and noisy contexts","Only blind users","Only children","Servers"],"Accessibility also covers context."],
["HCI","Alternative text on images helps…",["Blind users with screen readers","Printers","Servers","Colour-blind users only"],"Also search engines."],
["HCI","Using a phone in bright sunlight needs…",["High contrast","Smaller fonts","Pastel colours","More animation"],"Context-driven accessibility."],
["HCI","A command-line interface gives the initiative to…",["The user","The system","A wizard","A modal dialog"],"Free dialog."],
["UCD","The step right after specifying requirements is…",["Creating design solutions","Context of use","Deployment","Marketing"],"Then evaluation."],
["UCD","The last step of one UCD cycle is…",["Evaluating the design","Specifying the context","Coding","Launching"],"Then iterate."],
["UCD","Interviews and observation are used to…",["Understand context and needs","Test code","Choose colours","Compress files"],"Real data about users."],
["UCD","Ethnographic research means…",["Observing users in their real environment","Writing code","Reading logs","Surveying only online"],"A source for personas."],
["UCD","A scenario describes…",["A specific situation of use of a persona","The source code","The database","The server"],"Concrete steps and goals."],
["UCD","In Antonio’s casino scenario, the first thing he must do is…",["Register","Bet","Buy chips","Leave"],"Then buy chips."],
["UCD","In that scenario Antonio buys 5 chips of…",["€20","€10","€50","€100"],"He starts with €100."],
["UCD","Which is inspection-based?",["Heuristic evaluation","Beta test","Field trial","User interview"],"Done by experts."],
["UCD","Which is user-based?",["Thinking aloud with real users","Heuristic review","Guideline check","Style-guide check"],"Observe real people."],
["UCD","The cost of fixing a usability problem is lowest…",["The earlier it is found","The later","After release","Never"],"Test early."],
["UCD","The conceptual model belongs to the…",["Designer","User","Compiler","Customer"],"The user has the mental model."],
["UCD","The mental model resides in…",["The user’s head","The source code","The server","The manual"],"What the user understands."],
["UCD","A gap between conceptual and mental models…",["Causes errors and learning difficulty","Is desirable","Is irrelevant","Speeds users up"],"Close it with good UI."],
["UCD","Design solutions are made concrete as…",["Prototypes and mock-ups","Contracts","Slogans","Invoices"],"Then tested."],
["UCD","Requirements for a UCD system should be…",["Testable against usability criteria","Vague","Secret","Optional"],"Usability objectives."],
["UCD","“Feasible” in the sweet spot means…",["Technology can build it","Users like it","It makes money","Lawyers approve"],"Desirable = users, viable = business."],
["UCD","“Desirable” means…",["Users want it","It is cheap","It is legal","It is fast"],"User needs."],
["UCD","“Viable” means…",["The business can sustain it","Users like it","Technology allows it","It is legal"],"Business viability."],
["UCD","Gathering user needs is done with…",["Interviews, observation and questionnaires","Compilers","Debuggers","Profilers"],"Methods from the context phase."],
["UCD","System-centred design focuses on…",["Technology and its features","Users","Context","Tasks"],"UCD focuses on users."],
["UCD","UCD helps to avoid…",["Building the wrong product","Compiling","Meetings","Releases"],"Real needs first."],
["UCD","Users and stakeholder groups are identified in the…",["Context of use phase","Evaluation","Prototyping","Release"],"Phase 1."],
["UCD","A user-centred team evaluates the design…",["With users, repeatedly","Once at the end","Never","Only with developers"],"Iterative."],
["UCD","UCD produces its design as…",["Iterations refined by user feedback","One big release","A contract","A fixed spec"],"A family of iterative processes."],
["UCD","The sweet spot of requirements is where… meet.",["Business, users and technology","Time and money","Code and tests","Hardware and software"],"Viable, desirable, feasible."],
["UCD","Which is a characteristic of the users in the context of use?",["Physical attributes and habits","Server bandwidth","Office noise","Software version"],"Also skills, education and preferences."],
["Events","Which event class reports a mouse move?",["MouseEvent","KeyEvent","FocusEvent","ItemEvent"],"Used with MouseMotionListener."],
["Events","Which event class reports a typed key?",["KeyEvent","MouseEvent","ActionEvent","TextEvent"],"KeyListener."],
["Events","Which event class reports a window closing?",["WindowEvent","ComponentEvent","ActionEvent","ContainerEvent"],"WindowListener."],
["Events","Choosing a menu item fires…",["ActionEvent","WindowEvent","ItemEvent only","ContainerEvent"],"Like clicking a button."],
["Events","componentShown belongs to…",["ComponentListener","WindowListener","FocusListener","ItemListener"],"With hidden, moved and resized."],
["Events","<code>public void keyTyped(KeyEvent e)</code> belongs to…",["KeyListener","MouseListener","ActionListener","FocusListener"],"Three methods."],
["Events","<code>public void mouseEntered(MouseEvent e)</code> belongs to…",["MouseListener","MouseMotionListener","KeyListener","WindowListener"],"Five methods."],
["Events","<code>public void actionPerformed(ActionEvent e)</code> belongs to…",["ActionListener","ItemListener","TextListener","FocusListener"],"A single method."],
["Events","<code>public void itemStateChanged(ItemEvent e)</code> belongs to…",["ItemListener","ActionListener","TextListener","ContainerListener"],"Check boxes and lists."],
["Events","<code>public void windowClosing(WindowEvent e)</code> belongs to…",["WindowListener","ComponentListener","FocusListener","KeyListener"],"Seven methods."],
["Events","In the Observer pattern the event source is the…",["Subject","Observer","Adapter","Event"],"The listener observes it."],
["Events","Why can one ActionListener serve a button and a menu item?",["Both are sources of ActionEvent","They are the same class","Java copies it","It can’t"],"Any source that fires ActionEvent."],
["Events","How do you know a component can fire ActionEvent?",["It has addActionListener","It has a title","It is a JPanel","It is static"],"The add…Listener methods list its events."],
["Events","An event handler should be…",["Short, so the UI stays responsive","Long and complex","An infinite loop","Native"],"Delegate heavy work."],
["Events","<code>e.getSource()</code> returns an…",["Object (cast it if needed)","int","String","Listener"],"EventObject method."],
["Events","An external listener class needs…",["A reference to the main window, passed to its constructor","Nothing","Static fields only","A new thread"],"Inner classes see members directly."],
["Events","Validating an e-mail when the user leaves the field uses…",["focusLost","focusGained","mouseEntered","windowClosing"],"FocusListener."],
["Events","Clearing a field when it gets the cursor uses…",["focusGained","focusLost","mouseExited","keyTyped"],"FocusListener."],
["Events","Changing a button’s appearance on hover uses…",["mouseEntered and mouseExited","focusLost","keyTyped","itemStateChanged"],"MouseListener."],
["Events","To react only to keyTyped you extend…",["KeyAdapter","KeyListener","KeyEvent","ActionAdapter"],"Override just that method."],
["Events","In WindowBuilder, the “focus” handlers are…",["focusGained and focusLost","click and press","closing and opened","resize and move"],"Right-click ▸ Add event handler."],
["Events","mouseExited fires when…",["The pointer leaves the component","A button is released","The window closes","A key is typed"],"MouseListener."],
["Events","mousePressed fires when…",["A mouse button is pushed down","The pointer leaves","The click completes","The window opens"],"mouseClicked fires after press and release."],
["Events","How many methods does ComponentListener have?",["4","2","1","7"],"Hidden, moved, resized, shown."],
["Events","How many methods does FocusListener have?",["2","1","3","5"],"Gained and lost."],
["Events","How many methods does ContainerListener have?",["2","1","4","7"],"Added and removed."],
["Events","How many methods does ItemListener have?",["1","2","3","5"],"itemStateChanged."],["Users","Visual memory decays in about…",["200 ms","1500 ms","70 ms","5 s"],"Auditory memory ≈ 1500 ms."],
["Users","Auditory memory holds about…",["5 characters","17 characters","70 characters","1 character"],"Visual: ≈ 17."],
["Users","The perceptual processor ranges from…",["50 to 200 ms","25 to 170 ms","30 to 100 ms","105 to 470 ms"],"Average 100 ms."],
["Users","The motor processor ranges from…",["30 to 100 ms","25 to 170 ms","50 to 200 ms","105 to 470 ms"],"Average 70 ms."],
["Users","The cognitive processor ranges from…",["25 to 170 ms","30 to 100 ms","50 to 200 ms","240 to 470 ms"],"Average 70 ms."],
["Users","Fitts’ empirical constant is about…",["100 ms","10 ms","1 s","240 ms"],"Range 70–120 ms."],
["Users","Hick’s constant is about…",["150 ms per bit","15 ms per bit","1.5 s per bit","240 ms per bit"],"T = Ic·H."],
["Users","The Power Law exponent a is about…",["0.4","4","0.04","1.4"],"Range 0.2–0.6."],
["Users","Hick’s information H is measured in…",["Bits","Seconds","Centimetres","Characters"],"H = log₂(n+1)."],
["Users","Homing (H) in GOMS takes about…",["0.4 s","0.2 s","1.1 s","1.35 s"],"Moving hands between devices."],
["Users","The recommended system response R in GOMS is…",["0.25 s","1.35 s","0.4 s","2 s"],"Depends on algorithms and network."],
["Users","The drawing operator D depends on…",["Number and total length of segments","Typing speed","Menu items","Colours"],"TD ≈ 0.9·n + 0.16·l."],
["Users","Fitts’ law predicts the time of…",["Pointing, clicking and dragging","Reading","Typing","Remembering"],"Hand or arm movements."],
["Users","GOMS: typing a 20-character text takes…",["4 s","2 s","0.4 s","20 s"],"20 × 0.2 s."],
["Users","Fitts: D = 3, A = 1. Time =",["0.2 s","0.3 s","0.1 s","0.6 s"],"log₂(4) = 2."],
["Users","Fitts: D = 1, A = 1. Time =",["0.1 s","0.2 s","0.05 s","1 s"],"log₂(2) = 1."],
["Users","Hick: 15 options. Time =",["0.6 s","1.5 s","0.15 s","2.25 s"],"log₂(16) = 4 → 0.15 × 4."],
["Users","Hick: 1 option. Time =",["0.15 s","0 s","0.30 s","1 s"],"log₂(2) = 1."],
["Users","Power law: the first attempt (n = 1) takes…",["T₁","0","T₁ / 2","T₁ × 2"],"1^−a = 1."],
["Users","GOMS: point + click + home + type 5 characters =",["2.7 s","1.3 s","1.1 s","3.5 s"],"1.1 + 0.2 + 0.4 + 1.0."],
["Users","GOMS: 0.15·log₂(11+1) is about…",["0.54 s","1.35 s","0.15 s","1.1 s"],"Mental operator for 11 options."],
["Users","Personas are built from…",["Interviews and ethnographic research with real users","The designer’s imagination","Marketing slogans","Stock photos"],"Fictional identity, real data."],
["Users","A persona’s narrative uses…",["Concrete details, not generalisations","Only statistics","Code","Slogans"],"Typical behaviour patterns."],
["Users","The goal of personas is to…",["Avoid misunderstandings about users’ goals, needs and context","Replace testing","Choose colours","Write code"],"Cooper, 1999."],
["Users","A benefit of personas is…",["They give designers a human face","They are scientific","They can be falsified","They count users"],"Focus on people, not sales goals."],
["Users","The share of women with colour blindness is about…",["1%","8%","30%","0.1%"],"8% of men."],
["Users","Bright colours should be avoided…",["In big areas of the screen","In icons","In buttons","In tooltips"],"Also incompatible colour pairs."],
["Users","A redundant code example is…",["Colour plus shape or icon","Colour only","Bigger font only","Sound only"],"Helps colour-blind users."],
["Users","Which memory is high-speed, small and time-limited?",["Short-term","Long-term","Sensory","Motor"],"7 ± 2 items."],
["Users","Which memory is slow to access but unlimited?",["Long-term","Short-term","Sensory","Visual"],"Use recognition."],
["Users","Sensory memory has…",["One store per sense","One shared store","No stores","Only visual"],"Continuously updated."],
["Users","Remembering the last data entered helps the…",["Short-term memory","Long-term memory","Sensory memory","Motor system"],"Don’t force retyping."],
["Users","Offering a “restore defaults” option helps the…",["Long-term memory","Short-term memory","Sensory memory","Motor system"],"Recognition strategy."],
["Users","The Aromajet example in the slides deals with…",["Smell in computer games","Touch screens","Voice input","Colour vision"],"Technologies for smell and touch."],
["Users","Which model describes people as perceptual, motor and cognitive processors?",["Human Processor Model","Persona","Card sort","Style guide"],"Card, Moran and Newell (1983)."],
["Design","Which phase is cheapest to change?",["Wireframe","Mockup","Prototype","Release"],"Little detail, little effort."],
["Design","A mockup is a complete…",["Graphic composition based on the wireframe","Source file","Test report","Contract"],"Static."],
["Design","A mockup includes details such as…",["Colour palette, typography and icons","Source code","Server logs","Test data"],"Appearance."],
["Design","Prototype tests give interaction data to…",["Refine the application","Replace the designer","Print the manual","Compile"],"Before production."],
["Design","A prototype saves cost by…",["Detecting problems before production","Skipping users","Removing wireframes","Avoiding design"],"Fewer versions needed."],
["Design","User testing should start…",["At the wireframe phase","After the mockup only","After release","Never"],"“All the time!”"],
["Design","In a closed card sort the categories are…",["Defined by the designers","Created by users","Absent","Random"],"Open: users create them."],
["Design","Cards in a card sort contain…",["Concepts of the content map","Source code","Colours","Passwords"],"Users group them."],
["Design","The Oviedo open card sort recommends about…",["4 to 7 groups","1 or 2 groups","15 to 20 groups","30 groups"],"The fewer the better."],
["Design","The Oviedo card sort defines…",["The first navigation level of the institutional web","The database","The logo","The colours"],"Open sort."],
["Design","In that sort participants should not…",["Compare with the current website","Name the groups","Leave comments","Group cards"],"There are no good or bad solutions."],
["Design","The “Leave a comment” button is used to…",["Briefly explain why groups were made","Report a bug","Leave the study","Delete a card"],"Qualitative insight."],
["Design","W3C standards are…",["Free to read","Paid only","Secret","Hardware norms"],"www.w3c.org."],
["Design","The Java Look and Feel Guidelines were complemented by…",["Advanced Topics","Hardware Guide","Network Guide","Colour Atlas"],"Sun Microsystems."],
["Design","Standards can be agreed at a… level.",["Local, national or international","Only local","Only company","Only personal"],"By an officially authorised commission."],
["Design","Standards aim to…",["Make tasks easier by fixing features of common objects","Limit creativity","Increase prices","Replace users"],"Like the QWERTY layout."],
["Design","Without the QWERTY standard…",["Each manufacturer would lay out keys as it liked","Typing would be faster","Keyboards would be cheaper","Nothing changes"],"The course example."],
["Design","A prototype is meant to…",["Work, even partially","Be static","Replace requirements","Be printed"],"A mockup is static."],
["Design","The design phases start once…",["Requirements are set and the audience is modelled","The code is finished","The product is released","The budget is cut"],"Wireframe, mockup, prototype."],
["Design","A paper sketch of a screen is closest to a…",["Wireframe","Prototype","Mockup","Style guide"],"Low fidelity."],
["Design","Which is done before wireframing?",["Modelling the users","Releasing","Beta testing","Coding"],"Personas and scenarios."],
["Design","“Test all the time” means…",["User testing in every design stage","Testing once","Testing only code","Testing only with developers"],"From wireframe to prototype."],
["Design","Wireframes show where each… goes.",["Interface element","Server","Developer","Database"],"Plus connections between views."],
["Design","A style guide’s radio-button rule says they must be…",["Visually grouped","Hidden","Randomly placed","Mouse-only"],"Exclusive options."],
["i18n","Canada writes 20:32 while the USA writes 8:32. This shows…",["12-hour vs 24-hour formats","Different time zones","Different languages","Different calendars"],"Time formats differ."],
["i18n","In the slides the German currency symbol appears…",["After the amount","Before the amount","Nowhere","Above"],"1.234,56 DM."],
["i18n","USA and Britain still use…",["Imperial (English) units","Metric only","Binary units","No units"],"Most countries use metric."],
["i18n","04/05/2020 is ambiguous because…",["The day and month order varies by locale","Years vary","It is always wrong","It isn’t a date"],"Use DateFormat."],
["i18n","Gregorian date formats include yy/mm/dd, yyyy/mm/dd, dd/mm/yy and…",["mm/dd/yy","hh/mm/ss","yy/yy/yy","dd/dd/dd"],"Each locale picks one."],
["i18n","Right-to-left writing is used in…",["Arabic and Hebrew","French","Spanish","German"],"Layout may need mirroring."],
["i18n","“TRIM” becoming “ELIMINACIÓN DE BORDES” shows…",["Translations can be longer than the original","Translations are shorter","Words never change","Only English changes"],"Leave room in the UI."],
["i18n","“EINGABEVERARBEITUNGSFUNKTIONEN” shows…",["German can be much longer than English","German is shorter","Nothing","A bug"],"Test the longest language."],
["i18n","Yahoo Spain and Italy list different tabs. This shows different…",["Cultural priorities","Fonts","Servers","Databases"],"Corazón vs Economía."],
["i18n","After i18n, how many versions of the code remain?",["One","One per language","One per country","None"],"Plus several bundles."],
["i18n","<code>Locale.getDefault(Locale.Category.FORMAT)</code> gets…",["The system’s locale","A new locale","Spanish always","A file"],"Or new Locale(\"es\")."],
["i18n","<code>ResourceBundle.getBundle(\"Textos\", loc)</code> takes…",["The base name and a locale","A file path","A class","A date"],"Then Textos_xx.properties is loaded."],
["i18n","In Textos_es.properties the base name is…",["Textos","es","properties","Textos_es"],"base_language.properties."],
["i18n","Which method reads a value from a bundle?",["getString","getValue","readText","fetch"],"By key."],
["i18n","Which is NOT a DateFormat style?",["TINY","SHORT","LONG","FULL"],"Also MEDIUM."],
["i18n","The FechaHoraNumero example prints…",["Date, time and number formatted for the locale","Only text","Only images","A bundle"],"Using DateFormat and NumberFormat."],
["i18n","<code>NumberFormat.getNumberInstance().format(123456.78)</code> in es_ES gives…",["123.456,78","123,456.78","123456.78","123 456,78"],"The comma separates decimals."],
["i18n","The same call in en_US gives…",["123,456.78","123.456,78","123456,78","123 456.78"],"The comma separates thousands."],
["i18n","Data to separate from the code includes…",["Strings, messages, icons","Domain logic","Algorithms","Compilers"],"Whatever changes per locale."],
["i18n","The source code implements the…",["Domain logic, the same for every country","Texts","Icons","Currency"],"It doesn’t change per locale."],
["i18n","Locale and ResourceBundle live in…",["java.util","java.text","javax.swing","java.net"],"DateFormat and NumberFormat: java.text."],
["i18n","DateFormat and NumberFormat live in…",["java.text","java.util","java.io","java.awt"],"Imported with java.text.*."],["HCI","A form that keeps the data you typed after an error message follows…",["Robustness: you don’t have to retype","Customization","Replacement","Familiarity"],"It lightens the short-term memory load."],["HCI","Showing a “Saved” message after an action gives…",["Immediate notification (synthesis)","Replacement","Customization","Delegation"],"Users see the result of their operations."]];
const xT=(t,q,a,w)=>[t,"tf",q,a,w],xM=(t,q,o,c,w)=>[t,"mu",q,[o,c],w],xF=(t,q,a,w)=>[t,"fi",q,a,w],xN=(t,q,v,tol,u,w)=>[t,"nu",q,[v,tol,u],w],xO=(t,q,i,w)=>[t,"or",q,i,w],xA=(t,q,p,w)=>[t,"ma",q,p,w];
const TX=[
/* ---- Java GUI ---- */
xT("Java GUI","AWT components are drawn with the native widgets of the operating system.",true,"That is why AWT apps look different per OS."),
xT("Java GUI","Swing was published before AWT.",false,"AWT came first; Swing in 1997."),
xT("Java GUI","A container cannot be placed inside another container.",false,"Containers are components too (Composite)."),
xT("Java GUI","Swing can only run on Java 1.2 or newer, never as a library on 1.1.",false,"It works with Java 1.1 as a library."),
xT("Java GUI","In Swing, the developer writes the code that reacts to each event.",true,"Events fire blocks of code implemented as methods."),
xT("Java GUI","Java2D is one of the three JFC libraries.",true,"AWT, Swing and Java2D."),
xT("Java GUI","Absolute layout is the recommended choice for the final version of an app.",false,"It doesn’t adapt to resizing or longer texts."),
xT("Java GUI","In WindowBuilder, the Design and Source tabs show the same window in two ways.",true,"Your clicks write code; code edits update the design."),
xM("Java GUI","Which are part of JFC?",["AWT","Swing","Java2D","JSP","Servlets"],[0,1,2],"JFC = AWT + Swing + Java2D."),
xM("Java GUI","Which are main AWT elements?",["Components","Containers","Events","Layouts","Runtime Look & Feel switching"],[0,1,2,3],"Look & Feel switching is a Swing feature."),
xM("Java GUI","Which are Swing improvements over AWT?",["Tables and trees","Tooltips and borders","Runtime Look & Feel","Native peer widgets","Only Windows support"],[0,1,2],"Swing is pure Java with a homogeneous look."),
xM("Java GUI","Which are layout managers?",["BorderLayout","FlowLayout","GridLayout","JTable","JPanel"],[0,1,2],"JTable is a component, JPanel a container."),
xF("Java GUI","The Swing package is javax.____",["swing"],"javax.swing."),
xF("Java GUI","A container that is also a component follows the ____ pattern.",["composite"],"Part-whole structures."),
xF("Java GUI","Swing was published in the year ____.",["1997"],"To solve AWT’s limits."),
xF("Java GUI","Swing is part of the JDK since version ____.",["1.2","jdk 1.2"],"1.2."),
xF("Java GUI","Swing class names start with the letter ____.",["j"],"JButton, JFrame…"),
xF("Java GUI","JFC = AWT + Swing + ____.",["java2d","java 2d"],"Advanced 2D graphics."),
xF("Java GUI","Complete the line: contentPane.____(btn);",["add"],"Adds a component to the container."),
xO("Java GUI","Order from outermost to innermost:",["JFrame","Content pane (JPanel)","Nested JPanel","JButton"],"The Composite tree."),
xO("Java GUI","Put an image on a button with WindowBuilder:",["Copy the image into a source folder","Select the JButton","Properties ▸ icon ▸ Classpath resource","Read the generated setIcon line in Source"],"The lab trick."),
xA("Java GUI","Match component and purpose:",[["JTable","Tabular data"],["JTree","Hierarchy"],["JSlider","Drag a value"],["JOptionPane","Standard dialogs"]],"Swing components."),
xA("Java GUI","Match layout and arrangement:",[["BorderLayout","Five regions"],["GridLayout","Rows and columns"],["FlowLayout","Left-to-right row"],["Absolute","Fixed coordinates"]],"Layouts."),
xN("Java GUI","How many regions does BorderLayout have?",5,0,"","North, South, East, West, Center."),
xN("Java GUI","How many libraries make up JFC?",3,0,"","AWT, Swing, Java2D."),
/* ---- HCI ---- */
xT("HCI","Prediction, synthesis, familiarity and consistency belong to Flexibility.",false,"They belong to Learnability."),
xT("HCI","More than 70% of development effort goes to the UI.",true,"And about 50% of the code."),
xT("HCI","Undo supports recoverability.",true,"Robustness principle."),
xT("HCI","Usability only concerns colours and typography.",false,"Dialog design, documentation and online help also count."),
xT("HCI","Efficiency measures how complete and accurate goal achievement is.",false,"That is effectiveness."),
xT("HCI","Satisfaction concerns comfort and acceptability of use.",true,"ISO usability."),
xT("HCI","Task advisability means supporting all tasks the way the user understands them.",true,"Robustness."),
xT("HCI","A modal dialog gives the initiative to the user.",false,"It gives it to the system."),
xM("HCI","Learnability principles:",["Prediction","Synthesis","Familiarity","Consistency","Recoverability"],[0,1,2,3],"Recoverability is robustness."),
xM("HCI","Flexibility principles:",["Dialog initiative","Task delegation","Replacement","Customization","Observability"],[0,1,2,3],"Observability is robustness."),
xM("HCI","Robustness principles:",["Observability","Recoverability","Response times","Task advisability","Familiarity"],[0,1,2,3],"Familiarity is learnability."),
xM("HCI","Usability dimensions L, E, S:",["Learnability","Efficiency","Safety","Beauty","Cost"],[0,1,2],"Plus ergonomics and aesthetics as extras."),
xF("HCI","The usability criteria are effectiveness, efficiency and ____.",["satisfaction"],"ISO 9241-11."),
xF("HCI","Greying out unavailable actions supports ____.",["prediction"],"Learnability."),
xF("HCI","Undo supports ____.",["recoverability"],"Robustness."),
xF("HCI","The effort to recover from an action should be proportional to its ____.",["risk","cost"],"Harder to do = harder to undo."),
xF("HCI","Usability is defined for a specified user, goal and context of ____.",["use"],"Context of use."),
xN("HCI","Share of source code taken by the UI (%):",50,0,"%","About 50%."),
xN("HCI","Development effort taken by the UI: more than … %",70,0,"%","Gartner Group."),
xN("HCI","Share of men with colour blindness (%):",8,0,"%","1% of women."),
xN("HCI","Share of women with colour blindness (%):",1,0,"%","8% of men."),
xO("HCI","Order these actions from least to most risky (needs more care):",["Rename a file","Move a file to the trash","Empty the trash","Format a disk"],"Effort proportional to risk."),
xA("HCI","Match example and principle:",[["Spell checker","Task delegation"],["Greyed menu items","Prediction"],["F1 = Help everywhere","Consistency"],["Undo","Recoverability"],["Theme chooser","Customization"]],"Principles in practice."),
xA("HCI","Match need and accessibility measure:",[["Low vision","Larger font"],["Colour blindness","Redundant codes"],["Motor difficulty","Keyboard operation"],["Deaf user","Subtitles"]],"Design for the widest spectrum."),
/* ---- UCD ---- */
xT("UCD","ISO 13407 was updated as ISO 9241-210.",true,"UCD standard."),
xT("UCD","UCD is a single fixed process.",false,"A family of iterative processes."),
xT("UCD","Customers and users are always the same person.",false,"Customers buy, users use."),
xT("UCD","A persona’s name and photo are fictional but its needs must come from real data.",true,"Interviews and ethnographic research."),
xT("UCD","Evaluation is done only at the end of the project.",false,"As soon as possible."),
xT("UCD","Inspection-based evaluation is done by experts.",true,"Simpler, quicker and cheaper."),
xT("UCD","The mental model is what the designer offers.",false,"That’s the conceptual model."),
xM("UCD","The context of use describes:",["Users and stakeholders","Goals and tasks","Environments","Source-code style","Server price"],[0,1,2],"Phase 1."),
xM("UCD","Environments in the context of use:",["Technical","Physical","Social and cultural","Financial","Legal"],[0,1,2],"Hardware, light and noise, work practice."),
xM("UCD","Requirements come from:",["Context of use","Ergonomics and accessibility","Usability objectives","Organisational needs","Compiler flags"],[0,1,2,3],"Then resolve trade-offs."),
xM("UCD","User-based evaluation:",["Usability tests with users","Field or beta testing","Expert heuristic review","Guideline inspection","Code review"],[0,1],"The other two are inspection-based."),
xF("UCD","The first UCD phase is to specify the ____ of use.",["context"],"Phase 1."),
xF("UCD","The model offered by the designer is the ____ model.",["conceptual"],"Conceptual."),
xF("UCD","The user’s understanding of the system is the ____ model.",["mental"],"Mental."),
xF("UCD","The requirements sweet spot: viable, desirable and ____.",["feasible"],"Business, users, technology."),
xF("UCD","Who popularised design as a process with telephones? (surname)",["dreyfuss"],"Henry Dreyfuss."),
xF("UCD","Resolving conflicts between requirements means resolving ____.",["trade-offs","tradeoffs","trade offs"],"Last step of requirements."),
xN("UCD","How many iterative phases does UCD have?",4,0,"","Context, requirements, design, evaluation."),
xN("UCD","Antonio starts with how many euros?",100,0,"€","He sees €100 after registering."),
xN("UCD","Antonio buys 5 chips of €20. How much does he spend?",100,0,"€","5 × 20."),
xO("UCD","Order the UCD cycle:",["Specify the context of use","Specify requirements","Create design solutions","Evaluate the design"],"Then iterate."),
xO("UCD","Order Antonio’s scenario:",["Register and log in","See the €100 balance","Buy 5 chips of €20","Bet on even and on 8","Leave keeping a balance"],"Persona scenario."),
xA("UCD","Match concept and description:",[["Conceptual model","What the designer offers"],["Mental model","What the user understands"],["User interface","What the user sees"]],"Three UCD concepts."),
xA("UCD","Match phase and activity:",[["Context of use","Identify users, tasks, environments"],["Requirements","Resolve trade-offs"],["Design solutions","Prototypes and mock-ups"],["Evaluation","Test with users or experts"]],"The cycle."),
/* ---- Events ---- */
xT("Events","ActionListener has an Adapter class.",false,"It has only one method."),
xT("Events","A listener can be registered on several sources.",true,"Same listener, several registrations."),
xT("Events","Calling e.consume() in keyTyped prevents the character from appearing.",true,"Used for filters."),
xT("Events","The Java event model uses inheritance instead of delegation.",false,"It uses delegation."),
xT("Events","removeXxxListener stops a listener from receiving events.",true,"Unregistering."),
xT("Events","WindowBuilder generates listeners as anonymous inner classes.",true,"Then you fill in the method."),
xM("Events","Which fire an ActionEvent?",["Click a button","Enter in a text field","Choose a menu item","Move the mouse","Close a window"],[0,1,2],"Mouse and window have their own events."),
xM("Events","MouseListener methods:",["mouseClicked","mouseEntered","mouseExited","mousePressed","mouseDragged"],[0,1,2,3],"mouseDragged is in MouseMotionListener."),
xM("Events","FocusListener methods:",["focusGained","focusLost","focusEntered","focusMoved"],[0,1],"Two methods."),
xM("Events","Listeners that have an Adapter:",["KeyListener","MouseListener","WindowListener","ActionListener","ItemListener"],[0,1,2],"Only those with more than one method."),
xF("Events","Java’s event model is called the ____ model.",["delegation"],"Delegation."),
xF("Events","To register a button listener you call ____ActionListener.",["add"],"addActionListener."),
xF("Events","The method that returns the originating component is get____().",["source"],"getSource()."),
xF("Events","The FocusListener method called when leaving a field is focus____.",["lost"],"focusLost."),
xF("Events","In the Observer pattern the event source is the ____.",["subject"],"The listener is the observer."),
xF("Events","All event classes derive from java.util.____.",["eventobject","event object"],"EventObject."),
xN("Events","How many methods does WindowListener have?",7,0,"","Opened, closing, closed, activated, deactivated, iconified, deiconified."),
xN("Events","How many methods does MouseListener have?",5,0,"","Clicked, pressed, released, entered, exited."),
xN("Events","How many methods does KeyListener have?",3,0,"","Pressed, released, typed."),
xO("Events","Order to add handling by code:",["Create the listener class","Implement its method","Create the listener object","Register it with addXxxListener"],"Observer pattern."),
xO("Events","Order of mouse events when clicking a button:",["mouseEntered","mousePressed","mouseReleased","mouseClicked","mouseExited"],"Click = press + release."),
xA("Events","Match listener and event class:",[["ActionListener","ActionEvent"],["ItemListener","ItemEvent"],["TextListener","TextEvent"],["ContainerListener","ContainerEvent"]],"One per kind."),
xA("Events","Match need and method:",[["Reject non-digits","keyTyped + consume"],["Validate when leaving field","focusLost"],["Hover style","mouseEntered"],["Confirm on close","windowClosing"]],"Choose the right handler."),
/* ---- Users ---- */
xT("Users","According to Fitts’ law a farther target takes longer, all else equal.",true,"T grows with D."),
xT("Users","Hick’s law says decision time grows linearly with the number of options.",false,"Logarithmically."),
xT("Users","GOMS predictions are accurate to within about 20%.",true,"A quick engineering tool."),
xT("Users","Habituation is a desirable effect in interface design.",false,"Avoid it, e.g. blinking backgrounds."),
xT("Users","Personas can be statistically validated.",false,"They can’t be validated or falsified."),
xM("Users","Culture-based (local) behaviours:",["Languages","Colour meaning","Reading direction","Typing speed","Movement precision"],[0,1,2],"The others are biological."),
xM("Users","Biology-based (universal) behaviours:",["Typing speed","Movement precision","Learning speed","Reading direction","Colour meaning"],[0,1,2],"The others are cultural."),
xM("Users","Aids for short-term memory:",["Undo and redo","Remember the last data","Clipboard","Hidden menus"],[0,1,2],"Hidden menus force recall."),
xF("Users","In Fitts’ law, A is the target ____.",["size","width","width or height"],"Along the movement."),
xF("Users","The time to choose among n options is given by ____’s law.",["hick","hicks","hick’s","hick's"],"Hick."),
xF("Users","The GOMS operator for deciding what to do next is the ____ operator.",["mental","m"],"≈1.35 s."),
xN("Users","Fitts: D = 15, A = 2.5. T = 0.1·log₂(D/A + 1)",0.28,0.01,"s","log₂(7) ≈ 2.81."),
xN("Users","Hick: choosing among 31 options. T = 0.15·log₂(n+1)",0.75,0.01,"s","log₂(32) = 5."),
xN("Users","Power law: T₁ = 12 s. Time on the 32nd try (a = 0.4)?",3,0.05,"s","32^−0.4 = 0.25."),
xN("Users","GOMS: point, click, home, type 8 characters, then wait for the response.",3.55,0.01,"s","1.1 + 0.2 + 0.4 + 1.6 + 0.25."),
xN("Users","Fastest possible total reaction using the ranges (cognitive + perceptual + motor):",105,0,"ms","25 + 50 + 30."),
xO("Users","Order the Human Processor flow:",["Perceptual","Cognitive","Motor"],"Senses, processing, action."),
xO("Users","Order the memory path:",["Sensory memory","Short-term memory","Long-term memory"],"Attention moves information on."),
xA("Users","Match model and author:",[["Personas","Cooper"],["Human Processor","Card, Moran, Newell"],["Fitts’ law","Paul Fitts"],["Human Information System","Rasmussen"]],"Who proposed what."),
xA("Users","Match colour blindness and type:",[["Protanopia","Red"],["Deuteranopia","Green"],["Tritanopia","Blue"]],"Daltonism."),
/* ---- Design ---- */
xT("Design","A wireframe includes typographic style and colour.",false,"It lacks them on purpose."),
xT("Design","A mockup works, even partially.",false,"Mockups are static; prototypes work."),
xT("Design","Prototypes support usability tests with real users.",true,"And interaction data."),
xT("Design","Card sorting can only be done online.",false,"Post-its work too."),
xT("Design","Style guides are mandatory and standards are optional.",false,"The other way round."),
xT("Design","Standards can cover hardware ergonomics.",true,"E.g. keyboard slope below 25º."),
xT("Design","The W3C produces the developer standards for the web.",true,"Free at w3c.org."),
xT("Design","A mockup is used to demonstrate and test a design to the client.",true,"Adjustments are cheap at this stage."),
xM("Design","Wireframe goals:",["Expected functionality","Location of each element","Connections between views","Colour palette","Final typography"],[0,1,2],"Colour and type are for the mockup."),
xM("Design","A mockup includes:",["Colour palette","Typography","Icons","Working navigation","Source code"],[0,1,2],"It doesn’t work."),
xM("Design","A prototype includes:",["Navigation systems","Colour palette","Iconography","Description of the interaction","A database dump"],[0,1,2,3],"Operational."),
xM("Design","Card sorting helps to:",["Highlight what is most important","Reveal the user’s mental model","Tag categories and navigation","Test server speed"],[0,1,2],"Information architecture."),
xM("Design","Standardisation bodies named in class:",["ISO","ANSI","IEEE","CEN","W3C","FIFA"],[0,1,2,3,4],"FIFA is not one."),
xF("Design","A static graphic representation of the final look is a ____.",["mockup"],"Static."),
xF("Design","The operational version used for usability tests is a ____.",["prototype"],"Works, even partially."),
xF("Design","The technique of letting users group content cards is card ____.",["sorting"],"Open or closed."),
xF("Design","Suggested practices that can be followed or not are style ____.",["guides","guide"],"Standards are mandatory."),
xF("Design","Mandatory rules agreed by an authorised commission are ____.",["standards","standard"],"ISO, ANSI…"),
xN("Design","ISO number of “Ergonomics of human-system interaction”:",9241,0,"","ISO 9241."),
xN("Design","ISO number of “Software ergonomics for World Wide Web user interfaces”:",23973,0,"","ISO 23973."),
xN("Design","The keyboard slope must be smaller than … degrees:",25,0,"º","The standards example."),
xO("Design","Order the design phases:",["Wireframe","Mockup","Prototype"],"Rising fidelity."),
xO("Design","Order of a card-sort session:",["Prepare cards from the content map","Participants group the cards","Participants name the groups (open sort)","Analyse groups to define navigation"],"Open sort."),
xA("Design","Match artefact and trait:",[["Wireframe","Structure and priority"],["Mockup","Static look"],["Prototype","Operational"],["Card sort","Information structure"]],"Design techniques."),
xA("Design","Match committee and full name:",[["ISO","International Organization for Standardization"],["ANSI","American National Standards Institute"],["CEN","Comité Européen de Normalisation"],["W3C","World Wide Web Consortium"]],"Standard bodies."),
/* ---- i18n ---- */
xT("i18n","An internationalized app has language-dependent text hard-coded.",false,"Texts are loaded dynamically."),
xT("i18n","Supporting a new language needs recompiling the code.",false,"Just add a bundle."),
xT("i18n","Each country is a distinct locale even if the language is the same.",true,"Currency and formats differ."),
xT("i18n","Textos_it.properties is all you need to add Italian.",true,"The code is unchanged."),
xT("i18n","In the USA a comma separates decimals.",false,"It separates thousands."),
xT("i18n","Properties files can contain only strings.",true,"key = value."),
xT("i18n","NumberFormat translates texts.",false,"It formats numbers by locale."),
xT("i18n","White means purity in the USA and death in Japan.",true,"Colours carry culture."),
xM("i18n","Locale-specific elements:",["Dates","Currency","Units","Icons and colours","Algorithms"],[0,1,2,3],"Algorithms don’t change."),
xM("i18n","Classes in the Java i18n examples:",["Locale","ResourceBundle","NumberFormat","DateFormat","JFrame"],[0,1,2,3],"JFrame isn’t part of it."),
xM("i18n","Benefits of i18n:",["One version of the code","No recompiling for new languages","Cheaper maintenance","Bigger market","Duplicated code"],[0,1,2,3],"Duplicating code is the wrong way."),
xM("i18n","Linguistic issues when translating:",["Word length","Swapped variables in messages","Order of navigation","Right-to-left text","Compiler version"],[0,1,2,3],"Plus cultural issues."),
xF("i18n","Abbreviation for internationalization:",["i18n"],"18 letters between i and n."),
xF("i18n","Abbreviation for localization:",["l10n"],"10 letters between l and n."),
xF("i18n","The Spanish bundle of base “Textos” is Textos____.properties (suffix)",["_es","es"],"base_language."),
xF("i18n","Complete: ResourceBundle.getBundle(\"Textos\", ____)",["loc","localizacion","locale"],"The Locale object."),
xF("i18n","DateFormat and NumberFormat are in package java.____",["text"],"java.text."),
xF("i18n","Language codes come from ISO ____.",["639-2","639"],"ISO 639-2."),
xF("i18n","Country codes come from ISO ____.",["3166-1","3166"],"ISO 3166-1."),
xN("i18n","How many zeros has 1,000,000,000 (US billion)?",9,0,"","Comma = thousands."),
xN("i18n","Bundles needed for es, en, fr and it (not counting the default):",4,0,"","One per language."),
xO("i18n","Order the Java i18n steps:",["Identify the texts","Create a properties file per locale","Get the Locale","Load the ResourceBundle","Read each string with getString"],"The lab recipe."),
xO("i18n","Bundle lookup from most specific to default:",["Textos_fr_FR.properties","Textos_fr.properties","Textos.properties"],"Falls back step by step."),
xA("i18n","Match country and colour meaning:",[["Japan: white","Death"],["USA: white","Purity"],["China: red","Happiness"],["Egypt: red","Death"]],"Culture."),
xA("i18n","Match class and job:",[["Locale","Language and country"],["ResourceBundle","Texts by key"],["NumberFormat","Numbers by locale"],["DateFormat","Dates by locale"]],"The four Java classes.")
];
TQ.push(
["Support","The documentation of a product is part of its…",["User interface","Source code","Licence","Server"],"So it is considered in the usability tests."],
["Support","Documentation must be considered when designing…",["Usability tests","Compilers","Backups","Servers"],"It is evaluated with the interface."],
["Support","Which is NOT part of the documentation?",["Obfuscated source code","Installation information","Messages","Tutorials"],"Also online help and any other product support."],
["Support","A reminder of the most common actions the user already knows is a…",["Quick reference guide","Manual","Tutorial","Installer"],"Basic documentation."],
["Support","A complete and detailed guide about a tool is a…",["Manual","Quick reference guide","Tutorial","Message"],"Basic documentation."],
["Support","Step-by-step instructions for new users form a…",["Tutorial","Manual","Quick reference guide","Index"],"Especially useful for new users."],
["Support","Which document is used whenever the user finds a problem while doing a task?",["Online help","Manual","Tutorial","Installer"],"Context of the problem."],
["Support","Availability means help must be reachable…",["From every point of interaction without leaving the app","Only from the main menu","Only on a website","Only after installation"],"Help support feature."],
["Support","Precision and detail means help must match…",["The current version of the product","The oldest version","The marketing text","The OS"],"Outdated help is wrong help."],
["Support","We don’t know where the user will ask for help, so help must…",["Cover the whole system","Cover only the main window","Cover only errors","Be very short"],"Precision and detail."],
["Support","Consistency in help means the same…",["Contents, terminology and style","Colours only","Length","Author"],"Every section."],
["Support","Robust help keeps working well even when…",["The application does not work properly","The user is an expert","The text is long","The font changes"],"Robustness."],
["Support","A rigid help shows the same message regardless of…",["The user’s experience","The time of day","The version","The language"],"Flexibility fixes it."],
["Support","Which technique gives help its flexibility?",["Hypertext","Printed manuals","Longer text","Fixed messages"],"Users choose their own path."],
["Support","Not obstructive means help must never…",["Determine the normal use of the application","Have links","Be searchable","Be printable"],"It supports, it does not block."],
["Support","Online help design must consider…",["Audience, topics, contents and structure","Only colours","Only the installer","Only the licence"],"Plus cross references, definitions and context help."],
["Support","Structure of online help includes…",["Cross references, term definitions, context-sensitive help","Only a table of contents","Only images","Only a search box"],"Online help design."],
["Support","Someone who is not used to computing at all is a…",["Novice user","Application novice","Intermediate user","Expert user"],"The most basic audience."],
["Support","Someone with computing knowledge but new to the application is…",["An application novice","A novice user","An expert","An intermediate user"],"Knows computing, not the app."],
["Support","Novice users need help to…",["Learn tasks and term definitions","Check shortcuts","Remember syntax","Skip tutorials"],"In a game: the rules."],
["Support","Intermediate users use help mainly to…",["Remind orders and functions","Learn the terms","Learn computing","Never use help"],"They already know the basics."],
["Support","Expert users use help only for…",["Syntax, accelerators and shortcuts","Rules","Basic terms","Tutorials"],"Broad experience."],
["Support","For a game, novice help should explain…",["The rules and how to play","The shortcuts","The source code","The licence"],"The course example."],
["Support","Which navigation gives a vision of the system’s functionalities and suits novices?",["Sequential navigation","Index","Search","Cross-references"],"Step by step."],
["Support","The table of contents and the index both…",["List every available topic","Hide topics","Show only favourites","Search the text"],"Hierarchical structure."],
["Support","Hypertext in help means…",["Pieces of text that link to other pages","Printed text","Audio only","Video only"],"Cross-references."],
["Support","Reading on screen is about… slower than on paper.",["30%","3%","90%","0%"],"So don’t be excessive."],
["Support","Help text should use…",["Short paragraphs and white space","Long paragraphs","No white space","Dense blocks"],"White space is critical."],
["Support","Concepts in help text are highlighted with…",["Different fonts, sizes and colours","Nothing","Only capitals","Random colours"],"Text highlighting."],
["Support","Consistent design in help means…",["The same colours in similar titles and the same fonts","Different fonts per page","No titles","No colours"],"Consistency."],
["Support","JavaHelp is…",["A Java extension that supports online help development","A database","An IDE","A compiler"],"Platform independent."],
["Support","JavaHelp windows are configured with… and help texts written in…",["XML; HTML","HTML; XML","JSON; XML","CSS; Java"],"XML metadata, HTML content."],
["Support","JavaHelp is…",["Platform independent","Windows only","Linux only","Mac only"],"Java extension."],
["Support","The JavaHelp viewer has…",["A contents panel and a navigation panel","Only a toolbar","A console","A debugger"],"Views: contents, index, search."],
["Support","Which tool renders HelpSet files?",["hsviewer","jhindexer","jhsearch","javac"],"From the command line or Windows."],
["Support","Which tool creates the search database?",["jhindexer","hsviewer","jhsearch","jar"],"It creates JavaHelpSearch."],
["Support","Which tool searches the database created by jhindexer?",["jhsearch","hsviewer","javac","java"],"jhsearch JavaHelpSearch."],
["Support","jhbasic.jar does not support…",["Searches","The index","The table of contents","Maps"],"A subset of jh.jar."],
["Support","Which library contains all JavaHelp classes?",["jhall.jar","jh.jar","jhbasic.jar","jhtools.jar"],"The one you add to your app."],
["Support","Which library contains the tools to build and search the database?",["jhtools.jar","jhall.jar","jh.jar","jhbasic.jar"],"Tools."],
["Support","jh.jar is…",["The standard library with everything the viewer and browsers need","Only the tools","Only maps","Only HTML"],"Includes search."],
["Support","Which two JavaHelp files are mandatory?",["Map and HelpSet","TOC and index","Index and search DB","TOC and map"],"TOC, index and search are optional views."],
["Support","The map file extension is…",[".jhm",".hs",".xml",".html"],"map.jhm."],
["Support","The HelpSet file extension is…",[".hs",".jhm",".xml",".html"],"helpset.hs."],
["Support","The map file…",["Associates identifiers to HTML files","Lists the views","Holds the search DB","Is written in HTML"],"mapID target + url."],
["Support","The only help file directly referenced from the application is the…",["HelpSet","Map","TOC","Index"],"It loads first."],
["Support","The &lt;homeID&gt; element of a HelpSet is…",["The default page shown when none is specified","The title","The search folder","The map file"],"Default topic."],
["Support","The view class for the table of contents is…",["javax.help.TOCView","javax.help.Index","java.net.URL","javax.swing.JTree"],"Declared in the view type."],
["Support","Each mapID has the attributes…",["target and url","text and target","id and name","href and src"],"Identifier and file."],
["Support","In toc.xml each item uses…",["text and target","href and src","id and name","title and url"],"Target is an id from the map."],
["Support","An index item’s target must be defined in…",["The map file","The HelpSet title","The CSS file","The jar"],"The id of the HTML file."],
["Support","jhindexer works…",["Recursively over the folder hierarchy","Only on the first folder","Only on XML","Only on images"],"Every file it finds."],
["Support","The search database folder is called…",["JavaHelpSearch","HelpSearch","jhsearch","SearchDB"],"Six files."],
["Support","Which HelpSet method looks for the HelpSet file?",["findHelpSet","createHelpBroker","enableHelp","getURL"],"HelpSet.findHelpSet(null, path)."],
["Support","Which class manages the rendering of the help in the application?",["HelpBroker","HelpSet","URL","JFrame"],"Created with hs.createHelpBroker()."],
["Support","Which HelpBroker method links F1 to the window?",["enableHelpKey","enableHelpOnButton","enableHelp","findHelpSet"],"With getRootPane()."],
["Support","Which HelpBroker method links the help to a button?",["enableHelpOnButton","enableHelpKey","createHelpBroker","findHelpSet"],"Or a menu item."],
["Support","Which method sets context-sensitive help on a component?",["enableHelp","enableHelpKey","createHelpBroker","findHelpSet"],"One page per component."],
["Support","The URL class is in package…",["java.net","javax.help","java.io","java.util"],"HelpSet and HelpBroker: javax.help."],
["Support","Hypertext is…",["A non-linear way to render information","Linear text only","A video format","A font"],"Pages connected by links."],
["Support","Hypermedia is…",["Hypertext plus multimedia","Printed hypertext","Only video","Only sound"],"Windows help is an example."],
["Support","HTML was designed in 1991 by…",["Tim Berners-Lee","Alan Cooper","Paul Fitts","James Gosling"],"The W3C standardises it."],
["Support","The organisation responsible for HTML standardisation is…",["The W3C","ISO","IEEE","ANSI"],"Latest version in the slides: HTML 5."],
["Support","Which tag makes a link?",["&lt;a href=…&gt;","&lt;link&gt;","&lt;url&gt;","&lt;go&gt;"],"a with the href attribute."],
["Support","The img tag uses the attributes…",["src, width and height","href and alt","url and size","link and style"],"Pixels or percentage."],
["Support","Which tag creates a numbered list?",["&lt;ol&gt;","&lt;ul&gt;","&lt;li&gt; alone","&lt;nl&gt;"],"&lt;ul&gt; is unnumbered."],
["Support","CSS stands for…",["Cascading Style Sheets","Code Style System","Colour Style Sheets","Computer Style Syntax"],"It defines presentation."],
["Support","A CSS rule has…",["Selector, property and value","Tag, link and image","Head, body and footer","Class, id and name"],"selector {property:value;}"],
["Support","CSS can be applied…",["Inline, in the head, or in an external file","Only inline","Only in the body","Only in XML"],"Three ways."],
["Support","Font names with spaces must be written…",["Between quotes","In capitals","In brackets","Without spaces"],"For example \"Times New Roman\"."],
["Support","XML is a…",["Metalanguage","Programming language","Stylesheet","Database"],"You define the tags."],
["Support","Besides the UI, usability tests also evaluate…",["The ease of the installation","Only the code","Only the server","Nothing else"],"Installer and help."],
["Support","Which tool does the course use to create installers?",["InstallAnywhere","Photoshop","Eclipse","Git"],"Installation packages."],
["Support","The Path variable…",["Tells where the most-used applications are, so they run from anywhere","Tells where the JVM looks for classes","Stores the user name","Stores the installer"],"ClassPath is for classes and jars."],
["Support","The ClassPath variable tells…",["The JVM where to look for classes and jars","The OS where to find programs","The browser where to find help","The installer where to install"],"Compile and run."],
["Support","For a class in the default package the classpath points at…",["The folder that contains the class","The jar","The root of the disk","The JDK"],"The slide example."],
["Support","For com.graficos.application located in …\\utilidades\\com\\graficos the classpath is…",["…\\utilidades","…\\utilidades\\com\\graficos","…\\graficos","…\\com"],"The folder that contains the package."],
["Support","For a class inside graphics.jar the classpath is…",["The full path of the jar, including its name","The folder of the jar","The package name","The JDK"],"Include the jar name."],
["Support","Which command shows the environment variables?",["set","path","dir","ver"],"Or the Windows system settings."],
["Support","Several folders in CLASSPATH are separated by…",["A semicolon (Windows)","A comma","A space","A slash"],"set CLASSPATH=C:\\A;C:\\B"],
["Support","<code>set CLASSPATH=C:\\A;%CLASSPATH%</code> does…",["Extend it keeping the previous value","Delete the old value","Set a new Path","Compile"],"%CLASSPATH% inserts the old value."],
["Support","The last installer steps are the target platform and whether to include…",["The JVM","The source code","The tests","The licence text"],"Step 6."],
["Support","The fourth step of building the installer is to specify…",["The class with the main method","The target platform","The classpath","The product name"],"Then the classpath."]
);
TX.push(
xT("Support","Documentation is part of the user interface.",true,"It must be considered in the usability tests."),
xT("Support","Help may be limited to the main window.",false,"It must cover the whole system."),
xT("Support","Reading on screen is 30% faster than on paper.",false,"It is 30% slower."),
xT("Support","Hypertext lets users reach one topic from different pages.",true,"A mesh of linked pages."),
xT("Support","Both the table of contents and the index list every available topic.",true,"Hierarchical structure."),
xT("Support","JavaHelp topics are written in XML.",false,"The topics are HTML; the metadata is XML."),
xT("Support","jhbasic.jar supports searches.",false,"It is the subset without search."),
xT("Support","The HelpSet is the only help file directly referenced by the application.",true,"It loads first."),
xT("Support","The map file is optional.",false,"Map and HelpSet are mandatory."),
xT("Support","The TOC, the index and the search database are optional views.",true,"Map and HelpSet are the mandatory ones."),
xT("Support","A CSS rule has a selector, a property and a value.",true,"selector {property:value;}"),
xT("Support","XML is a language with a fixed set of tags.",false,"It is a metalanguage: you define the tags."),
xT("Support","For a class in a package, the classpath points at the folder that contains the package folder.",true,"Not at the package folder itself."),
xT("Support","For a class in a jar, the classpath points only at the folder containing the jar.",false,"It must include the jar name."),
xT("Support","HTML was designed by Tim Berners-Lee in 1991.",true,"Standardised by the W3C."),
xM("Support","Basic documentation:",["Quick reference guide","Online help","Manual","Tutorial","Source code"],[0,1,2,3],"Source code is not documentation."),
xM("Support","Help support features:",["Availability","Precision and detail","Consistency","Robustness","Rigidity"],[0,1,2,3],"Rigidity is what flexibility avoids."),
xM("Support","Elements of the help structure:",["Table of contents","Index","Cross references","Search","Compilation"],[0,1,2,3],"Hierarchical, sequential, hypertext and search."),
xM("Support","JavaHelp tools:",["hsviewer","jhindexer","jhsearch","javac","jar"],[0,1,2],"The viewer, the indexer and the searcher."),
xM("Support","Files in a JavaHelp help folder:",["helpset.hs","map.jhm","toc.xml","index.xml","Main.java"],[0,1,2,3],"Plus the HTML sources and JavaHelpSearch."),
xM("Support","HelpBroker methods:",["enableHelpKey","enableHelpOnButton","enableHelp","findHelpSet","createHelpBroker"],[0,1,2],"The last two belong to HelpSet."),
xF("Support","JavaHelp topics are written in ____.",["html"],"Metadata files are XML."),
xF("Support","The map file extension is ____.",["jhm",".jhm"],"map.jhm."),
xF("Support","The HelpSet file extension is ____.",["hs",".hs"],"helpset.hs."),
xF("Support","The tool that creates the search database is ____.",["jhindexer"],"It creates JavaHelpSearch."),
xF("Support","The tool that renders a HelpSet is ____.",["hsviewer"],"From the command line."),
xF("Support","The library with all JavaHelp classes is ____.jar",["jhall"],"Add it to the application."),
xF("Support","The default page of a HelpSet is given by the ____ element.",["homeid","&lt;homeid&gt;"],"&lt;homeID&gt;."),
xF("Support","HelpSet.____HelpSet(null, \"Help/Help.hs\") looks for the file.",["find"],"findHelpSet."),
xF("Support","The folder created by jhindexer is called ____.",["javahelpsearch"],"Six files."),
xF("Support","XML is a ____ because you define the tags.",["metalanguage","meta language","meta-language"],"Not a specific language."),
xF("Support","CSS stands for Cascading Style ____.",["sheets"],"Presentation."),
xF("Support","The tag for a link is &lt;____ href=\"…\"&gt;.",["a"],"Anchor."),
xF("Support","The environment variable that tells the JVM where to find classes is ____.",["classpath"],"Also jars."),
xN("Support","How many levels of headings has HTML?",6,0,"","h1 to h6."),
xN("Support","How many files make up the JavaHelp search database?",6,0,"","In JavaHelpSearch."),
xN("Support","How many steps are there to create JavaHelp support (HTML to search DB)?",6,0,"","HTML, map, helpset, TOC, index, search."),
xN("Support","How many steps embed the help in the application (jhall.jar to context help)?",7,0,"","jar, imports, HelpSet, HelpBroker, F1, button, context."),
xN("Support","Reading on screen is slower than on paper by (%):",30,0,"%","Keep help short."),
xO("Support","Create JavaHelp support:",["Create the HTML files","Create the Map file","Create the HelpSet file","Create the table of contents","Create the Index file","Create the search database"],"Map and HelpSet are mandatory."),
xO("Support","Embed the help in the application:",["Add jhall.jar","Import javax.help and java.net","Find the HelpSet and create the object","Create the HelpBroker","Enable the F1 key","Link a button or menu","Associate context-sensitive help"],"The seven steps."),
xO("Support","HTML document skeleton, outside to inside:",["DOCTYPE","html","head with title","body"],"Basic structure."),
xO("Support","Installer steps:",["Choose the installer directory","Name the product, installer and application","Add the files","Specify the main class","Specify the classpath","Choose platform and JVM"],"InstallAnywhere."),
xO("Support","User levels from least to most experience:",["Novice user","Application novice","Intermediate user","Expert user"],"Each needs different help."),
xA("Support","Match document and purpose:",[["Quick reference guide","Reminder of common actions"],["Online help","Solve a problem during a task"],["Manual","Complete and detailed guide"],["Tutorial","Step by step for new users"]],"Basic documentation."),
xA("Support","Match library and content:",[["jh.jar","Everything for viewer and browsers"],["jhbasic.jar","No search support"],["jhtools.jar","Tools to build and search"],["jhall.jar","All JavaHelp classes"]],"The four libraries."),
xA("Support","Match user level and need:",[["Novice","Learn tasks and terms"],["Intermediate","Remind functions"],["Expert","Shortcuts and syntax"]],"Audience."),
xA("Support","Match classpath case and value:",[["Default package","Folder of the class"],["Package","Folder containing the package"],["Jar","Full path with the jar name"]],"ClassPath."),
xA("Support","Match file and role:",[["Map","Ids to HTML files"],["HelpSet","Entry point of the help"],["TOC","Structure of the contents"],["Index","Keywords to topics"]],"JavaHelp files.")
);

const KL={mc:"Multiple choice",tf:"True / False",mu:"Select all that apply",fi:"Fill the blank",nu:"Calculation",or:"Ordering",ma:"Matching"};
V.test={html:`<h2>📝 Test mode</h2><p class="mut">15 questions from all topics, exam scoring. Beyond multiple choice: true/false, select-all, fill-in, calculations, ordering and matching.</p><div id="tq"></div>`,
init(){const SH=a=>[...a].sort(()=>Math.random()-.5),TOP=[...new Set(TQ.map(q=>q[0]))],gr=(r,w,n)=>Math.max(0,(4*r-w)/(4*n)*10),fm=g=>g.toFixed(2).replace(".",","),
nm=x=>String(x).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9.,%+*\/ -]/g," ").replace(/\s+/g," ").trim();
let S={ph:"start",mode:"exam",tops:[],adv:0,n:15,tl:0,src:"all",msg:""};
const LSK="hci_progress_v1";let mem={h:[],st:{},mis:[]};try{const v=JSON.parse(localStorage.getItem(LSK));if(v)mem=Object.assign(mem,v)}catch(e){}
const sv=()=>{try{localStorage.setItem(LSK,JSON.stringify(mem))}catch(e){}},kq=q=>q.length==4?q[1]:q[2],tmf=ms=>{const t=Math.max(0,Math.round(ms/1000));return Math.floor(t/60)+":"+String(t%60).padStart(2,"0")};
const save=(r,w,n,g,by)=>{mem.h.push({d:Date.now(),g:+g.toFixed(2),r,w,n,m:S.mode});mem.h=mem.h.slice(-30);for(const[k,v]of Object.entries(by)){const z=mem.st[k]=mem.st[k]||[0,0];z[0]+=v[0];z[1]+=v[1]}S.qs.forEach(q=>{const i=mem.mis.indexOf(q.q);if(ok(q)){if(i>=0)mem.mis.splice(i,1)}else if(i<0)mem.mis.push(q.q)});sv()};
const prog=()=>{const h=mem.h;if(!h.length)return'<div class="card"><h3>📈 Your progress</h3><div class="mut">Finish a test and your scores, weak topics and mistakes are saved here, in this browser.</div></div>';const avg=h.reduce((a,x)=>a+x.g,0)/h.length,best=Math.max(...h.map(x=>x.g));return`<div class="card"><h3>📈 Your progress</h3><div class="row"><span class="chip">🧪 ${h.length} tests</span><span class="chip">Ø ${fm(avg)}</span><span class="chip">🏆 ${fm(best)}</span><span class="chip">🔁 ${mem.mis.length} to review</span></div><div class="row" style="align-items:flex-end;height:54px">${h.slice(-15).map(x=>`<div title="${fm(x.g)}" style="flex:1;height:${Math.max(4,x.g*5)}px;background:${x.g>=5?"var(--ok)":"var(--bad)"};border-radius:3px"></div>`).join("")}</div>${Object.entries(mem.st).map(([k,v])=>`<div class="row"><span style="width:90px">${k}</span><div style="flex:1;height:10px;background:var(--bd);border-radius:6px"><div style="width:${v[0]/v[1]*100}%;height:100%;background:${v[0]/v[1]<.5?"var(--bad)":"var(--ok)"};border-radius:6px"></div></div><b>${Math.round(v[0]/v[1]*100)}%</b></div>`).join("")}<button class="chip" data-a="reset">🗑️ Reset progress</button></div>`};
const mk=q=>{if(q.length==4)return{t:q[0],k:"mc",q:q[1],o:SH(q[2].map((t,i)=>[t,i==0])),why:q[3],a:null};const[t,k,x,d,w]=q,o={t,k,q:x,d,why:w,a:null};if(k=="mu")o.o=d[0];if(k=="or")o.o=SH(d.map((v,i)=>[v,i]));if(k=="ma")o.r=SH(d.map((p,i)=>[p[1],i]));return o};
const an=q=>{const a=q.a;if(a==null)return false;if(q.k=="mu"||q.k=="or")return a.length>0;if(q.k=="fi"||q.k=="nu")return String(a).trim()!="";if(q.k=="ma")return Object.keys(a).length>0;return true};
const ok=q=>{const a=q.a;if(!an(q))return false;switch(q.k){case"mc":return q.o[a][1];case"tf":return a===q.d;case"mu":return JSON.stringify([...a].sort())==JSON.stringify([...q.d[1]].sort());case"fi":return q.d.some(s=>nm(s)==nm(a));case"nu":{const v=parseFloat(String(a).replace(",","."));return !isNaN(v)&&Math.abs(v-q.d[0])<=q.d[1]}case"or":return a.length==q.d.length&&a.every((x,i)=>x==i);case"ma":return q.d.every((p,i)=>a[i]===i)}};
const ua=q=>{const a=q.a;if(!an(q))return"blank";switch(q.k){case"mc":return q.o[a][0];case"tf":return a?"True":"False";case"mu":return a.map(i=>q.o[i]).join(" · ");case"fi":case"nu":return a;case"or":return a.map(i=>q.d[i]).join(" → ");case"ma":return q.d.map((p,i)=>p[0]+" → "+(a[i]!=null?q.d[a[i]][1]:"?")).join("; ")}};
const ca=q=>{switch(q.k){case"mc":return q.o.find(x=>x[1])[0];case"tf":return q.d?"True":"False";case"mu":return q.d[1].map(i=>q.o[i]).join(" · ");case"fi":return q.d[0];case"nu":return q.d[0]+(q.d[2]?" "+q.d[2]:"");case"or":return q.d.join(" → ");case"ma":return q.d.map(p=>p[0]+" → "+p[1]).join("; ")}};
const pool=()=>{const f=q=>(!S.tops.length||S.tops.includes(q[0]))&&(S.src=="all"||mem.mis.includes(kq(q)));return[TQ.filter(f),TX.filter(f)]};
const start=()=>{const[m,x]=pool(),N=S.n;let l;if(S.src=="mis")l=SH(m.concat(x)).slice(0,N);else if(S.adv)l=SH(x).slice(0,N);else{const nx=Math.min(x.length,Math.round(N*.4));l=SH(x).slice(0,nx).concat(SH(m).slice(0,N-nx));if(l.length<N)l=l.concat(SH(x).slice(nx,nx+N-l.length))}
if(!l.length){S.msg="No questions to review here yet. Take a test first.";R();return}
S.qs=SH(l).map(mk);S.i=0;S.cf=0;S.mis=0;S.saved=0;S.t0=Date.now();S.end=S.mode=="exam"&&S.tl?Date.now()+S.tl*60000:0;S.ph="run";clearInterval(S.iv);
if(S.end)S.iv=setInterval(()=>{const e=$("#tm");if(!e||S.ph!="run"){clearInterval(S.iv);return}const left=S.end-Date.now();if(left<=0){clearInterval(S.iv);S.ph="res";R();return}e.textContent="⏱ "+tmf(left)},1000);R()};
const calc=()=>{const r=+$("#cr").value,w=Math.min(+$("#cw").value,15-r);$("#crv").textContent=r;$("#cwv").textContent=w;$("#co").innerHTML=`4×${r} − ${w} = <b>${4*r-w} pts</b> → ${4*r-w}/60×10 = <b>${fm(gr(r,w,15))}</b>`};
const body=(q,lk)=>{const a=q.a,cl=(on,g,b)=>`b o${on?" on":""}${lk&&g?" ok2":""}${lk&&b?" no2":""}`;switch(q.k){
case"mc":return q.o.map((o,k)=>`<button class="${cl(a==k&&!lk,o[1],a==k&&!o[1])}" data-k="${k}">${"ABCD"[k]} · ${o[0]}</button>`).join("");
case"tf":return[true,false].map(v=>`<button class="${cl(a===v&&!lk,v===q.d,a===v&&v!==q.d)}" data-k="${v}">${v?"✔ True":"✘ False"}</button>`).join("");
case"mu":return'<div class="mut">Select all that apply</div>'+q.o.map((o,k)=>{const s=(a||[]).includes(k);return`<button class="${cl(s&&!lk,lk&&q.d[1].includes(k),lk&&s&&!q.d[1].includes(k))}" data-k="${k}">${s?"☑":"☐"} ${o}</button>`}).join("");
case"fi":case"nu":return`<input class="ti" id="ti" value="${a==null?"":a}" placeholder="${q.k=="nu"?"number"+(q.d[2]?" ("+q.d[2]+")":""):"your answer"}"${lk?" disabled":""}>`;
case"or":return`<div class="mut">Tap the items in the right order</div><div class="row">${q.o.map(([t,i])=>`<button class="chip${(a||[]).includes(i)?" ans":""}" data-k="${i}">${t}</button>`).join("")}</div><div class="say">${(a||[]).map((i,n)=>`${n+1}. ${q.d[i]}`).join("<br>")||"…"}</div>${lk?"":'<button class="b" data-a="rst">↺ Reset</button>'}`;
case"ma":return q.d.map((p,i)=>`<div class="row" style="margin:8px 0"><b style="flex:1">${p[0]}</b><select class="ti" data-s="${i}" style="flex:1;width:auto"${lk?" disabled":""}><option value="">—</option>${q.r.map(([t,j])=>`<option value="${j}"${a&&a[i]===j?" selected":""}>${t}</option>`).join("")}</select></div>`).join("")}};
function R(){const T=$("#tq");if(S.ph!="run")clearInterval(S.iv);
if(S.ph=="start"){const[m,x]=pool(),cnt=t=>(S.adv?0:TQ.filter(q=>t=="All"||q[0]==t).length)+TX.filter(q=>t=="All"||q[0]==t).length;
const mg=S.msg||"";S.msg="";T.innerHTML=(mg?`<div class="say">${mg}</div>`:"")+`<div class="card"><h3>Mode</h3><div class="row"><button class="chip${S.mode=="exam"?" on":""}" data-m="exam">📝 Exam (feedback at the end)</button><button class="chip${S.mode=="prac"?" on":""}" data-m="prac">📚 Practice (feedback now)</button></div><h3>Questions</h3><div class="row"><button class="chip${S.adv?"":" on"}" data-v="0">🎲 Mixed (about 40% advanced)</button><button class="chip${S.adv?" on":""}" data-v="1">🧠 Advanced only</button></div><h3>Length</h3><div class="row"><button class="chip${S.n==15?" on":""}" data-n="15">15 (exam)</button><button class="chip${S.n==30?" on":""}" data-n="30">30 (final)</button></div><h3>Timer <span class="mut">exam mode</span></h3><div class="row">${[[0,"Off"],[15,"15 min"],[30,"30 min"]].map(([v,t])=>`<button class="chip${S.tl==v?" on":""}" data-tl="${v}">⏱ ${t}</button>`).join("")}</div><h3>Source</h3><div class="row"><button class="chip${S.src=="all"?" on":""}" data-src="all">All questions</button><button class="chip${S.src=="mis"?" on":""}" data-src="mis">🔁 My mistakes · ${mem.mis.length}</button></div><h3>Units <span class="mut">tap one or several</span></h3><div class="row">${["All",...TOP].map(t=>`<button class="chip${(t=="All"?!S.tops.length:S.tops.includes(t))?" on":""}" data-t="${t}">${t=="All"?"🎲 All units":t} · ${cnt(t)}</button>`).join("")}</div><div class="mut">${S.adv?x.length:m.length+x.length} questions available in your selection</div>
<div class="say"><b>Scoring:</b> right <b>+4</b> · wrong <b>−1</b> · blank <b>0</b> · max ${4*S.n} pts · grade = points ÷ ${4*S.n} × 10. Every question type scores the same; multi-answer, ordering and matching need to be fully right.<br><span class="mut">Deduced from 10 right + 5 wrong = 35 pts = 5,83. Blank = 0 is assumed.</span></div><button class="b p" data-a="go">▶ Start</button></div>
<div class="card"><h3>🧮 Grade calculator</h3><label class="row">✔ Right ${SL("cr",0,15,10)} <b id="crv"></b></label><label class="row">✘ Wrong ${SL("cw",0,15,5)} <b id="cwv"></b></label><div class="say" id="co"></div><div class="mut">Assuming 4 options, a blind guess is worth +0.25 on average (¼·4 − ¾·1): answer when you can discard an option.</div></div>`+prog();calc();return}
const n=S.qs.length;
if(S.ph=="run"){const q=S.qs[S.i],pr=S.mode=="prac",lk=pr&&q.chk;
T.innerHTML=`<div class="card"><div class="row">${S.qs.map((x,i)=>`<button class="chip${i==S.i?" on":""}${an(x)?" ans":""}" data-j="${i}">${i+1}</button>`).join("")}</div>
<h3>Q${S.i+1}/${n} <span class="mut">${q.t} · ${KL[q.k]}</span> ${S.end?`<span class="chip" id="tm">⏱ ${tmf(S.end-Date.now())}</span>`:""}</h3><div style="font-weight:600;margin-bottom:6px">${q.q}</div>${body(q,lk)}
${lk?`<div class="say">${ok(q)?'<span class="ok">✔ Correct +4</span>':'<span class="no">✘ −1</span>'} ${q.why}<br><span class="mut">Answer: ${ca(q)}</span></div>`:""}
<div class="row"><button class="b" data-a="prev"${S.i?"":" disabled"}>⬅</button>${pr&&!lk?'<button class="b" data-a="chk">✔ Check</button>':""}<button class="b" data-a="blank">○ Leave blank</button><button class="b" data-a="next"${S.i<n-1?"":" disabled"}>Next ➜</button><button class="b p" data-a="fin">🏁 Finish</button></div>${S.cf?`<div class="say">${S.qs.filter(x=>!an(x)).length} unanswered (blank = 0). Press Finish again to submit.</div>`:""}</div>`;return}
const r=S.qs.filter(q=>an(q)&&ok(q)).length,w=S.qs.filter(q=>an(q)&&!ok(q)).length,g=gr(r,w,n),by={};
S.qs.forEach(q=>{const b=by[q.t]=by[q.t]||[0,0];b[1]++;if(ok(q))b[0]++});
if(!S.saved){S.saved=1;S.used=Date.now()-S.t0;save(r,w,n,g,by)}
const weak=Object.entries(by).filter(([k,v])=>v[0]/v[1]<.5).map(x=>x[0]);
T.innerHTML=`<div class="card" style="text-align:center"><div class="big" style="font-size:56px;font-weight:800;color:${g>=5?"var(--ok)":"var(--bad)"}">${fm(g)}</div><div>${g>=5?"✅ Pass":"❌ Not yet"} · <b>${Math.max(0,4*r-w)}</b>/${4*n} pts</div><div class="row" style="justify-content:center"><span class="chip">✔ ${r} right</span><span class="chip">✘ ${w} wrong</span><span class="chip">○ ${n-r-w} blank</span></div><div class="mut">4×${r} − ${w} = ${4*r-w} → ${4*r-w}/${4*n}×10 · ⏱ ${tmf(S.used)}</div></div>
<div class="card"><h3>By topic</h3>${Object.entries(by).map(([k,v])=>`<div class="row"><span style="width:90px">${k}</span><div style="flex:1;height:10px;background:var(--bd);border-radius:6px"><div style="width:${v[0]/v[1]*100}%;height:100%;background:var(--ok);border-radius:6px"></div></div><b>${v[0]}/${v[1]}</b></div>`).join("")}${weak.length?`<div class="say">📚 Review: <b>${weak.join(", ")}</b></div>`:'<div class="say">🎯 No weak topic. Nice!</div>'}</div>
<div class="row"><button class="b p" data-a="again">🔄 New test</button><button class="b" data-a="retry">🔁 Retry my mistakes</button><button class="chip${S.mis?" on":""}" data-a="mis">Only mistakes</button></div>
${S.qs.map((q,i)=>({q,i})).filter(x=>!S.mis||!ok(x.q)).map(({q,i})=>`<div class="card"><b>${i+1}. ${q.q}</b> <span class="mut">${q.t} · ${KL[q.k]}</span><div class="${ok(q)?"ok":an(q)?"no":"mut"}">${ok(q)?"✔":an(q)?"✘":"○"} You: ${ua(q)}</div>${ok(q)?"":`<div class="ok">✔ Answer: ${ca(q)}</div>`}<div class="say">${q.why}</div></div>`).join("")}`}
const T=$("#tq");
T.oninput=e=>{if(/^c[rw]$/.test(e.target.id)){calc();return}if(e.target.id=="ti"){const q=S.qs[S.i];q.a=e.target.value.trim()?e.target.value:null;const c=T.querySelector(`[data-j="${S.i}"]`);if(c)c.classList.toggle("ans",an(q))}};
T.onchange=e=>{const s=e.target.dataset.s;if(s==null)return;const q=S.qs[S.i];q.a=q.a||{};if(e.target.value==="")delete q.a[s];else q.a[s]=+e.target.value;if(!Object.keys(q.a).length)q.a=null;const c=T.querySelector(`[data-j="${S.i}"]`);if(c)c.classList.toggle("ans",an(q))};
T.onclick=e=>{const b=e.target.closest("[data-m],[data-t],[data-v],[data-n],[data-tl],[data-src],[data-j],[data-k],[data-a]");if(!b)return;const d=b.dataset,q=S.qs&&S.qs[S.i],lk=q&&S.mode=="prac"&&q.chk;
if(d.m){S.mode=d.m;R()}else if(d.v){S.adv=+d.v;R()}else if(d.n){S.n=+d.n;R()}else if(d.tl!=null){S.tl=+d.tl;R()}else if(d.src){S.src=d.src;R()}else if(d.t){if(d.t=="All")S.tops=[];else S.tops=S.tops.includes(d.t)?S.tops.filter(z=>z!=d.t):[...S.tops,d.t];if(S.tops.length==TOP.length)S.tops=[];R()}else if(d.j!=null){S.i=+d.j;R()}
else if(d.k!=null){if(lk)return;const k=q.k;
if(k=="mc"){q.a=q.a==+d.k&&S.mode=="exam"?null:+d.k;if(S.mode=="prac")q.chk=1}
else if(k=="tf"){const v=d.k=="true";q.a=q.a===v&&S.mode=="exam"?null:v;if(S.mode=="prac")q.chk=1}
else if(k=="mu"){const a=q.a||[],i=+d.k;q.a=a.includes(i)?a.filter(x=>x!=i):[...a,i];if(!q.a.length)q.a=null}
else if(k=="or"){const a=q.a||[],i=+d.k;if(!a.includes(i))q.a=[...a,i]}
R()}
else if(d.a=="go")start();else if(d.a=="prev"){S.i--;R()}else if(d.a=="next"){S.i++;R()}
else if(d.a=="rst"){q.a=null;R()}else if(d.a=="chk"){if(an(q))q.chk=1;R()}
else if(d.a=="blank"){if(!lk){q.a=null;q.chk=0}R()}
else if(d.a=="fin"){if(S.qs.some(x=>!an(x))&&!S.cf){S.cf=1;R()}else{S.ph="res";R()}}
else if(d.a=="again"){S.ph="start";R()}else if(d.a=="reset"){mem={h:[],st:{},mis:[]};sv();R()}else if(d.a=="retry"){S.src="mis";S.tops=[];S.adv=0;start()}else if(d.a=="mis"){S.mis^=1;R()}};
R()}};

/* ---------- CHEAT SHEET ---------- */
const TB=(h,r)=>`<div style="overflow-x:auto"><table class="cst"><tr>${h.map(x=>`<th>${x}</th>`).join("")}</tr>${r.map(x=>`<tr>${x.map(c=>`<td>${c}</td>`).join("")}</tr>`).join("")}</table></div>`;
const LR=r=>r.map(x=>`<div style="padding:7px 0;border-bottom:1px solid var(--bd)"><b>${x[0]}</b> <span class="mut">▸ ${x[1]} · ${x[3]=="–"?"no adapter":x[3]}</span><br><code>${x[2]}</code></div>`).join("");
const CHS=[
["Java GUI","JFC, AWT and Swing",TB(["","AWT","Swing"],[["Look","Native OS widgets","Pure Java, same everywhere"],["Published","First library","1997, JDK 1.2 (works as a library on 1.1)"],["Extras","Components, containers, events, layouts","Tables, trees, sliders, tooltips, borders, runtime Look &amp; Feel"],["Package","java.awt, java.awt.event","javax.swing, javax.swing.event"]])+"<p><b>JFC</b> = AWT + Swing + Java2D. Nesting: JFrame ▸ content pane (JPanel) ▸ components. A container is also a component (Composite).</p>"],
["Java GUI","Layouts",TB(["Layout","Arrangement"],[["BorderLayout","North, South, East, West, Center (JFrame default)"],["FlowLayout","Left to right row (JPanel default)"],["GridLayout","Rows and columns"],["CardLayout","Stack of panels, one visible"],["Absolute","Fixed x, y: only for sketches"]])],
["HCI","Usability",`<p><b>ISO 9241:</b> specified users achieve specified goals in a specified <b>context of use</b> with <b>effectiveness</b> (complete, exact), <b>efficiency</b> (resources) and <b>satisfaction</b> (comfort, acceptance).</p><p>Dimensions: <b>L</b>earnability, <b>E</b>fficiency, <b>S</b>afety (+ ergonomics, aesthetics). UI ≈ 50% of code, &gt; 70% of effort.</p>`],
["HCI","The principles",TB(["Group","Principles"],[["Learnability","Prediction, synthesis, familiarity, consistency"],["Flexibility","Dialog initiative, task delegation, replacement, customization"],["Robustness","Observability, recoverability, response times, task advisability"],["Accessibility","Usable by anyone, any device, any context: font size, redundant codes, keyboard, subtitles"]])],
["UCD","Cycle and models",`<p><b>4 phases:</b> 1 Context of use ▸ 2 Requirements ▸ 3 Design solutions ▸ 4 Evaluation ▸ iterate.</p><p><b>Models:</b> conceptual (designer) · user interface (what is seen) · mental (user).</p><p><b>Sweet spot:</b> viable (business) + desirable (users) + feasible (technology).</p><p><b>Context:</b> users and stakeholders, goals and tasks, environments (technical, physical, social and cultural).</p><p><b>Evaluation:</b> user-based (tests, beta) vs inspection-based (experts).</p>`],
["Events","Listeners, methods, adapters",LR([["ActionListener","ActionEvent","actionPerformed","–"],["ItemListener","ItemEvent","itemStateChanged","–"],["TextListener","TextEvent","textValueChanged","–"],["FocusListener","FocusEvent","focusGained, focusLost","FocusAdapter"],["KeyListener","KeyEvent","keyPressed, keyReleased, keyTyped","KeyAdapter"],["MouseListener","MouseEvent","mouseClicked, mousePressed, mouseReleased, mouseEntered, mouseExited","MouseAdapter"],["MouseMotionListener","MouseEvent","mouseDragged, mouseMoved","MouseMotionAdapter"],["WindowListener","WindowEvent","windowOpened, windowClosing, windowClosed, windowIconified, windowDeiconified, windowActivated, windowDeactivated","WindowAdapter"],["ComponentListener","ComponentEvent","componentHidden, componentMoved, componentResized, componentShown","ComponentAdapter"],["ContainerListener","ContainerEvent","componentAdded, componentRemoved","ContainerAdapter"]])],
["Events","Recipe",`<p><b>Delegation:</b> source ▸ event object ▸ listener. Observer pattern: source = subject, listener = observer.</p><p>1 Write the listener (inner class, or external class with a reference to the window). 2 Implement the method. 3 Create the object. 4 <code>source.addXxxListener(l)</code>. Stop with <code>removeXxxListener</code>. Use <code>e.getSource()</code> to share one listener. <code>e.consume()</code> stops a key.</p>`],
["Users","Laws and formulas",TB(["Law","Formula","Constant"],[["Fitts","T = Im·log₂(D/A + 1)","Im ≈ 100 ms [70–120]"],["Hick","T = Ic·log₂(n + 1)","Ic ≈ 150 ms/bit"],["Power law","Tₙ = T₁·n<sup>−a</sup>","a ≈ 0.4 [0.2–0.6]"]])+"<p>Fitts: D distance, A target size along the movement. Hick: n choices.</p>"],
["Users","Human Processor numbers",TB(["Item","Average [range]"],[["Perceptual","100 ms [50–200]"],["Cognitive","70 ms [25–170]"],["Motor","70 ms [30–100]"],["Total reaction","240 ms [105–470]"],["Visual memory","≈200 ms [70–1000], ≈17 chars"],["Audio memory","≈1500 ms [900–3500], ≈5 chars"],["Short-term memory","7 ± 2 items, fast"],["Long-term memory","Unlimited, slow ▸ use recognition"]])],
["Users","GOMS / KLM operators",TB(["Op","Meaning","Time"],[["K","Key / click","0.2 s"],["H","Homing (hands between devices)","0.4 s"],["P","Pointing","1.1 s (or 0.1·log₂(2D/S+1))"],["M","Mental","1.35 s (or 0.15·log₂(n+1))"],["D","Drawing","0.9·n + 0.16·length"],["R","System response","0.25 s"]])+"<p>Error ≈ 20%. Assumes experts without mistakes.</p>"],
["Users","Design rules from the models",`<p><b>Colour:</b> avoid red-green, blue-yellow, green-blue, red-blue · no bright big areas · redundant codes (8% of men, 1% of women). <b>Text:</b> font ≥ 11, proportional spacing, no ALL CAPS.</p><p><b>STM:</b> undo/redo, remember last data, clipboard, chunk. <b>LTM:</b> recognition, shortcuts next to options, lists, tooltips, default state.</p><p><b>Personas</b> (Cooper 1999): from interviews and ethnography; no way to validate them.</p>`],
["Design","Phases",TB(["","Shows","Works?"],[["Wireframe","Structure, priority, behaviour, links between views; no colour or type","No"],["Mockup","Look: palette, typography, icons; a style guide can come from it","No (static)"],["Prototype","Navigation, interaction; used for usability tests","Yes, even partially"]])+"<p>Test with users at every stage.</p>"],
["Design","Card sorting, standards, style guides",`<p><b>Card sorting:</b> users group content cards (open: they name groups; closed: names given) ▸ mental model, categories, navigation.</p><p><b>Principles</b> (abstract) ▸ <b>standards</b> (mandatory, committees: ISO 9241, ISO 23973, ANSI, IEEE, CEN, W3C) ▸ <b>style guides</b> (suggested, ensure consistency; commercial or corporate; Java Look &amp; Feel Guidelines).</p>`],
["i18n","Concepts and Java steps",`<p><b>i18n:</b> code adaptable without engineering changes; texts not hard-coded. <b>l10n:</b> adapt to a locale (texts, dates, numbers, currency, units, icons, colours, addresses).</p><p><b>Steps:</b> 1 find the texts ▸ 2 Textos_xx.properties per locale ▸ 3 <code>Locale.getDefault(Locale.Category.FORMAT)</code> ▸ 4 <code>ResourceBundle.getBundle("Textos", loc)</code> ▸ 5 <code>getString(key)</code>. No match ▸ Textos.properties.</p><p>Dates and numbers: <code>DateFormat</code>, <code>NumberFormat</code> (java.text). Locale and ResourceBundle: java.util. Codes: ISO 639-2 (language), ISO 3166-1 (country).</p>`],
["i18n","Culture examples",TB(["Element","Examples"],[["Number","US 1,234.56 · Europe 1.234,56"],["Date","1985-04-23 Sweden · 23/4/85 Denmark"],["Colours","White: purity (USA), death (Japan) · Red: stop (West), happiness (China), death (Egypt)"],["Icons","✓ means wrong in Japan · hand gestures offensive in Greece and Brazil"],["Text","Longer words (German), swapped variables, right-to-left, Greek “;” question mark"]])],
["Test","Exam scoring",`<p>Right <b>+4</b> · wrong <b>−1</b> · blank <b>0</b>. Grade = points ÷ (4 × questions) × 10. Example: 10 right + 5 wrong = 35 pts = <b>5,83</b>. With 4 options a blind guess is worth +0.25: answer if you can discard one.</p>`]];
V.cs={html:`<h2>📋 Cheat sheet</h2><p class="mut">Everything to memorise, on one page. Search or filter by unit.</p><input class="ti" id="csq" placeholder="search… (e.g. Fitts, focus, locale)"><div class="row" id="csu"></div><div id="csl"></div>`,
init(){let u="All";const U=["All",...new Set(CHS.map(x=>x[0]))];$("#csu").innerHTML=U.map(x=>`<button class="chip${x==u?" on":""}" data-u="${x}">${x}</button>`).join("");
const r=()=>{const q=$("#csq").value.toLowerCase();$("#csl").innerHTML=CHS.filter(x=>(u=="All"||x[0]==u)&&(!q||(x[1]+x[2]).toLowerCase().includes(q))).map(x=>`<div class="card cs"><h3>${x[1]} <span class="mut">${x[0]}</span></h3>${x[2]}</div>`).join("")||'<div class="say">No match</div>'};
pick("#csu",".chip",c=>{u=c.dataset.u;r()});$("#csq").oninput=r;r()}};
/* ---------- LAB CODE ---------- */
const LB=[
["Window","Window skeleton","Start of every screen.","New ▸ WindowBuilder ▸ Swing Designer ▸ JFrame writes this for you.",`public class MainFrame extends JFrame {
  private JPanel contentPane;
  public MainFrame() {
    setTitle("My app");
    setDefaultCloseOperation(JFrame.EXIT_ON_CLOSE);
    setBounds(100, 100, 450, 300);
    contentPane = new JPanel();
    contentPane.setLayout(new BorderLayout(0, 0));
    setContentPane(contentPane);
  }
  public static void main(String[] args) {
    EventQueue.invokeLater(() -> new MainFrame().setVisible(true));
  }
}`],
["Window","Image on a button","Icon from the classpath.","Add the JButton, Properties ▸ icon ▸ Classpath resource, then read the Source line. Image must be in a source folder (src/img).",`btnOk.setIcon(new ImageIcon(
    MainFrame.class.getResource("/img/ok.png")));`],
["Window","Scaled image","Fit an image to a label.","Properties ▸ icon on a JLabel, then wrap with getScaledInstance.",`ImageIcon raw = new ImageIcon(MainFrame.class.getResource("/img/logo.png"));
Image small = raw.getImage().getScaledInstance(64, 64, Image.SCALE_SMOOTH);
lblLogo.setIcon(new ImageIcon(small));`],
["Window","Switch screens with CardLayout","Several panels, one visible.","Set the container layout to CardLayout in Design, add each panel with a name.",`CardLayout cards = new CardLayout();
contentPane.setLayout(cards);
contentPane.add(loginPanel, "login");
contentPane.add(gamePanel, "game");
cards.show(contentPane, "game");`],
["Window","Look and Feel","System appearance.","Toolbar ▸ Choose Look and Feel to preview.",`try {
  UIManager.setLookAndFeel(UIManager.getSystemLookAndFeelClassName());
} catch (Exception e) { e.printStackTrace(); }`],
["Events","Action listener (anonymous)","Click on a button.","Right-click the button ▸ Add event handler ▸ action ▸ actionPerformed.",`btnOk.addActionListener(new ActionListener() {
  public void actionPerformed(ActionEvent e) {
    // your code
  }
});`],
["Events","Action listener (lambda)","Same, shorter.","Java 8 or newer.",`btnOk.addActionListener(e -> doLogin());`],
["Events","Inner class listener","Access to the window’s members.","Declare it inside the window class.",`private class ProcesaAccion implements ActionListener {
  public void actionPerformed(ActionEvent e) {
    contentPane.setBackground(Color.BLUE);
  }
}
// registration:
btAzul.addActionListener(new ProcesaAccion());`],
["Events","One listener, many buttons","Share the code.","Use getSource and cast.",`ActionListener l = e -> {
  JButton b = (JButton) e.getSource();
  b.setBorderPainted(true);
};
btn1.addActionListener(l);
btn2.addActionListener(l);`],
["Events","Validate when leaving a field","focusLost.","Right-click the text field ▸ Add event handler ▸ focus ▸ focusLost. Needs the field as a class field: Convert local to field.",`txtDni.addFocusListener(new FocusAdapter() {
  @Override
  public void focusLost(FocusEvent e) {
    if (txtDni.getText().length() != 9) txtDni.setBackground(Color.PINK);
  }
});`],
["Events","Accept only digits","keyTyped + consume.","Add event handler ▸ key ▸ keyTyped.",`txtAge.addKeyListener(new KeyAdapter() {
  @Override
  public void keyTyped(KeyEvent e) {
    if (!Character.isDigit(e.getKeyChar())) e.consume();
  }
});`],
["Events","Hover effect","mouseEntered and mouseExited.","Add event handler ▸ mouse.",`btn.addMouseListener(new MouseAdapter() {
  public void mouseEntered(MouseEvent e) { ((JButton) e.getSource()).setBorderPainted(true); }
  public void mouseExited(MouseEvent e)  { ((JButton) e.getSource()).setBorderPainted(false); }
});`],
["Events","Stop a listener","Unregister.","Keep the listener in a field first.",`txtAge.removeKeyListener(keyFilter);`],
["Controls","Default button, mnemonic, tooltip","Usability details.","Properties ▸ mnemonic, toolTipText.",`getRootPane().setDefaultButton(btnOk);
btnOk.setMnemonic(KeyEvent.VK_A);
btnOk.setToolTipText("Save and close");`],
["Controls","Radio buttons in a group","Exclusive options.","Palette ▸ ButtonGroup, then Properties ▸ buttonGroup on each radio.",`ButtonGroup g = new ButtonGroup();
g.add(rdbMale);
g.add(rdbFemale);`],
["Controls","Combo box","Pick instead of typing.","Palette ▸ JComboBox, Properties ▸ model.",`comboCountry.setModel(new DefaultComboBoxModel<>(
    new String[] {"España", "France", "Italia"}));
String chosen = (String) comboCountry.getSelectedItem();`],
["Controls","Menu bar","Menus from your card sort.","Palette ▸ Menu ▸ JMenuBar.",`JMenuBar bar = new JMenuBar();
JMenu mnFile = new JMenu("File");
JMenuItem miExit = new JMenuItem("Exit");
miExit.addActionListener(e -> System.exit(0));
mnFile.add(miExit);
bar.add(mnFile);
setJMenuBar(bar);`],
["Dialogs","Message, confirm, input","Ready-made dialogs.","No Design work needed.",`JOptionPane.showMessageDialog(this, "Saved");
int ok = JOptionPane.showConfirmDialog(this, "Delete?");
String name = JOptionPane.showInputDialog(this, "Name?");`],
["Dialogs","Busy cursor","Show that it is working.","Observability.",`setCursor(Cursor.getPredefinedCursor(Cursor.WAIT_CURSOR));
// … long task …
setCursor(Cursor.getDefaultCursor());`],
["i18n","Load a bundle","Texts by key.","Or use Design ▸ right-click ▸ Externalize strings.",`Locale loc = Locale.getDefault(Locale.Category.FORMAT);
ResourceBundle m = ResourceBundle.getBundle("Textos", loc);
btnOk.setText(m.getString("btn.ok"));`],
["i18n","Test another language","No need to change Windows.","Or VM args: -Duser.language=fr -Duser.country=FR",`Locale.setDefault(new Locale("en", "US"));   // first line of main`],
["i18n","Format dates and numbers","By locale.","java.text.*",`DateFormat df = DateFormat.getDateInstance(DateFormat.LONG, loc);
String d = df.format(new Date());
String n = NumberFormat.getNumberInstance(loc).format(123456.78);
String c = NumberFormat.getCurrencyInstance(loc).format(12.5);`]];
const cpy=(t,b)=>{const ok=()=>{b.textContent="✔ Copied";setTimeout(()=>b.textContent="📋 Copy",1500)},fb=()=>{const a=document.createElement("textarea");a.value=t;document.body.append(a);a.select();try{document.execCommand("copy");ok()}catch(e){b.textContent="Select and copy manually"}a.remove()};try{navigator.clipboard.writeText(t).then(ok,fb)}catch(e){fb()}};
V.lab={html:`<h2>🧰 Lab code</h2><p class="mut">Ready-to-copy Java and WindowBuilder snippets by lab task. Tip: do it in <b>Design</b> first, then compare with the code here.</p><div class="row" id="lbc"></div><div class="row" id="lbl"></div><div class="card" id="lbd"><div class="mut">Tap a snippet 👆</div></div>`,
init(){let cat="Window";const C=[...new Set(LB.map(x=>x[0]))];$("#lbc").innerHTML=C.map(c=>`<button class="chip${c==cat?" on":""}" data-c="${c}">${c}</button>`).join("");
const sh=i=>{const x=LB[i];$("#lbd").innerHTML=`<h3>${x[1]}</h3><div class="say">${x[2]}<br>🛠️ ${x[3]}</div><pre></pre><button class="b p" id="lbcp">📋 Copy</button>`;$("#lbd").querySelector("pre").textContent=x[4];$("#lbcp").onclick=e=>cpy(x[4],e.target)};
const r=()=>{$("#lbl").innerHTML=LB.map((x,i)=>x[0]==cat?`<button class="chip" data-i="${i}">${x[1]}</button>`:"").join("");pick("#lbl",".chip",c=>sh(+c.dataset.i))};
pick("#lbc",".chip",c=>{cat=c.dataset.c;r();$("#lbd").innerHTML='<div class="mut">Tap a snippet 👆</div>'});r()}};

/* ---- Support: cheat sheet, lab code, glossary ---- */
CHS.splice(CHS.length-1,0,
["Support","Documentation and help",`<p><b>Documentation</b> (part of the UI, tested with usability tests): installation information, online help, messages, tutorials.</p>`+TB(["Basic document","Purpose"],[["Quick reference guide","Reminder of common actions"],["Online help","Problems during a task"],["Manual","Complete and detailed"],["Tutorial","Step by step, new users"]])+`<p><b>Help features:</b> availability · precision and detail (current version, whole system) · consistency · robustness · flexibility (hypertext) · not obstructive.</p>`],
["Support","Audience and structure",TB(["User","Needs help for"],[["Novice","Learning tasks and term definitions"],["Application novice","Learning this application"],["Intermediate","Reminding orders and functions"],["Expert","Syntax, accelerators, shortcuts"]])+`<p><b>Structure:</b> table of contents + index (hierarchical), sequential navigation, cross references (hypertext), search. <b>Text:</b> concise, short paragraphs (screen reading 30% slower), white space, highlighting, graphics, consistent design.</p>`],
["Support","JavaHelp files and tools",TB(["File","Role"],[["Topics (.html)","Content"],["map.jhm","Ids ➜ html (mandatory)"],["helpset.hs","Entry point: title, homeID, map, views (mandatory)"],["toc.xml","Contents structure"],["index.xml","Keywords"],["JavaHelpSearch/","Six-file search database"]])+`<p>Tools: <b>hsviewer</b> renders · <b>jhindexer</b> builds the search DB · <b>jhsearch</b> searches it. Libraries: jh.jar · jhbasic.jar (no search) · jhtools.jar · <b>jhall.jar</b> (all classes).</p>`],
["Support","JavaHelp in Java code",`<p>Add jhall.jar ▸ <code>import javax.help.*; import java.net.*;</code></p><p><code>hsURL = HelpSet.findHelpSet(null, "Help/Help.hs"); hs = new HelpSet(null, hsURL);</code></p><p><code>hb = hs.createHelpBroker();</code></p><p><code>hb.enableHelpKey(getRootPane(), "id", hs);</code> (F1) · <code>hb.enableHelpOnButton(btn, "id", hs);</code> · <code>hb.enableHelp(component, "id", hs);</code> (context)</p>`],
["Support","HTML, CSS, XML",`<p><b>HTML</b> (Berners-Lee 1991, W3C, HTML5): <code>h1…h6</code>, <code>p</code>, <code>br</code>, <code>strong</code>, <code>em</code>, <code>u</code>, <code>ol/ul/li</code>, <code>a href</code>, <code>img src width height</code>.</p><p><b>CSS:</b> <code>selector {property:value;}</code>. Inline, in <code>style</code> in the head, or external file via <code>link rel="stylesheet"</code>. <b>XML:</b> metalanguage, you define the tags.</p>`],
["Support","Installer, Path and ClassPath",`<p><b>Installer (InstallAnywhere):</b> directory ▸ names (product, installer, folder, app) ▸ files ▸ main class ▸ classpath ▸ platform and JVM.</p><p><b>Path:</b> where the system finds programs. <b>ClassPath:</b> where the JVM finds classes and jars.</p>`+TB(["Class is…","ClassPath points at"],[["In the default package","The folder with the class"],["In a package","The folder that contains the package folder"],["In a jar","Full path of the jar, with its name"]])+`<p><code>set</code> shows variables · <code>set CLASSPATH=C:\\A;%CLASSPATH%</code> extends it.</p>`]);
LB.push(
["Help","Load the HelpSet","Find and create the HelpSet object.","Keep the Help folder in a source folder.",`try {
  URL hsURL = HelpSet.findHelpSet(null, "Help/Help.hs");
  hs = new HelpSet(null, hsURL);
} catch (Exception ee) {
  JOptionPane.showMessageDialog(this, "HelpSet file not found");
  return;
}`],
["Help","HelpBroker, F1 and Help button","Show the help.","Convert the JButton to a field first.",`hb = hs.createHelpBroker();
hb.enableHelpKey(getRootPane(), "introduccion", hs);
hb.enableHelpOnButton(btHelp, "introduccion", hs);`],
["Help","Context-sensitive help","One page per component.","The ids must exist in map.jhm.",`hb.enableHelp(btGuardar, "guardar", hs);
hb.enableHelp(btAbrir, "abrir", hs);`],
["Help","Map file (map.jhm)","Ids to HTML.","XML.",`<map version="1.0">
  <mapID target="introduccion" url="fuentes/introduccion.html"/>
  <mapID target="guardar" url="fuentes/guardar.html"/>
</map>`],
["Help","HelpSet file (helpset.hs)","The entry point.","Mandatory with the map.",`<helpset version="1.0">
  <title>Help Example</title>
  <maps>
    <homeID>introduccion</homeID>
    <mapref location="Map.jhm"/>
  </maps>
  <view>
    <name>TOC</name>
    <label>Table of Contents</label>
    <type>javax.help.TOCView</type>
    <data>TOC.xml</data>
  </view>
</helpset>`],
["Help","Contents and index files","Structure and keywords.","Targets come from the map.",`<toc version="1.0">
  <tocitem text="My Editor">
    <tocitem text="Introduction" target="introduccion"/>
    <tocitem text="Save" target="guardar"/>
  </tocitem>
</toc>

<index version="1.0">
  <indexitem text="save document" target="guardar"/>
</index>`],
["Help","Build and test the search","Command line.","Run jhindexer again after editing the HTML.",`jhindexer sources
jhsearch JavaHelpSearch
hsviewer -helpset Help\\Help.hs`],
["Help","ClassPath on Windows","Compile and run.","Class in a package: point at the folder that contains the package.",`set CLASSPATH=C:\\JavaClasses;%CLASSPATH%
java com.graficos.application`]);
Object.assign(GL,{"JavaHelp":"Java extension to build online help: HTML topics plus XML files (HelpSet, map, TOC, index) and an optional search database.","HelpSet":"The .hs file: title, home id, map and views. The only file the app references.","Map file":"The .jhm file that associates ids to HTML files.","HelpBroker":"Renders the help in the application and binds it to F1, buttons and components.","Hypertext":"Non-linear text: pages connected by links.","Hypermedia":"Hypertext plus multimedia.","ClassPath":"Tells the JVM where to find classes and jars.","Path":"Tells the system where to find programs."});

go("java");
