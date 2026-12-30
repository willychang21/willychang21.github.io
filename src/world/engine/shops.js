// The shops of Taipei. No two share a building: each is modelled on photographs of its own kind of
// place, from the wall behind the drainpipes to what is on the counter.
import * as T from 'three';
import { rnd } from './terrain.js';
import { masonry } from './taiwan.js';

export function shops(K, at, B, solids, { sign, letter }) {
	const { BX, CY, SP, LA, TUBE, O } = B,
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
	const table = (x, z, c = STEEL, round = false, y = 0) => {
		K.add(round ? CY(0.55, 0.55, 0.05, 24) : BX(1.1, 0.05, 0.75), c, { p: [x, y + 0.76, z], k: c === STEEL ? 1 : 0 });
		[[-0.36, 0.36], [0.36, -0.36]].forEach(([a, b]) => [-0.24, 0.24].forEach((q) => K.add(TUBE([[x + a, y, z + q], [x + b, y + 0.74, z + q]], 0.022, 2, 5), '#9aa3a6')));
		K.add(CY(0.07, 0.06, 0.16, 10), '#8d3b2c', { p: [x + 0.22, y + 0.86, z] });
		for (let i = 0; i < 6; i++) K.add(CY(0.008, 0.008, 0.26, 4), '#d9b98a', { p: [x + 0.2 + rnd(i) * 0.05, y + 0.96, z - 0.02 + rnd(i + 5) * 0.04], r: [0.1 - rnd(i) * 0.2, 0, 0.1 - rnd(i + 3) * 0.2] });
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

	// ── the soup dumpling house ─────────────────────────────────────────────
	/** Soup dumplings: a narrow four-storey front of combed grey stone, red letters over a brass and terrazzo entrance, the kitchen behind glass. */
	const dumplings = (x, z, ry) => {
		const w = 7.4, d = 6.8, F = 2.5, G = 3.7, H = G + F * 3, y = site(x, z, ry, w, d), GREY = '#a5a29c', f = d / 2;
		K.add(BX(w, H - G, d), GREY, { p: [0, G + (H - G) / 2, 0], m: 14 }).add(BX(w, G, d - 2), '#a39f99', { p: [0, G / 2, -1], m: 14 }).add(BX(w + 0.12, 0.5, d + 0.12), '#6f6c69', { p: [0, H + 0.1, 0] });
		// a dark ribbon of windows on each floor
		for (let i = 0; i < 3; i++) {
			const h = G + F * i + 1.45;
			K.add(BX(w - 1.5, 1.05, 0.16), '#2c3236', { p: [0.1, h, f + 0.02] });
			for (let k = 0; k < 5; k++) K.add(BX(1.06, 0.88, 0.05), i === 1 && k === 3 ? '#ffdf9e' : '#3d5964', { p: [0.1 + (k - 2) * 1.14, h, f + 0.1], m: i === 1 && k === 3 ? 6 : 4 });
			K.add(BX(w - 1.3, 0.1, 0.3), '#a8a49e', { p: [0.1, h - 0.6, f + 0.08] });
			put(0, 0, 0, Math.PI, () => { cage(-1.9, h, f, 1.6, 1.1, i === 1 ? 3 : 1); cage(0.6, h, f, 1.4, 1.1, 2); });
			[-1, 1].forEach((s) => put(0, 0, 0, s * half, () => { K.add(BX(1.2, 1, 0.1), '#c7ccc9', { p: [-0.6, h, w / 2] }).add(BX(1.05, 0.86, 0.06), '#3d5964', { p: [-0.6, h, w / 2 + 0.04], m: 4 }).add(BX(0.06, 0.9, 0.08), '#c7ccc9', { p: [-0.6, h, w / 2 + 0.05] }).add(BX(1.4, 0.1, 0.24), '#8f8b85', { p: [-0.6, h - 0.55, w / 2 + 0.1] }); if (i) cooler(1.6, h - 0.2, w / 2); }));
		}
		put(0, 0, 0, Math.PI, () => { pipes(2.7, f + 0.08, H - 0.5); K.add(BX(1, 2.1, 0.1), '#5d6468', { p: [1, 1.15, f + 0.02] }); K.add(BX(0.8, 0.8, 0.7), STEEL, { p: [-1.4, 2.6, f + 0.3], k: 1 }).add(BX(0.5, H - 2.6, 0.5), STEEL, { p: [-3, H / 2 + 1.4, f + 0.3], k: 1 }).add(TUBE([[-1.4, 2.6, f + 0.3], [-3, 2.7, f + 0.3]], 0.24, 4, 10), STEEL, { k: 1 }); });
		// the letters: solid, red, standing off the stone
		[...'小籠包'].forEach((c, i) => { const q = -1.5 + i * 1.55; letter(c, 1.08, 0.14, '#ee2a20', [q, G + 0.4, f + 0.24], { fat: 17 }); });
		// the red cloth down the edge of the front
		K.add(BX(0.92, 2.9, 0.06), '#c4211c', { p: [w / 2 - 0.42, H - 1.75, f + 0.5] }).add(BX(0.05, 0.05, 0.6), '#5a5f62', { p: [w / 2 - 0.42, H - 0.34, f + 0.3] }).add(CY(0.03, 0.03, 1.05, 6), '#5a5f62', { p: [w / 2 - 0.42, H - 0.3, f + 0.5], r: [0, 0, half] });
		sign('baoFlag', 0.88, 2.42, [w / 2 - 0.42, H - 1.78, f + 0.545]);
		// the arcade: terrazzo floor and piers, white vaults lined with timber
		K.add(BX(w + 0.4, 0.2, 3), '#cfc8bb', { p: [0, 0.1, f - 0.5], m: 13 });
		[-1, 1].forEach((s) => K.add(BX(0.6, G - 0.2, 0.6), '#8f8b87', { p: [s * (w / 2 - 0.32), G / 2 + 0.1, f - 0.32], m: 13 }));
		[-2.05, 0, 2.05].forEach((q) => K.add(cloth(10, 1, (u, v) => { const a = Math.PI * u; return [q - Math.cos(a) * 0.93, G - 0.62 + Math.sin(a) * 0.5, f - 2 + v * 1.9]; }, 3, 2), '#9a5733', { m: 2 }).add(cloth(10, 1, (u, v) => { const a = Math.PI * (1 - u); return [q - Math.cos(a) * 0.93, G - 0.62 + Math.sin(a) * 0.5, f - 2 + v * 1.9]; }, 3, 2), '#9a5733', { m: 2 }));
		[-3.1, -1.025, 1.025, 3.1].forEach((q) => K.add(BX(0.24, 0.62, 1.9), '#f4f1ea', { p: [q, G - 0.36, f - 1.05] }));
		K.add(BX(w, 0.3, 0.2), '#f4f1ea', { p: [0, G - 0.06, f - 0.06] });
		// the kitchen window, framed in brass
		const zb = f - 1.98;
		K.add(BX(3.5, 1.75, 0.08), '#fff6df', { p: [-1.75, 1.95, zb], m: 6 }).add(BX(3.4, 0.9, 0.12), '#8f8b87', { p: [-1.75, 0.6, zb + 0.02], m: 13 });
		[-3.5, -1.75, 0].forEach((q) => K.add(BX(0.09, 1.85, 0.14), BRASS, { p: [q, 1.95, zb + 0.08], k: 1 }));
		[1.05, 2.85].forEach((h) => K.add(BX(3.6, 0.09, 0.14), BRASS, { p: [-1.75, h, zb + 0.08], k: 1 }));
		K.add(BX(3.4, 0.06, 0.5), STEEL, { p: [-1.75, 1.28, zb + 0.32], k: 1 });
		[[-3.15, 5], [-2.5, 7], [-1.85, 4]].forEach(([q, n]) => steamers(q, 1.3, zb + 0.34, n, 0.27));
		K.add(CY(0.3, 0.3, 0.12, 20), '#d9b27a', { p: [-1.05, 1.36, zb + 0.34], m: 7 }); [[0, 0], [0.14, 0.05], [-0.13, 0.07], [0.02, -0.14], [-0.02, 0.17]].forEach(([a, b]) => dumpling(-1.05 + a, 1.4, zb + 0.34 + b, 0.42));
		// two cooks at the bench, seen through the glass
		[-2.95, -0.62].forEach((q) => K.add(CY(0.2, 0.26, 0.6, 12), '#ffffff', { p: [q, 1.62, zb + 0.12] }).add(SP(0.13, 12, 8), '#f0c6a0', { p: [q, 2.05, zb + 0.12] }).add(CY(0.15, 0.13, 0.13, 14), '#ffffff', { p: [q, 2.18, zb + 0.12] }));
		// four terrazzo steps up to the glass door, between brass rails
		for (let i = 0; i < 4; i++) K.add(BX(2.7, 0.19, 0.34), i % 2 ? '#a49e95' : '#b1aba2', { p: [1.95, 0.29 + i * 0.19, zb + 1.32 - i * 0.34], m: 13 }).add(BX(2.7, 0.03, 0.04), BRASS, { p: [1.95, 0.39 + i * 0.19, zb + 1.49 - i * 0.34], k: 1 });
		for (let i = 0; i < 4; i++) K.add(BX(2.7, 0.2 + i * 0.19, 0.34), '#a49e95', { p: [1.95, (0.2 + i * 0.19) / 2 + 0.1, zb + 1.32 - i * 0.34], m: 13 });
		K.add(BX(2.6, 2.3, 0.06), '#ffe7ba', { p: [1.95, 2.05, zb + 0.01], m: 6 });
		[0.65, 1.95, 3.25].forEach((q) => K.add(BX(0.08, 2.4, 0.12), BRASS, { p: [q, 2.05, zb + 0.06], k: 1 }));
		[-1, 1].forEach((s) => K.add(TUBE([[1.95 + s * 1.28, 0.2, zb + 1.5], [1.95 + s * 1.28, 1.15, zb + 1.5], [1.95 + s * 1.28, 1.9, zb + 0.3], [1.95 + s * 1.28, 0.9, zb + 0.3]], 0.035, 16, 6), BRASS, { k: 1 }));
		[0.95, 2.95].forEach((q) => K.add(SP(0.17, 14, 10), '#fff6de', { p: [q, 2.95, zb + 0.4], m: 6 }).add(BX(0.02, 0.5, 0.02), '#6b6256', { p: [q, 3.3, zb + 0.4] }));
		// the desk where numbers are given out, with a queue of brass posts
		K.add(BX(1, 1.05, 0.6), '#9a5a34', { p: [-0.35, 0.72, f - 0.5], m: 2 }).add(BX(1.1, 0.07, 0.7), '#7a4326', { p: [-0.35, 1.28, f - 0.5] }).add(BX(0.42, 0.3, 0.06), '#23282b', { p: [-0.45, 1.5, f - 0.5], r: [-0.2, 0, 0] }).add(BX(0.36, 0.22, 0.02), '#ff5a43', { p: [-0.45, 1.51, f - 0.46], r: [-0.2, 0, 0], m: 6 });
		[-3.1, -2, -0.9].forEach((q) => K.add(CY(0.03, 0.03, 0.9, 8), BRASS, { p: [q, 0.6, f + 0.55], k: 1 }).add(CY(0.16, 0.18, 0.05, 14), BRASS, { p: [q, 0.2, f + 0.55], k: 1 }).add(SP(0.05, 8, 6), BRASS, { p: [q, 1.07, f + 0.55], k: 1 }));
		[-3.1, -2].forEach((q) => K.add(TUBE([[q, 1, f + 0.55], [q + 0.55, 0.78, f + 0.55], [q + 1.1, 1, f + 0.55]], 0.035, 10, 6), '#a81f1c'));
		// an enormous steamer of dumplings on a red drum
		put(2.7, 0, f + 1.75, -0.2, () => {
			K.add(CY(0.62, 0.86, 0.85, 32), '#c4211c', { p: [0, 0.42, 0] }).add(CY(0.66, 0.66, 0.06, 32), BRASS, { p: [0, 0.87, 0], k: 1 });
			K.add(CY(1.1, 1.1, 0.42, 36, true), '#d6ad72', { p: [0, 1.12, 0], m: 7 }).add(CY(1.04, 1.04, 0.1, 36), '#e9d2a6', { p: [0, 1.06, 0] }).add(new T.TorusGeometry(1.1, 0.05, 6, 36), '#a87c46', { p: [0, 1.33, 0], r: [half, 0, 0] }).add(new T.TorusGeometry(1.11, 0.04, 6, 36), '#a87c46', { p: [0, 0.98, 0], r: [half, 0, 0] });
			[[0, 0], [0.62, 0], [0.31, 0.54], [-0.31, 0.54], [-0.62, 0], [-0.31, -0.54], [0.31, -0.54]].forEach(([a, b]) => dumpling(a, 1.11, b, 1.42));
		});
		// the top of the building
		tank(1.9, H + 0.3, -1.6); K.add(BX(2.8, 2, 2.6), '#b0aca4', { p: [-1.4, H + 1.3, -1.4], m: 1 }).add(BX(3.2, 0.12, 3), '#6f8f8a', { p: [-1.4, H + 2.36, -1.4], r: [0.06, 0, 0], m: 7 }).add(BX(0.8, 1.6, 0.06), '#6a7276', { p: [-1.4, H + 1.1, -0.08] });
		done();
		solids.box(x, z, ry, w, d - 2, y - 4, y + G, 0, -1);
		solids.box(x, z, ry, 2.7, 1.5, y - 3, y + 0.75, 1.95, f - 1.2);
		solids.box(x, z, ry, 1.1, 0.7, y - 3, y + 1.6, -0.35, f - 0.5);
		[-1, 1].forEach((s) => solids.box(x, z, ry, 0.7, 0.7, y - 3, y + G, s * (w / 2 - 0.32), f - 0.32));
		solids.box(x, z, ry, w + 0.1, d + 0.4, y + G - 0.3, y + H + 0.4, 0, 0.1);
		solids.box(x, z, ry, 3.2, 3, y + H, y + H + 2.5, -1.4, -1.4);
		solids.box(x, z, ry, 2.4, 0.3, y - 3, y + 1.1, -2, f + 0.55);
		const c = Math.cos(ry), s = Math.sin(ry);
		solids.round(x + 2.7 * c + (f + 1.75) * s, z - 2.7 * s + (f + 1.75) * c, 1.18, y - 3, y + 1.5);
	};

	// ── the braised pork rice stall ─────────────────────────────────────────
	/** Braised pork on rice: a corner of the market, open to the street under an orange awning, all steel trays and yellow signs. */
	const rice = (x, z, ry) => {
		const w = 7.6, d = 6.6, F = 2.7, G = 3.1, H = G + F * 2, y = site(x, z, ry, w, d), TILE = '#e9e6d9', f = d / 2;
		K.add(BX(w, H - G, d), TILE, { p: [0, G + (H - G) / 2, 0], m: 12 }).add(BX(w, G, 0.3), '#d9d5c6', { p: [0, G / 2, -f + 0.15], m: 12 }).add(BX(0.3, G, d - 1.4), '#cfe3da', { p: [-w / 2 + 0.15, G / 2, -0.7], m: 12 }).add(BX(w, 0.12, d), '#b6b0a4', { p: [0, 0.06, 0], m: 13 });
		// inside: a pale green wall, a strip light, posters, shelves of drinks
		K.add(BX(w - 0.6, G - 0.3, 0.06), '#e4f0dd', { p: [0, G / 2, -f + 0.34], m: 1 }).add(BX(3, 0.08, 0.16), '#ffffff', { p: [0, G - 0.2, -0.5], m: 6 }).add(BX(3, 0.08, 0.16), '#ffffff', { p: [0, G - 0.2, 1.4], m: 6 });
		K.add(BX(1.4, 2, 0.7), '#dfe6e8', { p: [-2.7, 1.1, -f + 0.8] }).add(BX(1.2, 1.7, 0.04), '#8fc7d6', { p: [-2.7, 1.15, -f + 1.17], m: 4 });
		for (let r = 0; r < 4; r++) for (let i = 0; i < 6; i++) K.add(CY(0.06, 0.06, 0.24, 8), ['#d8322a', '#3f9d5a', '#f0b63a', '#3f74c0'][(i + r) % 4], { p: [-3.18 + i * 0.19, 0.55 + r * 0.42, -f + 1.24] });
		[[0.2, '#e2574c'], [1.1, '#f0c04a'], [2, '#5b8fc0']].forEach(([q, c]) => K.add(BX(0.6, 0.85, 0.02), c, { p: [q, 1.9, -f + 0.39] }).add(BX(0.42, 0.3, 0.03), '#fff8e8', { p: [q, 2.05, -f + 0.395] }));
		[-1, 1].forEach((s) => K.add(BX(0.5, G, 0.5), '#e4dfcf', { p: [s * (w / 2 - 0.27), G / 2, f - 0.27], m: 12 }));
		K.add(BX(0.4, G, 0.4), '#e4dfcf', { p: [w / 2 - 0.22, G / 2, -f + 1.4], m: 12 }).add(BX(w + 0.06, 0.5, 0.3), '#c9c3b2', { p: [0, G - 0.05, f] });
		// the awning: orange canvas with a green hem, on steel arms
		const sag = (u, v) => [mix(-w / 2 - 0.5, w / 2 + 0.5, u), G + 0.42 - v * 0.6 - 0.09 * Math.sin(v * Math.PI) - 0.04 * Math.abs(Math.sin(u * 15)), f + v * 3];
		K.add(cloth(30, 6, sag, w, 3), '#e07b34').add(cloth(30, 6, (u, v) => { const p = sag(1 - u, v); return [p[0], p[1] - 0.04, p[2]]; }, w, 3), '#c5622a');
		K.add(cloth(36, 1, (u, v) => { const p = sag(u, 1); return [p[0], p[1] - v * (0.34 + 0.05 * Math.sin(u * 60)), p[2] + 0.02]; }), '#3f8d53').add(cloth(36, 1, (u, v) => { const p = sag(1 - u, 1); return [p[0], p[1] - v * 0.34, p[2] - 0.01]; }), '#35784a');
		[-1, 1].forEach((s) => { K.add(CY(0.045, 0.045, 3, 8), STEEL, { p: [s * (w / 2 + 0.3), 1.42, f + 2.9], k: 1 }).add(TUBE([[s * (w / 2 + 0.3), 2.72, f + 2.95], [s * (w / 2 + 0.3), 3.4, f]], 0.035, 2, 6), STEEL, { k: 1 }); });
		// the counter: twelve trays of dishes behind glass, the pot of pork, the rice
		put(1.75, 0, f + 0.55, 0, () => {
			K.add(BX(3.5, 0.82, 1.25), STEEL, { p: [0, 0.45, 0], k: 1 }).add(BX(3.6, 0.06, 1.35), '#e6eaea', { p: [0, 0.88, 0], k: 1 });
			const dish = ['#5d8f3a', '#c9632b', '#e3c07a', '#7b3a1c', '#d9d3a8', '#a33a22', '#83a94a', '#f0d27a', '#5b2a18', '#e58b3a'];
			for (let r = 0; r < 2; r++) for (let i = 0; i < 5; i++) {
				const a = -1.36 + i * 0.56, b = 0.33 - r * 0.42;
				K.add(BX(0.52, 0.07, 0.38), '#dfe4e4', { p: [a, 0.93, b] }).add(BX(0.46, 0.05, 0.32), dish[i + r * 5], { p: [a, 0.97, b] });
				for (let k = 0; k < 7; k++) K.add(SP(0.055, 5, 4), dish[(i + r * 5 + (k % 3 ? 0 : 3)) % 10], { p: [a + (rnd(k + i * 3 + r) - 0.5) * 0.36, 1, b + (rnd(k * 2 + i) - 0.5) * 0.24], s: [1.3, 0.7, 1] });
			}
			[-1.62, -0.2, 1.1].forEach((q) => K.add(BX(0.035, 0.52, 0.035), STEEL, { p: [q, 1.16, 0.6], r: [-0.2, 0, 0], k: 1 })); K.add(BX(2.76, 0.04, 0.4), '#e9f2f0', { p: [-0.26, 1.43, 0.4] });
			pot(1.42, 0.9, 0.25, 0.27, 0.4, '#4a2010'); K.add(LA([[0, 0], [0.27, 0], [0.3, 0.3], [0.26, 0.42], [0, 0.44]], 22), '#d8322a', { p: [1.4, 0.9, -0.4] }).add(CY(0.23, 0.23, 0.04, 20), '#ffffff', { p: [1.4, 1.35, -0.4] });
			for (let i = 0; i < 6; i++) bowl(-1.55, 0.92 + i * 0.07, -0.42, '#ffffff', 0.9, '#3f74c0');
			[-1.65, 1.65].forEach((q) => K.add(CY(0.03, 0.03, 1.9, 8), STEEL, { p: [q, 1.8, -0.5], k: 1 }));
			// the yellow menu, a bare bulb, plastic bags on a hook
			K.add(BX(2.5, 1.72, 0.06), '#d9b61e', { p: [0, 2.12, -0.5] }); sign('luMenu', 2.4, 1.6, [0, 2.12, -0.46], [0, 0, 0], 6);
			K.add(BX(0.02, 0.6, 0.02), '#2a2a2a', { p: [0.9, 2.3, 0.3] }).add(SP(0.09, 12, 8), '#fff1b8', { p: [0.9, 1.94, 0.3], m: 6 });
			[0, 1, 2].forEach((i) => K.add(SP(0.17, 8, 6), ['#f3b7bd', '#ffffff', '#f0a0a8'][i], { p: [1.72, 1.7 - i * 0.16, -0.42], s: [0.6, 1.2, 0.8] }));
		});
		// the lit red sign at the corner
		K.add(BX(0.36, 2.96, 0.96), '#b9bdbd', { p: [-w / 2 - 0.05, 4.7, f + 0.62] });
		[-1, 1].forEach((s) => sign('lu', 0.9, 2.88, [-w / 2 - 0.05 + s * 0.19, 4.7, f + 0.62], [0, s * half, 0], 6));
		K.add(BX(0.1, 0.1, 0.6), '#7b8387', { p: [-w / 2 - 0.05, 5.8, f + 0.2] }).add(BX(0.1, 0.1, 0.6), '#7b8387', { p: [-w / 2 - 0.05, 3.7, f + 0.2] });
		// (and the same again, flat on the pillar)
		K.add(BX(0.62, 1.9, 0.08), '#a81a18', { p: [-w / 2 + 0.27, 1.75, f + 0.04] }); sign('lu', 0.56, 1.79, [-w / 2 + 0.27, 1.75, f + 0.09], [0, 0, 0], 6);
		// steel tables and stools, one with someone's lunch
		[[-2.5, 1.3], [-1, 0.2], [-2.2, -0.9], [1.4, -1.3]].forEach(([a, b], i) => { table(a, i ? b : f + b, STEEL, false, 0.12 * +(i > 0)); [[-0.85, 0], [0.85, 0]].forEach(([p, q]) => stool(a + p, (i ? b : f + b) + q, STEEL, 0.12 * +(i > 0))); });
		bowl(-2.7, 0.79, f + 1.25, '#6b3216', 1.1); bowl(-2.3, 0.79, f + 1.4, '#d9e0b8', 0.9);
		K.add(CY(0.16, 0.2, 0.05, 16), '#4a5054', { p: [3, 0.15, -0.3] }).add(CY(0.03, 0.03, 1.2, 8), '#d9dede', { p: [3, 0.75, -0.3] }).add(new T.TorusGeometry(0.3, 0.02, 6, 24), '#7fb7d0', { p: [3, 1.5, -0.24] }).add(new T.TorusGeometry(0.18, 0.015, 6, 20), '#7fb7d0', { p: [3, 1.5, -0.2] }); for (let i = 0; i < 3; i++) K.add(SP(0.14, 8, 5), '#9fd0e4', { p: [3 + Math.sin(i * 2.1) * 0.14, 1.5 + Math.cos(i * 2.1) * 0.14, -0.26], s: [1, 1, 0.15] });
		// flats above: caged windows, washing, air conditioners
		for (let j = 0; j < 2; j++) { const h = G + F * j + 1.45; [-2.3, 0, 2.3].forEach((q, i) => cage(q, h, f, 1.75, 1.45, [1, 3, 2, 2, 1, 3][j * 3 + i])); put(0, 0, 0, Math.PI, () => [-2, 1.2].forEach((q, i) => cage(q, h, f, 1.5, 1.2, 1 + ((i + j) % 3)))); [-1, 1].forEach((s) => put(0, 0, 0, s * half, () => { cage(-1.2, h, w / 2, 1.3, 1.2, 1 + ((j + (s > 0 ? 1 : 0)) % 3)); if (j) cooler(1.4, h - 0.3, w / 2); })); K.add(BX(w + 0.08, 0.14, d + 0.08), '#cfcaba', { p: [0, G + F * j + 0.02, 0] }); }
		put(0, 0, 0, Math.PI, () => pipes(3, f + 0.08, H));
		// the roof: a tin room added on top, a tank, a line of washing
		[[0, f, w, 0.16], [0, -f, w, 0.16], [-w / 2, 0, 0.16, d], [w / 2, 0, 0.16, d]].forEach(([a, b, p, q]) => K.add(BX(p + 0.1, 0.8, q + 0.1), TILE, { p: [a, H + 0.36, b], m: 12 }));
		K.add(BX(4.2, 1.9, 3.2), '#6fa088', { p: [-1.5, H + 0.95, -1.5], m: 7 }).add(BX(4.9, 0.1, 4), '#b4523c', { p: [-1.5, H + 2.04, -1.4], r: [0.1, 0, 0], m: 7 }).add(BX(1.2, 0.8, 0.05), '#3f6f7e', { p: [-1.7, H + 1.2, 0.12], m: 4 });
		tank(2.4, H, -1.8); [1.4, 3.4].forEach((q) => K.add(CY(0.03, 0.03, 1.6, 6), '#9aa3a6', { p: [q, H + 0.8, 1.4] })); K.add(TUBE([[1.4, H + 1.55, 1.4], [3.4, H + 1.55, 1.4]], 0.012, 2, 4), '#e9ecec'); ['#5b8fc0', '#f2f0ea', '#e2574c', '#f0c04a'].forEach((c, i) => K.add(BX(0.36, 0.55 + (i % 2) * 0.14, 0.02), c, { p: [1.7 + i * 0.46, H + 1.24, 1.4] }));
		scooter(4.6, 1.2, 0.15, '#2f6fae'); plant(-4.5, 1.6, 0, '#e9e6d9', 1.1);
		done();
		solids.box(x, z, ry, w, 0.5, y - 4, y + G, 0, -f + 0.2);
		solids.box(x, z, ry, 0.4, d - 1.2, y - 4, y + G, -w / 2 + 0.15, -0.7);
		[-1, 1].forEach((s) => solids.box(x, z, ry, 0.6, 0.6, y - 4, y + G, s * (w / 2 - 0.27), f - 0.27));
		solids.box(x, z, ry, 0.5, 0.5, y - 4, y + G, w / 2 - 0.22, -f + 1.4);
		solids.box(x, z, ry, 1.5, 0.9, y - 4, y + 2.2, -2.7, -f + 0.8);
		solids.box(x, z, ry, 3.6, 1.4, y - 4, y + 1.5, 1.75, f + 0.55);
		solids.box(x, z, ry, 2.6, 0.3, y + 1.2, y + 3, 1.75, f + 0.05);
		[[-2.5, f + 1.3], [-1, 0.2], [-2.2, -0.9], [1.4, -1.3]].forEach(([a, b]) => solids.box(x, z, ry, 2, 0.8, y - 4, y + 1.1, a, b));
		solids.box(x, z, ry, 0.5, 0.5, y - 4, y + 1.9, 3, -0.3);
		solids.box(x, z, ry, w + 0.1, d + 0.7, y + G - 0.3, y + H + 0.8, 0, 0.25);
		solids.box(x, z, ry, 4.8, 3.8, y + H, y + H + 2.3, -1.5, -1.4);
		solids.box(x, z, ry, 0.5, 1.1, y + 3.2, y + 6.3, -w / 2 - 0.05, f + 0.62);
		solids.box(x, z, ry, 0.8, 1.6, y - 3, y + 1.3, 4.6, 1.2);
		[-1, 1].forEach((s) => solids.box(x, z, ry, 0.2, 0.2, y - 3, y + 2.6, s * (w / 2 + 0.3), f + 2.9, true));
	};

	// ── the bookshop ────────────────────────────────────────────────────────
	/** The bookshop: a red brick front of the 1920s with white bands, an arcade of three arches and a scrolled gable. */
	const books = (x, z, ry) => {
		const w = 7.8, d = 6.8, G = 4.25, F = 2.9, H = G + F * 2, y = site(x, z, ry, w, d), RED = '#a8492f', WHITE = '#efe6d2', f = d / 2;
		K.add(BX(w, H - G, d), RED, { p: [0, G + (H - G) / 2, 0], m: 10 }).add(BX(w, G, d - 1.9), RED, { p: [0, G / 2, -0.95], m: 10 });
		K.add(slab((p) => p.moveTo(-w / 2, 0).lineTo(w / 2, 0).lineTo(w / 2, G).lineTo(-w / 2, G).lineTo(-w / 2, 0), [-2.45, 0, 2.45].map((q) => arch(q, 1.72, 0.01, 1.8)), 0.5), RED, { p: [0, 0, f - 0.25], m: 10 });
		[-1, 1].forEach((s) => put((s * w) / 2 - s * 0.25, 0, f - 0.95, half, () => K.add(slab((p) => p.moveTo(-0.95, 0).lineTo(0.95, 0).lineTo(0.95, G).lineTo(-0.95, G).lineTo(-0.95, 0), [arch(0, 1.1, 0.01, 2.2)], 0.5), RED, { m: 10 })));
		[-2.45, 0, 2.45].forEach((q) => { for (let i = 0; i < 9; i++) { const a = ((i + 0.5) / 9) * Math.PI; K.add(BX(0.37, i === 4 ? 0.46 : 0.34, 0.1), i % 2 ? '#8d3a25' : WHITE, { p: [q + Math.cos(a) * 1.04, 1.8 + Math.sin(a) * 1.04, f + 0.02], r: [0, 0, a - half] }); } });
		[-3.68, -1.225, 1.225, 3.68].forEach((q) => { [0.3, 1, 1.7].forEach((h) => K.add(BX(0.52, 0.16, 0.56), WHITE, { p: [q, h, f - 0.25] })); });
		// bands of white stone that tie the front together
		[G - 0.1, G + F, H - 0.1].forEach((h, i) => K.add(BX(w + 0.3, 0.26, d + 0.3), WHITE, { p: [0, h, 0] }).add(BX(w + 0.5, 0.1, d + 0.5), '#dcd1b8', { p: [0, h + 0.17, 0], m: i }));
		const tall = (q, h, zz, ped) => {
			K.add(BX(1.36, 1.86, 0.12), WHITE, { p: [q, h, zz] }).add(BX(1.06, 1.56, 0.08), '#48707a', { p: [q, h, zz + 0.05], m: 4 });
			K.add(BX(0.06, 1.56, 0.06), WHITE, { p: [q, h, zz + 0.1] }).add(BX(1.06, 0.06, 0.06), WHITE, { p: [q, h + 0.26, zz + 0.1] }).add(BX(1.56, 0.14, 0.3), WHITE, { p: [q, h - 0.98, zz + 0.1] });
			if (ped === 1) K.add(slab((p) => p.moveTo(-0.86, 0).lineTo(0.86, 0).lineTo(0, 0.42).lineTo(-0.86, 0), [], 0.22), WHITE, { p: [q, h + 0.96, zz + 0.06] });
			if (ped === 2) K.add(new T.TorusGeometry(0.66, 0.09, 6, 18, Math.PI), WHITE, { p: [q, h + 0.94, zz + 0.06] });
			if (ped) [-1, 1].forEach((s) => [0.5, 0, -0.5].forEach((t) => K.add(BX(0.22, 0.2, 0.08), WHITE, { p: [q + s * 0.78, h + t, zz + 0.02] })));
		};
		[-2.45, 0, 2.45].forEach((q) => { tall(q, G + 1.72, f, q ? 1 : 2); tall(q, G + F + 1.45, f, 0); });
		put(0, 0, 0, Math.PI, () => { [-2.4, 0, 2.4].forEach((q) => [G + 1.6, G + F + 1.45].forEach((h) => tall(q, h, f, 0))); K.add(BX(1.1, 2.2, 0.1), '#4a3526', { p: [-2, 1.2, f + 0.02], m: 2 }); cage(1.4, 2, f, 1.4, 1.1, 1); pipes(3.5, f + 0.08, H); cooler(0.2, 4.9, f + 0.1); });
		[-1, 1].forEach((s) => put(0, 0, 0, s * half, () => [-1.6, 1.4].forEach((q) => [G + 1.6, G + F + 1.45].forEach((h) => tall(q, h, w / 2, 0)))));
		// the gable: scrolls each side of a round shield, with urns
		K.add(slab((p) => { p.moveTo(-w / 2, 0).lineTo(w / 2, 0).lineTo(w / 2, 0.75).lineTo(2.3, 0.75); p.quadraticCurveTo(1.7, 0.8, 1.6, 1.5); p.quadraticCurveTo(1.2, 2.3, 0, 2.35); p.quadraticCurveTo(-1.2, 2.3, -1.6, 1.5); p.quadraticCurveTo(-1.7, 0.8, -2.3, 0.75); p.lineTo(-w / 2, 0.75).lineTo(-w / 2, 0); }, [], 0.36), RED, { p: [0, H + 0.1, f - 0.1], m: 10 });
		K.add(TUBE([[-3.9, H + 0.9, f - 0.1], [-2.3, H + 0.9, f - 0.1], [-1.72, H + 1.2, f - 0.1], [-1.45, H + 1.95, f - 0.1], [0, H + 2.5, f - 0.1], [1.45, H + 1.95, f - 0.1], [1.72, H + 1.2, f - 0.1], [2.3, H + 0.9, f - 0.1], [3.9, H + 0.9, f - 0.1]], 0.13, 60, 8), WHITE);
		K.add(new T.TorusGeometry(0.5, 0.11, 8, 28), WHITE, { p: [0, H + 1.42, f + 0.12] }).add(CY(0.46, 0.46, 0.1, 28), '#2f5a48', { p: [0, H + 1.42, f + 0.1], r: [half, 0, 0] });
		// an open book on the shield
		[-1, 1].forEach((s) => K.add(BX(0.3, 0.4, 0.04), '#fbf4e2', { p: [s * 0.155, H + 1.42, f + 0.19], r: [0, s * -0.3, 0] })); 
		[-3.6, 3.6].forEach((q) => K.add(LA([[0, 0], [0.16, 0], [0.09, 0.12], [0.22, 0.34], [0.2, 0.5], [0.07, 0.58], [0.09, 0.66], [0, 0.72]], 16), WHITE, { p: [q, H + 0.95, f - 0.1] }));
		sign('book', 4.4, 1.1, [0, G - 0.62, f + 0.09], [0, 0, 0], 6);
		K.add(BX(5.4, 0.86, 0.1), '#2f5a48', { p: [0, G - 0.62, f + 0.02] }).add(BX(5.54, 0.98, 0.06), '#c79a4a', { p: [0, G - 0.62, f + 0.01] });
		// the blue enamel sign that hangs over the street
		K.add(BX(0.14, 2.5, 0.8), '#17305e', { p: [w / 2 - 0.1, G + 1.9, f + 0.72] }); [-1, 1].forEach((s) => sign('bookSide', 0.7, 2.42, [w / 2 - 0.1 + s * 0.08, G + 1.9, f + 0.72], [0, s * half, 0]));
		[1, 2.85].forEach((h) => K.add(BX(0.06, 0.06, 0.5), '#2b2f33', { p: [w / 2 - 0.1, G + h, f + 0.2] }));
		// behind the arches: lit windows full of shelves, and the door
		const zb = f - 1.9;
		const shelf = (cx, wide, y0, rows, zz, s = 0) => {
			K.add(BX(wide, rows * 0.46 + 0.1, 0.05), '#ffe0a0', { p: [cx, y0 + (rows * 0.46) / 2, zz], m: 6 });
			for (let r = 0; r <= rows; r++) K.add(BX(wide, 0.05, 0.26), '#6b452c', { p: [cx, y0 + r * 0.46, zz + 0.12] });
			for (let r = 0; r < rows; r++) for (let q = -wide / 2 + 0.06, i = 0; q < wide / 2 - 0.05; i++) { const t = 0.05 + rnd(i * 3.1 + r * 17 + cx + s) * 0.06, h = 0.26 + rnd(i * 5.3 + r * 7 + cx) * 0.13; if (rnd(i + r * 31 + cx * 3) > 0.08) K.add(BX(t * 0.9, h, 0.18), ['#b3352a', '#2f5f8f', '#e6c768', '#3f7f5a', '#efe6d2', '#7a3f6a', '#d9793a', '#37474f'][Math.floor(rnd(i * 2.7 + r * 11 + cx) * 8)], { p: [cx + q + t / 2, y0 + r * 0.46 + 0.025 + h / 2, zz + 0.13] }); q += t; }
		};
		[-2.45, 2.45].forEach((q) => { shelf(q, 2, 0.5, 5, zb + 0.02); K.add(BX(2.2, 0.5, 0.4), '#5a3a26', { p: [q, 0.27, zb + 0.1], m: 2 }); [-1.05, 1.05].forEach((e) => K.add(BX(0.1, 2.5, 0.36), '#5a3a26', { p: [q + e, 1.75, zb + 0.12] })); });
		K.add(BX(1.9, 2.6, 0.06), '#ffe0a0', { p: [0, 1.4, zb + 0.02], m: 6 }); [-0.96, 0, 0.96].forEach((q) => K.add(BX(0.11, 2.7, 0.12), '#3f2a1c', { p: [q, 1.4, zb + 0.08] })); [0.35, 1.7, 2.72].forEach((h) => K.add(BX(1.94, 0.11, 0.12), '#3f2a1c', { p: [0, h, zb + 0.08] })); [-0.12, 0.12].forEach((q) => K.add(BX(0.04, 0.5, 0.08), BRASS, { p: [q, 1.2, zb + 0.18], k: 1 }));
		[-2.45, 0, 2.45].forEach((q) => K.add(BX(0.02, 0.5, 0.02), '#3a3a3a', { p: [q, 3.55, f - 0.95] }).add(LA([[0.03, 0.16], [0.28, 0], [0.3, -0.03], [0, -0.03]], 18), '#2f5a48', { p: [q, 3.2, f - 0.95] }).add(SP(0.09, 10, 7), '#fff1b8', { p: [q, 3.14, f - 0.95], m: 6 }));
		K.add(BX(w + 0.2, 0.14, 2.1), '#b9ac98', { p: [0, 0.07, f - 0.9], m: 13 });
		// tables of books under the arches, a rack of magazines, a board on the pavement
		[-2.5, 2.3].forEach((q, n) => { K.add(BX(1.5, 0.62, 0.7), '#8a5a38', { p: [q, 0.44, f + 0.62], m: 2 }); for (let i = 0; i < 6; i++) for (let k = 0; k < 2 + ((i * 2 + n) % 4); k++) K.add(BX(0.2, 0.055, 0.28), ['#b3352a', '#2f5f8f', '#e6c768', '#3f7f5a', '#efe6d2', '#d9793a'][(i + k * 2 + n) % 6], { p: [q - 0.58 + (i % 3) * 0.5 + (i > 2 ? 0.12 : 0), 0.79 + k * 0.056, f + 0.44 + (i > 2 ? 0.36 : 0)], r: [0, (rnd(i + k) - 0.5) * 0.3, 0] }); });
		put(-4.5, 0, 2.4, half * 0.25, () => { K.add(BX(1, 1.7, 0.08), '#39424a', { p: [0, 0.9, 0], r: [-0.12, 0, 0] }); for (let r = 0; r < 4; r++) for (let i = 0; i < 3; i++) K.add(BX(0.27, 0.34, 0.03), ['#e2574c', '#f0c04a', '#5b8fc0', '#f3efe4', '#7fb552'][(r * 3 + i) % 5], { p: [-0.31 + i * 0.31, 0.38 + r * 0.38, 0.13 - r * 0.045], r: [-0.12, 0, 0] }); });
		put(0.4, 0, f + 1.9, 0.2, () => [-1, 1].forEach((s) => K.add(BX(0.7, 1.05, 0.05), '#3a2a1e', { p: [0, 0.5, s * 0.17], r: [s * -0.3, 0, 0] }).add(BX(0.58, 0.86, 0.06), '#24423a', { p: [0, 0.52, s * 0.172], r: [s * -0.3, 0, 0] }).add(BX(0.4, 0.03, 0.07), '#f3efe4', { p: [0, 0.75, s * 0.105], r: [s * -0.3, 0, 0] }).add(BX(0.3, 0.03, 0.07), '#f0c04a', { p: [0, 0.6, s * 0.15], r: [s * -0.3, 0, 0] })));
		// a tiled roof behind the gable
		[0, 1].forEach((i) => put(0, 0, -0.3, i * Math.PI, () => K.add(BX(w + 0.4, 0.14, 3.9), '#5e5a58', { p: [0, H + 0.85, 1.72], r: [0.4, 0, 0], m: 3 })));
		[-1, 1].forEach((s) => K.add(slab((p) => p.moveTo(-3.2, 0).lineTo(3.2, 0).lineTo(0, 1.4).lineTo(-3.2, 0), [], 0.3), RED, { p: [s * (w / 2 - 0.16), H, -0.3], r: [0, half, 0], m: 10 }));
		K.add(BX(w + 0.5, 0.2, 0.3), '#4a4644', { p: [0, H + 1.63, -0.3] }).add(BX(0.8, 1.5, 0.8), RED, { p: [2.4, H + 1.6, -1.6], m: 10 }).add(BX(0.96, 0.16, 0.96), WHITE, { p: [2.4, H + 2.4, -1.6] });
		done();
		solids.box(x, z, ry, w, d - 1.9, y - 4, y + G, 0, -0.95);
		[-3.68, -1.225, 1.225, 3.68].forEach((q) => solids.box(x, z, ry, 0.72, 0.55, y - 4, y + G, q, f - 0.25));
		solids.box(x, z, ry, w + 0.4, d + 0.4, y + G - 1.2, y + H + 0.3);
		solids.box(x, z, ry, w + 0.2, 3.4, y + H, y + H + 1.7, 0, -0.3);
		solids.box(x, z, ry, 4, 0.5, y + H, y + H + 2.6, 0, f - 0.1);
		solids.box(x, z, ry, 0.4, 0.9, y + G + 0.5, y + G + 3.2, w / 2 - 0.1, f + 0.72);
		[-2.5, 2.3].forEach((q) => solids.box(x, z, ry, 1.6, 0.8, y - 3, y + 1, q, f + 0.62));
		solids.box(x, z, ry, 1.1, 0.7, y - 3, y + 1.8, -4.5, 2.4);
		solids.box(x, z, ry, 0.8, 0.8, y - 3, y + 1.05, 0.4, f + 1.9);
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
