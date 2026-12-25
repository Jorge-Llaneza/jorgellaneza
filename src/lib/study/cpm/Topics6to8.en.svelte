<script>
  /** Summaries of topics 6 to 8 and of labs 8 to 11, in English. */
  import TopicEnd from '../components/TopicEnd.svelte';
</script>

<section class="card" data-topic="d">
<h2 style="margin-top:0">Topic 6 · Design techniques</h2>
<p>With clear requirements and a modelled audience (personas-scenarios), the UCD phase <b>produce design solutions</b> goes through three artefacts of increasing fidelity:</p>
<svg class="svgfig" viewBox="0 0 600 130" role="img" aria-label="Wireframe, mockup and prototype: from structure to appearance to interaction, with user tests at each step">
<rect class="f2" x="10" y="20" width="170" height="70" rx="8"/><rect class="f1" x="215" y="20" width="170" height="70" rx="8"/><rect class="f1" x="420" y="20" width="170" height="70" rx="8" style="stroke-width:2.5"/>
<text x="95" y="48" text-anchor="middle" font-weight="600">Wireframe</text><text x="95" y="70" text-anchor="middle">structure · functions</text>
<text x="300" y="48" text-anchor="middle" font-weight="600">Mockup</text><text x="300" y="70" text-anchor="middle">appearance · static</text>
<text x="505" y="48" text-anchor="middle" font-weight="600">Prototype</text><text x="505" y="70" text-anchor="middle">works · is tested</text>
<path class="ln" d="M182 55h30M387 55h30"/><path class="ln" d="M206 50l6 5-6 5M411 50l6 5-6 5"/>
<text x="300" y="118" text-anchor="middle" class="small">user tests at every stage: “All the time!”</text>
</svg>
<div class="tablewrap"><table>
<tbody><tr><th></th><th>What it is</th><th>Goals</th></tr>
<tr><td><b>Wireframe</b></td><td>2D illustration of the interface: <b>space allocation and content priority</b>, functions and intended behaviour. <b>No</b> typography, colour or graphics.</td><td>Decide the functionality, the <b>position</b> of each element and the <b>connections between views</b>. A tool for the team to settle the structure.</td></tr>
<tr><td><b>Mockup</b></td><td>Full graphic composition that uses the wireframe as a template: palette, typography, icons. <b>Static</b>: it does not work.</td><td>See how the product will look and get an idea of how it will work; show it to the client and test it with them; changes are still cheap. A <b>style guide</b> can be derived from it.</td></tr>
<tr><td><b>Prototype</b></td><td><b>Working</b> version (even if partial), easy to extend and change: navigation, palette, iconography, description of the interaction, UX.</td><td><b>Usability tests with real users</b>, interaction data, finding problems before production, saving hours (fewer versions).</td></tr>
</tbody></table></div>
<h3>Card sorting</h3>
<p>UX technique to design, organize and evaluate the <b>information architecture</b>: users get cards with the <b>concepts of the content map</b> and you watch how they group them. Goal: everything is where the user expects to find it. In person (post-its) or online (OptimalSort). It reveals the <b>mental model</b>, which content matters most and how to label it; it answers “do I group by…?, how many categories?, what do I call each group?”. Very useful for shops, educational sites and news sites.</p>
<div class="trap"><b>Classic trap.</b> Card sorting classifies <b>content</b>, not users, and the cards do not represent people.</div>
<h3>Standards and style guides</h3>
<ul class="tight">
<li><b>Principles</b>: abstract, open ideas (“give feedback”, “support short-term memory”).</li>
<li><b>Rules</b>: specific. <b>Standards</b> = compulsory, agreed by an official committee (QWERTY; hardware → ergonomics: keyboard slope &lt; 25º). <b>Style guides</b> = suggested practices.</li>
<li>Committees: <b>ISO</b> (the most active in UI: ISO 9241 <i>Ergonomics of Human System Interaction</i>; ISO 23973 <i>Software ergonomics for WWW user interfaces</i>), ANSI, IEEE, CEN (Comité Européen de Normalisation) and W3C (web, free).</li>
<li>Guides say <b>when</b> to use each widget, <b>how to arrange it</b> and the <b>interaction techniques</b>. Example: radio buttons for mutually exclusive options, grouped and usable with the mouse and a mnemonic. Main advantage: <b>consistency</b>.</li>
<li>Types: <b>commercial</b> (Apple, IBM, Microsoft, Sun, Android) and <b>corporate</b> (internal use, like the one at UPV). The one in this course: Sun's <b>Java Look and Feel Design Guidelines</b> (+ <i>Advanced Topics</i>).</li>
</ul>
<details class="self"><summary>Explain it: why is a mockup no good for measuring task times?</summary><p>Because it is static: it does not work. To get interaction data from real users you need a prototype.</p></details>
<TopicEnd topic="d" />
</section>

<section class="card" data-topic="i">
<h2 style="margin-top:0">Topic 7 · Internationalization: concepts</h2>
<ul class="tight">
<li><b>i18n</b> (internationalization): designing the product so that it can be adapted to languages and regions <b>with no engineering changes</b>. Nothing in the code depends on the language; the texts are not <i>hardcoded</i> and are loaded dynamically.</li>
<li><b>l10n</b> (localization): adapting internationalized software to a specific region by <b>translating</b> and adding specific components. Each country is a different locale even if it shares the language (Spain/Mexico: currency, dates, numbers).</li>
</ul>
<p><b>Wrong:</b> a version for one language and then copying the code to translate it (as many versions as adaptations). <b>Right:</b> fast localizations, no recompiling, a single version of the code (cheap maintenance), worldwide distribution, a bigger market. Richard Ishida (W3C): translating afterwards is far more expensive than designing for several languages from the start.</p>
<h3>What changes between localizations</h3>
<div class="tablewrap"><table>
<tbody><tr><th>Element</th><th>Examples from the slides</th></tr>
<tr><td>Dates and calendars</td><td>Gregorian, Buddhist, Chinese, Hebrew. “23 de abril de 1985” (Spain), 23/4/85 (Denmark), 1985-04-23 (Sweden).</td></tr>
<tr><td>Times</td><td>8:32 (US), 20:32 (Canada), 20.32 Uhr (Germany).</td></tr>
<tr><td>Numbers and currencies</td><td>US $1,234.56 (comma for thousands) · Europe 1.234,56. English billion 10⁹ ≠ Spanish billón 10¹².</td></tr>
<tr><td>Units</td><td>Metric vs imperial; Celsius/Fahrenheit. Mars Climate Orbiter: lost because of English units.</td></tr>
<tr><td>Paper, addresses, punctuation</td><td>A4 vs letter/legal/ledger; US: number + street; ¿ ¡ do not exist in other languages; the Greek question mark looks like “;”.</td></tr>
<tr><td>Colours and icons</td><td>Red/green in China; white: purity (US) / death (Japan); ✓ = wrong in Japan; offensive gestures in Greece and Brazil.</td></tr>
<tr><td>Writing</td><td>Right-to-left languages.</td></tr>
</tbody></table></div>
<p><b>Linguistic aspects:</b> words get longer or shorter (leave room in buttons and labels), in compound messages <b>the order of the variables changes</b>, the order of the navigation changes (yahoo.es vs it.yahoo.com). <b>Cultural aspects:</b> different priorities, offensive content, legal restrictions.</p>
<div class="mnemo"><b>The process.</b> Decouple the <b>code</b> (logic, the same in every country) from the <b>data</b> (strings, messages, icons…). Result: a single source code + one <i>resource bundle</i> per localization. Two kinds of content: dates, numbers and currencies <b>are formatted in code</b>; texts <b>are read from files</b>.</div>
<details class="self"><summary>Explain it: why is translating the text not enough for a message like “There are 268 errors in file X”?</summary><p>Because in another language the variables can go in a different order (“Die Datei X enthält 268 Fehler”). If the message is built by joining pieces in a fixed order, the translation comes out wrong.</p></details>
<TopicEnd topic="i" />
</section>

<section class="card" data-topic="j">
<h2 style="margin-top:0">Topic 7 · Internationalization in Java</h2>
<div class="tablewrap"><table>
<tbody><tr><th>Class</th><th>Package</th><th>What for</th></tr>
<tr><td><code>Locale</code></td><td>java.util</td><td>Language (ISO 639, lower case) + country (ISO 3166, upper case): <code>new Locale("es", "ES")</code>.</td></tr>
<tr><td><code>ResourceBundle</code></td><td>java.util</td><td>Objects specific to a localization: the texts.</td></tr>
<tr><td><code>NumberFormat</code></td><td>java.text</td><td>Numbers, currencies and percentages according to the Locale.</td></tr>
<tr><td><code>DateFormat</code></td><td>java.text</td><td>Dates and times according to the Locale (SHORT, MEDIUM, LONG, FULL).</td></tr>
</tbody></table></div>
<p>Steps with the <code>Saludo</code> class: 1) identify what has to be localized, 2) create one <code>.properties</code> per localization, 3) adapt the class:</p>
<pre>Locale loc = Locale.getDefault(Locale.Category.FORMAT);   // or new Locale("es")
ResourceBundle msg = ResourceBundle.getBundle("Textos", loc);
System.out.println(msg.getString("texto1"));

// Example 2: formats
DateFormat.getDateInstance(DateFormat.LONG, loc).format(fechaHora);
DateFormat.getTimeInstance(DateFormat.LONG, loc).format(fechaHora);
NumberFormat.getNumberInstance().format(123456.78);</pre>
<pre># Textos_es.properties          # Textos_en.properties
texto1 = Hola                   texto1 = Hello
texto2 = Escuela de Ingeniería  texto2 = School of Computer Engineering</pre>
<ul class="tight">
<li>Names: <code>Base_language[_COUNTRY].properties</code>. The <b>keys</b> are the same in all of them; the <b>value</b> is translated. Comments with <code>#</code>.</li>
<li>Lookup: <code>Textos_es_MX</code> → <code>Textos_es</code> → <code>Textos</code> (the <b>base</b>, the fallback). A missing key is looked up in the parent; if none has it, <code>MissingResourceException</code>.</li>
<li>New language = <b>just create</b> <code>Textos_it.properties</code>. No touching or recompiling the code.</li>
<li>In the <code>.properties</code>: labels, titles, tooltips, messages, mnemonics, image paths. <b>Not</b> amounts or dates already formatted.</li>
</ul>
<div class="trap"><b>Exam traps.</b> “Textos_fr_en.properties” does not exist: one file per localization. Adding a language does not add any <code>getString("t3")</code> line. Texts, numbers, currencies and dates do <b>not</b> all go in the .properties. A <code>Textos.properties</code> in Italian is correct: it is the fallback, so without a file of its own the app comes out in Italian. The slides write “en UK”, but the ISO code is GB.</div>
<details class="self"><summary>Explain it: with Locale("es","AR") and only Textos.properties, Textos_es_ES.properties and Textos_en.properties, which file is used?</summary><p>Textos.properties. The chain is es_AR → es → base: the file for Spain does not count even though the language is the same. That is why you should always have a Textos_es.properties.</p></details>
<TopicEnd topic="j" labs={[['bundle', 'ResourceBundle workshop']]} />
</section>

<section class="card" data-topic="h">
<h2 style="margin-top:0">Topic 8 · User support and help</h2>
<p><b>Documentation is part of the interface</b> and is evaluated in the usability tests: installation, online help, messages, tutorials…</p>
<div class="tablewrap"><table>
<tbody><tr><th>Document</th><th>What for</th></tr>
<tr><td>Quick reference guide</td><td>Recalling common actions and tools.</td></tr>
<tr><td>Online help</td><td>When the user gets stuck in a task.</td></tr>
<tr><td>Manual</td><td>Complete, detailed guide.</td></tr>
<tr><td>Tutorial</td><td>Step by step, for new users.</td></tr>
</tbody></table></div>
<p><b>Features of the help:</b> <b>availability</b> (from any point, without leaving the app), <b>accuracy and detail</b> (current version, the whole system), <b>consistency</b> (content, terminology, style), <b>robustness</b> (it works even if the app fails), <b>flexibility</b> (each user in their own way → hypertext) and <b>unobtrusiveness</b>.</p>
<p><b>Design:</b> audience, topics, contents and structure (cross-references, definition of terms, context-sensitive help). Users: <b>novices</b> (learn tasks and terms; the rules of the game), <b>novices in the application</b> (they know computers), <b>intermediate</b> (recall commands and functions) and <b>experts</b> (syntax, accelerators, shortcuts).</p>
<p><b>Structure:</b> hierarchical (table of contents and index: they list every topic), sequential navigation (overview, for novices), cross-references (hypertext) and search. <b>Text:</b> clear and concise, short (reading on screen is <b>30% slower</b>), short paragraphs, white space, highlighting, graphics and a consistent design.</p>
<h3>Hypertext, HTML, CSS and XML</h3>
<ul class="tight">
<li><b>Hypertext</b>: non-linear information, pages joined by links (a link joins any two pages; several per page). <b>Hypermedia</b> = hypertext + multimedia.</li>
<li><b>HTML</b>: Tim Berners-Lee, 1991; standardized by the W3C; HTML 5. <code>&lt;h1&gt;</code>–<code>&lt;h6&gt;</code>, <code>&lt;p&gt;</code>, <code>&lt;br/&gt;</code>, <code>&lt;strong&gt;</code>, <code>&lt;em&gt;</code>, <code>&lt;u&gt;</code>, <code>&lt;ol&gt;</code>/<code>&lt;ul&gt;</code> with <code>&lt;li&gt;</code>, <code>&lt;a href&gt;</code>, <code>&lt;img src width height&gt;</code>.</li>
<li><b>CSS</b>: <code>style</code> attribute, <code>&lt;style&gt;</code> block in the head, or a <code>.css</code> file linked with <code>&lt;link rel="stylesheet"&gt;</code>. Rule = <b>selector &#123;property: value;&#125;</b>. Fonts with spaces go in quotes; colours <code>#ff0000</code>, <code>red</code> or <code>rgb(255,0,0)</code>.</li>
<li><b>XML</b>: a metalanguage; the user defines the tags.</li>
</ul>
<TopicEnd topic="h" />
</section>

<section class="card" data-topic="k">
<h2 style="margin-top:0">Topic 8 · JavaHelp, installer and classpath</h2>
<p><b>JavaHelp</b>: a Java extension for online help, platform independent. Configuration in <b>XML</b>, contents in <b>HTML</b>. A viewer with a content pane and a navigation pane (views: table of contents, index, search).</p>
<div class="tablewrap"><table>
<tbody><tr><th>File</th><th>What it does</th><th>Example</th></tr>
<tr><td><b>HTML</b> (required)</td><td>The contents, grouped in folders.</td><td><code>fuentes/guardar.html</code></td></tr>
<tr><td><b>Map</b> <code>.jhm</code> (required)</td><td>Links <b>ids</b> (aliases) to HTML files.</td><td><code>&lt;mapID target="guardar" url="fuentes/guardar.html"/&gt;</code></td></tr>
<tr><td><b>HelpSet</b> <code>.hs</code> (required)</td><td>The <b>only one the application refers to</b>; it is loaded first. Title, map, <b>homeID</b> (default page) and <b>views</b>.</td><td><code>&lt;view&gt;&lt;type&gt;javax.help.TOCView&lt;/type&gt;&lt;data&gt;TOC.xml&lt;/data&gt;</code></td></tr>
<tr><td><b>TOC</b></td><td>Structure of the table of contents.</td><td><code>&lt;tocitem text="Guardar" target="guardar"/&gt;</code></td></tr>
<tr><td><b>Index</b></td><td>Entries of the index (target = id from the map).</td><td><code>&lt;indexitem text="abrir documento" target="abrir"/&gt;</code></td></tr>
<tr><td><b>Search</b></td><td>Database in the <code>JavaHelpSearch</code> folder, created by running <b>jhindexer</b> on the folder with the HTML files.</td><td><code>jhindexer fuentes</code></td></tr>
</tbody></table></div>
<p><b>Tools:</b> <code>hsviewer</code> (shows a helpset), <code>jhindexer</code> (creates the database), <code>jhsearch</code> (tests searches). <b>Libraries:</b> <code>jh.jar</code> (standard), <code>jhbasic.jar</code> (no search), <code>jhtools.jar</code> (tools), <code>jhall.jar</code> (everything; the one used in the labs).</p>
<div class="mnemo"><b>What do I touch if…?</b> New page → map + TOC/index (whichever exist) + jhindexer (if there is a search view). Make it the default page → helpset (homeID). Only the text of a page changes → only jhindexer (if there is a search view). Add the search view → jhindexer + view in the helpset. Rename the HTML → map.</div>
<h3>Adding it to the application (URL, HelpSet, HelpBroker; jhall.jar)</h3>
<pre>import javax.help.*; import java.net.*;
URL hsURL = HelpSet.findHelpSet(null, "Help/Help.hs");    // in a try/catch
HelpSet hs = new HelpSet(null, hsURL);
HelpBroker hb = hs.createHelpBroker();
hb.enableHelpKey(getRootPane(), "introduccion", hs);      // F1 anywhere in the window
hb.enableHelpOnButton(btAyuda, "introduccion", hs);       // button or menu item
hb.enableHelp(btGuardar, "guardar", hs);                  // context-sensitive</pre>
<h3>Installer and classpath</h3>
<p><b>InstallAnywhere</b>: installer folder; names of the product, the installer, the folder and the app; files to distribute (with <b>jhall.jar</b> if there is JavaHelp; never <code>.project</code> or <code>src</code>); class with <code>main</code>; <b>classpath</b>; platform and whether the JVM is included (optional).</p>
<p><b>PATH</b>: where the executables are. <b>CLASSPATH</b>: where the JVM looks for classes and jars.</p>
<div class="tablewrap"><table>
<tbody><tr><th>The class is…</th><th>The classpath points to…</th></tr>
<tr><td>In the default package (no <code>package</code>)</td><td>The folder of the class: <code>…\utilidades\graficos</code></td></tr>
<tr><td>In a package <code>com.graficos</code></td><td>The folder that <b>contains</b> the package: <code>…\utilidades</code></td></tr>
<tr><td>Inside a jar</td><td>The full path <b>with the name of the jar</b>: <code>…\utilidades\graphics.jar</code></td></tr>
</tbody></table></div>
<p><code>set CLASSPATH=C:\Clases;C:\Otras</code> · extend it: <code>set CLASSPATH=C:\Nueva;%CLASSPATH%</code> · see it: <code>set</code>.</p>
<div class="trap"><b>Look at the <code>package</code> line.</b> In 2015 the app declared <code>package geometria</code> → <code>…\aplicaciones</code>. In Theory 2, <code>Library</code> had no package → <code>…\applications\library</code>. Same question, different answer.</div>
<TopicEnd topic="k" labs={[['javahelp', 'Workshop: what to change in JavaHelp'], ['classpath', 'Classpath workshop']]} />
</section>

<section class="card" data-topic="c">
<h2 style="margin-top:0">Labs 8–11 · Components, menus, containers and layouts</h2>
<p>What the exam takes from the labs is their <b>theory foundations</b> (EII Music Player and the POS refactoring) and the rules of the Java Look and Feel guide that earlier midterms already asked about.</p>
<h3>Components</h3>
<ul class="tight">
<li><b>JList</b>: objects of any type (shown with toString), capitalized and sorted. Modes: <code>SINGLE_SELECTION</code>, <code>SINGLE_INTERVAL_SELECTION</code>, <code>MULTIPLE_INTERVAL_SELECTION</code>. <code>getSelectedValue</code>, <code>getSelectedIndex</code>, <code>getModel</code> (DefaultListModel). A multiple-selection JList replaces a group of checkboxes; a combo is never multiple-selection.</li>
<li><b>JSlider</b>: a numeric value within a range. Good practice: show it in a text field where it can also be typed, <code>txVolumen.setText(Integer.toString(slVolumen.getValue()))</code>. It notifies through ChangeListener.</li>
<li>Also: <b>JProgressBar</b> (progress), <b>JSpinner</b> (values with arrows), <b>JTable</b> (rows and columns), <b>JTree</b> (hierarchy), menus.</li>
</ul>
<h3>Containers and dialogs</h3>
<ul class="tight">
<li>JFrame, JDialog, JPanel, JScrollPane, <b>JTabbedPane</b>, JToolBar.</li>
<li><b>JTabbedPane</b>: several panels in the same space; tabs on top by default (<code>tabPlacement</code>), with a <b>mnemonic</b>, not in several rows; typical of preferences. <code>addTab</code>, <code>getSelectedIndex</code>, <code>getSelectedComponent</code>, <code>setToolTipTextAt</code>, <code>setIconAt</code>, <code>setTitleAt</code>, <code>setEnabledAt</code>.</li>
<li>Standard dialogs <b>JOptionPane, JColorChooser and JFileChooser: all modal</b>. A JDialog can be modal or not and have a default button.</li>
<li><b>JFileChooser</b> only selects (opening or saving is up to the app): <code>showOpenDialog</code> / <code>showSaveDialog</code> / <code>showDialog</code> → <code>APPROVE_OPTION</code> or <code>CANCEL_OPTION</code>; <code>multiSelectionEnabled</code>; <code>getSelectedFile()</code>.</li>
</ul>
<h3>Layouts</h3>
<div class="tablewrap"><table>
<tbody><tr><th>Layout</th><th>How it places components</th></tr>
<tr><td><b>BorderLayout</b> (JFrame, JDialog)</td><td>5 areas. North/South stretch in <b>width</b>, East/West in <b>height</b>, Center takes all the space left. The area is set with the <b>constraints</b> property; <code>hgap</code>/<code>vgap</code>.</td></tr>
<tr><td><b>FlowLayout</b> (JPanel, JScrollPane)</td><td>In a row, wrapping to the next line if they do not fit.</td></tr>
<tr><td><b>GridLayout</b></td><td>Cells of <b>identical</b> size (boards, keypads).</td></tr>
<tr><td><b>GridBagLayout</b></td><td>Cells of <b>different</b> sizes.</td></tr>
<tr><td><b>BoxLayout</b></td><td>One row or one column (JToolBar).</td></tr>
<tr><td><b>CardLayout</b></td><td>One component at a time, taking all the space; <code>first</code>, <code>last</code>, <code>next</code>, <code>previous</code>, <code>show</code>. For panels that change at run time.</td></tr>
</tbody></table></div>
<h3>Menus (Java L&amp;F guide)</h3>
<ul class="tight">
<li>Order: File (or the name of the app), Edit, View, Format, others, <b>Help at the end</b> (separator + “About”). Exit: last item of the first menu, after a separator.</li>
<li>Short, one-line items; separators to group them; <b>no second level</b> of submenus; “…” if the action asks for more data.</li>
<li>Mnemonics on everything. <b>Accelerators</b> (Ctrl+…) only on the frequent options: <code>setAccelerator(KeyStroke.getKeyStroke(KeyEvent.VK_S, InputEvent.CTRL_DOWN_MASK))</code>.</li>
<li>If every item is disabled, the <b>title stays enabled</b>. Radio buttons in a menu (<code>JRadioButtonMenuItem</code> + ButtonGroup) for mutually exclusive options; checkboxes for the rest.</li>
<li>Whatever is in a context menu must also be in the menu bar.</li>
</ul>
<div class="trap"><b>Traps from 2015.</b> JPanel does not use GridLayout but FlowLayout. GridBag does not have equal cells. In BorderLayout the position goes in <b>constraints</b>, not in “position”. JLabel has no <code>setMnemonic</code>: use <code>setDisplayedMnemonic</code> + <code>setLabelFor</code>.</div>
<TopicEnd topic="c" />
</section>
