<script>
  /** Summaries of topics 1 to 5, in English. The Spanish ones are in cpmfinal and in the archived app. */
  import TopicEnd from '#lib/study/components/TopicEnd.svelte';

  /** `quiz`, `labs` and `login` are what differs between the final and the archived app. */
  let { quiz = undefined, labs = [], login } = $props();
</script>

<section class="card" data-topic="t1">
<h2>T1 · GUI development in Java</h2>
<h3>JFC (Java Foundation Classes)</h3>
<p>The standard API for GUIs in Java. It is made up of <b>3 libraries: AWT, Swing and Java2D</b>.</p>
<div class="grid g2">
<div><h3>AWT</h3><ul class="tight">
<li>Designed so that the GUI runs on any system and on <b>every version of the JDK</b>.</li>
<li>It uses the <b>native components of the operating system</b>.</li>
<li><b>Drawbacks:</b> it can only offer what exists on <i>every</i> OS, and since the components behave differently on each system, portable applications were very complicated.</li>
<li>It offers: <b>Components, Containers, Events and Layouts</b>.</li>
<li>Packages: <code>java.awt.*</code> and <code>java.awt.event.*</code>.</li></ul></div>
<div><h3>Swing</h3><ul class="tight">
<li>Released in <b>1997</b> to solve the limitations of AWT. Part of the JDK <b>since 1.2</b>.</li>
<li>Package <code>javax.swing</code>. It is <b>based on AWT</b>.</li>
<li>Components <b>written in Java</b> → <b>homogeneous look &amp; feel</b> across platforms. It works with Java 1.1 or later.</li>
<li>It can <b>change the look &amp; feel at run time</b>.</li>
<li>More components: tables, trees, sliders, spinners, progress bars, internal frames and text components.</li>
<li>It supports <b>borders</b>, <b>tooltips</b> and <b>binding keyboard events</b> to components.</li></ul></div>
</div>
<h3>Architecture: containers, components and events</h3>
<ul class="tight">
<li><b>Component:</b> an element the user interacts with. It has <b>properties</b> (with default values), <b>methods</b> (functionality) and <b>events</b>.</li>
<li><b>Event:</b> an <i>external or internal</i> signal that triggers the execution of a block of code implemented as a method (a click, a method call, a change in a property…). The developer has to program the handling of each event.</li>
<li><b>Container:</b> it groups and manages components, and it is <b>also a component</b>, so it can go inside another container. It places its components by applying a <b>layout</b>.</li>
<li>Every component must live inside a container.</li>
<li>The system and the user interact through <b>events</b>.</li>
</ul>
<h3>Composite pattern</h3>
<p>It composes objects into <b>tree structures</b> to represent part-whole hierarchies, and lets you treat <b>individual objects and compositions the same way</b>.</p>
<svg class="svgfig" viewBox="0 0 520 200" role="img" aria-label="Tree: JFrame contains ContentPane (JPanel), which contains JButton1, JButton2 and JTextArea1">
  <rect class="acc" x="200" y="10" width="120" height="34" rx="8"/><text x="260" y="32" text-anchor="middle">JFrame</text>
  <rect class="acc" x="170" y="80" width="180" height="34" rx="8"/><text x="260" y="102" text-anchor="middle">JPanel (ContentPane)</text>
  <rect class="box" x="20" y="150" width="130" height="34" rx="8"/><text x="85" y="172" text-anchor="middle">JButton1</text>
  <rect class="box" x="195" y="150" width="130" height="34" rx="8"/><text x="260" y="172" text-anchor="middle">JButton2</text>
  <rect class="box" x="370" y="150" width="130" height="34" rx="8"/><text x="435" y="172" text-anchor="middle">JTextArea1</text>
  <path class="ln" d="M260 44V80M260 114V132M85 132H435M85 132V150M260 132V150M435 132V150"/>
</svg>
<p>In Swing the window is a <b>top-level container (JFrame)</b>. Components are <b>not added directly to the JFrame</b>: they go in a <b>JPanel called ContentPane</b>, which is inside the JFrame.</p>
<div class="trap"><b>⚠ Common traps</b><ul class="tight">
<li><b>Composite</b> (containers/components) ≠ <b>Observer</b> (events, Topic 4).</li>
<li>AWT uses <i>native</i> components; Swing has its own, <i>written in Java</i>. Some questions swap the two.</li>
<li>“Swing and AWT have the same components” is <b>false</b>, because Swing has more. “Both are part of JFC” and “AWT includes the event package” are true.</li>
</ul></div>
<details class="self"><summary>Explain it: why does Swing have a homogeneous look &amp; feel and AWT does not?</summary><p>Because Swing components are written in Java and Swing draws them itself. AWT delegates to the native components of each OS, which look and behave differently on each system.</p></details>
<details class="self"><summary>Explain it: why does Composite suit containers and components?</summary><p>Because a container <i>is</i> a component that contains other components. That makes a tree in which an operation (painting, for example) applies in the same way to a leaf (a JButton) and to a branch (a JPanel).</p></details>
<TopicEnd topic="t1" {quiz} />
</section>

<section class="card" data-topic="t2">
<h2>T2 · Foundations of Human-Computer Interaction</h2>
<h3>What is HCI?</h3>
<p><b>ACM-SIGCHI (1992):</b> the discipline concerned with the <b>design, evaluation and implementation</b> of interactive computing systems for human use and with the study of the phenomena around them. It covers interface design and psychological (motivation, satisfaction), ergonomic and organizational aspects. The course focuses on <b>user interfaces</b>.</p>
<p><b>User interface:</b> the set of interaction points between the user and the system (all inputs and outputs). It accounts for <b>≈50% of the source code</b> and <b>&gt;70% of the development effort</b> (Gartner Group).</p>
<p><b>Consequences of a poor UI:</b> rejection of the system, low productivity, unworkable training periods and high error rates that cause frustration.</p>
<p><b>Goal of HCI:</b> to build or improve safety, utility, effectiveness and efficiency, but <b>above all USABILITY</b>.</p>
<h3>Usability (ISO/IEC 9241)</h3>
<p>The extent to which a product can be used by <b>specified users</b> to achieve <b>specified goals</b> with <b>effectiveness, efficiency and satisfaction</b> in a <b>specified context of use</b>.</p>
<div class="tablewrap"><table><tbody><tr><th>Effectiveness</th><td>The user's goals are achieved <b>completely and accurately</b>.</td></tr>
<tr><th>Efficiency</th><td>The same, but <b>in relation to the resources used</b> (optimal use of resources).</td></tr>
<tr><th>Satisfaction</th><td><b>Comfort and acceptance</b> of the system by the user.</td></tr></tbody></table></div>
<p>A system is usable when it is <b>easy to learn</b> and <b>easy to use</b>. The dimensions are <b>Learnability</b>, <b>Efficiency</b> and <b>Safety</b> (few errors, and recoverable ones), plus <i>Ergonomics</i> and <i>Aesthetics</i>.</p>
<p>Usability goes <b>beyond colours and typography</b>: it covers dialogue design, the cognitive link between user and system, the quality of the documentation and online help. Its benefits are <b>lower costs</b> of production, support and maintenance, and use, and <b>better quality</b>.</p>
<h3>Basic principles of usability (3 categories × 4)</h3>
<div class="grid g3">
<div class="card" style="margin:0"><b style="color:var(--t2)">a. Learnability</b><p class="small muted">A novice becomes an expert with little effort</p><ul class="tight small">
<li><b>Prediction:</b> the initial experience is enough to guess the result of future interactions. It is achieved by <b>controlling the visibility of the operations</b> (available and unavailable). If the user has to remember what was on the previous screen, the system is <b>not</b> predictable.</li>
<li><b>Synthesis:</b> it informs the user of any change. It can be <b>immediate</b> (without the user asking, the ideal) or <b>sporadic</b> (only on request).</li>
<li><b>Familiarity:</b> the correlation between what the user already knows and what the system demands. <b>Real-world metaphors</b> improve it.</li>
<li><b>Consistency:</b> every mechanism is always used in the same way. It is achieved with <b>style guides</b>, a <b>common look &amp; feel</b> and by <b>not changing techniques the user already knows (F1 = Help)</b>.</li></ul></div>
<div class="card" style="margin:0"><b style="color:var(--t2)">b. Flexibility</b><p class="small muted">Ways of exchanging information</p><ul class="tight small">
<li><b>Initiative in the dialog:</b> who takes it? Ideally the user. A <b>modal dialog</b> (“Save as”) is an example of system-driven interaction.</li>
<li><b>Task delegation:</b> handing control of a task over to the system (backups, spell checker).</li>
<li><b>Replacement capacity:</b> a parameter can be replaced by an equivalent one (a colour by name, by hexadecimal value or from a palette).</li>
<li><b>Customization capacity:</b> the user <i>and/or</i> the system adapt the interface to design preferences or to the options that suit the level of experience.</li></ul></div>
<div class="card" style="margin:0"><b style="color:var(--t2)">c. Robustness</b><p class="small muted">Reaching goals and perceiving what is going on</p><ul class="tight small">
<li><b>Observability:</b> the system shows its <b>internal state</b> in the UI (progress bars, speed tests).</li>
<li><b>Recoverability:</b> being able to reach the initial goal after an error. The principle of <b>commensurate effort</b> applies: if an action is hard to undo (deleting a file), it should also be hard to do; if it is easy to undo (renaming), it can be easy.</li>
<li><b>Response times:</b> as short as possible. If they are not, the system must say that it is processing (which is also observability).</li>
<li><b>Task advisability:</b> to what extent the system supports <b>all the tasks</b> the user wants to do, and in the way the user understands them.</li></ul></div>
</div>
<div class="mnemo"><b>🧠 Mnemonic</b>: <b>L</b>earnability = <b>P S F C</b> → “<b>P</b>lease <b>S</b>tay <b>F</b>riendly and <b>C</b>onsistent”. <b>F</b>lexibility = <b>I D R C</b> → “<b>I</b>nitiate, <b>D</b>elegate, <b>R</b>eplace, <b>C</b>ustomize”. <b>R</b>obustness = <b>O R R T</b> → “<b>O</b>bserve, <b>R</b>ecover, <b>R</b>espond, <b>T</b>asks”.</div>
<h3>Accessibility</h3>
<p>People are different and use technology in different circumstances (sight problems with the font size, older people with the mouse or navigation, different devices…). Accessibility is another <b>pillar</b> of good design. Strategies: allow <b>high-contrast colours</b>, allow <b>larger text</b> and <b>do not use colour alone</b> as a source of information.</p>
<h3>User-centered design (preview)</h3>
<p>Involve the user as much as possible (even in the design team), observe their daily work and build prototypes, scenarios or models so that they can evaluate the design <b>as early as possible</b>.</p>
<div class="trap"><b>⚠ Common traps</b><ul class="tight">
<li><b>Effectiveness</b> (reaching the goal) ≠ <b>efficiency</b> (reaching it in relation to the resources).</li>
<li><b>50%</b> of the code and <b>70%</b> of the effort, not the other way round.</li>
<li>F1 = Help is an example of <b>Consistency</b>. Metaphors are <b>Familiarity</b>.</li>
<li>The modal dialog is <b>Initiative</b> (the system takes it), not recoverability.</li>
<li>“Notifying changes sporadically/eventually” is <b>not</b> the ideal; the ideal is <b>immediate</b> notification.</li>
<li>“Changing the interaction techniques often to keep the user's attention” goes <b>against</b> consistency.</li>
</ul></div>
<details class="self"><summary>Explain it: why does disabling a menu option improve prediction?</summary><p>Because it controls the visibility of the operations: the user sees what they can do at that moment and does not have to remember it or find it out by trial and error.</p></details>
<details class="self"><summary>Explain it: which two principles apply when a slow operation shows a progress bar?</summary><p>Observability (it shows the internal state) and Response times (if the response is not immediate, the system must say that it is processing).</p></details>
<TopicEnd topic="t2" {quiz} />
</section>

<section class="card" data-topic="t3">
<h2>T3 · User-Centered Design (UCD)</h2>
<p><b>Definition (UPA, Usability Professionals Association):</b> a design approach in which the process is <b>driven by information about the users</b> who will use the product. It is defined by <b>ISO 13407</b>, updated in <b>ISO 9241-210:2010</b>.</p>
<p><b>Origin:</b> civil engineering and architecture. <b>Dreyfuss</b> (<i>Designing for People</i>, <b>1955</b>) popularized the idea that design is a process. To design the Bell telephone (500 series) he studied how phones were <b>built</b>, how users <b>perceived</b> them and how they <b>used</b> them.</p>
<p><b>In software:</b> the term <i>User Centered System Design</i> (Norman) was used at the <b>first CHI conference (1983)</b>, organized by ACM-SIGCHI.</p>
<div class="tablewrap"><table>
<tbody><tr><th>Conceptual model</th><td>What the <b>designer offers</b> to the users.</td></tr>
<tr><th>User Interface</th><td>What the user <b>sees</b>.</td></tr>
<tr><th>Mental model</th><td>The model the user <b>builds</b> from the UI (what they <b>understand</b>).</td></tr></tbody></table></div>
<p>Donald Norman: “Design decisions should be based on the <b>needs and wants of the users</b>”. You have to identify <b>who</b> will use the product, <b>what for</b> and <b>under what conditions</b>. Careful: <b>customers ≠ users</b>.</p>
<h3>An iterative process: 4 phases</h3>
<p>It is not ONE process but a <b>family of iterative processes</b> that fit into a common framework.</p>
<svg class="svgfig" viewBox="0 0 520 250" role="img" aria-label="Iterative cycle of 4 phases: context of use, requirements, design solutions, evaluation">
  <defs><marker id="ar" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8z" fill="currentColor" style="color:var(--muted)"/></marker></defs>
  <rect class="acc" x="170" y="8" width="180" height="46" rx="10"/><text x="260" y="28" text-anchor="middle">1. Specify the</text><text x="260" y="45" text-anchor="middle">context of use</text>
  <rect class="acc" x="330" y="100" width="180" height="46" rx="10"/><text x="420" y="120" text-anchor="middle">2. Specify</text><text x="420" y="137" text-anchor="middle">requirements</text>
  <rect class="acc" x="170" y="192" width="180" height="46" rx="10"/><text x="260" y="212" text-anchor="middle">3. Create design</text><text x="260" y="229" text-anchor="middle">solutions</text>
  <rect class="acc" x="10" y="100" width="180" height="46" rx="10"/><text x="100" y="120" text-anchor="middle">4. Evaluate</text><text x="100" y="137" text-anchor="middle">designs</text>
  <path class="ln" marker-end="url(#ar)" d="M350 40 Q420 50 420 96"/>
  <path class="ln" marker-end="url(#ar)" d="M420 146 Q420 200 354 210"/>
  <path class="ln" marker-end="url(#ar)" d="M170 210 Q100 200 100 150"/>
  <path class="ln" marker-end="url(#ar)" d="M100 100 Q100 50 166 36"/>
  <text x="260" y="128" text-anchor="middle" style="fill:var(--muted)">iterate</text>
</svg>
<h3>1. Specify the context of use (UNDERSTAND)</h3>
<p>The context is defined by the characteristics of the users, the tasks and the organizational, technical and physical environment. You need to know <b>who</b> will use it, <b>what for</b> and <b>under what conditions</b>. The description includes:</p>
<ul class="tight"><li><b>Users and other stakeholders</b> (relevant groups).</li>
<li><b>Characteristics</b> of each group: knowledge, skill, experience, education, training, physical attributes, habits, preferences and capabilities.</li>
<li><b>Goals and tasks</b>: how, how often and for how long; interference; health and safety; whether special users can do them.</li>
<li><b>Environments:</b> <b>technical</b> (hardware, bandwidth, software), <b>physical</b> (light, noise, temperature, spatial layout, ergonomics) and <b>social and cultural</b> (work practices, organizational structure, attitudes).</li></ul>
<p><b>Personas-Scenarios:</b> they condense the information into profiles that represent user <b>archetypes</b>. The identity is <b>fictional</b> (name, photo), but the needs, motivations, attitudes and behaviours come from <b>real data</b>. <b>Scenarios</b> put them in context. Try <b>not to go over 7 or 8</b>, to cover as much of the audience as possible and <b>not to overlap them</b>.</p>
<h3>2. Specify requirements</h3>
<p>The business requirements and user goals needed for success, given the context. You have to balance <b>business viability</b>, <b>technological feasibility</b> and <b>user needs and wants</b>.</p>
<ul class="tight"><li>Identify the needs (and <b>constraints</b>) of users and stakeholders.</li>
<li>Derive the user requirements: those from the context (a GPS app is used outdoors), from ergonomics and accessibility, the <b>usability goals</b> (with satisfaction criteria) and the organizational ones.</li>
<li><b>Resolve the conflicts (trade-offs)</b> between requirements.</li></ul>
<h3>3. Create design solutions</h3>
<p>In stages, from a rough concept to a complete design: generate many ideas, spot opportunities, and test and refine. Activities: design tasks, interaction and UI; <b>make it concrete</b> with scenarios, simulations, <b>prototypes</b> or mock-ups; <b>modify</b> it after the evaluation; <b>communicate</b> the design to whoever implements it.</p>
<h3>4. Evaluate designs</h3>
<p>Evaluation, ideally with <b>usability tests with real users</b>, is as essential as quality control. The sooner you show the design, the better.</p>
<ul class="tight"><li><b>User-based testing:</b> the user works with the prototype and we observe them or ask them at the end. It can be done in the real context or as field validation (<b>beta testing</b>).</li>
<li><b>Inspection-based evaluation:</b> done by <b>experts</b> with usability and accessibility guidelines. It is <b>simpler, faster and cheaper</b> and it <b>complements</b> user tests, because <b>users and experts tend to find different problems</b>.</li></ul>
<div class="trap"><b>⚠ Common traps</b><ul class="tight">
<li>ISO <b>13407</b>, updated in ISO <b>9241-210:2010</b> (not the other way round).</li>
<li>Dates: Dreyfuss <b>1955</b>, CHI <b>1983</b>, ISO 9241-210 <b>2010</b>.</li>
<li>The user builds the <b>mental</b> model; the designer offers the <b>conceptual</b> one.</li>
<li>Personas: the identity is invented but the data must be real; 7-8 at most, with no overlap.</li>
<li>Expert inspection does <b>not replace</b> user tests: it complements them.</li>
</ul></div>
<details class="self"><summary>Explain it: why is it useful for the process to be iterative?</summary><p>Because evaluation produces feedback that forces you to change the design (and sometimes to revise the context and the requirements). Each round brings the conceptual model closer to the user's mental model.</p></details>
<TopicEnd topic="t3" {quiz} />
</section>

<section class="card" data-topic="t4">
<h2>T4 · Event handling</h2>
<p>The OS constantly monitors the environment, captures events and notifies the applications, and each application decides what to do with them. Events are generated by <b>the user</b> or by <b>the system</b>.</p>
<p>In Java, when an event happens, <b>an object of the specific class of that event</b> is created and sent to a method called a <b>handler</b>. Java's event model is based on <b>delegation</b>: the responsibility for handling an event produced in the source is delegated to another object, the <b>listener</b>. It follows the <b>Observer</b> pattern.</p>
<svg class="svgfig" viewBox="0 0 560 170" role="img" aria-label="The source notifies the listener registered with addXxxListener by sending it an event object">
  <defs><marker id="ar2" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8z" fill="currentColor" style="color:var(--muted)"/></marker></defs>
  <rect class="acc" x="10" y="50" width="150" height="64" rx="10"/><text x="85" y="76" text-anchor="middle">Event SOURCE</text><text x="85" y="96" text-anchor="middle" style="fill:var(--muted)">btAzul (JButton)</text>
  <rect class="box" x="210" y="60" width="140" height="44" rx="10"/><text x="280" y="80" text-anchor="middle">ActionEvent</text><text x="280" y="96" text-anchor="middle" style="fill:var(--muted)">e.getSource()</text>
  <rect class="acc" x="400" y="50" width="150" height="64" rx="10"/><text x="475" y="76" text-anchor="middle">LISTENER</text><text x="475" y="96" text-anchor="middle" style="fill:var(--muted)">pA: ProcesaAccion</text>
  <path class="ln" marker-end="url(#ar2)" d="M160 82H206"/><path class="ln" marker-end="url(#ar2)" d="M350 82H396"/>
  <path class="ln" stroke-dasharray="5 4" d="M85 50V22H475V50"/><text x="280" y="16" text-anchor="middle">registration: btAzul.addActionListener(pA)</text>
  <text x="475" y="140" text-anchor="middle" style="fill:var(--muted)">actionPerformed(ActionEvent e)</text>
</svg>
<h3>Elements</h3>
<ul class="tight">
<li><b>Sources:</b> objects that <b>detect events and notify</b> the listeners. Examples: a button when pressed, a TextField when it loses the focus, a TextArea when a key is pressed, a window when it closes.</li>
<li><b>Event classes:</b> each event is an instance of a subclass of <code>EventObject</code>, arranged in a hierarchy. <code>getSource()</code> returns the component that generated it as an <b>Object</b>, so you have to <b>cast</b> it.</li>
<li><b>Listeners:</b> instances of a class that <b>implements a listener interface</b> (<code>ActionListener, FocusListener, ItemListener, KeyListener, MouseListener, WindowListener</code>… in <code>java.awt.event</code>).</li>
<li><b>Adapters (adapter classes).</b></li>
<li><b>Registration:</b> <code>source.addXxxListener(listener)</code>.</li></ul>
<p><b>How does the listener access the main class?</b> There are two ways: as an <b>inner class</b>, which can access every member, or as an <b>external class</b> that receives a reference to the main class <b>in its constructor</b> (constructor dependency injection).</p>
<h3>Example 1: ActionEvent</h3>
<p>It is generated by clicking a button, selecting an item in a list or a menu, or pressing <b>Enter in a textfield</b>. The <code>ActionListener</code> interface has <b>a single method</b>, <code>actionPerformed(ActionEvent e)</code>, so there is <b>no ActionAdapter</b>.</p>
<pre>class VentanaPrincipal extends JFrame &#123;
  private ProcesaAccion pA = null;
  private void cambiaColorPanel()&#123; panelPrincipal.setBackground(Color.blue); &#125;
  class ProcesaAccion implements ActionListener &#123;        // LISTENER (inner class)
    public void actionPerformed(ActionEvent e)&#123; cambiaColorPanel(); &#125;
  &#125;
  public VentanaPrincipal()&#123; pA = new ProcesaAccion(); ... &#125;
  private JButton getBtAzul()&#123; ... btAzul.addActionListener(pA); ... &#125;  // REGISTRATION
&#125;</pre>
<p><b>WindowBuilder</b> generates the listener as an <b>anonymous inner class</b>: <code>btAzul.addActionListener(new ActionListener()&#123; public void actionPerformed(ActionEvent e)&#123;...&#125; &#125;);</code></p>
<h3>Example 2: FocusEvent and adapters</h3>
<p><code>FocusListener</code> has <b>2 methods</b>: <code>focusGained</code> and <code>focusLost</code>. If you implement the interface you have to write both, even if you leave one empty.</p>
<p><b>Adapters:</b> there is <b>one for each listener interface with more than one method</b> (MouseAdapter, WindowAdapter, KeyAdapter, MouseMotionAdapter, FocusAdapter…). They implement every method as empty, so <b>you inherit from them (extends)</b> and override only what you need.</p>
<pre>class ProcesaFoco extends FocusAdapter &#123;          // extends, NOT implements
  public void focusLost(FocusEvent e)&#123; compruebaLongitud(); &#125;
&#125;
txDNI.addFocusListener(pF);                       // registered with addFocusListener</pre>
<h3>Example 3: several components with the same behaviour</h3>
<p><b>A single listener</b> registered on all of them is enough. Example: “Cancel” in a menu and on a button needs <b>one listener (an external class if both classes must reach it) and two registrations</b>. To act on the specific component, use <code>e.getSource()</code> with a cast:</p>
<pre>class ProcesaBorde extends MouseAdapter &#123;
  public void mouseEntered(MouseEvent e)&#123; tratarBorde(e, true); &#125;
  public void mouseExited (MouseEvent e)&#123; tratarBorde(e, false); &#125;
&#125;
private void tratarBorde(MouseEvent e, boolean b)&#123;
  JButton boton = (JButton) e.getSource();   // the cast is required
  boton.setBorderPainted(b);
&#125;
boton1.addMouseListener(pB); boton2.addMouseListener(pB);   // same listener, 2 registrations</pre>
<h3>Consuming and unregistering</h3>
<pre>public void keyTyped(KeyEvent e)&#123;
  if (!Character.isDigit(e.getKeyChar())) e.consume();   // only digits can be typed
&#125;
textDNI.removeKeyListener(pT);   // unregister (pT stops listening)</pre>
<p><code>consume()</code> is called on the <b>event</b>, which stops there and has no effect beyond that listener. You unregister with <code>source.removeXxxListener(listener)</code>, for example from a checkbox that turns a filter on or off.</p>
<h3>Summary table (memorize it)</h3>
<div class="tablewrap"><table>
<tbody><tr><th>Event</th><th>Listener</th><th>Adapter</th><th>Methods</th><th>When</th></tr>
<tr><td>ActionEvent</td><td>ActionListener</td><td>—</td><td>actionPerformed</td><td>click on a button, list or menu item, Enter in a textfield</td></tr>
<tr><td>ComponentEvent</td><td>ComponentListener</td><td>ComponentAdapter</td><td>componentHidden / Shown / Moved / Resized</td><td>resized, moved, shown or hidden</td></tr>
<tr><td>ContainerEvent</td><td>ContainerListener</td><td>ContainerAdapter</td><td>componentAdded / componentRemoved</td><td>components added or removed</td></tr>
<tr><td>FocusEvent</td><td>FocusListener</td><td>FocusAdapter</td><td>focusGained / focusLost</td><td>gains or loses the focus</td></tr>
<tr><td>KeyEvent</td><td>KeyListener</td><td>KeyAdapter</td><td>keyPressed / keyReleased / keyTyped</td><td>a key is pressed or released</td></tr>
<tr><td>MouseEvent</td><td>MouseListener</td><td>MouseAdapter</td><td>mouseClicked / Entered / Exited / Pressed / Released</td><td>mouse operations</td></tr>
<tr><td>MouseEvent</td><td>MouseMotionListener</td><td>MouseMotionAdapter</td><td>mouseDragged / mouseMoved</td><td>mouse movement</td></tr>
<tr><td>WindowEvent</td><td>WindowListener</td><td>WindowAdapter</td><td>windowOpened / Closing / Closed / Activated / Deactivated / Iconified / Deiconified (7)</td><td>operations on a window</td></tr>
<tr><td>ItemEvent</td><td>ItemListener</td><td>—</td><td>itemStateChanged</td><td>a checkbox or a list item is selected</td></tr>
<tr><td>TextEvent</td><td>TextListener</td><td>—</td><td>textValueChanged</td><td>the content of a textfield or textarea changes</td></tr>
</tbody></table></div>
<div class="trap"><b>⚠ Common traps (the ones asked most)</b><ul class="tight">
<li><code>class X <b>implements</b> KeyAdapter</code> is an <b>ERROR</b>: adapters are classes, so you use <b>extends</b>. Interfaces (<code>KeyListener</code>) are <b>implemented</b>.</li>
<li><code>addKeyAdapter(...)</code> and <code>addMouseAdapter(...)</code> <b>do not exist</b>: it is always <code>addXxx<b>Listener</b></code>, even if the object inherits from an adapter.</li>
<li><code>JTextArea a = e.getSource();</code> <b>does not compile</b>: the cast <code>(JTextArea)</code> is missing.</li>
<li>A source <b>can have several listeners, even of the same type</b>, and they do not replace each other.</li>
<li>The registration is <code>source.addXxxListener(listener)</code>, not the other way round. The source is the component and the receiver is the listener.</li>
<li><code>consume()</code> is called on the <b>event</b> (<code>e.consume()</code>), not on the char or the component.</li>
<li>mouseEntered/mouseExited belong to <b>MouseListener</b>; mouseMoved/mouseDragged to <b>MouseMotionListener</b>.</li>
</ul></div>
<details class="self"><summary>Explain it: if I want the same behaviour in text1 and text2 when they gain the focus, what do I change in the listener?</summary><p>I replace the fixed reference <code>text1</code> with <code>((JTextField) e.getSource())</code> and register the <b>same</b> listener object on text2 as well. That way I do not need another class.</p></details>
<details class="self"><summary>Explain it: when should I use an adapter and when should I implement the interface?</summary><p>An adapter suits me when the interface has several methods and I only need some. I implement the interface if I need them all, if the interface has a single method (then there is no adapter) or if my class already inherits from another (Java has no multiple inheritance). Both options work.</p></details>
<TopicEnd topic="t4" {quiz} />
</section>

<section class="card" data-topic="t5">
<h2>T5 · The human factor and user modelling</h2>
<h3>Limits of the visual system</h3>
<ul class="tight"><li>Font size <b>≥ 11</b>, proportional line spacing, <b>avoid complicated fonts</b> and <b>do not write in CAPITALS</b>.</li>
<li><b>Colours:</b> use compatible combinations and <b>avoid red-green, blue-yellow, green-blue and red-blue</b>. Avoid bright colours over large areas of the screen.</li>
<li>Use <b>redundant codes</b> (shapes, icons, text) as well as colour. <b>Colour blindness</b> affects <b>8% of men and 1% of women</b>.</li></ul>
<h3>User model</h3>
<p>A model of the user's interaction requirements: a <b>generalization of an abstract representation</b> of the information known about a user. It includes their <b>mental model, their language, their motor precision, their expected reaction times</b>, etc.</p>
<p><b>It is used</b> to make the system <b>adaptive</b> and to <b>personalize it</b>. Applications: accessibility (larger text or buttons for older people), simplifying the information and adapting the sales catalogue to the profile.</p>
<div class="tablewrap"><table><tbody><tr><th>Culture based models (local)</th><th>Biology based models (universal)</th></tr>
<tr><td>Languages, image processing, <b>meaning of colours</b>, <b>reading direction</b></td><td><b>Typing speed</b>, precision of movements, learning speed</td></tr></tbody></table></div>
<p class="small muted">Classification by Harris (1990), <i>Our Kind</i>.</p>
<h3>Personas (cultural model)</h3>
<p>Proposed by <b>Alan Cooper in 1999</b> (<i>The Inmates are Running the Asylum</i>). They are <b>fictional characters</b> that represent the types of user: a <b>narrative description</b> of typical behaviour patterns with <b>specific details, no generalizations</b>. They are based on interviews and <b>ethnographic research</b> with real users. Their aim is to avoid errors and misunderstandings and to make the goals, capabilities, needs and context of the users easier to understand.</p>
<div class="grid g2"><div><b style="color:var(--ok)">Pros</b><ul class="tight small"><li>They simplify the design by focusing on <b>people</b>, not on marketing or sales goals.</li><li>Designing for the archetype makes it easier to meet the interaction requirements.</li><li>They give designers a <b>human face</b>.</li></ul></div>
<div><b style="color:var(--ko)">Cons</b><ul class="tight small"><li>You cannot know <b>how many users</b> a persona <b>represents</b>.</li><li>They <b>cannot be validated or falsified</b>.</li><li>They are <b>not scientific tools</b>.</li></ul></div></div>
<h3>Biological models</h3>
<p>They model the user by their biological traits in order to <b>predict</b> aspects of the interaction. The most popular are the <b>Human Information System Model (Rasmussen)</b> and the <b>Human Processor Model (Card, Moran and Newell, 1983)</b>.</p>
<p><b>Human Processor Model:</b> a cognitive method to <b>estimate the time</b> someone takes to do a task. It has <b>3 subsystems</b>: <b>perceptual</b> (sensory stimuli), <b>motor</b> (controls the actions) and <b>cognitive</b> (connects the other two). They work <b>independently</b>, sometimes in parallel and sometimes in sequence, and are based on clock cycles.</p>
<svg class="svgfig" viewBox="0 0 560 150" role="img" aria-label="Perceptual 100 ms, cognitive 70 ms, motor 70 ms; average reaction 240 ms">
  <defs><marker id="ar3" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8z" fill="currentColor" style="color:var(--muted)"/></marker></defs>
  <rect class="acc" x="10" y="30" width="160" height="60" rx="10"/><text x="90" y="55" text-anchor="middle">Perceptual</text><text x="90" y="75" text-anchor="middle">100 [50–200] ms</text>
  <rect class="acc" x="200" y="30" width="160" height="60" rx="10"/><text x="280" y="55" text-anchor="middle">Cognitive</text><text x="280" y="75" text-anchor="middle">70 [25–170] ms</text>
  <rect class="acc" x="390" y="30" width="160" height="60" rx="10"/><text x="470" y="55" text-anchor="middle">Motor</text><text x="470" y="75" text-anchor="middle">70 [30–100] ms</text>
  <path class="ln" marker-end="url(#ar3)" d="M170 60H196"/><path class="ln" marker-end="url(#ar3)" d="M360 60H386"/>
  <text x="280" y="125" text-anchor="middle">Average reaction = 100 + 70 + 70 = 240 ms (range 105–470 ms)</text>
</svg>
<p><b>Perceptual system:</b> the input arrives through the senses (sight, hearing, touch, smell, taste) and the output is the movement of fingers, limbs, eyes, head and the vocal system. It has 2 memories:</p>
<div class="tablewrap"><table><tbody><tr><th>Memory</th><th>Decay time</th><th>Size</th></tr>
<tr><td>Visual</td><td>200 [70–1000] ms</td><td>17 [7–17] characters</td></tr>
<tr><td>Auditory</td><td>1500 [900–3500] ms</td><td>5 [4.4–6.2] characters</td></tr></tbody></table></div>
<h3>Cognitive system: human memory</h3>
<p>There are three types: <b>sensory → short-term (STM) → long-term (LTM)</b>.</p>
<div class="tablewrap"><table>
<tbody><tr><th>Sensory</th><td>One <b>per sense</b>, constantly updated; it receives information <b>without attention</b>. What catches the attention moves on to the STM. If a stimulus is repeated continuously, <b>habituation</b> sets in (we become less sensitive), and it must be avoided, for example with flickering backgrounds.</td></tr>
<tr><th>Short-term (STM)</th><td>This is the <b>working</b> memory (multiplying 35×6, holding a phone number). Limited in time and size (<b>7±2 items</b>) and with <b>fast access</b>. Techniques to stimulate it: <b>repeating (rehearsal)</b> and <b>chunking</b>. <br><b>Design:</b> do not make users remember or retype data from a previous screen; offer <b>undo and redo</b>, <b>remember the last data entered</b> and <b>cut, copy and paste</b>.</td></tr>
<tr><th>Long-term (LTM)</th><td><b>Unlimited</b> capacity and duration, but <b>slow access</b>. Its job is to retrieve information, and <b>recognition</b> stimulates it (you do not recall a face, but you recognize it when you see it). <br><b>Design:</b> show the <b>shortcuts next to the options</b>, use <b>lists and menus</b> instead of making people type, add <b>tooltips and contextual help</b> and allow a <b>return to the default state</b>.</td></tr></tbody></table></div>
<h3>Modelling techniques (objective estimates)</h3>
<div class="tablewrap"><table>
<tbody><tr><th>Fitts' law</th><td><b>T = Im · log₂(D/A + 1)</b>, with Im = 100 [70–120] ms, D = distance to the target and A = width of the target <b>in the direction of the movement</b>. It predicts the time to <b>point</b> (click, drag). Paul Fitts proposed it in the 1950s. Consequences: important buttons should be large and close, and submenus should appear near the mouse.</td></tr>
<tr><th>Hick's law</th><td>Also called the “uncertainty principle”. It gives the <b>decision</b> time: <b>T = Ic · H</b>, with <b>H = log₂(n + 1)</b> bits, n = number of options and Ic = 150 [0–157] ms/bit. It is used to estimate how long it takes to choose a menu item.</td></tr>
<tr><th>Power Law of Practice</th><td><b>Tn = T1 · n<sup>−a</sup></b>, with a = 0.4 [0.2–0.6]. Performance improves when a task is repeated; it estimates the effect of learning (Seibel, 1963).</td></tr>
<tr><th>GOMS</th><td><b>G</b>oals, <b>O</b>perators, <b>M</b>ethods, <b>S</b>election rules. Also called the <b>Keystroke Model</b>. It is a prediction model with a <b>20% error</b> and an engineering tool to evaluate design alternatives quickly. <b>It assumes that</b> users know how to do the task, <b>make no mistakes</b>, and that the interaction parameters and the response time are known.</td></tr></tbody></table></div>
<div class="tablewrap"><table><tbody><tr><th>GOMS operator</th><th>Meaning</th><th>Time</th></tr>
<tr><td><b>K</b> Keystroking</td><td>press a key or the mouse button</td><td>0.2 s</td></tr>
<tr><td><b>H</b> Homing</td><td>move the hands from one device to another</td><td>0.4 s</td></tr>
<tr><td><b>P</b> Pointing</td><td>point at an area of the screen</td><td>0.1·log₂(2D/S + 1); if D or S is unknown, <b>1.1 s</b></td></tr>
<tr><td><b>M</b> Mental</td><td>decide what to do</td><td>1.35 s or 0.15·log₂(n + 1)</td></tr>
<tr><td><b>D</b> Drawing</td><td>draw gestures with the mouse</td><td>0.9·n<sub>D</sub> + 0.16·l<sub>D</sub></td></tr>
<tr><td><b>R</b> Response</td><td>system response time</td><td>0.25 s recommended</td></tr></tbody></table></div>
<p><b>Example (Amazon):</b> M(11 options) = 0.15·log₂12 ≈ 0.53, plus P = 1.1 and K = 0.2, gives 1.83 s. Then R = 0.25, M(4 options) = 0.15·log₂5 ≈ 0.35 (the slides say 0.33), P = 1.1 and K = 0.2, so the <b>total ≈ 3.71 s</b>.</p>
<p><b>Biological models.</b> Pros: they give a framework to evaluate alternatives, have <b>high precision (error ≤ 20%)</b> and are a scientific method. Cons: they use <b>average times</b> instead of each user's and <b>do not consider special users</b>.</p>
<div class="mnemo"><b>🧠 GOMS mnemonic</b>: <b>K-H-P-M-R</b> with their times → “<b>K</b>ey (0.2), <b>H</b>and (0.4), <b>P</b>oint (1.1), <b>M</b>ind (1.35), <b>R</b>eply (0.25)”. In the order K, H, P, M, R each operator takes longer than the one before, except R, which is short again.</div>
<div class="trap"><b>⚠ Common traps</b><ul class="tight">
<li><b>Undo/redo, remembering the last data and the clipboard</b> → they relieve the <b>STM</b>. <b>Tooltips, menus, lists and visible shortcuts</b> → they rely on <b>recognition</b> in the <b>LTM</b>.</li>
<li>Chunking is an <b>STM</b> technique. Habituation is a phenomenon of <b>sensory</b> memory.</li>
<li>Fitts = time to <b>move</b>; Hick = time to <b>decide</b>; Power law = <b>learning</b>; GOMS = time for a <b>whole task</b>.</li>
<li>Hick uses <b>n+1</b>, not n. In Fitts it is <b>D/A + 1</b> (and in the P of GOMS, 2D/S + 1).</li>
<li>The meaning of colours and the reading direction are <b>cultural</b>; typing speed is <b>biological</b>.</li>
<li>Personas: <b>Cooper 1999</b>. Human Processor: <b>Card, Moran and Newell 1983</b>. Rasmussen: Human <b>Information System</b> Model.</li>
<li>“Do not use fonts larger than 12 points” is <b>false</b>: the rule is a <b>minimum of 11</b>.</li>
</ul></div>
<details class="self"><summary>Explain it: why can a bigger button that is slightly further away be faster?</summary><p>Because Fitts depends on the ratio D/A, not only on D. With D = 8.5 and A = 2.5, D/A = 3.4 and T ≈ 0.214 s. With D = 8 and A = 1, D/A = 8 and T ≈ 0.317 s.</p></details>
<details class="self"><summary>Explain it: why does the expert take less time to log in according to GOMS?</summary><p>Because they use Tab and Enter instead of the mouse and save the H (0.4 s) and P (1.1 s) operators between fields. They only add a few Ks (0.2 s). With 10 characters it comes to ≈ 6.1 s against ≈ 9.5 s for the novice ({login}).</p></details>
<TopicEnd topic="t5" {quiz} {labs} />
</section>
