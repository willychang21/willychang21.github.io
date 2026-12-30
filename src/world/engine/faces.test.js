import { describe, expect, it } from 'vitest';
import { Kit } from './kit.js';
import { Solids } from './solids.js';
import { HOMES, PLACES, makeLand } from './terrain.js';
import { buildTown } from './town.js';

/** Two faces of different colours in one plane take turns to be seen, which looks like flickering. */
const APART = 0.004;
const CELL = 1.5;
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const cell = (p) => p.map((e) => Math.floor(e / CELL)).join();

describe('the faces of the buildings', () => {
	it('never lie in one plane in two colours where they can be seen', async () => {
		const { at } = await makeLand(),
			K = new Kit();
		await buildTown({ K, boards: new Kit(), at, solids: new Solids() });
		const all = [],
			cells = new Map();
		for (let v = 0; v < K.k.length; v += 3) {
			const [a, b, c] = [0, 1, 2].map((i) => K.p.slice((v + i) * 3, (v + i) * 3 + 3)),
				u = sub(b, a),
				w = sub(c, a),
				n = cross(u, w),
				l = Math.hypot(...n);
			if (l < 0.004) continue;
			const N = n.map((e) => e / l),
				face = { v, a, u, w, N, area: l / 2, d: dot(N, a), mid: a.map((e, i) => e + (u[i] + w[i]) / 3) },
				[lo, hi] = [Math.min, Math.max].map((f) => [0, 1, 2].map((i) => Math.floor(f(a[i], b[i], c[i]) / CELL)));
			all.push(face);
			for (let x = lo[0]; x <= hi[0]; x++)
				for (let y = lo[1]; y <= hi[1]; y++)
					for (let z = lo[2]; z <= hi[2]; z++) {
						const k = `${x},${y},${z}`;
						if (!cells.has(k)) cells.set(k, []);
						cells.get(k).push(face);
					}
		}
		/** Whether p, in the plane of the face, is on it. */
		const on = (f, p, edge) => {
			const q = sub(p, f.a),
				uu = dot(f.u, f.u),
				uw = dot(f.u, f.w),
				ww = dot(f.w, f.w),
				D = uu * ww - uw * uw,
				s = (ww * dot(q, f.u) - uw * dot(q, f.w)) / D,
				t = (uu * dot(q, f.w) - uw * dot(q, f.u)) / D;
			return s > edge && t > edge && s + t < 1 - edge;
		};
		/** Whether something lies right on p, or p is within something solid: the first face in the way is seen from its back. */
		const covered = (p, N) => {
			const seen = new Set();
			let best = 6,
				back = false;
			for (let s = 0; s <= best + CELL; s += CELL / 3)
				for (const f of cells.get(cell(p.map((e, i) => e + N[i] * s))) ?? []) {
					if (seen.has(f)) continue;
					seen.add(f);
					const g = dot(f.N, N);
					if (Math.abs(g) < 0.05) continue;
					const t = (f.d - dot(f.N, p)) / g;
					if (t > (g < 0 ? -APART : APART) && t < best && on(f, p.map((e, i) => e + N[i] * t), 0)) {
						best = t;
						back = g > 0 || t < 0.03;
					}
				}
			return back;
		};
		const look = (f) => [K.c[f.v * 3], K.c[f.v * 3 + 1], K.c[f.v * 3 + 2]];
		const sites = [...PLACES.map(({ name, at: [x, z] }) => [name, x, z]), ...HOMES.map(([x, z, , o]) => [o.shop ?? 'house', x, z])];
		const bad = [];
		for (const f of all) {
			// nobody looks at the underside of a floor
			if (f.N[1] < -0.9 || f.area < 0.01 || f.mid[1] < at(f.mid[0], f.mid[2])) continue;
			const other = (cells.get(cell(f.mid)) ?? []).find((g) => g !== f && dot(f.N, g.N) > 0.9995 && Math.abs(dot(g.N, f.mid) - g.d) < APART && look(f).some((e, i) => Math.abs(e - look(g)[i]) > 0.03) && on(g, f.mid, 0.02));
			if (!other || covered(f.mid, f.N)) continue;
			const near = sites.map(([name, x, z]) => [Math.hypot(x - f.mid[0], z - f.mid[2]), name]).sort((a, b) => a[0] - b[0])[0][1],
				hue = (g) => '#' + look(g).map((e) => Math.round(e * 255).toString(16).padStart(2, '0')).join('');
			bad.push(`${near}: ${hue(f)} and ${hue(other)} at ${f.mid.map((e) => e.toFixed(1)).join()}, facing ${f.N.map((e) => e.toFixed(1)).join()}, ${f.area.toFixed(2)} m²`);
		}
		expect(bad).toEqual([]);
	}, 60000);
});
