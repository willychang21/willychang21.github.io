import { describe, expect, it, vi } from 'vitest';
import { makeMark } from './mark.js';

describe('the circle where Willy was sent', () => {
	it('is the only one, however often the visitor clicks, and goes when he arrives', () => {
		const lit = [];
		const mark = makeMark({ ripple: vi.fn(), circle: (x, z, r, secs) => lit.push({ x, z, secs, t: 0 }) && lit.at(-1) });
		const wait = (secs) => lit.forEach((q) => (q.t += secs));
		for (let x = 0; x < 8; x++) {
			const to = { x, z: 0 };
			// every frame says again where he is going
			mark(to);
			mark(to);
			wait(0.3);
			expect(lit.filter((q) => q.t < q.secs)).toEqual([lit[x]]);
		}
		expect(lit).toHaveLength(8);
		mark(null);
		wait(0.3);
		expect(lit.filter((q) => q.t < q.secs)).toEqual([]);
	});
});
