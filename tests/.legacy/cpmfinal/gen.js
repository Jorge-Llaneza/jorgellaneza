/* CPM · Final (de cpm2). Generadores de ejercicios: cada make() devuelve una pregunta nueva
   {q, c?, o, a, m?, e (HTML), eh:1}. Enunciados en inglés, como el examen; explicaciones en castellano. */
"use strict";
const G=(function(){
const R=n=>Math.floor(Math.random()*n);
const pick=a=>a[R(a.length)];
const shuffle=a=>{ a=a.slice(); for(let i=a.length-1;i>0;i--){ const j=R(i+1); [a[i],a[j]]=[a[j],a[i]]; } return a; };
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const NONE="None of the answers is right.";

/* Pone la correcta entre distractores únicos; con probabilidad pNone la quita y la buena pasa a ser "None…". */
function finish(right,wrong,n,pNone){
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
  const e=`<p><b>Regla:</b> el classpath apunta a la <b>raíz</b> desde la que se resuelve el nombre completo de la clase.</p><ul class="tight">
  <li>Aplicación: ${pkg?`declara <code>package ${esc(pkg)}</code>, así que <code>${esc(main)}.class</code> está en <code>${esc(appDir)}</code> pero el classpath debe apuntar a la carpeta que <b>contiene</b> el paquete: <code>${esc(appRight)}</code>.`:`no tiene paquete (paquete por defecto), así que el classpath apunta a la carpeta donde está la clase: <code>${esc(appRight)}</code>.`}</li>
  <li>Librería: ${kind==="jar"?`está dentro de un .jar, y un jar se añade con su ruta <b>completa incluido el nombre</b>: <code>${esc(libRight)}</code>.`:kind==="dir"?`clase suelta sin paquete: basta la carpeta que la contiene, <code>${esc(libRight)}</code> (nunca el fichero .class).`:`la clase está en el paquete <code>${esc(lp)}</code>: se pone la carpeta que contiene ese paquete, <code>${esc(libRight)}</code>.`}</li></ul>
  ${f.none?`<p>Ninguna opción combina las dos entradas correctas (<code>${esc(right)}</code>), así que la respuesta es <b>None of the answers is right</b>.</p>`:""}`;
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
  const e=`<p>getBundle busca de lo más específico a lo más general: ${steps.map(l=>`<code>${fname(l)}</code>${files[l]?"":" <span class=\"muted\">(no existe)</span>"}`).join(" → ")}. Los ficheros de otros idiomas${country?" u otros países":""} no se tienen en cuenta.</p>
  <p>${chain.length?`Se carga <code>${fname(chain[0])}</code>, y cada clave que no esté en él se busca en sus «padres» de la cadena.`:"No existe ningún fichero de la cadena."} ${ans==null?`La clave <code>${key}</code> no aparece en ningún fichero de la cadena, así que <code>getString</code> lanza <b>MissingResourceException</b>.`:`La clave <code>${key}</code> se encuentra en <code>${fname(from)}</code>: se imprime <b>${esc(ans)}</b>.`}</p>
  <p class="small muted">Por eso el fichero base (<code>Textos.properties</code>, sin sufijo) es el de reserva: aquí está en italiano, como en el examen de 2015, y se usa cuando no hay nada más específico.</p>`;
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
    set.add(0); why.push("Toda página nueva necesita un id en el <b>map</b> (la TOC y el índice apuntan a ids, no a ficheros).");
    if(toc){ set.add(1); why.push("Hay tabla de contenidos: se añade un <code>&lt;tocitem&gt;</code>."); }
    if(index){ set.add(2); why.push("Hay índice: se añade un <code>&lt;indexitem&gt;</code>."); }
    if(search){ set.add(4); why.push("Hay buscador: hay que regenerar la base de datos con <b>jhindexer</b> para que encuentre el texto nuevo."); }
    if(k==="addDefault"){ set.add(3); why.push("La página por defecto es el <code>&lt;homeID&gt;</code> del <b>helpset</b>."); }
  } else if(k==="text"){
    q=`We must add several paragraphs to the existing page introduction.html (its file name and id do not change).`;
    if(search){ set.add(4); why.push("Ni el map, ni la TOC, ni el índice cambian: siguen apuntando al mismo id y fichero. Solo el buscador indexa el <b>texto</b>, así que hay que volver a ejecutar <b>jhindexer</b>."); }
    else { set.add(5); why.push("No hay buscador, y el map, la TOC y el índice siguen apuntando al mismo id: basta con editar el HTML."); }
  } else if(k==="default"){
    q=`We want the existing page ${page} (already in the map) to be the one shown by default when the help opens.`;
    set.add(3); why.push("Solo cambia el <code>&lt;homeID&gt;</code> del <b>helpset</b>, que debe ser un id del map.");
  } else if(k==="rename"){
    q=`We rename the file ${page} to ${page.replace(".html","-v2.html")} (its id and its contents do not change).`;
    set.add(0); why.push("El <b>map</b> es lo único que asocia ids con ficheros: se cambia la url del <code>&lt;mapID&gt;</code>. La TOC y el índice usan el id, que no cambia.");
    if(search){ set.add(4); why.push("La base de datos de búsqueda guarda las rutas de los ficheros indexados, así que se regenera con <b>jhindexer</b>."); }
  } else if(k==="addSearch"){
    q=`The help has no search view yet and we want to add one.`;
    set.add(3); set.add(4); why.push("Se crea la base de datos con <b>jhindexer</b> (carpeta JavaHelpSearch) y se declara la vista de búsqueda (<code>javax.help.SearchView</code>) en el <b>helpset</b>, apuntando a esa base de datos.");
  } else if(k==="indexEntry"){
    q=`We want the existing page ${page} (already in the map) to be reachable from a new entry of the index.`;
    set.add(2); why.push("Solo se añade un <code>&lt;indexitem&gt;</code> con el id que ya existe en el map.");
  } else {
    q=`The help has no table of contents yet and we want to add one with the existing pages.`;
    set.add(1); set.add(3); why.push("Se crea el fichero TOC con los ids que ya están en el map y se declara la vista <code>javax.help.TOCView</code> en el <b>helpset</b>.");
  }
  return {q:`We have a JavaHelp help system with these views: ${views.join(", ")}. ${q}${sv} Which steps are necessary? (select all that apply)`,o:JH.slice(),a:[...set].sort(),m:1,ns:1,e:`<ul class="tight">${why.map(w=>`<li>${w}</li>`).join("")}</ul><p class="small muted">Recuerda: map = ids ↔ HTML · helpset = fichero que carga la aplicación (título, map, homeID, vistas) · TOC e índice = estructura · jhindexer = base de datos del buscador.</p>`,eh:1};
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
    why="<b>enableHelpKey</b> asocia la tecla F1 a un componente; se usa el <code>getRootPane()</code> para que funcione en toda la ventana. El segundo parámetro es el <b>id del map</b>, no el nombre del fichero, y la tecla F1 no se pasa: va implícita.";
  } else if(kind==="button"){
    const [c,w]=pick(COMPS);
    q=`We want the ${w} ${c} to open the help at the page whose id is "${id}". Which line do we add?`;
    right=`hb.enableHelpOnButton(${c}, "${id}", hs);`;
    wrong=[`hb.enableHelpKey(${c}, "${id}", hs);`,`hb.enableHelp(${c}, "${id}", hs);`,`hb.enableHelpOnButton(getRootPane(), "${id}", hs);`,`hb.enableHelpOnButton(${c}, "F1", "${id}", hs);`,`hb.enableHelpOnButton(${c}, "${id}.html", hs);`];
    why="<b>enableHelpOnButton</b> abre la ayuda al pulsar un botón o un elemento de menú (cualquier AbstractButton o MenuItem), en la página cuyo id se indica.";
  } else {
    const [c,w]=pick(FOCUS);
    q=`F1 is already enabled on the root pane. We want context-sensitive help: when the ${w} ${c} has the focus and the user presses F1, the help must open at the page whose id is "${id}". Which line do we add?`;
    right=`hb.enableHelp(${c}, "${id}", hs);`;
    wrong=[`hb.enableHelpKey(${c}, "${id}", hs);`,`hb.enableHelpOnButton(${c}, "${id}", hs);`,`hb.enableHelp(getRootPane(), "${id}", hs);`,`hb.enableHelp(${c}, "${id}.html", hs);`,`Override keyPressed on ${c} and pass KeyEvent.VK_F1 to it.`];
    why="La ayuda <b>sensible al contexto</b> se asocia a cada componente con <b>enableHelp</b>(componente, id, hs): al pulsar F1 con el foco en él se abre su página. No hace falta programar ningún KeyListener.";
  }
  const f=finish(right,wrong,4,0.15);
  return {q,c:`URL hsURL = HelpSet.findHelpSet(null, "help/Help.hs");\nHelpSet hs = new HelpSet(null, hsURL);\nHelpBroker hb = hs.createHelpBroker();\n…`,o:f.o,a:f.a,e:`<p>${why}</p>${f.none?`<p>La línea correcta sería <code>${esc(right)}</code>, que no está entre las opciones.</p>`:""}`,eh:1};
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
    e=`<p>Nombre base + <code>_idioma</code> (ISO 639, minúsculas) + <code>_PAÍS</code> (ISO 3166, mayúsculas) + <code>.properties</code>: <b>${esc(right)}</b>.</p>`;
  } else if(kind==="ctor"){
    q=`Which line creates the Locale for ${ln} as spoken in ${cn}?`;
    right=`Locale loc = new Locale("${l}", "${c}");`;
    wrong=[`Locale loc = new Locale("${c}", "${l}");`,`Locale loc = new Locale("${l}_${c}");`,`Locale loc = Locale.getDefault("${l}", "${c}");`,`Locale loc = new Locale("${ln}", "${cn}");`,`Locale loc = ResourceBundle.getLocale("${l}", "${c}");`];
    e=`<p>El constructor recibe primero el <b>idioma</b> y luego el <b>país</b>, con sus códigos ISO: <code>new Locale("${l}", "${c}")</code>. <code>Locale.getDefault()</code> no recibe parámetros: devuelve la localización del sistema.</p>`;
  } else {
    q=`The application already has ${base}.properties and ${base}_${l}_${c}.properties. A user runs it with Locale("${l}", "${pick(LANGS[l].filter(x=>x!==c))}") and there is no file for the JVM default locale. Which file provides the texts?`;
    right=`${base}.properties`;
    wrong=[`${base}_${l}_${c}.properties`,`None: a MissingResourceException is thrown`,`The first file in alphabetical order`];
    e=`<p>La cadena es <code>${base}_${l}_PAÍS</code> → <code>${base}_${l}</code> → <code>${base}</code>. El fichero de <b>otro país</b> no se usa aunque sea del mismo idioma; como no existe <code>${base}_${l}.properties</code>, se acaba en el fichero base.</p><p class="small muted">Moraleja: conviene crear también <code>${base}_${l}.properties</code> para cubrir todos los países de ese idioma.</p>`;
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
  return {q:`In an internationalized Swing application, how should ${w} be localized?`,o:f.o,a:f.o.indexOf(right),e:`<p>${k==="bundle"?"Los <b>textos</b> (incluidos tooltips, mnemónicos y rutas de imágenes que cambian por país) van en los ficheros de recursos y se leen por clave.":"Las <b>fechas, horas, números, monedas y porcentajes</b> no se guardan en los .properties: se formatean en el código con la clase adecuada y el Locale."} Respuesta: <code>${esc(right)}</code>.</p>`,eh:1};
}

/* ---------- 7. Tema 5: Fitts, Hick, ley de la práctica, Human Processor y GOMS ----------
   Respuesta numérica como test: la buena entre los errores típicos (olvidar el +1, cambiar la constante,
   usar 2D/S + 1 donde no toca, olvidar un operador…). Opciones en inglés con punto decimal; pasos en castellano. */
const L2=Math.log2;
const es=(x,d)=>x.toFixed(d).replace(".",",");
function numQ(q,right,wrongs,unit,d,steps,extra){
  const f=x=>x.toFixed(d)+" "+unit, r=f(right);
  const ws=wrongs.filter(x=>isFinite(x)&&x>0).map(f).filter(s=>s!==r);
  [1.5,0.6,1.25,0.8,2].forEach(m=>{ if(new Set(ws).size<4) ws.push(f(right*m)); });
  const fin=finish(r,ws,4,0.15);
  const e=`<ol class="tight">${steps.map(s=>`<li>${s}</li>`).join("")}</ol>${extra?`<p>${extra}</p>`:""}${fin.none?`<p>El resultado, ${esc(r)}, no está entre las opciones: la respuesta es <b>None of the answers is right</b>.</p>`:""}`;
  return {q,o:fin.o,a:fin.a,e,eh:1};
}
function genFitts(){
  const D=pick([2,3,4,5,6,7,8,9,10,12,15]), A=pick([0.5,1,1.5,2,2.5,3,4]), x=D/A+1, T=0.1*L2(x);
  return numQ(`A button is ${A} cm wide (in the direction of the movement) and is ${D} cm away from the pointer. According to Fitts' law, with Im = 100 ms, how long does it take to point at it?`,T,
    [0.1*L2(D/A),0.1*L2(2*D/A+1),0.15*L2(x),0.1*L2(A/D+1),0.1*Math.log(x)],"s",3,
    ["T = Im · log₂(D/A + 1)",`D/A + 1 = ${es(D,1)}/${es(A,1)} + 1 = ${es(x,3)}`,`log₂(${es(x,3)}) = ${es(L2(x),3)}`,`T = 0,1 · ${es(L2(x),3)} = <b>${es(T,3)} s</b>`],
    "Errores típicos: olvidar el +1, usar el 2D/S + 1 del operador P de GOMS o la constante de Hick (0,15).");
}
function genFittsCmp(){
  let ts; do{ ts=[0,1,2].map(()=>{ const D=pick([2,3,4,5,6,8,8.5,10,12]), A=pick([0.5,1,1.5,2,2.5,3]); return {D,A,T:0.1*L2(D/A+1)}; }); }while(new Set(ts.map(t=>t.T.toFixed(3))).size<3);
  const best=ts.reduce((b,t,i)=>t.T<ts[b].T?i:b,0), L="ABC";
  return {q:"According to Fitts' law (Im = 100 ms), which target can be reached in the shortest time?",
    o:ts.map((t,i)=>`Target ${L[i]}: D = ${t.D} cm, A = ${t.A} cm`).concat(["All of them take the same time",NONE]),a:best,ns:1,
    e:`<ol class="tight">${ts.map((t,i)=>`<li>${L[i]}: 0,1 · log₂(${es(t.D,1)}/${es(t.A,1)} + 1) = 0,1 · log₂(${es(t.D/t.A+1,3)}) = ${es(t.T,3)} s</li>`).join("")}</ol><p>El más rápido es el <b>${L[best]}</b>. No basta con mirar la distancia: manda el cociente D/A.</p>`,eh:1};
}
function genHick(){
  const n=pick([2,3,4,5,6,7,8,9,10,11,12,15,20]), H=L2(n+1), T=0.15*H;
  return numQ(`A menu has ${n} options, all equally likely. According to Hick's law (Ic = 150 ms/bit), how long does the user take to decide which one to choose?`,T,
    [0.15*L2(n),0.1*H,0.15*Math.log(n+1),0.15*L2(2*n+1),0.15*n/2],"s",3,
    ["T = Ic · H, con H = log₂(n + 1)",`H = log₂(${n} + 1) = ${es(H,3)} bits`,`T = 0,15 · ${es(H,3)} = <b>${es(T,3)} s</b>`],
    "Hick usa <b>n + 1</b> (cuenta también la opción de no elegir) y su constante es 150 ms/bit; los 100 ms son de Fitts.");
}
function genPower(){
  const T1=pick([4,5,6,8,10,12,15,20,30]), n=pick([2,3,4,5,8,10,16,20,32]), f=Math.pow(n,-0.4), Tn=T1*f;
  return numQ(`A task takes ${T1} s the first time it is done. According to the Power Law of Practice (a = 0.4), how long will it take on attempt number ${n}?`,Tn,
    [T1*Math.pow(n,-0.2),T1*Math.pow(n,-0.6),n>2?T1*Math.pow(n-1,-0.4):0,T1/n,T1*Math.pow(0.4,n-1)],"s",2,
    ["Tn = T1 · n<sup>−a</sup>",`${n}<sup>−0,4</sup> = ${es(f,3)}`,`Tn = ${T1} · ${es(f,3)} = <b>${es(Tn,2)} s</b>`],
    "a = 0,4 es el valor típico (entre 0,2 y 0,6). Seibel, 1963.");
}
function genHP(){
  const k=pick([1,2,3]), T=100+70*k+70;
  return numQ(`Using the average cycle times of the Model Human Processor (perceptual 100 ms, cognitive 70 ms, motor 70 ms), how long does a reaction take that needs one perceptual cycle, ${k} cognitive cycle${k>1?"s":""} and one motor cycle?`,T,
    [100+70*k,70*k+70,100*k+140,k>1?240:310,100+100*k+70,(100+70+70)*k],"ms",0,
    [`T = τP + ${k}·τC + τM`,`T = 100 + ${k}·70 + 70 = <b>${T} ms</b>`],
    k===1?"Es la reacción media de 240 ms del tema (rango 105–470 ms).":"Cada decisión extra añade un ciclo cognitivo de 70 ms.");
}
function genGomsMenu(){
  const n=pick([3,5,7,8,9,11,15]), m=pick([2,3,4,5,7]), M1=0.15*L2(n+1), M2=0.15*L2(m+1), T=M1+1.1+0.2+0.25+M2+1.1+0.2;
  return numQ(`Using GOMS, a user picks an option from a main menu with ${n} options (decides with Hick's law, points with the mouse and clicks), waits for the submenu to open (R) and then picks one of its ${m} options in the same way. With P = 1.1 s, K = 0.2 s, R = 0.25 s and M = 0.15·log₂(n + 1), how long does it take?`,T,
    [T-0.25,0.15*L2(n)+0.15*L2(m)+2.85,T-M1-M2+2.7,T-1.3,T+0.4],"s",2,
    [`M₁ = 0,15 · log₂(${n+1}) = ${es(M1,3)} s`,"P = 1,1 s y K = 0,2 s (apuntar y clic)","R = 0,25 s (se despliega el submenú)",`M₂ = 0,15 · log₂(${m+1}) = ${es(M2,3)} s`,"P = 1,1 s y K = 0,2 s",`T = ${es(M1,3)} + 1,1 + 0,2 + 0,25 + ${es(M2,3)} + 1,1 + 0,2 = <b>${es(T,2)} s</b>`],
    "Es el mismo esquema que el ejemplo de Amazon del tema (3,71 s).");
}
function genGomsLogin(){
  const u=pick([6,8,10,12]), p=pick([6,8,10,12]), expert=Math.random()<0.5;
  const nov=1.1+0.2+0.4+u*0.2+0.4+1.1+0.2+0.4+p*0.2+0.4+1.1+0.2, exp=1.1+0.2+0.4+u*0.2+0.2+p*0.2+0.2;
  const T=expert?exp:nov, other=expert?nov:exp;
  const q=`Using GOMS (K = 0.2 s, H = 0.4 s, P = 1.1 s), a user logs in with a ${u}-character user name and a ${p}-character password, starting with the hand on the mouse. `+(expert?"The expert user points and clicks on the first field, moves to the keyboard, then uses Tab to change field and Enter to submit (default button). How long does it take?":"The novice user uses the mouse to move from field to field and to press the Sign in button. How long does it take?");
  const steps=expert?["P + K + H (al primer campo y al teclado) = 1,1 + 0,2 + 0,4",`${u}·K = ${es(u*0.2,1)} s (usuario)`,"K (Tab) = 0,2",`${p}·K = ${es(p*0.2,1)} s (contraseña)`,"K (Intro) = 0,2",`T = <b>${es(exp,2)} s</b>`]
    :["P + K + H (al primer campo y al teclado) = 1,1 + 0,2 + 0,4",`${u}·K = ${es(u*0.2,1)} s`,"H (vuelta al ratón) + P + K + H = 0,4 + 1,1 + 0,2 + 0,4",`${p}·K = ${es(p*0.2,1)} s`,"H + P + K (al botón y clic) = 0,4 + 1,1 + 0,2",`T = <b>${es(nov,2)} s</b>`];
  return numQ(q,T,[other,T-0.4,T+0.4,T-1.1,T-0.2],"s",2,steps,"Cada cambio de dispositivo cuesta H = 0,4 s y cada apuntado P = 1,1 s: por eso el experto, con el teclado, es más rápido.");
}
function genGomsPoint(){
  const D=pick([4,6,8,10,12,16]), Sz=pick([1,2,4]), x=2*D/Sz+1, P=0.1*L2(x), T=P+0.2;
  return numQ(`In GOMS, the operator P can be computed with Fitts' law as Tpos = 0.1·log₂(2D/S + 1). How long does it take to point at a button of size S = ${Sz} cm located at D = ${D} cm and click it (K = 0.2 s)?`,T,
    [0.1*L2(D/Sz+1)+0.2,P,1.3,0.1*L2(2*D/Sz)+0.2,P+0.4],"s",3,
    ["Tpos = 0,1 · log₂(2D/S + 1)",`2D/S + 1 = 2·${D}/${Sz} + 1 = ${es(x,3)}`,`P = 0,1 · log₂(${es(x,3)}) = ${es(P,3)} s`,`T = P + K = ${es(P,3)} + 0,2 = <b>${es(T,3)} s</b>`],
    "Ojo: en el P de GOMS el tema usa 2D/S + 1; en la fórmula general de Fitts, D/A + 1.");
}

const GEN={
  fitts:{t:"t5",name:"Ley de Fitts",desc:"Tiempo de apuntar a un objetivo según su anchura y su distancia.",make:genFitts},
  fittsCmp:{t:"t5",name:"Fitts: ¿qué objetivo es más rápido?",desc:"Tres botones con distinta distancia y tamaño: manda el cociente D/A.",make:genFittsCmp},
  hick:{t:"t5",name:"Ley de Hick",desc:"Tiempo de decidir en un menú de n opciones.",make:genHick},
  power:{t:"t5",name:"Ley de la práctica",desc:"Cuánto tarda el intento n según la Power Law of Practice.",make:genPower},
  hp:{t:"t5",name:"Human Processor",desc:"Ciclos perceptivo, cognitivo y motor de una reacción.",make:genHP},
  gomsMenu:{t:"t5",name:"GOMS: menú de dos niveles",desc:"Hick para decidir, P y K para apuntar y pulsar, R para esperar al submenú.",make:genGomsMenu},
  gomsLogin:{t:"t5",name:"GOMS: login novato o experto",desc:"Ratón de campo en campo o Tab e Intro: suma los operadores.",make:genGomsLogin},
  gomsPoint:{t:"t5",name:"GOMS: P con Fitts",desc:"Operador P calculado con 0,1·log₂(2D/S + 1), más el clic.",make:genGomsPoint},
  classpath:{t:"k",name:"Classpath",desc:"Aplicación con o sin paquete, librería en .jar o en carpeta: elige el classpath correcto.",make:genClasspath},
  javahelp:{t:"k",name:"¿Qué hay que tocar en JavaHelp?",desc:"Añadir páginas, cambiar la página por defecto, añadir el buscador… marca todos los pasos necesarios.",make:genJavaHelp},
  broker:{t:"k",name:"HelpBroker",desc:"F1 en toda la ventana, botón de ayuda o ayuda sensible al contexto: qué método y con qué argumentos.",make:genBroker},
  bundle:{t:"j",name:"¿Qué imprime el ResourceBundle?",desc:"Ficheros .properties y un Locale: sigue la cadena de búsqueda y di qué valor sale.",make:genBundle},
  locale:{t:"j",name:"Locale y nombres de fichero",desc:"Códigos de idioma y país, constructor de Locale y nombres de los .properties.",make:genLocale},
  format:{t:"j",name:"¿Bundle o formato?",desc:"Qué se guarda en los .properties y qué se formatea en código con NumberFormat o DateFormat.",make:genFormat}
};
return {R,pick,shuffle,esc,GEN};
})();
window.G=G;
