// The roads between the places on the island. They are found, not drawn: each takes the
// easiest way over the land, so none runs up a cliff, through a house or into the sea.
import { CORNERS, CX, CZ, HALF, HOMES, PLACES, PLOTS, STOPS, noise } from './terrain.js';

const STEP = 4,
	SIDE = (2 * HALF) / STEP,
	/** Metres per cell of the distance field. */
	FINE = 1,
	FSIDE = (2 * HALF) / FINE,
	/** How far from a road the field is measured. */
	EDGE = 9;

/** Pairs of places, by index in PLACES, that a road joins. */
const LINKS = [
	// Taiwan
	[0, 4], [4, 15], [0, 14], [0, 16], [4, 13], [13, 17], [17, 18], [18, 25],
	// the West Coast
	[1, 5], [5, 6], [6, 19], [19, 3], [3, 10], [3, 11], [3, 12],
	// the campus, and the long road to it
	[12, 23], [23, 24], [23, 22], [22, 9], [2, 22], [2, 20], [20, 7], [7, 8], [20, 21], [21, 26]
];

/** Returns the roads as lists of [x, z], and `near(x, z)`: how far the nearest one is, up to 9 metres. */
export function makeRoads(at) {
	const cost = new Float32Array(SIDE * SIDE);
	for (let j = 0; j < SIDE; j++)
		for (let i = 0; i < SIDE; i++) {
			const x = CX - HALF + (i + 0.5) * STEP,
				z = CZ - HALF + (j + 0.5) * STEP,
				h = at(x, z),
				up = Math.max(Math.abs(at(x + 3, z) - h), Math.abs(at(x - 3, z) - h), Math.abs(at(x, z + 3) - h), Math.abs(at(x, z - 3) - h)) / 3;
			let c = 1 + up * up * 60 + noise(x * 0.04, z * 0.04) * 1.4;
			if (h < 2.2) c += 400;
			if (HOMES.some((q) => Math.hypot(x - q[0], z - q[1]) < 8)) c += 60;
			if (PLOTS.some((q) => Math.hypot(x - q[0], z - q[1]) < q[2])) c += 30;
			if (CORNERS.some((q) => Math.hypot(x - q[0], z - q[1]) < q[2])) c += 30;
			if (STOPS.some((q) => Math.hypot(x - q.x, z - q.z) < 14)) c += 60;
			cost[j * SIDE + i] = c;
		}
	const cellOf = ([x, z]) => Math.floor((z - CZ + HALF) / STEP) * SIDE + Math.floor((x - CX + HALF) / STEP),
		mid = (k) => [CX - HALF + ((k % SIDE) + 0.5) * STEP, CZ - HALF + (Math.floor(k / SIDE) + 0.5) * STEP];
	const find = (a, b) => {
		const from = cellOf(a),
			to = cellOf(b),
			best = new Float32Array(SIDE * SIDE).fill(Infinity),
			back = new Int32Array(SIDE * SIDE).fill(-1),
			// cells to visit, in buckets by cost
			line = [[from]];
		best[from] = 0;
		for (let n = 0; n < line.length; n++)
			for (const k of line[n] ?? []) {
				if (Math.floor(best[k]) < n) continue;
				if (k === to) {
					n = line.length;
					break;
				}
				const i = k % SIDE,
					j = Math.floor(k / SIDE);
				for (let q = -1; q < 2; q++)
					for (let p = -1; p < 2; p++) {
						if ((!p && !q) || i + p < 0 || j + q < 0 || i + p >= SIDE || j + q >= SIDE) continue;
						const m = k + q * SIDE + p,
							d = best[k] + Math.hypot(p, q) * (cost[k] + cost[m]) * 0.5;
						if (d >= best[m]) continue;
						best[m] = d;
						back[m] = k;
						(line[Math.floor(d)] ??= []).push(m);
					}
			}
		let way = [];
		for (let k = to; k >= 0; k = back[k]) way.unshift(mid(k));
		way[0] = a;
		way[way.length - 1] = b;
		// round the corners: average each point with its neighbours, then halve the gaps
		for (let n = 0; n < 5; n++) {
			way = way.map((p, i) => (i && i < way.length - 1 ? [0, 1].map((e) => way[i - 1][e] * 0.25 + p[e] * 0.5 + way[i + 1][e] * 0.25) : p));
			if (n > 2) way = way.flatMap((p, i) => (i < way.length - 1 ? [p, [0, 1].map((e) => (p[e] + way[i + 1][e]) / 2)] : [p]));
		}
		return way;
	};
	const list = LINKS.map(([a, b]) => find(PLACES[a].to, PLACES[b].to));

	const field = new Float32Array(FSIDE * FSIDE).fill(EDGE);
	for (const way of list)
		for (const [x, z] of way) {
			const u = (x - CX + HALF) / FINE,
				v = (z - CZ + HALF) / FINE;
			for (let j = Math.max(0, Math.floor(v - EDGE)); j <= Math.min(FSIDE - 1, v + EDGE); j++)
				for (let i = Math.max(0, Math.floor(u - EDGE)); i <= Math.min(FSIDE - 1, u + EDGE); i++) {
					const d = Math.hypot(i + 0.5 - u, j + 0.5 - v) * FINE;
					if (d < field[j * FSIDE + i]) field[j * FSIDE + i] = d;
				}
		}
	const near = (x, z) => {
		const u = Math.max(0, Math.min(FSIDE - 1.01, (x - CX + HALF) / FINE - 0.5)),
			v = Math.max(0, Math.min(FSIDE - 1.01, (z - CZ + HALF) / FINE - 0.5)),
			i = u | 0,
			j = v | 0,
			a = u - i,
			b = v - j,
			k = j * FSIDE + i;
		return (field[k] * (1 - a) + field[k + 1] * a) * (1 - b) + (field[k + FSIDE] * (1 - a) + field[k + FSIDE + 1] * a) * b;
	};
	return { list, near };
}
