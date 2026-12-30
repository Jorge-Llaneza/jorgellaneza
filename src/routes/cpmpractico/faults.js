// Windows and code with mistakes to point at. All of them are invented for this app; each rule comes from the
// course: usability of the labs, the "logic mixed with the interface" notes of lab 5 and the lab 10 to 12 work.
//
// A window is a list of parts; every part, and every item of one, can be tapped. `why` marks a mistake.
// In code, something missing is marked on the line before the place where it would go.
// In a label, "_" goes before the mnemonic's letter.
import { tr } from './i18n.js';

const win = (id, title, parts) => ({ id: 'f-' + id, kind: 'window', title, parts });
const code = (id, title, lines) => ({ id: 'f-' + id, kind: 'code', title, lines });
/** A line of code; with a second argument, a wrong one. */
const l = (text, why) => ({ text, why });

export const CASES = [
	win('register', tr('Diálogo de registro'), [
		{ type: 'titlebar', text: 'Registro', why: tr('El título de un diálogo lleva la forma «Aplicación: Título».') },
		{ type: 'field', label: '_Nombre:', input: 'text', value: '' },
		{ type: 'field', label: '_Edad', input: 'text', value: '', why: tr('La etiqueta acaba en dos puntos.') },
		{ type: 'field', label: 'Contraseña:', input: 'password', value: '••••••', why: tr('El campo no tiene mnemónico: se da en su etiqueta, con setDisplayedMnemonic y setLabelFor.') },
		{ type: 'field', label: '_Repetir contraseña:', input: 'text', value: 'secreto1', why: tr('Una contraseña va en un JPasswordField, no se ve.') },
		{ type: 'buttons', items: [{ text: 'Aceptar', default: true }, { text: 'Cancelar' }, { text: '_Ayuda' }] }
	]),
	win('order', tr('Ventana del pedido, todavía vacío'), [
		{ type: 'titlebar', text: "McDonald's España" },
		{ type: 'field', label: '_Productos:', input: 'combo', value: 'Big Mac' },
		{ type: 'field', label: '_Unidades:', input: 'spinner', value: '0', why: tr('No se pueden pedir 0 unidades: el modelo del spinner empieza en 1.') },
		{ type: 'list', label: 'Pe_dido:', items: [], empty: '(vacío)' },
		{ type: 'buttons', items: [
			{ text: '_Añadir' },
			{ text: '_Eliminar', why: tr('Con el pedido vacío, Eliminar tiene que estar deshabilitado.') },
			{ text: 'Siguiente', default: true, disabled: true },
			{ text: 'Cancelar' }
		] }
	]),
	win('menu', tr('Menú de la aplicación, desplegado'), [
		{ type: 'titlebar', text: 'Tienda' },
		{ type: 'menubar', items: [{ text: '_Archivo' }, { text: 'A_yuda', why: tr('Ayuda es siempre el último menú de la barra.') }, { text: '_Ver' }] },
		{ type: 'menu', title: 'Archivo', items: [
			{ text: '_Nuevo pedido', accel: 'Ctrl+N' },
			{ text: '_Salir', why: tr('Salir va el último de su menú, tras un separador.') },
			{ text: '_Guardar', accel: 'Ctrl+S' },
			{ text: 'Guardar como', why: tr('Le falta el mnemónico, y los puntos suspensivos: pide un nombre de fichero antes de actuar.') },
			{ separator: true },
			{ text: '_imprimir ticket', accel: 'Ctrl+P', why: tr('Los elementos de menú empiezan en mayúscula.') }
		] }
	]),
	win('radios', tr('Opciones de entrega'), [
		{ type: 'titlebar', text: 'Tienda: Entrega' },
		{ type: 'group', title: '', kind: 'radio', why: tr('Un grupo de radio buttons va en un panel con borde y título.'), items: [{ text: '_En tienda', selected: true }, { text: '_A domicilio' }] },
		{ type: 'field', label: '_Dirección:', input: 'text', value: '', why: tr('Sin «A domicilio» elegido, la dirección y su etiqueta van deshabilitadas.') },
		{ type: 'group', title: 'Extras', kind: 'check', items: [{ text: 'En_voltorio' }, { text: '_Bolsa' }, { text: 'Factura', why: tr('Cada casilla necesita su mnemónico.') }] },
		{ type: 'buttons', items: [{ text: 'Aceptar', default: true }, { text: 'Cancelar' }] }
	]),
	win('confirm', tr('Confirmación al empezar de nuevo'), [
		{ type: 'titlebar', text: 'Invasión: Nueva partida' },
		{ type: 'text', text: 'Se perderá la partida en curso. ¿Quieres borrarla?' },
		{ type: 'buttons', align: 'left', why: tr('La fila de botones de un diálogo va abajo y alineada a la derecha.'), items: [
			{ text: '_Borrar partida', default: true, why: tr('El botón por defecto nunca es una acción destructiva.') },
			{ text: 'Cancelar' }
		] }
	]),
	win('player', tr('Reproductor con la lista de reproducción vacía'), [
		{ type: 'titlebar', text: 'EII Music Player' },
		{ type: 'list', label: '_Librería:', items: ['Waves', 'Alive', 'Moon'], selected: 1 },
		{ type: 'list', label: 'Lista de _reproducción:', items: [], empty: '(vacía)' },
		{ type: 'buttons', items: [
			{ text: '_Añadir a la lista' },
			{ text: '_Play', why: tr('Con la lista vacía no hay nada que reproducir: deshabilitado.') },
			{ text: '_Stop', disabled: true },
			{ text: 'Si_guiente', disabled: true },
			{ text: '_Vaciar...', disabled: true, why: tr('Vaciar no pide más datos para completarse: sobran los puntos suspensivos.') }
		] }
	]),
	code('surcharge', tr('Método de la ventana'), [
		l('private void actualizarTotal() {'),
		l('  double total = 0;'),
		l('  for (Product p : mc.getOrder())', tr('La ventana no recorre listas: eso es lógica.')),
		l('    total += p.getPrice() * p.getUnits();', tr('La suma se hace en el modelo.')),
		l('  total += rbLlevar.isSelected() ? 0.15 : 0;', tr('El precio de la bolsa va en la clase del pedido.')),
		l('  txTotal.setText(moneda.format(total));'),
		l('}')
	]),
	code('logic', tr('Clase de lógica'), [
		l('package uo.cpm.mcdonalds.service;'),
		l(''),
		l('import java.util.List;'),
		l('import javax.swing.JOptionPane;', tr('Ninguna clase de lógica importa javax.swing ni java.awt.')),
		l(''),
		l('public class McDonalds {'),
		l('  public void saveOrder() {'),
		l('    if (order.isEmpty()) {'),
		l('      JOptionPane.showMessageDialog(null, "Pedido vacío");', tr('La lógica devuelve un resultado y el mensaje lo muestra la ventana.')),
		l('      return;'),
		l('    }'),
		l('    FileUtil.saveToFile(code, order);'),
		l('  }'),
		l('}')
	]),
	code('filters', tr('Filtros en la ventana'), [
		l('private void filtrarBebidas() {', tr('Un método por tipo repite código: uno solo que reciba el tipo.')),
		l('  List<Product> lista = new ArrayList<>();'),
		l('  for (Product p : mc.getMenuProducts())', tr('El recorrido para filtrar va en la clase de la carta.')),
		l('    if (p.getCode().startsWith("BE"))', tr('Para eso está el atributo tipo del artículo, no hay que mirar el código.')),
		l('      lista.add(p);'),
		l('  Product[] array = new Product[6];', tr('Con menos de 6 bebidas quedan huecos null en el combo: toArray(new Product[0]).')),
		l('  cbProductos.setModel(new DefaultComboBoxModel<>(lista.toArray(array)));', tr('Después falta setSelectedIndex(0), para que la imagen sea la del primer elemento.')),
		l('}')
	]),
	code('lazy', tr('Getter de un botón'), [
		l('private JButton getBtCancelar() {'),
		l('  if (btCancelar != null) {', tr('Al revés: en modo lazy se crea cuando es null.')),
		l('    btCancelar = new JButton("Cancelar");'),
		l('    btCancelar.setBounds(520, 455, 84, 20);', tr('Posición a mano: el componente lo coloca el layout de su contenedor.')),
		l('    btCancelar.addMouseListener(new MouseAdapter() {', tr('Un botón se atiende con ActionListener: con el ratón no responde al teclado.')),
		l('      public void mouseClicked(MouseEvent e) {'),
		l('        initialize();'),
		l('      }'),
		l('    });'),
		l('  }'),
		l('  return btCancelar;'),
		l('}')
	]),
	code('buttons', tr('Botones creados en ejecución'), [
		l('private void crearBotones(Product[] carta) {', tr('Antes de volver a crear falta pnProductos.removeAll().')),
		l('  for (int i = 0; i < 18; i++) {', tr('El número de productos sale del array: carta.length.')),
		l('    JButton bt = new JButton();', tr('El botón no tiene texto: después falta un tooltip.')),
		l('    bt.setActionCommand(String.valueOf(i));'),
		l('    bt.addActionListener(new ButtonAction());', tr('Basta un objeto receptor para todos los botones.')),
		l('    pnProductos.add(bt);'),
		l('  }'),
		l('  pnProductos.revalidate();'),
		l('  pnProductos.repaint();'),
		l('}')
	]),
	code('help', tr('Carga de la ayuda'), [
		l('URL url = new File("help/Help.hs").toURI().toURL();'),
		l('HelpSet hs = new HelpSet(null, url);'),
		l('HelpBroker hb = hs.createHelpBroker();'),
		l('hb.enableHelpKey(miContenidos, "intro", hs);', tr('F1 se asocia al rootPane, para que funcione en toda la ventana.')),
		l('hb.enableHelp(miContenidos, "intro", hs);', tr('Para abrir la ayuda al pulsar el menú es enableHelpOnButton.')),
		l('hb.enableHelp(slVolumen, "Sources/volumen.html", hs);', tr('Se pasa el id del mapa, no la ruta de la página.'))
	]),
	code('i18n', tr('Cambio de idioma'), [
		l('private void localize(Locale locale) {'),
		l('  ResourceBundle textos = ResourceBundle.getBundle('),
		l('      "rcs/messages_es", locale);', tr('Se da el nombre base, sin el sufijo del idioma.')),
		l('  setTitle(textos.getString("window_title"));'),
		l('  btAceptar.setText("Aceptar");', tr('Texto escrito a mano: sale del fichero de mensajes.')),
		l('  lbSaludo.setText(textos.getString("hello") + usuario);', tr('No se concatenan frases: hueco {0} y MessageFormat.')),
		l('  lbTotal.setText(total + " €");', tr('La moneda se formatea con NumberFormat.getCurrencyInstance(locale).')),
		l('}')
	]),
	code('password', tr('Validación del formulario'), [
		l('String p1 = pf1.getText();', tr('En un JPasswordField se usa getPassword().')),
		l('String p2 = String.valueOf(pf2.getPassword());', tr('Después falta comprobar que no estén vacías.')),
		l('if (p1 != p2)', tr('Las cadenas se comparan con equals.')),
		l('  JOptionPane.showMessageDialog(null,', tr('El padre es la ventana (this), para que salga centrado sobre ella.')),
		l('      "No coinciden", "Tienda: Registro",'),
		l('      JOptionPane.INFORMATION_MESSAGE);', tr('Es un error: ERROR_MESSAGE.')),
		l('else'),
		l('  mc.registrar(usuario, p1);')
	])
];

// What a student may take for a mistake: the only two buttons that go without a mnemonic.
const spared = (x) => (x.default || x.text === 'Cancelar' ? tr('El botón por defecto y el de cancelar no llevan mnemónico.') : undefined);

/** The parts of a case that can be tapped, in order: [{ key, why, name, note }]. `note`: why it is fine, if it may not look so. */
export function spotsOf(c) {
	if (c.kind === 'code') return c.lines.map((x, i) => ({ key: String(i), why: x.why, name: x.text.trim() })).filter((x) => x.name);
	return c.parts.flatMap((p, i) => {
		const own = p.type !== 'menubar' && p.type !== 'menu';
		const items = (p.type === 'buttons' || p.type === 'menubar' || p.type === 'menu' || p.type === 'group' ? p.items : [])
			.map((x, j) => ({ key: `${i}.${j}`, why: x.why, name: x.text?.replace('_', ''), note: p.type === 'buttons' ? spared(x) : undefined, skip: x.separator })).filter((x) => !x.skip);
		const name = p.type === 'buttons' ? tr('Fila de botones') : p.type === 'group' ? p.title || tr('Panel de opciones') : (p.label ?? p.text)?.replace('_', '');
		return [...(own ? [{ key: String(i), why: p.why, name }] : []), ...items];
	});
}

/** `marked`: a Set of keys. Clean when every mistake is marked and nothing else. */
export function grade(c, marked) {
	const spots = spotsOf(c);
	const hits = spots.filter((s) => s.why && marked.has(s.key)).length;
	const total = spots.filter((s) => s.why).length;
	const wrong = spots.filter((s) => !s.why && marked.has(s.key)).length;
	return { hits, total, wrong, clean: hits === total && !wrong };
}
