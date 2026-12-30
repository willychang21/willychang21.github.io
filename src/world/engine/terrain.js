// The shape of the island, and the seeded noise that everything on it grows from.
import { STATES, TAIWAN } from './coast.js';

/**
 * The four cities, where each landmark stands (x, z), and where Willy stops to look at it
 * (ox, oz from the landmark). `tall` is how far the camera backs off and looks up there. What happened in each city is content: src/content/route.ts.
 */
export const STOPS = [
	{ code: 'TPE', x: -34, z: -92, ox: 17, oz: 46, tall: 1 },
	{ code: 'SEA', x: -62, z: -466, ox: -18, oz: -32, tall: 1 },
	{ code: 'CMI', x: 292, z: -262, ox: 2, oz: -34, tall: 0.45 },
	{ code: 'SJC', x: -88, z: -326, ox: 4, oz: 27, tall: 0.7 }
];
/**
 * Everywhere on the big map. `at` is the building, `to` is where Willy appears when he
 * teleports there, facing it; with `up`, that many metres above the ground, gliding. The first four are the stops, in the same order.
 */
export const PLACES = [
	{ city: 'TPE', name: 'Taipei 101', at: [-34, -92], to: [-17, -46] },
	{ city: 'SEA', name: 'Space Needle', at: [-62, -466], to: [-80, -498] },
	{ city: 'CMI', name: 'Foellinger Auditorium', at: [292, -262], to: [294, -296] },
	{ city: 'SJC', name: 'TikTok', at: [-88, -326], to: [-84, -299] },
	{ city: 'TPE', name: 'Fu Jen Catholic University', at: [-60, -68], to: [-43, -49] },
	{ city: 'SEA', name: 'Pike Place Market', at: [-98, -466], to: [-82, -474] },
	{ city: 'SEA', name: 'Seattle Great Wheel', at: [-114, -444], to: [-100, -440] },
	{ city: 'CMI', name: 'Alma Mater', at: [272, -304], to: [266, -293] },
	{ city: 'CMI', name: 'Altgeld Hall', at: [259, -324], to: [259, -303] },
	{ city: 'CMI', name: 'Round Barns', at: [336, -252], to: [322, -232] },
	{ city: 'SJC', name: 'NVIDIA', at: [-52, -352], to: [-60, -316] },
	{ city: 'SJC', name: 'Apple Park', at: [-118, -302], to: [-104, -278], up: 15 },
	{ city: 'SJC', name: 'Googleplex', at: [-44, -290], to: [-56, -274] },
	{ city: 'TPE', name: 'Chiang Kai-shek Memorial Hall', at: [-92, -42], to: [-92, 14] },
	{ city: 'TPE', name: 'Grand Hotel', at: [-46, -126], to: [-56, -102] },
	{ city: 'TPE', name: 'Longshan Temple', at: [-86, -92], to: [-82, -72] },
	{ city: 'TPE', name: 'Jiufen', at: [24, -112], to: [10, -96] },
	{ city: 'TPE', name: 'National Taichung Theater', at: [-144, 24], to: [-130, 48] },
	{ city: 'TPE', name: 'Dragon and Tiger Pagodas', at: [-178, 200], to: [-160, 216] },
	{ city: 'SJC', name: 'Golden Gate Bridge', at: [-138, -366], to: [-122, -336] },
	{ city: 'CMI', name: 'Illini Union', at: [292, -326], to: [294, -300] },
	{ city: 'CMI', name: 'Grainger Engineering Library', at: [288, -358], to: [286, -340] },
	{ city: 'CMI', name: 'McFarland Carillon', at: [300, -232], to: [292, -218] },
	{ city: 'CMI', name: 'Memorial Stadium', at: [240, -262], to: [262, -240] },
	{ city: 'CMI', name: 'State Farm Center', at: [240, -216], to: [262, -206] },
	{ city: 'TPE', name: 'Eluanbi Lighthouse', at: [-113, 298], to: [-106, 284] },
	{ city: 'CMI', name: 'Siebel Center for Computer Science', at: [341, -352], to: [336, -378] }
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
/** The houses: x, z, which way they face, and their looks. `shop` is one of the shops of Taipei, in shops.js. */
export const HOMES = [
	[-24, -29, 0.85, { shop: 'tea' }],
	[-8, -58, -1.0, { shop: 'beef' }],
	[-4, -74, -1.0, { shop: 'fried' }],
	[-4, -86, -1.45, { shop: 'dumplings' }],
	[-7, -99, -1.75, { shop: 'rice' }],
	[-15, -113, -2.3, { shop: 'books' }],
	[-47, -484, -2.3, { w: 7.4, d: 6.2, f: 2, roof: '#4f7f9b', wall: '#eef0ea', ac: '#33586e' }],
	[-43, -468, -1.75, { w: 7, d: 6, f: 2, roof: '#5d7a5b', wall: '#eadfce', ac: '#5d7a5b' }]
];
/** Ground kept free of grass, trees and boulders for a building: x, z, radius. It is paved, or a mown lawn where there is a list of its paths. */
export const PLOTS = [
	[-60, -68, 20],
	[-54, -45, 6],
	[-92, -42, 14],
	[-92, -8, 21],
	[-73, -12, 12],
	[-111, -12, 12],
	[-46, -126, 14],
	[-86, -92, 15],
	[24, -112, 12],
	[-144, 24, 14],
	[-178, 200, 11],
	[-113, 298, 9],
	[-98, -466, 11],
	[-92, -450, 6],
	[-114, -444, 8],
	[-52, -354, 22],
	[-76, -357, 15],
	[-118, -302, 16],
	[-44, -290, 19],
	[-138, -348, 5],
	[272, -304, 4],
	[259, -324, 11],
	[255, -335, 9],
	[-14.5, -57, 0.8],
	[292, -326, 13],
	[288, -357, 22, [[[286, -338], [282.5, -343], [283, -347.5], [286.5, -352], [285, -356]], [[282.5, -343], [292, -344.5], [303, -340]], [[283, -347.5], [275, -345], [266, -347]]]],
	[341, -352, 25, [[[336, -379], [331, -373], [335, -368], [346, -366], [356, -362]], [[346, -366], [351, -370.5], [353, -363]], [[320, -343], [318, -336], [338, -330], [338, -325]]]],
	[300, -232, 7],
	[240, -262, 24],
	[240, -216, 19],
	[336, -252, 10],
	[349, -255, 5]
];
/** Buildings whose corners reach past their plot: roads go round them and nothing grows there. x, z, radius. */
export const CORNERS = [
	[-92, -42, 19],
	[292, -326, 20]
];
/** Ground made level: x, z, radius, height, and how wide the slope round it is. */
const FLAT = [
	[-34, -92, 30, 7, 26],
	[-60, -68, 20, 7, 12],
	[-56, -45, 12, 7, 14],
	[-24, -29, 9, 12, 12],
	[-8, -58, 9, 7, 8],
	[-43, -49, 7, 7, 10],
	[-92, -40, 20, 8, 12],
	[-92, -6, 30, 8, 12],
	[-92, 14, 14, 8, 12],
	[-47, -122, 18, 8, 9],
	[-86, -90, 15, 7, 10],
	[-81, -74, 12, 7, 9],
	[24, -112, 13, 7, 9],
	[-144, 24, 17, 6, 12],
	[-130, 48, 5, 6, 10],
	[-178, 200, 15, 4, 12],
	[-113, 298, 7, 9, 12],
	[-60, -468, 29, 7, 18],
	[-80, -498, 10, 7, 12],
	[-94, -464, 20, 5, 16],
	[-88, -326, 36, 12, 24],
	[-62, -354, 32, 12, 14],
	[-118, -302, 18, 12, 12],
	[-44, -290, 18.5, 17, 16],
	[290, -294, 50, 6, 22],
	[288, -355, 25, 6, 12],
	[341, -356, 29, 6, 12],
	[298, -232, 22, 6, 16],
	[240, -240, 46, 6, 14],
	[340, -252, 18, 6, 18]
];
/** Water inland: lines of [x, z], how wide, and how deep. Sun Moon Lake, Lotus Pond, Puget Sound, the Golden Gate and San Francisco Bay. */
const WATER = [
	[[[-118, 78], [-111, 82]], 9, 3],
	[[[-192, 206], [-186, 194]], 7, 2],
	[[[-124, -540], [-121, -490], [-119, -432]], 9, 7],
	[[[-170, -366], [-120, -366]], 13, 7],
	[[[-116, -376], [-112, -350]], 9, 6]
];
/** Mountains: lines of [x, z, height, how wide]. */
const RANGES = [
	// the Central Mountain Range, highest at Yushan
	[[-48, 26, 18, 13], [-60, 52, 40, 19], [-92, 98, 58, 24], [-106, 160, 40, 22], [-118, 232, 18, 16]],
	// Yangmingshan
	[[-30, -132, 9, 8], [-8, -132, 14, 9]],
	// the Olympics, the Cascades and Mount Rainier
	[[-128, -480, 16, 9], [-130, -472, 14, 9]],
	[[-16, -500, 24, 13], [-22, -434, 22, 13], [-60, -396, 18, 12]],
	[[-24, -424, 74, 24], [-23, -423, 74, 24]],
	// the Sierra Nevada
	[[-12, -376, 26, 13], [4, -330, 40, 15], [-14, -282, 26, 13]],
	// the Rocky Mountains
	[[34, -506, 34, 20], [48, -440, 50, 24], [84, -370, 46, 24], [90, -300, 54, 24], [78, -236, 26, 18]],
	// the Appalachians
	[[384, -222, 16, 16], [430, -296, 28, 18], [476, -372, 18, 15]]
];
// The island is 2 × HALF metres across, centred on (CX, CZ). N and CN are the samples per side
// of the height field and of the colour map.
export const HALF = 450,
	CX = 168,
	CZ = -104,
	N = 601,
	CN = 901;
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
/** Whether (x, z) is in Taiwan. The rest of the land is the United States. */
export const inTaiwan = (x, z) => z > -170 && x < 72;
const DN = 226,
	DC = (2 * HALF) / (DN - 1);
let shore = null;
/** Metres from the coast, on a coarse grid: positive on land. */
function measure() {
	const D = new Float32Array(DN * DN),
		rings = [TAIWAN, STATES].map((r) => r.reduce((p, v, i) => (i % 2 ? (p[p.length - 1].push(v), p) : [...p, [v]]), []));
	for (let j = 0; j < DN; j++)
		for (let i = 0; i < DN; i++) {
			const x = CX - HALF + i * DC,
				z = CZ - HALF + j * DC;
			let best = Infinity,
				land = false;
			for (const r of rings)
				for (let a = 0, b = r.length - 1; a < r.length; b = a++) {
					const [ax, az] = r[a],
						[bx, bz] = r[b],
						ex = bx - ax,
						ez = bz - az,
						t = Math.max(0, Math.min(1, ((x - ax) * ex + (z - az) * ez) / (ex * ex + ez * ez || 1))),
						d = (x - ax - ex * t) ** 2 + (z - az - ez * t) ** 2;
					if (d < best) best = d;
					if (az > z !== bz > z && x < (ex * (z - az)) / ez + ax) land = !land;
				}
			D[j * DN + i] = Math.sqrt(best) * (land ? 1 : -1);
		}
	return D;
}
export const inland = (x, z) => {
	shore ??= measure();
	const u = Math.max(0, Math.min(DN - 1.001, (x - CX + HALF) / DC)),
		v = Math.max(0, Math.min(DN - 1.001, (z - CZ + HALF) / DC)),
		i = u | 0,
		j = v | 0,
		k = j * DN + i;
	return mix(mix(shore[k], shore[k + 1], u - i), mix(shore[k + DN], shore[k + DN + 1], u - i), v - j);
};
/** How much of each country's look a point has: evergreen north-west, golden California, red desert, fields of the Midwest. */
export const looks = (x, z) => {
	if (inTaiwan(x, z)) return { fir: 0, gold: 0, red: 0, corn: 0 };
	const w = (noise(x * 0.02 + 5, z * 0.02) - 0.5) * 40;
	return {
		fir: sm(-395, -425, z + w) * sm(70, 30, x + w),
		gold: sm(-425, -395, z + w) * sm(24, -6, x + w),
		red: sm(-322, -290, z + w) * sm(0, 30, x + w) * sm(150, 110, x + w),
		corn: sm(128, 176, x + w) * sm(380, 340, x + w)
	};
};
/** How far (x, z) is from the line a to b, and how far along it. */
export const nearest = ([ax, az], [bx, bz], x, z) => {
	const t = Math.max(0, Math.min(1, ((x - ax) * (bx - ax) + (z - az) * (bz - az)) / ((bx - ax) ** 2 + (bz - az) ** 2)));
	return [Math.hypot(x - mix(ax, bx, t), z - mix(az, bz, t)), t];
};
/** Height of the land at (x, z), before sampling. */
export const rawH = (x, z) => {
	const d = inland(x, z) + (noise(x * 0.05, z * 0.05 + 60) - 0.5) * 9;
	if (d < -24) return -9;
	const { red, corn } = looks(x, z),
		plain = Math.max(corn, 0.35 * red);
	let h = 2.6 + fbm(x * 0.013 + 3, z * 0.013) * mix(13, 5, plain) + noise(x * 0.06, z * 0.06) * mix(1.2, 0.5, plain);
	// mesas in the desert, bluffs elsewhere
	h += red * sm(0.55, 0.6, noise(x * 0.035 + 11, z * 0.035 + 5)) * 17;
	h += (1 - plain) * sm(0.62, 0.68, noise(x * 0.018 + 31, z * 0.018)) * 9;
	for (const line of RANGES) {
		let up = 0;
		for (let i = 0; i < line.length - 1; i++) {
			const [, , ah, aw] = line[i],
				[, , bh, bw] = line[i + 1],
				[d2, t] = nearest(line[i], line[i + 1], x, z),
				q = d2 / mix(aw, bw, t);
			up = Math.max(up, mix(ah, bh, t) * Math.exp(-q * q * 0.9));
		}
		if (up > 0.2) h += up * (0.62 + 0.76 * fbm(x * 0.034 + 40, z * 0.034));
	}
	h += 15 * Math.exp(-((x + 2) ** 2 + (z - 4) ** 2) / 520);
	h = mix(-9, h, sm(-15, 8, d));
	// level ground stands even where the coast has not quite left room for it
	for (const [a, b, r, y, w] of FLAT) {
		const q = Math.hypot(x - a, z - b);
		if (q < r + w) h = mix(y, h, sm(r, r + w, q));
	}
	for (const [line, r, deep] of WATER)
		for (let i = 0; i < line.length - 1; i++) {
			const q = nearest(line[i], line[i + 1], x, z)[0] + (noise(x * 0.09, z * 0.09) - 0.5) * 5;
			if (q < r * 2) h = mix(-deep, h, sm(r * 0.5, r * 1.7, q));
		}
	return h;
};

const cell = (2 * HALF) / (N - 1);
/** Fills the height field, handing over between rows, and returns the height at any point. */
export async function makeLand(pause = async () => {}) {
	const H = new Float32Array(N * N);
	for (let j = 0; j < N; j++) {
		await pause();
		for (let i = 0; i < N; i++) H[j * N + i] = rawH(CX - HALF + i * cell, CZ - HALF + j * cell);
	}
	const at = (x, z) => {
		const u = Math.max(0, Math.min(N - 1.001, (x - CX + HALF) / cell)),
			v = Math.max(0, Math.min(N - 1.001, (z - CZ + HALF) / cell)),
			i = u | 0,
			j = v | 0,
			a = u - i,
			b = v - j;
		return mix(mix(H[j * N + i], H[j * N + i + 1], a), mix(H[(j + 1) * N + i], H[(j + 1) * N + i + 1], a), b);
	};
	return { H, at };
}
