import { describe, expect, it } from 'vitest';
import { Kit } from './kit.js';
import { plant } from './nature.js';
import { makeRoads } from './roads.js';
import { Solids } from './solids.js';
import { makeLand } from './terrain.js';
import { buildTown } from './town.js';

describe('what grows and lies on the island', () => {
	it('keeps out of every building, checked against the walls themselves', async () => {
		const { at } = await makeLand(),
			wild = new Solids(),
			K = new Kit();
		plant(at, wild, makeRoads(at));
		await buildTown({ K, boards: new Kit(), at, solids: new Solids() });
		const cells = new Map(),
			key = (x, z) => `${Math.floor(x / 4)},${Math.floor(z / 4)}`;
		for (const n of wild.all)
			for (let x = Math.floor((n.x - n.R) / 4) * 4; x <= n.x + n.R; x += 4)
				for (let z = Math.floor((n.z - n.R) / 4) * 4; z <= n.z + n.R; z += 4) {
					const k = key(x, z);
					if (!cells.has(k)) cells.set(k, []);
					cells.get(k).push(n);
				}
		const hits = new Set(),
			corner = (v) => K.p.slice(v * 3, v * 3 + 3);
		for (let v = 0; v < K.k.length; v += 3) {
			const [a, b, c] = [corner(v), corner(v + 1), corner(v + 2)],
				far = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]),
				m = Math.min(24, Math.max(1, Math.ceil(Math.max(far(a, b), far(a, c)) / 0.7)));
			for (let i = 0; i <= m; i++)
				for (let j = 0; i + j <= m; j++) {
					const [x, y, z] = a.map((e, k) => e + ((b[k] - e) * i + (c[k] - e) * j) / m);
					for (const n of cells.get(key(x, z)) ?? [])
						// a leaf may touch a wall; more than a hand's breadth may not be in it
						if (y > n.lo && y < n.hi && y > at(n.x, n.z) + 0.1 && n.R * 0.92 - Math.hypot(x - n.x, z - n.z) > 0.15) hits.add([n.x, n.z, n.R].map((e) => e.toFixed(1)).join());
				}
		}
		expect([...hits]).toEqual([]);
	}, 60000);
});
