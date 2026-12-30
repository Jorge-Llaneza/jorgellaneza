// The pieces of code of the second lab exam (all the labs), to write from memory. The statements and the
// solutions are written for this app after the course's labs, its theory foundations and seminar 5: they are
// not exam questions. The Java is compiled by hand against JDK 21 and jhall.jar when it changes.
import { tr } from './i18n.js';

export const BLOCKS = [
	['ventana', tr('Ventana y componentes')],
	['eventos', tr('Eventos')],
	['menus', tr('Menús y diálogos')],
	['logica', tr('Lógica e interfaz')],
	['reproductor', tr('Listas, slider y ficheros')],
	['paneles', tr('Paneles y filtros')],
	['ayuda', tr('JavaHelp')],
	['idiomas', tr('Internacionalización')]
];

const piece = (id, block, from, ask, code, checks) => ({ id, block, from, ask, code, checks });
const lab = (n) => tr('Práctica {n}', { n });

export const PIECES = [
	piece('lazy', 'ventana', lab(2), tr('El getter de un botón Añadir tal como lo pide el modo lazy, con mnemónico y listener.'),
		String.raw`private JButton btAñadir;

private JButton getBtAñadir() {
  if (btAñadir == null) {
    btAñadir = new JButton("Añadir");
    btAñadir.setMnemonic('A');
    btAñadir.addActionListener(e -> añadir());
  }
  return btAñadir;
}`,
		[tr('El campo se crea solo si es null'), tr('El getter devuelve siempre el campo'), tr('El mnemónico, con setMnemonic'), tr('El listener llama a un método, sin lógica dentro')]),
	piece('frame', 'ventana', lab(4), tr('Configura la ventana principal: título, icono, centrada, sin redimensionar, con su panel de contenido y btSiguiente como botón por defecto.'),
		String.raw`setTitle("McDonald's España");
setIconImage(Toolkit.getDefaultToolkit()
    .getImage(getClass().getResource("/img/logo.png")));
setDefaultCloseOperation(JFrame.EXIT_ON_CLOSE);
setSize(700, 500);
setLocationRelativeTo(null);
setResizable(false);
setContentPane(getPnPrincipal());
getRootPane().setDefaultButton(getBtSiguiente());`,
		[tr('Título, setResizable(false) y setContentPane'), tr('setLocationRelativeTo(null) después de dar el tamaño'), tr('El icono se carga con getResource'), tr('El botón por defecto se pone en el rootPane')]),
	piece('label', 'ventana', lab(4), tr('Una etiqueta «Unidades:» con mnemónico, asociada a un spinner que no baja de 1.'),
		String.raw`JSpinner spUnidades = new JSpinner(
    new SpinnerNumberModel(1, 1, 99, 1));

JLabel lbUnidades = new JLabel("Unidades:");
lbUnidades.setDisplayedMnemonic('U');
lbUnidades.setLabelFor(spUnidades);`,
		[tr('setDisplayedMnemonic en la etiqueta'), tr('setLabelFor apuntando al componente'), tr('El mínimo va en el modelo, no en un if'), tr('El texto acaba en dos puntos')]),
	piece('radios', 'ventana', lab(11), tr('Dos radio buttons, «En local» (marcado) y «Para llevar», agrupados dentro de un panel con borde y título.'),
		String.raw`JRadioButton rbLocal = new JRadioButton("En local", true);
rbLocal.setMnemonic('L');
JRadioButton rbLlevar = new JRadioButton("Para llevar");
rbLlevar.setMnemonic('P');

ButtonGroup grupo = new ButtonGroup();
grupo.add(rbLocal);
grupo.add(rbLlevar);

JPanel pnPedido = new JPanel();
pnPedido.setBorder(new TitledBorder("Tipo de pedido"));
pnPedido.add(rbLocal);
pnPedido.add(rbLlevar);`,
		[tr('Los dos en el mismo ButtonGroup'), tr('Uno sale marcado'), tr('Panel con TitledBorder'), tr('Cada radio tiene su mnemónico')]),
	piece('image', 'ventana', lab(5), tr('Muestra en lbImagen la imagen del producto elegido (en /img, su código más .png), escalada al tamaño de la etiqueta. La ventana ya se ve.'),
		String.raw`private void mostrarImagen(Product p) {
  URL url = getClass().getResource("/img/" + p.getCode() + ".png");
  Image img = new ImageIcon(url).getImage().getScaledInstance(
      lbImagen.getWidth(), lbImagen.getHeight(), Image.SCALE_SMOOTH);
  lbImagen.setIcon(new ImageIcon(img));
}`,
		[tr('La ruta se construye con el código, sin un if por producto'), tr('getResource, no una ruta del disco'), tr('getScaledInstance con SCALE_SMOOTH')]),
	piece('password', 'ventana', lab(2), tr('Comprueba en el formulario que las dos contraseñas están rellenas y coinciden. Si no, avisa.'),
		String.raw`private boolean contraseñasValidas() {
  String p1 = String.valueOf(pf1.getPassword());
  String p2 = String.valueOf(pf2.getPassword());
  if (p1.isEmpty() || !p1.equals(p2)) {
    JOptionPane.showMessageDialog(this,
        "Las contraseñas están vacías o no coinciden",
        "McDonald's: Registro", JOptionPane.ERROR_MESSAGE);
    return false;
  }
  return true;
}`,
		[tr('Comprueba que no estén vacías'), tr('getPassword(), no getText()'), tr('Se compara con equals, no con =='), tr('Mensaje de tipo ERROR con título')]),
	piece('close', 'ventana', tr('Usabilidad'), tr('Al cerrar la ventana con la X se pide confirmación, con el mismo método que la opción Salir: confirmarSalida().'),
		String.raw`setDefaultCloseOperation(JFrame.DO_NOTHING_ON_CLOSE);
addWindowListener(new WindowAdapter() {
  @Override
  public void windowClosing(WindowEvent e) {
    confirmarSalida();
  }
});`,
		[tr('DO_NOTHING_ON_CLOSE'), tr('WindowAdapter y windowClosing'), tr('Llama a confirmarSalida(), sin repetir el código')]),
	piece('confirm', 'menus', tr('Usabilidad'), tr('Escribe confirmarSalida(): pregunta si se quiere salir y, solo si se dice que sí, cierra la aplicación.'),
		String.raw`private void confirmarSalida() {
  int respuesta = JOptionPane.showConfirmDialog(this,
      "¿Seguro que quieres salir?", "McDonald's: Salir",
      JOptionPane.YES_NO_OPTION, JOptionPane.QUESTION_MESSAGE);
  if (respuesta == JOptionPane.YES_OPTION)
    System.exit(0);
}`,
		[tr('showConfirmDialog, no showMessageDialog'), tr('Se compara la respuesta con YES_OPTION'), tr('La ventana como padre'), tr('Título con la forma «Aplicación: Título»')]),

	piece('receiver', 'eventos', tr('Tema 4'), tr('El botón Finalizar lo atiende una clase interna ProcesarFinalizar, con un único objeto receptor.'),
		String.raw`private ProcesarFinalizar pF = new ProcesarFinalizar();

class ProcesarFinalizar implements ActionListener {
  @Override
  public void actionPerformed(ActionEvent e) {
    finalizar();
  }
}

// en getBtFinalizar()
btFinalizar.addActionListener(pF);`,
		[tr('La clase es interna e implementa ActionListener'), tr('Solo hay un objeto receptor'), tr('actionPerformed llama a un método, sin lógica dentro')]),
	piece('shared', 'eventos', lab(11), tr('Un solo listener para todos los botones de producto: cada uno sabe su posición y la añade al pedido.'),
		String.raw`class AccionProducto implements ActionListener {
  @Override
  public void actionPerformed(ActionEvent e) {
    JButton bt = (JButton) e.getSource();
    añadirAlPedido(Integer.parseInt(bt.getActionCommand()));
  }
}`,
		[tr('El dato sale del evento: getSource() con su cast, o e.getActionCommand()'), tr('El dato viaja en el actionCommand'), tr('Sirve para cualquier número de botones')]),
	piece('dynamic', 'eventos', lab(11), tr('Crea en pnProductos un botón por producto de la carta, con tooltip y el listener común (accion).'),
		String.raw`private void crearBotones() {
  pnProductos.removeAll();
  Product[] carta = mc.getMenuProducts();
  for (int i = 0; i < carta.length; i++) {
    JButton bt = new JButton(carta[i].getName());
    bt.setToolTipText(carta[i].toString());
    bt.setActionCommand(String.valueOf(i));
    bt.addActionListener(accion);
    pnProductos.add(bt);
  }
  pnProductos.revalidate();
  pnProductos.repaint();
}`,
		[tr('removeAll antes de volver a crear'), tr('actionCommand con la posición'), tr('Mismo objeto listener para todos'), tr('Tooltip en cada botón'), tr('revalidate y repaint al final')]),
	piece('delete', 'eventos', lab(12), tr('Con la tecla Supr se quitan del pedido los artículos seleccionados en la JList lista.'),
		String.raw`lista.addKeyListener(new KeyAdapter() {
  @Override
  public void keyPressed(KeyEvent e) {
    if (e.getKeyCode() == KeyEvent.VK_DELETE)
      eliminarSeleccionados();
  }
});`,
		[tr('KeyAdapter sobre la lista'), tr('Comprueba VK_DELETE'), tr('El borrado va en un método, sin lógica dentro del listener')]),
	piece('remove', 'eventos', lab(12), tr('Escribe eliminarSeleccionados(): quita del pedido (mc.eliminar) y de modeloPedido los artículos elegidos en lista, que pueden ser varios, y actualiza el total y los botones.'),
		String.raw`private void eliminarSeleccionados() {
  int[] indices = lista.getSelectedIndices();
  for (int i = indices.length - 1; i >= 0; i--) {
    mc.eliminar(modeloPedido.get(indices[i]));
    modeloPedido.remove(indices[i]);
  }
  actualizarTotal();
  actualizarBotones();
}`,
		[tr('Se borra de atrás adelante, porque los índices se mueven'), tr('Se quita del pedido y también del modelo de la lista'), tr('Se actualizan el total y los botones')]),
	piece('escape', 'eventos', tr('Usabilidad'), tr('En un diálogo, Escape hace lo mismo que Cancelar.'),
		String.raw`getRootPane().registerKeyboardAction(
    e -> dispose(),
    KeyStroke.getKeyStroke(KeyEvent.VK_ESCAPE, 0),
    JComponent.WHEN_IN_FOCUSED_WINDOW);`,
		[tr('Registrado en el rootPane'), tr('WHEN_IN_FOCUSED_WINDOW, para que funcione con el foco en cualquier campo')]),

	piece('menubar', 'menus', lab(5), tr('Un menú Pedido con Nuevo (Ctrl+N) y Salir separados, metido en la barra junto a Ayuda.'),
		String.raw`JMenuItem miNuevo = new JMenuItem("Nuevo");
miNuevo.setMnemonic('N');
miNuevo.setAccelerator(KeyStroke.getKeyStroke(
    KeyEvent.VK_N, InputEvent.CTRL_DOWN_MASK));
miNuevo.addActionListener(e -> nuevoPedido());

JMenuItem miSalir = new JMenuItem("Salir");
miSalir.setMnemonic('S');
miSalir.addActionListener(e -> confirmarSalida());

JMenu mnPedido = new JMenu("Pedido");
mnPedido.setMnemonic('P');
mnPedido.add(miNuevo);
mnPedido.addSeparator();
mnPedido.add(miSalir);

JMenu mnAyuda = new JMenu("Ayuda");
mnAyuda.setMnemonic('A');

JMenuBar barra = new JMenuBar();
barra.add(mnPedido);
barra.add(mnAyuda);
setJMenuBar(barra);`,
		[tr('Mnemónicos en menús y elementos'), tr('Acelerador con CTRL_DOWN_MASK'), tr('Salir el último, tras un separador'), tr('Ayuda el último menú de la barra')]),
	piece('popup', 'menus', tr('Usabilidad'), tr('La JList lista tiene un menú contextual con Eliminar, que ya existe en la barra con el mnemónico E.'),
		String.raw`JMenuItem miEliminar = new JMenuItem("Eliminar");
miEliminar.setMnemonic('E');
miEliminar.addActionListener(e -> eliminarSeleccionados());

JPopupMenu contextual = new JPopupMenu();
contextual.add(miEliminar);
lista.setComponentPopupMenu(contextual);`,
		[tr('JPopupMenu asignado con setComponentPopupMenu'), tr('La opción llama al mismo método que la de la barra'), tr('Mismo mnemónico que en la barra')]),
	piece('about', 'menus', lab(5), tr('La opción «Acerca de» muestra nombre de la aplicación, versión y autor.'),
		String.raw`private void mostrarAcercaDe() {
  JOptionPane.showMessageDialog(this,
      "McDonald's TPV 1.0\nAutor: Nombre Apellidos, UO000000",
      "McDonald's: Acerca de",
      JOptionPane.INFORMATION_MESSAGE);
}`,
		[tr('Nombre, versión y autor'), tr('Título con la forma «Aplicación: Título»'), tr('Tipo INFORMATION'), tr('La ventana como padre')]),
	piece('modal', 'menus', lab(3), tr('Abre el diálogo de registro, modal y centrado sobre la ventana principal.'),
		String.raw`private void abrirRegistro() {
  RegistroDialog d = new RegistroDialog(this, mc);
  d.setLocationRelativeTo(this);
  d.setModal(true);
  d.setVisible(true);
}`,
		[tr('Posición y modalidad antes de setVisible'), tr('Se le pasa el modelo que ya existe, no uno nuevo')]),

	piece('surcharge', 'logica', lab(5), tr('El total del pedido, con 0,15 € más por la bolsa si es para llevar. productos es la lista del pedido y paraLlevar, un boolean. Escríbelo donde toca.'),
		String.raw`// en la clase Order, sin imports de Swing
private static final double BOLSA = 0.15;
private boolean paraLlevar;

public double getTotal() {
  double total = 0;
  for (Product p : productos)
    total += p.getPrice() * p.getUnits();
  return paraLlevar ? total + BOLSA : total;
}`,
		[tr('Está en la lógica, no en la ventana'), tr('Ni el recorrido ni la suma se hacen en la interfaz'), tr('El precio de la bolsa es una constante')]),
	piece('result', 'logica', lab(5), tr('La lógica rechaza un artículo si, con las unidades ya pedidas, se pasa de las que quedan (getStock()), y la ventana avisa. Escribe las dos partes.'),
		String.raw`// lógica: devuelve si pudo, nunca abre un JOptionPane
public boolean añadir(Product p, int unidades) {
  if (pedido.getUnidades(p) + unidades > p.getStock())
    return false;
  pedido.add(p, unidades);
  return true;
}

// ventana
private void pulsarAñadir(Product p, int unidades) {
  if (!mc.añadir(p, unidades))
    JOptionPane.showMessageDialog(this, "No quedan suficientes",
        "Tienda: Pedido", JOptionPane.WARNING_MESSAGE);
}`,
		[tr('Cuenta las unidades que ya estaban en el pedido'), tr('El método de lógica devuelve un resultado'), tr('Ningún JOptionPane en la lógica'), tr('La ventana decide el mensaje según lo devuelto')]),
	piece('filtermodel', 'logica', lab(5), tr('La carta devuelve los artículos de un tipo como array.'),
		String.raw`public Product[] getPorTipo(String tipo) {
  List<Product> filtrados = new ArrayList<>();
  for (Product p : productos)
    if (p.getType().equals(tipo))
      filtrados.add(p);
  return filtrados.toArray(new Product[0]);
}`,
		[tr('Un solo método para todos los tipos'), tr('Usa el atributo tipo, no un trozo del nombre'), tr('toArray, sin contar elementos antes'), tr('Está en la clase de la carta, no en la ventana')]),
	piece('reset', 'logica', tr('Usabilidad'), tr('Al terminar un pedido, la aplicación queda lista para el siguiente. La ventana tiene cbProductos, spUnidades, modeloPedido, txNombre, btSiguiente y btEliminar.'),
		String.raw`private void reiniciar() {
  mc.nuevoPedido();

  modeloPedido.clear();
  cbProductos.setSelectedIndex(0);
  spUnidades.setValue(1);
  txNombre.setText("");
  btSiguiente.setEnabled(false);
  btEliminar.setEnabled(false);
  cbProductos.requestFocusInWindow();
}`,
		[tr('El pedido se vacía en la lógica, no solo en la pantalla'), tr('Campos, combo y lista como al empezar'), tr('Los botones vuelven a su estado inicial'), tr('El foco vuelve al primer componente')]),

	piece('jlist', 'reproductor', lab(8), tr('Una lista con su modelo y selección de varios rangos, dentro de un scroll.'),
		String.raw`DefaultListModel<File> modelo = new DefaultListModel<>();
JList<File> lista = new JList<>(modelo);
lista.setSelectionMode(
    ListSelectionModel.MULTIPLE_INTERVAL_SELECTION);

JScrollPane spLista = new JScrollPane(lista);`,
		[tr('DefaultListModel como modelo'), tr('MULTIPLE_INTERVAL_SELECTION'), tr('La lista va dentro de un JScrollPane')]),
	piece('duplicates', 'reproductor', lab(9), tr('Añade a la lista de reproducción las canciones seleccionadas en la librería, sin repetidas.'),
		String.raw`private void añadirALista() {
  for (File f : lstLibreria.getSelectedValuesList())
    if (!modeloLista.contains(f))
      modeloLista.addElement(f);
  actualizarBotones();
}`,
		[tr('getSelectedValuesList'), tr('contains antes de addElement'), tr('Se actualiza el estado de los botones')]),
	piece('buttons', 'reproductor', lab(8), tr('Habilita los botones del reproductor según haya canciones en la lista y alguna seleccionada.'),
		String.raw`private void actualizarBotones() {
  boolean hay = !modeloLista.isEmpty();
  btPlay.setEnabled(hay);
  btStop.setEnabled(hay);
  btAnterior.setEnabled(hay);
  btSiguiente.setEnabled(hay);
  btEliminar.setEnabled(!lstReproduccion.isSelectionEmpty());
}`,
		[tr('Un solo método que se llama tras cada cambio'), tr('Se apoya en el modelo y en la selección'), tr('Eliminar exige algo seleccionado')]),
	piece('slider', 'reproductor', lab(8), tr('Un slider de volumen de 0 a 100 con marcas y números, que cambia el volumen y muestra el valor.'),
		String.raw`JSlider slVolumen = new JSlider(0, 100, 50);
slVolumen.setMajorTickSpacing(20);
slVolumen.setMinorTickSpacing(5);
slVolumen.setPaintTicks(true);
slVolumen.setPaintLabels(true);
slVolumen.addChangeListener(e -> {
  player.setVolume(slVolumen.getValue());
  txVolumen.setText(String.valueOf(slVolumen.getValue()));
});`,
		[tr('ChangeListener, no ActionListener'), tr('setPaintTicks y setPaintLabels'), tr('Cambia el volumen y el valor se ve en un campo')]),
	piece('chooser', 'reproductor', lab(9), tr('El selector de ficheros abre en la carpeta de música, solo deja elegir .mp3 y admite varios.'),
		String.raw`private void abrirCanciones() {
  JFileChooser selector = new JFileChooser();
  selector.setMultiSelectionEnabled(true);
  selector.setFileFilter(
      new FileNameExtensionFilter("Archivos mp3", "mp3"));
  selector.setAcceptAllFileFilterUsed(false);
  selector.setCurrentDirectory(
      new File(System.getProperty("user.home"), "Music"));

  if (selector.showOpenDialog(this) == JFileChooser.APPROVE_OPTION)
    for (File f : selector.getSelectedFiles())
      modeloLibreria.addElement(f);
}`,
		[tr('FileNameExtensionFilter'), tr('setAcceptAllFileFilterUsed(false): sin él sigue saliendo «Todos los archivos»'), tr('setMultiSelectionEnabled'), tr('Directorio inicial'), tr('Solo se añade con APPROVE_OPTION')]),
	piece('tostring', 'reproductor', lab(9), tr('En las listas solo se ve el nombre de la canción, sin ruta ni extensión, pero se guarda el fichero. Dos canciones del mismo fichero son iguales.'),
		String.raw`public class Cancion {
  private final File fichero;

  public Cancion(File fichero) {
    this.fichero = fichero;
  }

  public File getFichero() {
    return fichero;
  }

  @Override
  public String toString() {
    String n = fichero.getName();
    int punto = n.lastIndexOf('.');
    return punto < 0 ? n : n.substring(0, punto);
  }

  @Override
  public boolean equals(Object o) {
    return o instanceof Cancion c && c.fichero.equals(fichero);
  }

  @Override
  public int hashCode() {
    return fichero.hashCode();
  }
}`,
		[tr('Una clase que envuelve el File'), tr('La JList pinta lo que devuelve toString'), tr('lastIndexOf, por si el nombre lleva puntos o ninguno'), tr('equals y hashCode, para que contains encuentre las repetidas')]),
	piece('random', 'reproductor', lab(9), tr('La opción Random reproduce una canción al azar de la lista y la deja seleccionada.'),
		String.raw`private void aleatoria() {
  if (modeloLista.isEmpty())
    return;
  int i = new Random().nextInt(modeloLista.size());
  lstReproduccion.setSelectedIndex(i);
  lstReproduccion.ensureIndexIsVisible(i);
  player.play(modeloLista.get(i));
}`,
		[tr('No falla con la lista vacía'), tr('nextInt(tamaño)'), tr('La canción queda seleccionada en la lista')]),

	piece('card', 'paneles', lab(11), tr('pnContenido alterna entre tres pantallas sin abrir ventanas. Móntalo y muestra la segunda.'),
		String.raw`pnContenido.setLayout(new CardLayout());
pnContenido.add(pnProductos, "productos");
pnContenido.add(pnRegistro, "registro");
pnContenido.add(pnFin, "fin");

((CardLayout) pnContenido.getLayout())
    .show(pnContenido, "registro");`,
		[tr('Cada panel se añade con un nombre'), tr('show(contenedor, nombre) con cast a CardLayout')]),
	piece('tabs', 'paneles', lab(11), tr('El pedido en dos pestañas, Comida y Bebida, cada una con su lista y su mnemónico.'),
		String.raw`JTabbedPane pestañas = new JTabbedPane(JTabbedPane.TOP);
pestañas.addTab("Comida", new JScrollPane(lstComida));
pestañas.addTab("Bebida", new JScrollPane(lstBebida));
pestañas.setMnemonicAt(0, KeyEvent.VK_C);
pestañas.setMnemonicAt(1, KeyEvent.VK_B);`,
		[tr('addTab con la lista dentro de un scroll'), tr('setMnemonicAt en cada pestaña')]),
	piece('filterui', 'paneles', lab(12), tr('filtrar(String tipo) deja activos los botones cuyo producto es de ese tipo; con null, todos. pnProductos tiene un botón por producto, en el orden de la carta. Escribe también la parte de la lógica.'),
		String.raw`// lógica: qué productos son del tipo
public boolean[] getActivos(String tipo) {
  boolean[] activos = new boolean[productos.size()];
  for (int i = 0; i < activos.length; i++)
    activos[i] = tipo == null
        || productos.get(i).getType().equals(tipo);
  return activos;
}

// ventana: solo habilita o deshabilita
private void filtrar(String tipo) {
  boolean[] activos = mc.getActivos(tipo);
  for (int i = 0; i < activos.length; i++)
    pnProductos.getComponent(i).setEnabled(activos[i]);
}

// cada botón de filtro
btBebidas.addActionListener(e -> filtrar("Drink"));
btTodos.addActionListener(e -> filtrar(null));`,
		[tr('Un método con parámetro, no uno por tipo'), tr('Los tipos se comparan en la lógica, no en la ventana'), tr('Los que no tocan se deshabilitan'), tr('Hay una opción para verlos todos')]),
	piece('layouts', 'paneles', lab(8), tr('Panel principal con la cabecera arriba, los productos en una rejilla de 3 columnas con huecos en el centro y dos botones a la derecha abajo.'),
		String.raw`JPanel pnPrincipal = new JPanel(new BorderLayout());

JPanel pnCentro = new JPanel(new GridLayout(0, 3, 5, 5));

JPanel pnBotones = new JPanel(new FlowLayout(FlowLayout.RIGHT));
pnBotones.add(btSiguiente);
pnBotones.add(btCancelar);

pnPrincipal.add(lbCabecera, BorderLayout.NORTH);
pnPrincipal.add(pnCentro, BorderLayout.CENTER);
pnPrincipal.add(pnBotones, BorderLayout.SOUTH);`,
		[tr('BorderLayout en el principal: cabecera al norte, productos en el centro y botones al sur'), tr('GridLayout(0, 3) con hgap y vgap'), tr('FlowLayout.RIGHT para los botones')]),

	piece('load', 'ayuda', lab(10), tr('Carga la ayuda: se abre con F1 y con el menú Contenidos, y el slider de volumen tiene ayuda contextual.'),
		String.raw`private void cargarAyuda() {
  try {
    URL url = new File("help/Help.hs").toURI().toURL();
    HelpSet hs = new HelpSet(null, url);
    HelpBroker hb = hs.createHelpBroker();

    hb.enableHelpKey(getRootPane(), "intro", hs);
    hb.enableHelpOnButton(miContenidos, "intro", hs);
    hb.enableHelp(slVolumen, "volumen", hs);
  } catch (MalformedURLException | HelpSetException e) {
    System.out.println("Ayuda no encontrada");
  }
}`,
		[tr('HelpSet y después HelpBroker'), tr('enableHelpKey para F1 y enableHelpOnButton para el menú'), tr('enableHelp en el slider, con un id del mapa')]),
	piece('helpset', 'ayuda', lab(10), tr('En Help.hs: el mapa y las vistas de tabla de contenidos y buscador.'),
		String.raw`<maps>
  <homeID>intro</homeID>
  <mapref location="Map.jhm"/>
</maps>

<view>
  <name>TOC</name>
  <label>Contenidos</label>
  <type>javax.help.TOCView</type>
  <data>TOC.xml</data>
</view>

<view>
  <name>Search</name>
  <label>Buscar</label>
  <type>javax.help.SearchView</type>
  <data engine="com.sun.java.help.search.DefaultSearchEngine">
    JavaHelpSearch
  </data>
</view>`,
		[tr('mapref apunta al mapa'), tr('Cada vista con name, label, type y data'), tr('El buscador apunta a la carpeta JavaHelpSearch, con su motor')]),
	piece('map', 'ayuda', lab(10), tr('Añade un tema «volumen»: la línea del mapa, la de la tabla de contenidos y la del índice.'),
		String.raw`<!-- Map.jhm -->
<mapID target="volumen" url="Sources/volumen.html"/>

<!-- TOC.xml -->
<tocitem text="Ajustar el volumen" target="volumen"/>

<!-- Index.xml -->
<indexitem text="Volumen" target="volumen"/>`,
		[tr('mapID une target con la página'), tr('tocitem e indexitem usan el mismo target'), tr('El target es el id que usa el Java')]),
	piece('indexer', 'ayuda', lab(10), tr('El comando que genera la base de datos del buscador, desde la carpeta help. Las páginas están en Sources.'),
		String.raw`java -jar ruta/a/jhindexer.jar Sources`,
		[tr('Se ejecuta en help, sobre la carpeta de las páginas'), tr('Crea la carpeta JavaHelpSearch')]),

	piece('bundle', 'idiomas', tr('Seminario 5'), tr('Un método localize que cambia en caliente el título, un botón con su mnemónico y un texto con el nombre del usuario.'),
		String.raw`private void localize(Locale locale) {
  ResourceBundle textos =
      ResourceBundle.getBundle("rcs/messages", locale);
  setTitle(textos.getString("window_title"));
  btAñadir.setText(textos.getString("add"));
  btAñadir.setMnemonic(textos.getString("add_mnemonic").charAt(0));
  lbSaludo.setText(MessageFormat.format(
      textos.getString("hello"), usuario));
}`,
		[tr('getBundle con el nombre base y el Locale'), tr('Ningún texto escrito a mano en la ventana'), tr('El mnemónico también sale del fichero'), tr('MessageFormat para los huecos')]),
	piece('properties', 'idiomas', tr('Seminario 5'), tr('Los ficheros de mensajes en español e inglés para: título, botón Añadir con su mnemónico y un saludo con nombre.'),
		String.raw`# rcs/messages.properties (por defecto)
# y lo mismo en rcs/messages_en.properties
window_title=Orders
add=Add
add_mnemonic=A
hello=Hello, {0}

# rcs/messages_es.properties
window_title=Pedidos
add=Añadir
add_mnemonic=A
hello=Hola, {0}`,
		[tr('Hay fichero por defecto, sin sufijo'), tr('Hay messages_en: sin él, con Java en español, al pedir inglés sale el español'), tr('Mismas claves en todos'), tr('El hueco es {0}')]),
	piece('formats', 'idiomas', tr('Tema 7'), tr('Muestra el total como moneda y la fecha de hoy según el Locale elegido.'),
		String.raw`private void mostrarTotal(double total, Locale locale) {
  NumberFormat moneda = NumberFormat.getCurrencyInstance(locale);
  lbTotal.setText(moneda.format(total));

  DateFormat fecha =
      DateFormat.getDateInstance(DateFormat.LONG, locale);
  lbFecha.setText(fecha.format(new Date()));
}`,
		[tr('getCurrencyInstance con el Locale'), tr('getDateInstance con el Locale'), tr('Los formatos no van en el fichero de mensajes')])
];
