import { describe, expect, it } from 'vitest';
import { Kit } from './kit.js';
import { Solids } from './solids.js';
import { HOMES, PLACES, makeLand } from './terrain.js';
import { buildTown } from './town.js';

/** These stand in water or over it, with their feet on the rock. */
const WET = ['Golden Gate Bridge', 'Seattle Great Wheel', 'Eluanbi Lighthouse', 'Pike Place Market'];

describe('where the buildings stand', () => {
	it('is level ground with room round it: none is dug into a hill', async () => {
		const { at } = await makeLand(),
			K = new Kit();
		await buildTown({ K, boards: new Kit(), at, solids: new Solids() });
		const sites = [...PLACES.map(({ name, at: [x, z] }) => ({ name, x, z, wide: 26 })), ...HOMES.map(([x, z, , o]) => ({ name: o.shop ?? 'house', x, z, wide: 9 }))].map((s) => ({ ...s, floor: at(s.x, s.z), dug: 0, rise: 0 }));
		for (let i = 0; i < K.p.length; i += 3) {
			const [x, y, z] = [K.p[i], K.p[i + 1], K.p[i + 2]],
				s = sites.reduce((a, b) => (Math.hypot(b.x - x, b.z - z) < Math.hypot(a.x - x, a.z - z) ? b : a));
			if (y < s.floor + 0.8 || Math.hypot(s.x - x, s.z - z) > s.wide) continue;
			s.dug = Math.max(s.dug, at(x, z) - y);
			if (i % 90 === 0) for (const [a, b] of [[2.5, 0], [-2.5, 0], [0, 2.5], [0, -2.5]]) s.rise = Math.max(s.rise, at(x + a, z + b) - s.floor);
		}
		const bad = sites.filter((s) => !WET.includes(s.name) && (s.dug > 0 || s.rise > 2)).map((s) => `${s.name}: ${s.dug.toFixed(1)} m under the ground, which rises ${s.rise.toFixed(1)} m beside it`);
		expect(bad).toEqual([]);
	}, 60000);
});
