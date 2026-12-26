// The shape of the island, and the seeded noise that everything on it grows from.
/**
 * The four cities, where each landmark stands (x, z), and where Willy stops to look at it
 * (ox, oz from the landmark). `tall` is how far the camera backs off and looks up there. What happened in each city is content: src/content/route.ts.
 */
export const STOPS = [
	{ code: 'TPE', x: -34, z: -92, ox: 17, oz: 46, tall: 1 },
	{ code: 'SEA', x: 44, z: -236, ox: 3, oz: 34, tall: 1 },
	{ code: 'CMI', x: 178, z: -236, ox: -13, oz: 27, tall: 0.45 },
	{ code: 'SJC', x: -152, z: -262, ox: 4, oz: 27, tall: 0.7 }
];
/**
 * Everywhere on the big map. `at` is the building, `to` is where Willy appears when he
 * teleports there, facing it; with `up`, that many metres above the ground, gliding. The first four are the stops, in the same order.
 */
export const PLACES = [
	{ city: 'TPE', name: 'Taipei 101', at: [-34, -92], to: [-17, -46] },
	{ city: 'SEA', name: 'Space Needle', at: [44, -236], to: [47, -202] },
	{ city: 'CMI', name: 'Foellinger Auditorium', at: [178, -238], to: [165, -209] },
	{ city: 'SJC', name: 'TikTok', at: [-152, -262], to: [-148, -235] },
	{ city: 'TPE', name: 'Fu Jen Catholic University', at: [-58, -64], to: [-38, -48] },
	{ city: 'SEA', name: 'Pike Place Market', at: [20, -233], to: [31, -218] },
	{ city: 'SEA', name: 'Seattle Great Wheel', at: [80, -200], to: [70, -212] },
	{ city: 'CMI', name: 'Alma Mater', at: [160, -223], to: [161, -214] },
	{ city: 'CMI', name: 'Altgeld Hall', at: [150, -250], to: [155, -228] },
	{ city: 'CMI', name: 'Round Barns', at: [216, -242], to: [203, -219] },
	{ city: 'SJC', name: 'NVIDIA', at: [-184, -258], to: [-171, -234] },
	{ city: 'SJC', name: 'Apple Park', at: [-118, -270], to: [-129, -245], up: 15 },
	{ city: 'SJC', name: 'Lick Observatory', at: [-104, -226], to: [-114, -209] }
];
/** Where each project is told, by its id in src/content/work.ts, and the place (index in PLACES) it is at. */
export const SPOTS = [
	{ id: 'aop', place: 1 },
	{ id: 'takedown', place: 5 },
	{ id: 'region-change', place: 3 },
	{ id: 'here', place: 2 },
	{ id: 'muosaic', place: 8 },
	{ id: 'orchestrator', place: 7 },
	{ id: 'ar-navigation', place: 0 },
	{ id: 'messenger', place: 4 }
];
/** Where the guide floats, by the start of the path. */
export const GUIDE = [2.3, -5.4];
/** The houses: x, z, which way they face, and their looks. `tw` is a Taiwanese shophouse. */
export const HOMES = [
	[-24, -29, 0.85, { tw: 1, f: 3, wall: '#e9dcc4', sign: 0 }],
	[9.5, -41, -1.0, { tw: 1, f: 2, wall: '#cfe0d6', sign: 1 }],
	[-73, -86, 1.3, { tw: 1, f: 4, wall: '#ecc9b4', sign: 2 }],
	[-69, -101, 1.5, { tw: 1, f: 3, wall: '#d8e2e4', sign: 3 }],
	[-60, -117, 2.2, { tw: 1, f: 4, wall: '#efe3c0', sign: 4 }],
	[-4, -74, -1.0, { tw: 1, f: 4, wall: '#efe3c0', sign: 5 }],
	[-4, -86, -1.45, { tw: 1, f: 3, wall: '#ecc9b4', sign: 0 }],
	[-7, -99, -1.75, { tw: 1, f: 4, wall: '#cfe0d6', sign: 3 }],
	[-15, -113, -2.3, { tw: 1, f: 3, wall: '#d8e2e4', sign: 2 }],
	[74, -236, -1.35, { w: 7.4, d: 6.2, f: 2, roof: '#4f7f9b', wall: '#eef0ea', ac: '#33586e' }],
	[69, -253, -2.1, { w: 7, d: 6, f: 2, roof: '#5d7a5b', wall: '#eadfce', ac: '#5d7a5b' }]
];
/** Ground kept free of grass, trees and boulders for a building: x, z, radius. */
export const PLOTS = [
	[-58, -64, 14],
	[20, -233, 11],
	[30, -247, 6],
	[80, -200, 8],
	[160, -223, 4],
	[151, -226, 4],
	[150, -250, 10],
	[216, -242, 10],
	[229, -245, 5],
	[-184, -258, 15],
	[-118, -270, 16],
	[-104, -226, 12],
	[-90, -226, 9]
];
// The island is 2 × HALF metres across, centred on z = CZ. N and CN are the samples per side
// of the height field and of the colour map.
export const HALF = 320,
	CZ = -160,
	N = 481,
	CN = 721;
export const hash = (x, y) => {
	const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
	return s - Math.floor(s);
};
export const rnd = (i) => hash(i, i * 0.37 + 4.1);
export const sm = (a, b, v) => {
	const t = Math.max(0, Math.min(1, (v - a) / (b - a)));
	return t * t * (3 - 2 * t);
};
export const mix = (a, b, t) => a + (b - a) * t;
export const noise = (x, y) => {
	const i = Math.floor(x),
		j = Math.floor(y),
		u = sm(0, 1, x - i),
		v = sm(0, 1, y - j);
	return mix(mix(hash(i, j), hash(i + 1, j), u), mix(hash(i, j + 1), hash(i + 1, j + 1), u), v);
};
export const fbm = (x, y) => noise(x, y) * 0.55 + noise(x * 2.1 + 7, y * 2.1) * 0.3 + noise(x * 4.3, y * 4.3 + 9) * 0.15;
const strait = (x) => -158 + 16 * Math.sin(x * 0.017 + 0.6);
/** Height of the land at (x, z), before sampling. */
export const rawH = (x, z) => {
	let h = 3 + fbm(x * 0.013 + 3, z * 0.013) * 13 + noise(x * 0.06, z * 0.06) * 1.2;
	h += 19 * Math.exp(-((x + 2) ** 2 + (z - 4) ** 2) / 1250);
	h += sm(-285, -400, z) * fbm(x * 0.011 + 40, z * 0.011) * 62;
	h +=
		sm(0.56, 0.63, noise(x * 0.016 + 11, z * 0.016 + 5)) * 15 * sm(-190, -240, z) +
		sm(0.6, 0.66, noise(x * 0.02 + 31, z * 0.02)) * 9 * sm(60, 100, Math.abs(x)) * sm(-130, -60, z);
	STOPS.forEach((s) => {
		const d = Math.hypot(x - s.x, z - s.z);
		h = mix(s.code === 'SJC' ? 17 : 7, h, sm(s.code === 'SEA' ? 34 : s.code === 'TPE' ? 30 : 42, 62, d));
	});
	h = mix(17, h, sm(24, 44, Math.hypot(x + 100, z + 228)));
	h = mix(7, h, sm(22, 44, Math.hypot(x - 220, z + 242)));
	h = mix(-7, h, sm(13, 34, Math.abs(z - strait(x)) + (noise(x * 0.05, z * 0.05) - 0.5) * 14));
	const e = Math.max(Math.abs(x), Math.abs(z - CZ)) / HALF + (noise(x * 0.02, z * 0.02 + 60) - 0.5) * 0.16;
	return mix(-9, h, sm(0.93, 0.8, e));
};

const cell = (2 * HALF) / (N - 1);
/** Fills the height field, handing over between rows, and returns the height at any point. */
export async function makeLand(pause = async () => {}) {
	const H = new Float32Array(N * N);
	for (let j = 0; j < N; j++) {
		await pause();
		for (let i = 0; i < N; i++) H[j * N + i] = rawH(-HALF + i * cell, CZ - HALF + j * cell);
	}
	const at = (x, z) => {
		const u = Math.max(0, Math.min(N - 1.001, (x + HALF) / cell)),
			v = Math.max(0, Math.min(N - 1.001, (z - CZ + HALF) / cell)),
			i = u | 0,
			j = v | 0,
			a = u - i,
			b = v - j;
		return mix(mix(H[j * N + i], H[j * N + i + 1], a), mix(H[(j + 1) * N + i], H[(j + 1) * N + i + 1], a), b);
	};
	return { H, at };
}
