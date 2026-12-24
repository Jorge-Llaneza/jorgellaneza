// Index = DNI number mod 23.
export const LETTERS = "TRWAGMYFPDXBNJZSQVHLCKE";

/** Letter typed on the physical keyboard while playing. */
export function typedLetter(e, answer) {
  if (!/^[a-zñ]$/i.test(e.key)) return;
  e.preventDefault();
  if (!e.repeat) answer(e.key.toUpperCase());
}
