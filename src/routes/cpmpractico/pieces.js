// The components of the second lab exam (all the labs), each with the lines that can be asked for: one is left
// blank, with what it has to achieve, and it is written from memory. Everything is written for this app after
// the course's labs, its theory foundations and seminar 5: they are not exam questions. The Java, other
// accepted answers included, is compiled by hand against JDK 21 and jhall.jar when it changes.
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

/** `lines`: the ones that can be left blank. */
const piece = (id, block, from, code, lines) => ({ id, block, from, code, lines });
/** `text`: the line as in the code. `also`: other right answers. `hide`: lines of the code that would give it away. */
const line = (text, goal, why, also = [], hide = []) => ({ text, goal, why, also, hide });
const lab = (n) => tr('Práctica {n}', { n });

export const PIECES = [
	piece('lazy', 'ventana', lab(2), String.raw`private JButton btAñadir;

private JButton getBtAñadir() {
  if (btAñadir == null) {
    btAñadir = new JButton("Añadir");
    btAñadir.setMnemonic('A');
    btAñadir.addActionListener(e -> añadir());
  }
  return btAñadir;
}`, [
		line('if (btAñadir == null) {',
			tr('Que el botón se cree solo la primera vez que se pide.'),
			tr('En modo lazy se crea cuando el campo es null; las demás veces se devuelve el que ya hay.'),
			['if (null == btAñadir) {']),
		line('btAñadir.setMnemonic(\'A\');',
			tr('Que el botón se pulse también con Alt+A.'),
			tr('En un botón es setMnemonic; en una etiqueta, setDisplayedMnemonic.')),
		line('btAñadir.addActionListener(e -> añadir());',
			tr('Que al pulsar el botón se llame a añadir(), con una lambda.'),
			tr('El listener llama a un método: la lógica no va dentro.'))
	]),

	piece('frame', 'ventana', lab(4), String.raw`setTitle("McDonald's España");
setIconImage(new ImageIcon(getClass().getResource("/img/logo.png")).getImage());
setDefaultCloseOperation(JFrame.EXIT_ON_CLOSE);
setSize(700, 500);
setLocationRelativeTo(null);
setResizable(false);
setContentPane(getPnPrincipal());
getRootPane().setDefaultButton(getBtSiguiente());`, [
		line('setLocationRelativeTo(null);',
			tr('Que la ventana salga centrada en la pantalla.'),
			tr('Con null se centra en la pantalla. Va después de dar el tamaño.')),
		line('setIconImage(new ImageIcon(getClass().getResource("/img/logo.png")).getImage());',
			tr('Que la ventana lleve como icono la imagen /img/logo.png.'),
			tr('La imagen se carga con getResource, no con una ruta del disco.'),
			['setIconImage(Toolkit.getDefaultToolkit().getImage(getClass().getResource("/img/logo.png")));']),
		line('getRootPane().setDefaultButton(getBtSiguiente());',
			tr('Que Intro pulse el botón Siguiente, el de getBtSiguiente().'),
			tr('El botón por defecto se pone en el rootPane, y nunca es una acción destructiva.')),
		line('setResizable(false);',
			tr('Que no se pueda cambiar el tamaño de la ventana.'),
			tr('Ponlo cuando lo pida el enunciado.'))
	]),

	piece('label', 'ventana', lab(4), String.raw`SpinnerNumberModel modelo = new SpinnerNumberModel(1, 1, 99, 1);
JSpinner spUnidades = new JSpinner(modelo);

JLabel lbUnidades = new JLabel("Unidades:");
lbUnidades.setDisplayedMnemonic('U');
lbUnidades.setLabelFor(spUnidades);`, [
		line('SpinnerNumberModel modelo = new SpinnerNumberModel(1, 1, 99, 1);',
			tr('Crea modelo: el spinner empieza en 1, no baja de 1, no pasa de 99 y va de 1 en 1.'),
			tr('Valor, mínimo, máximo y paso. El límite va en el modelo, no en un if.'),
			['SpinnerModel modelo = new SpinnerNumberModel(1, 1, 99, 1);']),
		line('lbUnidades.setLabelFor(spUnidades);',
			tr('Que Alt+U lleve el foco al spinner.'),
			tr('Sin setLabelFor la letra sale subrayada, pero no lleva a ningún sitio.')),
		line('lbUnidades.setDisplayedMnemonic(\'U\');',
			tr('Que la U de la etiqueta salga subrayada como mnemónico.'),
			tr('En una etiqueta es setDisplayedMnemonic, no setMnemonic.'))
	]),

	piece('radios', 'ventana', lab(11), String.raw`JRadioButton rbLocal = new JRadioButton("En local", true);
rbLocal.setMnemonic('L');
JRadioButton rbLlevar = new JRadioButton("Para llevar");
rbLlevar.setMnemonic('P');

ButtonGroup grupo = new ButtonGroup();
grupo.add(rbLocal);
grupo.add(rbLlevar);

JPanel pnPedido = new JPanel();
pnPedido.setBorder(new TitledBorder("Tipo de pedido"));
pnPedido.add(rbLocal);
pnPedido.add(rbLlevar);`, [
		line('ButtonGroup grupo = new ButtonGroup();',
			tr('Crea grupo, para que solo se pueda elegir una de las dos opciones.'),
			tr('Los radios se excluyen entre sí por el ButtonGroup, no por estar en el mismo panel.')),
		line('pnPedido.setBorder(new TitledBorder("Tipo de pedido"));',
			tr('Que el panel tenga un borde con el título «Tipo de pedido».'),
			tr('Un grupo de radio buttons va siempre en un panel con borde y título.'),
			['pnPedido.setBorder(BorderFactory.createTitledBorder("Tipo de pedido"));']),
		line('JRadioButton rbLocal = new JRadioButton("En local", true);',
			tr('Crea rbLocal, con el texto «En local» y ya marcado.'),
			tr('El segundo argumento lo deja marcado: siempre sale una opción elegida.'))
	]),

	piece('image', 'ventana', lab(5), String.raw`private void mostrarImagen(Product p) {
  URL url = getClass().getResource("/img/" + p.getCode() + ".png");
  Image img = new ImageIcon(url).getImage();

  int ancho = lbImagen.getWidth();
  int alto = lbImagen.getHeight();
  Image escalada = img.getScaledInstance(ancho, alto, Image.SCALE_SMOOTH);
  lbImagen.setIcon(new ImageIcon(escalada));
}`, [
		line('URL url = getClass().getResource("/img/" + p.getCode() + ".png");',
			tr('Que url apunte a la imagen de p: está en /img y se llama como su código, más .png.'),
			tr('El nombre se construye con el código, sin un if por producto.')),
		line('Image escalada = img.getScaledInstance(ancho, alto, Image.SCALE_SMOOTH);',
			tr('Crea escalada, la imagen img ajustada a ancho y alto, con calidad.'),
			tr('SCALE_SMOOTH es la calidad. La ventana ya tiene que verse: antes la etiqueta mide 0 y falla.')),
		line('lbImagen.setIcon(new ImageIcon(escalada));',
			tr('Que lbImagen muestre la imagen escalada.'),
			tr('Una etiqueta muestra un Icon: la Image se envuelve en un ImageIcon.'))
	]),

	piece('password', 'ventana', lab(2), String.raw`private boolean contraseñasValidas() {
  String p1 = String.valueOf(pf1.getPassword());
  String p2 = String.valueOf(pf2.getPassword());
  if (p1.isEmpty() || !p1.equals(p2)) {
    JOptionPane.showMessageDialog(this,
        "Las contraseñas están vacías o no coinciden",
        "McDonald's: Registro", JOptionPane.ERROR_MESSAGE);
    return false;
  }
  return true;
}`, [
		line('String p1 = String.valueOf(pf1.getPassword());',
			tr('Que p1 tenga lo que se ha escrito en pf1, un JPasswordField.'),
			tr('getPassword() devuelve un char[]. getText() no se usa en un JPasswordField.'),
			['String p1 = new String(pf1.getPassword());'], ['String p2 = String.valueOf(pf2.getPassword());']),
		line('if (p1.isEmpty() || !p1.equals(p2)) {',
			tr('Que se avise si p1 está vacía o si no coincide con p2.'),
			tr('Las cadenas se comparan con equals, no con ==.'),
			['if (!p1.equals(p2) || p1.isEmpty()) {', 'if (p1.isEmpty() || !p2.equals(p1)) {', 'if (!p2.equals(p1) || p1.isEmpty()) {', 'if (p1.isBlank() || !p1.equals(p2)) {', 'if (p1.equals("") || !p1.equals(p2)) {', 'if (p1.length() == 0 || !p1.equals(p2)) {']),
		line('"McDonald\'s: Registro", JOptionPane.ERROR_MESSAGE);',
			tr('Termina la llamada: título «McDonald\'s: Registro» y mensaje de tipo error.'),
			tr('El título sigue la forma «Aplicación: Título».'))
	]),

	piece('close', 'ventana', tr('Usabilidad'), String.raw`setDefaultCloseOperation(JFrame.DO_NOTHING_ON_CLOSE);
addWindowListener(new WindowAdapter() {
  @Override
  public void windowClosing(WindowEvent e) {
    confirmarSalida();
  }
});`, [
		line('setDefaultCloseOperation(JFrame.DO_NOTHING_ON_CLOSE);',
			tr('Que la X no cierre la ventana por su cuenta.'),
			tr('Así decide windowClosing. Con EXIT_ON_CLOSE se saldría aunque se conteste que no.'),
			['setDefaultCloseOperation(WindowConstants.DO_NOTHING_ON_CLOSE);', 'setDefaultCloseOperation(DO_NOTHING_ON_CLOSE);']),
		line('public void windowClosing(WindowEvent e) {',
			tr('El método que se ejecuta al pulsar la X.'),
			tr('windowClosed es otro: se llama cuando la ventana ya se ha cerrado.')),
		line('addWindowListener(new WindowAdapter() {',
			tr('Que la ventana escuche sus propios eventos, sin escribir los métodos que sobran.'),
			tr('WindowAdapter trae todos los métodos vacíos; con WindowListener habría que escribir los siete.'))
	]),

	piece('confirm', 'menus', tr('Usabilidad'), String.raw`private void confirmarSalida() {
  int respuesta = JOptionPane.showConfirmDialog(this,
      "¿Seguro que quieres salir?", "McDonald's: Salir",
      JOptionPane.YES_NO_OPTION, JOptionPane.QUESTION_MESSAGE);
  if (respuesta == JOptionPane.YES_OPTION)
    System.exit(0);
}`, [
		line('if (respuesta == JOptionPane.YES_OPTION)',
			tr('Que solo se salga si se ha contestado que sí.'),
			tr('Cerrar la pregunta con la X no es un sí: por eso se compara con YES_OPTION y no con NO_OPTION.'),
			['if (JOptionPane.YES_OPTION == respuesta)']),
		line('JOptionPane.YES_NO_OPTION, JOptionPane.QUESTION_MESSAGE);',
			tr('Termina la llamada: botones Sí y No, y mensaje de tipo pregunta.'),
			tr('Primero qué botones y después qué tipo de mensaje.')),
		line('int respuesta = JOptionPane.showConfirmDialog(this,',
			tr('Que respuesta guarde lo que se contesta a una pregunta sobre esta ventana.'),
			tr('showConfirmDialog devuelve la respuesta; showMessageDialog no devuelve nada.'))
	]),

	piece('receiver', 'eventos', tr('Tema 4'), String.raw`private ProcesarFinalizar pF = new ProcesarFinalizar();

class ProcesarFinalizar implements ActionListener {
  @Override
  public void actionPerformed(ActionEvent e) {
    finalizar();
  }
}

// en getBtFinalizar()
btFinalizar.addActionListener(pF);`, [
		line('class ProcesarFinalizar implements ActionListener {',
			tr('Declara la clase ProcesarFinalizar, que puede atender a un botón.'),
			tr('Es una clase interna de la ventana, para poder llamar a sus métodos.'),
			['private class ProcesarFinalizar implements ActionListener {', 'public class ProcesarFinalizar implements ActionListener {']),
		line('public void actionPerformed(ActionEvent e) {',
			tr('El método que se ejecuta al pulsar el botón.'),
			tr('Es el único método de ActionListener.')),
		line('btFinalizar.addActionListener(pF);',
			tr('Que al botón lo atienda el receptor que ya existe.'),
			tr('Se usa pF: con new ProcesarFinalizar() habría otro objeto receptor.'))
	]),

	piece('shared', 'eventos', lab(11), String.raw`class AccionProducto implements ActionListener {
  @Override
  public void actionPerformed(ActionEvent e) {
    JButton bt = (JButton) e.getSource();
    añadirAlPedido(Integer.parseInt(bt.getActionCommand()));
  }
}`, [
		line('JButton bt = (JButton) e.getSource();',
			tr('Que bt sea el botón que se ha pulsado.'),
			tr('getSource() devuelve un Object: hace falta el cast.')),
		line('añadirAlPedido(Integer.parseInt(bt.getActionCommand()));',
			tr('Llama a añadirAlPedido(int) con la posición que el botón guarda en su actionCommand.'),
			tr('El actionCommand es un String: se convierte con Integer.parseInt.'),
			['añadirAlPedido(Integer.parseInt(e.getActionCommand()));', 'añadirAlPedido(Integer.valueOf(bt.getActionCommand()));', 'añadirAlPedido(Integer.valueOf(e.getActionCommand()));'])
	]),

	piece('dynamic', 'eventos', lab(11), String.raw`private void crearBotones() {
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
}`, [
		line('pnProductos.removeAll();',
			tr('Que no se repitan los botones si el método se llama otra vez.'),
			tr('Se vacía el panel antes de volver a crear.')),
		line('bt.setActionCommand(String.valueOf(i));',
			tr('Que el botón guarde su posición, i, para el listener común.'),
			tr('El actionCommand es un String, así que se convierte i.'),
			['bt.setActionCommand("" + i);', 'bt.setActionCommand(i + "");', 'bt.setActionCommand(Integer.toString(i));']),
		line('for (int i = 0; i < carta.length; i++) {',
			tr('Que se cree un botón por cada producto de carta, con su posición i.'),
			tr('El número sale del array: si la carta cambia, el código sigue sirviendo.')),
		line('pnProductos.revalidate();',
			tr('Que el panel recoloque sus botones después de cambiarlos.'),
			tr('revalidate recoloca y repaint vuelve a pintar: van juntos.'),
			['pnProductos.validate();']),
		line('bt.setToolTipText(carta[i].toString());',
			tr('Que al pasar el ratón se lea la descripción del producto, la de su toString().'),
			tr('Un botón sin texto, solo con imagen, lleva siempre tooltip.'),
			['bt.setToolTipText(String.valueOf(carta[i]));', 'bt.setToolTipText("" + carta[i]);'])
	]),

	piece('delete', 'eventos', lab(12), String.raw`lista.addKeyListener(new KeyAdapter() {
  @Override
  public void keyPressed(KeyEvent e) {
    if (e.getKeyCode() == KeyEvent.VK_DELETE)
      eliminarSeleccionados();
  }
});`, [
		line('if (e.getKeyCode() == KeyEvent.VK_DELETE)',
			tr('Que solo se borre con la tecla Supr.'),
			tr('Supr es VK_DELETE; VK_BACK_SPACE es la de retroceso.'),
			['if (KeyEvent.VK_DELETE == e.getKeyCode())']),
		line('lista.addKeyListener(new KeyAdapter() {',
			tr('Que lista escuche el teclado, sin escribir los métodos que sobran.'),
			tr('KeyAdapter trae los tres métodos vacíos.')),
		line('public void keyPressed(KeyEvent e) {',
			tr('El método que se ejecuta al apretar una tecla.'),
			tr('En keyTyped no sirve getKeyCode(): siempre da VK_UNDEFINED.'))
	]),

	piece('remove', 'eventos', lab(12), String.raw`private void eliminarSeleccionados() {
  int[] indices = lista.getSelectedIndices();
  for (int i = indices.length - 1; i >= 0; i--) {
    mc.eliminar(modeloPedido.get(indices[i]));
    modeloPedido.remove(indices[i]);
  }
  actualizarTotal();
  actualizarBotones();
}`, [
		line('int[] indices = lista.getSelectedIndices();',
			tr('Que indices tenga las posiciones elegidas en lista, que pueden ser varias.'),
			tr('getSelectedIndex(), en singular, solo da la primera.')),
		line('for (int i = indices.length - 1; i >= 0; i--) {',
			tr('Que los índices se recorran del último al primero.'),
			tr('Al borrar uno, los de detrás cambian de posición.'),
			['for (int i = indices.length - 1; i > -1; i--) {']),
		line('modeloPedido.remove(indices[i]);',
			tr('Que el artículo desaparezca también de la JList.'),
			tr('Se quita del modelo: la JList solo pinta lo que hay en él.'),
			['modeloPedido.removeElementAt(indices[i]);'])
	]),

	piece('escape', 'eventos', tr('Usabilidad'), String.raw`getRootPane().registerKeyboardAction(
    e -> dispose(),
    KeyStroke.getKeyStroke(KeyEvent.VK_ESCAPE, 0),
    JComponent.WHEN_IN_FOCUSED_WINDOW);`, [
		line('JComponent.WHEN_IN_FOCUSED_WINDOW);',
			tr('Que funcione con el foco en cualquier campo del diálogo.'),
			tr('Con WHEN_FOCUSED solo respondería si el foco estuviera en el rootPane.')),
		line('KeyStroke.getKeyStroke(KeyEvent.VK_ESCAPE, 0),',
			tr('La tecla: Escape, sin Ctrl ni Mayúsculas.'),
			tr('El segundo argumento son los modificadores; 0 es ninguno.'),
			['KeyStroke.getKeyStroke("ESCAPE"),'])
	]),

	piece('menubar', 'menus', lab(5), String.raw`JMenuItem miNuevo = new JMenuItem("Nuevo");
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
setJMenuBar(barra);`, [
		line('KeyEvent.VK_N, InputEvent.CTRL_DOWN_MASK));',
			tr('El atajo de Nuevo: Ctrl+N.'),
			tr('El atajo funciona con el menú cerrado; el mnemónico, con él abierto.'),
			['KeyEvent.VK_N, KeyEvent.CTRL_DOWN_MASK));', 'KeyEvent.VK_N, ActionEvent.CTRL_MASK));', 'KeyEvent.VK_N, InputEvent.CTRL_MASK));']),
		line('mnPedido.addSeparator();',
			tr('Que Salir quede separado de las demás opciones.'),
			tr('Salir va el último de su menú, tras un separador.'),
			['mnPedido.add(new JSeparator());']),
		line('setJMenuBar(barra);',
			tr('Que la barra de menús aparezca en la ventana.'),
			tr('Es setJMenuBar, con la J; setMenuBar es de AWT.'))
	]),

	piece('popup', 'menus', tr('Usabilidad'), String.raw`JMenuItem miEliminar = new JMenuItem("Eliminar");
miEliminar.setMnemonic('E');
miEliminar.addActionListener(e -> eliminarSeleccionados());

JPopupMenu contextual = new JPopupMenu();
contextual.add(miEliminar);
lista.setComponentPopupMenu(contextual);`, [
		line('lista.setComponentPopupMenu(contextual);',
			tr('Que el menú contextual salga con el botón derecho sobre lista.'),
			tr('Sus opciones tienen que estar también en la barra de menús.')),
		line('JPopupMenu contextual = new JPopupMenu();',
			tr('Crea contextual, el menú que sale con el botón derecho.'),
			tr('JPopupMenu, no JMenu: no cuelga de ninguna barra.'))
	]),

	piece('about', 'menus', lab(5), String.raw`private void mostrarAcercaDe() {
  JOptionPane.showMessageDialog(this,
      "McDonald's TPV 1.0\nAutor: Nombre Apellidos, UO000000",
      "McDonald's: Acerca de",
      JOptionPane.INFORMATION_MESSAGE);
}`, [
		line('JOptionPane.INFORMATION_MESSAGE);',
			tr('Que el mensaje sea informativo, ni aviso ni error.'),
			tr('ERROR, WARNING e INFORMATION cambian el icono del diálogo.')),
		line('"McDonald\'s: Acerca de",',
			tr('El título del diálogo «Acerca de» de la aplicación McDonald\'s.'),
			tr('El título de un diálogo sigue la forma «Aplicación: Título».'))
	]),

	piece('modal', 'menus', lab(3), String.raw`private void abrirRegistro() {
  RegistroDialog d = new RegistroDialog(this, mc);
  d.setLocationRelativeTo(this);
  d.setModal(true);
  d.setVisible(true);
}`, [
		line('d.setModal(true);',
			tr('Que no se pueda usar la ventana hasta que se cierre el diálogo.'),
			tr('Va antes de setVisible(true): después ya no tiene efecto.'),
			['d.setModalityType(Dialog.ModalityType.APPLICATION_MODAL);']),
		line('RegistroDialog d = new RegistroDialog(this, mc);',
			tr('Crea d, un RegistroDialog, que recibe esta ventana y el modelo mc.'),
			tr('Se pasa el modelo que ya existe: con uno nuevo se perdería el pedido.')),
		line('d.setLocationRelativeTo(this);',
			tr('Que el diálogo salga centrado sobre la ventana.'),
			tr('Con this se centra sobre la ventana; con null, en la pantalla.'))
	]),

	piece('surcharge', 'logica', lab(5), String.raw`// en la clase Order, sin imports de Swing
private static final double BOLSA = 0.15;
private boolean paraLlevar;

public double getTotal() {
  double total = 0;
  for (Product p : productos)
    total += p.getPrice() * p.getUnits();
  return paraLlevar ? total + BOLSA : total;
}`, [
		line('return paraLlevar ? total + BOLSA : total;',
			tr('Que se devuelva el total, con la bolsa solo si es para llevar. En una línea.'),
			tr('El cálculo va en la clase del pedido: la ventana solo muestra el resultado.'),
			['return total + (paraLlevar ? BOLSA : 0);', 'return !paraLlevar ? total : total + BOLSA;', 'return paraLlevar ? BOLSA + total : total;']),
		line('total += p.getPrice() * p.getUnits();',
			tr('Que total sume el precio de cada producto por sus unidades.'),
			tr('El recorrido y la suma van en la lógica.'),
			['total += p.getUnits() * p.getPrice();', 'total = total + p.getPrice() * p.getUnits();']),
		line('private static final double BOLSA = 0.15;',
			tr('Declara la constante BOLSA, de 0,15 €.'),
			tr('Un precio suelto en mitad del código no se encuentra cuando cambia.'),
			['public static final double BOLSA = 0.15;', 'static final double BOLSA = 0.15;', 'private final static double BOLSA = 0.15;'])
	]),

	piece('result', 'logica', lab(5), String.raw`// lógica: devuelve si pudo, nunca abre un JOptionPane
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
}`, [
		line('if (!mc.añadir(p, unidades))',
			tr('Que se intente añadir p y se avise solo si no se ha podido.'),
			tr('La lógica devuelve si ha podido; el mensaje lo pone la ventana.'),
			['if (mc.añadir(p, unidades) == false)']),
		line('if (pedido.getUnidades(p) + unidades > p.getStock())',
			tr('Que se rechace si las ya pedidas, pedido.getUnidades(p), más las nuevas pasan de p.getStock().'),
			tr('Mirar solo las nuevas dejaría pedir 3 y otras 3 con 5 existencias.'),
			['if (unidades + pedido.getUnidades(p) > p.getStock())', 'if (p.getStock() < pedido.getUnidades(p) + unidades)'])
	]),

	piece('filtermodel', 'logica', lab(5), String.raw`public Product[] getPorTipo(String tipo) {
  List<Product> filtrados = new ArrayList<>();
  for (Product p : productos)
    if (p.getType().equals(tipo))
      filtrados.add(p);
  return filtrados.toArray(new Product[0]);
}`, [
		line('if (p.getType().equals(tipo))',
			tr('Que solo entren los productos cuyo getType() es tipo.'),
			tr('Se compara el atributo tipo, con equals, no un trozo del nombre o del código.'),
			['if (tipo.equals(p.getType()))']),
		line('return filtrados.toArray(new Product[0]);',
			tr('Que se devuelva la lista filtrados como un array de Product.'),
			tr('Con new Product[0] el array sale justo del tamaño de la lista.'),
			['return filtrados.toArray(new Product[filtrados.size()]);', 'return filtrados.toArray(Product[]::new);'])
	]),

	piece('reset', 'logica', tr('Usabilidad'), String.raw`private void reiniciar() {
  mc.nuevoPedido();

  modeloPedido.clear();
  cbProductos.setSelectedIndex(0);
  spUnidades.setValue(1);
  txNombre.setText("");
  btSiguiente.setEnabled(false);
  btEliminar.setEnabled(false);
  cbProductos.requestFocusInWindow();
}`, [
		line('modeloPedido.clear();',
			tr('Que la JList del pedido quede vacía.'),
			tr('Se vacía el modelo, no la JList.'),
			['modeloPedido.removeAllElements();']),
		line('cbProductos.setSelectedIndex(0);',
			tr('Que el combo vuelva al primer producto.'),
			tr('También hace falta tras cambiar el modelo, para que la imagen sea la del primero.')),
		line('cbProductos.requestFocusInWindow();',
			tr('Que el foco vuelva al combo.'),
			tr('El foco empieza en el primer componente que se va a usar.'),
			['cbProductos.requestFocus();', 'cbProductos.grabFocus();'])
	]),

	piece('jlist', 'reproductor', lab(8), String.raw`DefaultListModel<File> modelo = new DefaultListModel<>();
JList<File> lista = new JList<>(modelo);
lista.setSelectionMode(
    ListSelectionModel.MULTIPLE_INTERVAL_SELECTION);

JScrollPane spLista = new JScrollPane(lista);`, [
		line('ListSelectionModel.MULTIPLE_INTERVAL_SELECTION);',
			tr('Que se puedan elegir varias canciones, aunque no estén seguidas.'),
			tr('Con SINGLE_INTERVAL_SELECTION tendrían que estar seguidas.')),
		line('JList<File> lista = new JList<>(modelo);',
			tr('Crea lista, una JList de File que muestra lo que hay en modelo.'),
			tr('Después se añade y se quita en el modelo, nunca en la JList.'),
			['JList<File> lista = new JList<File>(modelo);']),
		line('JScrollPane spLista = new JScrollPane(lista);',
			tr('Crea spLista, para que lista tenga barra de desplazamiento.'),
			tr('Lo que se añade al panel es spLista, no lista.'))
	]),

	piece('duplicates', 'reproductor', lab(9), String.raw`private void añadirALista() {
  for (File f : lstLibreria.getSelectedValuesList())
    if (!modeloLista.contains(f))
      modeloLista.addElement(f);
  actualizarBotones();
}`, [
		line('if (!modeloLista.contains(f))',
			tr('Que no entre una canción que ya está en modeloLista.'),
			tr('contains usa equals: con una clase propia hay que escribirlo.')),
		line('for (File f : lstLibreria.getSelectedValuesList())',
			tr('Que f recorra las canciones elegidas en lstLibreria.'),
			tr('getSelectedValuesList() las da todas; getSelectedValue(), solo la primera.')),
		line('modeloLista.addElement(f);',
			tr('Que la canción aparezca al final de la lista.'),
			tr('Se añade al modelo y la JList se actualiza sola.'))
	]),

	piece('buttons', 'reproductor', lab(8), String.raw`private void actualizarBotones() {
  boolean hay = !modeloLista.isEmpty();
  btPlay.setEnabled(hay);
  btStop.setEnabled(hay);
  btAnterior.setEnabled(hay);
  btSiguiente.setEnabled(hay);
  btEliminar.setEnabled(!lstReproduccion.isSelectionEmpty());
}`, [
		line('btEliminar.setEnabled(!lstReproduccion.isSelectionEmpty());',
			tr('Que Eliminar solo esté activo con algo elegido en lstReproduccion.'),
			tr('Un control se deshabilita cuando su acción no es posible.'),
			['btEliminar.setEnabled(lstReproduccion.getSelectedIndex() != -1);', 'btEliminar.setEnabled(lstReproduccion.getSelectedIndex() >= 0);', 'btEliminar.setEnabled(lstReproduccion.getSelectedValue() != null);']),
		line('boolean hay = !modeloLista.isEmpty();',
			tr('Que hay diga si queda alguna canción en modeloLista.'),
			tr('Se pregunta al modelo una vez y sirve para todos los botones.'),
			['boolean hay = modeloLista.size() > 0;', 'boolean hay = modeloLista.getSize() > 0;', 'boolean hay = modeloLista.size() != 0;', 'boolean hay = modeloLista.getSize() != 0;'])
	]),

	piece('slider', 'reproductor', lab(8), String.raw`JSlider slVolumen = new JSlider(0, 100, 50);
slVolumen.setMajorTickSpacing(20);
slVolumen.setMinorTickSpacing(5);
slVolumen.setPaintTicks(true);
slVolumen.setPaintLabels(true);
slVolumen.addChangeListener(e -> {
  player.setVolume(slVolumen.getValue());
  txVolumen.setText(String.valueOf(slVolumen.getValue()));
});`, [
		line('slVolumen.addChangeListener(e -> {',
			tr('Que el código de debajo se ejecute al mover el slider, con una lambda.'),
			tr('Un slider se atiende con ChangeListener; no tiene ActionListener.')),
		line('slVolumen.setPaintLabels(true);',
			tr('Que se vean los números del slider.'),
			tr('Las marcas son setPaintTicks y los números, setPaintLabels. Sin setMajorTickSpacing no sale ninguno.')),
		line('JSlider slVolumen = new JSlider(0, 100, 50);',
			tr('Crea slVolumen, de 0 a 100 y empezando en 50.'),
			tr('Mínimo, máximo y valor inicial.')),
		line('txVolumen.setText(String.valueOf(slVolumen.getValue()));',
			tr('Que txVolumen muestre el valor del slider.'),
			tr('getValue() es un int y setText pide un String.'),
			['txVolumen.setText("" + slVolumen.getValue());', 'txVolumen.setText(slVolumen.getValue() + "");', 'txVolumen.setText(Integer.toString(slVolumen.getValue()));'])
	]),

	piece('chooser', 'reproductor', lab(9), String.raw`private void abrirCanciones() {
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
}`, [
		line('if (selector.showOpenDialog(this) == JFileChooser.APPROVE_OPTION)',
			tr('Que se abra el selector y solo se siga si se ha aceptado.'),
			tr('Si se cancela, no hay ficheros elegidos.'),
			['if (JFileChooser.APPROVE_OPTION == selector.showOpenDialog(this))']),
		line('selector.setMultiSelectionEnabled(true);',
			tr('Que se puedan elegir varios ficheros a la vez.'),
			tr('Después se leen con getSelectedFiles(), en plural.')),
		line('new FileNameExtensionFilter("Archivos mp3", "mp3"));',
			tr('El filtro: se lee «Archivos mp3» y deja pasar la extensión mp3.'),
			tr('La extensión va sin punto ni asterisco.')),
		line('selector.setAcceptAllFileFilterUsed(false);',
			tr('Que no salga la opción «Todos los archivos».'),
			tr('Poner un filtro no la quita.')),
		line('for (File f : selector.getSelectedFiles())',
			tr('Que f recorra los ficheros elegidos.'),
			tr('getSelectedFile(), en singular, solo da uno.'))
	]),

	piece('tostring', 'reproductor', lab(9), String.raw`public class Cancion {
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
}`, [
		line('public String toString() {',
			tr('El método que decide qué texto pinta la JList.'),
			tr('La JList pinta cada elemento con su toString().')),
		line('return punto < 0 ? n : n.substring(0, punto);',
			tr('Que se devuelva n sin la extensión, o entero si no tiene punto. En una línea.'),
			tr('Sin punto, lastIndexOf da -1 y substring(0, -1) falla.'),
			['return punto == -1 ? n : n.substring(0, punto);', 'return punto >= 0 ? n.substring(0, punto) : n;', 'return punto != -1 ? n.substring(0, punto) : n;', 'return punto > -1 ? n.substring(0, punto) : n;']),
		line('int punto = n.lastIndexOf(\'.\');',
			tr('Que punto sea la posición del último punto de n.'),
			tr('Con indexOf, «01. Waves.mp3» se quedaría en «01».'),
			['int punto = n.lastIndexOf(".");'])
	]),

	piece('random', 'reproductor', lab(9), String.raw`private void aleatoria() {
  if (modeloLista.isEmpty())
    return;
  int i = new Random().nextInt(modeloLista.size());
  lstReproduccion.setSelectedIndex(i);
  lstReproduccion.ensureIndexIsVisible(i);
  player.play(modeloLista.get(i));
}`, [
		line('int i = new Random().nextInt(modeloLista.size());',
			tr('Que i sea una posición al azar de modeloLista.'),
			tr('nextInt(n) va de 0 a n - 1, justo los índices de la lista.'),
			['int i = new Random().nextInt(modeloLista.getSize());', 'int i = (int) (Math.random() * modeloLista.size());', 'int i = (int) (Math.random() * modeloLista.getSize());']),
		line('lstReproduccion.setSelectedIndex(i);',
			tr('Que la canción i quede elegida en lstReproduccion.'),
			tr('Así se ve cuál está sonando.')),
		line('if (modeloLista.isEmpty())',
			tr('Que no se haga nada si modeloLista no tiene canciones.'),
			tr('nextInt(0) lanza una excepción.'),
			['if (modeloLista.size() == 0)', 'if (modeloLista.getSize() == 0)'])
	]),

	piece('card', 'paneles', lab(11), String.raw`pnContenido.setLayout(new CardLayout());
pnContenido.add(pnProductos, "productos");
pnContenido.add(pnRegistro, "registro");
pnContenido.add(pnFin, "fin");

((CardLayout) pnContenido.getLayout())
    .show(pnContenido, "registro");`, [
		line('.show(pnContenido, "registro");',
			tr('Que se vea la pantalla «registro» de pnContenido.'),
			tr('El contenedor y el nombre con el que se añadió el panel.')),
		line('pnContenido.setLayout(new CardLayout());',
			tr('Que pnContenido enseñe un panel cada vez.'),
			tr('Con CardLayout se cambia de pantalla sin abrir ventanas.'),
			['pnContenido.setLayout(new CardLayout(0, 0));']),
		line('((CardLayout) pnContenido.getLayout())',
			tr('Que se use el layout de pnContenido como CardLayout.'),
			tr('getLayout() devuelve un LayoutManager, que no tiene show.'))
	]),

	piece('tabs', 'paneles', lab(11), String.raw`JTabbedPane pestañas = new JTabbedPane(JTabbedPane.TOP);
pestañas.addTab("Comida", new JScrollPane(lstComida));
pestañas.addTab("Bebida", new JScrollPane(lstBebida));
pestañas.setMnemonicAt(0, KeyEvent.VK_C);
pestañas.setMnemonicAt(1, KeyEvent.VK_B);`, [
		line('pestañas.setMnemonicAt(0, KeyEvent.VK_C);',
			tr('Que la pestaña Comida, la primera, se abra con Alt+C.'),
			tr('Las pestañas se cuentan desde 0.'),
			[], ['pestañas.setMnemonicAt(1, KeyEvent.VK_B);']),
		line('pestañas.addTab("Comida", new JScrollPane(lstComida));',
			tr('Que haya una pestaña «Comida» con lstComida, que puede ser larga.'),
			tr('La lista va dentro de un JScrollPane, también en una pestaña.'),
			['pestañas.add("Comida", new JScrollPane(lstComida));'], ['pestañas.addTab("Bebida", new JScrollPane(lstBebida));'])
	]),

	piece('filterui', 'paneles', lab(12), String.raw`// lógica: qué productos son del tipo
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
btTodos.addActionListener(e -> filtrar(null));`, [
		line('pnProductos.getComponent(i).setEnabled(activos[i]);',
			tr('Que el botón i de pnProductos quede activo o no según activos.'),
			tr('Una línea sirve para todos los botones: no hay un if por producto.')),
		line('boolean[] activos = mc.getActivos(tipo);',
			tr('Que activos sea lo que responde la lógica, mc, para ese tipo.'),
			tr('La ventana no compara tipos: pregunta a la lógica.')),
		line('btTodos.addActionListener(e -> filtrar(null));',
			tr('Que btTodos vuelva a activar todos los productos.'),
			tr('El mismo método sirve para todos los filtros, con otro valor.'))
	]),

	piece('layouts', 'paneles', lab(8), String.raw`JPanel pnPrincipal = new JPanel(new BorderLayout());

JPanel pnCentro = new JPanel(new GridLayout(0, 3, 5, 5));

JPanel pnBotones = new JPanel(new FlowLayout(FlowLayout.RIGHT));
pnBotones.add(btSiguiente);
pnBotones.add(btCancelar);

pnPrincipal.add(lbCabecera, BorderLayout.NORTH);
pnPrincipal.add(pnCentro, BorderLayout.CENTER);
pnPrincipal.add(pnBotones, BorderLayout.SOUTH);`, [
		line('JPanel pnCentro = new JPanel(new GridLayout(0, 3, 5, 5));',
			tr('Crea pnCentro: 3 columnas, las filas que hagan falta y huecos de 5.'),
			tr('Filas, columnas, hueco horizontal y vertical. Con 0 filas crece solo.')),
		line('JPanel pnBotones = new JPanel(new FlowLayout(FlowLayout.RIGHT));',
			tr('Crea pnBotones, con los botones a la derecha.'),
			tr('La fila de botones va abajo y a la derecha.')),
		line('pnPrincipal.add(pnBotones, BorderLayout.SOUTH);',
			tr('Que pnBotones quede abajo en pnPrincipal.'),
			tr('Sin decir la zona iría al centro y taparía lo que haya.'),
			['pnPrincipal.add(BorderLayout.SOUTH, pnBotones);'])
	]),

	piece('load', 'ayuda', lab(10), String.raw`private void cargarAyuda() {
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
}`, [
		line('hb.enableHelpKey(getRootPane(), "intro", hs);',
			tr('Que F1 abra el tema «intro» desde cualquier punto de la ventana.'),
			tr('enableHelpKey es F1, y en el rootPane vale para toda la ventana.')),
		line('hb.enableHelpOnButton(miContenidos, "intro", hs);',
			tr('Que al pulsar miContenidos se abra el tema «intro».'),
			tr('Para botones y opciones de menú es enableHelpOnButton.')),
		line('hb.enableHelp(slVolumen, "volumen", hs);',
			tr('Que el tema de slVolumen sea «volumen» al pedir ayuda sobre él.'),
			tr('Se pasa el id del mapa, no el nombre de la página.')),
		line('HelpBroker hb = hs.createHelpBroker();',
			tr('Crea hb, el HelpBroker de hs.'),
			tr('Sale del HelpSet: no se crea con new.')),
		line('HelpSet hs = new HelpSet(null, url);',
			tr('Crea hs, el HelpSet que hay en url.'),
			tr('El primer argumento es el ClassLoader, que aquí no hace falta.'))
	]),

	piece('helpset', 'ayuda', lab(10), String.raw`<maps>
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
</view>`, [
		line('<mapref location="Map.jhm"/>',
			tr('Que la ayuda use el mapa Map.jhm.'),
			tr('El mapa une cada id con su página.')),
		line('<type>javax.help.TOCView</type>',
			tr('Que esta vista sea la tabla de contenidos.'),
			tr('TOCView, IndexView y SearchView son las tres vistas.')),
		line('<homeID>intro</homeID>',
			tr('Que la ayuda se abra por el tema «intro».'),
			tr('Es un id del mapa, no una página.'))
	]),

	piece('map', 'ayuda', lab(10), String.raw`<!-- Map.jhm -->
<mapID target="volumen" url="Sources/volumen.html"/>

<!-- TOC.xml -->
<tocitem text="Ajustar el volumen" target="volumen"/>

<!-- Index.xml -->
<indexitem text="Volumen" target="volumen"/>`, [
		line('<mapID target="volumen" url="Sources/volumen.html"/>',
			tr('Que el id «volumen» lleve a la página Sources/volumen.html.'),
			tr('Ese id es el que usan el Java, la tabla de contenidos y el índice.'),
			['<mapID url="Sources/volumen.html" target="volumen"/>']),
		line('<tocitem text="Ajustar el volumen" target="volumen"/>',
			tr('Que «Ajustar el volumen» salga en la tabla de contenidos y abra ese tema.'),
			tr('target es el id del mapa.'),
			['<tocitem target="volumen" text="Ajustar el volumen"/>'], ['<indexitem text="Volumen" target="volumen"/>'])
	]),

	piece('indexer', 'ayuda', lab(10), String.raw`java -jar ruta/a/jhindexer.jar Sources`, [
		line('java -jar ruta/a/jhindexer.jar Sources',
			tr('Desde la carpeta help, genera la base de datos del buscador. Las páginas están en Sources y el jar es ruta/a/jhindexer.jar.'),
			tr('Crea la carpeta JavaHelpSearch. Hay que repetirlo cada vez que cambian las páginas.'))
	]),

	piece('bundle', 'idiomas', tr('Seminario 5'), String.raw`private void localize(Locale locale) {
  ResourceBundle textos =
      ResourceBundle.getBundle("rcs/messages", locale);
  setTitle(textos.getString("window_title"));
  btAñadir.setText(textos.getString("add"));
  btAñadir.setMnemonic(textos.getString("add_mnemonic").charAt(0));

  String saludo = textos.getString("hello");
  lbSaludo.setText(MessageFormat.format(saludo, usuario));
}`, [
		line('ResourceBundle.getBundle("rcs/messages", locale);',
			tr('Que se carguen los textos de rcs/messages en el idioma locale.'),
			tr('Se da el nombre base: ni sufijo de idioma ni .properties.'),
			['ResourceBundle.getBundle("rcs.messages", locale);']),
		line('lbSaludo.setText(MessageFormat.format(saludo, usuario));',
			tr('Que lbSaludo muestre saludo con el nombre de usuario en su hueco {0}.'),
			tr('No se concatena: en otro idioma el nombre puede ir en otro sitio.')),
		line('btAñadir.setMnemonic(textos.getString("add_mnemonic").charAt(0));',
			tr('Que el mnemónico del botón salga del fichero, de la clave add_mnemonic.'),
			tr('Cambia con el idioma, igual que el texto. setMnemonic pide un char.')),
		line('setTitle(textos.getString("window_title"));',
			tr('Que el título salga del fichero, de la clave window_title.'),
			tr('Ningún texto se escribe a mano en la ventana.'))
	]),

	piece('properties', 'idiomas', tr('Seminario 5'), String.raw`# rcs/messages.properties (por defecto)
# y lo mismo en rcs/messages_en.properties
window_title=Orders
add=Add
add_mnemonic=A
hello=Hello, {0}

# rcs/messages_es.properties
window_title=Pedidos
add=Añadir
add_mnemonic=A
hello=Hola, {0}`, [
		line('hello=Hola, {0}',
			tr('Que el saludo en español sea «Hola, » y después el nombre.'),
			tr('{0} es el primer argumento de MessageFormat.'),
			[], ['hello=Hello, {0}']),
		line('# rcs/messages_es.properties',
			tr('El nombre del fichero con los textos en español, también en rcs.'),
			tr('El nombre base, un guion bajo y el código del idioma.'),
			['rcs/messages_es.properties', 'messages_es.properties'])
	]),

	piece('formats', 'idiomas', tr('Tema 7'), String.raw`private void mostrarTotal(double total, Locale locale) {
  NumberFormat moneda = NumberFormat.getCurrencyInstance(locale);
  lbTotal.setText(moneda.format(total));

  DateFormat fecha =
      DateFormat.getDateInstance(DateFormat.LONG, locale);
  lbFecha.setText(fecha.format(new Date()));
}`, [
		line('NumberFormat moneda = NumberFormat.getCurrencyInstance(locale);',
			tr('Crea moneda, que escribe un importe como se hace en locale.'),
			tr('Pone el símbolo, la coma o el punto y el orden que tocan.')),
		line('DateFormat.getDateInstance(DateFormat.LONG, locale);',
			tr('Una fecha larga, en el idioma de locale.'),
			tr('El formato lo decide el Locale, no el fichero de mensajes.')),
		line('lbFecha.setText(fecha.format(new Date()));',
			tr('Que lbFecha muestre la fecha de hoy.'),
			tr('new Date() es este momento; fecha le da forma.'))
	])
];

/**
 * What is practised: one line of one piece. In order, the first line of a piece of each block, then that of
 * the next pieces, and only then the second lines, so that two of the same code are far apart.
 */
export const LINES = PIECES.flatMap((p) => {
	const at = PIECES.filter((x) => x.block === p.block).indexOf(p);
	return p.lines.map((l, n) => ({ ...l, id: p.id + ':' + n, piece: p, block: p.block, rank: n * 100 + at }));
}).sort((a, b) => a.rank - b.rank);
