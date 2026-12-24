const ENTITIES = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };

/** Texto listo para meterlo en HTML. */
export const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ENTITIES[c]);
