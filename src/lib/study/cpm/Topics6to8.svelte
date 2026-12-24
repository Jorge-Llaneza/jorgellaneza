<script>
  /** Resúmenes de los temas 6 a 8 y de las prácticas 8 a 11. */
  import TopicEnd from '../components/TopicEnd.svelte';
</script>

<section class="card" data-topic="d">
<h2 style="margin-top:0">Tema 6 · Técnicas de diseño (Design techniques)</h2>
<p>Con los requisitos claros y la audiencia modelada (personas-escenarios), la fase <b>producir soluciones de diseño</b> del DCU pasa por tres artefactos de fidelidad creciente:</p>
<svg class="svgfig" viewBox="0 0 600 130" role="img" aria-label="Wireframe, mockup y prototipo: de estructura a aspecto y a interacción, con tests de usuario en cada paso">
<rect class="f2" x="10" y="20" width="170" height="70" rx="8"/><rect class="f1" x="215" y="20" width="170" height="70" rx="8"/><rect class="f1" x="420" y="20" width="170" height="70" rx="8" style="stroke-width:2.5"/>
<text x="95" y="48" text-anchor="middle" font-weight="600">Wireframe</text><text x="95" y="70" text-anchor="middle">estructura · funciones</text>
<text x="300" y="48" text-anchor="middle" font-weight="600">Mockup</text><text x="300" y="70" text-anchor="middle">aspecto · estático</text>
<text x="505" y="48" text-anchor="middle" font-weight="600">Prototipo</text><text x="505" y="70" text-anchor="middle">funciona · se testea</text>
<path class="ln" d="M182 55h30M387 55h30"/><path class="ln" d="M206 50l6 5-6 5M411 50l6 5-6 5"/>
<text x="300" y="118" text-anchor="middle" class="small">tests con usuarios en cada etapa: «All the time!»</text>
</svg>
<div class="tablewrap"><table>
<tbody><tr><th></th><th>Qué es</th><th>Objetivos</th></tr>
<tr><td><b>Wireframe</b></td><td>Ilustración 2D de la interfaz: <b>reparto del espacio y prioridad del contenido</b>, funcionalidades y comportamiento deseado. <b>Sin</b> tipografía, color ni gráficos.</td><td>Determinar la funcionalidad, la <b>ubicación</b> de cada elemento y las <b>conexiones entre vistas</b>. Herramienta para que el equipo decida la estructura.</td></tr>
<tr><td><b>Mockup</b></td><td>Composición gráfica completa que usa el wireframe como plantilla: paleta, tipografía, iconos. <b>Estático</b>: no funciona.</td><td>Ver cómo quedará el producto y hacerse una idea de cómo funcionará; enseñarlo y probarlo con el cliente; los cambios aún cuestan poco. De él se puede derivar una <b>guía de estilo</b>.</td></tr>
<tr><td><b>Prototipo</b></td><td>Versión <b>operativa</b> (aunque sea parcial), fácil de ampliar y modificar: navegación, paleta, iconografía, descripción de la interacción, UX.</td><td><b>Tests de usabilidad con usuarios reales</b>, datos de interacción, detectar problemas antes de producir, ahorrar horas (menos versiones).</td></tr>
</tbody></table></div>
<h3>Card sorting</h3>
<p>Técnica de UX para diseñar, organizar y evaluar la <b>arquitectura de información</b>: se dan al usuario cartas con los <b>conceptos del mapa de contenidos</b> y se observa cómo los agrupa. Objetivo: que todo esté donde el usuario espera encontrarlo. En persona (post-its) u online (OptimalSort). Revela el <b>modelo mental</b>, qué contenido importa más y cómo etiquetar; responde «¿agrupo por…?, ¿cuántas categorías?, ¿cómo llamo a cada grupo?». Muy útil en tiendas, sitios educativos o de noticias.</p>
<div class="trap"><b>Trampa clásica.</b> Card sorting clasifica <b>contenidos</b>, no usuarios, y las cartas no representan personas.</div>
<h3>Estándares y guías de estilo</h3>
<ul class="tight">
<li><b>Principios</b>: ideas abstractas y abiertas («dar feedback», «apoyar la memoria a corto plazo»).</li>
<li><b>Reglas</b>: concretas. <b>Estándares</b> = obligatorios, acordados por un comité oficial (QWERTY; hardware → ergonomía: inclinación del teclado &lt; 25º). <b>Guías de estilo</b> = prácticas sugeridas.</li>
<li>Comités: <b>ISO</b> (el más activo en IU: ISO 9241 <i>Ergonomics of Human System Interaction</i>; ISO 23973 <i>Software ergonomics for WWW user interfaces</i>), ANSI, IEEE, CEN (Comité Européen de Normalisation) y W3C (web, gratis).</li>
<li>Las guías dicen <b>cuándo</b> usar cada widget, <b>cómo organizarlo</b> y las <b>técnicas de interacción</b>. Ejemplo: radio buttons para opciones excluyentes, agrupados y usables con ratón y mnemónico. Ventaja principal: <b>consistencia</b>.</li>
<li>Tipos: <b>comerciales</b> (Apple, IBM, Microsoft, Sun, Android) y <b>corporativas</b> (uso interno, como la de la UPV). La de la asignatura: <b>Java Look and Feel Design Guidelines</b> (+ <i>Advanced Topics</i>), de Sun.</li>
</ul>
<details class="self"><summary>Explícalo: ¿por qué un mockup no sirve para medir tiempos de tarea?</summary><p>Porque es estático: no funciona. Para obtener datos de interacción con usuarios reales hace falta un prototipo.</p></details>
<TopicEnd topic="d" />
</section>

<section class="card" data-topic="i">
<h2 style="margin-top:0">Tema 7 · Internacionalización: conceptos</h2>
<ul class="tight">
<li><b>i18n</b> (internacionalización): diseñar el producto para poder adaptarlo a idiomas y regiones <b>sin cambios de ingeniería</b>. No hay nada dependiente del idioma en el código; los textos no están <i>hardcodeados</i> y se cargan dinámicamente.</li>
<li><b>l10n</b> (localización): adaptar un software ya internacionalizado a una región concreta, <b>traduciendo</b> y añadiendo componentes específicos. Cada país es un locale distinto aunque comparta idioma (España/México: moneda, fechas, números).</li>
</ul>
<p><b>Mal hecho:</b> versión para un idioma y después copiar el código para traducirlo (tantas versiones como adaptaciones). <b>Bien hecho:</b> localizaciones rápidas, sin recompilar, una sola versión del código (mantenimiento barato), distribución mundial, más mercado. Cita de Richard Ishida (W3C): traducir después es mucho más caro que diseñar para varios idiomas desde el principio.</p>
<h3>Qué cambia entre localizaciones</h3>
<div class="tablewrap"><table>
<tbody><tr><th>Elemento</th><th>Ejemplos de las diapositivas</th></tr>
<tr><td>Fechas y calendarios</td><td>Gregoriano, budista, chino, hebreo. «23 de abril de 1985» (España), 23/4/85 (Dinamarca), 1985-04-23 (Suecia).</td></tr>
<tr><td>Horas</td><td>8:32 (EE. UU.), 20:32 (Canadá), 20.32 Uhr (Alemania).</td></tr>
<tr><td>Números y monedas</td><td>EE. UU. $1,234.56 (coma de miles) · Europa 1.234,56. Billion 10⁹ ≠ billón 10¹².</td></tr>
<tr><td>Unidades</td><td>Métrico vs imperial; Celsius/Fahrenheit. Mars Climate Orbiter: perdido por usar unidades inglesas.</td></tr>
<tr><td>Papel, direcciones, puntuación</td><td>A4 vs letter/legal/ledger; EE. UU.: número + calle; ¿ ¡ no existen en otros idiomas; la interrogación griega parece «;».</td></tr>
<tr><td>Colores e iconos</td><td>Rojo/verde en China; blanco: pureza (EE. UU.) / muerte (Japón); ✓ = error en Japón; gestos ofensivos en Grecia y Brasil.</td></tr>
<tr><td>Escritura</td><td>Idiomas de derecha a izquierda.</td></tr>
</tbody></table></div>
<p><b>Aspectos lingüísticos:</b> las palabras se alargan o acortan (deja sitio en botones y etiquetas), en mensajes compuestos <b>cambia el orden de las variables</b>, cambia el orden de la navegación (yahoo.es vs it.yahoo.com). <b>Culturales:</b> prioridades distintas, contenidos ofensivos, restricciones legales.</p>
<div class="mnemo"><b>El proceso.</b> Desacoplar el <b>código</b> (lógica, igual en todos los países) de los <b>datos</b> (cadenas, mensajes, iconos…). Resultado: un único código fuente + un <i>resource bundle</i> por localización. Dos tipos de contenido: fechas, números y monedas <b>se formatean en código</b>; los textos <b>se leen de ficheros</b>.</div>
<details class="self"><summary>Explícalo: ¿por qué no basta con traducir los textos de un mensaje como «Hay 268 errores en el fichero X»?</summary><p>Porque en otro idioma las variables pueden ir en otro orden («Die Datei X enthält 268 Fehler»). Si el mensaje se construye concatenando trozos en orden fijo, la traducción queda mal.</p></details>
<TopicEnd topic="i" />
</section>

<section class="card" data-topic="j">
<h2 style="margin-top:0">Tema 7 · Internacionalización en Java</h2>
<div class="tablewrap"><table>
<tbody><tr><th>Clase</th><th>Paquete</th><th>Para qué</th></tr>
<tr><td><code>Locale</code></td><td>java.util</td><td>Idioma (ISO 639, minúsculas) + país (ISO 3166, mayúsculas): <code>new Locale("es", "ES")</code>.</td></tr>
<tr><td><code>ResourceBundle</code></td><td>java.util</td><td>Objetos específicos de una localización: los textos.</td></tr>
<tr><td><code>NumberFormat</code></td><td>java.text</td><td>Números, monedas, porcentajes según el Locale.</td></tr>
<tr><td><code>DateFormat</code></td><td>java.text</td><td>Fechas y horas según el Locale (SHORT, MEDIUM, LONG, FULL).</td></tr>
</tbody></table></div>
<p>Pasos con la clase <code>Saludo</code>: 1) identificar lo que se localiza, 2) crear un <code>.properties</code> por localización, 3) adaptar la clase:</p>
<pre>Locale loc = Locale.getDefault(Locale.Category.FORMAT);   // o new Locale("es")
ResourceBundle msg = ResourceBundle.getBundle("Textos", loc);
System.out.println(msg.getString("texto1"));

// Ejemplo 2: formatos
DateFormat.getDateInstance(DateFormat.LONG, loc).format(fechaHora);
DateFormat.getTimeInstance(DateFormat.LONG, loc).format(fechaHora);
NumberFormat.getNumberInstance().format(123456.78);</pre>
<pre># Textos_es.properties          # Textos_en.properties
texto1 = Hola                   texto1 = Hello
texto2 = Escuela de Ingeniería  texto2 = School of Computer Engineering</pre>
<ul class="tight">
<li>Nombres: <code>Base_idioma[_PAÍS].properties</code>. Las <b>claves</b> son iguales en todos; se traduce el <b>valor</b>. Comentarios con <code>#</code>.</li>
<li>Búsqueda: <code>Textos_es_MX</code> → <code>Textos_es</code> → <code>Textos</code> (el <b>base</b>, de reserva). Una clave que falta se busca en el padre; si no está en ninguno, <code>MissingResourceException</code>.</li>
<li>Idioma nuevo = <b>solo crear</b> <code>Textos_it.properties</code>. Ni tocar ni recompilar el código.</li>
<li>En los <code>.properties</code>: etiquetas, títulos, tooltips, mensajes, mnemónicos, rutas de imágenes. <b>No</b> importes ni fechas ya formateados.</li>
</ul>
<div class="trap"><b>Trampas de examen.</b> «Textos_fr_en.properties» no existe: un fichero por localización. Añadir un idioma no añade líneas <code>getString("t3")</code>. Textos, números, monedas y fechas <b>no</b> van todos en los .properties. Un <code>Textos.properties</code> en italiano es correcto: es el de reserva, así que sin fichero propio la app sale en italiano. Las diapositivas escriben «en UK», pero el código ISO es GB.</div>
<details class="self"><summary>Explícalo: con Locale("es","AR") y solo Textos.properties, Textos_es_ES.properties y Textos_en.properties, ¿qué fichero se usa?</summary><p>Textos.properties. La cadena es es_AR → es → base: el fichero de España no cuenta aunque sea del mismo idioma. Por eso conviene tener siempre un Textos_es.properties.</p></details>
<TopicEnd topic="j" labs={[['bundle', 'Taller de ResourceBundle']]} />
</section>

<section class="card" data-topic="h">
<h2 style="margin-top:0">Tema 8 · Soporte al usuario y ayuda</h2>
<p>La <b>documentación forma parte de la interfaz</b> y se evalúa en los tests de usabilidad: instalación, ayuda en línea, mensajes, tutoriales…</p>
<div class="tablewrap"><table>
<tbody><tr><th>Documento</th><th>Para qué</th></tr>
<tr><td>Guía de referencia rápida</td><td>Recordar acciones y herramientas habituales.</td></tr>
<tr><td>Ayuda en línea</td><td>Cuando el usuario se atasca en una tarea.</td></tr>
<tr><td>Manual</td><td>Guía completa y detallada.</td></tr>
<tr><td>Tutorial</td><td>Paso a paso, para usuarios nuevos.</td></tr>
</tbody></table></div>
<p><b>Características de la ayuda:</b> <b>disponibilidad</b> (desde cualquier punto, sin salir de la app), <b>precisión y detalle</b> (versión actual, todo el sistema), <b>consistencia</b> (contenido, terminología, estilo), <b>robustez</b> (funciona aunque la app falle), <b>flexibilidad</b> (cada usuario a su manera → hipertexto) y <b>no obstructiva</b>.</p>
<p><b>Diseño:</b> audiencia, temas, contenidos y estructura (referencias cruzadas, definición de términos, ayuda sensible al contexto). Usuarios: <b>novatos</b> (aprender tareas y términos; reglas del juego), <b>novatos en la aplicación</b> (saben informática), <b>intermedios</b> (recordar órdenes y funciones) y <b>expertos</b> (sintaxis, aceleradores, atajos).</p>
<p><b>Estructura:</b> jerárquica (tabla de contenidos e índice: listan todos los temas), navegación secuencial (visión de conjunto, para novatos), referencias cruzadas (hipertexto) y búsqueda. <b>Texto:</b> claro y conciso, breve (en pantalla se lee un <b>30% más lento</b>), párrafos cortos, espacios en blanco, resaltado, gráficos y diseño consistente.</p>
<h3>Hipertexto, HTML, CSS y XML</h3>
<ul class="tight">
<li><b>Hipertexto</b>: información no lineal, páginas unidas por enlaces (un enlace une dos páginas cualesquiera; varios por página). <b>Hipermedia</b> = hipertexto + multimedia.</li>
<li><b>HTML</b>: Tim Berners-Lee, 1991; lo estandariza el W3C; HTML 5. <code>&lt;h1&gt;</code>–<code>&lt;h6&gt;</code>, <code>&lt;p&gt;</code>, <code>&lt;br/&gt;</code>, <code>&lt;strong&gt;</code>, <code>&lt;em&gt;</code>, <code>&lt;u&gt;</code>, <code>&lt;ol&gt;</code>/<code>&lt;ul&gt;</code> con <code>&lt;li&gt;</code>, <code>&lt;a href&gt;</code>, <code>&lt;img src width height&gt;</code>.</li>
<li><b>CSS</b>: atributo <code>style</code>, bloque <code>&lt;style&gt;</code> en la cabecera o fichero <code>.css</code> enlazado con <code>&lt;link rel="stylesheet"&gt;</code>. Regla = <b>selector &#123;propiedad: valor;&#125;</b>. Fuentes con espacios entre comillas; colores <code>#ff0000</code>, <code>red</code> o <code>rgb(255,0,0)</code>.</li>
<li><b>XML</b>: metalenguaje; el usuario define las etiquetas.</li>
</ul>
<TopicEnd topic="h" />
</section>

<section class="card" data-topic="k">
<h2 style="margin-top:0">Tema 8 · JavaHelp, instalador y classpath</h2>
<p><b>JavaHelp</b>: extensión de Java para ayuda en línea, independiente de la plataforma. Configuración en <b>XML</b>, contenidos en <b>HTML</b>. Visor con panel de contenido y de navegación (vistas: tabla de contenidos, índice, búsqueda).</p>
<div class="tablewrap"><table>
<tbody><tr><th>Fichero</th><th>Qué hace</th><th>Ejemplo</th></tr>
<tr><td><b>HTML</b> (obligatorio)</td><td>Los contenidos, agrupados en carpetas.</td><td><code>fuentes/guardar.html</code></td></tr>
<tr><td><b>Map</b> <code>.jhm</code> (obligatorio)</td><td>Asocia <b>ids</b> (alias) a ficheros HTML.</td><td><code>&lt;mapID target="guardar" url="fuentes/guardar.html"/&gt;</code></td></tr>
<tr><td><b>HelpSet</b> <code>.hs</code> (obligatorio)</td><td>El <b>único que referencia la aplicación</b>; se carga primero. Título, map, <b>homeID</b> (página por defecto) y <b>vistas</b>.</td><td><code>&lt;view&gt;&lt;type&gt;javax.help.TOCView&lt;/type&gt;&lt;data&gt;TOC.xml&lt;/data&gt;</code></td></tr>
<tr><td><b>TOC</b></td><td>Estructura de la tabla de contenidos.</td><td><code>&lt;tocitem text="Guardar" target="guardar"/&gt;</code></td></tr>
<tr><td><b>Índice</b></td><td>Entradas del índice (target = id del map).</td><td><code>&lt;indexitem text="abrir documento" target="abrir"/&gt;</code></td></tr>
<tr><td><b>Búsqueda</b></td><td>Base de datos en la carpeta <code>JavaHelpSearch</code>, creada con <b>jhindexer</b> sobre la carpeta de los HTML.</td><td><code>jhindexer fuentes</code></td></tr>
</tbody></table></div>
<p><b>Herramientas:</b> <code>hsviewer</code> (muestra un helpset), <code>jhindexer</code> (crea la base de datos), <code>jhsearch</code> (prueba búsquedas). <b>Librerías:</b> <code>jh.jar</code> (estándar), <code>jhbasic.jar</code> (sin búsqueda), <code>jhtools.jar</code> (herramientas), <code>jhall.jar</code> (todo; la de prácticas).</p>
<div class="mnemo"><b>¿Qué toco si…?</b> Página nueva → map + TOC/índice (los que existan) + jhindexer (si hay buscador). Que sea la página por defecto → helpset (homeID). Solo cambia el texto de una página → solo jhindexer (si hay buscador). Añadir el buscador → jhindexer + vista en el helpset. Renombrar el HTML → map.</div>
<h3>Integrarla en la aplicación (URL, HelpSet, HelpBroker; jhall.jar)</h3>
<pre>import javax.help.*; import java.net.*;
URL hsURL = HelpSet.findHelpSet(null, "Help/Help.hs");    // en try/catch
HelpSet hs = new HelpSet(null, hsURL);
HelpBroker hb = hs.createHelpBroker();
hb.enableHelpKey(getRootPane(), "introduccion", hs);      // F1 en toda la ventana
hb.enableHelpOnButton(btAyuda, "introduccion", hs);       // botón o elemento de menú
hb.enableHelp(btGuardar, "guardar", hs);                  // sensible al contexto</pre>
<h3>Instalador y classpath</h3>
<p><b>InstallAnywhere</b>: carpeta del instalador; nombres del producto, del instalador, de la carpeta y de la app; ficheros a distribuir (con <b>jhall.jar</b> si hay JavaHelp; nunca <code>.project</code> ni <code>src</code>); clase con <code>main</code>; <b>classpath</b>; plataforma y si se incluye la JVM (opcional).</p>
<p><b>PATH</b>: dónde están los ejecutables. <b>CLASSPATH</b>: dónde busca la JVM las clases y jars.</p>
<div class="tablewrap"><table>
<tbody><tr><th>La clase está…</th><th>El classpath apunta a…</th></tr>
<tr><td>En el paquete por defecto (sin <code>package</code>)</td><td>La carpeta de la clase: <code>…\utilidades\graficos</code></td></tr>
<tr><td>En un paquete <code>com.graficos</code></td><td>La carpeta que <b>contiene</b> el paquete: <code>…\utilidades</code></td></tr>
<tr><td>Dentro de un jar</td><td>La ruta completa <b>con el nombre del jar</b>: <code>…\utilidades\graphics.jar</code></td></tr>
</tbody></table></div>
<p><code>set CLASSPATH=C:\Clases;C:\Otras</code> · ampliar: <code>set CLASSPATH=C:\Nueva;%CLASSPATH%</code> · ver: <code>set</code>.</p>
<div class="trap"><b>Fíjate en el <code>package</code>.</b> En 2015 la app declaraba <code>package geometria</code> → <code>…\aplicaciones</code>. En Theory 2, <code>Library</code> no tenía paquete → <code>…\applications\library</code>. Misma pregunta, distinta respuesta.</div>
<TopicEnd topic="k" labs={[['javahelp', 'Taller: qué tocar en JavaHelp'], ['classpath', 'Taller de classpath']]} />
</section>

<section class="card" data-topic="c">
<h2 style="margin-top:0">Prácticas 8–11 · Componentes, menús, contenedores y layouts</h2>
<p>Lo que entra de las prácticas son sus <b>fundamentos teóricos</b> (EII Music Player y la refactorización del TPV) y las reglas de la guía Java Look and Feel que ya preguntaban los parciales.</p>
<h3>Componentes</h3>
<ul class="tight">
<li><b>JList</b>: objetos de cualquier tipo (se ven con toString), en mayúscula y ordenados. Modos: <code>SINGLE_SELECTION</code>, <code>SINGLE_INTERVAL_SELECTION</code>, <code>MULTIPLE_INTERVAL_SELECTION</code>. <code>getSelectedValue</code>, <code>getSelectedIndex</code>, <code>getModel</code> (DefaultListModel). Una JList multiselección sustituye a un grupo de checkboxes; un combo nunca es multiselección.</li>
<li><b>JSlider</b>: valor numérico en un rango. Buena práctica: mostrarlo en un campo de texto que permita teclearlo, <code>txVolumen.setText(Integer.toString(slVolumen.getValue()))</code>. Avisa con ChangeListener.</li>
<li>También: <b>JProgressBar</b> (progreso), <b>JSpinner</b> (valores con flechas), <b>JTable</b> (filas y columnas), <b>JTree</b> (jerarquía), menús.</li>
</ul>
<h3>Contenedores y diálogos</h3>
<ul class="tight">
<li>JFrame, JDialog, JPanel, JScrollPane, <b>JTabbedPane</b>, JToolBar.</li>
<li><b>JTabbedPane</b>: varios paneles en el mismo espacio; pestañas arriba por defecto (<code>tabPlacement</code>), con <b>mnemónico</b>, sin varias filas; típico de preferencias. <code>addTab</code>, <code>getSelectedIndex</code>, <code>getSelectedComponent</code>, <code>setToolTipTextAt</code>, <code>setIconAt</code>, <code>setTitleAt</code>, <code>setEnabledAt</code>.</li>
<li>Diálogos estándar <b>JOptionPane, JColorChooser y JFileChooser: todos modales</b>. Un JDialog puede ser modal o no y tener botón por defecto.</li>
<li><b>JFileChooser</b> solo selecciona (abrir o guardar es cosa de la app): <code>showOpenDialog</code> / <code>showSaveDialog</code> / <code>showDialog</code> → <code>APPROVE_OPTION</code> o <code>CANCEL_OPTION</code>; <code>multiSelectionEnabled</code>; <code>getSelectedFile()</code>.</li>
</ul>
<h3>Layouts</h3>
<div class="tablewrap"><table>
<tbody><tr><th>Layout</th><th>Cómo coloca</th></tr>
<tr><td><b>BorderLayout</b> (JFrame, JDialog)</td><td>5 zonas. Norte/Sur se estiran a lo <b>ancho</b>, Este/Oeste a lo <b>alto</b>, Centro ocupa todo lo libre. Zona con la propiedad <b>constraints</b>; <code>hgap</code>/<code>vgap</code>.</td></tr>
<tr><td><b>FlowLayout</b> (JPanel, JScrollPane)</td><td>En fila, saltando de línea si no cabe.</td></tr>
<tr><td><b>GridLayout</b></td><td>Celdas de <b>idéntico</b> tamaño (tableros, botoneras).</td></tr>
<tr><td><b>GridBagLayout</b></td><td>Celdas de <b>distinto</b> tamaño.</td></tr>
<tr><td><b>BoxLayout</b></td><td>Una fila o una columna (JToolBar).</td></tr>
<tr><td><b>CardLayout</b></td><td>Un componente cada vez, ocupando todo; <code>first</code>, <code>last</code>, <code>next</code>, <code>previous</code>, <code>show</code>. Para paneles que cambian en ejecución.</td></tr>
</tbody></table></div>
<h3>Menús (guía Java L&amp;F)</h3>
<ul class="tight">
<li>Orden: Archivo (o el nombre de la app), Edición, Ver, Formato, otros, <b>Ayuda al final</b> (separador + «Acerca de»). Salir: último del primer menú, tras un separador.</li>
<li>Elementos breves, de una línea; separadores para agrupar; <b>sin segundo nivel</b> de submenús; «…» si la acción pide más datos.</li>
<li>Mnemónicos en todo. <b>Aceleradores</b> (Ctrl+…) solo en las opciones frecuentes: <code>setAccelerator(KeyStroke.getKeyStroke(KeyEvent.VK_S, InputEvent.CTRL_DOWN_MASK))</code>.</li>
<li>Si todos los elementos están deshabilitados, el <b>título sigue habilitado</b>. Radio buttons en menú (<code>JRadioButtonMenuItem</code> + ButtonGroup) para opciones excluyentes; checkbox para no excluyentes.</li>
<li>Lo que hay en un menú contextual también debe estar en la barra de menús.</li>
</ul>
<div class="trap"><b>Trampas de 2015.</b> El JPanel no usa GridLayout sino FlowLayout. GridBag no tiene celdas iguales. En BorderLayout la posición va en <b>constraints</b>, no en «position». JLabel no tiene <code>setMnemonic</code>: usa <code>setDisplayedMnemonic</code> + <code>setLabelFor</code>.</div>
<TopicEnd topic="c" />
</section>
