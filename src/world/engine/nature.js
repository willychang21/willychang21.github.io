// Where the trees, bushes and boulders grow. Only their places are here; world.js draws them.
import { CORNERS, CX, CZ, HALF, HOMES, PLACES, PLOTS, STOPS, looks, mix, noise, rnd, sm } from './terrain.js';

/** The path from the hill down to Taipei: its x at each z. */
export const pathX = (z) => mix(-2, STOPS[0].x + 4, sm(-8, -78, z)) + Math.sin(z * 0.09) * 5 * sm(-4, -20, z);
export const steepness = (at) => (x, z) => Math.hypot(at(x + 1.4, z) - at(x - 1.4, z), at(x, z + 1.4) - at(x, z - 1.4)) / 2.8;
/** Whether (x, z) is within r of a building's ground. */
export const built = (x, z, r) =>
	HOMES.some(([a, b, ry]) => Math.hypot(x - a, z - b) < 5.4 + r || Math.hypot(x - a - Math.sin(ry) * 8, z - b - Math.cos(ry) * 8) < 5 + r) ||
	[...PLOTS, ...CORNERS].some((h) => Math.hypot(x - h[0], z - h[1]) < h[2] + r);
/** Whether (x, z) is in front of someone looking at a place on the map. */
export const inView = (x, z, r) =>
	PLACES.some(({ at: a, to: b }) => {
		const dx = a[0] - b[0],
			dz = a[1] - b[1],
			t = Math.max(-0.35, Math.min(1, ((x - b[0]) * dx + (z - b[1]) * dz) / (dx * dx + dz * dz)));
		return Math.hypot(x - b[0] - dx * t, z - b[1] - dz * t) < r;
	});
const byStop = (x, z, a, b) => STOPS.some((s) => Math.hypot(x - s.x, z - s.z) < a || Math.hypot(x - s.x - s.ox, z - s.z - s.oz) < b);

export function plant(at, solids, roads) {
	const slope = steepness(at),
		trees = [],
		bushes = [],
		boulders = [];
	for (let i = 0; i < 14000 && trees.length < 640; i++) {
		const x = CX + (rnd(i) - 0.5) * 2 * HALF,
			z = CZ + (rnd(i + 5000) - 0.5) * 2 * HALF,
			h = at(x, z);
		if (h < 2.6 || h > 38 || slope(x, z) > 0.55 || Math.hypot(x, z) < 24 || built(x, z, 3.4) || inView(x, z, 7) || roads.near(x, z) < 4 || (Math.abs(x - pathX(z)) < 6 && z < 5 && z > -95) || byStop(x, z, 27, 15)) continue;
		if (noise(x * 0.03 + 70, z * 0.03) < 0.5 && rnd(i + 900) > 0.14) continue;
		if (Math.abs(x - 6) < 20 && z > -70 && z < 0) continue;
		const look = looks(x, z);
		if (rnd(i + 300) < Math.max(look.red * 0.97, look.corn * 0.8, look.gold * 0.4)) continue;
		if (trees.some((t) => Math.hypot(t.x - x, t.z - z) < 6)) continue;
		trees.push({
			x,
			z,
			h,
			s: 0.85 + rnd(i + 77) * 0.7,
			pine: look.fir > 0.4 || (h > 20 && rnd(i + 40) < 0.8) ? 1 : 0,
			gold: look.gold > 0.5
		});
	}
	[
		[-15, -11, 1.25],
		[20, -19, 1.35],
		[27, -7, 1],
		[-29, -16, 1.1],
		[16, -50, 1.2]
	].forEach(([x, z, s]) => trees.push({ x, z, h: at(x, z), s, pine: 0 }));
	trees.forEach(({ x, z, h, s, pine }) => {
		const y = h - 0.3;
		if (pine) {
			solids.round(x, z, 0.5 * s, y - 1, y + 9 * s);
			solids.round(x, z, 2.4 * s, y + 1.6 * s, y + 6 * s, true);
			solids.round(x, z, 1.3 * s, y + 5.5 * s, y + 10.6 * s, true);
		} else {
			solids.round(x, z, 0.6 * s, y - 1, y + 5 * s);
			solids.round(x, z, 3 * s, y + 3.7 * s, y + 7.9 * s, true);
		}
	});
	const palms = [
		[-72, -298, 9],
		[-96, -302, 10],
		[-66, -300, 11],
		[-112, -328, 8],
		[-104, -352, 11],
		[-108, -342, 12],
		[-88, -286, 10],
		// Kenting
		[-122, 276, 9],
		[-104, 262, 10],
		[-128, 250, 8],
		[-100, 290, 8]
	];
	palms.forEach(([x, z, L]) => {
		const y = at(x, z);
		solids.round(x + 0.4, z, 0.7, y - 1, y + L);
		solids.round(x + 1.5, z, 3.4, y + L - 1.5, y + L + 1, true);
	});
	for (let i = 0; i < 3200 && bushes.length < 260; i++) {
		const near = i < 200,
			x = near ? (rnd(i + 11) - 0.5) * 80 : CX + (rnd(i + 11) - 0.5) * 2 * HALF,
			z = near ? -rnd(i + 12) * 90 + 12 : CZ + (rnd(i + 12) - 0.5) * 2 * HALF,
			h = at(x, z),
			s = 0.55 + rnd(i) * 0.4;
		if (h < 2.6 || slope(x, z) > 0.6 || Math.hypot(x, z) < 9 || Math.abs(x - pathX(z)) < 4 || built(x, z, 0.6) || inView(x, z, 5) || roads.near(x, z) < 3.2 || byStop(x, z, 19, 9)) continue;
		bushes.push({ x, z, h, s, i });
		solids.round(x, z, 1.25 * s, h - 1, h + 1.35 * s, true);
	}
	// boulders: x, y, z, size, seed
	[
		[7.5, -8.8, 1.1],
		[9, -7.4, 0.6],
		[-9, 3, 0.8],
		[12, -26, 1.5],
		[14, -25, 0.8],
		[-11, -20, 0.7]
	].forEach(([x, z, s], i) => boulders.push([x, at(x, z) + s * 0.15, z, s, i * 13 + 5]));
	for (let i = 0, n = 0; i < 16000 && n < 300; i++) {
		const x = CX + (rnd(i + 21) - 0.5) * 2 * HALF,
			z = CZ + (rnd(i + 22) - 0.5) * 2 * HALF,
			h = at(x, z);
		if (h < -1.5 || built(x, z, 2) || inView(x, z, 4) || roads.near(x, z) < 5 || byStop(x, z, 22, 9) || (Math.abs(x - pathX(z)) < 5 && z > -96 && z < 6)) continue;
		// none halfway up a cliff
		if (slope(x, z) > 1.5) continue;
		const big = slope(x, z) > 0.75,
			shore = h < 1.6;
		if (!big && !shore && rnd(i) > 0.03) continue;
		if (shore && rnd(i) > 0.25) continue;
		n++;
		boulders.push([x, h - (big ? 0.8 : 0), z, big ? 1.8 + rnd(i + 5) * 2.6 : 0.6 + rnd(i + 5) * 1.3, i]);
	}
	boulders.forEach(([x, y, z, s]) => solids.round(x, z, s * 1.12, y - s * 2, y + s * 0.85));
	return { trees, palms, bushes, boulders };
}
