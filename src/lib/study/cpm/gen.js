/* CPM, segundo parcial y final. Generadores de ejercicios: cada make() devuelve una pregunta nueva
   {q, c?, o, a, m?, e (HTML), eh:1}. Enunciados en inglés, como el examen; explicaciones en castellano. */
import { rand as R, pick, shuffled as shuffle } from '#lib/random.js';
import { esc } from '#lib/html.js';
import { tr } from './i18n.js';
export const NONE="None of the answers is right.";

/* Pone la correcta entre distractores únicos; con probabilidad pNone la quita y la buena pasa a ser "None…". */
export function finish(right,wrong,n,pNone){
  const ds=[...new Set(wrong.filter(w=>w!==right))];
  const useNone=Math.random()<(pNone||0)&&ds.length>=n;
  const opts=useNone?shuffle(ds).slice(0,n):shuffle([right].concat(shuffle(ds).slice(0,n-1)));
  opts.push(NONE);
  return {o:opts,a:useNone?opts.length-1:opts.indexOf(right),none:useNone};
}

/* ---------- 1. Classpath ---------- */
const BASES=["C:\\Archivos de programa\\aplicaciones","C:\\Program Files\\apps","D:\\proyectos","C:\\cpm\\entregas","C:\\Users\\uo123456\\workspace"];
const LIBDIRS=["C:\\utilidades","C:\\libs","D:\\lib\\java","C:\\cpm\\librerias"];
const APPS=[["geometria","Aplicacion","Circulo","c1.calcularArea();","figuras"],["cine","Aplicacion","Pelicula","p.setTitulo(\"El Padrino\");","peliculas"],["biblioteca","Library","Book","b.setTitle(\"Aquitaine\");","books"],["uo.cpm.musica","Main","Cancion","c.play();","audio"],["com.tienda","Tpv","Pedido","p.calcularTotal();","pedidos"],["tienda","Tpv","Articulo","a.getPrecio();","catalogo"]];
const LIBPKGS=["util","modelo","uo.cpm.util"];
function genClasspath(){
  const [pkg0,main,cls,call,jar]=pick(APPS), base=pick(BASES), libDir=pick(LIBDIRS);
  const usePkg=Math.random()<0.7, pkg=usePkg?pkg0:null;
  const leaf=pkg?pkg.replace(/\./g,"\\"):pkg0.split(".").pop();
  const appDir=base+"\\"+leaf;                   // donde está Main.class
  const appRight=pkg?base:appDir, appWrong=pkg?appDir:base;
  const kind=pick(["jar","jar","dir","pkgdir"]);
  let libText,libRight,libWrong,lp=null;
  if(kind==="jar"){ libText=`The class ${cls} is inside the file ${jar}.jar, located in the folder ${libDir}.`; libRight=libDir+"\\"+jar+".jar"; libWrong=libDir; }
  else if(kind==="dir"){ libText=`The file ${cls}.class (default package, no package statement) is in the folder ${libDir}.`; libRight=libDir; libWrong=libDir+"\\"+cls+".class"; }
  else { lp=pick(LIBPKGS); const lpDir=lp.replace(/\./g,"\\"); libText=`The class ${lp}.${cls} (it declares package ${lp}) is in ${libDir}\\${lpDir}\\${cls}.class.`; libRight=libDir; libWrong=libDir+"\\"+lpDir; }
  const cp=(a,l)=>`Classpath=${a}; ${l}`;
  const right=cp(appRight,libRight);
  const wrong=[cp(appWrong,libRight),cp(appRight,libWrong),cp(appWrong,libWrong),cp(appRight+"\\"+main+".class",libRight),`Classpath=${appRight}`];
  const f=finish(right,wrong,4,0.2);
  const code=(pkg?`package ${pkg};\n`:"")+(lp?`import ${lp}.${cls};\n`:"")+`…\nclass ${main} {\n  public static void main(String[] args) {\n    …\n    ${cls} ${call.split(".")[0]} = new ${cls}();\n    ${call}\n    …\n  }\n}`;
  const e=tr('<p><b>Regla:</b> el classpath apunta a la <b>raíz</b> desde la que se resuelve el nombre completo de la clase.</p><ul class="tight">\n  <li>Aplicación: {a}</li>\n  <li>Librería: {b}</li></ul>\n  {c}', { a: pkg?tr('declara <code>package {a}</code>, así que <code>{b}.class</code> está en <code>{c}</code> pero el classpath debe apuntar a la carpeta que <b>contiene</b> el paquete: <code>{d}</code>.', { a: esc(pkg), b: esc(main), c: esc(appDir), d: esc(appRight) }):tr('no tiene paquete (paquete por defecto), así que el classpath apunta a la carpeta donde está la clase: <code>{a}</code>.', { a: esc(appRight) }), b: kind==="jar"?tr('está dentro de un .jar, y un jar se añade con su ruta <b>completa incluido el nombre</b>: <code>{a}</code>.', { a: esc(libRight) }):kind==="dir"?tr('clase suelta sin paquete: basta la carpeta que la contiene, <code>{a}</code> (nunca el fichero .class).', { a: esc(libRight) }):tr('la clase está en el paquete <code>{a}</code>: se pone la carpeta que contiene ese paquete, <code>{b}</code>.', { a: esc(lp), b: esc(libRight) }), c: f.none?tr('<p>Ninguna opción combina las dos entradas correctas (<code>{a}</code>), así que la respuesta es <b>None of the answers is right</b>.</p>', { a: esc(right) }):"" });
  return {q:"Given the code above, and considering that the application class "+main+".class is located in the folder "+appDir+" and that: "+libText+" Which is the right value for the classpath?",c:code,o:f.o,a:f.a,e,eh:1};
}

/* ---------- 2. ResourceBundle: qué fichero y qué valor ---------- */
const LANGS={es:["ES","MX","AR"],en:["US","GB","CA"],fr:["FR","CA","BE"],de:["DE","AT","CH"],it:["IT","CH"],pt:["PT","BR"]};
const VAL={
  t1:{"":"Ciao","es":"Hola","es_ES":"Hola, ¿qué tal?","es_MX":"¿Qué onda?","es_AR":"¿Qué hacés?","en":"Hello","en_US":"Hi there","en_GB":"Hiya","en_CA":"Hey, eh","fr":"Bonjour","fr_FR":"Salut","fr_CA":"Allô","fr_BE":"Bonjour une fois","de":"Hallo","de_DE":"Guten Tag","de_AT":"Servus","de_CH":"Grüezi","it":"Buongiorno","it_IT":"Salve","it_CH":"Buondì","pt":"Olá","pt_PT":"Olá, tudo bem?","pt_BR":"Oi"},
  t2:{"":"Arrivederci","es":"Adiós","es_ES":"Hasta luego","es_MX":"Nos vemos","es_AR":"Chau","en":"Goodbye","en_US":"See ya","en_GB":"Cheerio","en_CA":"Take care","fr":"Au revoir","fr_FR":"À plus","fr_CA":"Bye là","fr_BE":"À tantôt","de":"Auf Wiedersehen","de_DE":"Tschüss","de_AT":"Baba","de_CH":"Uf Widerluege","it":"Addio","it_IT":"Ci vediamo","it_CH":"Ciao ciao","pt":"Adeus","pt_PT":"Até logo","pt_BR":"Tchau"}
};
function genBundle(){
  const lang=pick(Object.keys(LANGS)), country=Math.random()<0.75?pick(LANGS[lang]):null;
  const other=pick(Object.keys(LANGS).filter(l=>l!==lang));
  const want=country?lang+"_"+country:lang, key=pick(["t1","t2"]), okey=key==="t1"?"t2":"t1";
  // ficheros disponibles
  const files={};
  const add=(loc,keys)=>{ files[loc]={}; keys.forEach(k=>files[loc][k]=VAL[k][loc]); };
  const sub=()=>{ const r=Math.random(); return r<0.4?["t1","t2"]:r<0.7?[key]:[okey]; };
  if(Math.random()<0.8) add("",["t1","t2"]);
  if(country&&Math.random()<0.55) add(want,sub());
  if(Math.random()<0.7) add(lang,sub());
  if(Math.random()<0.6){ const oc=LANGS[lang].filter(c=>c!==country); if(oc.length) add(lang+"_"+pick(oc),["t1","t2"]); }
  add(other,["t1","t2"]);
  // cadena de búsqueda (sin fichero para la localización por defecto de la JVM)
  const chain=(country?[want,lang]:[lang]).concat([""]).filter(l=>files[l]);
  let ans=null, from=null; for(const l of chain){ if(files[l][key]!=null){ ans=files[l][key]; from=l; break; } }
  const fname=l=>"Textos"+(l?"_"+l:"")+".properties";
  const order=Object.keys(files).sort((a,b)=>a.length-b.length||a.localeCompare(b));
  const code=`// The JVM default locale is ja_JP and there is no Japanese file.\nLocale loc = new Locale(${country?`"${lang}", "${country}"`:`"${lang}"`});\nResourceBundle msg = ResourceBundle.getBundle("Textos", loc);\nSystem.out.println(msg.getString("${key}"));\n\n`+order.map(l=>`# ${fname(l)}\n`+Object.keys(files[l]).sort().map(k=>`${k} = ${files[l][k]}`).join("\n")).join("\n\n");
  const EXC="A MissingResourceException is thrown";
  const right=ans==null?EXC:ans;
  const vals=[...new Set(order.map(l=>files[l][key]).filter(v=>v!=null))].concat(Object.values(files).map(f=>f[okey]).filter(Boolean));
  const ds=shuffle([...new Set(vals.filter(v=>v!==right))]);
  const opts=shuffle([right].concat(ds.slice(0,right===EXC?3:2)).concat(right===EXC?[]:[EXC])).slice(0,4);
  if(!opts.includes(right)) opts[0]=right;
  const steps=(country?[want,lang]:[lang]).concat([""]);
  const e=tr('<p>getBundle busca de lo más específico a lo más general: {a}. Los ficheros de otros idiomas{b} no se tienen en cuenta.</p>\n  <p>{c} {d}</p>\n  <p class="small muted">Por eso el fichero base (<code>Textos.properties</code>, sin sufijo) es el de reserva: aquí está en italiano, como en el examen de 2015, y se usa cuando no hay nada más específico.</p>', { a: steps.map(l=>`<code>${fname(l)}</code>${files[l]?"":tr(' <span class="muted">(no existe)</span>')}`).join(" → "), b: country?tr(' u otros países'):"", c: chain.length?tr('Se carga <code>{a}</code>, y cada clave que no esté en él se busca en sus «padres» de la cadena.', { a: fname(chain[0]) }):tr('No existe ningún fichero de la cadena.'), d: ans==null?tr('La clave <code>{key}</code> no aparece en ningún fichero de la cadena, así que <code>getString</code> lanza <b>MissingResourceException</b>.', { key }):tr('La clave <code>{key}</code> se encuentra en <code>{a}</code>: se imprime <b>{b}</b>.', { key, a: fname(from), b: esc(ans) }) });
  return {q:`Given the code and the resource files below, what does the program print?`,c:code,o:opts,a:opts.indexOf(right),ns:1,e,eh:1};
}

/* ---------- 3. JavaHelp: qué hay que tocar ---------- */
const JH=["Edit (or create) the map file (.jhm)","Edit (or create) the TOC file","Edit (or create) the index file","Edit the helpset file (.hs)","Run jhindexer again","Nothing else: editing the HTML file is enough"];
function genJavaHelp(){
  const toc=Math.random()<0.7, index=Math.random()<0.7||!toc, search=Math.random()<0.6;
  const views=[toc&&"table of contents",index&&"index",search&&"search"].filter(Boolean);
  const kinds=["add","add","addDefault","text","default","rename"].concat(search?[]:["addSearch"]).concat(index?["indexEntry"]:[]).concat(toc?[]:["addToc"]);
  const k=pick(kinds), page=pick(["shuffle.html","playlist.html","equalizer.html","pedido.html","filtros.html","atajos.html"]);
  let q, set=new Set(), why=[];
  const sv=search?" The search database must stay up to date.":"";
  if(k==="add"||k==="addDefault"){
    q=`We must add a new HTML page, ${page}, and it must appear in every view the help has${k==="addDefault"?", and it must be the page shown by default when the help opens":""}.`;
    set.add(0); why.push(tr('Toda página nueva necesita un id en el <b>map</b> (la TOC y el índice apuntan a ids, no a ficheros).'));
    if(toc){ set.add(1); why.push(tr('Hay tabla de contenidos: se añade un <code>&lt;tocitem&gt;</code>.')); }
    if(index){ set.add(2); why.push(tr('Hay índice: se añade un <code>&lt;indexitem&gt;</code>.')); }
    if(search){ set.add(4); why.push(tr('Hay buscador: hay que regenerar la base de datos con <b>jhindexer</b> para que encuentre el texto nuevo.')); }
    if(k==="addDefault"){ set.add(3); why.push(tr('La página por defecto es el <code>&lt;homeID&gt;</code> del <b>helpset</b>.')); }
  } else if(k==="text"){
    q=`We must add several paragraphs to the existing page introduction.html (its file name and id do not change).`;
    if(search){ set.add(4); why.push(tr('Ni el map, ni la TOC, ni el índice cambian: siguen apuntando al mismo id y fichero. Solo el buscador indexa el <b>texto</b>, así que hay que volver a ejecutar <b>jhindexer</b>.')); }
    else { set.add(5); why.push(tr('No hay buscador, y el map, la TOC y el índice siguen apuntando al mismo id: basta con editar el HTML.')); }
  } else if(k==="default"){
    q=`We want the existing page ${page} (already in the map) to be the one shown by default when the help opens.`;
    set.add(3); why.push(tr('Solo cambia el <code>&lt;homeID&gt;</code> del <b>helpset</b>, que debe ser un id del map.'));
  } else if(k==="rename"){
    q=`We rename the file ${page} to ${page.replace(".html","-v2.html")} (its id and its contents do not change).`;
    set.add(0); why.push(tr('El <b>map</b> es lo único que asocia ids con ficheros: se cambia la url del <code>&lt;mapID&gt;</code>. La TOC y el índice usan el id, que no cambia.'));
    if(search){ set.add(4); why.push(tr('La base de datos de búsqueda guarda las rutas de los ficheros indexados, así que se regenera con <b>jhindexer</b>.')); }
  } else if(k==="addSearch"){
    q=`The help has no search view yet and we want to add one.`;
    set.add(3); set.add(4); why.push(tr('Se crea la base de datos con <b>jhindexer</b> (carpeta JavaHelpSearch) y se declara la vista de búsqueda (<code>javax.help.SearchView</code>) en el <b>helpset</b>, apuntando a esa base de datos.'));
  } else if(k==="indexEntry"){
    q=`We want the existing page ${page} (already in the map) to be reachable from a new entry of the index.`;
    set.add(2); why.push(tr('Solo se añade un <code>&lt;indexitem&gt;</code> con el id que ya existe en el map.'));
  } else {
    q=`The help has no table of contents yet and we want to add one with the existing pages.`;
    set.add(1); set.add(3); why.push(tr('Se crea el fichero TOC con los ids que ya están en el map y se declara la vista <code>javax.help.TOCView</code> en el <b>helpset</b>.'));
  }
  return {q:`We have a JavaHelp help system with these views: ${views.join(", ")}. ${q}${sv} Which steps are necessary? (select all that apply)`,o:JH.slice(),a:[...set].sort(),m:1,ns:1,e:tr('<ul class="tight">{a}</ul><p class="small muted">Recuerda: map = ids ↔ HTML · helpset = fichero que carga la aplicación (título, map, homeID, vistas) · TOC e índice = estructura · jhindexer = base de datos del buscador.</p>', { a: why.map(w=>`<li>${w}</li>`).join("") }),eh:1};
}

/* ---------- 4. HelpBroker ---------- */
const COMPS=[["btAyuda","button"],["mnContenidos","menu item"],["btHelp","toolbar button"]];
const FOCUS=[["txNombre","text field"],["cbFiltro","combo box"],["listPlaylist","list"],["slVolumen","slider"],["btGuardar","button"]];
const IDS=["introduccion","pedido","reproducir","filtros","guardar","volumen"];
function genBroker(){
  const id=pick(IDS), kind=pick(["key","button","ctx"]);
  let q,right,wrong,why;
  if(kind==="key"){
    q=`We want pressing F1 anywhere in the window to open the help at the page whose id is "${id}". Which line do we add?`;
    right=`hb.enableHelpKey(getRootPane(), "${id}", hs);`;
    wrong=[`hb.enableHelpOnButton(getRootPane(), "${id}", hs);`,`hb.enableHelp(getRootPane(), "${id}", hs);`,`hb.enableHelpKey(getRootPane(), "F1", "${id}", hs);`,`hb.enableHelpKey(getRootPane(), "${id}.html", hs);`,`hb.enableHelpKey("${id}", getRootPane(), hs);`];
    why=tr('<b>enableHelpKey</b> asocia la tecla F1 a un componente; se usa el <code>getRootPane()</code> para que funcione en toda la ventana. El segundo parámetro es el <b>id del map</b>, no el nombre del fichero, y la tecla F1 no se pasa: va implícita.');
  } else if(kind==="button"){
    const [c,w]=pick(COMPS);
    q=`We want the ${w} ${c} to open the help at the page whose id is "${id}". Which line do we add?`;
    right=`hb.enableHelpOnButton(${c}, "${id}", hs);`;
    wrong=[`hb.enableHelpKey(${c}, "${id}", hs);`,`hb.enableHelp(${c}, "${id}", hs);`,`hb.enableHelpOnButton(getRootPane(), "${id}", hs);`,`hb.enableHelpOnButton(${c}, "F1", "${id}", hs);`,`hb.enableHelpOnButton(${c}, "${id}.html", hs);`];
    why=tr('<b>enableHelpOnButton</b> abre la ayuda al pulsar un botón o un elemento de menú (cualquier AbstractButton o MenuItem), en la página cuyo id se indica.');
  } else {
    const [c,w]=pick(FOCUS);
    q=`F1 is already enabled on the root pane. We want context-sensitive help: when the ${w} ${c} has the focus and the user presses F1, the help must open at the page whose id is "${id}". Which line do we add?`;
    right=`hb.enableHelp(${c}, "${id}", hs);`;
    wrong=[`hb.enableHelpKey(${c}, "${id}", hs);`,`hb.enableHelpOnButton(${c}, "${id}", hs);`,`hb.enableHelp(getRootPane(), "${id}", hs);`,`hb.enableHelp(${c}, "${id}.html", hs);`,`Override keyPressed on ${c} and pass KeyEvent.VK_F1 to it.`];
    why=tr('La ayuda <b>sensible al contexto</b> se asocia a cada componente con <b>enableHelp</b>(componente, id, hs): al pulsar F1 con el foco en él se abre su página. No hace falta programar ningún KeyListener.');
  }
  const f=finish(right,wrong,4,0.15);
  return {q,c:`URL hsURL = HelpSet.findHelpSet(null, "help/Help.hs");\nHelpSet hs = new HelpSet(null, hsURL);\nHelpBroker hb = hs.createHelpBroker();\n…`,o:f.o,a:f.a,e:`<p>${why}</p>${f.none?tr('<p>La línea correcta sería <code>{a}</code>, que no está entre las opciones.</p>', { a: esc(right) }):""}`,eh:1};
}

/* ---------- 5. Nombre del fichero / Locale ---------- */
const LOCS=[["Portuguese","Brazil","pt","BR"],["English","the United States","en","US"],["French","Canada","fr","CA"],["German","Austria","de","AT"],["Spanish","Mexico","es","MX"],["Spanish","Spain","es","ES"],["Italian","Switzerland","it","CH"],["Galician","Spain","gl","ES"],["Basque","Spain","eu","ES"],["Japanese","Japan","ja","JP"],["Dutch","Belgium","nl","BE"],["Catalan","Spain","ca","ES"],["English","Canada","en","CA"],["French","Belgium","fr","BE"]];
function genLocale(){
  let kind=pick(["file","file","ctor","lang"]);
  const pool=kind==="lang"?LOCS.filter(x=>LANGS[x[2]]&&LANGS[x[2]].some(c=>c!==x[3])):LOCS;
  const [ln,cn,l,c]=pick(pool), base=pick(["Textos","Mensajes","Labels","Datos"]);
  let q,right,wrong,e;
  if(kind==="file"){
    q=`The application loads its texts with ResourceBundle.getBundle("${base}", loc). Which file must we create for ${ln} as spoken in ${cn}?`;
    right=`${base}_${l}_${c}.properties`;
    wrong=[`${base}_${c}_${l}.properties`,`${base}_${l.toUpperCase()}_${c.toLowerCase()}.properties`,`${base}_${l}-${c}.properties`,`${base}_${c}.properties`,`${base}.${l}_${c}.properties`,`${base}_${l}_${c}.locale`];
    e=tr('<p>Nombre base + <code>_idioma</code> (ISO 639, minúsculas) + <code>_PAÍS</code> (ISO 3166, mayúsculas) + <code>.properties</code>: <b>{a}</b>.</p>', { a: esc(right) });
  } else if(kind==="ctor"){
    q=`Which line creates the Locale for ${ln} as spoken in ${cn}?`;
    right=`Locale loc = new Locale("${l}", "${c}");`;
    wrong=[`Locale loc = new Locale("${c}", "${l}");`,`Locale loc = new Locale("${l}_${c}");`,`Locale loc = Locale.getDefault("${l}", "${c}");`,`Locale loc = new Locale("${ln}", "${cn}");`,`Locale loc = ResourceBundle.getLocale("${l}", "${c}");`];
    e=tr('<p>El constructor recibe primero el <b>idioma</b> y luego el <b>país</b>, con sus códigos ISO: <code>new Locale("{l}", "{c}")</code>. <code>Locale.getDefault()</code> no recibe parámetros: devuelve la localización del sistema.</p>', { l, c });
  } else {
    q=`The application already has ${base}.properties and ${base}_${l}_${c}.properties. A user runs it with Locale("${l}", "${pick(LANGS[l].filter(x=>x!==c))}") and there is no file for the JVM default locale. Which file provides the texts?`;
    right=`${base}.properties`;
    wrong=[`${base}_${l}_${c}.properties`,`None: a MissingResourceException is thrown`,`The first file in alphabetical order`];
    e=tr('<p>La cadena es <code>{base}_{l}_PAÍS</code> → <code>{base}_{l}</code> → <code>{base}</code>. El fichero de <b>otro país</b> no se usa aunque sea del mismo idioma; como no existe <code>{base}_{l}.properties</code>, se acaba en el fichero base.</p><p class="small muted">Moraleja: conviene crear también <code>{base}_{l}.properties</code> para cubrir todos los países de ese idioma.</p>', { base, l });
  }
  const f=finish(right,wrong,4,0);
  f.o.pop(); // sin "None"
  return {q,o:f.o.length>=4?f.o:f.o,a:f.o.indexOf(right),e,eh:1};
}

/* ---------- 6. ¿Con qué se localiza? ---------- */
const WHAT=[["the text of a JLabel","bundle"],["the title of the main window","bundle"],["the price of an order (€ in Spain, $ in the USA)","cur"],["today's date in the status bar","date"],["the current time","time"],["a 15% discount","pct"],["the number 123456.78 in a statistics table","num"],["the tooltip of a toolbar button","bundle"],["the mnemonic of the File menu","bundle"],["the text of an error message shown with JOptionPane","bundle"],["the path of the flag icon shown next to the language","bundle"],["the date and time of the last saved game","datetime"]];
const HOW={bundle:"A key in the .properties files, read with ResourceBundle.getString",cur:"NumberFormat.getCurrencyInstance(locale).format(…)",date:"DateFormat.getDateInstance(DateFormat.LONG, locale).format(…)",time:"DateFormat.getTimeInstance(DateFormat.SHORT, locale).format(…)",pct:"NumberFormat.getPercentInstance(locale).format(…)",num:"NumberFormat.getNumberInstance(locale).format(…)",datetime:"DateFormat.getDateTimeInstance(DateFormat.SHORT, DateFormat.SHORT, locale).format(…)"};
function genFormat(){
  const [w,k]=pick(WHAT);
  const right=HOW[k], wrong=Object.keys(HOW).filter(x=>x!==k&&!(k==="datetime"&&(x==="date"||x==="time"))&&!(x==="datetime"&&(k==="date"||k==="time"))).map(x=>HOW[x]).concat(["Hardcode it in the source code once per country, in a separate copy of the class"]);
  const f=finish(right,wrong,4,0); f.o.pop();
  return {q:`In an internationalized Swing application, how should ${w} be localized?`,o:f.o,a:f.o.indexOf(right),e:tr('<p>{a} Respuesta: <code>{b}</code>.</p>', { a: k==="bundle"?tr('Los <b>textos</b> (incluidos tooltips, mnemónicos y rutas de imágenes que cambian por país) van en los ficheros de recursos y se leen por clave.'):tr('Las <b>fechas, horas, números, monedas y porcentajes</b> no se guardan en los .properties: se formatean en el código con la clase adecuada y el Locale.'), b: esc(right) }),eh:1};
}

export const GEN={
  classpath:{t:"k",name:tr('Classpath'),desc:tr('Aplicación con o sin paquete, librería en .jar o en carpeta: elige el classpath correcto.'),make:genClasspath},
  javahelp:{t:"k",name:tr('¿Qué hay que tocar en JavaHelp?'),desc:tr('Añadir páginas, cambiar la página por defecto, añadir el buscador… marca todos los pasos necesarios.'),make:genJavaHelp},
  broker:{t:"k",name:tr('HelpBroker'),desc:tr('F1 en toda la ventana, botón de ayuda o ayuda sensible al contexto: qué método y con qué argumentos.'),make:genBroker},
  bundle:{t:"j",name:tr('¿Qué imprime el ResourceBundle?'),desc:tr('Ficheros .properties y un Locale: sigue la cadena de búsqueda y di qué valor sale.'),make:genBundle},
  locale:{t:"j",name:tr('Locale y nombres de fichero'),desc:tr('Códigos de idioma y país, constructor de Locale y nombres de los .properties.'),make:genLocale},
  format:{t:"j",name:tr('¿Bundle o formato?'),desc:tr('Qué se guarda en los .properties y qué se formatea en código con NumberFormat o DateFormat.'),make:genFormat}
};
