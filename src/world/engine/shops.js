// The shops of Taipei. No two share a building: each is modelled on photographs of its own kind of
// place, from the wall behind the drainpipes to what is on the counter.
import * as T from 'three';
import { STROKES } from './strokes.js';
import { rnd } from './terrain.js';
import { masonry } from './taiwan.js';

export function shops(K, at, B, solids, { sign }) {
	const { BX, CY, SP, LA, TUBE, EX, O, lantern } = B,
		{ put, cloth, roof, slab, arch, mix } = masonry(K, B),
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

	// ── the tea house ───────────────────────────────────────────────────────
	/** Bubble tea, from an old-style tea house: dark timber lattice, a moon window, a tiled roof and a gilded board. */
	const tea = (x, z, ry) => {
		const w = 7.2, d = 6.6, y = site(x, z, ry, w, d), WOOD = '#4a2a1c', PALE = '#f1e9d8';
		K.add(BX(w, 0.5, d), '#8b8a86', { p: [0, 0.25, 0], m: 5 }).add(BX(w - 0.5, 5.8, d - 1.6), PALE, { p: [0, 3.2, -0.5], m: 1 });
		// the lower floor: posts, and folding lattice doors with light behind them
		[-3.35, -1.25, 1.25, 3.35].forEach((q) => K.add(CY(0.15, 0.17, 3, 14), WOOD, { p: [q, 1.95, d / 2 - 0.42] }).add(CY(0.24, 0.28, 0.24, 14), '#a9a69f', { p: [q, 0.6, d / 2 - 0.42] }));
		K.add(BX(w, 0.3, 0.3), WOOD, { p: [0, 3.35, d / 2 - 0.42], m: 2 });
		const lattice = (cx, cy, zz, a, b, nx, ny, glow = '#ffdf9e') => {
			K.add(BX(a, b, 0.05), glow, { p: [cx, cy, zz], m: 6 });
			[-1, 1].forEach((s) => K.add(BX(0.1, b + 0.1, 0.12), WOOD, { p: [cx + (s * a) / 2, cy, zz + 0.05] }).add(BX(a + 0.1, 0.1, 0.12), WOOD, { p: [cx, cy + (s * b) / 2, zz + 0.05] }));
			for (let i = 1; i < nx; i++) K.add(BX(0.04, b, 0.06), WOOD, { p: [cx - a / 2 + (a * i) / nx, cy, zz + 0.05] });
			for (let i = 1; i < ny; i++) K.add(BX(a, 0.04, 0.06), WOOD, { p: [cx, cy - b / 2 + (b * i) / ny, zz + 0.05] });
			K.add(BX(a * 0.42, b * 0.3, 0.07), WOOD, { p: [cx, cy, zz + 0.05] }).add(BX(a * 0.32, b * 0.22, 0.08), glow, { p: [cx, cy, zz + 0.052], m: 6 });
		};
		[-2.8, -1.8, 1.8, 2.8].forEach((q) => { lattice(q, 2.35, 2.02, 0.86, 1.7, 5, 9); K.add(BX(0.92, 0.9, 0.1), WOOD, { p: [q, 0.98, 2.02], m: 2 }).add(BX(0.66, 0.6, 0.12), '#6a3f2a', { p: [q, 0.98, 2.03] }); });
		// the open middle: the counter, tins of tea on the shelves behind it, and a shaker
		K.add(BX(2.3, 2.7, 0.1), '#7c4c31', { p: [0, 1.85, 2], m: 2 });
		for (let r = 0; r < 3; r++) { K.add(BX(2.1, 0.06, 0.36), WOOD, { p: [0, 1.75 + r * 0.52, 2.2] }); for (let i = 0; i < 6; i++) K.add(CY(0.12, 0.12, 0.32, 14), ['#b3261f', '#1f5a4a', '#c99a3c', '#2f4f7e'][(i + r) % 4], { p: [-0.83 + i * 0.33, 1.95 + r * 0.52, 2.2], k: 1 }).add(BX(0.13, 0.15, 0.02), '#f3e6c4', { p: [-0.83 + i * 0.33, 1.94 + r * 0.52, 2.325] }); }
		K.add(BX(2.2, 1, 0.6), '#5b3523', { p: [0, 1, 2.86], m: 2 }).add(BX(2.34, 0.1, 0.74), '#7a4a2e', { p: [0, 1.52, 2.86] });
		[-0.8, -0.5, -0.2].forEach((q) => K.add(CY(0.11, 0.08, 0.3, 14), '#c89468', { p: [q, 1.72, 2.86] }).add(CY(0.112, 0.112, 0.04, 14), '#ffffff', { p: [q, 1.88, 2.86] }).add(CY(0.018, 0.018, 0.3, 6), '#e2574c', { p: [q + 0.02, 1.98, 2.86], r: [0, 0, -0.14] }));
		K.add(CY(0.1, 0.12, 0.34, 14), STEEL, { p: [0.42, 1.74, 2.86], k: 1 }).add(CY(0.05, 0.1, 0.14, 12), STEEL, { p: [0.42, 1.98, 2.86], k: 1 }).add(LA([[0, 0], [0.2, 0.02], [0.24, 0.16], [0.14, 0.3], [0, 0.34]], 18), '#7b3b28', { p: [0.82, 1.57, 2.86] });
		// the gilded board over the way in
		K.add(BX(4.2, 1.32, 0.14), '#2a1710', { p: [0, 3.98, d / 2 - 0.14], r: [0.1, 0, 0] });
		sign('tea', 4, 1.2, [0, 3.98, d / 2 - 0.05], [0.1, 0, 0]);
		// the upper floor: a round window between two lattices, behind a balcony
		K.add(BX(w + 0.2, 0.2, 1.4), WOOD, { p: [0, 3.55, 2.5], m: 2 });
		[-2.35, 2.35].forEach((q) => lattice(q, 5.05, 1.98, 1.3, 1.5, 6, 7));
		K.add(new T.TorusGeometry(0.86, 0.1, 8, 36), WOOD, { p: [0, 5.15, 2] }).add(new T.CircleGeometry(0.84, 32), '#ffdf9e', { p: [0, 5.15, 1.99], m: 6 });
		for (let i = -3; i < 4; i++) { const t = Math.sqrt(0.72 - (i * 0.22) ** 2); K.add(BX(0.035, 2 * t, 0.05), WOOD, { p: [i * 0.22, 5.15, 2.02] }).add(BX(2 * t, 0.035, 0.05), WOOD, { p: [0, 5.15 + i * 0.22, 2.02] }); }
		[-1, 1].forEach((s) => put(0, 0, 0, s * half, () => { lattice(1.3 * s, 4.75, 3.38, 1.6, 1.3, 7, 6); lattice(1.3 * s, 2.1, 3.38, 1.6, 1.3, 7, 6); }));
		put(0, 0, 0, Math.PI, () => { [-1.9, 1.9].forEach((q) => [2, 5].forEach((h) => lattice(q, h, 3.03, 1.2, 1.2, 5, 5))); K.add(BX(1, 2, 0.1), WOOD, { p: [0, 1.5, 3.02], m: 2 }); cooler(-0.1, 4.6, 3); pipes(3.2, 3.08, 6); });
		[-1, 1].forEach((s) => { K.add(BX(0.12, 0.26, 5.1), WOOD, { p: [s * 3.36, 3.5, -0.5], m: 2 }).add(BX(0.12, 0.2, 5.1), WOOD, { p: [s * 3.36, 5.95, -0.5], m: 2 }); [-2.95, 0.4, 1.95].forEach((q) => K.add(BX(0.14, 5.6, 0.2), WOOD, { p: [s * 3.36, 3.25, q], m: 2 })); });
		K.add(BX(6.8, 0.26, 0.12), WOOD, { p: [0, 3.5, -3.02], m: 2 }).add(BX(6.8, 0.2, 0.12), WOOD, { p: [0, 5.95, -3.02], m: 2 });
		roof(w + 1.8, d + 1.2, 4.6, 2.1, 6.35, { c: '#5b6670', ridge: '#48525b', eave: '#7a3a28', lift: 0.75, deep: 1, ends: 0.5 });
		[-2.35, 2.35].forEach((q) => lantern(q, 3.05, d / 2 - 0.05, '#f6e7c0', 1.15));
		// the menu on wooden slips, bamboo, and a stone bench
		K.add(BX(1.86, 0.78, 0.05), WOOD, { p: [-2.3, 3.62, 3.22] });
		put(-4.05, 0, 2.2, 0.35, () => { K.add(BX(1.9, 1.5, 0.08), WOOD, { p: [0, 1.15, 0], m: 2 }); [-0.8, 0.8].forEach((q) => K.add(BX(0.1, 1.8, 0.1), WOOD, { p: [q, 0.8, -0.02] })); sign('teaMenu', 1.74, 0.65, [0, 1.42, 0.05]); K.add(BX(1.7, 0.5, 0.02), '#24423a', { p: [0, 0.76, 0.05] }); });
		for (let i = 0; i < 7; i++) { const a = 3.1 + rnd(i) * 0.7, b = 2.85 + rnd(i + 9) * 0.35, h = 2.2 + rnd(i + 3) * 1; K.add(CY(0.035, 0.045, h, 7), '#7fa650', { p: [a, h / 2 + 0.3, b], r: [0.04 - rnd(i) * 0.08, 0, 0.05 - rnd(i + 1) * 0.1] }); for (let k = 0; k < 5; k++) K.add(SP(0.2, 5, 3), k % 2 ? '#6f9d3f' : '#93bf5c', { p: [a + (rnd(i * 7 + k) - 0.5) * 0.5, h * (0.55 + k * 0.1) + 0.3, b + (rnd(i * 5 + k) - 0.5) * 0.4], s: [1, 0.16, 0.4], r: [0.3, k * 1.3, 0.3] }); }
		K.add(BX(1.4, 0.5, 0.6), '#8f8d86', { p: [3.45, 0.2, 3.02], m: 5 });
		// a cup of bubble tea as tall as a man
		put(4.15, 0, 4.1, 0, () => {
			K.add(CY(0.62, 0.68, 0.3, 28), '#6b4430', { p: [0, 0.12, 0] });
			K.add(LA([[0, 0.27], [0.43, 0.27], [0.47, 0.6], [0.52, 1.1], [0.58, 1.7], [0.6, 1.95], [0, 1.95]], 32), '#cf9a6c').add(LA([[0.44, 0.28], [0.482, 0.7], [0.45, 0.7], [0, 0.72]], 32), '#a86d42');
			for (let i = 0; i < 46; i++) { const a = i * 2.4, h = 0.33 + rnd(i) * 0.42, r = 0.43 + (h - 0.3) * 0.1; K.add(SP(0.075, 8, 6), '#1d120e', { p: [Math.sin(a) * r, h, Math.cos(a) * r] }); }
			K.add(new T.TorusGeometry(0.62, 0.045, 8, 32), '#fdfdfb', { p: [0, 1.96, 0], r: [half, 0, 0] }).add(LA([[0.61, 1.97], [0.56, 2.16], [0.38, 2.34], [0.12, 2.42], [0, 2.42]], 28), '#f4f8f8', { m: 4 });
			K.add(CY(0.085, 0.085, 1.5, 14), '#e2574c', { p: [0.1, 2.72, 0], r: [0, 0, -0.14] }).add(BX(0.02, 0.02, 0.02), '#ffffff', { p: [0, 0, 0] });
			for (let i = 0; i < 5; i++) K.add(BX(0.2, 0.2, 0.2), '#e4b98d', { p: [Math.sin(i * 1.3) * 0.44, 1.78 + (i % 2) * 0.05, Math.cos(i * 1.3) * 0.44], r: [i, i * 2, 0], m: 4 });
		});
		done();
		solids.box(x, z, ry, w, d - 0.4, y - 4, y + 6.4, 0, 0);
		solids.box(x, z, ry, w + 1.6, d + 1, y + 6.2, y + 7.5);
		solids.box(x, z, ry, w - 1.6, 2.4, y + 7.3, y + 9);
		const c = Math.cos(ry), s = Math.sin(ry);
		solids.round(x + 4.15 * c + 4.1 * s, z - 4.15 * s + 4.1 * c, 0.7, y - 3, y + 3.4);
		solids.box(x, z, ry, 1.9, 0.7, y - 3, y + 1.95, -4.05, 2.2);
		solids.box(x, z, ry, 1.5, 0.7, y - 3, y + 2.6, 3.45, 3.02);
	};

	// ── the beef noodle shop ────────────────────────────────────────────────
	/** Beef noodles, in an old single-storey house in a lane: patched walls, a tin roof, a painted canvas and two great pots. */
	const beef = (x, z, ry) => {
		const w = 8.2, d = 6.4, H = 3.2, y = site(x, z, ry, w, d), CONC = '#a9a398';
		// three walls of three different ages
		K.add(BX(2.6, H, d), '#dfe2de', { p: [-2.8, H / 2, 0], m: 12 }).add(BX(3, H, d), CONC, { p: [0, H / 2, -0.02], m: 1 }).add(BX(2.6, H, d), '#cf9f76', { p: [2.8, H / 2, 0], m: 12 });
		K.add(BX(w + 0.04, 0.5, d + 0.04), '#8d887e', { p: [0, 0.2, 0], m: 13 });
		// the doorway, white tiles and light inside
		K.add(BX(2, 2.35, 0.1), '#2a2623', { p: [-0.35, 1.3, d / 2 - 0.02] }).add(BX(1.8, 2.2, 0.06), '#ffeccb', { p: [-0.35, 1.25, d / 2 + 0.02], m: 6 });
		for (let i = 0; i < 6; i++) K.add(BX(1.8, 0.02, 0.02), '#cbb892', { p: [-0.35, 0.4 + i * 0.36, d / 2 + 0.06] });
		for (let i = 1; i < 5; i++) K.add(BX(0.02, 2.2, 0.02), '#cbb892', { p: [-1.25 + i * 0.36, 1.25, d / 2 + 0.06] });
		K.add(BX(0.16, 2.5, 0.3), '#8a8f90', { p: [-1.42, 1.3, d / 2 + 0.06] }).add(BX(0.16, 2.5, 0.3), '#8a8f90', { p: [0.72, 1.3, d / 2 + 0.06] });
		// clear plastic strips across half the doorway
		for (let i = 0; i < 4; i++) K.add(BX(0.17, 2.1, 0.02), '#dff0ea', { p: [-1.18 + i * 0.2, 1.3, d / 2 + 0.16 + (i % 2) * 0.02], m: 4 });
		// the tin roof: green sheets, patched with bare ones, over a gutter that sags
		const T0 = Math.atan2(1.5, d + 1.6);
		K.add(BX(w + 0.9, 0.09, d + 2), '#4f8468', { p: [0, H + 0.55, 0.35], r: [T0, 0, 0], m: 7 }).add(BX(2.2, 0.1, 2.6), '#b9bdb8', { p: [2.1, H + 0.36, 2.3], r: [T0, 0.03, 0], m: 7 }).add(BX(1.6, 0.1, 3.2), '#a7553d', { p: [-2.9, H + 0.86, -1.2], r: [T0, -0.02, 0], m: 7 });
		K.add(TUBE([[-4.5, H - 0.24, 4.33], [-1, H - 0.3, 4.36], [2, H - 0.27, 4.35], [4.5, H - 0.36, 4.33]], 0.11, 12, 7), '#93a09b').add(TUBE([[4.2, H - 0.35, 4.3], [4.25, H - 0.7, 3.6], [4.2, H - 1, 3.3], [4.2, 0.1, 3.3]], 0.07, 12, 6), '#93a09b');
		[-1, 1].forEach((s) => K.add(slab((p) => p.moveTo(-d / 2, 0).lineTo(d / 2, 0).lineTo(-d / 2, 1.18).lineTo(-d / 2, 0), [], 0.16), s < 0 ? '#dfe2de' : '#cf9f76', { p: [s * (w / 2 - 0.09), H - 0.06, 0], r: [0, -half, 0], m: 12 }));
		// a loft of planks and tin behind, with a water tank
		K.add(BX(4.6, 1.9, 3), '#7d6a55', { p: [-1, H + 1.9, -1.4], m: 7 }).add(BX(5.2, 0.09, 3.7), '#5b7f86', { p: [-1, H + 2.95, -1.3], r: [0.09, 0, 0], m: 7 });
		cage(-1.9, H + 2, 0.12, 1.3, 0.9, 1); cage(0.2, H + 2, 0.12, 1.3, 0.9, 3);
		tank(2.9, H + 0.6, -1.9);
		// the painted canvas over the door
		K.add(cloth(16, 3, (u, v) => [mix(-2.05, 1.55, u), mix(H + 0.42, H - 0.72, v) - 0.06 * Math.sin(u * Math.PI), d / 2 + 1.5 + 0.05 * Math.sin(u * 9)], 3.6, 1), '#e8d6aa');
		sign('beef', 3.3, 1.24, [-0.25, H - 0.13, d / 2 + 1.58]);
		K.add(BX(3.8, 0.07, 0.07), '#8b8f8f', { p: [-0.25, H + 0.44, d / 2 + 1.48] }); [-1.9, 1.4].forEach((q) => K.add(BX(0.05, 0.05, 0.6), '#8b8f8f', { p: [q, H + 0.42, d / 2 + 1.2] }));
		// the white lantern with the ox on it
		K.add(LA([[0.1, -0.52], [0.34, -0.46], [0.44, -0.2], [0.44, 0.2], [0.34, 0.46], [0.1, 0.52]], 24), '#f8f4e8', { p: [-2.1, 2.12, d / 2 + 0.62] }).add(CY(0.2, 0.2, 0.08, 16), '#b3b7b6', { p: [-2.1, 2.67, d / 2 + 0.62] }).add(CY(0.2, 0.2, 0.08, 16), '#b3b7b6', { p: [-2.1, 1.57, d / 2 + 0.62] }).add(BX(0.03, 0.4, 0.03), '#5a5a58', { p: [-2.1, 2.86, d / 2 + 0.62] });
		sign('beefLamp', 0.62, 0.62, [-2.1, 2.12, d / 2 + 1.075]);
		// two great pots on the stove outside
		K.add(BX(2.9, 0.62, 1), '#b9c0c1', { p: [2.55, 0.42, d / 2 + 0.62], k: 1 }).add(BX(3, 0.06, 1.1), '#dfe4e5', { p: [2.55, 0.76, d / 2 + 0.62], k: 1 });
		[1.75, 2.95].forEach((q, i) => { pot(q, 0.78, d / 2 + 0.6, 0.5, 0.86, i ? '#c9a877' : '#6e2c14'); K.add(CY(0.3, 0.34, 0.1, 18), '#33383b', { p: [q, 0.56, d / 2 + 1.14], r: [half, 0, 0] }).add(CY(0.05, 0.05, 0.1, 10), '#d8322a', { p: [q + 0.44, 0.44, d / 2 + 1.14], r: [half, 0, 0] }); });
		for (let i = 0; i < 5; i++) { const a = i * 1.26; K.add(BX(0.2, 0.1, 0.16), '#7c3a1e', { p: [1.75 + Math.sin(a) * 0.26, 1.67, d / 2 + 0.6 + Math.cos(a) * 0.26], r: [0.2, a, 0.1] }); }
		K.add(BX(1.5, 0.7, 0.05), '#dfe4e5', { p: [2.55, 1.98, d / 2 + 0.06], k: 1 });
		for (let i = 0; i < 5; i++) K.add(TUBE([[2 + i * 0.27, 2.15, d / 2 + 0.12], [2 + i * 0.27, 1.75, d / 2 + 0.14]], 0.014, 2, 5), '#8d9698').add(CY(0.09, 0.05, 0.08, 12), STEEL, { p: [2 + i * 0.27, 1.7, d / 2 + 0.16], k: 1 });
		for (let i = 0; i < 8; i++) bowl(3.82, 0.79 + i * 0.075, d / 2 + 0.62, '#f3efe4');
		// what hangs on the wall: the gas meter, an extinguisher, the number of the house, the menu
		K.add(BX(0.4, 0.46, 0.24), '#e9e8e2', { p: [-3, 1.85, d / 2 + 0.12] }).add(CY(0.13, 0.13, 0.04, 16), '#2f3538', { p: [-3, 1.92, d / 2 + 0.25], r: [half, 0, 0] }).add(TUBE([[-3.12, 1.62, d / 2 + 0.1], [-3.12, 0.4, d / 2 + 0.1], [-3.8, 0.3, d / 2 + 0.1]], 0.03, 8, 5), '#d8b23e');
		K.add(CY(0.11, 0.11, 0.52, 14), '#d22a22', { p: [-2.55, 1.05, d / 2 + 0.16] }).add(CY(0.04, 0.09, 0.12, 10), '#2a2c2e', { p: [-2.55, 1.37, d / 2 + 0.16] }).add(TUBE([[-2.5, 1.36, d / 2 + 0.18], [-2.36, 1.3, d / 2 + 0.2], [-2.38, 1, d / 2 + 0.2]], 0.02, 8, 5), '#2a2c2e');
		K.add(BX(0.62, 0.26, 0.04), '#1f8a62', { p: [3.55, 2.55, d / 2 + 0.03] }).add(BX(0.5, 0.04, 0.05), '#ffffff', { p: [3.55, 2.6, d / 2 + 0.035] }).add(BX(0.36, 0.04, 0.05), '#ffffff', { p: [3.55, 2.5, d / 2 + 0.035] });
		K.add(BX(1.7, 0.56, 0.04), '#7d1d16', { p: [-2.95, 2.62, d / 2 + 0.03] });
		sign('beefMenu', 1.62, 0.5, [-2.95, 2.62, d / 2 + 0.06]);
		// gas bottles, plants in fish boxes, a folding table with two bowls on it
		[-3.75, -3.4].forEach((q) => K.add(CY(0.17, 0.17, 0.78, 16), '#8f9c96', { p: [q, 0.42, d / 2 + 0.32] }).add(SP(0.17, 14, 7), '#8f9c96', { p: [q, 0.8, d / 2 + 0.32], s: [1, 0.6, 1] }).add(new T.TorusGeometry(0.1, 0.02, 5, 14), '#5f6b66', { p: [q, 0.98, d / 2 + 0.32], r: [half, 0, 0] }));
		K.add(BX(1, 0.3, 0.5), '#f1f2ee', { p: [-4.7, 0.12, 1.8] }); [-4.95, -4.7, -4.45].forEach((q, i) => K.add(SP(0.2, 7, 5), i % 2 ? '#5f9d45' : '#7fb552', { p: [q, 0.42, 1.8] }));
		plant(4.6, 2.4, 0, '#b0623f', 1.2); plant(4.7, 1.5, 0, '#5c7f8f', 1);
		table(-1.9, d / 2 + 2.1, '#c9543a', true); [[-2.6, 1.7], [-1.2, 1.9], [-2.1, 2.9]].forEach(([a, b]) => stool(a, d / 2 + b));
		bowl(-2.1, 0.79, d / 2 + 2, '#7c3415', 1.2); bowl(-1.75, 0.79, d / 2 + 2.3, '#7c3415', 1.2);
		scooter(5, -0.4, 0.2, '#e8e4da');
		// round the back and the sides
		put(0, 0, 0, Math.PI, () => { cage(-2.2, 1.9, d / 2, 1.5, 1.1, 2); cage(1.6, 1.9, d / 2, 1.5, 1.1, 1); pipes(3.4, d / 2 + 0.08, 3); K.add(BX(0.9, 2, 0.08), '#5c7f8f', { p: [-0.2, 1.1, d / 2 + 0.02], m: 7 }); });
		put(0, 0, 0, half, () => { cage(0.4, 1.95, w / 2, 1.4, 1, 3); pipes(-2.2, w / 2 + 0.08, 3); });
		put(0, 0, 0, -half, () => { cage(-0.4, 1.95, w / 2, 1.4, 1, 1); cooler(1.6, 2.2, w / 2); });
		done();
		solids.box(x, z, ry, w, d, y - 4, y + H + 0.3);
		solids.box(x, z, ry, w + 0.8, d + 1.8, y + H - 0.3, y + H + 0.9, 0, 0.35);
		solids.box(x, z, ry, 5.2, 3.6, y + H, y + H + 3.1, -1, -1.3);
		solids.box(x, z, ry, 3.1, 1.1, y - 3, y + 1.8, 2.55, d / 2 + 0.62);
		const c = Math.cos(ry), s = Math.sin(ry), spot = (a, b) => [x + a * c + b * s, z - a * s + b * c];
		solids.round(...spot(-1.9, d / 2 + 2.2), 1, y - 3, y + 1);
		solids.box(x, z, ry, 0.8, 1.6, y - 3, y + 1.3, 5, -0.4);
		solids.round(...spot(4.65, 1.95), 0.65, y - 3, y + 1.1);
		solids.box(x, z, ry, 1, 0.6, y - 3, y + 0.6, -4.7, 1.8);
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

	// ── the fried chicken stand ─────────────────────────────────────────────
	/** Salt-and-pepper chicken: all red and lit yellow, a glass case of skewers to point at, neon over it and a steel flue up the side. */
	const fried = (x, z, ry) => {
		const w = 7.4, d = 5.8, G = 3.3, H = 6.6, y = site(x, z, ry, w, d), RED = '#c5221d', f = d / 2;
		K.add(BX(w, H - G, d), '#6d3a34', { p: [0, G + (H - G) / 2, 0], m: 7 }).add(BX(w, G, 0.3), RED, { p: [0, G / 2, -f + 0.15] }).add(BX(w, 0.14, d), '#5b5a58', { p: [0, 0.07, 0], m: 13 });
		[-1, 1].forEach((s) => K.add(BX(0.3, G, d - 0.4), RED, { p: [s * (w / 2 - 0.15), G / 2, -0.2] }));
		// the ceiling: a red slope with a line of yellow light along it, running out into a canopy
		K.add(BX(w + 0.5, 0.16, 3.2), RED, { p: [0, G + 0.12, f + 0.25], r: [-0.16, 0, 0] }).add(BX(w + 0.1, 0.05, 2.8), '#ffcf4a', { p: [0, G + 0.02, f + 0.25], r: [-0.16, 0, 0], m: 6 }).add(BX(w - 0.5, 0.06, 2.2), '#a81a17', { p: [0, G - 0.02, f + 0.25], r: [-0.16, 0, 0] });
		for (let i = 0; i < 6; i++) K.add(CY(0.11, 0.11, 0.04, 14), '#fffbe6', { p: [-2.6 + i * 1.04, G + 0.02 + 0.045, f + 0.7], r: [-0.16, 0, 0], m: 6 });
		// the neon, on a black board over the canopy
		K.add(BX(5.5, 2, 0.26), '#14100e', { p: [-0.3, G + 1.62, f + 1.32] }).add(BX(5.7, 0.1, 0.32), '#ff4b3a', { p: [-0.3, G + 2.66, f + 1.32], m: 6 }).add(BX(5.7, 0.1, 0.32), '#ff4b3a', { p: [-0.3, G + 0.58, f + 1.32], m: 6 });
		sign('yan', 5.3, 1.86, [-0.3, G + 1.62, f + 1.46], [0, 0, 0], 6);
		K.add(BX(5.5, 2, 0.02), '#2b2724', { p: [-0.3, G + 1.62, f + 1.18] }); [-2.4, 1.8].forEach((q) => K.add(BX(0.1, 0.1, 1.3), '#5c6468', { p: [q, G + 1.7, f + 0.6] }));
		// a hen in neon tube, to the right of the name
		put(3.15, G + 1.75, f + 1.34, 0, () => {
			K.add(TUBE([[-0.52, 0.3, 0], [-0.3, -0.3, 0], [0.2, -0.46, 0], [0.55, -0.12, 0], [0.42, 0.42, 0], [0.62, 0.68, 0], [0.42, 0.86, 0], [0.2, 0.62, 0], [0.02, 0.16, 0], [-0.3, 0.14, 0], [-0.52, 0.3, 0]], 0.045, 60, 6), '#ffd23c', { m: 6 }).add(TUBE([[0.28, 0.86, 0], [0.34, 1.04, 0], [0.42, 0.9, 0], [0.5, 1.02, 0], [0.54, 0.84, 0]], 0.04, 20, 6), '#ff4b3a', { m: 6 }).add(TUBE([[0.62, 0.7, 0], [0.8, 0.62, 0], [0.6, 0.56, 0]], 0.035, 8, 6), '#ff8b2e', { m: 6 }).add(TUBE([[-0.1, -0.04, 0], [0.14, -0.2, 0], [0.34, 0.04, 0]], 0.035, 12, 6), '#ffd23c', { m: 6 });
			[-0.02, 0.24].forEach((q) => K.add(TUBE([[q, -0.44, 0], [q, -0.78, 0], [q + 0.14, -0.82, 0]], 0.035, 8, 6), '#ff8b2e', { m: 6 }));
			K.add(BX(0.06, 1.9, 0.06), '#5c6468', { p: [0, -0.1, -0.2] });
		});
		// the glass case: rows of trays heaped with things to fry, lit from above
		const zc = f + 0.15;
		K.add(BX(5, 0.95, 1), '#17120f', { p: [-0.6, 0.58, zc] }).add(BX(5.1, 0.07, 1.1), STEEL, { p: [-0.6, 1.08, zc], k: 1 });
		sign('yan', 2.7, 0.945, [-0.6, 0.58, zc + 0.51], [0, 0, 0], 6);
		K.add(BX(4.6, 0.05, 0.8), STEEL, { p: [-0.6, 1.52, zc - 0.12], k: 1 });
		const food = ['#d99a3a', '#e8cf9a', '#b5582a', '#f0dcc0', '#7fa84a', '#8d4a2a', '#5a3020', '#e3b45a'];
		for (let r = 0; r < 2; r++) for (let i = 0; i < 8; i++) {
			const a = -2.62 + i * 0.58, h = 1.13 + r * 0.42, b = zc + 0.2 - r * 0.28;
			K.add(BX(0.52, 0.05, 0.4), '#dfe4e4', { p: [a, h, b] });
			for (let k = 0; k < 9; k++) K.add((i + r) % 4 === 3 ? BX(0.09, 0.05, 0.22) : SP(0.075, 6, 5), food[(i * 3 + r) % 8], { p: [a + (rnd(k * 1.7 + i) - 0.5) * 0.36, h + 0.07 + (k > 5 ? 0.09 : 0), b + (rnd(k * 2.3 + i + r) - 0.5) * 0.24], r: [rnd(k), rnd(k + 2) * 3, 0], s: [1.1, 0.85, 1] });
		}
		K.add(BX(5, 0.06, 1.06), '#e9f2f0', { p: [-0.6, 2.06, zc] }).add(BX(4.9, 0.94, 0.04), '#ffe9b4', { p: [-0.6, 1.57, zc - 0.5], m: 6 });
		[-3.05, -1.4, 0.2, 1.85].forEach((q) => K.add(BX(0.045, 1, 0.045), STEEL, { p: [q, 1.56, zc + 0.5], k: 1 }));
		K.add(BX(4.7, 0.05, 0.1), '#fff3c4', { p: [-0.6, 2, zc + 0.3], m: 6 }); [-3.05, 1.85].forEach((q) => K.add(BX(0.045, 1, 0.045), STEEL, { p: [q, 1.56, zc - 0.48], k: 1 }));
		// bins of basil and garlic, tongs, a steel bowl to put your choice in
		for (let i = 0; i < 4; i++) K.add(CY(0.2, 0.14, 0.13, 16), STEEL, { p: [-2.5 + i * 0.32, 2.14, zc], k: 1 }); K.add(SP(0.2, 8, 6), '#4f8f3a', { p: [0.9, 2.2, zc], s: [1.4, 0.7, 1] }).add(SP(0.16, 8, 6), '#f3ead2', { p: [1.4, 2.18, zc], s: [1.4, 0.6, 1] });
		// the fryer, its baskets, and the flue that climbs the wall
		K.add(BX(1.5, 0.95, 1.1), STEEL, { p: [2.75, 0.6, zc - 0.2], k: 1 }).add(BX(1.3, 0.04, 0.9), '#c98a24', { p: [2.75, 1.08, zc - 0.2] });
		[-0.33, 0.33].forEach((q) => { K.add(new T.TorusGeometry(0.24, 0.025, 6, 18), '#8d9698', { p: [2.75 + q, 1.2, zc - 0.2], r: [half, 0, 0] }).add(CY(0.23, 0.18, 0.2, 16, true), '#b7bfc0', { p: [2.75 + q, 1.1, zc - 0.2], k: 1 }).add(TUBE([[2.75 + q, 1.2, zc + 0.04], [2.75 + q, 1.42, zc + 0.5]], 0.025, 3, 6), '#33383b'); for (let k = 0; k < 8; k++) K.add(SP(0.07, 6, 5), k % 3 ? '#d08a2c' : '#e3a94a', { p: [2.75 + q + (rnd(k + q) - 0.5) * 0.28, 1.2, zc - 0.2 + (rnd(k * 3 + q) - 0.5) * 0.28] }); });
		K.add(CY(0.35, 0.8, 0.6, 4).rotateY(Math.PI / 4), STEEL, { p: [2.75, 2.75, zc - 0.7], k: 1 });
		K.add(TUBE([[2.75, 3, zc - 0.7], [2.9, 3.15, 1], [w / 2 + 0.36, 3.2, 0.7], [w / 2 + 0.42, 3.7, 0.7], [w / 2 + 0.42, H + 1.2, 0.7]], 0.27, 40, 14), STEEL, { k: 1 }).add(CY(0.42, 0.42, 0.12, 18), '#aeb6b8', { p: [w / 2 + 0.42, H + 1.42, 0.7], k: 1 }).add(CY(0.27, 0.27, 0.24, 14), STEEL, { p: [w / 2 + 0.42, H + 1.26, 0.7], k: 1 });
		for (let h = 4; h < H + 1; h += 0.8) K.add(new T.TorusGeometry(0.28, 0.025, 5, 18), '#99a2a5', { p: [w / 2 + 0.42, h, 0.7], r: [half, 0, 0] });
		// inside: the menu along the back wall, crates, a fridge
		K.add(BX(4.9, 1.2, 0.06), '#e08b12', { p: [-0.6, 2.35, -f + 0.36] }); sign('yanMenu', 4.6, 1.15, [-0.6, 2.35, -f + 0.4], [0, 0, 0], 6);
		K.add(BX(1.2, 1.9, 0.7), '#e9ecec', { p: [2.6, 1.1, -f + 0.7] }).add(BX(1.05, 1.6, 0.04), '#8fc7d6', { p: [2.6, 1.15, -f + 1.07], m: 4 });
		[['#d8322a', 0], ['#3f74c0', 0.34], ['#f0b63a', 0.68]].forEach(([c, h]) => K.add(BX(0.8, 0.3, 0.55), c, { p: [-3, 0.3 + h, -f + 0.7], m: 7 }));
		// the cook, in a red apron and cap
		put(0.6, 0.12, f - 1.1, 0, () => K.add(CY(0.24, 0.3, 0.95, 14), '#f3efe4', { p: [0, 1.1, 0] }).add(BX(0.42, 0.8, 0.1), RED, { p: [0, 1.02, 0.25] }).add(SP(0.17, 14, 10), '#f0c6a0', { p: [0, 1.78, 0] }).add(SP(0.18, 14, 8), RED, { p: [0, 1.86, -0.01], s: [1, 0.7, 1] }).add(BX(0.24, 0.04, 0.16), RED, { p: [0, 1.85, 0.2] }).add(BX(0.4, 0.8, 0.3), '#2b2f33', { p: [0, 0.35, 0] }));
		// red stools, low tables, and a paper bag of chicken as big as a door
		[[-2.6, 2.1], [-0.6, 2.4]].forEach(([a, b]) => { K.add(BX(0.8, 0.05, 0.8), '#e8e4da', { p: [a, 0.62, f + b] }).add(CY(0.04, 0.04, 0.6, 8), '#2b2f33', { p: [a, 0.3, f + b] }).add(CY(0.24, 0.26, 0.04, 14), '#2b2f33', { p: [a, 0.02, f + b] }).add(BX(0.2, 0.2, 0.12), '#f3ead2', { p: [a, 0.74, f + b] }); [[-0.7, 0.1], [0.7, -0.1], [0.05, 0.75]].forEach(([p, q]) => stool(a + p, f + b + q)); });
		put(3.5, 0, f + 1.9, -0.3, () => {
			K.add(BX(1.3, 0.16, 1), '#2b2724', { p: [0, 0.08, 0] });
			K.add(cloth(28, 4, (u, v) => { const a = u * TAU, q = 1 + 0.16 * v, k = 0.56 / Math.max(Math.abs(Math.sin(a)), Math.abs(Math.cos(a)) * 1.5); return [Math.sin(a) * k * q, 0.16 + v * 1.45 + (v === 1 ? 0.05 * Math.cos(a * 20) : 0), Math.cos(a) * k * q]; }, 1, 1), '#fbf6ea');
			for (let i = 0; i < 6; i++) K.add(BX(0.07, 1.3, 0.02), RED, { p: [-0.42 + i * 0.17, 0.84, 0.405 + 0.0], r: [0.045, 0, 0] });
			for (let i = 0; i < 26; i++) { const a = i * 2.4, r = 0.5 * Math.sqrt(rnd(i)); K.add(SP(0.16 + rnd(i + 2) * 0.07, 7, 5), ['#d08a2c', '#e0a344', '#b8702a'][i % 3], { p: [Math.sin(a) * r, 1.56 + 0.24 * (1 - r) + rnd(i + 5) * 0.12, Math.cos(a) * r * 0.66], r: [i, i * 2, 0] }); }
			for (let i = 0; i < 7; i++) K.add(SP(0.1, 6, 4), '#4f8f3a', { p: [Math.sin(i * 2) * 0.32, 1.93, Math.cos(i * 2) * 0.2], s: [1.3, 0.25, 0.8], r: [0.4, i, 0.2] });
			[-0.12, 0.16].forEach((q, i) => K.add(CY(0.02, 0.02, 1, 6), '#e0c08a', { p: [q, 2.2, 0], r: [0.12, 0, i ? -0.3 : 0.22] }));
		});
		// a string of bulbs from the canopy
		K.add(TUBE([[-3.9, G + 0.5, f + 1.7], [-2, G + 0.1, f + 1.8], [0, G + 0.4, f + 1.8], [2, G + 0.1, f + 1.8], [3.9, G + 0.5, f + 1.7]], 0.015, 30, 4), '#2b2724'); for (let i = 0; i < 9; i++) K.add(SP(0.07, 8, 6), i % 2 ? '#ffe07a' : '#ff9a5a', { p: [-3.5 + i * 0.87, G + 0.2 - 0.1 * Math.cos((i / 8) * TAU * 2) - 0.02, f + 1.78], m: 6 });
		// upstairs: a storeroom with a long window, coolers, and a roof of tanks and tin
		[-2.4, 0.4].forEach((q) => K.add(BX(1.6, 0.8, 0.1), '#2c3236', { p: [q, H - 0.8, f + 0.02] })); 
		put(0, 0, 0, Math.PI, () => { cage(-1.9, 4.9, f, 1.6, 1.1, 2); cage(1.4, 4.9, f, 1.6, 1.1, 1); pipes(3.3, f + 0.08, H); K.add(BX(1, 2.1, 0.08), '#7b2a22', { p: [0, 1.15, f + 0.02], m: 7 }); });
		put(0, 0, 0, -half, () => { cage(-0.8, 4.9, w / 2, 1.5, 1.1, 3); cooler(1.6, 5, w / 2); K.add(BX(2.6, 1.5, 0.04), '#ffb01f', { p: [0, 1.9, w / 2 + 0.02] }); sign('yanMenu', 2.5, 0.62, [0, 2.2, w / 2 + 0.06]); });
		K.add(BX(w + 0.2, 0.3, d + 0.2), '#34383b', { p: [0, H + 0.05, 0] }); tank(-2.2, H + 0.1, -1.4); K.add(BX(1.6, 1, 1.4), '#c8ccca', { p: [0.8, H + 0.7, -1.2], m: 7 });
		done();
		solids.box(x, z, ry, w, 0.4, y - 4, y + G, 0, -f + 0.15);
		[-1, 1].forEach((s) => solids.box(x, z, ry, 0.35, d - 0.4, y - 4, y + G, s * (w / 2 - 0.15), -0.2));
		solids.box(x, z, ry, 7, 1.2, y - 4, y + 2.3, 0, zc - 0.05);
		solids.box(x, z, ry, w, d, y + G - 0.1, y + H + 0.3);
		solids.box(x, z, ry, w + 0.4, 1.8, y + G - 0.1, y + G + 0.6, 0, f + 0.9);
		solids.box(x, z, ry, 7.4, 0.5, y + G + 0.4, y + G + 2.8, 0.2, f + 1.32);
		solids.box(x, z, ry, 0.7, 0.7, y + 3, y + H + 1.5, w / 2 + 0.42, 0.7);
		const c = Math.cos(ry), s = Math.sin(ry), spot = (a, b) => [x + a * c + b * s, z - a * s + b * c];
		solids.round(...spot(-2.6, f + 2.1), 0.85, y - 3, y + 0.8);
		solids.round(...spot(-0.6, f + 2.4), 0.85, y - 3, y + 0.8);
		solids.round(...spot(3.5, f + 1.9), 0.75, y - 3, y + 2.3);
	};
	return { tea, beef, dumplings, rice, books, fried };
}
