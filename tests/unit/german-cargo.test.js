import { describe, expect, test } from 'vitest';
import { layout, slotAt } from '#lib/german/cargo.js';

describe('the container stack', () => {
	test.each([1, 4, 24, 80, 300])('%i containers fit inside the column', (total) => {
		const grid = layout(total, 40, 600);
		for (let k = 0; k < total; k++) {
			const { x, y } = slotAt(k, grid, 600);
			expect(x + grid.w).toBeLessThanOrEqual(40.01);
			expect(y).toBeGreaterThanOrEqual(-0.01);
			expect(y + grid.h).toBeLessThanOrEqual(600);
		}
	});
	test.each([[373, 204], [373, 100], [600, 300]])('a backlog of %i fits even in a column %i px tall', (total, height) => {
		const grid = layout(total, 40, height);
		expect(slotAt(total - 1, grid, height).y).toBeGreaterThanOrEqual(-0.01);
		expect(grid.w).toBeGreaterThan(3);
	});
	test('a second column opens only when one would make them too thin', () => {
		expect(layout(24, 40, 600).cols).toBe(1);
		expect(layout(80, 40, 600).cols).toBeGreaterThan(1);
	});
});
