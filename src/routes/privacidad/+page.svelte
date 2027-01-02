<script>
  import Head from '#lib/components/Head.svelte';
  import HomeLink from '#lib/components/HomeLink.svelte';
  import Styles from '#lib/components/Styles.svelte';
  import css from './styles.css?inline';
  import { tr } from './i18n.js';

  // What the site stores and sends. Keep it true: an app that saves something new outside the browser,
  // or a new outside service, has to be told here.
</script>

<Head
  title={tr('Privacidad — jorgellaneza.es')}
  description={tr('Qué guarda jorgellaneza.es de ti, dónde y cómo borrarlo.')}
  themeColor="#2b2b2b"
  icon="/favicon.svg"
  fonts="Anton|Archivo:wght@400;600"
  og={{ title: tr('Privacidad — jorgellaneza.es'), description: tr('Qué guarda jorgellaneza.es de ti, dónde y cómo borrarlo.') }}
/>
<Styles {css} />

<HomeLink />
<main>
  <h1>{tr('Privacidad')}</h1>
  <p class="lead">{tr('Sin cuenta, tu progreso no sale de tu navegador. Con cuenta, se guarda una copia que puedes borrar cuando quieras. No hay anuncios ni estadísticas de visitas.')}</p>
  <h2>{tr('Sin cuenta')}</h2>
  <p>{tr('Puntuaciones, rachas y ajustes se guardan en este navegador. Una cookie, «lang», recuerda el idioma si lo cambias en la portada. Si borras los datos del navegador, desaparecen.')}</p>
  <p>{tr('El micrófono y el teclado MIDI de las apps de música se usan en tu dispositivo: el sonido ni se graba ni se envía.')}</p>
  <h2>{tr('Con cuenta')}</h2>
  <p>{tr('Las cuentas y las copias están en Firebase, de Google. Se guarda tu correo, las fechas de alta y de la última entrada, y el progreso de los juegos de alemán, las apps de música que se sincronizan y las de exámenes. Solo se usa para que lo tengas en todos tus dispositivos.')}</p>
  <p>{tr('Si entras con contraseña, Firebase guarda un resumen cifrado de ella: nadie puede leerla, tampoco quien hace esta web. Si entras con Google, Firebase recibe también tu nombre y tu foto, que esta web no usa.')}</p>
  <p>{tr('Otros usuarios no pueden ver nada de tu cuenta. Quien administra la web sí puede ver los correos y el progreso en la consola de Firebase.')}</p>
  <h2>{tr('Borrarlo')}</h2>
  <p>{tr('Desde la')} <a href="/">{tr('portada')}</a>{tr(', con la sesión iniciada, «Borrar mi cuenta» elimina en el momento la cuenta y su copia del progreso.')}</p>
  <p>{tr('Cerrar sesión deja el progreso en el navegador. En un ordenador compartido, usa «Cerrar sesión y borrarlo de aquí»: tu cuenta conserva su copia.')}</p>
  <h2>{tr('Otros servicios')}</h2>
  <p>{tr('La web está en GitHub Pages y usa letras de Google Fonts; la animación de la infofiesta carga Three.js de cdnjs. Como en cualquier web, esos servidores reciben tu dirección IP al enviarte los archivos. En la zona de clases, los vídeos son de YouTube y la sesión con un compañero conecta los dos navegadores entre sí, con ayuda de un servidor de Google.')}</p>
  <p>{tr('Lo que escribes en el formulario de MP Productions (nombre, correo y mensaje) llega por correo a través de Web3Forms, y solo se usa para responderte.')}</p>
  <h2>{tr('Preguntas y derechos')}</h2>
  <p>{tr('La web la lleva Jorge Llaneza. Para pedir una copia de tus datos, corregirlos, borrarlos o preguntar algo, escribe desde el')} <a href="/mpproductions/#contact">{tr('formulario de contacto')}</a>{tr('. Si crees que no se respetan tus derechos, puedes reclamar ante la')} <a href="https://www.aepd.es/">{tr('Agencia Española de Protección de Datos')}</a>.</p>
  <p class="date">{tr('Última actualización: 1 de enero de 2027.')}</p>
</main>
