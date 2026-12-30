/** Attachment: takes the focus when it appears, so that the keyboard and screen readers follow what has changed. */
export const focus = (el) => { el.focus({ preventScroll: true }); };
