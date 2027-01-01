/** Attachment: takes the focus when it appears, so that the keyboard and screen readers follow what has changed. */
export const focus = (el) => { el.focus({ preventScroll: true }); };

/** Attachment: the same, and brought into view if it isn't. */
export const reach = (el) => { focus(el); el.scrollIntoView({ block: 'nearest' }); };

/** With a mouse there is a keyboard at hand; on a touch screen, focusing a field would cover half of it. */
export const keyboard = () => matchMedia('(hover: hover) and (pointer: fine)').matches;
