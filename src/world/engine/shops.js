// The shops of Taipei. No two share a building: each is modelled on photographs of its own kind of
// place, from the wall behind the drainpipes to what is on the counter.
import * as T from 'three';
import { STROKES } from './strokes.js';
import { rnd } from './terrain.js';
import { masonry } from './taiwan.js';

export function shops(K, at, B, solids, { sign }) {
	const { BX, CY, SP, LA, TUBE, EX, O } = B,
		{ put, cloth, slab, arch, mix } = masonry(K, B),
		TAU = Math.PI * 2,
		STEEL = '#a7b0b4',
		BRASS = '#d2a24c',
		half = Math.PI / 2;
	/** Starts a building w × d on the lowest of its corners; returns the height of its floor. */
	const site = (x, z, ry, w, d) => {
		const c = Math.cos(ry), s = Math.sin(ry), H = [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => at(x + (a * w * c + b * d * s) / 2, z + (-a * w * s + b * d * c) / 2)),
			y = Math.max(...H) - 0.12, deep = y - Math.min(...H) + 1;
		O(x, y, z, ry);
		K.add(BX(w + 0.3, deep, d + 0.3), '#a9a196', { p: [0, 0.06 - deep / 2, 0], m: 5 });
		return y;
	};
	const done = () => K.base.identity();
	// ── things that stand about in a street ─────────────────────────────────
	const stool = (x, z, c = '#d8322a', y = 0) => {
		K.add(CY(0.2, 0.2, 0.06, 16), c, { p: [x, y + 0.5, z] });
		for (let i = 0; i < 4; i++) { const a = (i + 0.5) * half; K.add(CY(0.025, 0.03, 0.52, 6), c === STEEL ? '#aeb6b8' : c, { p: [x + Math.sin(a) * 0.17, y + 0.24, z + Math.cos(a) * 0.17], r: [Math.cos(a) * -0.16, 0, Math.sin(a) * 0.16] }); }
	};
	const bowl = (x, y, z, food = '#8a4a22', s = 1, c = '#f3efe4') => K.add(LA([[0, 0], [0.09, 0], [0.1, 0.03], [0.2, 0.13], [0.21, 0.16], [0.18, 0.14], [0, 0.12]].map(([a, b]) => [a * s, b * s]), 18), c, { p: [x, y, z] }).add(CY(0.17 * s, 0.17 * s, 0.02, 16), food, { p: [x, y + 0.13 * s, z] });
	const plant = (x, z, y = 0, pot = '#a5583a', s = 1) => {
		K.add(CY(0.24 * s, 0.17 * s, 0.38 * s, 14), pot, { p: [x, y + 0.19 * s, z] });
		for (let i = 0; i < 9; i++) { const a = i * 2.4; K.add(SP(0.15 * s, 7, 5), i % 2 ? '#5f9d45' : '#7fb552', { p: [x + Math.sin(a) * 0.17 * s, y + (0.46 + rnd(i + x) * 0.34) * s, z + Math.cos(a) * 0.17 * s], s: [1, 0.75, 1] }); }
	};
	const cooler = (x, y, z, ry = 0) => put(x, y, z, ry, () => {
		K.add(BX(0.95, 0.62, 0.42), '#e6e7e1', { p: [0, 0, 0.24] }).add(CY(0.24, 0.24, 0.04, 20), '#8d9698', { p: [-0.12, 0, 0.46], r: [half, 0, 0] }).add(CY(0.06, 0.06, 0.06, 10), '#dfe3e3', { p: [-0.12, 0, 0.48], r: [half, 0, 0] });
		[-0.36, 0.36].forEach((q) => K.add(BX(0.05, 0.05, 0.5), '#7d868a', { p: [q, -0.34, 0.24] }));
		K.add(TUBE([[0.42, 0.1, 0.1], [0.62, 0, 0.08], [0.62, -1.2, 0.05]], 0.035, 8, 5), '#d9d4c8');
	});
	const tank = (x, y, z) => {
		K.add(CY(0.62, 0.62, 1.25, 22), '#d7dde0', { p: [x, y + 1.35, z], k: 1 }).add(SP(0.62, 18, 8), '#e6ebed', { p: [x, y + 1.97, z], s: [1, 0.35, 1], k: 1 });
		[0.95, 1.35, 1.75].forEach((q) => K.add(new T.TorusGeometry(0.62, 0.025, 5, 24), '#b9c1c4', { p: [x, y + q, z], r: [half, 0, 0] }));
		[[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => K.add(BX(0.07, 0.74, 0.07), '#7b8387', { p: [x + a * 0.4, y + 0.36, z + b * 0.4] }));
	};
	/** A window behind an iron cage that holds pots or an air conditioner. */
	const cage = (x, y, z, w, h, full, iron = '#dfe3e2') => {
		K.add(BX(w + 0.12, h + 0.12, 0.1), '#c7ccc9', { p: [x, y, z] }).add(BX(w, h, 0.06), '#3f6f7e', { p: [x, y, z + 0.04], m: 4 }).add(BX(0.05, h, 0.08), '#d7dbd9', { p: [x, y, z + 0.06] });
		const n = Math.round(w / 0.2);
		for (let i = 0; i <= n; i++) K.add(BX(0.03, h + 0.1, 0.03), iron, { p: [x - w / 2 + (w * i) / n, y, z + 0.5] });
		for (let i = 0; i < 4; i++) { K.add(BX(w + 0.05, 0.03, 0.03), iron, { p: [x, y - h / 2 + (h * i) / 3, z + 0.5] }); [-1, 1].forEach((s) => K.add(BX(0.03, 0.03, 0.5), iron, { p: [x + (s * w) / 2, y - h / 2 + (h * i) / 3, z + 0.25] })); }
		K.add(BX(w + 0.05, 0.04, 0.5), '#bfc5c4', { p: [x, y - h / 2 - 0.04, z + 0.26] });
		if (full === 1) for (let i = 0; i < 4; i++) K.add(CY(0.1, 0.08, 0.16, 8), '#a5583a', { p: [x - w * 0.33 + i * w * 0.22, y - h / 2 + 0.06, z + 0.28] }).add(SP(0.14, 7, 5), i % 2 ? '#5f9d45' : '#86bd5c', { p: [x - w * 0.33 + i * w * 0.22, y - h / 2 + 0.26, z + 0.28] });
		if (full === 2) K.add(BX(0.85, 0.52, 0.36), '#eceee9', { p: [x, y - h / 2 + 0.28, z + 0.27] }).add(CY(0.19, 0.19, 0.04, 16), '#8d9698', { p: [x - 0.1, y - h / 2 + 0.28, z + 0.46], r: [half, 0, 0] });
		if (full === 3) for (let i = 0; i < 4; i++) K.add(BX(w * 0.17, 0.5 + rnd(i + x) * 0.2, 0.03), ['#e2574c', '#f2f0ea', '#5b8fc0', '#f0c04a'][i], { p: [x - w * 0.33 + i * w * 0.22, y + 0.1, z + 0.38] });
	};
	const pipes = (x, z, h, c = '#cfc9bb') => { K.add(TUBE([[x, 0, z], [x, h, z]], 0.05, 2, 6), c).add(TUBE([[x + 0.16, 0.1, z], [x + 0.16, h * 0.6, z], [x + 0.5, h * 0.62, z]], 0.03, 6, 5), '#9aa0a0'); for (let q = 1; q < h; q += 1.5) K.add(BX(0.18, 0.05, 0.1), '#8c9294', { p: [x, q, z - 0.02] }); };
	const scooter = (x, z, ry, c = '#d9443a') => put(x, 0, z, ry, () => {
		[-0.55, 0.55].forEach((q) => K.add(new T.TorusGeometry(0.2, 0.08, 8, 18), '#22262a', { p: [0, 0.27, q], r: [0, half, 0] }).add(CY(0.1, 0.1, 0.1, 10), '#b9c0c2', { p: [0, 0.27, q], r: [0, 0, half] }));
		K.add(TUBE([[0, 0.62, -0.72], [0, 0.6, -0.4], [0, 0.34, -0.08], [0, 0.32, 0.22], [0, 0.6, 0.44], [0, 0.95, 0.38]], 0.17, 20, 8), c).add(SP(0.24, 12, 8), c, { p: [0, 0.52, -0.42], s: [0.9, 0.8, 1.5] }).add(BX(0.3, 0.1, 0.72), '#26292c', { p: [0, 0.76, -0.36] });
		K.add(BX(0.62, 0.06, 0.06), '#2b2f33', { p: [0, 1.04, 0.36] }).add(SP(0.1, 10, 6), '#fff3c9', { p: [0, 0.9, 0.53], m: 6 }).add(BX(0.36, 0.05, 0.36), '#3a3f43', { p: [0, 0.38, 0.1] });
		[-1, 1].forEach((s) => K.add(CY(0.07, 0.07, 0.02, 10), '#aeb9bf', { p: [s * 0.34, 1.26, 0.32], r: [half, 0, 0] }).add(BX(0.02, 0.22, 0.02), '#2b2f33', { p: [s * 0.3, 1.14, 0.34] }));
	});
	/** A steel pot with its lid pushed aside, broth showing. */
	const pot = (x, y, z, r, h, broth) => {
		K.add(CY(r, r, h, 28), STEEL, { p: [x, y + h / 2, z], k: 1 }).add(new T.TorusGeometry(r, 0.035, 6, 28), '#e8ecec', { p: [x, y + h, z], r: [half, 0, 0], k: 1 }).add(CY(r * 0.94, r * 0.94, 0.04, 24), broth, { p: [x, y + h + 0.005, z] });
		[-1, 1].forEach((s) => K.add(new T.TorusGeometry(0.1, 0.022, 6, 12), '#9aa3a6', { p: [x + s * (r + 0.06), y + h * 0.7, z] }));
		K.add(CY(r * 1.02, r * 1.02, 0.05, 24), '#dfe4e5', { p: [x + r * 0.6, y + h + 0.16, z - r * 0.3], r: [0, 0, 0.32], k: 1 });
	};
	/** Bamboo steamers, one on another. */
	const steamers = (x, y, z, n, r = 0.32, lid = true) => {
		for (let i = 0; i < n; i++) K.add(CY(r, r, 0.17, 22), i % 2 ? '#d9b27a' : '#cfa468', { p: [x, y + 0.09 + i * 0.19, z], m: 7 }).add(new T.TorusGeometry(r, 0.018, 5, 22), '#a87c46', { p: [x, y + 0.17 + i * 0.19, z], r: [half, 0, 0] });
		if (lid) K.add(LA([[0, 0.14], [r * 0.5, 0.11], [r * 1.02, 0], [0, 0]], 22), '#c79a5c', { p: [x, y + n * 0.19, z] }).add(new T.TorusGeometry(0.06, 0.016, 5, 12), '#8d6433', { p: [x, y + n * 0.19 + 0.17, z] });
	};
	const dumpling = (x, y, z, s = 1) => {
		K.add(LA([[0, 0], [0.8, 0.02], [1, 0.28], [0.88, 0.62], [0.42, 0.95], [0.16, 1.06], [0.1, 1.2], [0, 1.14]].map(([a, b]) => [a * 0.2 * s, b * 0.2 * s]), 22), '#fbf4e6', { p: [x, y, z] });
		for (let i = 0; i < 14; i++) { const a = (i / 14) * TAU, f = (t, r) => [x + Math.sin(a + t * 0.9) * r * s, y + t * 0.21 * s + 0.02, z + Math.cos(a + t * 0.9) * r * s]; K.add(TUBE([f(0.55, 0.186), f(0.75, 0.15), f(0.92, 0.09), f(1.05, 0.035)], 0.011 * s, 5, 4), '#eadcc4'); }
	};

	// ── what the next three shops are built with ────────────────────────────
	/** The frame of a window or a glass door with n panes in a row, so clear that one sees what is behind them; `rails` are bars across, from -1 to 1. */
	const sash = (x, y, z, w, h, n, c, rails = [], t = 0.07) => {
		for (let i = 0; i <= n; i++) K.add(BX(t, h, t), c, { p: [x - w / 2 + (w * i) / n, y, z] });
		[-1, 1, ...rails].forEach((r) => K.add(BX(w + t, t, t * 1.5), c, { p: [x, y + (r * h) / 2, z] }));
	};
	/** A lantern of ribbed red paper, r across the middle and `tall` times as high, with a gold tassel. */
	const paper = (x, y, z, r, tall = 1) => {
		const P = [...Array(11)].map((_, i) => { const a = 0.32 + (i / 10) * (Math.PI - 0.64); return [Math.sin(a) ** (1 / tall) * r * (i % 2 ? 1 : 0.955), -Math.cos(a) * r * tall]; });
		K.add(LA(P, 14), '#e02a20', { p: [x, y, z] });
		[-1, 1].forEach((s) => K.add(CY(r * 0.42, r * 0.42, 0.06, 12), '#d9a93c', { p: [x, y + s * r * tall * 0.95, z] }));
		K.add(CY(0.035, 0.06, 0.24, 6), '#e8bf4a', { p: [x, y - r * tall - 0.12, z] }).add(CY(0.012, 0.012, 0.3, 4), '#33302c', { p: [x, y + r * tall + 0.12, z] });
	};
	/** An aluminium window in a deep box of dark boards, the way flats of the seventies have them; `full` puts a cooler in its upper light. */
	const boxed = (x, y, z, w, h, full = 0, c = '#3b2c27') => {
		K.add(BX(w, h, 0.06), '#33474f', { p: [x, y, z + 0.02], m: 4 });
		[-1, 1].forEach((s) => K.add(BX(0.12, h + 0.24, 0.36), c, { p: [x + s * (w / 2 + 0.06), y, z + 0.16] }).add(BX(w, 0.12, 0.36), c, { p: [x, y + s * (h / 2 + 0.06), z + 0.16] }));
		sash(x, y, z + 0.09, w - 0.08, h - 0.08, 2, '#aab2b3', [0.35], 0.05);
		if (full) K.add(BX(w * 0.44, h * 0.29, 0.3), '#d9dad3', { p: [x - w * 0.23, y + h * 0.33, z + 0.24] }).add(CY(h * 0.11, h * 0.11, 0.03, 14), '#6f787a', { p: [x - w * 0.23, y + h * 0.33, z + 0.41], r: [half, 0, 0] });
	};
	const gas = (x, z, c = '#8f9c96') => K.add(CY(0.17, 0.17, 0.78, 14), c, { p: [x, 0.42, z] }).add(SP(0.17, 12, 6), c, { p: [x, 0.8, z], s: [1, 0.6, 1] }).add(new T.TorusGeometry(0.1, 0.02, 5, 12), '#5f6b66', { p: [x, 0.98, z], r: [half, 0, 0] });
	/** A shed of tin sheets on the roof, its door to the front. */
	const shed = (x, y, z, w, h, d, c, top) => K.add(BX(w, h, d), c, { p: [x, y + h / 2, z], m: 7 }).add(BX(w + 0.5, 0.09, d + 0.5), top, { p: [x, y + h + 0.12, z], r: [0.08, 0, 0], m: 7 }).add(BX(0.75, h - 0.35, 0.06), '#6a7276', { p: [x + w * 0.2, y + h / 2 - 0.15, z + d / 2 + 0.02] }).add(BX(w * 0.3, 0.5, 0.06), '#3d5964', { p: [x - w * 0.24, y + h * 0.6, z + d / 2 + 0.02], m: 4 });
	/** The electricity meters of the flats above, on a board with their cables. */
	const meters = (x, y, z, n = 3) => { for (let i = 0; i < n; i++) K.add(BX(0.24, 0.34, 0.14), '#d4d5cd', { p: [x + i * 0.3, y, z + 0.08] }).add(CY(0.08, 0.08, 0.03, 12), '#2f3538', { p: [x + i * 0.3, y + 0.05, z + 0.17], r: [half, 0, 0] }).add(TUBE([[x + i * 0.3, y + 0.17, z + 0.06], [x + i * 0.3 + 0.03, y + 0.8, z + 0.06], [x + 0.3, y + 1.3, z + 0.05]], 0.02, 6, 4), '#2b2d2e'); };
	/** The wall round the edge of a flat roof, with its coping. */
	const parapet = (w, d, y, zc, c) => { [-1, 1].forEach((s) => K.add(BX(w + 0.1, 0.6, 0.18), c, { p: [0, y + 0.26, zc + s * (d / 2 - 0.04)] }).add(BX(0.18, 0.6, d - 0.3), c, { p: [s * (w / 2 - 0.04), y + 0.26, zc] })); [-1, 1].forEach((s) => K.add(BX(w + 0.24, 0.07, 0.3), '#8e8a81', { p: [0, y + 0.595, zc + s * (d / 2 - 0.04)] }).add(BX(0.3, 0.05, d - 0.4), '#8e8a81', { p: [s * (w / 2 - 0.04), y + 0.585, zc] })); K.add(BX(w - 0.3, 0.05, d - 0.3), '#8d938e', { p: [0, y + 0.02, zc], m: 1 }); };
	/** A chair of bent wood or wicker, seen from its front at ry. */
	const chair = (x, z, ry, y, wood, seat) => put(x, y, z, ry, () => {
		K.add(CY(0.23, 0.21, 0.05, 12), seat, { p: [0, 0.46, 0] });
		[[-0.17, 0.16], [0.17, 0.16]].forEach(([a, b]) => K.add(BX(0.035, 0.46, 0.035), wood, { p: [a, 0.23, b] }));
		[-1, 1].forEach((s) => K.add(TUBE([[s * 0.17, 0, -0.18], [s * 0.18, 0.46, -0.17], [s * 0.16, 0.86, -0.24]], 0.02, 4, 4), wood));
		K.add(TUBE([[0.25, 0.68, 0.12], [0.24, 0.72, -0.12], [0, 0.74, -0.26], [-0.24, 0.72, -0.12], [-0.25, 0.68, 0.12]], 0.025, 7, 4), wood).add(BX(0.32, 0.28, 0.025), seat, { p: [0, 0.76, -0.235], r: [-0.1, 0, 0] });
		[-1, 1].forEach((s) => K.add(BX(0.03, 0.24, 0.03), wood, { p: [s * 0.25, 0.57, 0.12] }));
	});
	/** A solid box in the place of the shop itself: (a, b) is its middle, lo and hi are heights over its floor. */
	const block = (x, z, ry, y) => (w, d, lo, hi, a, b, turn = 0) => { const c = Math.cos(ry), s = Math.sin(ry); solids.box(x + a * c + b * s, z - a * s + b * c, ry + turn, w, d, y + lo, y + hi); };

	/** How high the ground lies over a shop's floor at (a, b) in the shop's own directions: all of them stand on slopes. */
	const lie = (x, z, ry, y) => (a, b) => { const c = Math.cos(ry), s = Math.sin(ry); return at(x + a * c + b * s, z - a * s + b * c) - y; };
	/** A landing of concrete along a back door, from x0 to x1, with a flight down at x1 to the ground `low` under the floor; g is the wall. */
	const landing = (x0, x1, g, low, e = 0.85) => {
		const n = Math.max(1, Math.round(low / 0.27)), t = Math.sign(x1 - x0), C = '#a5a097';
		K.add(BX(Math.abs(x1 - x0), 2.6, e), C, { p: [(x0 + x1) / 2, -1.2, g + e / 2], m: 1 });
		for (let i = 1; i < n; i++) K.add(BX(0.32, 1.4, e), i % 2 ? '#b1aca2' : C, { p: [x1 + t * (i * 0.32 - 0.16), 0.1 - (i * low) / n - 0.7, g + e / 2] });
		const rail = [[x0, 0.95, g + e - 0.06], [x1, 0.95, g + e - 0.06], [x1 + t * n * 0.32, 0.95 - low, g + e - 0.06]];
		[0, 1].forEach((i) => K.add(TUBE([rail[i], rail[i + 1]], 0.025, 1, 6), '#6f787a')); K.add(BX(0.04, 1, 0.04), '#6f787a', { p: [rail[2][0], 0.46 - low, rail[2][2]] });
		[x0, (x0 + x1) / 2, x1].forEach((q) => K.add(BX(0.04, 0.9, 0.04), '#6f787a', { p: [q, 0.5, g + e - 0.06] }));
	};

	// ── the tea house ───────────────────────────────────────────────────────
	/**
	 * Chun Shui Tang (春水堂), No. 30 Siwei Street, Taichung: the first of its tea houses, where bubble tea is said to come
	 * from. It is the ground floor of a block of flats. In front of its arcade stands a porch of dark red timber under blue
	 * tiles, the middle of the roof higher than its ends, on two pairs of grey stone pillars banded black and brass. The name
	 * hangs in it twice in seal script. One end of the arcade has a red awning, the other opens on a yard with red umbrellas.
	 */
	const tea = (x, z, ry) => {
		const w = 7.8, d = 6.8, f = d / 2, S = 0.9, H = 8.5, y = site(x, z, ry, w, d), solid = block(x, z, ry, y), land = lie(x, z, ry, y),
			WOOD = '#6b2f20', DARK = '#4b2018', TIMBER = '#a2602f', STONE = '#9d9c95', WHITE = '#f1f0ea', GOLD = '#c79a3e', TILE = '#2f74b5';
		K.add(BX(w, 0.16, d), '#7d8180', { p: [0, 0.08, 0], m: 13 });
		// the shop: solid at the back, a lit room behind the glass
		K.add(BX(w, 3.74, 3.2), '#dcdad2', { p: [0, 2.03, -1.8], m: 1 });
		[-1, 1].forEach((s) => K.add(BX(0.2, 3.74, 1.09), '#dcdad2', { p: [s * (w / 2 - 0.1), 2.03, 0.345], m: 1 }));
		K.add(BX(w - 0.4, 0.3, 1.09), '#e7ddc6', { p: [0, 3.05, 0.345] }).add(BX(w - 0.42, 2.74, 0.05), '#f0d3a0', { p: [0, 1.53, -0.17] }).add(BX(w - 0.8, 0.12, 0.08), '#ffd87a', { p: [0, 2.78, -0.1], m: 6 }).add(BX(w - 0.42, 0.5, 0.07), DARK, { p: [0, 0.41, -0.15], m: 2 });
		[-3.2, -2.5, -1.8, -0.5, 0.2].forEach((q, i) => K.add(BX(0.46, 0.56, 0.05), DARK, { p: [q, 1.9, -0.12] }).add(BX(0.38, 0.48, 0.03), '#f3ecd9', { p: [q, 1.9, -0.09] }).add(SP(0.08, 7, 5), ['#5c6b5a', '#3f4a50', '#7a5b45'][i % 3], { p: [q, 1.86, -0.07], s: [1, 1 + (i % 2), 0.1] }));
		// the bar at the right, with jars of tea leaves, shakers and three glasses of pearl milk tea
		K.add(BX(1.9, 1, 0.5), '#43505a', { p: [2.6, 0.66, 0.2], m: 12 }).add(BX(2, 0.07, 0.6), DARK, { p: [2.6, 1.19, 0.2] });
		for (let r = 0; r < 2; r++) { K.add(BX(2, 0.05, 0.26), WOOD, { p: [2.6, 1.78 + r * 0.46, 0] }); for (let i = 0; i < 6; i++) K.add(CY(0.1, 0.1, 0.27, 8), ['#8d2a22', '#24443a', '#c9a24a', '#e9e2cf'][(i + r) % 4], { p: [1.85 + i * 0.3, 1.94 + r * 0.46, 0.01] }); }
		[1.85, 2.05].forEach((q) => K.add(CY(0.065, 0.055, 0.2, 10), STEEL, { p: [q, 1.32, 0.22], k: 1 }).add(CY(0.03, 0.06, 0.09, 10), STEEL, { p: [q, 1.465, 0.22], k: 1 }));
		[2.4, 2.62, 2.84].forEach((q) => { K.add(CY(0.075, 0.05, 0.24, 12), '#c99368', { p: [q, 1.36, 0.28] }).add(CY(0.078, 0.076, 0.04, 12), '#f7efe2', { p: [q, 1.5, 0.28] }).add(CY(0.012, 0.012, 0.22, 5), '#fdfdfb', { p: [q + 0.02, 1.6, 0.28] }); for (let i = 0; i < 6; i++) K.add(SP(0.018, 4, 3), '#20130e', { p: [q + Math.sin(i * 1.05) * 0.056, 1.27 + (i % 2) * 0.03, 0.28 + Math.cos(i * 1.05) * 0.056] }); });
		// a square lamp over the way in
		K.add(BX(0.2, 0.36, 0.2), '#ffe6a2', { p: [-0.75, 2.42, 0.3], m: 6 }); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => K.add(BX(0.03, 0.44, 0.03), '#2a2422', { p: [-0.75 + a * 0.11, 2.42, 0.3 + b * 0.11] }));
		// its front of orange timber: windows over red tiles at the left, the open door, doors with a poem on blue glass at the right
		[-3.65, -2.5, -1.35, 1.35, 2.5, 3.65].forEach((q) => K.add(BX(0.14, 2.5, 0.16), TIMBER, { p: [q, 1.4, S], m: 2 }));
		K.add(BX(w - 0.3, 0.26, 0.24), TIMBER, { p: [0, 2.72, S], m: 2 }).add(BX(w - 0.3, 0.1, 0.34), '#b87339', { p: [0, 2.88, S + 0.02] });
		[-3.07, -1.92].forEach((q) => { K.add(BX(1.01, 0.86, 0.16), '#9a4335', { p: [q, 0.59, S], m: 10 }).add(BX(1.01, 0.05, 0.24), TIMBER, { p: [q, 1.05, S] }); sash(q, 1.82, S, 0.96, 1.46, 1, '#8b4f27', [], 0.05); });
		[1.92, 3.07].forEach((q) => { sash(q, 1.38, S, 0.96, 2.36, 1, '#8b4f27', [], 0.06); K.add(BX(0.88, 0.95, 0.05), '#2c3a6b', { p: [q, 0.72, S], m: 4 }); for (let i = 0; i < 6; i++) for (let k = 0; k < 3; k++) K.add(BX(0.03, 0.17, 0.02), '#b9c3dd', { p: [q - 0.35 + i * 0.14, 1 - k * 0.24, S + 0.028] }); });
		[-1, 1].forEach((s) => { K.add(BX(0.3, 1.95, 0.06), WHITE, { p: [s * 1.13, 1.55, S + 0.06] }).add(BX(0.17, 1.7, 0.03), '#cf2820', { p: [s * 1.13, 1.55, S + 0.11] }).add(TUBE([[s * 0.93, 1.1, S], [s * 0.93, 1.5, S]], 0.02, 2, 5), BRASS, { k: 1 }); for (let i = 0; i < 5; i++) K.add(BX(0.09, 0.14, 0.015), '#2a1512', { p: [s * 1.13, 2.2 - i * 0.32, S + 0.13] }); });
		K.add(BX(1.3, 0.03, 0.8), '#b0252b', { p: [0, 0.18, 1.5] });
		// over the door the long blue board on two gilt lions, and a red one between louvres
		K.add(BX(w - 0.3, 0.86, 0.14), DARK, { p: [0, 3.34, S], m: 2 }).add(BX(3, 0.96, 0.08), TIMBER, { p: [-0.35, 3.36, S + 0.3], r: [0.2, 0, 0] });
		sign('teaBoard', 2.88, 0.9, [-0.35, 3.368, S + 0.36], [0.2, 0, 0]);
		[-1.3, 0.6].forEach((q) => K.add(SP(0.1, 8, 6), GOLD, { p: [q, 2.96, S + 0.27] }).add(SP(0.075, 7, 5), '#3a2a1a', { p: [q - 0.1, 2.93, S + 0.25] }).add(SP(0.07, 7, 5), GOLD, { p: [q + 0.1, 2.93, S + 0.28] }));
		K.add(BX(1.24, 0.66, 0.08), TIMBER, { p: [2.55, 3.36, S + 0.2], r: [0.2, 0, 0] }); sign('teaRed', 0.92, 0.46, [2.55, 3.37, S + 0.262], [0.2, 0, 0]);
		[1.8, 3.3].forEach((q) => { for (let i = 0; i < 5; i++) K.add(BX(0.16, 0.05, 0.14), '#b87339', { p: [q, 3.1 + i * 0.13, S + 0.14] }); });
		// a wooden board across the arcade at its right end
		K.add(BX(0.06, 0.24, 0.62), '#8a4a1e', { p: [3.45, 2.5, S + 0.45], m: 2 }).add(BX(0.08, 0.05, 0.34), '#f0d9a8', { p: [3.45, 2.5, S + 0.45] });
		// the ceiling of the arcade: white, with dark beams across
		K.add(BX(w, 0.1, 2.44), '#ecebe4', { p: [0, 3.83, 2.14] }); [-2.6, -1.3, 0, 1.3, 2.6].forEach((q) => K.add(BX(0.13, 0.16, 1.2), DARK, { p: [q, 3.72, 2.42], m: 2 }));
		// the stone where bubble tea began, let into the floor
		K.add(BX(1.56, 0.03, 1.06), '#6b6f6e', { p: [0, 0.165, 2.75] }); sign('teaStone', 1.5, 1, [0, 0.2, 2.75], [-half, 0, 0]);
		// the porch: two pillars a side with a dark niche between, black feet, white heads with three dark lines
		[-1, 1].forEach((s) => {
			[[3.5, 0.74], [2.55, 0.42]].forEach(([q, a]) => {
				K.add(BX(a, 2.4, 0.62), STONE, { p: [s * q, 1.3, 3.05], m: 13 }).add(BX(a + 0.06, 0.8, 0.68), '#262b2e', { p: [s * q, 0.5, 3.05], k: 1 });
				[0.52, 0.915].forEach((h) => K.add(BX(a + 0.1, 0.035, 0.72), GOLD, { p: [s * q, h, 3.05], k: 1 }));
			});
			K.add(BX(0.36, 2.4, 0.2), '#3a3f41', { p: [s * 2.95, 1.3, 2.92] }).add(BX(1.6, 1.36, 0.66), WHITE, { p: [s * 3.1, 3.12, 3.05], m: 1 });
			[2.53, 2.64, 2.75].forEach((h) => K.add(BX(1.66, 0.045, 0.72), DARK, { p: [s * 3.1, h, 3.05] }));
			// curved stones against the feet, like the drum stones of an old gate, with a trough of plants between them
			[2.42, 3.78].forEach((q) => K.add(slab((p) => p.moveTo(0, -1).lineTo(0, 1.25).lineTo(0.24, 1.17).lineTo(0.34, 1).lineTo(0.42, 0.84).lineTo(0.62, 0.74).lineTo(0.77, 0.5).lineTo(0.82, 0).lineTo(0.82, -1).lineTo(0, -1), [], 0.13), '#a9a79f', { p: [s * q, 0, 3.38], r: [0, -half, 0], m: 14 }).add(TUBE([[s * q, 1.25, 3.4], [s * q, 1.2, 3.66], [s * q, 0.84, 3.86], [s * q, 0.72, 4.06], [s * q, 0.4, 4.19], [s * q, 0.05, 4.2]], 0.088, 8, 5), '#bdbbb2'));
			K.add(BX(1.22, 1.42, 0.5), '#8f8d86', { p: [s * 3.1, -0.29, 3.72], m: 14 }).add(BX(1.1, 0.04, 0.38), '#4a3a2c', { p: [s * 3.1, 0.42, 3.72] });
			for (let i = 0; i < 7; i++) K.add(SP(0.13, 6, 4), i % 2 ? '#5f9d45' : '#7fb552', { p: [s * 3.1 - 0.48 + i * 0.16, 0.5 + rnd(i + s) * 0.12, 3.68 + rnd(i * 3) * 0.12] });
			// curled brackets: up the white head like a Y, and under the beam at the corner of the opening
			const curl = (P) => K.add(TUBE(P.map(([a, b, c = 3.44]) => [s * a, b, c]), 0.075, 9, 4), WOOD);
			curl([[2.95, 3.12], [2.9, 3.4], [2.68, 3.5], [2.6, 3.76]]); curl([[3.25, 3.12], [3.3, 3.4], [3.52, 3.5], [3.6, 3.76]]); curl([[2.98, 2.8], [2.93, 2.66], [3.06, 2.52], [3.1, 2.36]]);
			curl([[1.72, 2.8, 3.05], [1.8, 2.62, 3.05], [2.08, 2.52, 3.05], [2.16, 2.24, 3.05]]);
			K.add(BX(0.13, 0.75, 0.13), WOOD, { p: [s * 3.1, 3.35, 3.44] });
			// arms in threes stepping out under the eaves, each with a carved end
			const arm = (q, h, z0, L) => K.add(slab((p) => p.moveTo(0, 0).lineTo(L - 0.3, 0).lineTo(L - 0.22, 0.05).lineTo(L - 0.12, 0.03).lineTo(L - 0.04, 0.08).lineTo(L, 0.18).lineTo(0, 0.18).lineTo(0, 0), [], 0.12), WOOD, { p: [q, h, z0], r: [0, -half, 0], m: 2 });
			[1.42, 1.72, 2.02].forEach((q) => { arm(s * q, 3.2, 2.9, 0.98); arm(s * q, 3.52, 2.9, 1.24); arm(s * q, 3.92, 2.9, 1.5); K.add(BX(0.12, 0.74, 0.12), WOOD, { p: [s * q, 3.6, 3.24] }); });
			[3.62, 3.92].forEach((q) => { arm(s * q, 3.36, 3.3, 0.7); arm(s * q, 3.6, 3.3, 1.0); });
			K.add(TUBE([[s * 3.98, 2.96, 3.5], [s * 4.12, 2.92, 3.5], [s * 4.2, 3.04, 3.5], [s * 4.32, 3.02, 3.5]], 0.09, 6, 4), WOOD);
		});
		K.add(BX(8, 0.28, 0.22), WOOD, { p: [0, 2.98, 3.56], m: 2 }).add(BX(4.5, 0.2, 0.2), WOOD, { p: [0, 2.9, 3.05], m: 2 }).add(BX(8.2, 0.22, 0.2), WOOD, { p: [0, 3.84, 3.58], m: 2 }).add(BX(4.6, 0.9, 0.08), WHITE, { p: [0, 3.4, 3.06] }).add(BX(4.6, 0.14, 0.14), WOOD, { p: [0, 3.42, 3.14], m: 2 });
		[-1.1, 1.1].forEach((q) => K.add(BX(0.12, 0.9, 0.12), WOOD, { p: [q, 3.4, 3.15] }));
		// the blue board that hangs in the middle, in a frame carved with clouds
		put(0, 3.42, 3.78, 0, () => {
			const R = [0.2, 0, 0], at2 = (a, b, c) => [a, b * Math.cos(0.2) - c * Math.sin(0.2), b * Math.sin(0.2) + c * Math.cos(0.2)];
			K.add(BX(0.66, 1.18, 0.08), '#8a4a24', { p: [0, 0, 0], r: R, m: 2 });
			[-1, 1].forEach((s) => { for (let i = 0; i < 9; i++) K.add(SP(0.07, 6, 4), i % 2 ? '#b06a34' : '#96542a', { p: at2(s * 0.31, -0.52 + i * 0.13, 0.05), s: [0.9, 1.1, 0.7] }); for (let i = 0; i < 4; i++) K.add(SP(0.07, 6, 4), i % 2 ? '#96542a' : '#b06a34', { p: at2(-0.2 + i * 0.133, s * 0.56, 0.05), s: [1.1, 0.9, 0.7] }); });
			sign('teaPlaque', 0.44, 0.99, at2(0, 0, 0.07), R);
		});
		// blue tiles: a round rib over every joint, each closed with a round end; the middle lies higher than the ends
		const tiles = (x0, x1, base) => {
			const P = (u, v) => [mix(x0, x1, u), base + 1.2 * v ** 1.3, mix(4.55, 2.02, v)], n = Math.round((x1 - x0) / 0.27);
			K.add(cloth(1, 6, P, x1 - x0, 2.8), TILE, { m: 3 }).add(cloth(1, 5, (u, v) => { const p = P(1 - u, v); return [p[0], p[1] - 0.12, p[2] - 0.05]; }, x1 - x0, 2.8), WOOD, { m: 7 });
			for (let i = 0; i <= n; i++) { K.add(TUBE([0, 0.33, 0.66, 1].map((v) => { const p = P(i / n, v); return [p[0], p[1] + 0.025, p[2]]; }), 0.06, 5, 5), i % 3 ? '#3a83c6' : '#2a69a8').add(CY(0.075, 0.075, 0.05, 6), '#5b9bd6', { p: [mix(x0, x1, i / n), base + 0.02, 4.57], r: [half, 0, 0] }); }
			K.add(BX(x1 - x0, 0.13, 0.08), '#b58f66', { p: [(x0 + x1) / 2, base - 0.11, 4.47] }).add(BX(x1 - x0 + 0.06, 0.2, 0.22), '#1f4d78', { p: [(x0 + x1) / 2, base + 1.27, 2.1] });
			[0, 1].forEach((u) => K.add(TUBE([0, 0.33, 0.66, 1].map((v) => { const p = P(u, v); return [p[0], p[1] + 0.05, p[2]]; }), 0.1, 8, 6), '#275f9a').add(cloth(1, 5, (a, v) => { const p = P(u, v); return [p[0] + (u ? 0.02 : -0.02), p[1] - 0.02 - a * 0.42, p[2] - 0.04]; }, 0.4, 2.8), DARK));
		};
		tiles(-2.55, 2.55, 4.24); tiles(-4.35, -2.52, 3.94); tiles(2.52, 4.35, 3.94);
		[-3.98, -2.3, 2.3, 3.98].forEach((q) => paper(q, 2.98, 4.16, 0.36, 0.95));
		// the round sign over the street corner, to be read by those who come along it
		K.add(CY(0.88, 0.88, 0.2, 28), '#3a2226', { p: [4.72, 4.75, 3.62], r: [0, 0, half] }).add(BX(0.08, 0.08, 2.0), '#4a4f52', { p: [4.72, 5.3, 2.0] }).add(BX(0.9, 0.08, 0.08), '#4a4f52', { p: [4.32, 5.3, 1.2] });
		[-1, 1].forEach((s) => sign('teaDisc', 1.7, 1.7, [4.72 + s * 0.135, 4.75, 3.62], [0, s * half, 0]));
		// the right end of the arcade: a red awning, and the name on a cream lightbox
		put(0, 0, 0, half, () => {
			const g = w / 2, curve = (u, v) => [mix(-2.72, -0.86, u), 3.14 - 0.6 * Math.sin((v * Math.PI) / 2) ** 2.2, g + 0.92 * Math.sin((Math.min(1, v * 1.15) * Math.PI) / 2)];
			K.add(cloth(1, 8, curve, 1.9, 1.2), '#d3282c'); K.add(cloth(1, 1, (u, v) => [mix(-2.72, -0.86, u), 2.58 - v * 0.36, g + 0.94]), '#d3282c').add(BX(1.9, 0.05, 0.05), STEEL, { p: [-1.79, 2.56, g + 0.88] });
			[-2.72, -0.86].forEach((q) => K.add(slab((p) => p.moveTo(0, 0).lineTo(0, 0.88).bezierCurveTo(0.5, 0.86, 0.86, 0.6, 0.92, 0.32).lineTo(0.92, 0).lineTo(0, 0), [], 0.03), '#c02226', { p: [q, 2.24, g + 0.01], r: [0, -half, 0] }));
			sign('teaAwning', 1.75, 0.328, [-1.79, 2.41, g + 0.975]);
			K.add(BX(2.1, 0.72, 0.16), '#9fc0d6', { p: [-1.79, 3.62, g + 0.12] }).add(BX(1.74, 0.76, 0.2), '#f2ead0', { p: [-1.79, 3.62, g + 0.12] }); sign('teaSign', 1.7, 0.68, [-1.79, 3.62, g + 0.24]);
			// a granite wall, then a pillar of small black tiles and a lattice
			K.add(BX(1.1, 4.8, 0.2), '#a5a49d', { p: [-0.32, -0.1, g + 0.09], m: 13 }).add(BX(1.2, 0.1, 0.3), '#bcbab2', { p: [-0.32, 2.34, g + 0.1] }).add(BX(0.42, 5, 0.42), '#2a1f22', { p: [0.7, -0.2, g + 0.24], m: 12 });
			for (let i = 0; i < 9; i++) K.add(BX(0.44, 0.02, 0.44), '#c9c1b6', { p: [0.7, 0.25 + i * 0.25, g + 0.24] });
			K.add(BX(2.28, 2.6, 0.16), '#aeaaa0', { p: [2.0, -1.15, g + 0.23], m: 5 }).add(BX(3.1, 0.16, 0.3), '#c4c1b7', { p: [1.85, 2.4, g + 0.24], m: 5 }).add(BX(0.2, 5, 0.2), '#a5a49d', { p: [3.2, -0.2, g + 0.22] });
			for (let i = 0; i < 9; i++) [-1, 1].forEach((s) => { const L = Math.min(2.2, 0.5 + (4 - Math.abs(i - 4)) * 0.6), a = 1.0 + i * 0.25; K.add(BX(0.025, L * 1.05, 0.025), '#6f6257', { p: [Math.max(1.05, Math.min(2.95, a)), 1.2 + s * (i - 4) * 0.02, g + 0.24 + s * 0.02], r: [0, 0, s * 0.6] }); });
			cage(-0.4, 7.05, g, 1.5, 1.1, 3); cage(1.9, 7.05, g, 1.4, 1.1, 1); boxed(1.9, 4.9, g, 1.4, 1, 1, '#8c9190'); cooler(0.3, 5, g); pipes(3.1, g + 0.08, 8);
		});
		// the left end: the lightbox again, and an umbrella over a glass table and wicker chairs
		put(0, 0, 0, -half, () => {
			const g = w / 2;
			K.add(BX(1.86, 0.86, 0.2), WHITE, { p: [1.79, 3.3, g + 0.02] }).add(BX(1.76, 0.72, 0.12), '#cfd4d2', { p: [1.79, 3.32, g + 0.14] }); sign('teaSign', 1.7, 0.68, [1.79, 3.32, g + 0.225]);
			K.add(BX(4.2, 1.1, 0.12), WHITE, { p: [-1.3, 0.75, g + 0.05] }); [0.42, 1.28].forEach((h) => K.add(BX(4.24, 0.14, 0.18), '#b98b45', { p: [-1.3, h, g + 0.06], m: 2 }));
			cage(0.3, 7.05, g, 1.5, 1.1, 1); boxed(-1.9, 7.05, g, 1.4, 1.1, 1, '#8c9190'); boxed(-0.8, 4.9, g, 1.5, 1.1, 1, '#8c9190'); meters(-2.9, 2.2, g); pipes(-3.15, g + 0.08, 8);
			for (let i = 0; i < 12; i++) K.add(SP(0.2, 6, 4), i % 2 ? '#5f9d45' : '#7fb552', { p: [-2.9 + i * 0.26, 1.45 + rnd(i) * 0.25 - (i % 3) * 0.2, g + 0.16], s: [1.1, 0.8, 0.5] });
		});
		put(-5.55, -0.08, 1.6, 0, () => {
			K.add(CY(1.42, 1.42, 1.4, 20), '#a39e93', { p: [0, -0.7, 0], m: 5 });
			K.add(CY(0.3, 0.34, 0.1, 14), '#5d6264', { p: [0, 0.05, 0] }).add(CY(0.035, 0.035, 2.75, 8), '#4c3528', { p: [0, 1.4, 0] }).add(CY(0.06, 1.35, 0.55, 8), '#d3232b', { p: [0, 2.62, 0] }).add(CY(1.35, 1.36, 0.22, 8, true), '#bb1c24', { p: [0, 2.24, 0] }).add(SP(0.05, 6, 5), '#4c3528', { p: [0, 2.94, 0] });
			K.add(CY(0.55, 0.55, 0.04, 20), '#b9d5cf', { p: [0, 0.74, 0], m: 4 }).add(new T.TorusGeometry(0.55, 0.025, 5, 20), '#2f6a5a', { p: [0, 0.73, 0], r: [half, 0, 0] });
			for (let i = 0; i < 4; i++) K.add(BX(0.03, 0.75, 0.03), '#2f6a5a', { p: [Math.sin(i * half + 0.8) * 0.36, 0.37, Math.cos(i * half + 0.8) * 0.36] });
			[0.3, 2.4, 4.4].forEach((a) => chair(Math.sin(a) * 0.92, Math.cos(a) * 0.92, a + Math.PI, 0, '#2f6a5a', '#d3b545'));
			K.add(CY(0.06, 0.04, 0.2, 10), '#c99368', { p: [0.2, 0.86, 0.1] }).add(CY(0.062, 0.06, 0.03, 10), '#f7efe2', { p: [0.2, 0.97, 0.1] });
		});
		// tables in the arcade
		[[-2.3, 1.95], [2.35, 1.95]].forEach(([a, b]) => { K.add(BX(0.86, 0.07, 0.66), '#7a3320', { p: [a, 0.88, b], m: 2 }); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([p, q]) => K.add(BX(0.07, 0.7, 0.07), '#7a3320', { p: [a + p * 0.36, 0.5, b + q * 0.26] })); [-1, 1].forEach((s) => chair(a + s * 0.66, b, -s * half, 0.16, '#a5702f', '#c99a52')); K.add(LA([[0, 0], [0.08, 0.01], [0.1, 0.07], [0.05, 0.13], [0, 0.14]], 12), '#7b3b28', { p: [a, 0.915, b] }).add(CY(0.035, 0.025, 0.05, 8), '#f3efe4', { p: [a + 0.2, 0.94, b + 0.1] }); });
		// in the street: scooters in a row, and red rails that keep the doorway clear
		[[-2.9, '#f0eee8'], [-2.0, '#e58aa8']].forEach(([q, c]) => put(0, land(q, 5.35), 0, 0, () => scooter(q, 5.35, 0.25, c)));
		[2.1, 3.4].forEach((q, i) => put(q, land(q, 4.85), 4.85, i * 0.12 - 0.1, () => { K.add(TUBE([[-0.5, 0.04, 0.2], [-0.45, 0.3, 0], [-0.45, 0.94, 0], [-0.36, 1.03, 0], [0.36, 1.03, 0], [0.45, 0.94, 0], [0.45, 0.3, 0], [0.5, 0.04, 0.2]], 0.03, 17, 5), '#d8232c'); [-0.45, 0.45].forEach((e) => K.add(TUBE([[e, 0.3, 0], [e * 1.1, 0.04, -0.2]], 0.03, 2, 6), '#d8232c')); K.add(BX(0.86, 0.6, 0.03), '#b81c24', { p: [0, 0.6, 0] }).add(BX(0.9, 0.03, 0.03), '#d8232c', { p: [0, 0.22, 0] }); [-1, 1].forEach((s) => sign('teaStop', 0.78, 0.56, [0, 0.6, s * 0.04], [0, s > 0 ? 0 : Math.PI, 0])); }));
		// the flats above, their first balcony overgrown
		K.add(BX(w, H - 3.88, 5.4), '#d9d7cf', { p: [0, 3.88 + (H - 3.88) / 2, -0.7], m: 12 }).add(BX(w - 0.3, 0.62, 0.66), '#b3aea2', { p: [0, 5.82, 2.32], m: 1 }).add(BX(w - 0.2, 0.08, 0.76), '#cbc6ba', { p: [0, 6.14, 2.32] });
		for (let i = 0; i < 26; i++) K.add(SP(0.24, 6, 3), ['#5b9743', '#7fb552', '#4c8040'][i % 3], { p: [-3.6 + i * 0.288, 6.22 + rnd(i) * 0.24 - (i % 4 === 1 ? 0.5 : 0), 2.42 + (i % 4 === 1 ? 0.26 : rnd(i + 7) * 0.2)], s: [1.1, 0.9, 0.7] });
		[-2, -0.6, 1.4].forEach((q) => K.add(SP(0.09, 6, 4), '#d86a9c', { p: [q, 6.45, 2.6] }));
		[-2.55, 0, 2.55].forEach((q, i) => boxed(q, 7.2, 2, 1.7, 1.2, i === 2 ? 1 : 0, '#8c9190'));
		put(0, 0, 0, Math.PI, () => { [-2.4, 1.2].forEach((q, i) => { cage(q, 7.05, f, 1.6, 1.1, 3 - i); boxed(q, 4.8, f, 1.5, 1.1, i, '#8c9190'); }); K.add(BX(1, 2.1, 0.08), '#5f6f73', { p: [0.2, 1.2, f + 0.02], m: 7 }).add(SP(0.05, 6, 5), BRASS, { p: [0.58, 1.2, f + 0.09] }).add(BX(1.4, 0.08, 0.7), '#6f8f8a', { p: [0.2, 2.45, f + 0.3], r: [0.14, 0, 0], m: 7 }); landing(-2.95, 1, f + 0.15, -land(-2, -f - 0.6) + 0.1); cooler(-0.6, 3.2, f); cooler(-1.9, 3.2, f); pipes(3.2, f + 0.08, 8); pipes(-3.5, f + 0.08, 8, '#b9b2a4'); gas(-1.6, f + 0.25); gas(-1.2, f + 0.25); [['#d8322a', 0], ['#3f74c0', 0.3]].forEach(([c, h]) => K.add(BX(0.6, 0.28, 0.42), c, { p: [-2.5, 0.16 + h, f + 0.28], m: 7 })); });
		parapet(w, 5.4, H, -0.7, '#cfccc2'); tank(-2.5, H + 0.05, -2); shed(1.4, H + 0.05, -1.4, 2.8, 1.7, 2.4, '#b9beb8', '#4f7f8c');
		done();
		solid(w, S + f + 0.1, -4, 3.9, 0, (S - f) / 2 + 0.05); solid(w, 5.5, 3.7, H + 0.6, 0, -0.7); solid(8.8, 2.6, 3.7, 5.5, 0, 3.25); solid(8.7, 0.7, 2.75, 3.8, 0, 3.5);
		[-1, 1].forEach((s) => { solid(1.76, 0.8, -3, 3.8, s * 3.1, 3.05); solid(1.6, 0.86, -3, 1.4, s * 3.1, 3.82); solid(1.8, 0.7, -3, 1.4, s * 2.33, 1.95); });
		solid(0.4, 1.9, 4.2, 5.7, 4.72, 3.6); solid(1.1, 1.95, 2.2, 4, 4.45, 1.79); solid(0.7, 4.2, -3, 2.55, 4.2, -1.4); solid(0.3, 4.4, -3, 1.6, -3.95, -1.3);
		solid(2.5, 2.5, -3, 1.05, -5.55, 1.6); solid(2.3, 2.3, 2.1, 2.95, -5.55, 1.6); solid(1.7, 1.7, -3, 1.3, -2.45, 5.35); solid(2.4, 0.5, -3, 1.1, 2.75, 4.85); solid(3.3, 2.8, H, H + 2.1, 1.4, -1.4); solid(1.3, 1.3, H, H + 2.3, -2.5, -2); solid(4, 1, -4, 1.05, 0.98, -f - 0.55); solid(2, 1, -4, 0.2, -2, -f - 0.55);
	};

	// ── the beef noodle shop ────────────────────────────────────────────────
	/**
	 * Yongkang Beef Noodle (永康牛肉麵), No. 17, Lane 31, Section 2 of Jinshan South Road, Taipei, since 1963: the foot of an
	 * old block of flats in tiny grey tiles. From the left: the kitchen behind aluminium windows, its hatch full of bamboo
	 * steamers, a board of dishes, the door, the white post with the name, and three windows of the dining room over red brick.
	 * Above them steel, a yellow awning, the long green board, and the pale green one with "Since 1963".
	 */
	const beef = (x, z, ry) => {
		const w = 8.4, d = 6.4, f = d / 2, G = 3.2, H = 8.9, y = site(x, z, ry, w, d), solid = block(x, z, ry, y), land = lie(x, z, ry, y), ALU = '#98a09f', BRICK = '#8f4231', zf = f - 0.1;
		K.add(BX(w, 0.2, d), '#a9a79d', { p: [0, 0.1, 0], m: 13 }).add(BX(w - 0.4, G - 0.2, 4.4), '#ece3cc', { p: [0, G / 2 + 0.1, -0.98], m: 1 });
		[-1, 1].forEach((s) => K.add(BX(0.2, G - 0.2, d - 0.02), '#b1aca1', { p: [s * (w / 2 - 0.1), G / 2 + 0.1, 0], m: 1 }));
		K.add(BX(w - 0.4, G - 0.24, 0.1), '#b1aca1', { p: [0, G / 2 + 0.1, -f + 0.03], m: 1 }).add(BX(w - 0.4, 0.2, 1.8), '#f4f2ea', { p: [0, G - 0.1, 2.12] });
		K.add(BX(w - 0.3, 0.15, 0.36), '#a4472f', { p: [0, 0.075, f + 0.2], m: 12 }).add(BX(w - 0.36, 1.4, 0.3), '#918d84', { p: [0, -0.7, f + 0.2], m: 1 });
		// two steps up to the door, for the lane falls away to the left
		[[-0.12, 0.52], [-0.36, 0.84]].forEach(([h, q], i) => K.add(BX(1.3 + i * 0.3, 1, 0.34), i ? '#a5a097' : '#b1aca2', { p: [-0.02, h - 0.5, f + q], m: 13 }));
		// the kitchen, behind the two panes at the left: white tiles, shelves, a steel stove with the broth on it
		K.add(BX(2.4, 2.6, 0.06), '#e9e6da', { p: [-2.85, 1.55, 1.26], m: 12 }).add(BX(0.1, G - 0.4, 1.7), '#e9e2d0', { p: [-1.62, 1.6, 2.1] }).add(BX(1.1, 0.75, 0.05), '#f7f5ee', { p: [-3.2, 2.2, 1.34] });
		for (let i = 0; i < 4; i++) K.add(BX(0.04, 0.75, 0.24), '#f7f5ee', { p: [-3.74 + i * 0.36, 2.2, 1.44] }); [1.84, 2.2, 2.56].forEach((h) => K.add(BX(1.12, 0.035, 0.26), '#f7f5ee', { p: [-3.2, h, 1.44] }));
		for (let i = 0; i < 6; i++) K.add(CY(0.07, 0.06, 0.2, 9), ['#d8a63a', '#c23a2a', '#f0ece0'][i % 3], { p: [-3.6 + (i % 3) * 0.36, i < 3 ? 1.97 : 2.33, 1.44] });
		K.add(BX(1.2, 0.8, 0.8), '#7d8688', { p: [-3.35, 0.6, 1.8], k: 1 }).add(BX(1.24, 0.05, 0.86), '#c5cbcb', { p: [-3.35, 1.02, 1.8], k: 1 }); pot(-3.55, 1.05, 1.8, 0.27, 0.46, '#6e2c14'); pot(-2.98, 1.05, 1.75, 0.2, 0.36, '#c9a877');
		K.add(LA([[0, 0], [0.16, 0.04], [0.2, 0.3], [0.1, 0.52], [0.04, 0.6], [0, 0.62]], 10), '#e8e2d2', { p: [-3.72, 1.62, 2.75] });
		// the front of the kitchen: two tall panes, then the hatch where steamers and plates stand ready
		sash(-3.38, 1.32, zf, 1.1, 2.16, 2, ALU, [0.62]); K.add(BX(1.1, 0.42, 0.05), '#7f8887', { p: [-3.38, 0.42, zf] });
		sash(-2.26, 1.72, zf, 0.98, 1.36, 1, ALU, [0.4]); K.add(BX(1.02, 0.84, 0.08), '#8d9595', { p: [-2.26, 0.62, zf] }).add(BX(1.02, 0.05, 0.62), '#f3f1ea', { p: [-2.26, 1.06, zf - 0.16] });
		[[-2.08, 4], [-1.9, 6], [-2.02, 5, 0.34], [-2.24, 3, 0.3]].forEach(([q, n, b = 0.12]) => { for (let i = 0; i < n; i++) K.add(CY(0.082, 0.082, 0.1, 12), i % 2 ? '#8d6233' : '#a87a42', { p: [q, 1.14 + i * 0.105, zf - b] }).add(BX(0.03, 0.02, 0.05), '#d09a56', { p: [q, 1.14 + i * 0.105, zf - b + 0.095] }); K.add(CY(0.07, 0.082, 0.025, 12), '#3a2a1c', { p: [q, 1.105 + n * 0.105, zf - b] }); });
		for (let i = 0; i < 9; i++) K.add(CY(0.1, 0.08, 0.026, 12), i % 2 ? '#ffffff' : '#e6ebee', { p: [-2.56, 1.1 + i * 0.03, zf - 0.16] });
		// the board of nine dishes over red brick
		K.add(BX(1.2, 0.96, 0.18), BRICK, { p: [-1.13, 0.66, zf], m: 10 }).add(BX(1.2, 1.24, 0.1), ALU, { p: [-1.13, 1.78, zf] }); sign('beefDishes', 1.12, 1.034, [-1.13, 1.78, zf + 0.09]);
		for (let i = 0; i < 9; i++) { const a = -1.13 - 0.316 + (i % 3) * 0.35, b = 2.06 - Math.floor(i / 3) * 0.307; K.add(CY(0.095, 0.095, 0.02, 12), i % 3 ? '#dfe9f0' : '#ffffff', { p: [a, b, zf + 0.1], r: [half, 0, 0] }).add(CY(0.07, 0.07, 0.02, 10), ['#a8713a', '#c9402a', '#b98a55', '#6e2c14', '#7c3415', '#5f2412', '#d9c08a', '#d8b878', '#4a2a1a'][i], { p: [a, b, zf + 0.115], r: [half, 0, 0] }).add(BX(0.05, 0.015, 0.02), '#6fa04a', { p: [a + 0.02, b + 0.02, zf + 0.125], r: [0, 0, i] }); }
		// the door stands open: a fridge and the boiler inside, a red mat before it
		K.add(BX(0.07, 2.2, 0.12), ALU, { p: [-0.5, 1.3, zf] }).add(BX(1.02, 0.07, 0.12), ALU, { p: [-0.02, 2.36, zf] }).add(BX(0.7, 0.03, 0.4), '#c3231c', { p: [-0.05, 0.17, f + 0.2] });
		K.add(BX(0.78, 1.9, 0.5), '#c9cfcf', { p: [-0.62 + 0.3, 1.15, 1.5], k: 1 }).add(BX(0.62, 0.95, 0.04), '#5d8791', { p: [-0.32, 1.55, 1.77], m: 4 }); for (let i = 0; i < 6; i++) K.add(CY(0.05, 0.05, 0.16, 8), ['#d8322a', '#3f9d5a', '#e9e4d4'][i % 3], { p: [-0.5 + (i % 3) * 0.18, i < 3 ? 1.38 : 1.7, 1.82] });
		K.add(CY(0.17, 0.17, 0.62, 14), STEEL, { p: [0.42, 1.3, 1.55], k: 1 }).add(BX(0.4, 0.8, 0.4), '#6b5342', { p: [0.42, 0.6, 1.5] });
		// the white post with the name from top to bottom
		K.add(BX(0.52, 2.72, 0.3), '#23272a', { p: [0.72, 1.56, zf + 0.06] }); sign('beefPost', 0.43, 2.58, [0.72, 1.56, zf + 0.25]);
		// the dining room: the list of prices, posters, round tables with benches and stools
		K.add(BX(3.06, 0.05, 1.7), '#c9b79a', { p: [2.55, 0.22, 2.1], m: 13 }).add(BX(2.66, 0.86, 0.06), '#5c2a18', { p: [2.05, 1.95, 1.27] }); sign('beefMenu', 2.56, 0.8, [2.05, 1.95, 1.33]);
		K.add(BX(0.5, 0.86, 0.04), '#c22c22', { p: [3.72, 1.92, 1.26] }).add(BX(0.36, 0.3, 0.03), '#f0cf6a', { p: [3.72, 2.02, 1.29] }).add(BX(3.1, 0.7, 0.05), BRICK, { p: [2.5, 0.6, 1.26], m: 10 });
		[1.7, 3.25].forEach((q, i) => { K.add(CY(0.44, 0.44, 0.05, 20), '#b5712f', { p: [q, 1.0, 2.2] }).add(CY(0.05, 0.05, 0.75, 8), '#4a2a18', { p: [q, 0.6, 2.2] }); bowl(q - 0.14, 1.03, 2.3, '#7c3415', 0.8); bowl(q + 0.18, 1.03, 2.12, '#7c3415', 0.8); K.add(CY(0.05, 0.05, 0.14, 8), '#d9d4c4', { p: [q - 0.05, 1.09, 2.0] }); for (let k = 0; k < 5; k++) K.add(CY(0.006, 0.006, 0.22, 4), '#c9a470', { p: [q - 0.05 + (k - 2) * 0.012, 1.24, 2], r: [0, 0, (2 - k) * 0.08] }); [-1, 1].forEach((s) => K.add(CY(0.15, 0.15, 0.05, 12), '#3a241a', { p: [q + s * 0.6, 0.72, 2.2 + i * 0.1] }).add(CY(0.13, 0.16, 0.46, 8, true), '#4a2c1e', { p: [q + s * 0.6, 0.48, 2.2 + i * 0.1] })); });
		[-2.8, 1.2, 3].forEach((q) => K.add(BX(1.1, 0.05, 0.16), '#fffdf2', { p: [q, 2.96, 2.1], m: 6 }));
		K.add(BX(3.14, 0.96, 0.18), BRICK, { p: [2.55, 0.66, zf], m: 10 }).add(BX(3.16, 0.06, 0.28), '#a7aeac', { p: [2.55, 1.17, zf] }); sash(2.55, 1.76, zf, 3.08, 1.14, 3, ALU, [], 0.08);
		// the notice on its stand, umbrellas in a rack, two benches for those who wait
		put(0, land(1.2, f + 0.62), 0, 0, () => {
		K.add(CY(0.17, 0.19, 0.04, 14), '#a7aeac', { p: [1.2, 0.04, f + 0.62] }).add(CY(0.02, 0.02, 1.2, 6), '#a7aeac', { p: [1.2, 0.6, f + 0.62] }).add(BX(0.44, 0.62, 0.04), '#2f8f7a', { p: [1.2, 1.42, f + 0.62] }).add(BX(0.37, 0.55, 0.02), '#f6f8f4', { p: [1.2, 1.42, f + 0.65] }); for (let i = 0; i < 6; i++) K.add(BX(0.28 - (i % 3) * 0.05, 0.025, 0.02), i ? '#4a5a56' : '#c3231c', { p: [1.2, 1.62 - i * 0.075, f + 0.665] });
		});
		put(0, land(1.72, f + 0.52), 0, 0, () => {
		[0.12, 0.62].forEach((h) => [-1, 1].forEach((s) => K.add(BX(0.44, 0.025, 0.025), '#23272a', { p: [1.72, h, f + 0.52 + s * 0.12] }))); [-1, 1].forEach((a) => [-1, 1].forEach((b) => K.add(BX(0.025, 0.64, 0.025), '#23272a', { p: [1.72 + a * 0.22, 0.32, f + 0.52 + b * 0.12] }))); [['#31456b', -0.1], ['#d9dcd6', 0.05], ['#2a2a2a', 0.14]].forEach(([c, q]) => K.add(CY(0.045, 0.012, 0.62, 7), c, { p: [1.72 + q, 0.42, f + 0.52] }).add(TUBE([[1.72 + q, 0.72, f + 0.52], [1.72 + q, 0.86, f + 0.52], [1.78 + q, 0.86, f + 0.52]], 0.012, 5, 4), '#6b4a2e'));
		});
		[2.55, 3.65].forEach((q) => put(0, land(q, f + 0.56), 0, 0, () => { K.add(BX(1, 0.05, 0.26), '#c9a877', { p: [q, 0.52, f + 0.56], m: 2 }); [-0.4, 0.4].forEach((e) => [-1, 1].forEach((s) => K.add(BX(0.05, 0.52, 0.05), '#b08d5c', { p: [q + e, 0.25, f + 0.56 + s * 0.12], r: [s * -0.12, 0, 0] }))); }));
		// at the left edge: a pillar of long red tiles, a drainpipe, a hose and a red bucket
		const low = land(-3.6, f + 0.6);
		K.add(BX(0.26, 2.9, 0.24), '#8a3a29', { p: [-4.1, 1.55, zf + 0.06], m: 12 }).add(BX(0.18, 2.9, 0.24), '#8a3a29', { p: [4.14, 1.55, zf + 0.06], m: 12 }).add(TUBE([[-4.1, 0, f + 0.16], [-4.1, 3.3, f + 0.16]], 0.05, 2, 7), '#a7adad').add(TUBE([[-4.0, 1.3, f + 0.16], [-3.92, 0.9, f + 0.3], [-3.8, 0.3, f + 0.5], [-3.62, low + 0.36, f + 0.6]], 0.025, 12, 5), '#e8c33a').add(CY(0.17, 0.13, 0.34, 4).rotateY(Math.PI / 4), '#d2241e', { p: [-3.6, low + 0.17, f + 0.6] }).add(BX(0.09, 0.07, 0.02), '#f4f4ee', { p: [-3.6, low + 0.2, f + 0.725] });
		// steel over the windows with the red letters, the shutter's box, an air curtain over the door, the number of the house
		K.add(BX(w - 0.2, 0.46, 0.14), '#b4bcbc', { p: [0, 2.66, f - 0.02], k: 1 }).add(BX(4.4, 0.13, 0.2), '#8c9494', { p: [-1.86, 2.4, f], m: 7 }).add(BX(1.3, 0.24, 0.24), '#d9dcd6', { p: [-0.35, 2.72, f + 0.14] }).add(BX(1.2, 0.05, 0.05), '#767e7f', { p: [-0.35, 2.64, f + 0.25] });
		sign('beefSince', 3.1, 0.282, [2.6, 2.68, f + 0.08]); K.add(BX(0.3, 0.2, 0.03), '#1f8a62', { p: [1.02, 2.45, f + 0.07] }).add(BX(0.26, 0.1, 0.02), '#ffffff', { p: [1.02, 2.42, f + 0.09] });
		[-1.95, 2.6].forEach((q) => paper(q, 2.32, f + 0.72, 0.2, 1.25));
		// the awning: half a barrel of yellow cloth, in panels
		const hood = (u, v) => { const a = (v * Math.PI) / 2; return [mix(-4.3, 4.3, u), 2.88 + 0.42 * Math.cos(a), f + 0.06 + 0.98 * Math.sin(a)]; };
		for (let i = 0; i < 32; i++) K.add(cloth(1, 4, (u, v) => hood((i + u) / 32, v), 0.27, 1.2), i % 5 === 2 ? '#d99c22' : i % 2 ? '#ecb52c' : '#e6ab26');
		for (let i = 1; i < 32; i++) K.add(cloth(1, 4, (u, v) => { const p = hood((i + (u - 0.5) * 0.09) / 32, v); return [p[0], p[1] + 0.025 * Math.cos((v * Math.PI) / 2), p[2] + 0.025 * Math.sin((v * Math.PI) / 2)]; }), '#8a6a24');
		K.add(cloth(1, 4, (u, v) => { const p = hood(1 - u, v); return [p[0], p[1] - 0.03, p[2] - 0.03]; }), '#b98a2a').add(BX(8.62, 0.06, 0.06), '#7d8688', { p: [0, 2.86, f + 1.03] }); [-1, 1].forEach((s) => K.add(slab((p) => p.moveTo(0, 0).lineTo(0, 0.42).absellipse(0, 0, 0.98, 0.42, half, 0, true).lineTo(0, 0), [], 0.03), '#dca424', { p: [s * 4.3, 2.88, f + 0.06], r: [0, -half, 0] }).add(BX(0.04, 0.04, 1), '#7d8688', { p: [s * 2.1, 2.86, f + 0.55] }));
		// the long green board
		K.add(BX(7.56, 0.92, 0.34), '#7f8432', { p: [0.05, 3.83, f + 0.22] }); sign('beef', 7.46, 0.84, [0.05, 3.83, f + 0.435]); [-3, 0, 3].forEach((q) => K.add(BX(0.06, 0.06, 0.5), '#5a6163', { p: [q, 4.32, f + 0.1] }));
		// the pale green one over it, on a frame of iron, with a floodlight at each side
		K.add(BX(3.94, 1.98, 0.2), '#8f9a94', { p: [-0.1, 5.42, f + 0.52] }); sign('beefTop', 3.84, 1.851, [-0.1, 5.42, f + 0.665]);
		[-1.8, 1.6].forEach((q) => [4.7, 6.2].forEach((h) => K.add(BX(0.06, 0.06, 0.5), '#5a6163', { p: [q, h, f + 0.22] }))); [-1.2, 1].forEach((q) => K.add(TUBE([[q, 6.4, f + 0.5], [q, 6.62, f + 0.8], [q, 6.6, f + 1.2]], 0.025, 6, 5), '#33383b').add(BX(0.3, 0.09, 0.22), '#1f2325', { p: [q, 6.55, f + 1.26], r: [0.6, 0, 0] }));
		// the tall yellow sign at the left edge of the house, read from along the street
		K.add(BX(0.18, 4.24, 1.02), '#8d8a3a', { p: [-4.02, 6.2, f + 0.8] }); [-1, 1].forEach((s) => sign('beefFlag', 0.95, 4.145, [-4.02 + s * 0.13, 6.2, f + 0.8], [0, s * half, 0])); [4.5, 6.2, 7.9].forEach((h) => K.add(BX(0.06, 0.06, 0.34), '#5a6163', { p: [-4.02, h, f + 0.14] }));
		// the flats: tiny grey tiles, windows in dark boxes, cables
		K.add(BX(w, H - G, d), '#cfd1c9', { p: [0, G + (H - G) / 2, 0], m: 12 });
		boxed(-2.75, 5.2, f, 1.15, 1.5, 1); boxed(2.75, 5.2, f, 1.3, 1.5); [-2.5, 0.1, 2.75].forEach((q, i) => boxed(q, 7.75, f, 1.35, 1.25, i === 2 ? 1 : 0));
		K.add(TUBE([[-3.6, 4.35, f + 0.1], [-3.62, 5.6, f + 0.07], [-3.5, 6.1, f + 0.07], [-3.55, 8.8, f + 0.07]], 0.045, 10, 6), '#d9dad2').add(TUBE([[3.9, 0.3, f + 0.12], [3.95, 3, f + 0.1], [3.8, 4.6, f + 0.08], [3.9, 8.8, f + 0.08]], 0.05, 10, 6), '#bfc3bf').add(TUBE([[4.1, 4.4, f + 0.06], [2, 4.5, f + 0.04], [-1, 6.7, f + 0.04], [-4.1, 6.75, f + 0.04]], 0.018, 20, 4), '#26292b').add(BX(0.4, 0.5, 0.26), '#3f6f86', { p: [4.12, 3.7, f + 0.14] });
		// both sides and the back: a lane of cages, coolers, ducts, meters and a kitchen door
		put(0, 0, 0, -half, () => { const g = w / 2; [-1.9, 1.2].forEach((q, i) => { cage(q, 5.1, g, 1.5, 1.1, 2 - i); cage(q, 7.7, g, 1.5, 1.1, 1 + 2 * i); }); K.add(BX(0.5, 0.5, 0.46), STEEL, { p: [-0.4, 2.3, g + 0.22], k: 1 }).add(BX(0.42, 6.6, 0.4), STEEL, { p: [-0.4, 5.8, g + 0.24], k: 1 }).add(BX(0.6, 0.1, 0.6), '#8d9698', { p: [-0.4, 9.16, g + 0.24] }); for (let i = 0; i < 6; i++) K.add(BX(0.47, 0.05, 0.45), '#8d9698', { p: [-0.4, 3 + i * 1.05, g + 0.24] }); K.add(BX(1.1, 0.7, 0.05), '#e4e8e6', { p: [0.9, 1.9, g + 0.01] }).add(BX(1, 0.6, 0.05), '#4e6b73', { p: [0.9, 1.9, g + 0.035], m: 4 }); meters(-2.6, 1.9, g, 4); pipes(2.7, g + 0.08, 8.6); });
		put(0, 0, 0, half, () => { const g = w / 2; [-1.7, 1.5].forEach((q, i) => { cage(q, 5.1, g, 1.5, 1.1, 1 + i); boxed(q, 7.7, g, 1.4, 1.1, i); }); cooler(0, 5.2, g); cooler(0, 7.6, g); cooler(-2.2, 2.4, g); K.add(BX(1.5, 0.9, 0.05), '#aab2b3', { p: [0.4, 1.8, g + 0.01] }).add(BX(1.36, 0.76, 0.05), '#4e6b73', { p: [0.4, 1.8, g + 0.035], m: 4 }).add(BX(0.05, 0.8, 0.07), '#aab2b3', { p: [0.4, 1.8, g + 0.04] }); pipes(2.75, g + 0.08, 8.6); K.add(BX(1.6, 0.34, 0.06), '#7c6f60', { p: [0.4, 0.9, g], m: 10 }); });
		put(0, 0, 0, Math.PI, () => { [-2.7, 0, 2.5].forEach((q, i) => { cage(q, 5.1, f, 1.5, 1.1, 1 + i); if (i !== 1) cage(q, 7.7, f, 1.5, 1.1, 1 + i / 2); else boxed(q, 7.7, f, 1.4, 1.1, 1); }); K.add(BX(0.95, 2.1, 0.08), '#5c7f8f', { p: [-1, 1.2, f + 0.02], m: 7 }).add(SP(0.05, 6, 5), STEEL, { p: [-0.62, 1.2, f + 0.09] }).add(BX(1.7, 0.08, 0.8), '#4f8468', { p: [-1, 2.45, f + 0.34], r: [0.16, 0, 0], m: 7 }).add(BX(1.2, 0.8, 0.05), '#4e6b73', { p: [1.2, 1.9, f + 0.03], m: 4 }); sash(1.2, 1.9, f + 0.08, 1.2, 0.8, 2, '#aab2b3', [], 0.05); cooler(2.8, 2.3, f); landing(-1.7, 2.95, f + 0.15, -land(-3.6, -f - 0.6) + 0.1); [0.1, 0.5].forEach((q) => gas(q, f + 0.3)); K.add(CY(0.36, 0.3, 0.6, 18), '#3f6fae', { p: [2.4, 0.3, f + 0.42] }).add(CY(0.32, 0.32, 0.03, 16), '#9fc6cf', { p: [2.4, 0.56, f + 0.42] }); pipes(3.7, f + 0.08, 8.6); pipes(-3.8, f + 0.08, 8.6, '#b9b2a4'); });
		parapet(w, d, H, 0, '#c2c3ba'); shed(-1.6, H + 0.05, -1.2, 3.6, 1.8, 2.8, '#8aa39a', '#4f8468'); tank(2.2, H + 0.05, -1.7);
		[0.9, 3.5].forEach((q) => K.add(CY(0.03, 0.03, 1.5, 6), '#a7adad', { p: [q, H + 0.75, 2.2] })); K.add(CY(0.012, 0.012, 2.6, 4), '#e4e4de', { p: [2.2, H + 1.42, 2.2], r: [0, 0, half] }); [['#5b8fc0', 1.3], ['#f2f0ea', 1.85], ['#e2574c', 2.4], ['#f0c04a', 2.9]].forEach(([c, q]) => K.add(BX(0.42, 0.6, 0.03), c, { p: [q, H + 1.1, 2.2] }));
		// by the kerb: two scooters and a red bicycle
		[[-3.55, 0.5, '#8d9498'], [-2.6, 0.35, '#24282b']].forEach(([q, a, c]) => put(0, land(q, f + 1.75), 0, 0, () => scooter(q, f + 1.75, a, c)));
		put(3, land(3, f + 1.5), f + 1.5, half + 0.12, () => { [-0.52, 0.52].forEach((q) => K.add(new T.TorusGeometry(0.3, 0.025, 5, 18), '#23272a', { p: [0, 0.32, q], r: [0, half, 0] }).add(CY(0.03, 0.03, 0.08, 6), '#a7adad', { p: [0, 0.32, q], r: [0, 0, half] })); const tube = (P, r = 0.025, c = '#b3222b') => K.add(TUBE(P, r, 5, 5), c); tube([[0, 0.32, -0.52], [0, 0.34, -0.05], [0, 0.82, -0.2]]); tube([[0, 0.34, -0.05], [0, 0.55, 0.2], [0, 0.86, 0.36]]); tube([[0, 0.32, 0.52], [0, 0.7, 0.42], [0, 1, 0.34]]); tube([[0.26, 1, 0.24], [0, 1.02, 0.35], [-0.26, 1, 0.24]], 0.018, '#a7adad'); K.add(BX(0.13, 0.06, 0.24), '#23272a', { p: [0, 0.88, -0.22] }).add(BX(0.26, 0.2, 0.22), '#3a3f43', { p: [0, 0.82, 0.62] }).add(BX(0.12, 0.03, 0.34), '#3a3f43', { p: [0, 0.68, -0.52] }); });
		done();
		solid(w, d + 0.2, -4, H + 0.6, 0, 0); solid(8.7, 1.1, 2.75, 4.35, 0, f + 0.5); solid(4, 0.5, 4.3, 6.5, -0.1, f + 0.4); solid(0.3, 1.4, 4, 8.4, -4.02, f + 0.7); solid(0.65, 0.6, 1.9, 9.3, -w / 2 - 0.24, -0.4);
		solid(3.1, 0.5, -3, 0.6, 2.65, f + 0.56); solid(0.45, 0.4, -3, 1.8, 1.2, f + 0.62); solid(2.1, 1.7, -3, 1.35, -3.08, f + 1.75); solid(1.7, 0.6, -3, 1.05, 3, f + 1.5, -0.12); solid(0.4, 0.4, -3, 0.4, -3.6, f + 0.55);
		solid(4.1, 3.3, H, H + 2.3, -1.6, -1.2); solid(1.3, 1.3, H, H + 2.3, 2.2, -1.7); solid(4.7, 1, -4, 1.05, -0.62, -f - 0.55); solid(1.6, 1, -4, 0.2, -3.7, -f - 0.55); solid(1.6, 0.85, -4, -0.1, 0, f + 0.6); solid(2.8, 0.1, H, H + 1.6, 2.2, 2.2);
	};

	// ── tools for the three houses that follow ──────────────────────────────
	/** A box by its edges, from x0 to x1, y0 to y1 and z0 to z1. */
	const fill = (c, x0, x1, y0, y1, z0, z1, m = 0, k = 0) => {
		if (Math.min(x1 - x0, y1 - y0, z1 - z0) > 0.2) bulk.push([new T.Vector3(x0, y0, z0), new T.Vector3(x1, y1, z1)].map((v) => v.applyMatrix4(K.base)));
		return K.add(BX(x1 - x0, y1 - y0, z1 - z0), c, { p: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], m, k });
	};
	let bulk = [];
	/** Builds one house with `f` and then drops every face that lies wholly inside one of its larger boxes, as the backs of mouldings do. */
	const hollow = (f) => {
		const from = K.k.length, home = K.base.clone().invert(), v = new T.Vector3();
		bulk = [];
		f();
		const inside = bulk.map((q) => { const [a, b] = q.map((e) => e.applyMatrix4(home)); return new T.Box3().setFromPoints([a, b]).expandByScalar(-0.002); });
		let to = from;
		for (let i = from; i < K.k.length; i += 3) {
			const P = [0, 1, 2].map((e) => v.fromArray(K.p, (i + e) * 3).applyMatrix4(home).clone());
			if (inside.some((b) => P.every((p) => b.containsPoint(p)))) continue;
			for (let e = 0; e < 9; e++) for (const list of [K.p, K.n, K.c, K.q]) list[to * 3 + e] = list[i * 3 + e];
			for (let e = 0; e < 3; e++) K.k[to + e] = K.k[i + e];
			to += 3;
		}
		for (const list of [K.p, K.n, K.c, K.q]) list.length = to * 3;
		K.k.length = to;
	};
	/** A flat piece of paper or board that is seen from the front only. */
	const leaf = (c, x, y, z, w, h, o = {}) => K.add(new T.PlaneGeometry(w, h), c, { p: [x, y, z], ...o });
	const disc = (c, x, y, z, r, o = {}) => K.add(new T.CircleGeometry(r, 18), c, { p: [x, y, z], ...o });
	/** A character standing off a wall like `letter`, but with plain edges, for the many small ones. */
	const cut = (c, size, t, color, p, wide = 1) => STROKES[c].forEach((d) => {
		const s = new T.Shape(), n = d.match(/[MLQCZ]|-?\d+/g), v = (i) => +n[i];
		for (let i = 0; i < n.length; ) {
			const q = n[i++];
			if (q === 'M') { s.moveTo(v(i), v(i + 1)); i += 2; } else if (q === 'L') { s.lineTo(v(i), v(i + 1)); i += 2; } else if (q === 'Q') { s.quadraticCurveTo(v(i), v(i + 1), v(i + 2), v(i + 3)); i += 4; } else if (q === 'C') { s.bezierCurveTo(v(i), v(i + 1), v(i + 2), v(i + 3), v(i + 4), v(i + 5)); i += 6; }
		}
		const q = size / 1024;
		// (nothing of its back, which nobody sees)
		const g = new T.ExtrudeGeometry(s, { depth: t / q, bevelEnabled: true, bevelSize: 13, bevelThickness: 1, bevelSegments: 1, curveSegments: 1 }), P = g.attributes.position.array, N = g.attributes.normal.array, U = g.attributes.uv.array, keep = [];
		for (let i = 0; i < P.length; i += 9) if (P[i + 2] + P[i + 5] + P[i + 8] > 0.5) keep.push(i / 3, i / 3 + 1, i / 3 + 2);
		const some = (a, n) => new T.Float32BufferAttribute(keep.flatMap((i) => [...a.slice(i * n, i * n + n)]), n), h = new T.BufferGeometry();
		h.setAttribute('position', some(P, 3)); h.setAttribute('normal', some(N, 3)); h.setAttribute('uv', some(U, 2));
		K.add(h.translate(-512, -388, -t / q / 2), color, { p, s: [q * wide, q, q] });
	});
	/** A window from x0 to x1 and y0 to y1 on the plane z: its frame, its glass, and bars at the heights `ys` and widths `xs`. */
	const pane = (x0, x1, y0, y1, z, frame, glass = '#3d5964', xs = [], ys = [], t = 0.06, m = 4) => {
		fill(glass, x0 + 0.02, x1 - 0.02, y0 + 0.025, y1 - 0.025, z - 0.03, z, m);
		[[x0, x0 + t], [x1 - t, x1], ...xs.map((q) => [q - t / 2, q + t / 2])].forEach(([a, b]) => fill(frame, a, b, y0, y1, z, z + 0.07));
		[[y0, y0 + t], [y1 - t, y1], ...ys.map((q) => [q - t / 2, q + t / 2])].forEach(([a, b]) => fill(frame, x0 + 0.01, x1 - 0.01, a, b, z - 0.02, z + 0.05));
	};
	/** A roller shutter from its box down to y0. */
	const shutter = (x0, x1, y0, y1, z, c = '#b9bfc1') => { for (let q = y0; q < y1 - 0.03; q += 0.11) K.add(CY(0.06, 0.06, x1 - x0, 5), c, { p: [(x0 + x1) / 2, q + 0.055, z], r: [0, 0, half] }); fill('#8d9496', x0, x1, y0 - 0.05, y0 + 0.01, z - 0.05, z + 0.08); };
	const gasBottle = (x, y, z, c = '#9aa3b0') => { K.add(LA([[0, 0], [0.17, 0], [0.18, 0.06], [0.18, 0.66], [0.12, 0.78], [0.05, 0.82], [0, 0.82]], 14), c, { p: [x, y, z] }).add(CY(0.12, 0.12, 0.16, 12, true), c, { p: [x, y + 0.88, z] }).add(CY(0.03, 0.03, 0.14, 6), BRASS, { p: [x, y + 0.86, z] }).add(TUBE([[x, y + 0.9, z], [x + 0.2, y + 0.95, z - 0.1], [x + 0.24, y + 0.4, z - 0.28]], 0.02, 8, 4), '#e0752c'); };
	/** A shallow slope of corrugated iron from (z0, y0) down to (z1, y1). */
	const iron = (c, x0, x1, z0, y0, z1, y1) => { const L = Math.hypot(z1 - z0, y1 - y0); K.add(BX(x1 - x0, 0.06, L), c, { p: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], r: [Math.atan2(y0 - y1, z1 - z0), 0, 0], m: 7 }); };

	// ── the soup dumpling house ─────────────────────────────────────────────
	/**
	 * Din Tai Fung, the old shop at 194 Xinyi Road, Section 2, Taipei: a narrow house of four floors faced with rough granite
	 * that is combed from top to bottom, two broad windows on each floor, red letters on the stone, and an arcade below.
	 * The yellow board belongs to the bookshop in its cellar, whose door is on the left of the arcade.
	 */
	const dumplings = (x, z, ry) => {
		const w = 6.8, d = 6.8, f = d / 2, G = 3.1, H = 12.5, y = site(x, z, ry, w, d),
			DARK = '#3b3a3b', SMOOTH = '#8f8b86', RED = '#c8161f', X = w / 2, zb = f - 2.3;
		hollow(() => {
		/** Blocks of granite in two courses, each combed by hand, no two alike. */
		const combed = (x0, x1, y0, y1, n) => {
			fill('#6f6b67', x0, x1, y0, y1, f - 0.5, f - 0.02);
			for (let r = 0; r < 2; r++) {
				const a = mix(y0, y1, r / 2) + 0.02, b = mix(y0, y1, (r + 1) / 2) - 0.02, shift = n > 1 ? (r ? 0.5 : 0) : 0;
				for (let i = -shift; i < n; i++) {
					const p = Math.max(x0, x0 + ((x1 - x0) * i) / n) + 0.015, q = Math.min(x1, x0 + ((x1 - x0) * (i + 1)) / n) - 0.015, s = rnd(i * 7.7 + y0 * 3 + r), k = Math.max(4, Math.round((q - p) * 11));
					if (q - p < 0.1) continue;
					// (its sides fall straight back to the wall; the grooves are flat-sided, as a chisel leaves them)
					const g = cloth(k + 2, 3, (u, v) => { const i = Math.round(u * (k + 2)), j = Math.round(v * 3), rim = i === 0 || i === k + 2 || j === 0 || j === 3; return [mix(p, q, Math.min(1, Math.max(0, (i - 1) / k))), mix(b, a, [0, 0.03, 0.97, 1][j]), f - 0.03 + (rim ? 0 : 0.06 + s * 0.045 + (i % 2) * 0.035 + rnd(i * 3.7 + s * 50) * 0.02)]; }, q - p, b - a).toNonIndexed();
					g.computeVertexNormals(); K.add(g, ['#a8a7a4', '#9e9d9b', '#b1b0ac'][Math.floor(s * 3)]);
				}
			}
		};
		// the body, a step behind the stone; the shop below is further back
		fill('#b5b1a8', -X, X, G, H - 0.62, -f, f - 0.48, 12);
		fill('#aaa69e', -X, X, 0, G, -f, zb - 0.9, 12);
		const bands = [[G, 4.65], [5.8, 7.15], [8.3, 9.65], [10.8, H]], open = [[4.65, 5.8], [7.15, 8.3], [9.65, 10.8]];
		bands.forEach(([a, b]) => combed(-X, X, a, b, 7));
		open.forEach(([a, b], i) => {
			combed(-X, -2.8, a, b, 1); combed(3.12, X, a, b, 1);
			fill(SMOOTH, -0.22, 0.55, a, b, f - 0.5, f - 0.14, 13); fill(SMOOTH, -2.8, -2.5, a, b, f - 0.5, f - 0.2, 13);
			fill('#4d4b49', -2.85, 3.17, a - 0.05, a + 0.025, f - 0.46, f + 0.13); fill('#77736e', -2.8, 3.12, b - 0.06, b, f - 0.5, f - 0.12);
			// on the left the narrow light comes first, on the right last
			[[-2.5, -0.22, -1.85], [0.55, 3.12, 2.45]].forEach(([p, q, m]) => {
				if (i < 2) {
					pane(p, q, a, b - 0.06, f - 0.4, '#d4d6d4', '#59676c', [m], [], 0.07);
					// the round lamps and the framed paintings of the dining rooms
					disc('#fff0c2', m < 0 ? -0.75 : 1.05, a + 0.66, f - 0.38, 0.19, { m: 6 }); leaf('#e8dfca', m < 0 ? -1.4 : 1.75, a + 0.64, f - 0.38, 0.44, 0.6); leaf('#6f7a6a', m < 0 ? -1.4 : 1.75, a + 0.6, f - 0.36, 0.3, 0.34);
				} else { fill('#55585a', p, q, a, b - 0.06, f - 0.46, f - 0.4); for (let h = a + 0.08; h < b - 0.1; h += 0.1) K.add(BX(q - p, 0.03, 0.1), '#a9adae', { p: [(p + q) / 2, h, f - 0.35], r: [0.6, 0, 0] }); fill('#8d9294', m - 0.03, m + 0.03, a, b - 0.06, f - 0.4, f - 0.27); }
			});
		});
		// the name, solid and red, over the arcade with its sound written below, and once more at the top
		[...'鼎泰豐'].forEach((c, i) => {
			const q = -0.68 + i * 1.2;
			cut(c, 0.72, 0.1, '#e02430', [q, 4.02, f + 0.2]); cut(c, 0.95, 0.1, '#e02430', [-0.95 + i * 1.35, 11.7, f + 0.2]);
			sign(['dinName', 'taiName', 'fungName'][i], 0.92, 0.207, [q + 0.05, 3.42, f + 0.2]);
		});
		// the red blade on the right edge, the yellow one of the bookshop down the left
		fill(RED, X - 0.3, X + 0.06, 9.3, 12.3, f + 0.14, f + 1.16); [-1, 1].forEach((s) => { sign('din', 0.98, 2.7, [X - 0.12 + s * 0.215, 10.8, f + 0.65], [0, s * half, 0], 6); }); fill('#8f1017', X - 0.34, X + 0.1, 12.3, 12.38, f + 0.1, f + 1.2);
		fill('#c79a14', -X - 0.1, -X + 0.24, 4.3, 11.9, f + 0.14, f + 1.08); [-1, 1].forEach((s) => sign('kingstone', 7.4, 0.88, [-X + 0.07 + s * 0.2, 8.1, f + 0.61], [0, s * half, -half], 6));
		[[X - 0.12, 9.6], [X - 0.12, 12], [-X + 0.07, 4.8], [-X + 0.07, 8], [-X + 0.07, 11.4]].forEach(([a, b]) => fill('#4a4d50', a - 0.05, a + 0.05, b - 0.05, b + 0.05, f - 0.1, f + 0.16));
		// the edge of the stone: a steel line, then black granite sloping in to a white ceiling with eight round lamps
		fill('#d7d9d8', -X, X, G - 0.05, G + 0.01, f - 0.1, f + 0.15, 0, 1);
		K.add(cloth(1, 1, (u, v) => [mix(-X, X, u), mix(G - 0.05, 2.68, v), mix(f + 0.12, f - 0.5, v)], w, 0.7), DARK, { m: 13 });
		for (let i = 1; i < 6; i++) K.add(BX(0.025, 0.73, 0.02), '#aaa9a6', { p: [-X + (i * w) / 6, 2.875, f - 0.17], r: [0.98, 0, 0] });
		fill('#f7f6f2', -X + 0.2, X - 0.2, 2.84, G, zb, f - 0.5); fill(DARK, -X, X, 2.68, 2.86, f - 0.56, f - 0.46);
		[-2, -0.68, 0.68, 2].forEach((q) => [zb + 0.55, zb + 1.3].forEach((b) => K.add(CY(0.32, 0.32, 0.05, 16), '#a9b0b2', { p: [q, 2.83, b], k: 1 }).add(CY(0.26, 0.26, 0.05, 16), '#fdf6df', { p: [q, 2.81, b], m: 6 })));
		// the piers of polished granite with pale joints, and the floor
		[-1, 1].forEach((s) => { const a = s < 0 ? -X : X - 0.62, b = a + 0.62; fill('#73716f', a, b, 0, G - 0.06, f - 0.68, f + 0.02, 13); [0.75, 1.5, 2.25].forEach((h) => fill('#c4c3bf', a - 0.015, b + 0.015, h, h + 0.025, f - 0.695, f + 0.035)); });
		fill('#c9c8c3', -X + 0.2, X - 0.2, 0, 0.14, zb - 0.9, f + 0.12, 14);
		// left: the door of the bookshop under its brown board; right: the neighbour's blue shutter
		fill('#5d5b58', -X, -X + 0.2, 0, G - 0.02, zb - 0.91, f - 0.66); fill('#5d5b58', X - 0.2, X, 0, G - 0.02, zb - 0.91, f - 0.66);
		put(-X + 0.2, 0, zb + 0.75, half, () => {
			fill('#33201c', -0.8, 0.8, 2.12, 2.8, 0, 0.08); sign('kingstoneDoor', 1.56, 0.42, [0, 2.46, 0.11]);
			fill('#17191a', -0.72, 0.72, 0.14, 2.1, 0, 0.03); [-0.78, 0.7].forEach((q) => fill('#b5622c', q, q + 0.1, 0.14, 2.12, 0, 0.12, 2));
			for (let i = -6; i <= 6; i++) [1, -1].forEach((s) => K.add(BX(0.015, 2, 0.015), '#7f8688', { p: [i * 0.1, 1.12, 0.05 + s * 0.012], r: [0, 0, s * 0.12] }));
		});
		put(X - 0.2, 0, zb + 0.75, -half, () => { shutter(-0.62, 0.62, 0.2, 2, 0.04, '#2f5d86'); fill('#5b2b2c', -0.8, 0.8, 2.16, 2.76, 0, 0.08); sign('dinRed', 1.3, 0.455, [0, 2.45, 0.11]); fill('#e9e8e4', -0.8, -0.66, 0.14, 2.1, 0, 0.08); });
		// the back wall of the arcade: steel frames, black granite, and what is behind them
		fill(DARK, -X + 0.2, X - 0.2, 2.62, G - 0.02, zb - 0.9, zb, 13); fill('#b4babb', -2.95, 2.95, 2.42, 2.62, zb - 0.3, zb + 0.05, 0, 1);
		[[-3.2, -2.75], [-0.06, 0.32], [2.82, 3.2]].forEach(([a, b]) => fill(DARK, a, b, 0.14, 2.62, zb - 0.9, zb - 0.01, 13));
		fill('#fff1cf', -2.75, 2.82, 0.14, 2.6, zb - 0.94, zb - 0.86, 6);
		// (the counter, its till, and tins of tea on the shelves behind)
		for (let r = 0; r < 4; r++) { fill('#a8713f', -2.7, -1.4, 1.05 + r * 0.36, 1.09 + r * 0.36, zb - 0.86, zb - 0.62); for (let i = 0; i < 7; i++) fill(['#b3261f', '#f3efe4', '#c99a3c', '#7b3b28'][(i * 3 + r) % 4], -2.64 + i * 0.18, -2.52 + i * 0.18, 1.09 + r * 0.36, 1.29 + r * 0.36, zb - 0.82, zb - 0.68); }
		fill('#c99866', -2.7, -2.1, 0.14, 1.08, zb - 0.55, zb - 0.12, 2); fill('#e9e4d8', -2.74, -2.06, 1.08, 1.13, zb - 0.6, zb - 0.08); fill(RED, -2.6, -2.2, 0.55, 0.85, zb - 0.12, zb - 0.09); K.add(BX(0.34, 0.26, 0.04), '#23282b', { p: [-2.4, 1.32, zb - 0.32], r: [-0.25, 0, 0] });
		fill('#7a1016', -2.72, -2.3, 1.95, 2.3, zb - 0.06, zb + 0.02); leaf('#ff6a4d', -2.51, 2.08, zb + 0.03, 0.3, 0.12, { m: 6 });
		// the glass beside it with the menu on it, dish by dish
		fill('#b4babb', -1.36, -1.28, 0.14, 2.42, zb - 0.1, zb + 0.06, 0, 1); pane(-1.28, -0.06, 0.2, 2.42, zb - 0.04, '#c3c9ca', '#7fa2a5', [], [1.02], 0.05);
		leaf('#fbfaf6', -0.67, 1.6, zb + 0.05, 1.06, 0.74); leaf(RED, -0.67, 1.93, zb + 0.06, 1.06, 0.06);
		for (let r = 0; r < 4; r++) for (let i = 0; i < 8; i++) leaf(['#d9a55c', '#8a4a22', '#6f9d45', '#c9632b', '#e8d8a8'][(i * 2 + r * 3) % 5], -1.11 + i * 0.126, 1.82 - r * 0.15, zb + 0.06, 0.085, 0.075).add(new T.PlaneGeometry(0.08, 0.016), '#8b8b88', { p: [-1.11 + i * 0.126, 1.765 - r * 0.15, zb + 0.06] });
		// the red lamp box on the pier between
		fill(RED, -0.05, 0.31, 1.52, 2.5, zb, zb + 0.24); sign('din', 0.34, 0.93, [0.13, 2.01, zb + 0.255], [0, 0, 0], 6); [-1, 1].forEach((s) => sign('din', 0.22, 0.93, [0.13 + s * 0.195, 2.01, zb + 0.12], [0, s * half, 0], 6));
		// the kitchen: a granite sill, towers of steamers in the steam, the shutter half down
		fill('#4c4b4a', 0.32, 2.1, 0.14, 1.06, zb - 0.6, zb, 13); fill('#b4babb', 0.32, 2.1, 1.06, 1.11, zb - 0.6, zb + 0.05, 0, 1);
		[[0.56, 3], [1.02, 4], [1.88, 3]].forEach(([q, n]) => { for (let i = 0; i < n; i++) K.add(CY(0.2, 0.2, 0.17, 14, true), i % 2 ? '#d9b27a' : '#cfa468', { p: [q, 1.2 + i * 0.18, zb - 0.36], m: 7 }).add(CY(0.21, 0.21, 0.03, 14), '#a87c46', { p: [q, 1.285 + i * 0.18, zb - 0.36] }); }); steamers(1.46, 1.11, zb - 0.28, 1, 0.21, false); [[-0.09, 0.03], [0.09, 0.03]].forEach(([a, b]) => dumpling(1.46 + a, 1.28, zb - 0.28 + b, 0.38));
		shutter(0.34, 2.08, 1.9, 2.42, zb - 0.06); sign('dinRed', 0.86, 0.3, [1.2, 1.73, zb - 0.02]);
		[0.32, 2.05].forEach((q) => fill('#b4babb', q, q + 0.05, 1.06, 2.42, zb - 0.1, zb + 0.03, 0, 1));
		// the way to the stairs, with the long banner in it
		fill('#2a2b2c', 2.1, 2.82, 0.14, 2.42, zb - 0.5, zb - 0.1); for (let i = 0; i < 4; i++) fill('#54585a', 2.14, 2.78, 2.1 + i * 0.07, 2.13 + i * 0.07, zb - 0.1, zb - 0.06);
		leaf('#f6f2e8', 2.46, 1.24, zb - 0.07, 0.54, 1.6); K.add(new T.TorusGeometry(0.2, 0.025, 5, 22), '#d6ad72', { p: [2.46, 1.72, zb - 0.06] }); for (let i = 0; i < 7; i++) leaf('#b9b5aa', 2.46, 1.32 - i * 0.08, zb - 0.06, 0.34 - (i % 3) * 0.05, 0.02); sign('dinRed', 0.4, 0.14, [2.46, 1.46, zb - 0.055]);
		sign('no194', 0.22, 0.12, [-2.98, 1.5, zb + 0.01]); fill('#dfe3e2', -3.08, -2.88, 1.16, 1.4, zb - 0.02, zb + 0.07); leaf('#2f6fae', -2.98, 1.7, zb + 0.01, 0.18, 0.2);
		// a poster and a number box on the left pier, the crates of the morning's delivery, stools in a pile
		leaf(RED, -X + 0.3, 1.5, f + 0.045, 0.42, 0.74); for (let r = 0; r < 4; r++) for (let i = 0; i < 4; i++) leaf(['#f0c878', '#d98a4a', '#f3efe4'][(i + r) % 3], -X + 0.16 + i * 0.093, 1.64 - r * 0.1, f + 0.055, 0.075, 0.075);
		[['#2f58a8', 4], ['#2f58a8', 3], ['#3f9a55', 2]].forEach(([c, n], j) => { for (let i = 0; i < n; i++) { const q = 2.38 - j * 0.02, b = f - 1.42 + j * 0.42, h = 0.14 + i * 0.27; fill(i === n - 1 && j === 1 ? '#7a4a2e' : c, q - 0.3, q + 0.3, h, h + 0.22, b - 0.19, b + 0.19); fill(c, q - 0.32, q + 0.32, h + 0.2, h + 0.26, b - 0.21, b + 0.21); [-0.15, 0, 0.15].forEach((e) => fill('#1f3f7e', q - 0.325, q - 0.3, h + 0.04, h + 0.17, b + e - 0.04, b + e + 0.04)); } });
		[0, 0.09, 0.18].forEach((h) => { K.add(CY(0.19, 0.19, 0.05, 16), '#d9a23c', { p: [-2.52, 0.68 + h, f - 0.4], m: 2 }); for (let i = 0; i < 4; i++) { const a = (i + 0.5) * half; K.add(CY(0.014, 0.018, 0.54, 5), '#25272a', { p: [-2.52 + Math.sin(a) * 0.18, 0.4 + h, f - 0.4 + Math.cos(a) * 0.18], r: [Math.cos(a) * -0.12, 0, Math.sin(a) * 0.12] }); } });
		// the little dumpling cook on his red drum, a steamer in his hand and one on his ear
		put(0.35, 0.14, f - 0.78, 0, () => {
			K.add(LA([[0, 0], [0.43, 0], [0.42, 0.06], [0.33, 0.43], [0.3, 0.46], [0, 0.46]], 28), RED).add(LA([[0.435, 0.03], [0.45, 0.05], [0.435, 0.08]], 28), '#8f1017');
			[-1, 0, 1].forEach((i) => sign('dinWhite' + (i + 2), 0.21, 0.22, [Math.sin(i * 0.56) * 0.4, 0.23, Math.cos(i * 0.56) * 0.4], [-0.22, i * 0.56, 0]));
			[-0.08, 0.08].forEach((q) => K.add(SP(0.07, 10, 7), '#1b1c1f', { p: [q, 0.5, 0.03], s: [0.9, 0.7, 1.3], k: 1 }));
			K.add(CY(0.15, 0.17, 0.1, 18), RED, { p: [0, 0.6, 0] }).add(CY(0.13, 0.155, 0.18, 18), '#fdfcf8', { p: [0, 0.74, 0] }).add(new T.TorusGeometry(0.12, 0.035, 6, 18), RED, { p: [0, 0.83, 0], r: [half, 0, 0] });
			[-1, 1].forEach((s) => K.add(SP(0.045, 8, 6), RED, { p: [s * 0.05, 0.8, 0.14], s: [1.3, 0.8, 0.6] }).add(TUBE([[s * 0.12, 0.79, 0], [s * 0.24, 0.72, 0.04], [s * 0.3, 0.76, 0.1]], 0.045, 6, 6), '#fdfcf8'));
			[[-0.05, 0.74], [0.05, 0.74], [-0.05, 0.68], [0.05, 0.68]].forEach(([a, b]) => K.add(SP(0.016, 6, 4), RED, { p: [a, b, 0.152] }));
			K.add(CY(0.13, 0.13, 0.1, 18), '#e0c292', { p: [0.38, 0.8, 0.16], m: 7 }).add(CY(0.11, 0.11, 0.02, 16), '#fbf7ec', { p: [0.38, 0.85, 0.16] });
			// his head, pleated to the top
			const head = LA([[0, 0], [0.2, 0.02], [0.33, 0.12], [0.37, 0.25], [0.33, 0.4], [0.2, 0.53], [0.1, 0.62], [0.05, 0.68], [0, 0.69]], 32), P = head.attributes.position;
			for (let i = 0; i < P.count; i++) { const h = P.getY(i), a = Math.atan2(P.getX(i), P.getZ(i)), k = 1 + 0.09 * Math.max(0, (h - 0.36) / 0.3) * Math.sin(a * 9 + h * 6); P.setX(i, P.getX(i) * k); P.setZ(i, P.getZ(i) * k); }
			head.computeVertexNormals(); K.add(head, '#fdfcf8', { p: [0, 0.84, 0], k: 1 });
			[-1, 1].forEach((s) => K.add(SP(0.03, 8, 6), '#17181a', { p: [s * 0.13, 1.13, 0.34], s: [0.85, 1.25, 0.5] }).add(SP(0.035, 8, 5), '#f0a3a3', { p: [s * 0.21, 1.05, 0.296], s: [1, 0.7, 0.35] }));
			K.add(TUBE([[-0.1, 1.03, 0.352], [0, 0.985, 0.36], [0.1, 1.03, 0.352]], 0.01, 8, 4), '#17181a').add(TUBE([[-0.025, 1.08, 0.368], [0, 1.095, 0.373], [0.025, 1.08, 0.368]], 0.009, 5, 4), '#17181a').add(CY(0.1, 0.1, 0.1, 14), '#e0c292', { p: [0.24, 1.42, 0], r: [0, 0, -0.5], m: 7 });
		});
		// the top: parapets, a green waterproof floor, two water tanks, the head of the stairs under a tin roof
		fill('#8d8a85', -X - 0.06, X + 0.06, H, H + 0.14, f - 0.5, f + 0.16); fill('#7f9d8a', -X + 0.2, X - 0.2, H - 0.62, H - 0.56, -f + 0.2, f - 0.5);
		[-1, 1].forEach((s) => fill('#a19d95', s < 0 ? -X : X - 0.2, s < 0 ? -X + 0.2 : X, H - 0.62, H, -f, f - 0.5, 12)); fill('#a19d95', -X + 0.2, X - 0.2, H - 0.62, H, -f, -f + 0.2, 12);
		[-X, X - 0.24].forEach((q) => fill('#c1bdb4', q - 0.03, q + 0.27, H, H + 0.07, -f - 0.03, f - 0.5));
		put(1.6, 0, 0, 0, () => { tank(0.5, H - 0.58, -2.1); tank(-0.95, H - 0.58, -2.3); K.add(TUBE([[0.5, H - 0.3, -1.4], [0.5, H - 0.45, 0.9], [-3.6, H - 0.45, 0.9]], 0.04, 10, 5), '#c9cdcb'); });
		fill('#b9b4a9', -2.9, -0.5, H - 0.56, H + 1.35, -2.9, -0.7, 12); iron('#a9c6a4', -3.2, -0.3, -3.2, H + 1.62, -0.1, H + 1.34); fill('#5c6a70', -2.5, -1.7, H - 0.5, H + 0.95, -0.7, -0.64); pane(-1.4, -0.8, H + 0.2, H + 0.9, -0.66, '#c7ccc9'); fill('#b9b4a9', 1.9, 2.9, H - 0.56, H + 0.1, 1, 2, 12);
		// the party walls: tin against the rain above where the next houses end, small tiles and a few windows below
		put(0, 0, 0, half, () => { // the right side; its left is the front
			for (let i = 0; i < 6; i++) fill(['#93aaa2', '#9bb1a9', '#8ba299'][i % 3], -2.8 + i * 1, -1.82 + i * 1, 6.4 + (i % 2) * 0.03, H - 0.75, X, X + 0.05 + (i % 2) * 0.02, 7); fill('#7f8c86', -2.86, 3.22, 6.32, 6.4, X, X + 0.1);
			[3.9, 5.2].forEach((h) => pane(0.6, 1.5, h, h + 0.8, X + 0.04, '#d0d4d1', '#46626b', [1.05])); cooler(-0.9, 5, X, 0); cooler(2.3, 4.2, X, 0); K.add(TUBE([[2.95, 0.1, X + 0.09], [2.95, 12, X + 0.09]], 0.06, 2, 6), '#cfc9bb'); fill('#c3beb4', -1.8, 0.2, 0.3, 2.6, X, X + 0.03, 1); fill('#8d8a84', -3.38, 3.4 - 2.3, 0, 0.3, X, X + 0.07);
		});
		put(0, 0, 0, -half, () => { // the left side
			[[-1.6, 3.7], [-1.6, 6.1], [-1.6, 8.5], [1.9, 4.6], [1.9, 7]].forEach(([q, h], i) => { pane(q - 0.4, q + 0.4, h, h + 1, X + 0.04, '#d0d4d1', '#46626b', [q], i % 2 ? [h + 0.7] : []); fill('#8f8b85', q - 0.5, q + 0.5, h - 0.1, h, X, X + 0.16); });
			cooler(0.5, 6.3, X, 0); cooler(0.5, 8.7, X, 0); cooler(1.8, 10, X, 0); [-2.6, -0.5].forEach((q) => K.add(TUBE([[q, 0.1, X + 0.09], [q, 11.8, X + 0.09]], 0.06, 2, 6), '#cfc9bb')); fill('#c9c4b9', -0.3, 3.2, 9.6, 11.4, X, X + 0.025, 1); fill('#8d8a84', -1.1, 3.38, 0, 0.3, X, X + 0.07);
		});
		put(0, 0, 0, Math.PI, () => {
			[4.2, 6.8, 9.4].forEach((h, i) => { if (i < 2) cage(-1.9, h, f, 1.6, 1.1, [2, 3][i]); else pane(-2.6, -1.2, h - 0.5, h + 0.5, f + 0.04, '#d0d4d1', '#46626b', [-1.9]); if (i) cage(0.3, h, f, 1.3, 1.1, 1); else { pane(-0.3, 0.9, h - 0.5, h + 0.5, f + 0.04, '#d0d4d1', '#46626b', [0.3]); fill('#8f8b85', -0.4, 1, h - 0.6, h - 0.5, f, f + 0.16); } });
			// the hood of the kitchen and its duct up to the roof
			K.add(BX(0.9, 0.8, 0.7), STEEL, { p: [1.6, 2.5, f + 0.33], k: 1 }).add(TUBE([[1.6, 2.6, f + 0.35], [2.7, 2.7, f + 0.35]], 0.24, 4, 10), STEEL, { k: 1 }).add(BX(0.52, H - 1.9, 0.52), STEEL, { p: [2.7, H / 2 + 1.3, f + 0.3], k: 1 }).add(BX(0.7, 0.4, 0.7), '#8f979a', { p: [2.7, H + 0.5, f + 0.3] });
			[4, 6.4, 8.8, 11.2].forEach((h) => fill('#7b8387', 2.38, 3.02, h, h + 0.06, f, f + 0.6)); pipes(-3.1, f + 0.08, H - 0.8);
			pane(-1.2, -0.2, 0.1, 2.15, f + 0.03, '#8a9294', '#6f7d80', [], [1.1], 0.08, 0); fill('#c9c4b9', -2.9, -1.5, 0.05, 1.3, f, f + 0.03, 1); [0.35, 0.8].forEach((q) => gasBottle(q, 0.05, f + 0.3)); fill('#7d868a', -1.4, 0, 2.3, 2.36, f, f + 0.6);
		});
		});
		done();
		solids.box(x, z, ry, w, zb + f + 0.1, y - 4, y + G, 0, (zb - f + 0.1) / 2);
		[-1, 1].forEach((s) => { solids.box(x, z, ry, 0.64, 0.74, y - 3, y + G, s * (X - 0.31), f - 0.33); solids.box(x, z, ry, 0.34, 1.7, y - 3, y + G, s * (X - 0.15), zb + 0.8); });
		solids.box(x, z, ry, w + 0.1, d + 0.2, y + G - 0.45, y + H + 0.1, 0, 0.05);
		solids.box(x, z, ry, 0.4, 1.2, y + 9.2, y + 12.4, X - 0.1, f + 0.6); solids.box(x, z, ry, 0.4, 1.1, y + 4.2, y + 12, -X + 0.07, f + 0.6);
		solids.box(x, z, ry, 2.9, 3.1, y + H - 0.6, y + H + 1.7, -1.75, -1.65); solids.box(x, z, ry, 2.8, 1.5, y + H - 0.6, y + H + 1.8, 1.4, -2.2);
		solids.box(x, z, ry, 0.7, 1.3, y - 3, y + 1.35, 2.37, f - 1);
		const c = Math.cos(ry), s = Math.sin(ry), spot = (a, b) => [x + a * c + b * s, z - a * s + b * c];
		solids.round(...spot(0.35, f - 0.78), 0.5, y - 3, y + 1.75); solids.round(...spot(-2.52, f - 0.4), 0.26, y - 3, y + 1);
		solids.box(x, z, ry, 1.5, 0.75, y - 3, y + 3, -1.6, -f - 0.35); solids.box(x, z, ry, 0.9, 0.55, y - 3, y + 1.1, -0.58, -f - 0.3); solids.box(x, z, ry, 0.6, 0.65, y + 2, y + H + 0.7, -2.7, -f - 0.3);
	};

	// ── the braised pork rice shop ──────────────────────────────────────────
	/**
	 * Jin Feng, braised pork rice, 10 Roosevelt Road, Section 1, Taipei, by the Nanmen market: the corner of an old block of
	 * flats. A light box with green mountains runs round the corner over an iron canopy; below are red granite posts, white
	 * tiled rooms open to the street, glass cases between red turned rails, and the arcade of the avenue down the left side.
	 */
	const rice = (x, z, ry) => {
		const w = 8, d = 6.6, f = d / 2, X = w / 2, G = 3.35, F = 2.4, H = G + F * 3, y = site(x, z, ry, w, d),
			TILE = '#c9c4b7', POST = '#642a25', WHITE = '#eeece3', WOOD = '#7a3328', IN = -2.2, zf = f + 1.3, xl = -X - 1.1;
		hollow(() => {
		fill(TILE, -X, X, G, H, -f, f, 12);
		// floors, posts, the white tiled rooms
		fill('#8fac9b', -X, X, 0, 0.12, -f, f, 13); fill('#6d3b33', IN - 0.12, X, 0.02, 0.15, f - 0.24, f + 0.06, 13); fill('#6d3b33', IN - 0.12, IN + 0.1, 0.02, 0.15, -f, f - 0.24, 13);
		[[-X, f - 0.62], [-X, -0.5], [-X, -f]].forEach(([a, b]) => { fill(POST, a, a + 0.55, 0, G, b, b + 0.62, 13); fill('#3f1b18', a - 0.02, a + 0.57, 0, 0.3, b - 0.02, b + 0.64, 13); });
		[[IN - 0.15, 0.4], [0.5, 0.36], [2.75, 0.34], [X - 0.3, 0.3]].forEach(([a, b]) => fill(POST, a, a + b, 0, G, f - 0.36, f + 0.01, 13));
		[-0.55, -f + 0.02].forEach((b) => fill(POST, IN - 0.15, IN + 0.2, 0, G, b, b + 0.34, 13));
		fill('#d6d2c5', IN, X, 0, G, -f, -f + 0.16, 12); fill(WHITE, IN + 0.2, X - 0.16, 0.12, G - 0.32, -f + 0.16, -f + 0.2); fill('#d6d2c5', X - 0.16, X, 0, G, -f, f - 0.36, 12); fill(WHITE, X - 0.2, X - 0.16, 0.12, G - 0.32, -f + 0.2, f - 0.36);
		for (let i = 1; i < 9; i++) fill('#c9c6bb', IN + 0.2, X - 0.2, 0.12 + i * 0.32, 0.135 + i * 0.32, -f + 0.2, -f + 0.215); for (let i = 1; i < 18; i++) fill('#c9c6bb', IN + 0.2 + i * 0.32, IN + 0.215 + i * 0.32, 0.12, G - 0.32, -f + 0.2, -f + 0.215);
		fill('#3a3a3c', -X, IN - 0.14, G - 0.3, G, -f + 0.02, f - 0.3, 7); fill('#e9e6da', IN - 0.14, X - 0.02, G - 0.32, G, -f + 0.02, f - 0.02);
		[-1.8, 1.2].forEach((b) => { fill('#ffffff', -3.4, -2.9, G - 0.4, G - 0.34, b - 0.06, b + 0.06, 6); fill('#ffffff', -0.9, 0.5, G - 0.42, G - 0.36, b - 0.06, b + 0.06, 6); fill('#ffffff', 1.4, 2.8, G - 0.42, G - 0.36, b - 0.06, b + 0.06, 6); });
		// the lintel along the arcade: welcome in red, the number of the house, where to sit and where to take away
		put(IN - 0.15, 0, 0, -half, () => { // from here the street is to the front, the shop's front to the right
			fill('#26201f', -f + 0.3, f - 0.4, G - 0.72, G - 0.3, -0.14, 0); sign('jinDoor', 1.9, 0.38, [1.5, G - 0.51, 0.03]); sign('jinDoor', 1.9, 0.38, [-1.6, G - 0.51, 0.03]);
			fill('#d9d9d4', 0.42, 1.34, 2.16, 2.54, 0.02, 0.06); sign('jinTakeaway', 0.88, 0.34, [0.88, 2.35, 0.085]); fill('#d9d9d4', -2.1, -1.18, 2.16, 2.54, 0.02, 0.06); sign('jinSeats', 0.88, 0.34, [-1.64, 2.35, 0.085]);
		});
		// the long counter where one orders, a clock over it, slips and a red new year's paper
		fill(WOOD, IN + 0.25, IN + 0.75, 0.12, 1.12, -2.3, -0.7, 2); fill('#b9b2a4', IN + 0.2, IN + 0.85, 1.12, 1.18, -2.36, -0.64); fill('#e8e6df', IN + 0.35, IN + 0.65, 1.18, 1.42, -1.1, -0.86); for (let i = 0; i < 5; i++) K.add(CY(0.12, 0.09, 0.035, 12), '#f7f4ea', { p: [IN + 0.5, 1.2 + i * 0.037, -1.5] });
		fill('#5d3a22', -0.9, -0.62, 1.95, 2.55, -f + 0.2, -f + 0.3, 2); disc('#fbf8ee', -0.76, 2.36, -f + 0.315, 0.11); K.add(new T.TorusGeometry(0.12, 0.015, 5, 16), BRASS, { p: [-0.76, 2.36, -f + 0.31] });
		fill('#b3161b', -0.32, -0.08, 1.4, 2.4, -f + 0.2, -f + 0.23); for (let i = 0; i < 4; i++) fill('#f1c75a', -0.26, -0.14, 1.5 + i * 0.23, 1.62 + i * 0.23, -f + 0.23, -f + 0.25);
		[['#f0b5c4', 0.2, 2.1], ['#f4e27a', 0.55, 1.95], ['#dcebf2', 0.3, 1.65]].forEach(([c, a, b]) => fill(c, a, a + 0.24, b, b + 0.32, -f + 0.2, -f + 0.225));
		fill('#d9dcdc', 1.1, 3.3, 1.86, 2.62, -f + 0.2, -f + 0.3); sign('jinMenu', 2.1, 0.7, [2.2, 2.24, -f + 0.33], [0, 0, 0], 6);
		// tables with wooden tops, and round stools
		[[-1.05, -1.7], [1.15, -1.75], [2.75, -1.75]].forEach(([a, b], i) => {
			fill('#d2a667', a - 0.62, a + 0.62, 0.84, 0.9, b - 0.38, b + 0.38, 2); fill('#e6e8e6', a - 0.63, a + 0.63, 0.82, 0.86, b - 0.39, b + 0.39); [-1, 1].forEach((s) => { fill('#7d8588', a + s * 0.4 - 0.03, a + s * 0.4 + 0.03, 0.14, 0.82, b - 0.03, b + 0.03); fill('#7d8588', a + s * 0.4 - 0.04, a + s * 0.4 + 0.04, 0.12, 0.16, b - 0.28, b + 0.28); stool(a + s * 0.32, b + 0.62, '#c0392b', 0.12); });
			bowl(a - 0.3, 0.9, b, '#6b3216', 0.9); if (i) bowl(a + 0.12, 0.9, b + 0.1, '#d9e0b8', 0.8); K.add(CY(0.05, 0.05, 0.16, 8), '#d8322a', { p: [a + 0.45, 0.98, b - 0.2] }).add(CY(0.05, 0.05, 0.14, 8), '#2c2320', { p: [a + 0.32, 0.97, b - 0.25] });
		});
		// fans on the posts
		[[0.66, f - 0.5, 0.5], [2.9, f - 0.5, -0.5]].forEach(([a, b, r]) => put(a, 2.35, b, Math.PI + r, () => { fill('#9aa3a6', -0.03, 0.03, -0.03, 0.03, 0, 0.2); [0.1, 0.18, 0.26].forEach((q) => K.add(new T.TorusGeometry(q, 0.01, 4, 16), '#cdd5d6', { p: [0, 0, 0.26 - q * 0.2] })); for (let i = 0; i < 3; i++) K.add(SP(0.1, 8, 4), '#4f8fb0', { p: [Math.sin(i * 2.1) * 0.11, Math.cos(i * 2.1) * 0.11, 0.18], s: [1, 1, 0.12] }); K.add(CY(0.07, 0.07, 0.14, 10), '#7e8789', { p: [0, 0, 0.12], r: [half, 0, 0] }); }));
		// two glass cases on striped stands, their red turned rails stacked with dishes
		const stall = (a, food) => put(a, 0.12, f - 0.28, 0, () => {
			fill('#8b7a66', -0.55, 0.55, 0, 0.82, -0.3, 0.26); for (let i = 0; i < 8; i++) fill(i % 2 ? '#e7dcc6' : '#93402f', -0.55 + i * 0.1375, -0.4275 + i * 0.1375, 0.04, 0.8, 0.26, 0.3);
			K.add(EX([[-0.68, -0.4], [0.68, -0.4], [0.68, 0.24], [0.48, 0.46], [-0.48, 0.46], [-0.68, 0.24]], 0.07), '#c3caca', { p: [0, 0.89, 0], r: [half, 0, 0], k: 1 });
			// (the case itself: only the edges of the panes are seen)
			const e = [[-0.64, -0.3], [-0.64, 0.22], [-0.45, 0.42], [0.45, 0.42], [0.64, 0.22], [0.64, -0.3]]; [0.9, 1.4].forEach((h) => K.add(TUBE(e.map(([p, q]) => [p, h, q]), 0.012, 14, 4), '#dfe8e8')); e.forEach(([p, q]) => K.add(CY(0.012, 0.012, 0.5, 4), '#dfe8e8', { p: [p, 1.15, q] }));
			// the pot of pork, a tray of eggs and tofu, plates
			K.add(LA([[0.24, 0], [0.31, 0.14], [0.33, 0.15], [0.3, 0.12], [0, 0.11]], 20), '#e8e6de', { p: [-0.22, 0.89, 0.06] }).add(CY(0.29, 0.29, 0.02, 18), food, { p: [-0.22, 1.01, 0.06] }); for (let i = 0; i < 9; i++) K.add(BX(0.07, 0.04, 0.05), i % 3 ? '#9a5a2c' : '#d8a45e', { p: [-0.22 + Math.sin(i * 2.4) * 0.05 * Math.sqrt(i * 3), 1.025, 0.06 + Math.cos(i * 2.4) * 0.05 * Math.sqrt(i * 3)], r: [0, i, 0] });
			K.add(CY(0.22, 0.18, 0.06, 18), '#dfe4e4', { p: [0.33, 0.92, 0.06] }); for (let i = 0; i < 6; i++) K.add(SP(0.055, 7, 5), '#9c5a2c', { p: [0.33 + Math.sin(i * 1.05) * 0.12, 0.98, 0.06 + Math.cos(i * 1.05) * 0.12], s: [1, 0.9, 1.2] });
			[-0.42, 0.42].forEach((q) => { K.add(LA([[0, 0], [0.045, 0], [0.045, 0.3], [0.06, 0.33], [0.035, 0.38], [0.055, 0.5], [0.035, 0.62], [0.045, 0.66], [0.045, 0.98], [0.055, 1], [0.02, 1.06], [0.045, 1.12], [0, 1.18]], 8), '#b3241f', { p: [q, 0.89, -0.22] }); [0.52, 0.72, 0.92].forEach((h, i) => K.add(CY(0.13, 0.07, 0.035, 12), '#f4f1e8', { p: [q + (i % 2 ? 0.14 : -0.14), 0.89 + h, -0.18] })); });
			[0.72, 1.02].forEach((h) => K.add(CY(0.03, 0.03, 0.84, 6), '#b3241f', { p: [0, 0.89 + h, -0.22], r: [0, 0, half] })); [-0.25, 0, 0.25].forEach((q) => K.add(LA([[0.02, 0], [0.03, 0.06], [0.015, 0.15], [0.03, 0.24], [0.02, 0.3]], 6), '#b3241f', { p: [q, 1.61, -0.22] }));
			for (let i = 0; i < 5; i++) K.add(CY(0.12, 0.06, 0.05, 12), '#f4f1e8', { p: [0.02, 0.93 + i * 0.05, -0.24] });
		});
		stall(-1.18, '#5a2a12'); stall(0.18 - 0.02, '#7b3a1a');
		// gas, the blue bin and a red bucket at their side
		gasBottle(-1.95, 0.12, f + 0.24); gasBottle(3.4, 0.12, f + 0.24); gasBottle(3.4, 0.12, f - 0.22, '#8f9c96');
		// the kitchen: steel from wall to wall, a hood, two pots, a tub, and steam
		fill('#aeb5b6', 0.92, 2.72, 0.12, 0.98, f - 0.72, f - 0.1, 0, 1); fill('#d5dada', 0.86, 2.75, 0.98, 1.04, f - 0.78, f - 0.02, 0, 1); [1.5, 2.1].forEach((q) => fill('#8f9799', q, q + 0.02, 0.2, 0.92, f - 0.1, f - 0.08));
		pot(1.3, 1.04, f - 0.42, 0.24, 0.42, '#c9a877'); pot(2.0, 1.04, f - 0.42, 0.26, 0.36, '#6e2c14'); K.add(CY(0.24, 0.17, 0.16, 18), '#dfe4e5', { p: [2.5, 1.12, f - 0.36], k: 1 });
		fill('#9da5a7', 0.92, 2.7, 2.2, 2.62, f - 0.95, f - 0.3, 0, 1); fill('#858d90', 1.5, 2, 2.62, G - 0.3, f - 0.9, f - 0.5, 0, 1); for (let i = 0; i < 5; i++) K.add(CY(0.006, 0.006, 0.36, 4), '#d5dada', { p: [1.1 + i * 0.3, 2.06, f - 0.32] }).add(CY(0.07, 0.04, 0.06, 10), STEEL, { p: [1.1 + i * 0.3, 1.88, f - 0.32], k: 1 });
		shutter(0.88, 2.74, 2.72, G - 0.02, f - 0.16, '#8d6f5c'); fill('#c0392b', 2.86, 3.02, 0.12, 0.5, f + 0.06, f + 0.3);
		fill('#e0552b', 1.5, 2.1, 0.02, 0.32, f + 0.1, f + 0.5); fill('#a83a18', 1.55, 2.05, 0.3, 0.335, f + 0.15, f + 0.45); K.add(CY(0.2, 0.16, 0.5, 14), '#aab4b7', { p: [-2.35, 0.3, f + 0.36] }).add(CY(0.21, 0.21, 0.05, 14), '#3fb0b5', { p: [-2.35, 0.57, f + 0.36] }).add(CY(0.205, 0.205, 0.1, 14), '#f0a9b6', { p: [-2.35, 0.48, f + 0.36] });
		sign('no10', 0.3, 0.165, [0.68, 1.9, f + 0.03]); sign('no10', 0.3, 0.165, [-X + 0.27, 2.1, f + 0.03]); fill('#f0d23c', 0.56, 0.8, 1.3, 1.65, f + 0.01, f + 0.03);
		// the board of prices over the stalls, and lamps with enamel shades
		fill('#5d6266', -3.42, -0.02, 2.36, 3.3, f - 0.02, f + 0.12); sign('jinMenu', 3.32, 0.87, [-1.72, 2.83, f + 0.16], [0, 0, 0], 6);
		[-2.6, -0.9, 1.5].forEach((q) => K.add(CY(0.012, 0.012, 0.42, 4), '#2a2a2a', { p: [q, 2.98, f + 0.75] }).add(LA([[0.04, 0.14], [0.06, 0.08], [0.22, 0], [0.2, -0.02], [0, 0.02]], 16), '#e8e6df', { p: [q, 2.7, f + 0.75] }).add(SP(0.07, 10, 7), '#fff1b8', { p: [q, 2.66, f + 0.75], m: 6 }));
		// the canopy: rusty iron on a frame, and the light box round its edge
		iron('#59605c', xl + 0.03, X, f, 3.98, zf - 0.1, 3.72); K.add(BX(1.1, 0.06, 3.8), '#525955', { p: [-X - 0.55, 3.82, f - 1.93], r: [0, 0, 0.2], m: 7 });
		for (let i = 0; i < 9; i++) fill('#6a6f70', xl + 0.2 + i * 1.12, xl + 0.26 + i * 1.12, 3.14, 3.2, i ? f - 0.02 : f - 0.02, zf - 0.1); [0.45, 0.9].forEach((q) => fill('#6a6f70', xl + 0.1, X, 3.2, 3.26, f + q, f + q + 0.06)); fill('#6a6f70', xl + 0.6, xl + 0.66, 3.2, 3.26, 0, f);
		[-1.4, 1.6].forEach((q) => fill('#ffffff', q - 0.6, q + 0.6, 3.05, 3.11, f + 0.32, f + 0.42, 6));
		fill('#3d4346', xl, X + 0.02, 3.08, 4.02, zf - 0.12, zf + 0.12); fill('#3d4346', xl, xl + 0.24, 3.08, 4.02, -0.6, zf - 0.12); fill('#6b7376', xl - 0.03, X + 0.05, 4.02, 4.07, zf - 0.14, zf + 0.15); fill('#6b7376', xl - 0.03, xl + 0.27, 4.02, 4.07, -0.63, zf - 0.14);
		sign('jinBox', 5.18, 0.9, [xl + 2.6, 3.55, zf + 0.16], [0, 0, 0], 6); sign('jinBoxEnd', 3.9, 0.9, [xl + 7.15, 3.55, zf + 0.16], [0, 0, 0], 6); sign('jinBox', 5.12, 0.9, [xl - 0.04, 3.55, zf - 2.5], [0, -half, 0], 6);
		// the red box over the corner, on a frame of angle iron
		fill('#7e1022', -X - 1.62, -X - 0.12, 4.35, 6.08, f - 0.42, f - 0.12); [0, Math.PI].forEach((r) => sign('jinBlade', 1.46, 1.68, [-X - 0.87, 5.215, f - 0.27 + (r ? -0.19 : 0.19)], [0, r, 0], 6)); [4.6, 5.2, 5.8].forEach((h) => fill('#33383a', -X - 0.14, -X + 0.04, h, h + 0.05, f - 0.3, f - 0.24)); fill('#33383a', -X - 1.66, -X + 0.04, 6.08, 6.13, f - 0.45, f - 0.09);
		// a rain pipe with yellow and black stripes against the cars
		K.add(TUBE([[xl + 0.24, 3.7, f + 0.5], [xl + 0.5, 3.1, f + 0.35], [-X - 0.14, 2.9, f - 0.14], [-X - 0.12, 0.05, f - 0.14]], 0.07, 16, 7), '#a5acab'); for (let i = 0; i < 6; i++) K.add(CY(0.085, 0.085, 0.2, 8), i % 2 ? '#26282a' : '#f2c21f', { p: [-X - 0.12, 0.4 + i * 0.2, f - 0.14] });
		// the flats above: brown window frames, cages, machines, and the wires nobody took away
		const flat = (q, h, wall, a = 1.5, b = 1.05) => { pane(q - a / 2, q + a / 2, h, h + b, wall + 0.05, '#5f4a3d', '#48636b', [q], [], 0.06); fill('#a8a396', q - a / 2 - 0.1, q + a / 2 + 0.1, h - 0.1, h, wall, wall + 0.2); };
		for (let j = 0; j < 3; j++) {
			const h = G + F * j + 0.95;
			fill('#b5afa1', -X - 0.03, X + 0.03, G + F * j - 0.02, G + F * j + 0.14, -f - 0.03, f + 0.03);
			if (j === 0) { flat(-2.35, h + 0.05, f, 1.7); flat(0.3, h + 0.05, f, 1.3); flat(2.75, h + 0.05, f, 1.5); }
			if (j === 1) { cage(-2.35, h + 0.45, f, 1.7, 1.15, 1); flat(0.3, h, f, 1.7); cage(2.75, h + 0.45, f, 1.5, 1.15, 2); }
			if (j === 2) { flat(-2.35, h, f, 1.7); cage(0.3, h + 0.45, f, 1.7, 1.15, 3); flat(2.75, h, f, 1.5); }
			fill(j === 1 ? '#d9b9a0' : '#bdb7a9', -1.2, -0.85, h - 0.75, h + 1.25, f, f + 0.12, 12);
			put(0, 0, 0, -half, () => { flat(-1.6, h, X, 1.4); if (j === 1) cage(1.2, h + 0.45, X, 1.4, 1.1, 1); else flat(1.2, h, X, 1.4); if (j < 2) cooler(-0.2, h + 0.1, X, 0); });
			put(0, 0, 0, half, () => { if (j) flat(1.3, h, X, 1.1, 0.9); fill('#a9a497', -2.9, 0.1, G + F * j + 0.3, G + F * j + 1.9 - j * 0.5, X, X + 0.02 + j * 0.01, 1); if (j < 2) cooler(-1.3, h + 0.5, X, 0); });
			put(0, 0, 0, Math.PI, () => { cage(-2.3, h + 0.45, f, 1.5, 1.1, 1 + (j % 3)); if (j < 2) cage(0.4, h + 0.45, f, 1.4, 1.1, 1 + ((j + 1) % 3)); else flat(0.4, h, f, 1.4); if (j) cooler(2.2, h + 0.3, f, 0); });
		}
		K.add(TUBE([[-X, 6.5, f + 0.1], [-1, 5.7, f + 0.16], [X, 6.2, f + 0.1]], 0.02, 14, 4), '#33383a').add(TUBE([[-X - 0.2, 6.1, f - 0.2], [-2, 8.3, f + 0.12], [X, 8.5, f + 0.08]], 0.02, 14, 4), '#33383a'); cooler(1.47, 5.05, f, 0); cooler(-0.93, 4.8, f + 0.13, 0);
		put(0, 0, 0, half, () => { K.add(TUBE([[2.9, 0.1, X + 0.09], [2.9, H, X + 0.09]], 0.06, 2, 6), '#b9b3a6').add(TUBE([[2.65, 0.1, X + 0.08], [2.65, 6, X + 0.08]], 0.035, 2, 5), '#8c9294'); fill('#9a5a45', -3.2, 2.3, 0.05, 1.1, X, X + 0.03, 10); pane(-1.7, -0.5, 1.5, 2.3, X + 0.04, '#c7ccc9', '#48636b', [-1.1]); K.add(BX(0.6, 0.45, 0.3), STEEL, { p: [1.2, 2.3, X + 0.15], k: 1 }).add(TUBE([[1.2, 2.4, X + 0.2], [1.2, 3.3, X + 0.2], [1.2, H + 0.6, X + 0.2]], 0.15, 6, 8), STEEL, { k: 1 }); });
		put(0, 0, 0, Math.PI, () => { pipes(3.4, f + 0.08, H); pipes(-0.95, f + 0.08, H - 1, '#b9b3a6'); pane(-2.6, -1.7, 0.12, 2.2, f + 0.03, '#7a8286', '#6a7a70', [], [1.1], 0.08, 0); fill('#7d868a', -2.8, -1.5, 2.36, 2.42, f, f + 0.6); pane(0, 1.2, 1.6, 2.3, f + 0.03, '#c7ccc9', '#48636b', [0.6]); [0.2, 0.62].forEach((q) => gasBottle(q, 0, f + 0.3, '#8f9c96')); fill('#3f74c0', 1.3, 1.9, 0, 0.3, f + 0.08, f + 0.5); });
		// the roof: a parapet, a room of tin added on top, a tank, washing
		[[-X, X, f - 0.16, f], [-X, X, -f, -f + 0.16]].forEach(([a, b, p, q]) => fill('#bfb9ab', a, b, H, H + 0.75, p, q, 12)); [-X, X - 0.16].forEach((a) => fill('#bfb9ab', a, a + 0.16, H, H + 0.75, -f + 0.16, f - 0.16, 12)); fill('#9a968c', -X + 0.16, X - 0.16, H, H + 0.04, -f + 0.16, f - 0.16);
		[[-X - 0.04, X + 0.04, f - 0.2, f + 0.04], [-X - 0.04, X + 0.04, -f - 0.04, -f + 0.2]].forEach(([a, b, p, q]) => fill('#d6d1c5', a, b, H + 0.75, H + 0.82, p, q)); [-X - 0.04, X - 0.2].forEach((a) => fill('#d6d1c5', a, a + 0.24, H + 0.75, H + 0.82, -f + 0.2, f - 0.2));
		fill('#a9c0b2', -3.5, 0.9, H + 0.04, H + 1.9, -2.9, 0.4, 7); iron('#8aa9a0', -3.8, 1.2, -3.2, H + 2.35, 0.8, H + 1.95); pane(-2.9, -1.4, H + 0.9, H + 1.6, 0.45, '#c7ccc9', '#48636b', [-2.15]); pane(-0.6, 0.2, H + 0.06, H + 1.75, 0.45, '#7a8286', '#8d9a94', [], [], 0.08, 0); [-1, 1].forEach((s) => put(-1.3 + s * 2.2, 0, 0, s * half, () => pane(s * 1.2 - 0.6, s * 1.2 + 0.6, H + 0.8, H + 1.5, 0.05, '#c7ccc9', '#48636b', [s * 1.2])));
		tank(2.5, H + 0.04, -1.9); [1.5, 3.5].forEach((q) => K.add(CY(0.03, 0.03, 1.6, 6), '#9aa3a6', { p: [q, H + 0.8, 1.5] })); K.add(TUBE([[1.5, H + 1.55, 1.5], [3.5, H + 1.55, 1.5]], 0.012, 2, 4), '#e9ecec'); ['#5b8fc0', '#f2f0ea', '#e2574c', '#f0c04a'].forEach((c, i) => K.add(BX(0.36, 0.55 + (i % 2) * 0.14, 0.02), c, { p: [1.8 + i * 0.46, H + 1.24, 1.5] })); [1.4, 1.9, 2.4].forEach((q) => plant(q, 2.7, H + 0.04, '#a5583a', 0.9));
		// in the street: a scooter
		scooter(-4.75, 0.6, 0.2, '#2b3036');
		});
		done();
		const c = Math.cos(ry), s = Math.sin(ry), spot = (a, b) => [x + a * c + b * s, z - a * s + b * c], post = (a, b, p, q, hi = G) => solids.box(x, z, ry, p, q, y - 4, y + hi, a, b);
		post((IN + X) / 2, -f + 0.1, X - IN, 0.24); post(X - 0.1, 0, 0.24, d); [f - 0.31, -0.19, -f + 0.31].forEach((b) => post(-X + 0.27, b, 0.6, 0.66));
		[[IN + 0.05, 0.42], [0.68, 0.38], [2.92, 0.36], [X - 0.15, 0.32]].forEach(([a, b]) => post(a, f - 0.18, b, 0.4)); [-0.38, -f + 0.19].forEach((b) => post(IN + 0.02, b, 0.37, 0.36));
		post(IN + 0.52, -1.5, 0.66, 1.74, 1.4); [[-1.05, -1.7], [1.15, -1.75], [2.75, -1.75]].forEach(([a, b]) => post(a, b + 0.2, 1.26, 1.3, 1.15));
		[-1.18, 0.16].forEach((a) => post(a, f - 0.25, 1.36, 0.86, 2.05)); post(1.8, f - 0.4, 1.9, 0.76, 1.6); post(3.35, f, 0.45, 0.95, 1.1); post(-2.1, f + 0.3, 0.8, 0.45, 1.1); post(1.8, f + 0.3, 0.62, 0.44, 0.35); post(1.8, f - 0.62, 1.8, 0.66, 1.1);
		solids.box(x, z, ry, w + 0.1, d + 0.1, y + G - 0.34, y + H + 0.8); solids.box(x, z, ry, 3.4, 0.2, y + 2.34, y + 3.3, -1.72, f + 0.06); solids.box(x, z, ry, 0.24, d - 0.6, y + G - 0.74, y + G, IN - 0.08, 0); solids.box(x, z, ry, 1.8, 0.7, y + 1.85, y + G, 1.8, f - 0.6);
		solids.box(x, z, ry, X - xl + 0.05, 1.45, y + 3.05, y + 4.07, (X + xl) / 2, f + 0.72); solids.box(x, z, ry, 1.15, f + 0.7, y + 3.05, y + 4.07, xl + 0.55, (f - 0.6) / 2);
		solids.box(x, z, ry, 1.6, 0.45, y + 4.2, y + 6.15, -X - 0.87, f - 0.27); solids.box(x, z, ry, 5, 4.1, y + H, y + H + 2.4, -1.3, -1.2); solids.round(...spot(2.5, -1.9), 0.72, y + H, y + H + 2.3);
		solids.box(x, z, ry, 0.8, 1.6, y - 3, y + 1.35, -4.75, 0.6); solids.box(x, z, ry, 1.1, 0.6, y - 3, y + 1.1, -0.4, -f - 0.32);
	};

	// ── the bookshop ────────────────────────────────────────────────────────
	/**
	 * Kuo's Astral Bookshop, 129 Dihua Street, Section 1, in Dadaocheng, Taipei: the house of the grocer Kuo I-mei, 1922. A front
	 * of red brick and washed stone, three floors high, with a curved balcony and a gable; behind it a house one room
	 * deep under red tiles, a court with a black steel stair, and a lower house at the back.
	 */
	const books = (x, z, ry) => {
		const w = 6.4, d = 7.2, X = w / 2, f = d / 2, y = site(x, z, ry, w, d), RED = '#bf6d50', DEEP = '#8f3d2b', STONE = '#bdb6a8', PALE = '#cdc7ba', SHADE = '#9f988a', TEAK = '#a5622f', IN = 2.75, zc = -0.1, zr = -1.5, HF = 10.9, HR = 6.9, zg = 1.42;
		/** A moulding of stone in steps along the front, from y0 up, each step standing out further. */
		const mould = (y0, steps, x0 = -IN, x1 = IN, back = f - 0.2, c = STONE) => { let h = y0; steps.forEach(([t, out], i) => { fill(i % 2 ? PALE : c, x0 - (x0 < -IN - 0.1 ? out : 0), x1 + (x1 > IN + 0.1 ? out : 0), h, h + t, back, f + out); h += t; }); };
		hollow(() => {
		/** Leaves and scrolls cut in the stone, `n` curls round (cx, cy). */
		const scroll = (cx, cy, r, zz, turn = 1, c = PALE) => K.add(TUBE([...Array(9)].map((_, i) => { const a = turn * i * 0.95, q = r * (1 - i * 0.1); return [cx + Math.cos(a) * q, cy + Math.sin(a) * q, zz]; }), r * 0.13, 9, 3), c);
		const flower = (cx, cy, r, zz, n = 7, c = PALE) => { for (let i = 0; i < n; i++) { const a = (i / n) * TAU; K.add(new T.ConeGeometry(r * 0.44, r * 0.2, 5, 1, true).rotateX(half), c, { p: [cx + Math.cos(a) * r * 0.62, cy + Math.sin(a) * r * 0.62, zz + r * 0.08], s: [1, 0.66, 1], r: [0, 0, a] }); } K.add(new T.ConeGeometry(r * 0.28, r * 0.25, 7, 1, true).rotateX(half), c, { p: [cx, cy, zz + r * 0.14] }); };

		/** Cement where the brick was mended, its edge as ragged as the trowel left it. */
		const mend = (c, x0, x1, y0, y1, zz) => { const P = [], n = 18, a = (x1 - x0) / 2, b = (y1 - y0) / 2; for (let i = 0; i < n; i++) { const t = (i / n) * TAU, u = Math.cos(t), v = Math.sin(t), k = 1 / Math.max(Math.abs(u), Math.abs(v)) - rnd(i * 5.1 + x0 * 3 + y0) * 0.17; P.push([(x0 + x1) / 2 + u * k * a, (y0 + y1) / 2 + v * k * b]); } K.add(EX(P, 0.03), c, { p: [0, 0, zz], m: 1 }); };

		// ── the front house, its floors and the walls between neighbours ──
		fill(RED, -X, X, 3.4, HF, zc, f - 0.42, 10); [-1, 1].forEach((s) => { const a = s < 0 ? -X : X - 0.28; fill(RED, a, a + 0.28, 0, 3.4, zc, 1.55, 10); });
		fill('#c8bda9', -X, X, 0, 0.12, 1.5, f + 0.06, 13);
		// brick piers at both edges, right up to the cornice, on feet of stone
		[-1, 1].forEach((s) => { const a = s < 0 ? -X : IN; fill(RED, a, a + X - IN, 0, 11.02, f - 0.45, f + 0.1, 10); fill(SHADE, a - 0.02, a + X - IN + 0.02, 0, 0.42, f - 0.47, f + 0.13, 13); });
		// the arcade: an arch through each side wall, joists of dark timber
		[-1, 1].forEach((s) => put(s * (X - 0.14), 0, 2.34, half, () => K.add(slab((p) => p.moveTo(-0.81, 0.02).lineTo(0.79, 0.02).lineTo(0.79, 3.4).lineTo(-0.81, 3.4).lineTo(-0.81, 0.02), [arch(0, 1.1, 0.03, 1.75)], 0.27), RED, { m: 10 })));
		fill('#5a2b1f', -X + 0.28, X - 0.28, 3.3, 3.42, 1.55, f - 0.45, 2); for (let i = 0; i < 9; i++) fill('#4a231a', -2.5 + i * 0.6, -2.4 + i * 0.6, 3.14, 3.3, 1.56, f - 0.46, 2); fill('#6b2f22', -X + 0.28, X - 0.28, 2.62, 3.3, 1.42, 1.56, 2); [-1.6, 0, 1.6].forEach((q) => fill('#4a231a', q - 0.7, q + 0.7, 2.76, 3.02, 1.56, 1.59, 2));
		// the lamp of bamboo paper that hangs in the arcade, two small ones on the wall
		fill('#6b4426', -0.42, 0.42, 2.42, 2.76, 2.35, 2.75, 2); fill('#ffe2a0', -0.36, 0.36, 2.47, 2.71, 2.33, 2.77, 6); [-0.2, 0.2].forEach((q) => K.add(CY(0.008, 0.008, 0.4, 4), '#33251c', { p: [q, 2.95, 2.55] })); [-2.35, 2.35].forEach((q) => { fill('#5a3320', q - 0.1, q + 0.1, 2.35, 2.6, 1.56, 1.76); fill('#ffe2a0', q - 0.07, q + 0.07, 2.32, 2.36, 1.59, 1.73, 6); });
		// the shop behind its glass: shelves up both walls, tables of books, lamps, the old board of the firm at the far end
		const SPINE = ['#b3352a', '#2f5f8f', '#e6c768', '#3f7f5a', '#efe6d2', '#7a3f6a', '#d9793a', '#37474f'], zi = 0.15;
		const row = (x0, x1, y0, zz, seed) => { for (let q = x0, i = 0; q < x1 - 0.05; i++) { const t = 0.05 + rnd(i * 3.1 + seed) * 0.05, h = 0.2 + rnd(i * 5.3 + seed) * 0.09; if (rnd(i + seed * 3) > 0.1) { const e = Math.min(x1, q + t * 0.9), p = (q + e) / 2, u = SPINE[Math.floor(rnd(i * 2.7 + seed) * 8)]; K.add(new T.PlaneGeometry(e - q, h), u, { p: [p, y0 + h / 2, zz + 0.12] }).add(new T.PlaneGeometry(e - q, 0.12), u, { p: [p, y0 + h, zz + 0.06], r: [-half, 0, 0] }); } q += t; } };
		fill('#ffe3ad', -2.75, 2.75, 0.12, 2.62, zi - 0.1, zi, 6); fill('#b98552', -X + 0.28, X - 0.28, 0.11, 0.15, zi, zg + 0.1, 2); fill('#3a2418', -2.92, 2.92, 2.62, 3.4, zc, zg, 2);
		[-1, 1].forEach((s) => put(s * 2.88, 0, 0, -s * half, () => { // the walls of books, seen from the middle of the room
			for (let r = 0; r < 7; r++) fill('#8a5a35', s < 0 ? -zg + 0.05 : zi, s < 0 ? -zi : zg - 0.05, 0.3 + r * 0.33, 0.33 + r * 0.33, 0, 0.2, 2);
			for (let r = 0; r < 6; r++) row(s < 0 ? -zg + 0.08 : zi + 0.04, s < 0 ? -zi - 0.04 : zg - 0.08, 0.33 + r * 0.33, 0.04, r * 7 + s * 2 + 5);
		}));
		[-1.95, 1.95].forEach((q) => { for (let r = 0; r < 6; r++) { fill('#8a5a35', q - 0.55, q + 0.55, 0.42 + r * 0.33, 0.45 + r * 0.33, zi, zi + 0.18, 2); row(q - 0.5, q + 0.5, 0.45 + r * 0.33, zi + 0.02, r * 5 + q * 3 + 20); } fill('#7a4d2c', q - 0.6, q - 0.55, 0.14, 2.5, zi, zi + 0.2, 2); fill('#7a4d2c', q + 0.55, q + 0.6, 0.14, 2.5, zi, zi + 0.2, 2); });
		fill('#2b1a12', -0.7, 0.7, 2.1, 2.4, zi, zi + 0.05); [-0.42, -0.14, 0.14, 0.42].forEach((q) => fill('#d9b25a', q - 0.08, q + 0.08, 2.17, 2.33, zi + 0.05, zi + 0.07)); fill('#4a2c1c', -0.55, 0.55, 0.14, 1.95, zi, zi + 0.04, 2); fill('#ffedc4', -0.45, 0.45, 0.14, 1.85, zi + 0.03, zi + 0.06, 6);
		[[-0.95, 0.72], [0.85, 0.8]].forEach(([q, b], n) => { fill('#a8713f', q - 0.55, q + 0.55, 0.68, 0.74, b - 0.28, b + 0.28, 2); fill('#8a5a35', q - 0.5, q + 0.5, 0.14, 0.68, b - 0.22, b + 0.22, 2); for (let i = 0; i < 8; i++) for (let k = 0; k < 1 + ((i * 2 + n) % 4); k++) K.add(BX(0.17, 0.045, 0.22), SPINE[(i * 3 + k + n) % 8], { p: [q - 0.42 + (i % 4) * 0.28, 0.765 + k * 0.046, b + (i > 3 ? 0.13 : -0.13)], r: [0, (rnd(i + k) - 0.5) * 0.3, 0] }); });
		[-0.9, 0.9].forEach((q) => [0.6, 1.05].forEach((b) => fill('#ffe2a0', q - 0.3, q + 0.3, 2.46, 2.6, b - 0.1, b + 0.1, 6)));
		// dark frames: fixed panes at the sides, the middle slid open
		fill('#241a15', -2.92, 2.92, 2.5, 2.62, zg - 0.02, zg + 0.1); [-2.92, 2.76].forEach((q) => fill('#241a15', q, q + 0.16, 0.12, 2.5, zg - 0.02, zg + 0.1)); [-1.12, -1.02, 1.02, 1.12].forEach((q, i) => fill('#8d9494', q - 0.015, q + 0.015, 0.14, 2.5, zg + (i % 3 ? 0.05 : 0), zg + (i % 3 ? 0.09 : 0.04))); [[-2.76, -1.02], [1.02, 2.76]].forEach(([a, b]) => fill('#6f7878', a, b, 0.12, 0.2, zg, zg + 0.08)); [-1.2, 1.2].forEach((q) => fill(BRASS, q - 0.02, q + 0.02, 1.05, 1.5, zg + 0.09, zg + 0.12, 0, 1));
		// the shop's board on the left wall of the arcade, and the number of the house
		put(-X + 0.28, 0, 2.34, half, () => { fill('#191615', -0.72, 0.72, 2.35, 2.78, 0, 0.05); sign('kuoDoor', 1.36, 0.3, [0, 2.565, 0.075]); fill('#1f8a62', 0.6, 0.78, 1.75, 1.87, 0, 0.03); });

		// ── the stone over the arcade ──
		fill(STONE, -X + 0.42, X - 0.42, 2.9, 3.4, f - 0.45, f + 0.14); fill(PALE, -X + 0.4, X - 0.4, 2.86, 2.92, f - 0.46, f + 0.17); sign('kuoLine', 4, 0.367, [0, 3.16, f + 0.165]);
		[-1, 1].forEach((s) => { [[2.45, 3.18, 0.17], [2.2, 3.06, 0.12], [2.62, 3.02, 0.1], [2.2, 3.3, 0.09]].forEach(([a, b, r]) => flower(s * a, b, r, f + 0.16, 6)); [0, 1, 2].forEach((i) => K.add(SP(0.1, 6, 4), PALE, { p: [s * (2.02 - i * 0.02), 3.24 - i * 0.13, f + 0.15], s: [1.4, 0.45, 0.3], r: [0, 0, s * (0.5 - i * 0.5)] }));
			// the scrolled brackets under its ends
			K.add(TUBE([[s * 2.22, 2.83, f - 0.12], [s * 2.42, 2.78, f - 0.12], [s * 2.62, 2.6, f - 0.12], [s * 2.63, 2.32, f - 0.12]], 0.12, 14, 6), STONE, { s: [1, 1, 1] }); scroll(s * 2.24, 2.72, 0.12, f + 0.02, s); scroll(s * 2.63, 2.24, 0.09, f + 0.02, -s); fill(STONE, s < 0 ? -2.75 : 2.62, s < 0 ? -2.62 : 2.75, 2.2, 2.9, f - 0.3, f + 0.02);
		});
		mould(3.4, [[0.05, 0.2], [0.05, 0.26], [0.05, 0.16]], -IN, IN, f - 0.45);
		fill(STONE, -IN, IN, 3.55, 4.42, f - 0.45, f + 0.08); mould(4.42, [[0.06, 0.14], [0.06, 0.2], [0.08, 0.28], [0.05, 0.34]], -IN, IN, f - 0.45);
		// a scroll of paper in stone, unrolled for the name (which reads from the right), with a flower at each lower corner
		fill(PALE, -0.92, 0.92, 3.72, 4.3, f + 0.06, f + 0.11); [[-0.95, 0.95, 4.28, 4.34], [-0.95, 0.95, 3.68, 3.74]].forEach(([a, b, p, q]) => fill(STONE, a, b, p, q, f + 0.06, f + 0.18)); [-1, 1].forEach((s) => { K.add(BX(0.22, 0.74, 0.04), PALE, { p: [s * 1.02, 4, f + 0.15], r: [0, s * -0.5, 0] }).add(CY(0.065, 0.065, 0.8, 10), STONE, { p: [s * 1.17, 3.99, f + 0.17] }).add(new T.ConeGeometry(0.065, 0.1, 10), STONE, { p: [s * 1.17, 4.44 - 0.0, f + 0.17], s: [1, 0.6, 1] }); flower(s * 0.68, 3.68, 0.1, f + 0.2, 6); });
		[...'美怡郭'].forEach((c, i) => cut(c, 0.44, 0.07, '#ebe6da', [(i - 1) * 0.56, 4.01, f + 0.14]));
		// a lion among tendrils on each side, both turned to the middle
		[-1, 1].forEach((s) => put(s * 1.96, 3.98, f + 0.1, 0, () => {
			const lump = (a, b, zz, rx, ry, rz, t = 0, c = PALE, n = 8) => K.add(new T.SphereGeometry(1, n, 3, 0, TAU, 0, half).rotateX(half), c, { p: [s * a, b, zz], s: [rx, ry, rz], r: [0, 0, s * t] });
			lump(0.14, 0.02, 0, 0.22, 0.13, 0.09, -0.12); lump(0.3, -0.03, 0.02, 0.12, 0.13, 0.09); [[0.33, -0.17], [0.24, -0.18], [-0.02, -0.17], [-0.12, -0.2]].forEach(([a, b], i) => { lump(a, b, 0.02 + (i % 2) * 0.03, 0.045, 0.11, 0.05, 0.1); lump(a - 0.03, b - 0.09, 0.05, 0.06, 0.035, 0.05); });
			lump(-0.12, 0.04, 0.03, 0.15, 0.16, 0.09); for (let i = 0; i < 9; i++) lump(-0.13 + Math.cos(i * 0.7) * 0.14, 0.05 + Math.sin(i * 0.7) * 0.14, 0.05, 0.045, 0.045, 0.045, 0, STONE, 5); lump(-0.15, 0.04, 0.1, 0.09, 0.09, 0.06); lump(-0.17, -0.02, 0.14, 0.055, 0.04, 0.04); [-0.2, -0.11].forEach((a) => lump(a, 0.07, 0.15, 0.016, 0.016, 0.016, 0, '#7d776b', 5));
			[0.5, 0.4, 0.3].forEach((a, i) => K.add(TUBE([[s * 0.36, 0.04, 0], [s * (a - 0.06), 0.16, 0.03], [s * a, 0.3 - i * 0.03, 0]], 0.028, 5, 4), PALE));
			[[-0.45, 0.12, 1], [-0.5, -0.2, -1], [0.45, -0.18, -1], [0.5, 0.08, 1], [0.05, -0.29, 1]].forEach(([a, b, t]) => scroll(s * a, b, 0.11, 0, s * t)); K.add(TUBE([[s * -0.55, 0.25, 0], [s * -0.38, 0.05, 0], [s * -0.42, -0.15, 0], [s * -0.1, -0.3, 0], [s * 0.3, -0.28, 0], [s * 0.52, -0.08, 0], [s * 0.4, 0.1, 0]], 0.018, 14, 3), PALE);
		}));

		// ── the windows between brick piers, on both upper floors ──
		const bays = [[-2.38, -1.25], [-0.78, 0.78], [1.25, 2.38]], piers = [[-IN, -2.38], [-1.25, -0.78], [0.78, 1.25], [2.38, IN]];
		const floor = (y0, y1, full) => {
			piers.forEach(([a, b], i) => { fill(RED, a, b, y0, y1 - 0.14, f - 0.44, f + 0.02, 10); fill(PALE, a - (i ? 0.03 : 0), b + (i < 3 ? 0.03 : 0), y1 - 0.14, y1, f - 0.43, f + 0.06); if (i) K.add(BX(0.16, 0.16, 0.4), STONE, { p: [a - 0.02, y1 - 0.02, f - 0.22], r: [0, 0, half / 2] }); if (i < 3) K.add(BX(0.16, 0.16, 0.4), STONE, { p: [b + 0.02, y1 - 0.02, f - 0.22], r: [0, 0, half / 2] }); });
			bays.forEach(([a, b], i) => {
				const zz = f - 0.3, t = y1 - (full ? 0.46 : 0.4), mid = (a + b) / 2;
				fill('#33454b', a, b, y0, y1, zz - 0.06, zz, 4);
				[[a, a + 0.07], [b - 0.07, b], [mid - 0.035, mid + 0.035]].forEach(([p, q]) => fill(TEAK, p, q, y0, y1, zz, zz + 0.1)); [y0, t - 0.035, y1 - 0.06].forEach((h) => fill(TEAK, a, b, h, h + 0.07, zz - 0.01, zz + 0.12));
				if (full) { fill(TEAK, a, b, y0 + 0.58, y0 + 0.65, zz - 0.01, zz + 0.11); fill('#ffdf9e', a + 0.1, b - 0.1, t - 0.13, t - 0.1, zz + 0.005, zz + 0.02, 6); }
				// the thin bars, set in an old Chinese pattern
				const bar = (p, q, h, k) => fill(TEAK, p, q, h, k, zz, zz + 0.05), L = b - a;
				[a, mid].forEach((p, n) => { const e = p + L / 2; if (i === 1) { for (let k = 1; k < 3; k++) bar(p, e, y0 + (k * (t - y0)) / 3 - 0.012 + (full ? 0.1 : 0), y0 + (k * (t - y0)) / 3 + 0.012 + (full ? 0.1 : 0)); bar(p + L / 4 - 0.012, p + L / 4 + 0.012, y0, t); [1, 2, 3].forEach((k) => full || bar(p + (L * k) / 8 - 0.01, p + (L * k) / 8 + 0.01, t, y1)); } else { bar(p + L * (n ? 0.3 : 0.2) - 0.012, p + L * (n ? 0.3 : 0.2) + 0.012, y0, t); [0.2, 0.42, 0.62, 0.82].forEach((k, j) => bar(j % 2 ? p : p + L * 0.2, j % 2 ? e : e, y0 + (t - y0) * k - 0.012, y0 + (t - y0) * k + 0.012)); } });
			});
		};
		floor(4.67, 6.25, true);
		fill(STONE, -IN, IN, 6.25, 6.85, f - 0.44, f + 0.08); [-0.98, 0.98].forEach((q) => fill(SHADE, q - 0.012, q + 0.012, 6.25, 6.85, f + 0.06, f + 0.1)); mould(6.85, [[0.05, 0.13], [0.06, 0.2], [0.05, 0.26]], -IN, IN, f - 0.44);
		// the dark relief under the balcony: octagons of pebbles at the sides, a great flower in a wreath between brackets
		fill('#8d8a83', -IN, IN, 7.01, 8.02, f - 0.44, f - 0.02);
		[-1, 1].forEach((s) => { [[1.42, 7.72], [1.97, 7.72], [2.52, 7.72], [1.7, 7.2], [2.25, 7.2]].forEach(([a, b]) => K.add(CY(0.245, 0.245, 0.05, 8), '#b9b4a9', { p: [s * a, b, f], r: [half, half / 4, 0] }).add(CY(0.2, 0.2, 0.05, 8), '#6f6a60', { p: [s * a, b, f + 0.02], r: [half, half / 4, 0], m: 15 })); [[1.7, 7.72], [2.25, 7.72], [1.97, 7.3], [2.52, 7.3], [1.42, 7.3]].forEach(([a, b]) => K.add(BX(0.13, 0.13, 0.06), '#a7a297', { p: [s * a, b, f + 0.0], r: [0, 0, half / 2] }));
			fill(STONE, s < 0 ? -1.16 : 0.92, s < 0 ? -0.92 : 1.16, 7.01, 8.02, f - 0.1, f + 0.14); K.add(CY(0.15, 0.15, 0.27, 12), STONE, { p: [s * 1.04, 7.86, f + 0.2], r: [0, 0, half] }).add(CY(0.09, 0.09, 0.26, 10), STONE, { p: [s * 1.04, 7.2, f + 0.13], r: [0, 0, half] }); [[0.6, 7.75, 1], [0.68, 7.3, -1], [0.8, 7.52, 1]].forEach(([a, b, t]) => scroll(s * a, b, 0.12, f + 0.01, s * t, '#a9a498')); });
		K.add(new T.TorusGeometry(0.4, 0.05, 6, 24), '#a9a498', { p: [0, 7.5, f + 0.01] }); flower(0, 7.5, 0.33, f + 0.03, 10, '#a9a498'); flower(0, 7.5, 0.16, f + 0.08, 7, '#b9b4a9');
		// the balcony: three bows, the middle one the largest
		const bow = (q) => { const a = Math.abs(q); return a < 1.12 ? 0.68 + 0.3 * Math.sqrt(1 - (a / 1.12) ** 2 * 0.98) : a < 1.55 ? 0.62 : 0.14 + 0.48 * Math.sqrt(Math.max(0, 1 - ((a - 1.55) / 1.2) ** 2)); }, xs = [...Array(45)].map((_, i) => mix(-IN, IN, i / 44));
		const deck = (h, t, k, c) => K.add(EX([[-IN, -0.02], ...xs.map((q) => [q, bow(q) * k]), [IN, -0.02]], t), c, { p: [0, h + t, f], r: [half, 0, 0] });
		deck(8.02, 0.1, 0.86, SHADE); deck(8.12, 0.06, 0.94, STONE); deck(8.18, 0.07, 1, PALE);
		const rail = (h, r, c) => K.add(TUBE(xs.map((q) => [q, h, f + bow(q) * 0.94 - 0.05]), r, 44, 4), c); rail(8.29, 0.045, STONE); rail(8.62, 0.055, PALE);
		for (let i = 0; i <= 34; i++) { const q = mix(-2.62, 2.62, i / 34); if ([1.12, 1.55].every((e) => Math.abs(Math.abs(q) - e) > 0.1)) K.add(CY(0.028, 0.045, 0.3, 5, true), STONE, { p: [q, 8.45, f + bow(q) * 0.94 - 0.05] }); }
		[-2.68, -1.55, -1.12, 1.12, 1.55, 2.68].forEach((q) => K.add(BX(0.17, 0.5, 0.17), PALE, { p: [q, 8.48, f + bow(q) * 0.94 - 0.07] }).add(BX(0.21, 0.06, 0.21), STONE, { p: [q, 8.75, f + bow(q) * 0.94 - 0.07] }));
		floor(8.02, 9.55, false);

		// ── lintel, frieze, brackets and cornice ──
		fill(STONE, -IN, IN, 9.55, 9.85, f - 0.44, f + 0.08); mould(9.85, [[0.05, 0.14], [0.06, 0.2]], -IN, IN, f - 0.44); fill(STONE, -IN, IN, 9.96, 10.95, f - 0.44, f + 0.06);
		[-1, 1].forEach((s) => { // a fan in a half circle over each side window
			K.add(new T.TorusGeometry(0.46, 0.06, 4, 12, Math.PI), PALE, { p: [s * 1.82, 9.97, f + 0.1] }).add(new T.TorusGeometry(0.36, 0.04, 3, 12, Math.PI), STONE, { p: [s * 1.82, 9.97, f + 0.12] }).add(new T.CircleGeometry(0.34, 14, 0, Math.PI), '#7d776b', { p: [s * 1.82, 9.97, f + 0.085] }); for (let i = 0; i < 7; i++) { const a = ((i + 0.5) / 7) * Math.PI; K.add(SP(0.1, 4, 3), PALE, { p: [s * 1.82 + Math.cos(a) * 0.2, 9.97 + Math.sin(a) * 0.2, f + 0.09], s: [1.35, 0.42, 0.3], r: [0, 0, a] }); }
			[[2.45, 10.2, 1], [2.55, 10.45, -1], [1.25, 10.5, -1], [1.02, 10.32, 1], [0.72, 10.5, 1], [1.5, 10.55, 1], [2.2, 10.55, -1]].forEach(([a, b, t]) => scroll(s * a, b, 0.1, f + 0.08, s * t));
			K.add(BX(0.78, 0.09, 0.16), PALE, { p: [s * 0.34, 10.17, f + 0.12], r: [0, 0, s * -0.56] });
		});
		fill(SHADE, -0.2, 0.2, 9.97, 10.05, f + 0.06, f + 0.1); flower(0, 10.12, 0.12, f + 0.1, 6); flower(0, 10.55, 0.14, f + 0.12, 7); [-1, 1].forEach((s) => scroll(s * 0.2, 10.52, 0.1, f + 0.12, s));
		for (let i = 0; i < 12; i++) { const q = -2.53 + i * 0.46; K.add(BX(0.13, 0.2, 0.18), STONE, { p: [q, 10.78, f + 0.14] }).add(CY(0.07, 0.07, 0.13, 8), PALE, { p: [q, 10.84, f + 0.23], r: [0, 0, half] }); }
		mould(10.9, [[0.09, 0.26], [0.07, 0.36], [0.1, 0.44], [0.05, 0.5]], -IN, IN, f - 0.5);
		[-1, 1].forEach((s) => { const q = s * (X + IN) / 2; for (let i = -1; i < 2; i++) K.add(BX(0.1, 0.17, 0.16), PALE, { p: [q + i * 0.16, 10.8, f + 0.17] }); fill(PALE, q - 0.25, q + 0.25, 10.62, 10.68, f - 0.47, f + 0.16); [[10.9, 0.12, 0.3, 0.29], [11.02, 0.1, 0.4, 0.34], [11.12, 0.12, 0.5, 0.4]].forEach(([h, t, o, k], i) => fill(i % 2 ? PALE : STONE, q - k, q + k, h, h + t, f - 0.52, f + o + 0.04)); });

		// ── the gable against the sky ──
		const zg0 = f - 0.36, zg1 = f + 0.06;
		[-1, 1].forEach((s) => {
			const q = s * 2.94; fill(STONE, q - 0.21, q + 0.21, 11.24, 12.05, zg0, zg1 + 0.06); fill(PALE, q - 0.27, q + 0.27, 12.05, 12.13, zg0 - 0.05, zg1 + 0.12); fill(STONE, q - 0.31, q + 0.31, 12.13, 12.22, zg0 - 0.09, zg1 + 0.16); K.add(CY(0.1, 0.13, 0.1, 10), PALE, { p: [q, 12.26, f - 0.12] }).add(SP(0.17, 12, 9), PALE, { p: [q, 12.44, f - 0.12] });
			// a small peak with leaves in it
			K.add(slab((p) => p.moveTo(-0.72, 0).lineTo(0.72, 0).lineTo(0.72, 0.22).lineTo(0, 0.72).lineTo(-0.72, 0.22).lineTo(-0.72, 0), [], 0.32), STONE, { p: [s * 1.98, 11.2, f - 0.16] }); [-1, 1].forEach((e) => K.add(BX(0.92, 0.09, 0.46), PALE, { p: [s * 1.98 + e * 0.37, 11.72, f - 0.12], r: [0, 0, e * -0.606] })); flower(s * 1.98, 11.55, 0.13, f + 0.03, 6); [-1, 1].forEach((e) => scroll(s * 1.98 + e * 0.32, 11.38, 0.12, f + 0.02, e));
			// the piers of the middle part, each with a slot of beads, and the ball on its end
			const a = s * 0.98; fill(STONE, a - 0.19, a + 0.19, 11.2, 12.42, zg0, zg1 + 0.12); fill('#7d776b', a - 0.05, a + 0.05, 11.55, 12.15, zg1 + 0.1, zg1 + 0.135); for (let i = 0; i < 5; i++) K.add(SP(0.045, 6, 4), PALE, { p: [a, 11.62 + i * 0.12, zg1 + 0.13] }); fill('#8b8578', s * 0.62 - 0.07, s * 0.62 + 0.07, 11.5, 12.2, zg1, zg1 + 0.03); for (let i = 0; i < 4; i++) flower(s * 0.62, 11.58 + i * 0.18, 0.07, zg1 + 0.05, 5);
			[[12.42, 0.07, 0.25], [12.49, 0.07, 0.3], [12.56, 0.2, 0.24], [12.76, 0.07, 0.33], [12.83, 0.07, 0.38]].forEach(([h, t, k], i) => fill(i % 2 ? PALE : STONE, a - k, a + k, h, h + t, zg0 - k * 0.2, zg1 + k * 0.6)); K.add(SP(0.14, 12, 9), PALE, { p: [s * 1.08, 13.03, f - 0.12] }).add(CY(0.09, 0.11, 0.06, 10), STONE, { p: [s * 1.08, 12.9, f - 0.12] });
		});
		fill(STONE, -0.8, 0.8, 11.2, 12.42, zg0, zg1); fill(PALE, -0.44, 0.44, 11.46, 12.24, zg1 - 0.02, zg1 + 0.07); fill(STONE, -0.35, 0.35, 11.53, 12.17, zg1 + 0.05, zg1 + 0.09); cut('怡', 0.46, 0.06, '#ebe6da', [0, 11.86, zg1 + 0.12]);
		[[12.42, 0.07, 0.1], [12.49, 0.07, 0.17]].forEach(([h, t, o]) => fill(PALE, -0.74, 0.74, h, h + t, zg0 - 0.02, zg1 + o)); K.add(slab((p) => { p.moveTo(-0.76, 0).lineTo(0.76, 0).lineTo(0.76, 0.3); p.quadraticCurveTo(0.4, 0.84, 0, 0.84); p.quadraticCurveTo(-0.4, 0.84, -0.76, 0.3); }, [], 0.38), STONE, { p: [0, 12.54, f - 0.15] }); K.add(cloth(14, 1, (u, v) => { const q = mix(-0.8, 0.8, u), e = 1 - (q / 0.8) ** 2; return [q, 12.86 + 0.6 * e, mix(zg0 - 0.06, zg1 + 0.22, 1 - v)]; }), PALE).add(TUBE([...Array(11)].map((_, i) => { const q = mix(-0.8, 0.8, i / 10); return [q, 12.8 + 0.6 * (1 - (q / 0.8) ** 2), zg1 + 0.13]; }), 0.075, 20, 5), PALE);
		flower(0, 12.92, 0.16, zg1 + 0.07, 8); [-1, 1].forEach((s) => { scroll(s * 0.3, 12.82, 0.12, zg1 + 0.06, s); scroll(s * 0.5, 12.72, 0.09, zg1 + 0.06, -s); K.add(BX(0.12, 1.3, 0.12), SHADE, { p: [s * 0.95, 11.75, zg0 - 0.42], r: [0.55, 0, 0] }); });

		// the lit sign that hangs from the right pier over the street
		fill('#2d3b54', X - 0.34, X - 0.06, 7.55, 9.75, f + 0.32, f + 1.2); [-1, 1].forEach((s) => sign('kuoBlade', 0.82, 2.06, [X - 0.2 + s * 0.17, 8.65, f + 0.76], [0, s * half, 0], 6)); [7.95, 9.4].forEach((h) => fill('#23272b', X - 0.24, X - 0.16, h - 0.04, h + 0.04, f + 0.08, f + 0.34));

		// ── the roofs of red tiles between white-topped party walls ──
		const tiled = (z0, z1, h, up) => { const zm = (z0 + z1) / 2, L = Math.hypot((z1 - z0) / 2 + 0.12, up); [-1, 1].forEach((s) => { const a = Math.atan2(up, (z1 - z0) / 2 + 0.12); K.add(BX(w - 0.5, 0.1, L), '#c9693f', { p: [0, h + up / 2, zm + (s * ((z1 - z0) / 2 + 0.12)) / 2], r: [s * a, 0, 0], m: 3 }); for (let i = 0; i < 15; i++) K.add(CY(0.055, 0.055, L, 5, true), i % 2 ? '#b9573a' : '#d0744a', { p: [-2.8 + i * 0.4, h + up / 2 + 0.05, zm + (s * ((z1 - z0) / 2 + 0.12)) / 2], r: [half + s * a, 0, 0] }); });
			fill('#e4ddcf', -X + 0.2, X - 0.2, h + up - 0.02, h + up + 0.16, zm - 0.12, zm + 0.12);
			[-1, 1].forEach((s) => { K.add(slab((p) => p.moveTo(z0 - 0.02, 0).lineTo(z1 + 0.02, 0).lineTo(zm, up + 0.24).lineTo(z0 - 0.02, 0), [], 0.24), RED, { p: [s * (X - 0.12), h, 0], r: [0, -half, 0], m: 10 }); [-1, 1].forEach((e) => K.add(BX(0.34, 0.09, L + 0.06), '#e4ddcf', { p: [s * (X - 0.13), h + up / 2 + 0.17, zm + (e * (z1 - z0)) / 4], r: [e * Math.atan2(up + 0.24, (z1 - z0) / 2), 0, 0] })); }); };
		tiled(zc, f - 0.5, HF, 0.95);
		// ── the court: one wall of pierced blocks on ruined brick, one of brick, and the black stair across it ──
		fill('#a89d8c', -X, X, 0, 0.14, zr, zc, 5); fill(RED, X - 0.26, X, 0.1, 6.6, zr, zc, 10); fill('#e4ddcf', X - 0.3, X + 0.04, 6.6, 6.7, zr, zc); fill('#a29c90', -X, -X + 0.26, 0.1, 3.7, zr, zc, 1); fill('#b5583f', -X - 0.02, -X + 0.28, 3.7, 3.86, zr, zc, 10);
		for (let i = 0; i < 7; i++) fill('#c2bcae', -X + 0.05, -X + 0.21, 3.84 + i * 0.35, 3.9 + i * 0.35, zr, zc); for (let i = 0; i < 5; i++) fill('#c2bcae', -X + 0.06, -X + 0.2, 3.86, 5.96, zr + i * 0.34 - 0.03, zr + i * 0.34 + 0.03);
		for (let r = 0; r < 6; r++) for (let i = 0; i < 4; i++) { const b = zr + 0.17 + i * 0.34, h = 4.04 + r * 0.35; put(-X + 0.13, h, b, half, () => { if ((r + i) % 3) K.add(BX(0.28, 0.04, 0.13), '#b5afa1', { p: [0, 0, 0], r: [0, 0, half / 2] }).add(BX(0.28, 0.04, 0.125), '#b5afa1', { p: [0, 0, 0], r: [0, 0, -half / 2] }); else K.add(new T.TorusGeometry(0.1, 0.03, 3, 8), '#b5afa1'); }); }
		fill('#e4ddcf', -X - 0.02, -X + 0.28, 5.96, 6.06, zr, zc);
		{ const a = [-2.2, 3.6], b = [1.7, 7.35], n = 16, L = Math.hypot(b[0] - a[0], b[1] - a[1]), t = Math.atan2(b[1] - a[1], b[0] - a[0]); [-1.15, -0.45].forEach((q) => K.add(BX(L, 0.2, 0.05), '#23262a', { p: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 0.1, q], r: [0, 0, t] })); for (let i = 0; i <= n; i++) fill('#31353a', mix(a[0], b[0], i / n) - 0.13, mix(a[0], b[0], i / n) + 0.13, mix(a[1], b[1], i / n), mix(a[1], b[1], i / n) + 0.04, -1.13, -0.47); [-1.17, -0.43].forEach((q) => { K.add(TUBE([[a[0], a[1] + 0.85, q], [b[0], b[1] + 0.85, q]], 0.02, 2, 5), '#9fb9b8'); for (let i = 0; i < 6; i++) K.add(CY(0.012, 0.012, 0.85, 4), '#b9c6c5', { p: [mix(a[0], b[0], i / 5), mix(a[1], b[1], i / 5) + 0.42, q] }); }); fill('#31353a', 1.6, X - 0.26, 7.28, 7.36, -1.2, zc + 0.02); }
		// ── the lower house at the back ──
		fill(RED, -X, X, 0, HR, -f, zr, 10); fill(DEEP, -X - 0.05, X + 0.05, HR - 0.14, HR + 0.025, -f - 0.08, zr + 0.06); fill('#a89d8c', -X - 0.04, X + 0.04, 3.4, 3.52, -f - 0.05, zr + 0.03); tiled(-f, zr, HR, 0.62);
		/** An old window of teak in a brick frame, upper lights and lower. */
		const old = (q, h, wall, a = 0.95, b = 1.45) => { fill(DEEP, q - a / 2 - 0.12, q + a / 2 + 0.12, h - 0.16, h, wall, wall + 0.16); fill(DEEP, q - a / 2 - 0.1, q + a / 2 + 0.1, h + b, h + b + 0.16, wall, wall + 0.08, 10); pane(q - a / 2, q + a / 2, h, h + b, wall + 0.04, '#7a4a2e', '#3f5258', [q], [h + b * 0.72, h + b * 0.24, h + b * 0.48], 0.05); };
		put(0, 0, 0, Math.PI, () => { [-2, 0, 2].forEach((q) => old(q, 4.4, f)); old(1.9, 1.3, f, 0.95, 1.35); fill('#4a3526', -2.3, -1.2, 0.1, 2.35, f, f + 0.06, 2); [-1.75].forEach((q) => fill('#33241a', q - 0.02, q + 0.02, 0.1, 2.35, f + 0.05, f + 0.09)); fill(BRASS, -1.7, -1.66, 1.1, 1.25, f + 0.06, f + 0.12, 0, 1); fill(SHADE, -2.45, -1.05, 2.35, 2.55, f, f + 0.12); fill('#8a8276', -2.5, -1, 0, 0.12, f, f + 0.4, 5); old(0.3, 1.45, f, 1, 1.2); pipes(3, f + 0.08, HR - 0.2); cooler(1, 3.7, f, 0); mend('#c3b7a2', -3.15, -2.5, 0.1, 1.9, f); });
		// the back of the front house looks over the lower roof
		put(0, 0, zc, Math.PI, () => { [-1.9, 0, 1.9].forEach((q) => old(q, 9, 0, 0.95, 1.3)); [-1.9, 0.2].forEach((q) => old(q, 5.6, 0, 0.95, 1.4)); fill('#3a2418', -2.35, -1.55, 7.36, 8.9, 0, 0.05, 2); });
		// the party walls: bare brick patched with cement, the mark of the roof of a house that is gone, pipes and machines
		put(0, 0, 0, half, () => { // the right side; its left is the front
			mend('#b3aa9a', -1.55, -0.35, 0.3, 3.3, X); mend('#b9b0a0', -2.9, -0.4, 5.6, 8.4, X); mend('#a89f8f', 1.75, 3.5, 0.3, 4.6, X); [-1, 1].forEach((s) => K.add(BX(2.1, 0.12, 0.08), '#8d8476', { p: [-1.6 + s * 0.95, 9.55, X + 0.03], r: [0, 0, s * -0.36] })); old(-0.7, 6.2, X + 0.02, 0.8, 1.1); old(2.5, 4.9, X, 0.8, 1.1); cooler(-2, 5, X, 0); K.add(TUBE([[-0.25, 0.1, X + 0.09], [-0.25, 10.8, X + 0.09]], 0.06, 2, 6), '#8b5a44').add(TUBE([[1.62, 0.1, X + 0.09], [1.62, 6.6, X + 0.09]], 0.05, 2, 6), '#cfc9bb'); fill('#8a8276', -3.6, 3.6, 0, 0.35, X, X + 0.07, 5);
		});
		put(0, 0, 0, -half, () => { // the left side; its right is the front
			mend('#c9c0af', 0.2, 3.1, 3.6, 5.4, X); fill('#d9d7cf', 0.4, 2.6, 8, 10, X, X + 0.03, 12); mend('#b3aa9a', -3.3, -1.7, 0.3, 3.1, X); old(1.2, 6.2, X, 0.8, 1.1); old(-2.5, 4.9, X, 0.8, 1.1); cooler(2.4, 7.3, X, 0); cooler(-2.2, 3.6, X, 0); K.add(TUBE([[0.15, 0.1, X + 0.09], [0.15, 10.8, X + 0.09]], 0.06, 2, 6), '#8b5a44').add(TUBE([[2.9, 3.4, X + 0.05], [1.4, 3.3, X + 0.06], [-3, 3.45, X + 0.05]], 0.02, 10, 4), '#26282a'); fill('#8a8276', -3.6, 3.6, 0, 0.35, X, X + 0.07, 5);
		});

		// ── before the shop: a palm in a pot, a table and two chairs of pale wood, the chalkboard, cones ──
		K.add(CY(0.2, 0.16, 0.36, 14), '#5b5750', { p: [2.32, 0.3, f - 0.3] }); for (let i = 0; i < 6; i++) { const a = i * 1.05 + 0.4, h = 1.5 + rnd(i) * 0.7, p = [2.32 + Math.sin(a) * 0.09, 0.45, f - 0.3 + Math.cos(a) * 0.09], q = [2.32 + Math.sin(a) * 0.26, h, f - 0.3 + Math.cos(a) * 0.26]; K.add(TUBE([p, q], 0.016, 2, 5), '#8aa352'); for (let k = 0; k < 6; k++) K.add(SP(0.2, 5, 3), k % 2 ? '#6f9d3f' : '#86b04f', { p: [mix(p[0], q[0], 0.55 + k * 0.1) + (k % 2 ? 0.13 : -0.13) * Math.cos(a), mix(p[1], q[1], 0.55 + k * 0.1) + 0.06, mix(p[2], q[2], 0.55 + k * 0.1) + (k % 2 ? -0.13 : 0.13) * Math.sin(a)], s: [1, 0.12, 0.26], r: [0, a + (k % 2 ? 0 : Math.PI), 0.45] }); }
		K.add(CY(0.34, 0.34, 0.04, 20), '#b98552', { p: [1.72, 0.86, 2.1], m: 2 }).add(CY(0.03, 0.03, 0.72, 8), '#26282a', { p: [1.72, 0.5, 2.1] }).add(CY(0.2, 0.2, 0.03, 14), '#26282a', { p: [1.72, 0.14, 2.1] }).add(CY(0.05, 0.04, 0.08, 10), '#fdfcf8', { p: [1.65, 0.92, 2.16] });
		[[1.12, 2.45, 0.9], [2.28, 2.2, -1.4]].forEach(([a, b, r]) => put(a, 0.12, b, r, () => { fill('#d3a06a', -0.2, 0.2, 0.42, 0.46, -0.2, 0.2, 2); [[-0.18, -0.18, 0.88], [0.18, -0.18, 0.88], [-0.18, 0.18, 0.42], [0.18, 0.18, 0.42]].forEach(([p, q, h]) => fill('#c08d58', p - 0.02, p + 0.02, 0, h, q - 0.02, q + 0.02)); [0.6, 0.72, 0.84].forEach((h) => fill('#d3a06a', -0.2, 0.2, h, h + 0.06, -0.2, -0.17)); }));
		put(-1.7, 0.12, 2.05, 0.15, () => { [-0.28, 0.28].forEach((q) => K.add(BX(0.05, 1.12, 0.05), '#c08d58', { p: [q, 0.55, 0], r: [-0.14, 0, 0] }).add(BX(0.05, 1.1, 0.05), '#c08d58', { p: [q, 0.54, -0.18], r: [0.14, 0, 0] })); K.add(BX(0.54, 0.84, 0.03), '#25302c', { p: [0, 0.66, -0.005], r: [-0.14, 0, 0] }).add(BX(0.26, 0.36, 0.02), '#f3efe4', { p: [0.06, 0.84, -0.01], r: [-0.14, 0, 0] }); [0, 1, 2].forEach((i) => K.add(BX(0.36 - i * 0.07, 0.025, 0.02), ['#e88a9a', '#f3efe4', '#f0c04a'][i], { p: [0, 0.55 - i * 0.08, 0.032 + i * 0.011], r: [-0.14, 0, 0] })); });
		[-1.45, 1.15].forEach((q) => { fill('#d85a2a', q - 0.19, q + 0.19, 0, 0.05, f + 0.42, f + 0.8); K.add(CY(0.04, 0.15, 0.6, 14), '#ee6b32', { p: [q, 0.34, f + 0.61] }).add(CY(0.083, 0.107, 0.13, 14), '#f7f4ec', { p: [q, 0.38, f + 0.61] }); });
		plant(-2.9, f + 0.42, 0, '#b4633f', 0.75);
		});
		done();
		const c = Math.cos(ry), s = Math.sin(ry), spot = (a, b) => [x + a * c + b * s, z - a * s + b * c];
		solids.box(x, z, ry, w, zg + 0.1 + f, y - 4, y + 3.4, 0, (zg + 0.1 - f) / 2);
		[-1, 1].forEach((e) => { solids.box(x, z, ry, 0.47, 0.6, y - 4, y + 11, e * (X - 0.22), f - 0.18); solids.box(x, z, ry, 0.3, 0.32, y - 4, y + 3.4, e * (X - 0.14), 1.66); });
		solids.box(x, z, ry, w, f - zc + 0.1, y + 2.86, y + HF + 0.3, 0, (f + zc + 0.1) / 2); solids.box(x, z, ry, w - 0.5, 1.9, y + HF, y + HF + 1, 0, 1.5); solids.box(x, z, ry, w + 0.6, 1.1, y + 10.9, y + 11.4, 0, f); solids.box(x, z, ry, w, 0.6, y + 11.2, y + 12.6, 0, f - 0.1); solids.box(x, z, ry, 2.7, 0.6, y + 12.4, y + 13.4, 0, f - 0.1);
		solids.box(x, z, ry, 5.3, 0.9, y + 7.9, y + 8.8, 0, f + 0.42); solids.box(x, z, ry, 0.36, 1.2, y + 7.4, y + 9.8, X - 0.2, f + 0.66);
		solids.box(x, z, ry, w, zc + f, y - 4, y + HR, 0, (zc - f) / 2); solids.box(x, z, ry, w, 1.2, y + HR - 0.1, y + HR + 0.7, 0, (zr - f) / 2);
		solids.round(...spot(1.72, 2.25), 0.62, y - 3, y + 1.1); solids.round(...spot(2.32, f - 0.3), 0.24, y - 3, y + 2.2, true); solids.box(x, z, ry, 0.65, 0.35, y - 3, y + 1.3, -1.7, 1.96); [-1.45, 1.15].forEach((e) => solids.round(...spot(e, f + 0.61), 0.2, y - 3, y + 0.66)); solids.box(x, z, ry, 0.4, 0.4, y - 3, y + 0.6, -2.9, f + 0.42);
	};

	// ── the fried chicken shop ──────────────────────────────────────────────
	/**
	 * Hot-Star Large Fried Chicken (豪大大雞排), the second shop in Shilin night market, Taipei: a hole in an old house under a
	 * cream awning that reaches far over the lane. A lightbox as wide as the shop, blue strips of notices below it, and a
	 * steel counter lit from within, where cutlets as big as a face drain on a rack before they go into paper bags.
	 */
	const fried = (x, z, ry) => {
		const w = 7.4, d = 5.8, f = d / 2, G = 4.3, H = 7.7, y = site(x, z, ry, w, d), solid = block(x, z, ry, y), GREY = '#aeb1ab', PALE = '#dfe4e4', INK = '#1b3f9e';
		K.add(BX(w, 0.14, d), '#66686a', { p: [0, 0.07, 0], m: 13 }).add(BX(w, G - 0.14, 3), '#b3aea4', { p: [0, G / 2 + 0.07, -1.4], m: 1 }).add(BX(w, 0.5, 2.8), '#77736c', { p: [0, G - 0.25, 1.5] });
		K.add(BX(0.22, G - 0.64, 2.78), '#8a5a42', { p: [-w / 2 + 0.11, G / 2 - 0.18, 1.49], m: 7 }).add(BX(0.22, G - 0.64, 2.78), '#c9cbc4', { p: [w / 2 - 0.11, G / 2 - 0.18, 1.49], m: 1 });
		// two posts whose blue paint is flaking off the wood
		[-1, 1].forEach((s) => { K.add(BX(0.36, G - 0.7, 0.34), '#3f6272', { p: [s * (w / 2 - 0.15), G / 2 - 0.21, f - 0.06], m: 2 }); for (let i = 0; i < 6; i++) K.add(BX(0.08 + rnd(i) * 0.1, 0.12 + rnd(i + 4) * 0.3, 0.02), i % 2 ? '#b8512e' : '#6b4230', { p: [s * (w / 2 - 0.15) + (rnd(i + 9) - 0.5) * 0.1, 0.5 + i * 0.42, f + 0.115] }); });
		// inside: cupboards of steel, a white wall with everything the cooks hang on it
		K.add(BX(w - 0.46, 3.3, 0.05), '#f1f0e9', { p: [0, 1.85, 0.13], m: 1 }).add(BX(3.7, 2.7, 0.5), '#a9b1b2', { p: [-1.6, 1.5, 0.4], k: 1 });
		[1.0, 2.05].forEach((h) => K.add(BX(3.6, 0.03, 0.02), '#6d7678', { p: [-1.6, h, 0.665] })); [-2.5, -1.6, -0.7].forEach((q) => K.add(BX(0.03, 2.6, 0.02), '#6d7678', { p: [q, 1.5, 0.66] }).add(BX(0.03, 0.2, 0.05), '#3f4648', { p: [q - 0.12, 1.5, 0.69] }));
		K.add(CY(0.02, 0.02, 2.2, 6), STEEL, { p: [1.7, 2.45, 0.3], r: [0, 0, half] });
		[['#f4f4f0', 0.8, 0.5, 1], ['#1f9a94', 1.12, 0.62, 1], ['#26282b', 1.45, 1, 0.5], ['#5d6652', 1.72, 0.8, 0.3], ['#26282b', 2.0, 1.1, 0.5], ['#d8322a', 2.32, 0.4, 0.9], ['#f4f4f0', 2.6, 0.56, 1]].forEach(([c, q, h, t]) => K.add(SP(0.15, 8, 6), c, { p: [q, 2.4 - h / 2, 0.36], s: [0.9, h * 3.3, t * 0.8] }).add(CY(0.01, 0.01, 0.1, 4), '#55595b', { p: [q, 2.42, 0.32] }));
		K.add(BX(0.2, 0.32, 0.1), '#cfccba', { p: [3.18, 2.2, 0.22] }).add(BX(0.16, 0.24, 0.1), '#d9d6c6', { p: [3.18, 1.8, 0.22] }).add(TUBE([[3.18, 1.7, 0.2], [3.2, 1, 0.2], [2.9, 0.3, 0.2]], 0.02, 8, 4), '#2b2d2e').add(BX(0.4, 0.5, 0.03), '#ffffff', { p: [2.9, 1.7, 0.18] }).add(BX(0.3, 0.06, 0.02), '#c3231c', { p: [2.9, 1.85, 0.21] });
		// the fryer, its oil, wire baskets and hood
		K.add(BX(3.3, 0.86, 0.72), '#8f989a', { p: [-1.5, 0.57, 1.2], k: 1 }).add(BX(1.5, 0.03, 0.56), '#b67a1e', { p: [-2.2, 1.0, 1.2], k: 1 }).add(BX(1.4, 0.05, 0.6), PALE, { p: [-0.62, 1.02, 1.2], k: 1 });
		[-2.55, -1.85].forEach((q) => { K.add(CY(0.24, 0.19, 0.2, 14, true), '#aeb6b7', { p: [q, 1.08, 1.2] }).add(new T.TorusGeometry(0.24, 0.02, 5, 14), '#6d7678', { p: [q, 1.18, 1.2], r: [half, 0, 0] }).add(TUBE([[q, 1.18, 1.4], [q, 1.4, 1.62]], 0.02, 2, 5), '#33383b'); });
		K.add(BX(3.5, 0.5, 0.9), '#9aa3a5', { p: [-1.5, 2.95, 1.16], k: 1 }).add(BX(3.6, 0.07, 1), '#7b8486', { p: [-1.5, 2.68, 1.16], k: 1 });
		// a cutlet: flat, craggy, wider at one end
		const cutlet = (a, b, c, r, tint = 0, stand = 0) => { const Q = ['#c98a3a', '#d79c4a', '#b9772c', '#e3cfae'][tint]; put(a, b, c, r, () => { K.add(SP(0.17, 9, 6), Q, { p: [0, 0, 0], s: [1.15, 0.3, 0.8], r: [stand, 0, 0] }).add(SP(0.12, 7, 5), Q, { p: [0.14, 0.01, 0.03], s: [1.1, 0.34, 0.8], r: [stand, 0.4, 0] }); for (let i = 0; i < 6; i++) K.add(SP(0.035, 4, 3), tint === 3 ? '#efe0c6' : i % 2 ? '#e0ab5c' : '#a9671f', { p: [-0.13 + i * 0.06, 0.045 * Math.cos(stand), 0.045 * Math.sin(i * 2) + 0.045 * Math.sin(stand)] }); }); };
		// raw ones in a red tray, coated and waiting
		K.add(BX(0.9, 0.07, 0.5), '#c9242a', { p: [-0.62, 1.08, 1.2] }); [[-0.85, 0], [-0.5, 0.06], [-0.66, -0.06]].forEach(([a, b], i) => cutlet(a, 1.17 + i * 0.05, 1.2 + b, i, 3));
		// the counter: steel, white on top, its front a lit panel with the name
		const zc = f - 0.2, W = 4.7, cx = -0.95;
		K.add(BX(W, 0.94, 0.62), '#a9b1b2', { p: [cx, 0.61, zc], k: 1 }).add(BX(W + 0.1, 0.06, 0.78), '#eef0ee', { p: [cx, 1.11, zc + 0.03] }).add(BX(W + 0.12, 0.05, 0.05), STEEL, { p: [cx, 1.1, zc + 0.45], k: 1 }).add(BX(4.0, 0.84, 0.06), '#f7fcff', { p: [cx, 0.6, zc + 0.32], m: 6 }); sign('hotCounter', 3.8, 0.814, [cx, 0.6, zc + 0.39], [0, 0, 0], 6);
		K.add(BX(W + 0.06, 0.12, 0.66), '#3a3f42', { p: [cx, 0.19, zc] });
		// the rack the chicken drains on: a long tray of bars on two legs, a sloping plate in front of it
		put(-1.35, 1.52, zc - 0.36, 0, () => {
			K.add(BX(3.3, 0.02, 0.6), '#4a3a28', { p: [0, -0.05, 0] }).add(BX(3.36, 0.17, 0.04), '#8b9395', { p: [0, 0.0, 0.31], k: 1 }).add(BX(3.36, 0.26, 0.04), '#8b9395', { p: [0, 0.05, -0.31], k: 1 });
			[-1, 1].forEach((s) => K.add(BX(0.04, 0.17, 0.62), '#8b9395', { p: [s * 1.68, 0, 0], k: 1 }).add(BX(0.09, 0.5, 0.09), '#737c7e', { p: [s * 1.5, -0.3, 0.22] }).add(BX(0.09, 0.5, 0.09), '#737c7e', { p: [s * 1.5, -0.3, -0.22] }));
			for (let i = 0; i < 26; i++) K.add(BX(0.022, 0.02, 0.6), '#b9c1c2', { p: [-1.6 + i * 0.128, 0.01, 0] });
			[[-1.3, 0.05, 0.3], [-0.98, -0.08, 1.2], [-0.62, 0.06, 2.2], [-0.3, -0.05, 0.6], [0.1, 0.04, 1.7]].forEach(([a, b, r], i) => cutlet(a, 0.08, b, r, i % 3)); [[-1.12, 0.6], [-0.75, 1.9], [-0.42, 0.2]].forEach(([a, r], i) => cutlet(a, 0.17, -0.04, r, (i + 1) % 3));
			K.add(CY(0.2, 0.22, 0.15, 18), STEEL, { p: [0.75, 0.1, -0.02], k: 1 }).add(BX(1.7, 0.02, 0.36), '#b0906c', { p: [0.5, -0.18, 0.46], r: [0.75, 0, 0] });
			for (let i = 0; i < 8; i++) K.add(SP(0.03, 4, 3), '#c98a3a', { p: [0.3 + rnd(i) * 1.2, 0.035, (rnd(i + 3) - 0.5) * 0.4] });
			K.add(TUBE([[1.2, 0.05, 0.1], [1.4, 0.1, 0.18], [1.62, 0.18, 0.36]], 0.014, 5, 4), '#8d9698').add(TUBE([[1.2, 0.05, 0.16], [1.4, 0.13, 0.22], [1.62, 0.18, 0.36]], 0.014, 5, 4), '#8d9698');
		});
		// paper bags, white and blue, in their box; pepper and chilli; a cloth; the till
		K.add(BX(0.5, 0.2, 0.24), '#9aa3a5', { p: [0.75, 1.24, zc + 0.2], k: 1 }); for (let i = 0; i < 7; i++) K.add(BX(0.05, 0.3, 0.2), i % 2 ? '#2b5fc0' : '#ffffff', { p: [0.56 + i * 0.06, 1.34, zc + 0.2], r: [0, 0, -0.1] });
		[['#d8322a', 0.22], ['#e8b23c', 0.36]].forEach(([c, q]) => K.add(CY(0.05, 0.055, 0.2, 9), c, { p: [q, 1.24, zc + 0.25] }).add(CY(0.015, 0.05, 0.08, 8), '#f4f4ee', { p: [q, 1.38, zc + 0.25] })); K.add(BX(0.42, 0.05, 0.24), '#6a4a86', { p: [-2.9, 1.165, zc + 0.24], r: [0, 0.2, 0] }).add(BX(0.34, 0.06, 0.24), '#ef9a92', { p: [-2.4, 1.17, zc + 0.27] }).add(BX(0.4, 0.26, 0.3), '#e4e6e2', { p: [1.12, 1.27, zc - 0.1] }).add(BX(0.3, 0.16, 0.02), '#2f3b40', { p: [1.12, 1.44, zc - 0.05], r: [-0.4, 0, 0] });
		// the way in for the cooks: a step, and a steel fridge
		K.add(BX(0.9, 0.12, 0.6), '#55595b', { p: [1.95, 0.2, f - 0.1], m: 7 }).add(BX(0.8, 1.35, 0.62), '#b9c0c1', { p: [2.95, 0.82, f - 0.5], k: 1 }).add(BX(0.03, 1.2, 0.02), '#6d7678', { p: [2.95, 0.82, f - 0.18] }).add(BX(0.04, 0.3, 0.05), '#454c4e', { p: [2.88, 0.95, f - 0.16] }).add(BX(0.6, 0.3, 0.5), '#f1f1ec', { p: [2.95, 1.65, f - 0.5] });
		// the lightbox, tubes of light under it, and the blue notices
		K.add(BX(6.62, 1.5, 0.46), '#c7d0d3', { p: [-0.1, 3.62, f + 0.26] }); sign('hot', 6.54, 1.412, [-0.1, 3.62, f + 0.535], [0, 0, 0], 6);
		[-2.2, -0.1, 2].forEach((q) => K.add(BX(1.95, 0.06, 0.06), '#ffffff', { p: [q, 2.79, f + 0.38], m: 6 }).add(BX(2, 0.05, 0.12), '#e4e8e8', { p: [q, 2.845, f + 0.38] }));
		K.add(BX(6.5, 0.4, 0.05), '#0f6a92', { p: [-0.1, 2.56, f + 0.16] }); sign('hotStrip', 6.4, 0.364, [-0.1, 2.56, f + 0.225]);
		K.add(BX(2.9, 0.5, 0.05), '#156f84', { p: [0.95, 2.08, f + 0.04] }); sign('hotRule', 2.8, 0.45, [0.95, 2.08, f + 0.105]); [-0.3, 2.2].forEach((q) => K.add(BX(0.02, 0.2, 0.02), '#55595b', { p: [q, 2.36, f + 0.05] }));
		// the awning: a cream sheet on three folding arms, green along its edge
		const sheet = (u, v) => [mix(-4.3, 4.3, u), 5.02 - 0.5 * v - 0.1 * Math.sin(v * Math.PI) * (0.6 + 0.4 * Math.sin(u * 19)), f + 0.1 + 2.7 * v];
		K.add(cloth(22, 6, sheet, 8.6, 2.8), '#ddd6c2').add(cloth(22, 6, (u, v) => { const p = sheet(1 - u, v); return [p[0], p[1] - 0.04, p[2]]; }, 8.6, 2.8), '#cbc3ae').add(CY(0.07, 0.07, 8.6, 8), '#56704a', { p: [0, 4.5, f + 2.8], r: [0, 0, half] });
		K.add(cloth(44, 1, (u, v) => [mix(-4.3, 4.3, u), 4.47 - v * (0.2 + 0.05 * Math.sin(u * 138)), f + 2.87]), '#5f7d50').add(CY(0.12, 0.12, 8.6, 10), '#a7adad', { p: [0, 5.08, f + 0.16], r: [0, 0, half] });
		[-3, 0.4, 3.4].forEach((q) => { const P = [[q, 4.72, f + 0.12], [q - 0.75, 4.55, f + 1.4], [q, 4.42, f + 2.75]]; [0, 1].forEach((i) => K.add(TUBE([P[i], P[i + 1]], 0.045, 2, 4), '#d3d8d8', { k: 1 })); K.add(CY(0.07, 0.07, 0.14, 8), '#8d9698', { p: P[1] }); });
		// a floodlight and a camera on the wall, a knot of cables
		K.add(BX(0.34, 0.2, 0.12), '#1f2325', { p: [3.45, 4.05, f + 0.3], r: [0.5, 0, 0] }).add(BX(0.14, 0.13, 0.32), '#e4e6e2', { p: [-3.55, 2.95, f + 0.25], r: [0.2, 0.3, 0] }); [0, 1, 2].forEach((i) => K.add(TUBE([[-3.7, 4.3 + i * 0.1, f + 0.06], [-1.5, 5.32 - i * 0.12, f + 0.05], [1.5, 5.25 + i * 0.1, f + 0.05], [3.7, 5.45 - i * 0.1, f + 0.06]], 0.018, 16, 4), '#26292b'));
		// the old house above: grey tiles, a patch of tin, windows with coolers under them
		K.add(BX(w, H - G, d), GREY, { p: [0, G + (H - G) / 2, 0], m: 12 }).add(BX(2.3, 1.7, 0.06), '#8a7a66', { p: [2.35, 6.45, f + 0.03], m: 7 });
		[-2.5, -0.4].forEach((q, i) => boxed(q, 6.4, f, 1.55, 1.2, i, '#5d4436')); cage(2.35, 6.4, f + 0.06, 1.5, 1, 1); cooler(-1.45, 5.58, f); K.add(TUBE([[1, 5.2, f + 0.08], [1, 7.7, f + 0.08]], 0.05, 2, 6), '#cfc9bb').add(BX(w + 0.16, 0.14, 0.3), '#8f8c84', { p: [0, 7.5, f + 0.08] });
		// outside on the ground: boxes of foam, oil in square tins, a bin, bags for the queue
		[[2.35, 0.2, 0.5], [2.35, 0.56, 0.46], [2.98, 0.2, 0.5]].forEach(([a, h, q], i) => K.add(BX(0.56, 0.36, 0.42), i % 2 ? '#e8ecec' : '#f7f8f5', { p: [a, h - 0.02, f + q], r: [0, i * 0.12, 0] }).add(BX(0.6, 0.05, 0.46), '#ffffff', { p: [a, h + 0.16, f + q], r: [0, i * 0.12, 0] }));
		K.add(CY(0.24, 0.2, 0.7, 14), '#3c7a56', { p: [3.55, 0.35, f + 0.75] }).add(CY(0.26, 0.26, 0.05, 14), '#2d5f43', { p: [3.55, 0.72, f + 0.75] }); [0, 1, 2].forEach((i) => K.add(BX(0.03, 0.42, 0.3), '#f4f6f6', { p: [cx + 2.38 + i * 0.05, 0.72, zc + 0.02], r: [0, 0, 0.05 * i] })); K.add(BX(0.02, 0.18, 0.2), INK, { p: [cx + 2.53, 0.7, zc + 0.02], r: [0, 0, 0.1] });
		// the flue: out through the left wall, up the house and over the roof
		put(0, 0, 0, -half, () => {
			const g = w / 2;
			K.add(TUBE([[1.1, 2.95, g - 0.2], [1.1, 2.98, g + 0.28], [1.1, 3.4, g + 0.38], [1.1, H + 1.2, g + 0.38]], 0.25, 26, 12), STEEL, { k: 1 }); for (let h = 3.7; h < H + 1; h += 0.7) K.add(new T.TorusGeometry(0.26, 0.022, 4, 14), '#8d9698', { p: [1.1, h, g + 0.38], r: [half, 0, 0] }); K.add(CY(0.4, 0.4, 0.08, 14), '#9aa3a5', { p: [1.1, H + 1.42, g + 0.38] }).add(CY(0.2, 0.2, 0.22, 10), '#7b8486', { p: [1.1, H + 1.28, g + 0.38] });
			cage(-0.9, 6.2, g, 1.5, 1.1, 3); cooler(-0.9, 4.6, g); cooler(-2, 3, g); meters(-2.4, 1.7, g); pipes(2.5, g + 0.08, 7.4); for (let i = 0; i < 5; i++) K.add(BX(0.26, 0.38, 0.26), i % 2 ? '#d9b23e' : '#c9cfcf', { p: [-0.5 + (i % 3) * 0.3, 0.2 + Math.floor(i / 3) * 0.39, g + 0.2], k: 1 }).add(BX(0.18, 0.2, 0.02), '#c3231c', { p: [-0.5 + (i % 3) * 0.3, 0.2 + Math.floor(i / 3) * 0.39, g + 0.35] });
		});
		put(0, 0, 0, half, () => { const g = w / 2; cage(-1.4, 6.2, g, 1.4, 1.1, 2); cage(1.2, 6.2, g, 1.5, 1.1, 1); K.add(BX(1.6, 1, 0.05), '#8c9190', { p: [0.9, 2.6, g + 0.01] }).add(BX(1.44, 0.84, 0.05), '#46616a', { p: [0.9, 2.6, g + 0.035], m: 4 }).add(BX(0.05, 0.86, 0.07), '#8c9190', { p: [0.9, 2.6, g + 0.04] }); cooler(-0.9, 3.4, g); cooler(-2, 3.4, g); pipes(2.4, g + 0.08, 7.4, '#b9b2a4'); K.add(BX(2.2, 1.1, 0.04), '#9a5b45', { p: [-0.9, 0.7, g + 0.01], m: 10 }); });
		put(0, 0, 0, Math.PI, () => { cage(-2.2, 6.2, f, 1.6, 1.1, 1); cage(0.3, 6.2, f, 1.6, 1.1, 2); boxed(2.4, 6.2, f, 1.1, 1.1, 1, '#8c9190'); K.add(BX(2.4, 2.5, 0.06), '#8d9597', { p: [-1.7, 1.4, f + 0.02], m: 7 }).add(BX(2.6, 0.34, 0.34), '#a7adad', { p: [-1.7, 2.8, f + 0.16] }).add(BX(0.9, 2, 0.08), '#6b4a3a', { p: [0.8, 1.14, f + 0.02], m: 7 }).add(SP(0.05, 6, 5), BRASS, { p: [1.16, 1.14, f + 0.09] }).add(BX(1.3, 0.07, 0.7), '#a7553d', { p: [0.8, 2.4, f + 0.3], r: [0.16, 0, 0], m: 7 }); cooler(2.3, 3.2, f); [2.0, 2.4, 2.8].forEach((q, i) => gas(q, f + 0.3, i === 1 ? '#a9583f' : '#8f9c96')); pipes(3.35, f + 0.08, 7.4); });
		parapet(w, d, H, 0, '#a19f97'); shed(1.2, H + 0.05, -0.9, 3.2, 1.7, 2.8, '#9a9f98', '#8a4a38'); tank(-1.7, H + 0.05, -1.5);
		done();
		solid(w, d + 0.3, -4, H + 0.6, 0, 0.1); solid(6.8, 0.7, 2.7, 4.4, -0.1, f + 0.25); solid(8.7, 2.9, 4.2, 5.2, 0, f + 1.45); solid(0.7, 0.7, 2.6, H + 1.5, -w / 2 - 0.38, 1.1);
		solid(1.3, 0.6, -3, 0.8, 2.65, f + 0.48); solid(0.55, 0.55, -3, 0.8, 3.55, f + 0.75); solid(0.5, 1.1, -3, 0.85, -w / 2 - 0.2, -0.2); solid(1.4, 0.5, -3, 1.05, -2.4, -f - 0.3); solid(3.7, 3.3, H, H + 2.2, 1.2, -0.9); solid(1.3, 1.3, H, H + 2.3, -1.7, -1.5);
	};
	return { tea, beef, dumplings, rice, books, fried };
}
