// Which passwords a new account can have.
import { expect, test } from 'vitest';
import { guessable, MIN } from '../../src/lib/sync/password.js';

test('the long ones that anyone would try are refused', () => {
	for (const p of ['123456789012', 'qwertyuiop12', 'password1234', 'P@ssw0rd2027', 'contraseña2027', 'Contraseña123!', 'aaaaaaaaaaaa', 'holaholahola', 'abcabcabcabc', 'abcdefghijkl', 'iloveyou1234', '1q2w3e4r5t6y', 'passwordpassword', 'jorgellaneza1', 'ana.garcia2027', '............']) {
		expect(p.length, p).toBeGreaterThanOrEqual(MIN);
		expect(guessable(p, 'ana.garcia@example.com'), p).toBe(true);
	}
});
test('the good ones get through, also with a common word among others', () => {
	for (const p of ['caballo grapa lluvia tejado', 'a long enough one', 'k7#Vq2!mZr9x', 'mi clave es un tejado azul', 'vhqzrtbnwkdm', '日本語の長い秘密の言葉です']) expect(guessable(p, 'ana.garcia@example.com'), p).toBe(false);
	expect(guessable('caballo grapa lluvia', 'x@example.com')).toBe(false);
	expect(guessable('caballo grapa lluvia')).toBe(false);
});
