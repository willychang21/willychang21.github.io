// What is for sale on the island: fruit, vegetables, flowers, fish and coffee, with the price cards, lamps and
// boards that go with them. Everything is laid down with y = 0 where it stands and its front towards +z.
import * as T from 'three';
import { capitals } from './capitals.js';
import { rnd } from './terrain.js';

const TAU = Math.PI * 2;

export function stalls(K, B) {
	const { BX, CY, SP, LA, TUBE, faces, put } = B,
		UP = new T.Vector3(0, 1, 0),
		/** The turn that lets something which stands upright grow towards (x, y, z). */
		lean = (x, y, z) => {
			const e = new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(UP, new T.Vector3(x, y, z).normalize()));
			return [e.x, e.y, e.z];
		},
		/** The same shape without the triangles that have no area, which cones and lathes leave at their tips. */
		trim = (g) => {
			g = g.index ? g.toNonIndexed() : g;
			const P = g.attributes.position, at = (i) => new T.Vector3().fromBufferAttribute(P, i), keep = [];
			for (let i = 0; i < P.count; i += 3) if (at(i + 1).sub(at(i)).cross(at(i + 2).sub(at(i))).length() > 1e-7) keep.push(i, i + 1, i + 2);
			const out = new T.BufferGeometry();
			for (const [name, a] of Object.entries(g.attributes)) out.setAttribute(name, new T.Float32BufferAttribute(keep.flatMap((i) => Array.from({ length: a.itemSize }, (_, k) => a.array[i * a.itemSize + k])), a.itemSize));
			return out;
		},
		/** A closed skin over rings [x, y, z, half height, half width] that follow each other along x, n corners each. */
		loft = (rings, n = 6) => {
			const P = [],
				I = [];
			rings.forEach(([x, y, z, h, w]) => { for (let j = 0; j < n; j++) { const a = (j / n) * TAU; P.push(x, y + Math.cos(a) * h, z + Math.sin(a) * w); } });
			for (let i = 0; i < rings.length - 1; i++)
				for (let j = 0; j < n; j++) {
					const a = i * n + j, b = i * n + ((j + 1) % n);
					if (rings[i][3]) I.push(a, b, a + n);
					if (rings[i + 1][3]) I.push(b, b + n, a + n);
				}
			const g = new T.BufferGeometry();
			g.setAttribute('position', new T.Float32BufferAttribute(P, 3));
			g.setIndex(I);
			g.computeVertexNormals();
			return g;
		},
		cones = new Map(),
		/** An open cone, made once for each size: there are thousands of petals and leaves. */
		cone = (r, h, n) => {
			const k = `${r},${h},${n}`;
			if (!cones.has(k)) cones.set(k, trim(new T.ConeGeometry(r, h, n, 1, true)));
			return cones.get(k).clone();
		};

	// ── words and prices ────────────────────────────────────────────────────
	/** Flat capitals for small words: where a curve bends little, two of its strokes become one. */
	const small = (t, h, o) => {
		const g = capitals(t, h, { ...o, deep: 0 }), A = g.attributes.position, Q = [], P = [],
			at = (i) => [A.getX(i), A.getY(i), A.getZ(i)], mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
		for (let i = 0; i < A.count; i += 6) Q.push([at(i), at(i + 1), at(i + 2), at(i + 5)]);
		for (let i = 0; i < Q.length; i++) {
			const [a, b, c, d] = Q[i], n = Q[i + 1], s = mid(a, d), e = mid(b, c), S = n && mid(n[0], n[3]), E = n && mid(n[1], n[2]);
			if (n && Math.hypot(S[0] - e[0], S[1] - e[1]) < h * 0.16) {
				const u = [e[0] - s[0], e[1] - s[1]], v = [E[0] - S[0], E[1] - S[1]];
				if ((u[0] * v[0] + u[1] * v[1]) / (Math.hypot(...u) * Math.hypot(...v)) > 0.72 && Math.hypot(...u) < h * 0.4 && Math.hypot(...v) < h * 0.4) { P.push(a, n[1], n[2], a, n[2], d); i++; continue; }
			}
			P.push(a, b, c, a, c, d);
		}
		const out = new T.BufferGeometry();
		out.setAttribute('position', new T.Float32BufferAttribute(P.flat(), 3));
		out.setAttribute('normal', new T.Float32BufferAttribute(P.flatMap(() => [0, 0, 1]), 3));
		return out;
	};
	/** Flat words, 0.022 off what they are written on. */
	const words = (t, h, color, p, o = {}) => K.add((h < 0.12 ? small : capitals)(t, h, { deep: 0, fat: 0.17, gap: 0.24, ...o }), color, { p: [p[0], p[1], p[2] + 0.022], m: o.m ?? 0 });
	/** A price as it is written at the market: a dollar sign (a 5 with a bar, at this size), big dollars, and small cents high up with a line under them. */
	const price = (t, h, color, p) => {
		const [d, c] = t.split('.'), w = d.length * 0.62 * h, x = -(w + (c ? 0.75 * h : 0)) / 2 + 0.2 * h;
		words('5', h * 0.5, color, [p[0] + x - 0.1 * h, p[1] + h * 0.18, p[2]], { fat: 0.2 }).add(BX(0.07 * h, h * 0.66, 0.004), color, { p: [p[0] + x - 0.1 * h, p[1] + h * 0.18, p[2] + 0.022] });
		words(d, h, color, [p[0] + x + 0.2 * h + w / 2, p[1], p[2]], { fat: 0.2 });
		if (c) words(c, h * 0.5, color, [p[0] + x + 0.5 * h + w, p[1] + h * 0.24, p[2]], { fat: 0.22 }).add(BX(0.6 * h, 0.08 * h, 0.004), color, { p: [p[0] + x + 0.5 * h + w, p[1] - h * 0.12, p[2] + 0.022] });
	};
	/** Paper in the light of a lamp: mode 6 with a dull colour, so that the prices can be read in the shade of the hall. */
	const PAPER = '#a39d8c', YELLOW = '#a89145';
	/** A hand-written card on a stick: what it is, what it costs. The fishmongers' cards have a red edge. */
	const card = (name, cost, x, y, z, { w = 0.34, h = 0.27, paper = PAPER, edge = 0, stick = 0.3, tilt = -0.12, turn = 0, ink = '#1b1d22' } = {}) =>
		put(x, y, z, turn, () => put(0, 0, 0, 0, () => {
			K.base.multiply(new T.Matrix4().makeRotationX(tilt));
			if (stick) K.add(new T.CylinderGeometry(0.015, 0.015, stick, 3, 1, true), '#b98a55', { p: [0, stick / 2, -0.03] });
			const c = stick + h / 2;
			if (edge) K.add(new T.PlaneGeometry(w + 0.05, h + 0.05), '#d2232c', { p: [0, c, -0.02] });
			K.add(new T.PlaneGeometry(w, h), paper, { p: [0, c, 0.005], m: 6 });
			const lines = name.split('/');
			lines.forEach((t, i) => words(t, Math.min(h * 0.24, ((w - 0.05) / t.length) * 1.32), ink, [0, c + h / 2 - h * 0.18 - i * h * 0.26, 0.01]));
			price(cost, h * (lines.length > 1 ? 0.32 : 0.42), '#cf1f28', [0, c - h * (lines.length > 1 ? 0.28 : 0.17), 0.01]);
		}));

	// ── lamps ───────────────────────────────────────────────────────────────
	const shade = trim(LA([[0.035, 0.24], [0.07, 0.15], [0.19, 0.03], [0.205, 0]], 9));
	/** An enamelled lamp on a rod `drop` long, its bulb showing under the rim. y is where it hangs from. */
	const lamp = (x, y, z, drop, color = '#2f5a48', s = 1) =>
		K.add(new T.CylinderGeometry(0.015, 0.015, drop, 4, 1, true), '#2b2e2c', { p: [x, y - drop / 2, z] })
			.add(shade, color, { p: [x, y - drop - 0.22 * s, z], s, k: 1 })
			.add(new T.CircleGeometry(0.17, 7).rotateX(Math.PI / 2), '#f0c978', { p: [x, y - drop - 0.185 * s, z], s, m: 6 })
			.add(SP(0.075, 6, 3), '#fff3cf', { p: [x, y - drop - 0.21 * s, z], s, m: 6 });

	// ── fruit and vegetables ────────────────────────────────────────────────
	const ball = SP(1, 5, 3),
		pip = new T.OctahedronGeometry(1),
		pear = trim(LA([[0, 0], [0.075, 0.02], [0.092, 0.075], [0.055, 0.15], [0, 0.2]], 6)),
		pepper = loft([[0, 0, 0, 0, 0], [0.01, 0, 0, 0.045, 0.045], [0.05, 0, 0, 0.08, 0.08], [0.13, 0, 0, 0.072, 0.066], [0.18, 0, 0, 0.03, 0.03], [0.17, 0, 0, 0, 0]], 5).rotateZ(-Math.PI / 2),
		ear = loft([[-0.17, 0, 0, 0, 0], [-0.15, 0, 0, 0.042, 0.042], [0.05, 0, 0, 0.044, 0.044], [0.17, 0, 0, 0, 0]], 5),
		husk = loft([[-0.24, 0, 0, 0, 0], [-0.2, 0, 0, 0.05, 0.05], [-0.03, 0, 0, 0.066, 0.066]], 5),
		finger = loft([[-0.14, 0.055, 0, 0, 0], [-0.06, 0.006, 0, 0.028, 0.028], [0.06, 0.006, 0, 0.028, 0.028], [0.12, 0.055, 0, 0, 0]], 4),
		root = cone(0.034, 0.24, 6).rotateZ(-Math.PI / 2);
	/** A crinkled leaf round the heart of a lettuce or a cabbage. */
	const leaves = (() => {
		const g = SP(1, 8, 4), P = g.attributes.position;
		for (let i = 0; i < P.count; i++) {
			const a = Math.round(Math.atan2(P.getZ(i), P.getX(i)) * 8 / TAU), q = 1 + (a % 2 ? 0.16 : -0.1) * (1 - Math.abs(P.getY(i)));
			P.setXYZ(i, P.getX(i) * q, P.getY(i), P.getZ(i) * q);
		}
		g.computeVertexNormals();
		return g;
	})();
	/** One of each kind, lying at (x, y, z); `i` varies it. */
	const goods = {
		apple: (x, y, z, i, c = ['#d92a2a', '#c3202b', '#e4532f']) => K.add(ball, c[i % c.length], { p: [x, y + 0.07, z], s: [0.086, 0.076, 0.086], k: 1 }).add(cone(0.012, 0.05, 3), '#5a4022', { p: [x, y + 0.155, z] }),
		green: (x, y, z, i) => goods.apple(x, y, z, i, ['#93c83c', '#a5d24a']),
		orange: (x, y, z, i) => K.add(ball, ['#f59324', '#f08a1c'][i % 2], { p: [x, y + 0.075, z], s: 0.086 }),
		lemon: (x, y, z, i) => K.add(ball, '#f7d934', { p: [x, y + 0.06, z], r: [0, i * 1.7, 0], s: [0.095, 0.064, 0.064] }),
		tomato: (x, y, z) => K.add(ball, '#e2321f', { p: [x, y + 0.06, z], s: [0.085, 0.066, 0.085], k: 1 }).add(cone(0.04, 0.02, 5), '#4f8a34', { p: [x, y + 0.13, z] }),
		pear: (x, y, z, i) => K.add(pear, ['#bfca45', '#d3c64c', '#c98d3e'][i % 3], { p: [x, y, z], r: [(rnd(i) - 0.5) * 0.7, 0, (rnd(i + 5) - 0.5) * 0.7] }),
		pepper: (x, y, z, i, c = ['#d8261e', '#f5c21c', '#3d9136'][((i / 3) | 0) % 3]) => K.add(pepper, c, { p: [x, y + 0.16, z], r: [0.5 * (rnd(i) - 0.5), i * 2, 0.4], k: 1 }).add(CY(0.012, 0.018, 0.05, 4), '#4d7f31', { p: [x, y + 0.18, z], r: [0, 0, 0.3] }),
		corn: (x, y, z, i) => {
			const r = [0, Math.PI / 2 + (rnd(i) - 0.5) * 0.24, 0.1];
			K.add(ear, '#f8d440', { p: [x, y + 0.05, z], r }).add(husk, ['#88b34a', '#9cc05a'][i % 2], { p: [x, y + 0.05, z], r });
		},
		banana: (x, y, z, i) => { for (let k = 0; k < 4; k++) K.add(finger, ['#f8d92f', '#f3cf28'][k % 2], { p: [x + (k - 1.5) * 0.045, y + 0.05 + (k % 2) * 0.012, z], r: [0, Math.PI / 2 + (k - 1.5) * 0.12 + (rnd(i) - 0.5) * 0.2, 0] }); K.add(BX(0.15, 0.03, 0.03), '#6f6a2a', { p: [x, y + 0.1, z + 0.125] }); },
		lettuce: (x, y, z, i) => K.add(leaves, ['#7dbb42', '#5fa53a'][i % 2], { p: [x, y + 0.06, z], r: [0, i, 0], s: [0.13, 0.07, 0.13] }).add(ball, '#b5dc72', { p: [x, y + 0.1, z], r: [0, i + 0.4, 0], s: [0.085, 0.075, 0.085] }),
		cauliflower: (x, y, z, i) => { K.add(leaves, '#6fa84a', { p: [x, y + 0.05, z], r: [0, i, 0], s: [0.125, 0.07, 0.125] }); for (let k = 0; k < 4; k++) K.add(pip, '#f6f1de', { p: [x + Math.sin(k * 2.09) * 0.045 * (k ? 1 : 0), y + 0.12 - (k ? 0.012 : -0.02), z + Math.cos(k * 2.09) * 0.045 * (k ? 1 : 0)], s: 0.05 }); },
		carrot: (x, y, z, i) => K.add(root, '#ef7a22', { p: [x, y + 0.04 + (i % 2) * 0.02, z], r: [0, -Math.PI / 2 + (rnd(i) - 0.5) * 0.2, 0] }).add(cone(0.045, 0.14, 4).rotateZ(Math.PI / 2 + Math.PI), '#4f9a3a', { p: [x, y + 0.05, z - 0.18], r: [0, Math.PI / 2, 0] }),
		aubergine: (x, y, z, i) => K.add(pear, '#4a2358', { p: [x, y + 0.075, z + 0.1], r: [-1.45, 0, (rnd(i) - 0.5) * 0.4], s: [0.9, 1.25, 0.9], k: 1 }).add(cone(0.035, 0.04, 5), '#4f8238', { p: [x, y + 0.09, z - 0.14], r: [-1.45, 0, 0] }),
		berries: (x, y, z, i) => {
			// a punnet of pale green card, heaped
			const c = ['#c3202f', '#2f3a78', '#d94058', '#3a2140'][i % 4];
			K.add(CY(0.1, 0.082, 0.09, 4, true).rotateY(Math.PI / 4), '#4fae9f', { p: [x, y + 0.045, z], s: [1.12, 1, 1.12] });
			for (let k = 0; k < 6; k++) K.add(pip, c, { p: [x + (k ? Math.sin(k * 1.257) * 0.055 : 0), y + (k ? 0.09 : 0.12), z + (k ? Math.cos(k * 1.257) * 0.055 : 0)], s: 0.036, k: 1 });
		}
	};
	/** The size of the bed each kind wants: across, along, layers. */
	const GRID = { corn: [4, 1, 2], banana: [2, 1, 2], lettuce: [2, 2, 1], cauliflower: [2, 2, 1], carrot: [6, 1, 2], aubergine: [4, 1, 2], berries: [2, 2, 1] };
	/** A heap of one kind on a bed w by d, a second layer in the hollows of the first unless it is `low`. */
	const heap = (kind, w, d, seed = 0, low = 0) => {
		const [nx, nz, up] = GRID[kind] ?? [Math.max(2, Math.floor(w / 0.165)), Math.max(2, Math.floor(d / 0.16)), 2];
		for (let l = 0; l < (low ? 1 : up); l++)
			for (let a = 0; a < nx - l; a++)
				for (let b = 0; b < Math.max(1, nz - l); b++) {
					const i = seed + l * 31 + a * 3 + b * 7;
					goods[kind](((a + 0.5 + l / 2) / nx - 0.5) * (w - 0.05), l * 0.085, ((b + 0.5 + (nz > 1 ? l / 2 : 0)) / nz - 0.5) * (d - 0.04) + (rnd(i) - 0.5) * 0.02, i);
				}
	};
	const GREEN = '#2f6a50';
	/**
	 * A stall w wide: three steps of sloping beds behind a green front, each step `rows` of [kind, name, price].
	 * It stands with its front board at z = 0 and rises away from the street.
	 */
	const produce = (w, rows, seed = 0) => {
		K.add(BX(w, 0.6, 0.06), GREEN, { p: [0, 0.34, -0.06], m: 7 }).add(BX(w + 0.06, 0.07, 0.1), '#234f3c', { p: [0, 0.67, -0.05] });
		[-1, 1].forEach((s) => K.add(BX(0.05, 1.3, 1.3), GREEN, { p: [s * (w / 2 + 0.005), 0.66, -0.76], m: 7 }));
		rows.forEach((row, r) =>
			put(0, 0.74 + r * 0.31, -0.27 - r * 0.45, 0, () => {
				K.base.multiply(new T.Matrix4().makeRotationX(0.42));
				const n = row.length, c = (w - 0.06) / n;
				K.add(BX(w - 0.05, 0.03, 0.44), '#8a6a46', { p: [0, -0.02, 0], m: 2 }).add(BX(w - 0.05, 0.12, 0.03), r ? '#b98c58' : '#c79a63', { p: [0, 0.03, 0.225], m: 2 });
				for (let i = 1; i < n; i++) K.add(BX(0.025, 0.1, 0.42), '#a97e4d', { p: [-w / 2 + 0.03 + i * c, 0.02, 0] });
				row.forEach(([kind, name, cost], i) => put(-w / 2 + 0.03 + (i + 0.5) * c, 0, 0, 0, () => {
					heap(kind, c - 0.03, 0.42, seed + r * 5 + i * 11, r);
					if (name) card(name, cost, (rnd(seed + i + r * 3) - 0.5) * 0.12, 0.06, -0.17, { tilt: -0.5, turn: (rnd(i + r + seed) - 0.5) * 0.3, stick: 0.16, paper: (i + r) % 3 ? PAPER : YELLOW });
				}));
			})
		);
	};
	/** A string of dried chillies, corn and garlic, hung up by its top. */
	const ristra = (x, y, z, long = 0.7, seed = 0) => {
		K.add(BX(0.015, long + 0.12, 0.015), '#c9a56a', { p: [x, y - long / 2, z] });
		for (let i = 0; i < 18; i++) {
			const a = i * 2.4, q = i / 18;
			K.add(cone(0.026, 0.16, 3), ['#c81e1c', '#e2401c', '#a81820', '#f0a01e', '#4f8f32'][(i * 3 + seed) % 5], { p: [x + Math.sin(a) * 0.06, y - 0.05 - q * long, z + Math.cos(a) * 0.06], r: lean(Math.sin(a) * 0.7, -0.8, Math.cos(a) * 0.7), k: 1 });
		}
	};

	// ── flowers ─────────────────────────────────────────────────────────────
	const petals = cone(1, 0.5, 7).rotateX(Math.PI).translate(0, 0.25, 0),
		heart = cone(0.5, 0.34, 4).translate(0, 0.42, 0),
		COLORS = [
			['#ec3f7c', '#f7d24b'], ['#f7c325', '#6b3d1c'], ['#f2f0e6', '#f2c738'], ['#a34fc4', '#e8d5f2'], ['#f0702c', '#b9401d'], ['#c9202f', '#7d1022'], ['#f59ac0', '#fbe6ee'], ['#6f55c9', '#f0d65c']
		];
	/** A flower r across that looks towards (dx, dy, dz). */
	const bloom = (p, d, r, c, plain = 0) => {
		const q = lean(...d);
		K.add(petals, COLORS[c][0], { p, r: q, s: r });
		if (!plain) K.add(heart, COLORS[c][1], { p, r: q, s: r });
	};
	goods.petunia = (x, y, z, a, i) => bloom([x, y, z], [Math.sin(a) * 0.9, 0.35, Math.cos(a) * 0.9], 0.085, i % 3 ? 0 : 6, i % 2);
	/** A dome of flowers of radius R over (x, y, z), n of them with green between. */
	const dome = (x, y, z, R, n, colors, seed = 0) => {
		K.add(ball, '#4c8a3e', { p: [x, y, z], s: [R * 0.86, R * 0.62, R * 0.86] });
		for (let i = 0; i < n; i++) {
			const t = (i + 0.5) / n, h = 1 - t * 0.95, a = i * 2.4 + seed, w = Math.sqrt(1 - h * h), d = [Math.sin(a) * w, h, Math.cos(a) * w];
			bloom([x + d[0] * R * 0.9, y + d[1] * R * 0.72, z + d[2] * R * 0.9], d, R * (0.34 + rnd(i + seed) * 0.12), colors[i % colors.length]);
		}
		for (let i = 0; i < 5; i++) { const a = i * 1.26 + seed; K.add(cone(0.028, 0.2, 3), i % 2 ? '#5f9d45' : '#3f7a3a', { p: [x + Math.sin(a) * R, y + 0.02, z + Math.cos(a) * R], r: lean(Math.sin(a), 0.7, Math.cos(a)) }); }
	};
	/** A bunch in a cuff of paper, in the tall black vase the flower sellers use, its price tied to it. */
	const bunch = (x, y, z, colors, seed = 0, paper = '#f4efe2') => {
		K.add(CY(0.1, 0.065, 0.3, 8, true), '#25282a', { p: [x, y + 0.15, z] }).add(CY(0.19, 0.07, 0.26, 9, true), paper, { p: [x, y + 0.39, z], r: [0.12, seed, 0] });
		// the paper stands up behind in two corners
		[-0.5, 0.6].forEach((a) => K.add(cone(0.1, 0.17, 4), paper, { p: [x + Math.sin(a + Math.PI) * 0.16, y + 0.56, z + Math.cos(a + Math.PI) * 0.16], r: lean(Math.sin(a + Math.PI) * 0.5, 1, Math.cos(a + Math.PI) * 0.5), s: [1, 1, 0.5] }));
		dome(x, y + 0.5, z + 0.02, 0.19, 8, colors, seed);
	};
	/** A white bucket full of one kind. */
	const bucket = (x, y, z, c, seed = 0, n = 9) => {
		K.add(CY(0.17, 0.135, 0.32, 10, true), '#eef0ec', { p: [x, y + 0.16, z] }).add(CY(0.18, 0.18, 0.03, 10, true), '#ffffff', { p: [x, y + 0.31, z] });
		dome(x, y + 0.4, z, 0.24, n, [c], seed);
	};
	/** The flower sellers' stall: wrapped bunches in vases along the front, buckets on the table behind them. */
	const florist = (w, seed = 0) => {
		K.add(BX(w, 0.09, 0.44), GREEN, { p: [0, 0.4, -0.22], m: 7 }).add(BX(w, 0.32, 0.05), '#234f3c', { p: [0, 0.2, -0.38], m: 7 });
		K.add(BX(w, 0.08, 0.86), '#8d938c', { p: [0, 0.92, -0.92] }).add(BX(w - 0.06, 0.6, 0.05), GREEN, { p: [0, 0.6, -0.54], m: 7 });
		[-1, 1].forEach((s) => K.add(BX(0.08, 0.92, 0.8), '#234f3c', { p: [s * (w / 2 - 0.05), 0.46, -0.93] }));
		const n = Math.max(3, Math.round(w / 0.42)), P = [[0, 4, 5], [1, 2, 7], [3, 6, 2], [4, 1, 5], [6, 0, 3], [2, 1, 3]];
		for (let i = 0; i < n; i++) {
			const x = ((i + 0.5) / n - 0.5) * (w - 0.04);
			bunch(x, 0.445, -0.2, P[(i + seed) % 6], seed + i, (i + seed) % 3 ? '#f4efe2' : '#c79b68');
			K.add(new T.PlaneGeometry(0.13, 0.1), '#fffbe9', { p: [x, 0.33, 0.012] });
			price(['10', '15', '12'][(i + seed) % 3], 0.07, '#1b1d22', [x, 0.33, 0.012]);
			bucket(x + 0.03, 0.96, -0.72, (i * 3 + seed) % 8, i + seed);
		}
		for (let i = 0; i < n - 1; i++) bucket(((i + 1) / n - 0.5) * w, 1.12, -1.12, (i * 3 + seed + 4) % 8, i + seed + 9, 6);
		card('MIXED', '10', w * 0.22, 0.95, -0.44, { stick: 0.62, turn: -0.12 });
	};
	/** Window box w long: green trough, bushes, petunias that hang over its edge, and tufts of long leaves. */
	const planter = (w, seed = 0) => {
		K.add(BX(w, 0.24, 0.36), '#2c5140', { p: [0, 0.12, 0] });
		for (let i = 0; i < w / 0.54; i++) {
			const x = -w / 2 + 0.27 + i * 0.54, r = rnd(i + seed);
			K.add(ball, ['#4f8a45', '#6da04a', '#3f7a44'][i % 3], { p: [x, 0.3 + r * 0.06, (rnd(i + 9) - 0.4) * 0.12], r: [0.3, i, 0], s: [0.35, 0.18 + r * 0.06, 0.22] });
			for (let k = 0; k < 3; k++) { const e = rnd(i * 3 + k + seed); bloom([x + (k - 1) * 0.175, 0.42 - k * 0.13 + e * 0.08, 0.16 + k * 0.035], [(e - 0.5) * 0.8, 0.6 - k * 0.25, 0.8], 0.092, [0, 6, 3, 0, 2, 7][(i + k * 2 + seed) % 6], k !== 1); }
			if (i % 6 === 3) for (let k = 0; k < 7; k++) { const a = k * 2.4, t = 0.35 + rnd(k) * 0.5; K.add(cone(0.026, 0.55, 3), k % 2 ? '#4d7a3c' : '#7da35a', { p: [x + Math.sin(a) * t * 0.2, 0.55, Math.cos(a) * t * 0.2], r: lean(Math.sin(a) * t, 1, Math.cos(a) * t) }); }
		}
	};

	// ── fish ────────────────────────────────────────────────────────────────
	const salmon = loft([[-0.42, 0, 0, 0, 0], [-0.39, 0.004, 0, 0.04, 0.026], [-0.28, 0.01, 0, 0.078, 0.05], [-0.08, 0.008, 0, 0.09, 0.055], [0.14, 0, 0, 0.062, 0.04], [0.3, 0, 0, 0.026, 0.02], [0.33, 0, 0, 0, 0]], 7),
		belly = loft([[-0.4, 0, 0, 0, 0], [-0.28, 0, 0, 0.05, 0.05], [-0.05, 0, 0, 0.06, 0.055], [0.2, 0, 0, 0.03, 0.036], [0.31, 0, 0, 0, 0]], 5),
		fin = new T.ShapeGeometry(new T.Shape().moveTo(0, 0.015).lineTo(0.12, 0.1).lineTo(0.085, 0).lineTo(0.12, -0.1).lineTo(0, -0.015)),
		leg = loft([[0, 0, 0, 0, 0], [0.01, 0, 0, 0.02, 0.02], [0.09, 0.03, 0, 0.017, 0.017], [0.17, -0.03, 0, 0, 0]], 3);
	/** A salmon on its side, head to -x. */
	const fish = (x, y, z, a, s = 1, c = '#7f93a3') =>
		put(x, y, z, a, () => {
			K.base.multiply(new T.Matrix4().makeRotationX(-Math.PI / 2 + 0.25)).scale(new T.Vector3(s, s, s));
			K.add(salmon, c, { k: 1 }).add(belly, '#e8eef0', { p: [0, -0.034, 0.012], k: 1 }).add(fin, c, { p: [0.3, 0, 0.004] }).add(fin, c, { p: [-0.02, 0.075, 0], r: [0, 0, 0.35], s: [0.7, 0.45, 1] });
			K.add(pip, '#1a1d20', { p: [-0.335, 0.02, 0.036], s: 0.013 }).add(BX(0.008, 0.09, 0.012), '#5a6a75', { p: [-0.255, 0.008, 0.05], r: [0, 0, 0.2] });
		});
	/** A Dungeness crab, claws to the front. */
	const crab = (x, y, z, a, s = 1, c = '#c9703a') =>
		put(x, y, z, a, () => {
			K.base.multiply(new T.Matrix4().makeRotationX(0.62)).scale(new T.Vector3(s, s, s));
			K.add(SP(1, 7, 3), c, { p: [0, 0.035, 0], s: [0.125, 0.045, 0.08] }).add(SP(1, 6, 2), '#eed0a4', { p: [0, 0.02, 0.012], s: [0.118, 0.03, 0.078] });
			[-1, 1].forEach((e) => {
				for (let i = 0; i < 3; i++) K.add(leg, i % 2 ? '#d98a4c' : c, { p: [e * 0.09, 0.03, -0.045 + i * 0.03], r: [0, e > 0 ? 0.5 - i * 0.4 : Math.PI - 0.5 + i * 0.4, 0], s: 0.95 });
				K.add(leg, c, { p: [e * 0.08, 0.035, 0.05], r: [0, e > 0 ? -0.75 : Math.PI + 0.75, 0], s: [0.6, 1.4, 1.4] }).add(cone(0.034, 0.12, 5), '#e8a35c', { p: [e * 0.1, 0.05, 0.135], r: lean(-e * 0.8, 0.1, 0.7) });
			});
		});
	/** A heap of the long red legs of king crabs. */
	const kingcrab = (x, y, z, n = 10) => {
		for (let i = 0; i < n; i++) {
			const a = i * 1.9, w = rnd(i) * 0.12, P = [[x + Math.sin(a) * w, y + 0.02 + (i / n) * 0.16, z + Math.cos(a) * w]];
			for (let k = 0; k < 2; k++) { const b = a + (k ? 1.25 : 0), l = k ? 0.17 : 0.2, p = P[k], q = [p[0] + Math.sin(b) * l, p[1] + (k ? -0.05 : 0.07), p[2] + Math.cos(b) * l]; P.push(q); K.add(CY(0.014, 0.022, l + 0.02, 5, true), k ? '#e8481f' : '#d93a1c', { p: p.map((e, j) => (e + q[j]) / 2), r: lean(q[0] - p[0], q[1] - p[1], q[2] - p[2]) }); }
			K.add(pip, '#f7e3cf', { p: P[0], s: 0.026 });
		}
	};
	/**
	 * The fish market's stall, w wide: a steel front, a bank of ice between green kale, and on it whole salmon, king crab legs,
	 * rows of Dungeness crabs, prawns and oysters, with cards edged in red.
	 */
	const fishmonger = (w) => {
		K.add(BX(w, 0.62, 0.06), '#aab4b8', { p: [0, 0.31, -0.05], k: 1 }).add(BX(w + 0.04, 0.06, 0.12), '#dfe6e8', { p: [0, 0.64, -0.04], k: 1 }).add(BX(w - 0.06, 0.5, 1.5), '#8d989d', { p: [0, 0.27, -0.86] });
		for (let i = 1; i < 6; i++) K.add(BX(0.02, 0.56, 0.02), '#7d888d', { p: [(i / 6 - 0.5) * w, 0.31, -0.012] });
		// Ice, lumpy, rising away from the street. H gives its height where z is how far back it is.
		const H = (z) => 0.72 + z * 0.5, ice = new T.PlaneGeometry(w - 0.06, 1.42, 17, 9).rotateX(-Math.PI / 2), P = ice.attributes.position;
		for (let i = 0; i < P.count; i++) P.setY(i, H(0.71 - P.getZ(i)) + (rnd(i) - 0.5) * 0.075);
		const lumps = ice.toNonIndexed();
		lumps.computeVertexNormals();
		K.add(lumps, '#ffffff', { p: [0, 0, -0.84] });
		[-1, 1].forEach((s) => K.add(faces([[[s * w / 2, 0.1, -0.08], [s * w / 2, 0.1, -1.6], [s * w / 2, 1.52, -1.6], [s * w / 2, 0.8, -0.08]]]), '#aab4b8'));
		for (let i = 0; i < w / 0.13; i++) for (let k = 0; k < 3; k++) K.add(cone(0.06, 0.17, 4), ['#3f8f3c', '#5cae48', '#357a34'][(i + k) % 3], { p: [-w / 2 + 0.06 + i * 0.13 + (k - 2) * 0.02, 0.74 + (k % 2) * 0.03, -0.14 + (k % 3) * 0.035], r: lean(Math.sin(i * 2 + k * 2.4) * 0.8, 0.7, 0.5 + Math.cos(k * 2.4 + i) * 0.6) });
		const on = (x, z, up = 0) => [x, H(z) + up, -z - 0.13];
		// from the left: salmon side by side, two rows deep
		for (let i = 0; i < 4; i++) fish(...on(-w / 2 + 0.42 + (i % 2) * 0.05, 0.22 + i * 0.3, 0.07), 0.28, 1, i % 2 ? '#8a9dad' : '#6f8596');
		for (let i = 0; i < 3; i++) fish(...on(-w / 2 + 1.12, 0.42 + i * 0.34, 0.07), 0.28, 0.8, ['#c96a55', '#7f93a3', '#d0745c'][i]);
		// king crab in a round pan in the middle, prawns behind it
		K.add(CY(0.36, 0.3, 0.16, 14, true), '#3a4043', { p: on(0.12, 0.24, 0.06) }).add(new T.CircleGeometry(0.34, 14).rotateX(-Math.PI / 2), '#eef7fa', { p: on(0.12, 0.24, 0.1) });
		kingcrab(...on(0.12, 0.24, 0.1), 11);
		for (let i = 0; i < 34; i++) K.add(pip, i % 3 ? '#f59a78' : '#f7b79a', { p: on(-0.14 + (i % 7) * 0.09 + rnd(i) * 0.03, 0.78 + ((i / 7) | 0) * 0.1, 0.03 + rnd(i + 3) * 0.03), r: [0, i, 0], s: [0.05, 0.026, 0.024] });
		// crabs in rows on the right, oysters and clams before them
		for (let r = 0; r < 3; r++) for (let i = 0; i < 3; i++) crab(...on(0.74 + i * 0.29, 0.55 + r * 0.29, 0.07), 0, 1, ['#cf7238', '#b96a3c', '#d9803f'][(r + i) % 3]);
		for (let i = 0; i < 18; i++) K.add(pip, ['#8f8a82', '#c9c2b4', '#6f7475'][i % 3], { p: on(0.62 + (i % 6) * 0.15 + rnd(i) * 0.04, 0.1 + ((i / 6) | 0) * 0.11, 0.025), r: [0.3, i * 2, 0.2], s: [0.062, 0.022, 0.045] });
		[['SALMON', '18.99', -w / 2 + 0.4, 1.34, 0.2], ['TROUT', '6.99', -w / 2 + 1.12, 1.4, 0.2], ['KING CRAB', '54.50', -0.32, 0.5, 0.26], ['SHRIMP', '22.50', 0.14, 1.36, 0.2], ['CRABS', '19.99', 1.02, 1.42, 0.24], ['OYSTERS', '12.99', 1.36, 0.36, 0.14]].forEach(([n, c, x, z, stick], i) => card(n, c, ...on(x, z), { edge: 1, stick, w: 0.36, turn: (i % 2 ? -1 : 1) * 0.12 }));
	};

	// ── coffee ──────────────────────────────────────────────────────────────
	/** A paper bag of beans with a folded top and a dark label. */
	const bag = (x, y, z, c = '#c99e66', s = 1, a = 0) => put(x, y, z, a, () => K.add(BX(0.16 * s, 0.24 * s, 0.1 * s), c, { p: [0, 0.12 * s, 0] }).add(BX(0.16 * s, 0.05 * s, 0.04 * s), c, { p: [0, 0.262 * s, 0] }).add(new T.PlaneGeometry(0.11 * s, 0.1 * s), '#4a2c22', { p: [0, 0.12 * s, 0.05 * s + 0.02] }).add(new T.PlaneGeometry(0.07 * s, 0.025 * s), '#f4efe4', { p: [0, 0.13 * s, 0.05 * s + 0.04] }));
	/** A white cup with its handle, and coffee in it. */
	const cup = (x, y, z, h = 0.16, c = '#f7f4ec') => K.add(CY(h * 0.42, h * 0.32, h, 9, true), c, { p: [x, y + h / 2, z] }).add(new T.CircleGeometry(h * 0.38, 9).rotateX(-Math.PI / 2), '#4a2a18', { p: [x, y + h * 0.88, z] }).add(new T.TorusGeometry(h * 0.24, h * 0.055, 3, 5, Math.PI), c, { p: [x + h * 0.38, y + h * 0.52, z], r: [0, 0, -Math.PI / 2] });
	/** A tall basket on iron legs, heaped with bags of beans. */
	const basket = (x, y, z) => {
		K.add(CY(0.3, 0.22, 0.42, 12, true), '#c49a5e', { p: [x, y + 0.42, z], m: 9 }).add(new T.TorusGeometry(0.3, 0.028, 4, 12).rotateX(Math.PI / 2), '#a87c42', { p: [x, y + 0.63, z] }).add(new T.TorusGeometry(0.262, 0.02, 3, 12).rotateX(Math.PI / 2), '#a87c42', { p: [x, y + 0.42, z] }).add(new T.CircleGeometry(0.28, 12).rotateX(-Math.PI / 2), '#8a6238', { p: [x, y + 0.56, z] });
		for (let i = 0; i < 4; i++) { const a = i * 1.57 + 0.78; K.add(BX(0.02, 0.28, 0.02), '#2c2a28', { p: [x + Math.sin(a) * 0.2, y + 0.13, z + Math.cos(a) * 0.2], r: [-Math.cos(a) * 0.12, 0, Math.sin(a) * 0.12] }); }
		for (let i = 0; i < 6; i++) { const a = i * 1.05; bag(x + Math.sin(a) * 0.16, y + 0.52, z + Math.cos(a) * 0.14, ['#c99e66', '#efe6d2', '#c99e66', '#6b3a2a'][i % 4], 0.8, a * 0.5); }
	};

	// ── Rachel ──────────────────────────────────────────────────────────────
	/**
	 * Rachel, the piggy bank: a bronze sow the size of life, long back, head low, snout up, ears over her eyes, and the
	 * slot for coins on her shoulders. Worn bright where hands and children rub her. She looks to +x.
	 */
	const rachel = () => {
		const b = '#8d6c36', dark = '#785a2f', ink = '#3f2c18';
		K.add(loft([[-0.82, 0.66, 0, 0, 0], [-0.8, 0.65, 0, 0.11, 0.1], [-0.72, 0.63, 0, 0.225, 0.2], [-0.56, 0.605, 0, 0.3, 0.265], [-0.3, 0.59, 0, 0.325, 0.295], [0, 0.595, 0, 0.33, 0.3], [0.24, 0.62, 0, 0.315, 0.28], [0.4, 0.64, 0, 0.28, 0.245], [0.52, 0.645, 0, 0.245, 0.215], [0.63, 0.625, 0, 0.21, 0.195], [0.73, 0.595, 0, 0.15, 0.15], [0.81, 0.585, 0, 0.105, 0.112], [0.89, 0.6, 0, 0.082, 0.092], [0.945, 0.618, 0, 0.09, 0.1], [0.965, 0.622, 0, 0.074, 0.084], [0.966, 0.622, 0, 0, 0]], 14), b, { k: 1 });
		// legs, thick at the top, narrow above the cloven hoof
		const shank = LA([[0, 0], [0.066, 0], [0.058, 0.07], [0.042, 0.1], [0.044, 0.2], [0.07, 0.3], [0.115, 0.42], [0.1, 0.52], [0, 0.58]], 8);
		[-1, 1].forEach((s) => {
			K.add(shank, dark, { p: [0.33, 0, s * 0.15], r: [0, 0, -0.05], k: 1 }).add(shank, dark, { p: [-0.55, 0, s * 0.145], r: [0, 0, 0.1], s: [1.15, 1, 1], k: 1 });
			[0.33, -0.55].forEach((x) => K.add(BX(0.05, 0.07, 0.012), ink, { p: [x + 0.047, 0.035, s * 0.15] }));
			// ears: broad flaps that fall forward
			const along = new T.Vector3(0.42, -0.72, s * 0.5).normalize(), out = new T.Vector3(0.45, 0.4, s).normalize(), M = K.base.clone();
			out.addScaledVector(along, -out.dot(along)).normalize();
			K.base.multiply(new T.Matrix4().makeBasis(along, out, new T.Vector3().crossVectors(along, out)).setPosition(0.48, 0.875, s * 0.125));
			K.add(loft([[-0.03, 0, 0, 0, 0], [-0.01, 0.01, 0, 0.018, 0.07], [0.09, 0.03, 0, 0.02, 0.115], [0.19, 0.025, 0, 0.014, 0.085], [0.29, -0.01, 0, 0, 0]], 7), '#a07c40', { k: 1 });
			K.base.copy(M);
			K.add(SP(0.02, 6, 4), ink, { p: [0.68, 0.7, s * 0.148] }).add(TUBE([[0.65, 0.725, s * 0.165], [0.69, 0.735, s * 0.155], [0.72, 0.71, s * 0.135]], 0.011, 5, 4), b, { k: 1 });
			K.add(SP(1, 6, 3), ink, { p: [0.963, 0.635, s * 0.034], s: [0.01, 0.022, 0.015] });
			K.add(TUBE([[0.93, 0.555, s * 0.06], [0.84, 0.522, s * 0.108], [0.74, 0.535, s * 0.146], [0.69, 0.565, s * 0.17]], 0.008, 8, 3), ink);
			for (let i = 0; i < 5; i++) K.add(cone(0.018, 0.045, 5), b, { p: [-0.36 + i * 0.13, 0.27, s * 0.075], r: [Math.PI, 0, 0] });
		});
		K.add(TUBE([[-0.81, 0.76, 0], [-0.87, 0.78, 0.03], [-0.88, 0.71, 0.05], [-0.83, 0.68, 0.02], [-0.86, 0.63, -0.02]], 0.014, 12, 5), b, { k: 1 });
		// the box for coins on her shoulders, its slot open
		K.add(BX(0.15, 0.05, 0.1), '#b08d48', { p: [0.27, 0.945, 0], r: [0, 0, -0.06], k: 1 }).add(BX(0.1, 0.012, 0.022), '#17110a', { p: [0.27, 0.973, 0], r: [0, 0, -0.06] });
	};

	return { trim, small, words, price, card, lamp, goods, produce, ristra, florist, planter, fishmonger, bag, cup, basket, rachel };
}
