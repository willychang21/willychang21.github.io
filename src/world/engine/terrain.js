// The shape of the island, and the seeded noise that everything on it grows from.
/**
 * The four cities, where each landmark stands (x, z), and where Willy stops to look at it
 * (ox, oz from the landmark). What happened in each city is content: src/content/route.ts.
 */
export const STOPS = [
	{ code: 'TPE', x: -34, z: -92, ox: 17, oz: 46 },
	{ code: 'SEA', x: 44, z: -236, ox: 3, oz: 34 },
	{ code: 'CMI', x: 178, z: -236, ox: -13, oz: 27 },
	{ code: 'SJC', x: -152, z: -262, ox: 4, oz: 27 }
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
		h = mix(s.code === 'SJC' ? 17 : 7, h, sm(20, 52, d));
	});
	h = mix(-7, h, sm(13, 34, Math.abs(z - strait(x)) + (noise(x * 0.05, z * 0.05) - 0.5) * 14));
	const e = Math.max(Math.abs(x), Math.abs(z - CZ)) / HALF + (noise(x * 0.02, z * 0.02 + 60) - 0.5) * 0.16;
	return mix(-9, h, sm(0.93, 0.8, e));
};
