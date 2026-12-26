// The shops of Taipei. No two share a building: each is modelled on photographs of its own kind of
// place, from the wall behind the drainpipes to what is on the counter.
import * as T from 'three';
import { rnd } from './terrain.js';
import { masonry } from './taiwan.js';

export function shops(K, at, B, solids, { sign, letter }) {
	const { BX, CY, SP, LA, TUBE, O, lantern } = B,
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
