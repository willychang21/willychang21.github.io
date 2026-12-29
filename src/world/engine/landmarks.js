// What makes each city itself: its landmarks, built at toy size but true to the real ones.
import * as T from 'three';
import { rnd } from './terrain.js';
import { SIGNS, SIZE } from './signs.js';
import { STROKES } from './strokes.js';

export function landmarks(K, at, B, solids, signs) {
	const { BX, CY, SP, LA, TUBE, EX, O, win, lantern } = B,
		TAU = Math.PI * 2;
	/** Lays a sign from signs.webp in the place being built. `glow` lights it by itself. */
	const sign = (name, w, h, p, r = [0, 0, 0], glow = 0) => {
		const [x, y, a, b] = SIGNS[name],
			g = new T.PlaneGeometry(w, h),
			U = g.attributes.uv;
		for (let i = 0; i < 4; i++) U.setXY(i, (x + U.getX(i) * a) / SIZE[0], 1 - (y + (1 - U.getY(i)) * b) / SIZE[1]);
		signs.base.copy(K.base);
		signs.add(g, '#ffffff', { p, r, m: glow });
	};
	/** A character cut out of a board `t` thick and `size` tall, its strokes as they are written. `fat` adds to their weight. */
	const letter = (c, size, t, color, p, { fat = 16, wide = 1, r = [0, 0, 0] } = {}) => {
		STROKES[c].forEach((d) => {
			const s = new T.Shape(),
				n = d.match(/[MLQCZ]|-?\d+/g);
			for (let i = 0; i < n.length; ) {
				const k = n[i++],
					v = () => +n[i++];
				if (k === 'M') s.moveTo(v(), v());
				else if (k === 'L') s.lineTo(v(), v());
				else if (k === 'Q') s.quadraticCurveTo(v(), v(), v(), v());
				else if (k === 'C') s.bezierCurveTo(v(), v(), v(), v(), v(), v());
			}
			const q = size / 1024;
			K.add(new T.ExtrudeGeometry(s, { depth: t / q - 2 * 8, bevelEnabled: true, bevelSize: fat, bevelThickness: 8, bevelSegments: 1, curveSegments: 5 }).translate(-512, -388, -t / q / 2), color, { p, r, s: [q * wide, q, q] });
		});
	};
	const turned = (a, f) => {
		const M = K.base.clone();
		K.base.multiply(new T.Matrix4().makeRotationY(a));
		f();
		K.base.copy(M);
	};
	/** A surface over a grid of (u, v) from 0 to 1. */
	const sheet = (nu, nv, f) => {
		const g = new T.PlaneGeometry(1, 1, nu, nv),
			P = g.attributes.position;
		for (let i = 0; i < P.count; i++) P.setXYZ(i, ...f(P.getX(i) + 0.5, 0.5 - P.getY(i)));
		g.computeVertexNormals();
		return g;
	};
	const steps = (w, n, z, rise = 0.2, run = 0.42, c = '#cfc8bb') => {
		for (let i = 0; i < n; i++) K.add(BX(w, rise * (n - i) + 0.6, run), c, { p: [0, (rise * (n - i)) / 2 - 0.3, z + run * (i + 0.5)], m: 5 });
	};

	// ── Taipei ──────────────────────────────────────────────────────────────
	/** Fu Jen's Chung Mei Auditorium: a low white shell whose edge opens in arches, over a ring of windows and a leaning stone wall, with three red doors. */
	const zhongmei = (x, z, ry) => {
		const y = at(x, z) - 0.1,
			white = '#f7f6f1',
			stone = '#a39b8d';
		O(x, y, z, ry);
		// a low round hall: a rubble wall that leans outwards, a ring of windows, a white ring beam, and a
		// shallow shell that opens in an arch between every two of its ribs
		const ARCHES = 44,
			roof = (a, t) => {
				const r = 11.75 - t * 8.3;
				return [Math.sin(a) * r, 6.12 + 2.35 * t + Math.sqrt(Math.max(0, 1 - (2 * (((a / TAU) * ARCHES) % 1) - 1) ** 2)) * 0.82 * (1 - t) ** 1.6, Math.cos(a) * r];
			};
		K.add(CY(12.5, 12.6, 1.5, 72), '#a59d8f', { p: [0, 0.6, 0], m: 5 })
			.add(CY(12.75, 12.75, 0.22, 72), '#e9e5da', { p: [0, 1.46, 0] })
			.add(CY(11.05, 10.45, 2.95, 72), stone, { p: [0, 3, 0], m: 5 })
			.add(CY(10.9, 10.9, 1.2, 72), '#22323b', { p: [0, 5.05, 0] })
			.add(CY(11.7, 11.55, 0.56, 72), white, { p: [0, 5.84, 0] })
			.add(sheet(ARCHES * 8, 14, (u, v) => roof(u * TAU, v)), white)
			.add(CY(3.5, 3.6, 1, 48), '#e4e1d8', { p: [0, 8.65, 0] })
			.add(CY(3.95, 3.85, 0.24, 48), white, { p: [0, 9.2, 0] })
			.add(LA([[0, 0.55], [2, 0.36], [3.9, 0], [0, 0]], 48), '#f1efe8', { p: [0, 9.3, 0] })
			.add(CY(0.03, 0.05, 1.1, 6), '#8b9296', { p: [0, 10.3, 0] });
		for (let i = 0; i < ARCHES; i++) turned((i / ARCHES) * TAU, () => {
			// a rib over the shell, the lamp at its foot, a pier and two panes
			K.add(TUBE([[0, 6.16, 11.74], [0, 7.3, 7.6], [0, 8.46, 3.5]], 0.055, 5, 5), white).add(CY(0.07, 0.09, 0.24, 8), '#2a2d2f', { p: [0, 6.3, 11.72] });
			K.add(new T.CircleGeometry(1, 14, 0, Math.PI), '#1c2429', { p: [Math.sin(TAU / ARCHES / 2) * 11.2, 6.1, Math.cos(TAU / ARCHES / 2) * 11.2], r: [0, TAU / ARCHES / 2, 0], s: [0.82, 0.88, 1] });
			K.add(BX(0.3, 1.1, 0.3), '#b4ac9c', { p: [0, 5.02, 10.96], m: 5 });
			[-0.4, 0.4].forEach((q) => K.add(BX(0.66, 0.86, 0.04), '#58788a', { p: [0.78 + q * 0.85, 5.12, 10.93], r: [0, 0.07, 0], m: 4 }));
			if (i % 2) K.add(BX(0.3, 0.42, 0.06), '#2c3c46', { p: [0, 8.75, 3.56] });
		});
		// panels of white tile pierced with round holes, let into the stone
		for (let i = 0; i < 12; i++) if (i) turned((i / 12) * TAU + (i < 6 ? 0.13 : -0.13) * +(i === 1 || i === 11), () => {
			K.add(BX(2.7, 2.6, 0.24), white, { p: [0, 2.95, 10.72], r: [0.2, 0, 0] });
			for (let u = 0; u < 9; u++) for (let v = 0; v < 9; v++) K.add(new T.CircleGeometry(0.088, 9), '#28363e', { p: [-1.16 + u * 0.29, 1.85 + v * 0.275, 10.63 + v * 0.0555], r: [0.2, 0, 0] });
		});
		// the rail round the terrace, left open at the stairs
		for (let i = 4; i < 45; i++) turned((i / 48) * TAU, () => K.add(CY(0.035, 0.035, 0.85, 6), '#59636a', { p: [0, 1.95, 12.5] }));
		[1.95, 2.36].forEach((h) => K.add(TUBE(Array.from({ length: 61 }, (_, i) => { const a = (4 / 48 + (i / 60) * (40 / 48)) * TAU; return [Math.sin(a) * 12.5, h, Math.cos(a) * 12.5]; }), 0.035, 160, 5), '#59636a'));
		// the front: a flat stone wall with three red doors, under a thin canopy level with the foot of the windows
		const door = (r, h) => new T.ExtrudeGeometry(new T.Shape().moveTo(-r, 0).lineTo(r, 0).lineTo(r, h).absarc(0, h, r, 0, Math.PI, false).lineTo(-r, 0), { depth: 0.14, bevelEnabled: false, curveSegments: 20 });
		K.add(BX(11.6, 2.95, 1.9), stone, { p: [0, 3, 10.45], m: 5 })
			.add(BX(12.8, 0.18, 2.9), '#dedad0', { p: [0, 4.56, 11.7] })
			.add(BX(9.4, 0.12, 2.3), '#b9b3a7', { p: [0, 4.42, 11.6] });
		[-3.7, 0, 3.7].forEach((q, i) => {
			const r = i === 1 ? 1.12 : 0.98,
				h = i === 1 ? 1.55 : 1.38;
			K.add(door(r + 0.1, h), '#7d766b', { p: [q, 1.56, 11.34] }).add(door(r, h), i === 1 ? '#3a464e' : '#d11f1f', { p: [q, 1.56, 11.38] });
			if (i === 1) K.add(BX(2 * r, h, 0.1), '#d11f1f', { p: [q, 1.56 + h / 2, 11.54] }).add(BX(0.06, r, 0.06), '#8f1212', { p: [q, 1.56 + h + r / 2, 11.54] }).add(BX(2 * r, 0.09, 0.08), '#8f1212', { p: [q, 1.56 + h, 11.58] });
			K.add(BX(0.05, h + (i === 1 ? 0 : r), 0.04), '#8f1212', { p: [q, 1.56 + (h + (i === 1 ? 0 : r)) / 2, i === 1 ? 11.6 : 11.53] });
			[-0.16, 0.16].forEach((e) => K.add(BX(0.05, 0.34, 0.06), '#d2a24c', { p: [q + e, 2.55, i === 1 ? 11.61 : 11.55], k: 1 }));
		});
		// blocks of concrete along the canopy
		[[-5.9, 0.4], [-1.9, 0.5], [2, 0.8], [4.95, 0.5], [5.7, 0.5]].forEach(([q, e]) => K.add(BX(e, 0.62, 0.5), '#bdb7a9', { p: [q, 4.96, 12.4] }));
		// The name stands on the canopy as three red letters on iron legs, in front of the windows, and reads
		// from the right. It is Chiang Kai-shek's own hand, after photographs of 1970 and of today.
		[['中', 3.7, 0.94], ['美', 0.1, 1.12], ['堂', -3.9, 1.04]].forEach(([c, q, wide]) => {
			letter(c, 1.5, 0.14, '#e3241d', [q, 5.72, 12.72], { fat: 15, wide });
			[-0.27, -0.09, 0.09, 0.27].forEach((e) => K.add(BX(0.035, 0.95, 0.035), '#d5d8d6', { p: [q + e, 5.08, 12.62], k: 1 }));
		});
		[[-5.05, 0.26], [4.75, 0.08]].forEach(([q, e]) => K.add(BX(e, 0.95, 0.08), '#c4211c', { p: [q, 5.72, 12.72] }).add(BX(e, 0.18, 0.09), '#f2efe6', { p: [q, 5.2, 12.72] }).add(BX(0.035, 0.6, 0.035), '#d5d8d6', { p: [q, 4.9, 12.68], k: 1 }));
		steps(13, 8, 11.5);
		// the crest on its slab, on the right of the stairs
		const tilt = Math.atan2(1.6, 3.4);
		K.add(BX(3.5, 0.3, 4), '#8d9096', { p: [3.4, 0.98, 13.35], r: [tilt, 0, 0] });
		sign('fju', 2.9, 2.9, [3.4, 1.17, 13.42], [tilt - Math.PI / 2, 0, 0]);
		[-1, 1].forEach((s) => K.add(BX(0.3, 1.5, 4.2), white, { p: [s * 6.7, 1, 13.4], r: [tilt, 0, 0] }));
		// the name of the university, on a wall by the path
		K.add(BX(6.4, 1.9, 0.5), '#7c4a3a', { p: [-9.6, 0.85, 17], r: [0, 0.3, 0], m: 5 }).add(BX(6.8, 0.2, 0.8), '#d8cfbf', { p: [-9.6, 1.85, 17], r: [0, 0.3, 0] });
		sign('fujen', 4.8, 1.6, [-9.52, 0.95, 17.27], [0, 0.3, 0]);
		K.base.identity();
		solids.round(x, z, 12.75, y - 3, y + 1.55);
		solids.round(x, z, 11.1, y - 3, y + 6.2);
		solids.round(x, z, 11.8, y + 5.4, y + 7);
		solids.round(x, z, 8, y + 5.4, y + 7.7);
		solids.round(x, z, 4.1, y + 5, y + 9.8);
		solids.box(x, z, ry, 11.6, 2, y - 3, y + 4.6, 0, 10.45);
		solids.box(x, z, ry, 12.8, 2.9, y + 4.3, y + 4.66, 0, 11.7);
		solids.box(x, z, ry, 10.6, 0.5, y + 4.5, y + 6.5, -0.2, 12.7);
		solids.box(x, z, ry, 13.6, 3.6, y - 3, y + 1.9, 0, 13.4);
		solids.box(x, z, ry + 0.3, 6.8, 0.8, y - 3, y + 2, -9.6 * Math.cos(0.3) - 17 * Math.sin(0.3), 17 * Math.cos(0.3) - 9.6 * Math.sin(0.3));
	};
	// ── Seattle ─────────────────────────────────────────────────────────────
	/** Pike Place Market: the long green-roofed arcade with its red neon and clock on the roof. */
	const market = (x, z, ry) => {
		const y = at(x, z) - 0.1,
			w = 17,
			d = 7,
			green = '#2f6b57',
			iron = '#3c4148';
		O(x, y, z, ry);
		K.add(BX(w + 0.4, 2, d + 0.4), '#a9a196', { p: [0, -0.8, 0], m: 5 })
			.add(BX(w, 5, d - 1.6), '#ece2cd', { p: [0, 2.6, -0.8], m: 1 })
			.add(BX(w - 0.6, 2.4, 0.08), '#ffe0a0', { p: [0, 1.6, d / 2 - 1.58], m: 6 })
			.add(BX(w + 0.5, 0.5, d + 0.7), green, { p: [0, 5.25, 0], m: 7 })
			.add(BX(w + 0.9, 0.14, 2.6), green, { p: [0, 3.35, d / 2 + 0.2], r: [0.3, 0, 0], m: 9 });
		for (let i = 0; i < 8; i++) {
			const q = -w / 2 + 0.3 + (i * (w - 0.6)) / 7;
			K.add(CY(0.13, 0.16, 5, 12), green, { p: [q, 2.5, d / 2 - 0.3] }).add(BX(0.5, 0.2, 0.5), '#ece2cd', { p: [q, 4.9, d / 2 - 0.3] });
			if (i < 7) win(q + 1.17, 4.15, d / 2 - 1.6, 0, green, null, 0, 1.3, 0.8);
		}
		// the stalls: flowers, fruit, and fish on ice
		for (let i = 0; i < 6; i++) {
			const q = -w / 2 + 1.7 + i * 2.72;
			K.add(BX(2.3, 0.8, 1.2), '#9a6a45', { p: [q, 0.6, d / 2 - 0.7], m: 7 }).add(BX(2.2, 0.12, 1.3), i % 3 === 2 ? '#e8f5fb' : '#6f4a31', { p: [q, 1.08, d / 2 - 0.62], r: [0.18, 0, 0] });
			for (let k = 0; k < 14; k++) {
				const a = q - 0.9 + (k % 7) * 0.3,
					b = d / 2 - 0.9 + ((k / 7) | 0) * 0.5;
				if (i % 3 === 2) K.add(SP(0.17, 8, 6), k % 2 ? '#f0836a' : '#9fb2bf', { p: [a, 1.2, b], s: [0.55, 0.45, 1.5], k: 1 });
				else K.add(SP(0.17, 8, 6), (i % 3 ? ['#e2543f', '#f2a63c', '#8fbf4f', '#f7d14c'] : ['#f2695c', '#d88be0', '#fff3ea', '#ffd35e'])[k % 4], { p: [a, 1.26 + rnd(k + i) * 0.1, b] });
			}
		}
		for (let i = 0; i < 6; i++) lantern(-w / 2 + 1.7 + i * 2.72, 2.75, d / 2 + 0.5, '#ffe6a8', 0.9);
		// the sign on its iron frame
		for (let i = 0; i < 7; i++) K.add(BX(0.1, 4.6, 0.1), iron, { p: [-4.6 + i * 1.85, 7.8, 2] }).add(BX(0.1, 3.4, 0.1), iron, { p: [-4.6 + i * 1.85, 7, 1], r: [0.62, 0, 0] });
		[5.7, 7.8, 10].forEach((h) => K.add(BX(11.4, 0.1, 0.1), iron, { p: [0.95, h, 2] }));
		sign('market', 10.4, 3.9, [1.6, 7.9, 2.12], [0, 0, 0], 6);
		K.add(CY(1.75, 1.75, 0.4, 40), '#c8281e', { p: [-6, 8, 2], r: [Math.PI / 2, 0, 0], k: 1 }).add(new T.TorusGeometry(1.7, 0.1, 8, 48), '#ff5a3c', { p: [-6, 8, 2.22], m: 6 });
		sign('clock', 3, 3, [-6, 8, 2.24], [0, 0, 0], 6);
		K.add(BX(0.3, 3, 0.3), iron, { p: [-6, 6.4, 1.9] });
		sign('fish', 9, 0.98, [0, 5.27, d / 2 + 0.37], [0, 0, 0], 6);
		K.base.identity();
		solids.box(x, z, ry, w + 0.9, d + 1.8, y - 3, y + 5.6, 0, 0.6);
		solids.box(x, z, ry, 15.6, 2, y + 5, y + 10.4, -0.4, 1.7);
	};
	/** A coffee shop in the manner of the first Starbucks: brown sign, green door, wide windows. */
	const coffee = (x, z, ry) => {
		const y = at(x, z) - 0.1,
			w = 7.4,
			d = 6,
			frame = '#3a2a20';
		O(x, y, z, ry);
		K.add(BX(w + 0.3, 2, d + 0.3), '#a9a196', { p: [0, -0.8, 0], m: 5 })
			.add(BX(w, 6.6, d), '#b0654a', { p: [0, 3.4, 0], m: 5 })
			.add(BX(w + 0.04, 3, 0.3), frame, { p: [0, 1.7, d / 2], m: 7 })
			.add(BX(w + 0.5, 0.35, d + 0.5), '#ece2cd', { p: [0, 6.8, 0] });
		[-2.5, 2.5].forEach((q) =>
			K.add(BX(1.9, 1.9, 0.1), '#ffd993', { p: [q, 1.85, d / 2 + 0.16], m: 6 })
				.add(BX(0.08, 1.9, 0.14), frame, { p: [q, 1.85, d / 2 + 0.18] })
				.add(BX(1.9, 0.08, 0.14), frame, { p: [q, 2.35, d / 2 + 0.18] })
		);
		K.add(BX(1.3, 2.5, 0.12), '#1f7a55', { p: [0, 1.4, d / 2 + 0.17], m: 7 }).add(BX(0.8, 1.1, 0.06), '#ffe3a8', { p: [0, 1.85, d / 2 + 0.24], m: 6 }).add(SP(0.07, 8, 6), '#e9c46a', {
			p: [0.48, 1.35, d / 2 + 0.28],
			k: 1
		});
		sign('starbucks', 7, 1.09, [0, 3.72, d / 2 + 0.17]);
		[-2.4, 0, 2.4].forEach((q) => win(q, 5.4, d / 2, 0, '#ece2cd', null, 1, 1.1, 1.3));
		[-1, 1].forEach((s) => win((s * w) / 2, 5.4, 0, (s * Math.PI) / 2, '#ece2cd', null, 0, 1.1, 1.3));
		// the cup on the roof
		K.add(CY(1.05, 0.78, 2.5, 32), '#fbf9f3', { p: [0, 8.3, 0.6] })
			.add(CY(1.0, 0.89, 1, 32), '#a9764b', { p: [0, 8.35, 0.6], s: [1.03, 1, 1.03], m: 7 })
			.add(CY(1.12, 1.16, 0.2, 32), '#2c3038', { p: [0, 9.62, 0.6] })
			.add(CY(0.95, 1.08, 0.2, 32), '#2c3038', { p: [0, 9.8, 0.6] });
		// a table outside
		K.add(CY(0.55, 0.55, 0.07, 20), '#1f7a55', { p: [2.7, 0.95, d / 2 + 1.6] }).add(CY(0.05, 0.05, 0.95, 8), '#3c4148', { p: [2.7, 0.45, d / 2 + 1.6] });
		K.add(CY(0.1, 0.08, 0.2, 12), '#ffffff', { p: [2.6, 1.08, d / 2 + 1.6] }).add(new T.ConeGeometry(1.5, 0.7, 8), '#1f7a55', { p: [2.7, 2.7, d / 2 + 1.6], m: 9 });
		K.add(CY(0.04, 0.04, 1.9, 6), '#e9ecec', { p: [2.7, 1.8, d / 2 + 1.6] });
		K.base.identity();
		solids.box(x, z, ry, w + 0.5, d + 0.9, y - 3, y + 7, 0, 0.2);
		solids.box(x, z, ry, 2.3, 2.3, y + 6, y + 10, 0, 0.6);
		solids.box(x, z, ry, 1.2, 1.2, y - 2, y + 1.1, 2.7, d / 2 + 1.6);
		solids.box(x, z, ry, 2.6, 2.6, y + 2.3, y + 3.1, 2.7, d / 2 + 1.6, true);
	};
	const wheel = (x, z, ry) => {
		const y = Math.max(at(x, z), 0.6),
			r = 9,
			c = '#f3f6f7';
		O(x, y, z, ry);
		K.add(BX(12, 1.2, 6.5), '#9a7656', { p: [0, 0.2, 0], m: 7 });
		[-1, 1].forEach((s) => {
			K.add(new T.TorusGeometry(r, 0.16, 8, 72), c, { p: [0, 11, s * 0.8] }).add(new T.TorusGeometry(r * 0.72, 0.08, 6, 60), c, { p: [0, 11, s * 0.8] });
			[-1, 1].forEach((e) => K.add(TUBE([[0, 11, s * 1.1], [e * 2.5, 5.8, s * 1.7], [e * 4.8, 0.6, s * 2.3]], 0.24, 8, 8), c));
			for (let i = 0; i < 20; i++) {
				const a = (i / 20) * TAU;
				K.add(BX(0.07, r, 0.07), c, { p: [Math.sin(a) * r * 0.5, 11 + Math.cos(a) * r * 0.5, s * 0.8], r: [0, 0, -a] });
			}
		});
		K.add(CY(0.7, 0.7, 2.8, 20), '#2f7fb5', { p: [0, 11, 0], r: [Math.PI / 2, 0, 0], k: 1 });
		for (let i = 0; i < 20; i++) {
			const a = ((i + 0.5) / 20) * TAU,
				X = Math.sin(a) * r,
				Y = 11 + Math.cos(a) * r;
			K.add(SP(0.68, 14, 10), '#9fdcf2', { p: [X, Y - 0.75, 0], s: [1, 0.95, 1.1], m: 4 }).add(CY(0.6, 0.45, 0.35, 14), c, { p: [X, Y - 1.3, 0] }).add(BX(0.09, 0.09, 1.7), c, { p: [X, Y, 0] });
		}
		K.base.identity();
		solids.box(x, z, ry, 12.4, 7, y - 6, y + 1);
		solids.box(x, z, ry, 20, 3, y + 0.9, y + 20.7);
	};
	/** A Washington State ferry on the strait. */
	const ferry = (x, z, ry) => {
		const w = '#f6f8f6',
			g = '#1d7a5c';
		O(x, 0, z, ry);
		const hull = (s) => [[-11, -1.7], [-9, -2.8], [9, -2.8], [11, -1.7], [11, 1.7], [9, 2.8], [-9, 2.8], [-11, 1.7]].map(([a, b]) => [a * s, b * s]);
		const deck = (s, h, y, c, m = 0) => K.add(EX(hull(s), h), c, { p: [0, y + h / 2, 0], r: [-Math.PI / 2, 0, 0], m });
		deck(1, 1.9, -0.8, w);
		deck(1.01, 0.45, 0.5, g);
		deck(0.94, 1.3, 1.1, '#5d7484', 8);
		deck(1, 0.25, 2.3, w);
		deck(0.8, 1.2, 2.5, '#5d7484', 8);
		deck(0.86, 0.22, 3.7, w);
		[-1, 1].forEach((s) => K.add(BX(1.8, 1.1, 2.4), w, { p: [s * 6.2, 4.4, 0] }).add(BX(1.84, 0.5, 2.44), '#3f6f8e', { p: [s * 6.2, 4.5, 0], m: 4 }));
		[-1, 1].forEach((s) => K.add(CY(0.55, 0.6, 2.2, 16), g, { p: [0, 5, s * 1.1] }).add(CY(0.57, 0.57, 0.4, 16), '#22282e', { p: [0, 6, s * 1.1] }));
		K.base.identity();
		solids.box(x, z, ry, 22.4, 5.8, -9, 6.3);
	};

	// ── Champaign ───────────────────────────────────────────────────────────
	/** Foellinger Auditorium at the end of the Main Quad: a brick drum, a copper dome and a limestone front. */
	const foellinger = (x, z, ry) => {
		const y = at(x, z) - 0.1,
			brick = '#b3563f',
			lime = '#eee3cc',
			copper = '#6faa97';
		O(x, y, z, ry);
		K.add(CY(10, 10.4, 2, 56), '#b9afa1', { p: [0, 0, 0], m: 5 })
			.add(CY(9.4, 9.4, 7.4, 56), brick, { p: [0, 4.5, 0], m: 10 })
			.add(CY(9.9, 9.7, 0.7, 56), lime, { p: [0, 8.2, 0] })
			.add(CY(8.7, 8.9, 1.4, 56), brick, { p: [0, 9.1, 0], m: 10 })
			.add(CY(9, 9, 0.35, 56), lime, { p: [0, 9.9, 0] })
			.add(LA([[8.8, 10], [8.5, 11.1], [7.5, 12.8], [5.7, 14.3], [3.4, 15.3], [1.5, 15.7], [1.4, 15.7]], 64), copper)
			.add(CY(1.4, 1.5, 0.8, 24), lime, { p: [0, 16, 0] })
			.add(SP(0.62, 16, 12), '#e9c46a', { p: [0, 17.1, 0], s: [1, 1.35, 1], k: 1 });
		for (let i = 0; i < 24; i++) {
			const a = (i / 24) * TAU;
			K.add(TUBE([[8.84, 10.1], [7.55, 12.85], [5.74, 14.36], [1.5, 15.8]].map(([r, h]) => [Math.sin(a) * r, h, Math.cos(a) * r]), 0.07, 14, 5), '#5a9583');
		}
		for (let i = 0; i < 18; i++) {
			const a = (i / 18) * TAU + 0.17;
			if (Math.cos(a) > 0.72) continue;
			turned(a, () => {
				K.add(BX(1.3, 3, 0.2), '#3f6f8e', { p: [0, 4, 9.4], m: 4 })
					.add(new T.TorusGeometry(0.7, 0.13, 8, 18, Math.PI), lime, { p: [0, 5.5, 9.46] })
					.add(BX(0.1, 3, 0.26), lime, { p: [0, 4, 9.44] })
					.add(BX(0.6, 6.4, 0.24), brick, { p: [1.65, 4.6, 9.4], r: [0, 0.17, 0], m: 10 });
			});
		}
		// the front, on the Quad
		K.add(BX(13, 7.6, 4), brick, { p: [0, 4.4, 8.4], m: 10 })
			.add(BX(8.6, 7.6, 1), lime, { p: [0, 4.4, 10.2] })
			.add(BX(13.6, 0.6, 5.2), lime, { p: [0, 8.4, 8.8] })
			.add(BX(9.6, 0.9, 3), lime, { p: [0, 7.5, 11] })
			.add(EX([[-5.1, 0], [5.1, 0], [0, 2]], 3.2, 0.06), lime, { p: [0, 8.7, 11] });
		sign('foellinger', 7.2, 1.2, [0, 7.5, 12.53]);
		[-4, -1.45, 1.45, 4].forEach((q) =>
			K.add(CY(0.36, 0.43, 5.6, 18), '#fffaf0', { p: [q, 4.2, 11.9] })
				.add(BX(1.05, 0.34, 1.05), lime, { p: [q, 6.95, 11.9] })
				.add(BX(1.05, 0.4, 1.05), lime, { p: [q, 1.2, 11.9] })
		);
		[-2.7, 0, 2.7].forEach((q) =>
			K.add(BX(1.5, 3, 0.2), '#7d4c34', { p: [q, 2.6, 10.75], m: 7 })
				.add(CY(0.75, 0.75, 0.2, 24), '#ffe3a8', { p: [q, 4.1, 10.7], r: [Math.PI / 2, 0, 0], m: 6 })
				.add(new T.TorusGeometry(0.8, 0.1, 8, 20, Math.PI), '#fffaf0', { p: [q, 4.1, 10.86] })
		);
		K.add(BX(11, 1.6, 3.2), '#d8cfbf', { p: [0, 0.2, 11.2], m: 5 });
		steps(11, 5, 12.8);
		K.base.identity();
		solids.round(x, z, 10.2, y - 3, y + 10);
		solids.round(x, z, 8.6, y + 9, y + 13);
		solids.round(x, z, 5.6, y + 12, y + 18);
		solids.box(x, z, ry, 13.7, 9, y - 3, y + 8.8, 0, 8.3);
		solids.box(x, z, ry, 10.4, 3.6, y + 8, y + 10.8, 0, 11);
		solids.box(x, z, ry, 11.2, 2.3, y - 3, y + 1.1, 0, 13.8);
	};
	/** Altgeld Hall: pink sandstone, round arches, and the bell tower. */
	const altgeld = (x, z, ry) => {
		const y = at(x, z) - 0.1,
			pink = '#d3a28e',
			pale = '#ead0c0',
			red = '#a94d3c';
		O(x, y, z, ry);
		K.add(BX(15.4, 2, 9.4), '#a99a90', { p: [1.5, -0.4, 0], m: 5 })
			.add(BX(15, 6.4, 9), pink, { p: [1.5, 3.6, 0], m: 5 })
			.add(BX(15.4, 0.36, 9.4), pale, { p: [1.5, 6.9, 0] })
			.add(EX([[-4.5, 0], [4.5, 0], [0, 3.6]], 14.8), pink, { p: [1.5, 7, 0], r: [0, Math.PI / 2, 0], m: 5 });
		const a = Math.atan2(3.6, 4.5);
		[-1, 1].forEach((s) => K.add(BX(15.8, 0.24, 6.3), red, { p: [1.5, 8.78, s * 2.4], r: [s * a, 0, 0], m: 3 }));
		for (let i = 0; i < 4; i++) {
			const q = -0.4 + i * 2.4;
			K.add(BX(1.3, 2.4, 0.16), '#3f6f8e', { p: [q, 4.2, 4.5], m: 4 }).add(new T.TorusGeometry(0.78, 0.2, 8, 20, Math.PI), pale, { p: [q, 5.4, 4.52] }).add(BX(0.12, 2.6, 0.24), pale, { p: [q, 4.2, 4.52] });
		}
		// the tower
		K.add(BX(5.6, 17, 5.6), pink, { p: [-6.2, 8, 2.6], m: 5 });
		[5, 11.6, 16.4].forEach((h) => K.add(BX(6, 0.36, 6), pale, { p: [-6.2, h, 2.6] }));
		[[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([p, q]) =>
			K.add(CY(0.55, 0.6, 17.4, 14), pink, { p: [-6.2 + p * 2.75, 8.2, 2.6 + q * 2.75], m: 5 }).add(new T.ConeGeometry(0.75, 1.8, 14), red, { p: [-6.2 + p * 2.75, 17.8, 2.6 + q * 2.75] })
		);
		for (let i = 0; i < 4; i++) {
			const M = K.base.clone();
			K.base.multiply(new T.Matrix4().makeRotationY((i * Math.PI) / 2).setPosition(-6.2, 0, 2.6));
			[-1.2, 0, 1.2].forEach((q) =>
				K.add(BX(0.8, 2.9, 0.2), '#3b2f35', { p: [q, 13.6, 2.8] })
					.add(CY(0.4, 0.4, 0.2, 18), '#3b2f35', { p: [q, 15.05, 2.8], r: [Math.PI / 2, 0, 0] })
					.add(new T.TorusGeometry(0.48, 0.12, 8, 18, Math.PI), pale, { p: [q, 15.05, 2.88] })
			);
			[-0.8, 0.8].forEach((q) => K.add(BX(0.6, 2.2, 0.16), '#3f6f8e', { p: [q, 8.4, 2.8], m: 4 }).add(new T.TorusGeometry(0.36, 0.1, 8, 16, Math.PI), pale, { p: [q, 9.5, 2.86] }));
			K.base.copy(M);
		}
		K.add(SP(0.8, 18, 12), '#e9c46a', { p: [-6.2, 14.6, 2.6], k: 1 }).add(new T.ConeGeometry(4.3, 6.4, 4, 1), red, { p: [-6.2, 19.8, 2.6], r: [0, Math.PI / 4, 0], m: 3 }).add(SP(0.22, 10, 8), '#e9c46a', { p: [-6.2, 23.1, 2.6], k: 1 });
		// the arched way in
		K.add(BX(2.4, 2.8, 0.2), '#5b3a2a', { p: [-6.2, 2, 5.42], m: 7 })
			.add(CY(1.2, 1.2, 0.2, 24), '#5b3a2a', { p: [-6.2, 3.4, 5.42], r: [Math.PI / 2, 0, 0] })
			.add(new T.TorusGeometry(1.45, 0.3, 10, 26, Math.PI), pale, { p: [-6.2, 3.4, 5.5] })
			.add(new T.TorusGeometry(1.95, 0.2, 10, 26, Math.PI), pink, { p: [-6.2, 3.4, 5.5] });
		K.base.identity();
		solids.box(x, z, ry, 15.8, 10, y - 3, y + 7.2, 1.5, 0);
		solids.box(x, z, ry, 15.8, 5, y + 7, y + 10.8, 1.5, 0);
		solids.box(x, z, ry, 6.9, 7, y - 3, y + 19, -6.2, 2.6);
		solids.box(x, z, ry, 4, 4, y + 18, y + 23.3, -6.2, 2.6);
	};
	/** Alma Mater: a robed figure with her arms open, Learning and Labor behind her. */
	const alma = (x, z, ry) => {
		const y = at(x, z) - 0.1,
			br = '#96714a',
			dk = '#7a5a3b';
		O(x, y, z, ry);
		const robe = (px, pz, h, w) =>
			K.add(LA([[w, 0], [w * 0.92, h * 0.12], [w * 0.68, h * 0.45], [w * 0.5, h * 0.64], [w * 0.62, h * 0.78], [w * 0.5, h * 0.9], [w * 0.17, h * 0.95], [0.01, h * 0.96]], 22), br, { p: [px, 2, pz], k: 1 });
		const head = (px, py, pz, r) =>
			K.add(SP(r, 18, 14), br, { p: [px, py, pz], s: [0.9, 1.1, 0.95], k: 1 })
				.add(SP(r * 1.08, 14, 10), dk, { p: [px, py + r * 0.22, pz - r * 0.22], k: 1 })
				.add(SP(r * 0.45, 10, 8), dk, { p: [px, py + r * 0.3, pz - r * 1.2], k: 1 })
				// brow, eyes, nose, lips and chin, and the hair parted over the forehead
				.add(BX(r * 0.3, r * 0.42, r * 0.3), br, { p: [px, py - r * 0.05, pz + r * 0.92], r: [0.2, 0, 0], k: 1 })
				.add(SP(r * 0.24, 8, 6), br, { p: [px, py - r * 0.62, pz + r * 0.68], k: 1 })
				.add(BX(r * 0.42, r * 0.09, r * 0.2), dk, { p: [px, py - r * 0.38, pz + r * 0.86], k: 1 })
				.add(BX(r * 0.36, r * 0.1, r * 0.2), dk, { p: [px - r * 0.36, py + r * 0.14, pz + r * 0.8], r: [0, -0.3, 0], k: 1 })
				.add(BX(r * 0.36, r * 0.1, r * 0.2), dk, { p: [px + r * 0.36, py + r * 0.14, pz + r * 0.8], r: [0, 0.3, 0], k: 1 })
				.add(CY(r * 0.3, r * 0.36, r * 1.2, 10), br, { p: [px, py - r * 1.3, pz - r * 0.1], k: 1 })
				.add(TUBE([[px - r * 0.95, py, pz + r * 0.2], [px - r * 0.6, py + r * 0.66, pz + r * 0.62], [px, py + r * 0.86, pz + r * 0.68], [px + r * 0.6, py + r * 0.66, pz + r * 0.62], [px + r * 0.95, py, pz + r * 0.2]], r * 0.2, 16, 7), dk, { k: 1 });
		K.add(BX(5.4, 0.5, 3.8), '#c4bcae', { p: [0, 0.1, 0], m: 5 })
			.add(BX(4.6, 1.7, 3), '#b3aca3', { p: [0, 1.1, 0], m: 5 })
			.add(BX(4.9, 0.2, 3.3), '#d2cabb', { p: [0, 1.95, 0] });
		sign('alma', 2.6, 0.43, [0, 1.2, 1.52]);
		robe(0, 0.35, 3.3, 0.95);
		for (let i = 0; i < 11; i++) {
			const a = -1.4 + i * 0.28;
			K.add(TUBE([[Math.sin(a) * 0.9, 2.05, 0.35 + Math.cos(a) * 0.9], [Math.sin(a) * 0.66, 3.3, 0.35 + Math.cos(a) * 0.66], [Math.sin(a) * 0.5, 4.1, 0.35 + Math.cos(a) * 0.5]], 0.055, 8, 5), dk, { k: 1 });
		}
		head(0, 5.45, 0.4, 0.36);
		[-1, 1].forEach((s) => {
			K.add(TUBE([[s * 0.45, 4.75, 0.35], [s * 1.15, 4.62, 0.6], [s * 2.1, 5.0, 0.85]], 0.14, 12, 9), br, { k: 1 })
				.add(SP(0.15, 10, 8), br, { p: [s * 2.18, 5.04, 0.88], s: [1.2, 0.6, 1], k: 1 })
				.add(TUBE([[s * 2.2, 5.05, 0.96], [s * 2.36, 5.1, 1], [s * 2.48, 5.06, 1.02]], 0.045, 6, 5), br, { k: 1 })
				.add(TUBE([[s * 2.22, 5.05, 0.88], [s * 2.4, 5.11, 0.9], [s * 2.54, 5.08, 0.9]], 0.045, 6, 5), br, { k: 1 })
				.add(TUBE([[s * 2.2, 5.05, 0.8], [s * 2.37, 5.1, 0.8], [s * 2.49, 5.07, 0.79]], 0.045, 6, 5), br, { k: 1 })
				.add(TUBE([[s * 2.1, 5.06, 0.96], [s * 2.16, 5.18, 1.04], [s * 2.24, 5.24, 1.06]], 0.045, 6, 5), br, { k: 1 })
				// the sleeves hang from her arms
				.add(EX([[0, 0.05], [0.5, 0], [0.95, 0.12], [0.93, -0.3], [0.72, -0.85], [0.42, -0.78], [0.12, -0.45]], 0.12, 0.05), br, { p: [s * 0.6, 4.62, 0.5], r: [0, s > 0 ? -0.24 : Math.PI + 0.24, 0], k: 1 });
			robe(s * 1.25, -0.75, 2.9, 0.6);
			head(s * 1.25, 5.05, -0.7, 0.32);
		});
		K.add(TUBE([[0.85, 4.35, -0.6], [0, 4.1, -0.45], [-0.85, 4.35, -0.6]], 0.13, 12, 8), br, { k: 1 });
		// the folds of the other two robes, and the throne behind all three
		[-1, 1].forEach((s) => {
			for (let i = 0; i < 8; i++) {
				const a = -1.3 + i * 0.37;
				K.add(TUBE([[s * 1.25 + Math.sin(a) * 0.57, 2.05, -0.75 + Math.cos(a) * 0.57], [s * 1.25 + Math.sin(a) * 0.42, 3.2, -0.75 + Math.cos(a) * 0.42], [s * 1.25 + Math.sin(a) * 0.32, 3.8, -0.75 + Math.cos(a) * 0.32]], 0.045, 8, 5), dk, { k: 1 });
			}
			K.add(BX(0.34, 3.2, 0.5), dk, { p: [s * 0.86, 3.6, -1.15], k: 1 }).add(SP(0.24, 12, 9), br, { p: [s * 0.86, 5.3, -1.15], k: 1 });
		});
		K.add(BX(1.9, 3, 0.3), dk, { p: [0, 3.5, -1.15], k: 1 }).add(CY(0.95, 0.95, 0.3, 24), dk, { p: [0, 5, -1.15], r: [Math.PI / 2, 0, 0], k: 1 }).add(new T.TorusGeometry(0.8, 0.07, 6, 24, Math.PI), br, { p: [0, 5, -0.98], k: 1 });
		K.base.identity();
		solids.box(x, z, ry, 5.4, 3.8, y - 2, y + 2);
		solids.box(x, z, ry, 4.2, 3, y + 1, y + 6);
	};
	/** The orange Block I, as tall as a person and a half, on a plinth. */
	const blockI = (x, z, ry) => {
		const y = at(x, z) - 0.1;
		O(x, y, z, ry);
		const I = (m) => {
			const a = 1.15 + m,
				b = 0.52 + m,
				h = 1.75 + m,
				t = 0.95 - m;
			return [[-a, -h], [a, -h], [a, -t], [b, -t], [b, t], [a, t], [a, h], [-a, h], [-a, t], [-b, t], [-b, -t], [-a, -t]];
		};
		// a dark blue body with a thin line of white and the orange letter set into both of its faces, on a dark blue base
		K.add(BX(4.6, 0.5, 2.3), '#c4bcae', { p: [0, 0.12, 0], m: 5 })
			.add(BX(4, 0.95, 1.6), '#13294b', { p: [0, 0.72, 0], k: 1 })
			.add(BX(4.04, 0.07, 1.64), '#ff5f05', { p: [0, 1.17, 0] })
			.add(EX(I(0.3), 1.05), '#13294b', { p: [0, 3.22, 0], k: 1 })
			.add(EX(I(0.13), 1.09), '#ffffff', { p: [0, 3.22, 0] })
			.add(EX(I(0.07), 1.13), '#ff5f05', { p: [0, 3.22, 0], k: 1 });
		[0, Math.PI].forEach((a) => sign('illinois', 3.2, 0.64, [0, 0.76, Math.cos(a) * 0.82], [0, a, 0]));
		K.base.identity();
		solids.box(x, z, ry, 4.6, 2.3, y - 2, y + 0.4);
		solids.box(x, z, ry, 4.1, 1.7, y - 2, y + 1.22);
		solids.box(x, z, ry, 3, 1.15, y, y + 5.3);
	};
	/** A lamp post on the Quad with an orange and a navy banner. */
	const banner = (x, z, ry) => {
		const y = at(x, z);
		O(x, y, z, ry);
		K.add(CY(0.16, 0.24, 0.5, 8), '#8f8a84', { p: [0, 0.1, 0], m: 5 }).add(CY(0.07, 0.09, 4.6, 10), '#2c3440', { p: [0, 2.3, 0] }).add(SP(0.3, 14, 10), '#ffe3a8', { p: [0, 4.85, 0], m: 6 });
		[['#ff5f05', '#13294b', 1], ['#13294b', '#ff5f05', -1]].forEach(([c, i, s]) => {
			K.add(BX(0.85, 0.05, 0.05), '#2c3440', { p: [s * 0.45, 4.15, 0] }).add(BX(0.75, 1.75, 0.04), c, { p: [s * 0.5, 3.24, 0] });
			K.add(BX(0.14, 0.62, 0.07), i, { p: [s * 0.5, 3.35, 0] }).add(BX(0.36, 0.14, 0.07), i, { p: [s * 0.5, 3.66, 0] }).add(BX(0.36, 0.14, 0.07), i, { p: [s * 0.5, 3.04, 0] });
		});
		K.base.identity();
		solids.round(x, z, 0.28, y - 1, y + 5.1, true);
	};

	// ── San Jose ────────────────────────────────────────────────────────────
	/** TikTok's office: glass floors between white slabs, the logo on the tower and a big one out front. */
	const tiktok = (x, z, ry) => {
		const y = at(x, z) - 0.1,
			slab = '#f4f5f3',
			gl = '#3b7690',
			ink = '#15171c';
		O(x, y, z, ry);
		K.add(BX(25, 1.4, 13), '#c9c3b7', { p: [0, 0, 0], m: 5 });
		for (let i = 0; i < 5; i++) {
			const h = 0.7 + i * 2.9;
			K.add(BX(22.4, 2.6, 10), gl, { p: [0, h + 1.3, 0], m: 8 }).add(BX(23.6, 0.34, 11.2), slab, { p: [0, h + 2.75, 0] });
			for (let k = 0; k < 14; k++) K.add(BX(0.1, 2.6, 0.5), slab, { p: [-10.8 + k * 1.66, h + 1.3, 5.2] }).add(BX(0.1, 2.6, 0.5), slab, { p: [-10.8 + k * 1.66, h + 1.3, -5.2] });
		}
		K.add(BX(7.6, 18.4, 11.8), ink, { p: [-5.2, 9.7, 0.4] })
			.add(BX(8, 0.3, 12.2), '#2b2f38', { p: [-5.2, 18.95, 0.4] })
			.add(BX(0.16, 18, 0.1), '#25f4ee', { p: [-8.8, 9.7, 6.34], m: 6 })
			.add(BX(0.16, 18, 0.1), '#fe2c55', { p: [-1.6, 9.7, 6.34], m: 6 });
		// the note, with its cyan and red edges
		sign('tiktok', 5.4, 5.4, [-5.2, 14.6, 6.36], [0, 0, 0], 6);
		sign('tiktokName', 6.4, 2.24, [-5.2, 10.4, 6.36], [0, 0, 0], 6);
		K.add(BX(13.4, 2.2, 0.4), ink, { p: [5, 16.6, 4.6] });
		sign('tiktokName', 6, 2.1, [5, 16.62, 4.82], [0, 0, 0], 6);
		// the way in
		K.add(BX(5, 2.8, 0.2), '#ffe3a8', { p: [-5.2, 2.1, 6.36], m: 6 }).add(BX(6.6, 0.3, 3), slab, { p: [-5.2, 3.7, 7.6] });
		[-1, 1].forEach((s) => K.add(CY(0.1, 0.1, 3.2, 10), '#8c9298', { p: [-5.2 + s * 2.9, 2.1, 8.8] }).add(BX(0.08, 2.8, 0.26), ink, { p: [-5.2 + s * 0.05, 2.1, 6.4] }));
		// the cube out front
		K.add(BX(3.4, 0.5, 3.4), '#c9c3b7', { p: [4.6, 0.55, 10.4], m: 5 })
			.add(BX(2.7, 2.7, 2.7), ink, { p: [4.6, 2.2, 10.4] })
			.add(BX(2.78, 0.1, 2.78), '#25f4ee', { p: [4.6, 0.86, 10.4], m: 6 })
			.add(BX(2.78, 0.1, 2.78), '#fe2c55', { p: [4.6, 3.56, 10.4], m: 6 });
		for (let i = 0; i < 4; i++) {
			const a = (i * Math.PI) / 2;
			sign('tiktok', 2.5, 2.5, [4.6 + Math.sin(a) * 1.37, 2.2, 10.4 + Math.cos(a) * 1.37], [0, a, 0], 6);
		}
		for (let i = 0; i < 6; i++) K.add(BX(2.6, 0.5, 0.9), '#d8d3c7', { p: [-11 + i * 3.6, 0.7, 7.4], m: 5 }).add(SP(0.62, 10, 7), i % 2 ? '#5f9d45' : '#77b552', { p: [-11 + i * 3.6, 1.15, 7.4], s: [1.8, 0.8, 0.8] });
		K.base.identity();
		solids.box(x, z, ry, 25, 13, y - 3, y + 0.75);
		solids.box(x, z, ry, 23.8, 11.6, y - 3, y + 15.4);
		solids.box(x, z, ry, 13.6, 0.9, y + 15, y + 17.9, 5, 4.6);
		solids.box(x, z, ry, 8.2, 12.6, y - 3, y + 19.3, -5.2, 0.4);
		solids.box(x, z, ry, 6.8, 3.4, y - 3, y + 4, -5.2, 7.7);
		solids.box(x, z, ry, 3.4, 3.4, y - 3, y + 3.8, 4.6, 10.4);
		solids.box(x, z, ry, 21.5, 1.6, y - 3, y + 1.8, -2, 7.4);
	};
	/** Apple Park: a ring of curved glass with white canopies, and an orchard inside. */
	const ring = (x, z) => {
		const y = at(x, z) - 0.1,
			white = '#f7f8f7';
		O(x, y, z);
		K.add(CY(13.6, 13.9, 1, 96), '#c9c3b7', { p: [0, 0, 0], m: 5 });
		for (let i = 0; i < 4; i++) {
			const h = 0.5 + i * 1.5;
			K.add(CY(12.6, 12.6, 1.3, 96, true), '#4a8199', { p: [0, h + 0.65, 0], m: 4 })
				.add(CY(9, 9, 1.3, 80, true), '#4a8199', { p: [0, h + 0.65, 0], m: 4 })
				.add(LA([[8.4, h + 1.38], [8.6, h + 1.26], [13, h + 1.26], [13.4, h + 1.38], [13, h + 1.5], [8.6, h + 1.5], [8.4, h + 1.38]], 96), white);
		}
		K.add(LA([[8.7, 6.5], [9.4, 6.75], [12.2, 6.75], [12.9, 6.5]], 96), '#3c4a58', { m: 0 });
		for (let i = 0; i < 48; i++) {
			const a = (i / 48) * TAU;
			K.add(BX(0.05, 0.06, 3), '#7f8d9a', { p: [Math.sin(a) * 10.8, 6.78, Math.cos(a) * 10.8], r: [0, a, 0] });
		}
		K.add(CY(8.6, 8.6, 0.3, 64), '#86b856', { p: [0, 0.5, 0] }).add(CY(2, 2, 0.1, 40), '#6fc3dc', { p: [4.4, 0.68, 3.4], m: 4 });
		// the rainbow over the stage
		['#61bb46', '#fdb827', '#f5821f', '#e03a3e', '#963d97', '#009ddc'].forEach((c, i) => K.add(new T.TorusGeometry(6.9 - i * 0.42, 0.2, 10, 48, Math.PI), c, { p: [-1, 0.6, 0], r: [0, -0.4, 0] }));
		for (let i = 0; i < 9; i++) {
			const a = i * 2.4,
				r = 3.4 + rnd(i) * 3.4;
			K.add(CY(0.1, 0.16, 1.6, 7), '#8a634e', { p: [Math.sin(a) * r, 1.3, Math.cos(a) * r] }).add(SP(0.95 + rnd(i + 4) * 0.3, 12, 9), i % 3 ? '#5f9d45' : '#e79ab0', { p: [Math.sin(a) * r, 2.6, Math.cos(a) * r], s: [1, 0.85, 1] });
		}
		K.base.identity();
		solids.round(x, z, 13.9, y - 3, y + 7.9);
	};
	return { zhongmei, market, coffee, wheel, ferry, foellinger, altgeld, alma, blockI, banner, tiktok, ring, sign, letter };
}
