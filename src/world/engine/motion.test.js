import { describe, expect, it } from 'vitest';
import { makeMotion, TALL, WIDE } from './motion.js';
import { Kit } from './kit.js';
import { plant } from './nature.js';
import { makeRoads } from './roads.js';
import { Solids } from './solids.js';
import { PLACES, STOPS, makeLand } from './terrain.js';
import { buildTown } from './town.js';

// The island as the page builds it, without the drawing.
const { at } = await makeLand();
const solids = new Solids();
plant(at, solids, makeRoads(at));
await buildTown({ K: new Kit(), boards: new Kit(), at, solids });

/** Runs Willy for some seconds at 30 frames a second, checking at every frame that he is in nothing. */
function run(m, secs, each = () => {}) {
	const { S } = m;
	const inside = [];
	for (let i = 0; i < secs * 30; i++) {
		if (each(i) === false) return { secs: i / 30, inside };
		m.step(1 / 30);
		// his feet and head may touch a surface; his body may not be in one
		const s = solids.at(S.p.x, S.p.y + TALL / 2, S.p.z, WIDE - 0.1);
		if (s) inside.push([S.p.x, S.p.y, S.p.z, s.hi].map(Math.round).join());
		if (S.p.y < at(S.p.x, S.p.z) - 0.05) inside.push('ground ' + [S.p.x, S.p.z].map(Math.round));
	}
	return { secs: Infinity, inside };
}

describe('Willy on the island', () => {
	it('has room at every place he can teleport to, on dry land', () => {
		for (const { name, to } of PLACES) {
			const y = at(to[0], to[1]);
			expect(y, name).toBeGreaterThan(1);
			expect(solids.at(to[0], y + 0.9, to[1], WIDE), name).toBeNull();
		}
	});

	it('flies from everywhere to every city, in good time and through nothing', () => {
		for (const from of [{ name: 'the hill', to: [0, 0] }, ...PLACES])
			STOPS.forEach((stop, i) => {
				const m = makeMotion({ at, solids });
				m.S.auto = false;
				m.teleport(from.to[0], from.to[1], stop.x, stop.z);
				m.go(i);
				const flight = run(m, 60, () => m.S.goal !== null);
				expect(flight.inside, `${from.name} to ${stop.code}`).toEqual([]);
				expect(flight.secs, `${from.name} to ${stop.code}`).toBeLessThan(45);
			});
	});

	it('cannot be steered into anything, however wildly', () => {
		let seed = 7;
		const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
		for (const { name, to, at: target } of PLACES) {
			const m = makeMotion({ at, solids });
			m.teleport(to[0], to[1], target[0], target[1]);
			const wild = run(m, 60, (i) => {
				// mostly straight at the building, then anywhere
				if (i % 45 === 0) {
					m.S.k = { u: 1, l: +(random() > 0.75), r: +(random() > 0.75) };
					m.S.cy = Math.atan2(m.S.p.x - target[0], m.S.p.z - target[1]) + (random() - 0.5) * 1.6;
				}
				if (random() > 0.97) m.jump();
				if (random() > 0.99) m.S.dash = 0.35;
			});
			expect(wild.inside.slice(0, 5), name).toEqual([]);
		}
	});
});
