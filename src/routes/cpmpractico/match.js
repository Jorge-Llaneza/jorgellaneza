// Whether a line written from memory is the one asked for. What doesn't change the code is let through: spaces,
// "this.", the final ";" or "{", a phone's curly quotes, KeyEvent.VK_A for 'A', and how a lambda names its
// parameter or whether its only call goes between braces.
const NAME = '[\\p{L}_][\\p{L}\\d_]*';
const LONE = new RegExp(`\\((${NAME})\\)->`, 'gu'), PARAM = new RegExp(`(${NAME})->`, 'u');

export function plain(text) {
	let t = text.normalize('NFC').replace(/[“”]/g, '"').replace(/[‘’]/g, "'").replace(/\s+/g, '')
		.replace(/[;,{]+$/, '').replace(/(?<![\p{L}\d_])this\./gu, '').replace(/KeyEvent\.VK_([A-Z\d])(?!\w)/g, "'$1'")
		.replace(LONE, '$1->').replace(/->\{([^{};]*);?\}/g, '->$1');
	const param = t.match(PARAM)?.[1];
	if (param && param !== 'e') t = t.replace(new RegExp(`(?<![\\p{L}\\d_.])${param}(?![\\p{L}\\d_])`, 'gu'), 'e');
	return t;
}

export const matches = (line, answer) => [line.text, ...line.also].some((x) => plain(x) === plain(answer));

/** The code of a line's piece, ready to paint: [{ text, indent, gap, hidden }]. */
export const rowsOf = (line) => line.piece.code.split('\n').map((l) => {
	const text = l.trim();
	return { text, indent: l.length - l.trimStart().length, gap: text === line.text, hidden: line.hide.includes(text) };
});
