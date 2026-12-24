/** Attachment: relanza la animación CSS del elemento cada vez que cambia lo que devuelve `value`. */
export const restart = (value) => (el) => {
  if (!value()) return;
  el.style.animation = 'none';
  void el.offsetWidth;
  el.style.animation = '';
};

/** Attachment: pone la clase `cls`, y vuelve a lanzar sus animaciones (también las de dentro) cada vez que cambia `value`. */
export const retrigger = (cls, value) => (el) => {
  if (!value()) return;
  el.classList.remove(cls);
  void el.offsetWidth;
  el.classList.add(cls);
};
