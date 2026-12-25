<script>
  /** El resumen de cada tema, en español. Las frases por formalizar siguen en inglés, como en el examen. */
  import TopicEnd from '#lib/study/components/TopicEnd.svelte';
</script>

<section class="card" data-topic="p1">
<h2 style="margin-top:0">1 · Formalización en lógica proposicional</h2>
<p>Una <b>proposición</b> es una oración declarativa que puede ser verdadera o falsa: “it rains”, “Gasol is tall”, “Juan works with Pedro”. Las preguntas, las exclamaciones y las expresiones sueltas (“What time is it?”, “2 + 2”, “Pedro”) no lo son. Para formalizar, identifica las proposiciones simples (p, q, r…) y luego las palabras que las conectan.</p>
<div class="tablewrap"><table>
<tbody><tr><th>Conectiva</th><th>Fórmula</th><th>Cómo aparece en la frase</th></tr>
<tr><td>Negación</td><td>¬p</td><td>not p · p is false · p is not true · it is false that p</td></tr>
<tr><td>Conjunción</td><td>p ∧ q</td><td>p and q · p <b>but</b> q · p <b>however</b> q · p <b>nevertheless</b> q · p <b>despite</b> q</td></tr>
<tr><td>Disyunción</td><td>p ∨ q</td><td>p or q · p or q or both · at least p or q</td></tr>
<tr><td>Condicional</td><td>p → q</td><td>if p then q · <b>p only if q</b> · q if p · q when p · <b>q is necessary for p</b> · <b>p is sufficient for q</b> · <b>not p unless q</b></td></tr>
<tr><td>Bicondicional</td><td>p ↔ q</td><td>p if and only if q · p is necessary and sufficient for q</td></tr>
</tbody></table></div>
<div class="mnemo"><b>Regla de oro del condicional.</b> Lo que sigue a <b>only if</b>, y lo que es <b>necessary</b>, es el consecuente (a la derecha de →). Lo que sigue a <b>if</b>, y lo que es <b>sufficient</b>, es el antecedente. “Not p unless q” es p → q, así que “p unless q” es ¬q → p ≡ p ∨ q.</div>
<h3>Precedencia de las conectivas</h3>
<p>De mayor a menor: <span class="fx">¬ · ∧ · ∨ · → · ↔</span>. Entre conectivas del mismo nivel va primero la de más a la izquierda: <span class="fx">p → q → r</span> es <span class="fx">(p → q) → r</span>. Ejemplos: <span class="fx">p ∧ ¬q → r</span> = <span class="fx">(p ∧ ¬q) → r</span>; <span class="fx">¬p ↔ q ∨ r</span> = <span class="fx">(¬p) ↔ (q ∨ r)</span>; <span class="fx">p ∨ q ∧ p → r</span> = <span class="fx">(p ∨ (q ∧ p)) → r</span>.</p>
<h3>Fórmulas bien formadas</h3>
<p>Las letras proposicionales y las constantes T y F son fórmulas atómicas; si F y G son fórmulas, también lo son ¬F, F ∧ G, F ∨ G, F → G y F ↔ G. No puede haber dos conectivas binarias seguidas (<span class="fx">p ∧ ∧ q</span> no es una fórmula). La conectiva principal es la raíz del árbol sintáctico: la de menor precedencia.</p>
<h3>Ejemplo resuelto (examen 20/21)</h3>
<p>“<i>Only if you have finished studying (p) I will let you go to the party (q), and for me to let you go to the party it is necessary that you do not misbehave (r).</i>” → “only if p, q” es <span class="fx">q → p</span>; “¬r is necessary for q” es <span class="fx">q → ¬r</span>. Respuesta: <span class="fx">(q → p) ∧ (q → ¬r)</span>, o <span class="fx">q → p ∧ ¬r</span>.</p>
<div class="trap"><b>Trampas típicas.</b> Escribir “p only if q” como q → p. Leer “unless” como “if… then not”. Olvidar que “but” es ∧. En “It is not true that p or q” la negación abarca todo: ¬(p ∨ q), no ¬p ∨ q. Y en las preguntas de «qué frase corresponde a la fórmula», comprueba si alguna opción es la recíproca.</div>
<details class="self"><summary>Explícalo: ¿por qué “studying is necessary for passing” equivale a “not studying is sufficient for not passing”?</summary><p>Con p = estudiar y q = aprobar, la primera es q → p y la segunda ¬p → ¬q, su contrarrecíproca. Las dos dicen que nadie aprueba sin estudiar.</p></details>
<details class="self"><summary>Explícalo: “The robot stops when there is no electricity and the sensor is triggered”. ¿Por qué hay dos fórmulas posibles?</summary><p>No queda claro si “and the sensor is triggered” forma parte del consecuente (¬p → q ∧ r) o es una afirmación aparte ((¬p → q) ∧ r). El lenguaje natural es ambiguo y la lógica obliga a elegir.</p></details>
<TopicEnd topic="p1" />
</section>

<section class="card" data-topic="p2">
<h2 style="margin-top:0">2 · Semántica, consecuencia lógica y contradicción</h2>
<p>Una <b>interpretación</b> da a cada letra el valor T o F: con n letras distintas hay <b>2ⁿ</b> interpretaciones (las filas de la tabla de verdad). Si Fᴵ = T, I es un <b>modelo</b> de F; si Fᴵ = F, un <b>contramodelo</b>.</p>
<svg class="svgfig" viewBox="0 0 520 170" role="img" aria-label="Diagrama: entre todas las fórmulas, las satisfacibles contienen a las válidas y el resto son insatisfacibles">
<rect class="fill2" x="10" y="10" width="500" height="150" rx="10"/>
<rect class="fill1" x="24" y="24" width="300" height="122" rx="8"/>
<rect x="40" y="62" width="130" height="70" rx="8" style="fill:var(--surface);stroke:var(--accent)"/>
<rect class="fill3" x="340" y="24" width="156" height="122" rx="8"/>
<text x="36" y="46" font-weight="600">Satisfacible (T en alguna I)</text>
<text x="56" y="92" font-weight="600">Válida</text><text x="56" y="112" class="small">(T en todas)</text>
<text x="186" y="92">Satisfacible,</text><text x="186" y="112">no válida: F y ¬F</text>
<text x="352" y="80" font-weight="600">Insatisfacible</text><text x="352" y="100">(F en todas)</text>
</svg>
<p><b>Principio del espejo:</b> F es válida ⇔ ¬F es insatisfacible. Si F es satisfacible pero no válida, ¬F también.</p>
<p>Un <b>conjunto</b> es <b>consistente</b> si alguna interpretación hace T todas sus fórmulas a la vez. &#123;p, ¬p&#125; es inconsistente aunque cada fórmula sea satisfacible.</p>
<h3>Equivalencia y leyes</h3>
<p>F ≡ G si tienen el mismo valor en toda interpretación; F ≡ G ⇔ F ↔ G es válida. ≡ es un metasímbolo, no una conectiva.</p>
<div class="tablewrap"><table>
<tbody><tr><th>Ley</th><th>Equivalencia</th></tr>
<tr><td>Contraposición</td><td class="fx">G → H ≡ ¬H → ¬G</td></tr>
<tr><td>Quitar → y ↔</td><td class="fx">G → H ≡ ¬G ∨ H · G ↔ H ≡ (G → H) ∧ (H → G)</td></tr>
<tr><td>De Morgan</td><td class="fx">¬(G ∨ H) ≡ ¬G ∧ ¬H · ¬(G ∧ H) ≡ ¬G ∨ ¬H</td></tr>
<tr><td>Distributividad</td><td class="fx">G ∨ (H ∧ J) ≡ (G ∨ H) ∧ (G ∨ J) · G ∧ (H ∨ J) ≡ (G ∧ H) ∨ (G ∧ J)</td></tr>
<tr><td>Absorción</td><td class="fx">G ∧ (H ∨ G) ≡ G · G ∨ (H ∧ G) ≡ G</td></tr>
<tr><td>Complemento</td><td class="fx">G ∧ ¬G ≡ F · G ∨ ¬G ≡ T</td></tr>
<tr><td>Dominación / elemento neutro</td><td class="fx">G ∧ F ≡ F · G ∨ T ≡ T · G ∧ T ≡ G · G ∨ F ≡ G</td></tr>
<tr><td>Doble negación, idempotencia, conmutatividad, asociatividad</td><td class="fx">¬¬G ≡ G · G ∧ G ≡ G · …</td></tr>
</tbody></table></div>
<h3>Consecuencia lógica</h3>
<p>Γ ⊨ Q si todo modelo de todas las fórmulas de Γ es modelo de Q. Un razonamiento &#123;P₁…Pₙ&#125; ⊨ Q es <b>correcto</b> (<i>sound</i>) si la conclusión es consecuencia lógica de las premisas.</p>
<ul class="tight">
<li><b>Teorema I:</b> correcto ⇔ <span class="fx">P₁ ∧ … ∧ Pₙ → Q</span> es válida. Lo usan las tablas de verdad y el método de contradicción.</li>
<li><b>Teorema II:</b> correcto ⇔ <span class="fx">&#123;P₁, …, Pₙ, ¬Q&#125;</span> es inconsistente. Lo usa la resolución.</li>
</ul>
<h3>Demostración por contradicción</h3>
<ol class="tight">
<li>Supón que la fórmula es <b>F</b> en alguna I: el antecedente (conjunción de premisas) T y la conclusión F.</li>
<li>Propaga valores de fuera hacia dentro hasta llegar a las letras.</li>
<li>Si un dato no basta, separa casos (por ejemplo, q ↔ r = F da q = T, r = F o q = F, r = T).</li>
<li>Si <b>todos</b> los casos acaban en contradicción, la fórmula es válida. Si uno no, ese caso es un contramodelo y la fórmula no es válida.</li>
</ol>
<div class="mnemo"><b>Preguntas de metarrazonamiento.</b> «X no es válida» ⇒ hay una I con Xᴵ = F. Si X = ¬F ∨ G (≡ F → G), esa I da F = T y G = F: F es satisfacible y G no es válida. Escribe siempre los valores que fuerza esa I y comprueba cada opción en ella.</div>
<div class="trap"><b>Trampas típicas.</b> Si las premisas son inconsistentes, el razonamiento es correcto sea cual sea la conclusión. Un contramodelo tiene que hacer T <b>todas</b> las premisas. Y en el método de contradicción no basta con encontrar una contradicción en un caso: hacen falta en todos.</div>
<details class="self"><summary>Explícalo: ¿por qué &#123;p → q, q&#125; ⊨ p no es correcto?</summary><p>Con p = F y q = T las dos premisas son T y la conclusión F: es un contramodelo (la falacia de afirmar el consecuente).</p></details>
<TopicEnd topic="p2" />
</section>

<section class="card" data-topic="p3">
<h2 style="margin-top:0">3 · Forma clausal, resolución y deducción natural</h2>
<p><b>Literal:</b> p o ¬p. <b>Cláusula:</b> disyunción de literales. <b>FNC (CNF):</b> conjunción de cláusulas. <b>FND (DNF):</b> disyunción de conjunciones de literales. <b>Forma clausal:</b> el conjunto de cláusulas de la FNC, &#123;¬p ∨ q, ¬p ∨ r ∨ ¬s, p&#125;.</p>
<ol class="tight">
<li>Quitar ↔ y →.</li>
<li>Meter ¬ hacia dentro (De Morgan, ¬¬).</li>
<li>Distribuir ∨ sobre ∧.</li>
<li>Simplificar: quitar las cláusulas con un literal y su negación, los literales repetidos y las cláusulas que contienen a otra (absorción).</li>
</ol>
<p>Ejemplo del tema: <span class="fx">¬p ∨ q → ¬(q ∧ r)</span> ≡ <span class="fx">(p ∧ ¬q) ∨ ¬q ∨ ¬r</span> ≡ <span class="fx">(p ∨ ¬q ∨ ¬r) ∧ (¬q ∨ ¬r)</span> ≡ <span class="fx">¬q ∨ ¬r</span> (absorción). Forma clausal: &#123;¬q ∨ ¬r&#125;.</p>
<p><b>□</b> (cláusula vacía) ≡ F, insatisfacible. <b>∅</b> (conjunto sin cláusulas) es válido. <b>Horn:</b> como mucho un literal positivo: hecho H, objetivo ¬G₁ ∨ … ∨ ¬Gₙ, regla H ∨ ¬G₁ ∨ … ∨ ¬Gₙ.</p>
<h3>Resolución</h3>
<p>De <span class="fx">L ∨ F</span> y <span class="fx">Lᶜ ∨ G</span> sale <span class="fx">F ∨ G</span>. Para demostrar Γ ⊨ Q: pasa a forma clausal las premisas y ¬Q, y aplica la regla añadiendo cada resolvente al conjunto. Si aparece □, el conjunto es inconsistente y el razonamiento es correcto. Si se acaban los pares sin □, es consistente.</p>
<p>Ejemplo del paraguas: &#123;¬p ∨ q ∨ r, ¬r, p, ¬q&#125; → ¬p ∨ q (con ¬r) → q (con p) → □ (con ¬q).</p>
<div class="trap"><b>Un par cada vez.</b> p ∨ q y ¬p ∨ ¬q no dan □: dan q ∨ ¬q o p ∨ ¬p. Y no olvides negar la conclusión antes de pasarla a cláusulas.</div>
<h3>Deducción natural</h3>
<div class="tablewrap"><table>
<tbody><tr><th>Regla</th><th>Qué hace</th><th>Cómo se cita</th></tr>
<tr><td>∧I / ∧E</td><td>De A y B, A ∧ B · de A ∧ B, A (o B)</td><td>∧I 2,3 · ∧E 1</td></tr>
<tr><td>∨I / ∨E</td><td>De A, A ∨ B · de A ∨ B, A → C y B → C, C</td><td>∨I 4 · ∨E 4,1,10</td></tr>
<tr><td>→I / →E</td><td>Una caja que supone A y llega a B ⇒ A → B · de A y A → B, B (modus ponens)</td><td>→I 3-5 · →E 1,3</td></tr>
<tr><td>↔I / ↔E</td><td>De A → B y B → A, A ↔ B · de A ↔ B, A → B (o B → A)</td><td>↔I 6,11 · ↔E 2</td></tr>
<tr><td>¬I</td><td>Una caja que supone A y llega a B ∧ ¬B ⇒ ¬A</td><td>¬I 5-7</td></tr>
<tr><td>¬E</td><td>Una caja que supone ¬A y llega a B ∧ ¬B ⇒ A</td><td>¬E 6-8</td></tr>
<tr><td>T-I, T-E, F-I, F-E</td><td>A ∨ ¬A ⇔ T · de A ∧ ¬A, F · de F, cualquier A</td><td></td></tr>
</tbody></table></div>
<p class="small muted">En el Campus Virtual las reglas se escriben al revés: “I →” = →I, “E ∼” = ¬E, “E ∨” = ∨E.</p>
<div class="mnemo"><b>Cómo leer una caja.</b> Mira la línea que va justo después de la caja: si es A → B, se cerró con →I; si es ¬A (con A la suposición), con ¬I; si es A y la suposición era ¬A, con ¬E. Justo antes de esa línea, dentro de la caja, suele estar la contradicción B ∧ ¬B (∧I). Para demostrar A → B, supón A; para demostrar ¬A, supón A; para usar A ∨ B, prepara A → C y B → C.</div>
<p><b>Propiedades:</b> la resolución y la deducción natural son <b>correctas</b> (Γ ⊢ Q ⇒ Γ ⊨ Q) y <b>completas</b> (Γ ⊨ Q ⇒ Γ ⊢ Q). La lógica proposicional es decidible; SAT fue el primer problema NP-completo.</p>
<details class="self"><summary>Explícalo: en la demostración del examen 20/21, ¿por qué la línea 9 (r) se justifica con ¬E 6-8 y no con ¬I?</summary><p>La caja 6-8 supone ¬r y llega a s ∧ ¬s. Concluir r a partir de la suposición ¬r quita la negación (¬E). ¬I habría sido suponer r y concluir ¬r.</p></details>
<TopicEnd topic="p3" labs={[['nd', 'Completar demostraciones']]} />
</section>

<section class="card" data-topic="q1">
<h2 style="margin-top:0">4 · Lógica de predicados: sintaxis y formalización</h2>
<p>L1 añade a las conectivas <b>constantes</b> (a, b, john), <b>funciones</b> (f(X), motherOf(X)), <b>variables</b> (X, Y), <b>predicados</b> (p(X,Y), Dog(X)) y los <b>cuantificadores</b> ∀ y ∃. La aridad es el número de argumentos.</p>
<ul class="tight">
<li><b>Término</b>: una constante, una variable o una función aplicada a términos. Al evaluarlo da un objeto, no T/F.</li>
<li><b>Fórmula atómica</b>: un predicado aplicado a términos. Al evaluarla da T/F. P(Q(X)) no está bien formada, y ¬f(x) tampoco.</li>
<li><b>Precedencia</b>: ¬, ∀ y ∃ son los que más ligan. En <span class="fx">∀X p(X) → q(X)</span> el ámbito de ∀X es solo p(X), y la X de q(X) está libre.</li>
<li>Una variable está <b>ligada</b> si está en el ámbito de un cuantificador suyo, y <b>libre</b> si no. Si hay varios, la liga el más cercano. Una <b>fórmula cerrada</b> no tiene variables libres, y el resultado de una formalización siempre tiene que serlo.</li>
</ul>
<div class="tablewrap"><table>
<tbody><tr><th>Frase</th><th>Fórmula</th></tr>
<tr><td>All p are q</td><td class="fx">∀X (p(X) → q(X))</td></tr>
<tr><td>Only p are q</td><td class="fx">∀X (q(X) → p(X))</td></tr>
<tr><td>No p is q</td><td class="fx">∀X (p(X) → ¬q(X)) ≡ ¬∃X (p(X) ∧ q(X))</td></tr>
<tr><td>Some p are q</td><td class="fx">∃X (p(X) ∧ q(X))</td></tr>
<tr><td>Not all p are q</td><td class="fx">¬∀X (p(X) → q(X)) ≡ ∃X (p(X) ∧ ¬q(X))</td></tr>
<tr><td>Every flea hounds some dragon</td><td class="fx">∀Y [F(Y) → ∃X (D(X) ∧ H(Y,X))]</td></tr>
<tr><td>Some fleas hound all dragons</td><td class="fx">∃Y [F(Y) ∧ ∀X (D(X) → H(Y,X))]</td></tr>
<tr><td>Everybody lives somewhere / there is a place where everybody lives</td><td class="fx">∀X ∃Y Lives(X,Y) / ∃Y ∀X Lives(X,Y)</td></tr>
</tbody></table></div>
<div class="mnemo"><b>∀ con →, ∃ con ∧.</b> ∀X (A ∧ B) dice que todo el dominio es A y B. ∃X (A → B) se cumple con cualquier cosa que no sea A. Casi siempre son errores, y por eso son las opciones falsas favoritas.</div>
<div class="trap"><b>Trampas típicas.</b> El orden de los argumentos: con R(X,Y) = “X reads Y”, “X is read by somebody” es ∃Y R(Y,X). El orden de ∀ y ∃ cambia el significado. “Necessary” funciona como en L0: “for all students to pass it is necessary that some professor explains well” es ∀x (S(x) → P(x)) → ∃x (Pr(x) ∧ E(x)).</div>
<details class="self"><summary>Explícalo: ¿por qué ∀x∃y A(x,y) ∧ B(x,y) no es una fórmula cerrada?</summary><p>Los cuantificadores solo alcanzan a A(x,y); en B(x,y), x e y están libres. Con paréntesis, ∀x∃y (A(x,y) ∧ B(x,y)) sí lo sería.</p></details>
<TopicEnd topic="q1" />
</section>

<section class="card" data-topic="q2">
<h2 style="margin-top:0">5 · Semántica en L1: interpretaciones y árboles Y/O</h2>
<p>Una <b>interpretación</b> consta de un dominio D <b>no vacío</b>, un elemento de D para cada constante, una función Dⁿ → D para cada función y una función Dⁿ → &#123;T, F&#125; para cada predicado. Puede haber infinitas interpretaciones, así que <b>no hay tablas de verdad</b>.</p>
<p>∀X G(X) es T si G es T para <b>todos</b> los elementos de D; ∃X G(X), si es T para <b>alguno</b>. En dominios finitos se evalúa con un <b>árbol Y/O</b>: cada ∀ es un nodo Y y cada ∃ un nodo O. Un ¬ invierte el resultado del subárbol.</p>
<p>Ejemplo del examen 20/21: <span class="fx">∀Y¬∀X (p(X,Y) → q(X) ∨ r(Y))</span> con D = &#123;1, 2&#125;, p = “X ≥ Y”, q = “X is odd”, r = “X &gt; 5”.</p>
<ul class="ao"><li><span class="aoq">∀Y</span> nodo Y ⇒ <b class="tv">T</b>
<ul class="ao"><li><span class="aob">Y = 1</span> <span class="aoq">¬</span>∀X(…): ∀X es <b class="fv">F</b> porque con X = 2: p(2,1) = T, q(2) ∨ r(1) = F ⇒ la rama es <b class="tv">T</b></li>
<li><span class="aob">Y = 2</span> <span class="aoq">¬</span>∀X(…): con X = 2: p(2,2) = T, q(2) ∨ r(2) = F ⇒ ∀X es F ⇒ la rama es <b class="tv">T</b></li></ul></li></ul>
<div class="mnemo"><b>Truco para las preguntas de «marca las fórmulas verdaderas».</b> Todas comparten el núcleo: calcula una vez la tabla K(X,Y) para cada par y luego lee cada prefijo en la tabla. ∃X∀Y: ¿hay una fila entera de T? ∀X∃Y: ¿todas las filas tienen alguna T? Un ¬ entre cuantificadores cambia T por F en el nivel que niega.</div>
<h3>Equivalencias con cuantificadores</h3>
<div class="tablewrap"><table>
<tbody><tr><th>Se cumple</th><th>No se cumple (solo ⊨ en una dirección)</th></tr>
<tr><td class="fx">¬∀X G ≡ ∃X ¬G · ¬∃X G ≡ ∀X ¬G</td><td class="fx">∀X (G ∨ H) ⊭ ∀X G ∨ ∀X H <span class="muted">(todos aprueban o suspenden)</span></td></tr>
<tr><td class="fx">∀X (G ∧ H) ≡ ∀X G ∧ ∀X H · ∃X (G ∨ H) ≡ ∃X G ∨ ∃X H</td><td class="fx">∃X G ∧ ∃X H ⊭ ∃X (G ∧ H) <span class="muted">(estudiantes y trabajadores)</span></td></tr>
<tr><td class="fx">∀X∀Y ≡ ∀Y∀X · ∃X∃Y ≡ ∃Y∃X</td><td class="fx">∀Y∃X G ⊭ ∃X∀Y G <span class="muted">(todos salen con alguien)</span></td></tr>
<tr><td>Si X no aparece en H: <span class="fx">H ∨ ∀X G(X) ≡ ∀X (H ∨ G(X))</span>, y lo mismo con ∧ y con ∃</td><td>Las direcciones que sí se cumplen: <span class="fx">∀X G ∨ ∀X H ⊨ ∀X (G ∨ H)</span>, <span class="fx">∃X (G ∧ H) ⊨ ∃X G ∧ ∃X H</span>, <span class="fx">∃X∀Y G ⊨ ∀Y∃X G</span></td></tr>
</tbody></table></div>
<div class="trap"><b>Trampas típicas.</b> ∃X (cow(X) → good(X)) es T en cuanto algo no es una vaca. ∀X p(X) → ∃X p(X) es válida porque el dominio no puede estar vacío. Al evaluar, basta una rama F para tumbar un ∀ y una rama T para un ∃: no hace falta dibujar el árbol entero para saber el resultado, pero en el examen escrito sí hay que justificarlo.</div>
<details class="self"><summary>Explícalo: con D = &#123;1,2&#125;, p = “X = Y” y q = “X is odd”, ¿por qué ∀X∃Y (p(X,Y) → q(X)) es T y ∀X (∃Y p(X,Y) → q(X)) es F?</summary><p>En la primera, para X = 2 puedes elegir Y = 1, que hace falso el antecedente. En la segunda, ∃Y p(2,Y) es T (Y = 2) y q(2) es F, así que la implicación es F para X = 2.</p></details>
<TopicEnd topic="q2" labs={[['ao', 'Generar árboles Y/O']]} />
</section>

<section class="card" data-topic="q3">
<h2 style="margin-top:0">6 · Forma clausal, unificación y resolución general</h2>
<p>La resolución en L1 necesita cláusulas. Pasos (la demostración constructiva del teorema de Skolem):</p>
<ol class="tight">
<li>Quitar ↔ y →.</li>
<li>Meter ¬ hacia dentro (De Morgan, también con cuantificadores).</li>
<li>Renombrar variables si dos cuantificadores usan el mismo nombre.</li>
<li>Llevar los cuantificadores a la izquierda <b>sin cambiar su orden</b> (distributividad restringida).</li>
<li>Quitar los ∃ (skolemizar): ∃X sin ningún ∀ delante ⇒ constante nueva (X/a); ∃Y con ∀X₁…∀Xₘ delante ⇒ función nueva Y/f(X₁,…,Xₘ). A partir de aquí la fórmula es <b>≡sat</b> (equisatisfacible), no equivalente.</li>
<li>Pasar el núcleo a FNC: es la <b>forma normal de Skolem</b> (SNF).</li>
<li>Quitar los ∀ y escribir cada cláusula por separado.</li>
</ol>
<p>Ejemplo del examen 20/21: <span class="fx">∀Y [¬∃X r(f(X),Y) → ¬∃Z (q(Z) ∨ p(Y,Z))]</span> ≡ <span class="fx">∀Y [∃X r(f(X),Y) ∨ ∀Z (¬q(Z) ∧ ¬p(Y,Z))]</span> ≡ <span class="fx">∀Y∃X∀Z [r(f(X),Y) ∨ (¬q(Z) ∧ ¬p(Y,Z))]</span> ≡sat (X/g(Y)) … ⇒ <span class="fx">&#123;r(f(g(Y)),Y) ∨ ¬q(Z), r(f(g(Y)),Y) ∨ ¬p(Y,Z)&#125;</span>.</p>
<h3>Sustituciones</h3>
<p>σ = &#123;V₁/t₁, …&#125;: cada variable se cambia por su término en todas sus apariciones, todas a la vez. Ninguna variable puede ir a un término que la contenga (&#123;X/f(X)&#125; no vale). <b>Composición σ₁σ₂</b>: (1) aplica σ₂ a los <b>términos</b> de σ₁ y quita los X/X; (2) añade los pares de σ₂ cuya variable no está en σ₁. No es conmutativa: con σ₁ = &#123;Z/g(X,Y)&#125; y σ₂ = &#123;X/a, Y/b, W/c, Z/d&#125;, σ₁σ₂ = &#123;Z/g(a,b), X/a, Y/b, W/c&#125; y σ₂σ₁ = σ₂.</p>
<h3>Algoritmo de unificación</h3>
<ol class="tight">
<li>μ₀ = &#123; &#125;.</li>
<li>Calcula el conjunto de discrepancia D(Tμᵢ): la primera posición, de izquierda a derecha, en la que las expresiones difieren.</li>
<li>Si D tiene dos términos que empiezan por símbolos distintos (a y b, a y f(…), f y g), o una variable X contra un término que contiene X, <b>no es unificable</b>.</li>
<li>Si no, δ = &#123;X/t&#125; y <b>μᵢ₊₁ = μᵢδ</b> (composición: δ se aplica a lo que ya tienes).</li>
<li>Repite hasta que las expresiones sean idénticas: μ es el umg (<i>mgu</i>).</li>
</ol>
<p>Ejemplo: &#123;p(X, a, f(g(Y))), p(f(Z), Z, f(U))&#125; → X/f(Z) → Z/a (y X/f(Z) pasa a X/f(a)) → U/g(Y): umg = &#123;X/f(a), Z/a, U/g(Y)&#125;.</p>
<div class="trap"><b>Trampas de unificación.</b> No componer (dejar X/f(Z) cuando Z ya es a). Olvidar un par. Escribir b/f(a) (una constante nunca se sustituye). No renombrar: p(X,Y) y p(Y,f(X)) de cláusulas distintas sí unifican tras renombrar una de ellas.</div>
<h3>Resolución general</h3>
<p>De <span class="fx">G ∨ ¬E₁</span> y <span class="fx">H ∨ E₂</span> con σ = umg(E₁, E₂) sale <span class="fx">Gσ ∨ Hσ</span>; si unifican varios literales, se eliminan todos a la vez. Para demostrar Φ ⊨ G: pasa a forma clausal las premisas y ¬G (¬∃X q(X) da ¬q(X), con una variable), renombra las variables entre cláusulas y resuelve hasta □.</p>
<p>Ejemplo del examen 20/21: &#123;p(X) ∨ ¬r(X,f(Y)), q(X) ∨ r(X,Y), ¬p(a), ¬q(X)&#125; → ¬r(a,f(Y)) con &#123;X/a&#125; → q(a) con &#123;X₂/a, Y₂/f(Y)&#125; → □ con &#123;X/a&#125;.</p>
<p><b>Estrategias:</b> en anchura (todas las resolventes de cada nivel) o conjunto soporte (las cláusulas de la conclusión negada y sus descendientes); la resolución SLD de Prolog es un caso particular de la segunda.</p>
<details class="self"><summary>Explícalo: en el simulacro 2, ¿por qué vale P(b) para ∀x (R(x) → ∃x P(x))?</summary><p>El ∃x interior es otra variable que no depende de la x exterior: ∀x (¬R(x) ∨ ∃z P(z)) ≡ ∀x ¬R(x) ∨ ∃z P(z), y ese ∃ puede pasar delante y dar una constante. Con f(x) también sería equisatisfacible.</p></details>
<TopicEnd topic="q3" labs={[['mgu', 'Practicar la unificación']]} />
</section>

<section class="card" data-topic="q4">
<h2 style="margin-top:0">7 · Deducción natural en L1 y propiedades</h2>
<div class="tablewrap"><table>
<tbody><tr><th>Regla</th><th>Qué hace</th><th>Condición</th></tr>
<tr><td>∀E</td><td>De ∀X A(X), A(a) para cualquier término</td><td>—</td></tr>
<tr><td>∀I</td><td>Una caja que empieza con «(t) libre» y deriva A(t) ⇒ ∀X A(X)</td><td>t no aparece en ninguna caja abierta antes</td></tr>
<tr><td>∃I</td><td>De A(a), ∃X A(X)</td><td>—</td></tr>
<tr><td>∃E</td><td>De ∃X A(X) y una caja que supone «A(t), t libre» y llega a B ⇒ B</td><td>t libre y t ∉ B</td></tr>
</tbody></table></div>
<p>Ejemplo del examen 19/20, &#123;∃X p(X), ∀X (q(X) → ¬p(X))&#125; ⊢ ∃X ¬q(X):</p>
<pre>1.  ∃X p(X)                 Premisa
2.  ∀X (q(X) → ¬p(X))       Premisa
┌ 3.  p(a), a libre         Suposición
│ 4.  q(a) → ¬p(a)          ∀E 2
│ ┌ 5.  q(a)                Suposición
│ │ 6.  ¬p(a)               →E 4,5
│ └ 7.  p(a) ∧ ¬p(a)        ∧I 3,6
│ 8.  ¬q(a)                 ¬I 5-7
└ 9.  ∃X ¬q(X)              ∃I 8
10. ∃X ¬q(X)                ∃E 1,3-9</pre>
<div class="mnemo"><b>Patrón.</b> Si hay una premisa con ∃, abre primero su caja de ∃E con un testigo nuevo y trabaja dentro; la última línea de la caja se repite fuera con ∃E. Si el objetivo es ∀X A(X), abre una caja con «(t) libre». Las premisas con ∀ se particularizan con ∀E al término que necesites.</div>
<div class="trap"><b>Mal uso típico (diapositivas).</b> Con ∃X P(X) y ∃X Q(X) no puedes suponer P(a) y Q(a) con la misma a: en la segunda caja a ya no está libre. Por eso &#123;∃X P(X), ∃X Q(X)&#125; ⊬ ∃X (P(X) ∧ Q(X)), y de hecho no es consecuencia lógica.</div>
<p><b>Propiedades:</b> la lógica de predicados es <b>semidecidible</b>: si Γ ⊨ Q se puede demostrar en tiempo finito, pero si no, ningún algoritmo garantiza que vaya a parar. La resolución general y la deducción natural son correctas y completas. L0 es de orden cero y L1 de primer orden; hay lógicas de orden superior y extensiones (temporal, difusa…).</p>
<details class="self"><summary>Explícalo: ¿por qué se puede demostrar &#123;∃X∀Y P(X,Y)&#125; ⊢ ∀Y∃X P(X,Y), pero no al revés?</summary><p>Con el testigo a de la premisa, para cualquier b libre tienes P(a,b) y ∃X P(X,b). Al revés, cada Y podría tener una X distinta: no hay un testigo común, y el razonamiento no es correcto.</p></details>
<TopicEnd topic="q4" labs={[['nd', 'Completar demostraciones']]} />
</section>
