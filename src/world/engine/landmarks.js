// What makes each city itself: its landmarks, built at toy size but true to the real ones.
import * as T from 'three';
import { capitals } from './capitals.js';
import { rnd } from './terrain.js';
import { SIGNS, SIZE } from './signs.js';
import { STROKES } from './strokes.js';

export function landmarks(K, at, B, solids, signs) {
	const { BX, CY, SP, LA, TUBE, EX, O, lantern, put, faces, bar, V } = B,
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
	/** A flat window: a frame, its glass and its bars, on a wall that faces +z here. */
	const sash = (x, y, z, w, h, frame, cols = 2, rows = 2, glass = '#46616f') => {
		K.add(BX(w + 0.16, h + 0.16, 0.07), frame, { p: [x, y, z] }).add(BX(w, h, 0.05), glass, { p: [x, y, z + 0.03], m: 4 });
		for (let i = 1; i < cols; i++) K.add(BX(0.05, h, 0.05), frame, { p: [x + (i / cols - 0.5) * w, y, z + 0.05] });
		for (let i = 1; i < rows; i++) K.add(BX(w, 0.05, 0.05), frame, { p: [x, y + (i / rows - 0.5) * h, z + 0.05] });
	};
	/** A trough of flowers w long, spilling over its edge. */
	const flowers = (x, y, z, w, seed = 0) => {
		K.add(BX(w, 0.24, 0.34), '#4d6b4b', { p: [x, y, z] });
		for (let i = 0; i < w / 0.2; i++) {
			const q = x - w / 2 + 0.1 + i * 0.2, r = rnd(i + seed);
			K.add(SP(0.15 + r * 0.06, 6, 4), ['#4f8a45', '#6da04a', '#3f7a44'][i % 3], { p: [q, y + 0.16 + r * 0.1, z + (rnd(i + 9) - 0.3) * 0.2] });
			K.add(SP(0.09, 5, 3), ['#c93f86', '#e46aa6', '#f0d65c', '#8d55b8', '#f4efe6'][(i * 7 + seed) % 5], { p: [q + 0.06, y + 0.24 + r * 0.14 - (i % 3) * 0.16, z + 0.17] });
		}
	};
	/**
	 * Pike Place Market where Pike Street meets it: the neon letters and the clock on their iron frame, the arcade that
	 * bends away on the left under its white fascia and flowers, the FARMERS MARKET board on the right, the two old
	 * hotels behind, and on the back the windows that look out over the water.
	 */
	const market = (x, z, ry) => {
		const y = at(x, z) - 0.1,
			green = '#27493f',
			cream = '#e9e6da',
			iron = '#262b2f',
			red = '#d4202e',
			beige = '#cfc4a6',
			roof = '#7d9a83';
		O(x, y, z, ry);
		K.add(BX(19.4, 1.6, 14), '#9a6455', { p: [0, -0.62, 0.4], m: 10 });
		/** A stretch of the arcade w long: posts, dark hall, stalls and lamps, its front at z = 0 here. */
		const arcade = (w, n, first) => {
			K.add(BX(w, 4.2, 0.2), '#3b332b', { p: [0, 2.2, -2.2] }).add(BX(w, 0.14, 2.4), '#c9b48a', { p: [0, 3.95, -1.1], m: 7 }).add(BX(w, 1.2, 0.08), '#ffd694', { p: [0, 2.4, -2.08], m: 6 }).add(BX(w, 0.12, 2.6), '#8d5243', { p: [0, 0.22, -0.95], m: 10 });
			for (let i = 0; i <= n; i++) {
				const q = -w / 2 + 0.16 + (i * (w - 0.32)) / n;
				K.add(CY(0.1, 0.13, 3.7, 8), green, { p: [q, 2, -0.12] }).add(CY(0.24, 0.12, 0.3, 8), '#c9a64e', { p: [q, 3.7, -0.12] }).add(BX(0.36, 0.3, 0.36), green, { p: [q, 0.32, -0.12] });
			}
			const s = (w - 0.32) / n;
			for (let i = 0; i < n; i++) {
				const q = -w / 2 + 0.16 + (i + 0.5) * s, kind = (i + first) % 3;
				lantern(q, 3.25, -0.5, '#fff0c4', 0.8);
				// a stall on trestles, its goods sloping to the street: fish on ice, flowers, fruit
				K.add(BX(s - 0.5, 0.7, 1), kind === 0 ? '#dfe5e6' : '#7d5a40', { p: [q, 0.6, -0.9], m: kind ? 7 : 0 }).add(BX(s - 0.4, 0.1, 1.2), kind === 0 ? '#eef8fb' : '#5b4433', { p: [q, 1.06, -0.85], r: [0.25, 0, 0] });
				for (let k = 0; k < 15; k++) {
					const a = q + ((k % 5) / 4 - 0.5) * (s - 0.9), row = (k / 5) | 0, b = -1.25 + row * 0.4, h = 1.24 - row * 0.1;
					if (kind === 0) K.add(SP(0.15, 6, 4), k % 3 ? '#ef8a6c' : '#93a8b5', { p: [a, h, b], s: [0.6, 0.45, 1.6], k: 1 });
					else if (kind === 1) K.add(new T.ConeGeometry(0.2, 0.5, 6), '#f4ede0', { p: [a, h + 0.12, b], r: [Math.PI + 0.25, 0, 0] }).add(SP(0.2, 6, 4), ['#e35a7a', '#f3c443', '#b471c9', '#f0885a'][(k * 3) % 4], { p: [a, h + 0.42, b + 0.05], s: [1, 0.7, 1] });
					else K.add(SP(0.17, 6, 4), ['#d8402f', '#f0a233', '#86b84a', '#f3d14a'][(k + ((k / 5) | 0)) % 4], { p: [a, h + 0.06, b] });
				}
				if (kind !== 1) K.add(BX(0.5, 0.34, 0.03), '#fffdf4', { p: [q, 1.62, -1.5] }).add(BX(0.34, 0.05, 0.03), red, { p: [q, 1.66, -1.48] });
			}
		};
		/** The white fascia with its row of studs, flowers on top. */
		const fascia = (w, seed) => {
			K.add(BX(w, 0.56, 0.24), cream, { p: [0, 4.1, 0.05] }).add(BX(w, 0.1, 0.42), '#f6f4ea', { p: [0, 4.42, 0.1] }).add(BX(w, 0.08, 0.32), '#f6f4ea', { p: [0, 3.82, 0.07] }).add(BX(w, 0.14, 2.7), roof, { p: [0, 4.36, -1.2] });
			for (let i = 0; i < w / 0.44; i++) K.add(CY(0.05, 0.05, 0.05, 6), '#6b675c', { p: [-w / 2 + 0.24 + i * 0.44, 4.1, 0.19], r: [Math.PI / 2, 0, 0] });
			flowers(0, 4.58, 0.02, w - 0.5, seed);
		};
		const Z = 3.6, // the front of the arcade
			bend = 0.34, // how far its left wing turns towards the street
			wing = (f) => put(-3.4, 0, Z, 0, () => put(0, 0, 0, bend, () => put(-3, 0, 0, 0, f)));
		wing(() => { arcade(6, 3, 0); fascia(6.05, 3); });
		put(-0.95, 0, Z, 0, () => { arcade(4.9, 2, 1); fascia(4.9, 40); });
		// the hall behind the wing's end, so that the bend is closed
		wing(() => K.add(BX(0.2, 4.3, 2.5), beige, { p: [-3, 2.2, -1.15], m: 1 }));
		// ── the FARMERS MARKET board between two green piers with red heads ──
		put(5.2, 0, Z, 0, () => arcade(7.4, 3, 2));
		K.add(BX(7.5, 0.16, 3), roof, { p: [5.2, 5.2, Z - 1.3] }).add(BX(7.3, 1.36, 0.2), green, { p: [5.2, 4.5, Z + 0.1] }).add(BX(6.7, 1.04, 0.08), '#dcd9cf', { p: [5.2, 4.48, Z + 0.22] });
		[1.55, 8.85].forEach((q) => K.add(BX(0.46, 5.2, 0.5), green, { p: [q, 2.6, Z + 0.1] }).add(BX(0.52, 0.8, 0.56), '#8f2230', { p: [q, 4.86, Z + 0.1] }).add(BX(0.6, 0.12, 0.64), green, { p: [q, 5.3, Z + 0.1] }).add(BX(0.24, 0.24, 0.06), '#d8c98f', { p: [q, 4.9, Z + 0.4] }));
		for (let i = 0; i < 28; i++) K.add(BX(0.05, 0.14, 0.05), '#3f6f63', { p: [1.8 + i * 0.252, 5.32, Z + 0.12] });
		K.add(BX(7, 0.05, 0.06), '#3f6f63', { p: [5.2, 5.4, Z + 0.12] });
		put(5.2, 4.48, Z + 0.3, 0, () => K.add(capitals('FARMERS MARKET', 0.66, { fat: 0.17, deep: 0.08, gap: 0.21 }), red).add(capitals('FARMERS MARKET', 0.66, { fat: 0.05, deep: 0.04, gap: 0.21 }), '#ff7a58', { p: [0, 0, 0.06], m: 6 }));
		// ── the great sign: three rows of red letters on an iron frame, the clock at the end of the middle one ──
		put(0, 0, Z - 1.7, 0, () => {
			const x0 = -5.2, x1 = 1.2, xs = [x0, -3.6, -2, -0.4, x1];
			xs.forEach((q, i) => {
				bar([q, 4.3, 0], [q, 9.55, 0], i % 2 ? 0.07 : 0.13, iron);
				if (i % 2 === 0) { bar([q, 4.3, -1.3], [q, 9.4, -0.06], 0.1, iron); for (let k = 0; k < 4; k++) bar([q, 5 + k * 1.1, 0], [q, 5.6 + k * 1.1, -0.95 + k * 0.25], 0.05, iron); }
			});
			[4.98, 6.4, 6.52, 7.98, 8.1, 9.5].forEach((h) => K.add(BX(x1 - x0 + 0.5, 0.06, 0.06), iron, { p: [(x0 + x1) / 2, h, 0] }));
			for (let i = 0; i < 4; i++) [4.98, 6.52, 8.1].forEach((h) => bar([xs[i + (i % 2)], h, -0.03], [xs[i + 1 - (i % 2)], h + 1.42, -0.03], 0.04, iron));
			[['PUBLIC', -2.05, 8.8, 1.2, 0.2], ['MARKET', -3.1, 7.25, 1.27, 0.13], ['CENTER', -2.1, 5.69, 1.2, 0.2]].forEach(([t, q, h, size, gap]) => K.add(capitals(t, size, { fat: 0.17, deep: 0.16, gap }), red, { p: [q, h, 0.16] }).add(capitals(t, size, { fat: 0.045, deep: 0.05, gap }), '#ff8066', { p: [q, h, 0.26], m: 6 }));
			// the clock: white, ringed with a black and white cord, red figures and hands
			put(0.46, 7.25, 0.2, 0, () => {
				K.add(CY(1, 1, 0.24, 40), '#f7f6f0', { p: [0, 0, 0], r: [Math.PI / 2, 0, 0] }).add(CY(0.98, 0.98, 0.06, 40), '#2b2e31', { p: [0, 0, -0.15], r: [Math.PI / 2, 0, 0] });
				for (let i = 0; i < 48; i++) { const a = (i / 48) * TAU; K.add(BX(0.075, 0.09, 0.08), i % 2 ? '#1c1e20' : '#ffffff', { p: [Math.sin(a) * 1.01, Math.cos(a) * 1.01, 0.1], r: [0, 0, -a] }); }
				for (let i = 1; i <= 12; i++) { const a = (i / 12) * TAU; K.add(capitals(String(i), 0.24, { fat: 0.2, deep: 0, gap: 0.28 }), red, { p: [Math.sin(a) * 0.76, Math.cos(a) * 0.76, 0.13] }); }
				[[10.27, 0.46, 0.1], [3.2, 0.66, 0.07]].forEach(([h, l, w]) => { const a = (h / 12) * TAU; K.add(BX(w, l, 0.04), red, { p: [Math.sin(a) * l * 0.42, Math.cos(a) * l * 0.42, 0.17], r: [0, 0, -a] }); });
				K.add(CY(0.09, 0.09, 0.08, 10), red, { p: [0, 0, 0.18], r: [Math.PI / 2, 0, 0] });
			});
		});
		// ── the old hotels behind ──
		/** A stucco block with a cornice, windows on its front and sides. */
		const hotel = (X, w, h, d, zb, wall, trim, f) =>
			put(X, 0, zb + d / 2, 0, () => {
				K.add(BX(w, h, d), wall, { p: [0, h / 2, 0], m: 1 }).add(BX(w + 0.7, 0.16, d + 0.7), trim, { p: [0, h, 0] }).add(BX(w + 0.4, 0.2, d + 0.4), wall, { p: [0, h - 0.2, 0] }).add(BX(w + 0.12, 0.1, d + 0.12), trim, { p: [0, h - 0.95, 0] }).add(BX(w - 0.3, 0.1, d - 0.3), '#c9c6bb', { p: [0, h + 0.1, 0] });
				f(w, h, d);
			});
		const sides = (d, f) => [-1, 1].forEach((s) => turned((s * Math.PI) / 2, () => f(d, s)));
		hotel(5.4, 7, 9, 5.4, -5.4, beige, '#6d7a6b', (w, h, d) => {
			// flat piers, pairs of dark red windows between them, studs in the frieze
			const front = () => {
				[-3.4, -1.15, 1.15, 3.4].forEach((q) => { K.add(BX(0.42, h - 1, 0.1), '#c4b896', { p: [q, h / 2 - 0.5, d / 2 + 0.03], m: 1 }); [-0.1, 0.1].forEach((e) => K.add(CY(0.05, 0.05, 0.05, 6), '#6f6853', { p: [q + e, h - 0.55, d / 2 + 0.02], r: [Math.PI / 2, 0, 0] })); });
				[6.15, 7.5].forEach((v) => [-2.27, 0, 2.27].forEach((q) => { sash(q, v, d / 2 + 0.02, 1.2, 0.92, '#8b2f33', 2, 2); K.add(BX(1.5, 0.08, 0.16), '#c4b896', { p: [q, v - 0.57, d / 2 + 0.05] }); }));
			};
			front();
			sides(d, () => [[6.15], [7.5]].forEach(([v]) => [-1.5, 0.2, 1.8].forEach((q) => sash(q, v, w / 2 + 0.02, 0.8, 0.92, '#8b2f33', 1, 2))));
			turned(Math.PI, () => [6.15, 7.5].forEach((v) => [-2.6, -1.3, 0, 1.3, 2.6].forEach((q) => sash(q, v, d / 2 + 0.02, 0.76, 0.92, '#8b2f33', 1, 2))));
			// the green board on the roof
			K.add(BX(6.7, 0.96, 0.14), '#2f7a63', { p: [0, h + 0.72, d / 2 - 0.1] }).add(BX(6.8, 0.07, 0.2), '#1d4a3e', { p: [0, h + 1.22, d / 2 - 0.1] }).add(BX(6.8, 0.07, 0.2), '#1d4a3e', { p: [0, h + 0.22, d / 2 - 0.1] }).add(capitals('MEET THE PRODUCER', 0.5, { fat: 0.16, deep: 0.05, gap: 0.24 }), '#f7f5ec', { p: [0, h + 0.72, d / 2] });
			[-3, -1, 1, 3].forEach((q) => bar([q, h + 1, d / 2 - 0.2], [q, h + 0.1, d / 2 - 1.1], 0.07, iron));
		});
		hotel(-6.6, 4.4, 8, 4.6, -5.4, '#e3dcc2', '#7f9188', (w, h, d) => {
			// green bays three windows wide with red panels, plain windows beside them
			const bay = (q, a) => put(q, 0, a, 0, () => {
				K.add(new T.CylinderGeometry(0.72, 0.72, 2.7, 6, 1).rotateY(Math.PI / 6), '#7f9188', { p: [0, 6.1, -0.18], s: [1, 1, 0.8] });
				[5.55, 6.85].forEach((v) => { K.add(BX(0.5, 0.78, 0.06), '#50707c', { p: [0, v, 0.32], m: 4 }); [-1, 1].forEach((s) => K.add(BX(0.42, 0.78, 0.05), '#50707c', { p: [s * 0.53, v, 0.06], r: [0, s * 0.95, 0], m: 4 })); });
				K.add(BX(0.46, 0.3, 0.06), '#a5453d', { p: [0, 6.2, 0.33] });
			});
			bay(0.9, d / 2);
			[5.55, 6.85].forEach((v) => [-1.4].forEach((q) => sash(q, v, d / 2 + 0.02, 0.62, 0.9, '#5f7d74', 1, 2)));
			sides(d, () => { bay(0, w / 2); [5.55, 6.85].forEach((v) => [-1.6, 1.6].forEach((q) => sash(q, v, w / 2 + 0.02, 0.6, 0.9, '#5f7d74', 1, 2))); });
			turned(Math.PI, () => { bay(-0.9, d / 2); bay(0.9, d / 2); });
		});
		// ── the low roofs between and behind, and the wall over the water: open below, blue windows above ──
		K.add(BX(17.6, 4.3, 7), beige, { p: [0.1, 2.15, -2], m: 1 }).add(faces([[[-9, 4.3, 1.4], [9, 4.3, 1.4], [9, 5, -1.9], [-9, 5, -1.9]], [[9, 4.3, -5.9], [-9, 4.3, -5.9], [-9, 5, -1.9], [9, 5, -1.9]], [[9, 4.3, 1.4], [9, 4.3, -5.9], [9, 5, -1.9]], [[-9, 4.3, -5.9], [-9, 4.3, 1.4], [-9, 5, -1.9]]]), roof, { m: 7 });
		K.add(BX(18.2, 0.16, 0.4), '#6e8c92', { p: [0, 4.32, -5.75] });
		put(0.1, 0, -5.5, Math.PI, () => {
			K.add(BX(17.6, 1.6, 0.06), '#2a2c2c', { p: [0, 0.8, 0.02] }).add(BX(17.6, 0.22, 0.2), '#d9d8d0', { p: [0, 1.72, 0.06] }).add(BX(17.6, 1, 0.08), '#dbdad2', { p: [0, 2.2, 0.02], m: 1 });
			for (let i = 0; i < 7; i++) {
				const q = -8.65 + i * 2.88;
				K.add(BX(0.3, 4.3, 0.22), '#e6e4db', { p: [q, 2.15, 0.08] });
				if (i < 6) sash(q + 1.44, 3.3, 0.05, 2.1, 1.05, '#4d7f9c', 6, 3, '#3e4f58');
			}
		});
		[-1, 1].forEach((s) => put(0.1 + s * 8.8, 0, -2, (s * Math.PI) / 2, () => [-2, 0.4].forEach((q) => { sash(q, 2.9, 0.02, 1.7, 0.9, cream, 4, 2); K.add(BX(2, 1.5, 0.05), '#4f7d6a', { p: [q, 1, 0.02], m: 7 }); })));
		// Rachel, the bronze piggy bank under the clock
		put(1.1, 0, Z + 1.3, 0.5, () => {
			const b = '#9b7440';
			K.add(BX(1.2, 0.26, 0.8), '#b0aba0', { p: [0, 0.28, 0], m: 5 }).add(SP(0.42, 12, 8), b, { p: [0, 0.95, 0], s: [1.25, 0.95, 0.9], k: 1 }).add(SP(0.27, 10, 7), b, { p: [0.55, 1.05, 0], k: 1 }).add(CY(0.12, 0.13, 0.16, 10), b, { p: [0.84, 1, 0], r: [0, 0, Math.PI / 2], k: 1 });
			[-1, 1].forEach((s) => { K.add(new T.ConeGeometry(0.1, 0.2, 5), b, { p: [0.52, 1.32, s * 0.15], r: [s * 0.3, 0, -0.4], k: 1 }); [-0.3, 0.32].forEach((q) => K.add(CY(0.09, 0.08, 0.34, 7), b, { p: [q, 0.55, s * 0.2], k: 1 })); });
		});
		K.base.identity();
		const c = Math.cos(ry),
			s = Math.sin(ry),
			U = (a, b) => [x + a * c + b * s, z - a * s + b * c],
			S = (w, d, lo, hi, a, b) => solids.box(x, z, ry, w, d, y + lo, y + hi, a, b);
		S(18.3, 9.7, -3, 4.6, 0, -1);
		S(18, 3, 4, 5.05, 0, -1.9);
		S(7.9, 3.2, 3, 5.5, 5.2, 2.4);
		S(7.7, 6.1, 4, 9.2, 5.4, -2.7);
		S(7, 1.4, 9, 10.4, 5.4, -0.4);
		S(5.1, 5.3, 4, 8.2, -6.6, -3.1);
		S(7.8, 1.5, 4, 9.6, -2.1, Z - 2.2);
		const [ax, az] = U(-3.4, Z);
		solids.box(ax, az, ry + bend, 6.2, 2.8, y - 3, y + 5, -3, -1.2);
		const [px, pz] = U(1.1, Z + 1.3);
		solids.round(px, pz, 0.8, y - 1, y + 1.5);
	};
	/**
	 * The first Starbucks, at 1912 Pike Place: one low storey of cream painted brick with a green coping, a canopy hung on
	 * rods, white letters on the panes above it and a green shopfront whose door stands back between two show windows.
	 */
	const coffee = (x, z, ry) => {
		const y = at(x, z) - 0.1,
			w = 8,
			d = 6.4,
			H = 5.7,
			brick = '#e8ddb4',
			green = '#1f5a4a',
			brown = '#3f2420',
			white = '#f8f6ef',
			F = d / 2;
		O(x, y, z, ry);
		K.add(BX(w + 0.4, 1.6, d + 3.6), '#aaa59b', { p: [0, -0.62, 1.4], m: 14 });
		K.add(BX(w, H, d - 1.1), brick, { p: [0, H / 2, -0.55], m: 10 });
		// the front wall: piers, the wall above the canopy
		[-1, 1].forEach((s) => K.add(BX(1, H, 1.1), brick, { p: [s * 3.5, H / 2, F - 0.55], m: 10 }));
		K.add(BX(w, 1.5, 1.1), brick, { p: [0, H - 0.75, F - 0.55], m: 10 }).add(BX(6, 1.2, 0.8), brick, { p: [0, 3.65, F - 0.7], m: 10 });
		K.add(BX(w + 0.2, 0.34, 0.3), green, { p: [0, H + 0.05, F] }).add(BX(0.3, 0.3, d + 0.1), green, { p: [-w / 2, H + 0.05, 0] }).add(BX(0.3, 0.3, d + 0.1), green, { p: [w / 2, H + 0.05, 0] }).add(BX(w, 0.3, 0.3), green, { p: [0, H + 0.05, -F] }).add(BX(w - 0.2, 0.1, d - 0.2), '#dcdad2', { p: [0, H + 0.02, 0] });
		// STARBUCKS on nine dark panes over the canopy
		K.add(BX(6.2, 0.86, 0.1), green, { p: [0, 3.98, F + 0.02] });
		[...'STARBUCKS'].forEach((c, i) => K.add(BX(0.6, 0.66, 0.06), '#8d9ea0', { p: [-2.64 + i * 0.66, 3.99, F + 0.06], m: 4 }).add(capitals(c, 0.52, { fat: 0.26, deep: 0.03, wide: c === 'T' || c === 'S' ? 0.95 : 0.85 }), white, { p: [-2.64 + i * 0.66, 3.98, F + 0.12] }));
		// the canopy: ribbed boards within a green edge, on three rods, with bare bulbs below
		K.add(BX(w, 0.08, 1.9), '#dfe2dc', { p: [0, 3.36, F + 0.95], m: 7 }).add(BX(w + 0.1, 0.28, 0.12), green, { p: [0, 3.4, F + 1.92] });
		[-1, 1].forEach((s) => K.add(BX(0.12, 0.28, 1.95), green, { p: [s * (w / 2), 3.4, F + 0.98] }));
		[-3.4, 0, 3.4].forEach((q) => { bar([q, 5, F], [q, 3.5, F + 1.8], 0.05, '#6c7370'); K.add(SP(0.1, 6, 5), '#6c7370', { p: [q, 5.02, F + 0.02] }); });
		[-3, -1, 1, 3].forEach((q) => K.add(CY(0.06, 0.09, 0.12, 8), '#e9e6dd', { p: [q, 3.24, F + 1.3] }).add(SP(0.09, 8, 6), '#fff0c0', { p: [q, 3.14, F + 1.3], m: 6 }));
		/** The brown roundel of the shop: two rings, the name round the edge and the siren with her two tails, in white. */
		const roundel = (r, c = brown) => {
			K.add(new T.CircleGeometry(r, 32), c).add(new T.RingGeometry(r * 0.9, r * 0.95, 32), white, { p: [0, 0, 0.012] }).add(new T.RingGeometry(r * 0.56, r * 0.6, 28), white, { p: [0, 0, 0.012] });
			const round = (text, a0, step, up) => [...text].forEach((q, i) => { const a = a0 + i * step; if (q !== ' ') K.add(capitals(q, r * 0.2, { fat: 0.2, deep: 0 }), white, { p: [Math.sin(a) * r * 0.75, Math.cos(a) * r * 0.75, 0.014], r: [0, 0, up ? -a : Math.PI - a] }); });
			round('STARBUCKS', -1.02, 0.255, 1);
			round('COFFEE TEA SPICES', Math.PI + 1.44, -0.18, 0);
			const dot = (u, v, s, t = 1) => K.add(new T.CircleGeometry(r * s, 9), white, { p: [u * r, v * r, 0.016], s: [1, t, 1] });
			dot(0, 0.24, 0.1, 1.15);
			dot(0, 0, 0.12, 1.5);
			K.add(new T.ConeGeometry(r * 0.13, r * 0.14, 3), white, { p: [0, r * 0.41, 0.01], s: [1, 1, 0.01] });
			// the tails, up on both sides to her hands, and their fins
			[-1, 1].forEach((s) => [[0.09, -0.22, 0.12], [0.2, -0.3, 0.1], [0.31, -0.2, 0.09], [0.37, -0.04, 0.08], [0.36, 0.12, 0.07], [0.3, 0.26, 0.09], [0.4, 0.27, 0.07], [0.18, 0.06, 0.05]].forEach(([u, v, q]) => dot(s * u, v, q)));
		};
		// the shopfront: two show windows with green panels below, their inner cheeks running back to the door
		K.add(BX(6, 0.16, 1), '#8c857a', { p: [0, 0.2, F - 0.5] });
		[-1, 1].forEach((s) => {
			K.add(BX(2.16, 2.1, 0.06), '#ffdf9f', { p: [s * 1.88, 2.05, F - 0.9], m: 6 }).add(BX(2.16, 0.1, 0.9), '#7a5a3d', { p: [s * 1.88, 0.98, F - 0.5] });
			K.add(BX(2.22, 0.84, 0.12), green, { p: [s * 1.88, 0.56, F - 0.06] });
			[-0.55, 0.55].forEach((q) => K.add(BX(0.92, 0.56, 0.05), '#2a6e5a', { p: [s * 1.88 + q, 0.56, F + 0.01] }));
			[[s * 2.94, 0.12], [s * 0.82, 0.12]].forEach(([q, t]) => K.add(BX(t, 2.94, 0.14), green, { p: [q, 1.62, F - 0.05] }));
			K.add(BX(2.22, 0.14, 0.14), green, { p: [s * 1.88, 3.02, F - 0.05] });
			// the cheek towards the door
			put(s * 0.74, 0, F - 0.45, (s * Math.PI) / 2, () => K.add(BX(0.8, 0.84, 0.1), green, { p: [0, 0.56, 0] }).add(BX(0.8, 0.12, 0.1), green, { p: [0, 3.02, 0] }));
			K.add(BX(0.1, 2.94, 0.1), green, { p: [s * 0.68, 1.62, F - 0.88] });
			// what stands in the window: baskets of coffee, jars, lamps
			[-0.6, 0.1, 0.7].forEach((q, i) => {
				K.add(CY(0.24, 0.17, 0.4, 10), '#c49a5e', { p: [s * 1.88 + q, 1.24, F - 0.5], m: 9 }).add(SP(0.2, 7, 5), i % 2 ? '#7c4a2c' : '#f0ead9', { p: [s * 1.88 + q, 1.48, F - 0.5], s: [1, 0.6, 1] });
				K.add(new T.ConeGeometry(0.17, 0.13, 10), '#f4f2ea', { p: [s * 1.88 + q, 2.72, F - 0.5] }).add(CY(0.012, 0.012, 0.24, 4), '#4a4a48', { p: [s * 1.88 + q, 2.9, F - 0.5] });
			});
			// CAPPUCCINO and CAFFE, LATTE and ESPRESSO along the foot of the glass
			K.add(capitals(s < 0 ? 'CAPPUCCINO - CAFFE' : 'LATTE - ESPRESSO', 0.13, { fat: 0.2, deep: 0, gap: 0.24 }), white, { p: [s * 1.88, 1.16, F - 0.02] });
		});
		put(2.34, 2.42, F - 0.02, 0, () => roundel(0.46, '#4d3a31'));
		// the door stands back, the number 1912 in the light over it
		K.add(BX(1.36, 2.8, 0.06), '#ffd98f', { p: [0, 1.7, F - 1], m: 6 }).add(BX(1.4, 0.12, 0.12), green, { p: [0, 2.52, F - 0.92] }).add(BX(1.4, 0.12, 0.12), green, { p: [0, 3.02, F - 0.92] }).add(BX(1, 0.34, 0.08), '#7a5c33', { p: [0, 2.77, F - 0.93] }).add(capitals('1912', 0.24, { fat: 0.2, deep: 0, gap: 0.3 }), '#f0dba0', { p: [0, 2.77, F - 0.88] });
		[-1, 1].forEach((s) => K.add(BX(0.1, 2.3, 0.08), green, { p: [s * 0.6, 1.4, F - 0.92] }));
		K.add(BX(0.5, 2, 0.06), '#5d3c28', { p: [0.02, 1.2, F - 0.95], m: 7 }).add(BX(1.1, 0.14, 0.08), green, { p: [0, 0.36, F - 0.9] }).add(BX(1.1, 0.1, 0.08), green, { p: [0, 1.2, F - 0.9] }).add(BX(0.05, 0.4, 0.08), '#d9b25a', { p: [0.4, 1.3, F - 0.86], k: 1 });
		// the sign with three roundels hangs across the pavement, the same from both sides
		put(0.55, 2.78, F + 1.05, Math.PI / 2, () => {
			K.add(BX(1.5, 0.52, 0.05), white).add(BX(1.5, 0.2, 0.07), brown);
			[0, Math.PI].forEach((a) => turned(a, () => [-0.5, 0, 0.5].forEach((q) => put(q, 0, 0.042, 0, () => roundel(0.24)))));
			[-0.6, 0.6].forEach((q) => K.add(BX(0.02, 0.3, 0.02), '#55524c', { p: [q, 0.4, 0] }));
		});
		// baskets of petunias under the edge of the canopy
		[-3.4, 3.4].forEach((q) => {
			K.add(CY(0.01, 0.01, 0.5, 4), '#55524c', { p: [q, 3.06, F + 1.7] }).add(SP(0.26, 8, 6), '#5d9148', { p: [q, 2.7, F + 1.7], s: [1.1, 0.9, 1.1] });
			for (let i = 0; i < 16; i++) { const a = i * 2.4, r = 0.28 - (i % 4) * 0.04; K.add(SP(0.085, 5, 4), i % 3 ? '#d13f92' : '#e987bd', { p: [q + Math.sin(a) * r, 2.56 + ((i * 5) % 7) * 0.05, F + 1.7 + Math.cos(a) * r] }); }
		});
		// a rain pipe, the bench by the wall; at the back a door, a window with bars and the air units on the roof
		K.add(BX(0.08, 3.1, 0.08), white, { p: [-3.3, 1.8, F + 0.05] }).add(BX(1.1, 0.08, 0.36), '#8a5f3e', { p: [3.45, 0.62, F + 0.36], m: 2 });
		[3, 3.9].forEach((q) => K.add(BX(0.06, 0.4, 0.3), '#3a3f3e', { p: [q, 0.38, F + 0.36] }));
		put(0, 0, -F, Math.PI, () => {
			K.add(BX(1.3, 2.5, 0.08), green, { p: [-2.2, 1.45, 0] }).add(BX(1.1, 2.3, 0.1), '#7c8a86', { p: [-2.2, 1.4, 0.01] });
			[0.3, 2.3].forEach((q) => { sash(q, 2.6, 0.02, 1.2, 1.2, green, 3, 3); });
			K.add(CY(0.16, 0.16, 0.8, 8), '#a9aeac', { p: [-0.9, 3.8, 0.3] }).add(BX(0.08, H, 0.08), white, { p: [3.6, H / 2, 0.04] });
		});
		[-1, 1].forEach((s) => put((s * w) / 2, 0, -0.6, (s * Math.PI) / 2, () => [-1.4, 1.2].forEach((q) => sash(q, 4.1, 0.02, 1.4, 0.8, green, 3, 1))));
		[[-1.8, -1], [1.6, -1.6]].forEach(([a, b]) => K.add(BX(1.4, 0.7, 1.1), '#b9bdba', { p: [a, H + 0.4, b] }).add(CY(0.4, 0.4, 0.08, 14), '#6b7170', { p: [a, H + 0.78, b] }));
		K.add(BX(1.6, 0.4, 1), '#9dbcc4', { p: [0, H + 0.2, 1], m: 4 });
		K.base.identity();
		solids.box(x, z, ry, w + 0.3, d + 0.3, y - 3, y + H + 0.25);
		solids.box(x, z, ry, 5, 3, y + 5, y + H + 0.9, -0.1, -1.3);
		solids.box(x, z, ry, w + 0.3, 2.1, y + 2.3, y + 3.6, 0, F + 1);
		solids.box(x, z, ry, 1.2, 0.5, y - 1, y + 0.75, 3.45, F + 0.36);
	};
	/**
	 * The Seattle Great Wheel at the end of its pier: 42 dark cabins between two white rims, 21 trussed spokes, a white
	 * disc full of lamps on either side of the hub, four thick legs a side, and the arched glass roof where people board.
	 */
	const wheel = (x, z, ry) => {
		const y = Math.max(at(x + Math.sin(ry) * 5.4, z + Math.cos(ry) * 5.4) - 1.3, 0.6), // the deck meets the bank in front, so one can walk on
			r = 9,
			cy = 10.9, // the hub over the ground; the deck is 0.8 high
			c = '#f4f6f6',
			shade = '#d5dbdc';
		O(x, y, z, ry);
		// the pier: boards on beams and piles, a rail along the water
		K.add(BX(18, 0.3, 11), '#93775c', { p: [0, 0.65, -0.4], r: [0, 0, 0], m: 7 }).add(BX(17.6, 0.5, 10.6), '#5f4d3f', { p: [0, 0.25, -0.4], m: 2 });
		for (let i = 0; i < 9; i++) [-5.6, -2.6, 1.6, 4.8].forEach((b) => K.add(CY(0.2, 0.22, y + 7.6, 7), '#5b4a3e', { p: [-8.6 + i * 2.15, 0.2 - (y + 7.6) / 2, b], m: 2 }));
		const rail = (a, b, n) => {
			for (let i = 0; i <= n; i++) K.add(BX(0.09, 0.9, 0.09), '#e4e6e3', { p: [a[0] + ((b[0] - a[0]) * i) / n, 1.24, a[1] + ((b[1] - a[1]) * i) / n] });
			[1.02, 1.32, 1.66].forEach((h) => bar([a[0], h, a[1]], [b[0], h, b[1]], h > 1.6 ? 0.09 : 0.045, '#e4e6e3'));
		};
		rail([-8.9, -5.8], [8.9, -5.8], 16);
		[-1, 1].forEach((s) => { rail([s * 8.9, -5.8], [s * 8.9, 5], 9); rail([s * 8.9, 5], [s * 4.4, 5], 4); });
		put(0, cy, 0, 0, () => {
			// the rims: a broad flat band on each side, a round tube within it, lamps along the edge
			[-1, 1].forEach((s) => {
				K.add(LA([[r - 0.1, s * 0.78 - 0.05], [r + 0.16, s * 0.78 - 0.05], [r + 0.16, s * 0.78 + 0.05], [r - 0.1, s * 0.78 + 0.05], [r - 0.1, s * 0.78 - 0.05]], 84), c, { r: [Math.PI / 2, 0, 0] }).add(new T.TorusGeometry(r * 0.7, 0.022, 3, 63), shade, { p: [0, 0, s * 0.66] });
				// the disc of lamps, dished, and the bracket behind it
				K.add(new T.SphereGeometry(1.95, 28, 4, 0, TAU, 0, 0.55), c, { p: [0, 0, s * -0.02], r: [(s * Math.PI) / 2, 0, 0] }).add(CY(0.95, 0.95, 0.08, 28), shade, { p: [0, 0, s * 1.6], r: [Math.PI / 2, 0, 0] });
				[[0.2, 6], [0.42, 12], [0.64, 18], [0.84, 24]].forEach(([q, n]) => { for (let i = 0; i < n; i++) { const a = (i / n) * TAU; K.add(new T.CircleGeometry(0.035, 6), '#a9b4b8', { p: [Math.sin(a) * q, Math.cos(a) * q, s * (-0.005 + Math.sqrt(3.8 - q * q))], r: [0, s < 0 ? Math.PI : 0, 0] }); } });
				K.add(CY(0.42, 0.5, 0.6, 14), shade, { p: [0, 0, s * 1.3], r: [Math.PI / 2, 0, 0] });
			});
			K.add(CY(0.5, 0.5, 2.6, 16), '#c3cacc', { p: [0, 0, 0], r: [Math.PI / 2, 0, 0] });
			for (let i = 0; i < 21; i++) {
				const a = (i / 21) * TAU,
					P = (q, w) => [Math.sin(a) * q, Math.cos(a) * q, w * (0.5 + 0.2 * (q / r))];
				[-1, 1].forEach((s) => bar(P(0.4, s), P(r, s), 0.09, c));
				for (let k = 0; k < 8; k++) { const q = 1.6 + k * 0.92; bar(P(q, k % 2 ? 1 : -1), P(q + 0.92, k % 2 ? -1 : 1), 0.045, c); }
				// thin rods from the hub to the rim between the trusses
				const b = a + Math.PI / 21;
				[-1, 1].forEach((s) => bar([Math.sin(b) * 0.4, Math.cos(b) * 0.4, s * 0.6], [Math.sin(b) * r, Math.cos(b) * r, s * 0.74], 0.02, shade));
			}
			for (let i = 0; i < 42; i++) {
				const a = ((i + 0.5) / 42) * TAU, X = Math.sin(a) * r, Y = Math.cos(a) * r, C = [[-0.3, -0.36], [0.3, -0.36], [0.42, -0.12], [0.4, 0.16], [0.28, 0.34], [-0.28, 0.34], [-0.4, 0.16], [-0.42, -0.12]];
				// a cabin: dark glass within a white frame, a white floor and an air unit on top; it hangs level
				put(X, Y - 0.1, 0, 0, () => {
					K.add(EX(C, 1.02), '#27333f', { m: 4 }).add(BX(0.64, 0.1, 1.06), c, { p: [0, -0.4, 0] }).add(BX(0.6, 0.06, 1.06), c, { p: [0, 0.37, 0] }).add(BX(0.34, 0.12, 0.4), shade, { p: [0, 0.45, 0] });
					[-1, 1].forEach((s) => [[1, 2], [2, 3], [3, 4], [5, 6], [6, 7], [7, 0]].forEach(([p, q]) => bar([...C[p], s * 0.53], [...C[q], s * 0.53], 0.055, c)));
					K.add(BX(0.05, 0.05, 1.5), shade, { p: [0, 0.5, 0] });
					[-1, 1].forEach((s) => K.add(new T.CircleGeometry(0.1, 8), '#7fc3e0', { p: [0, -0.06, s * 0.54], r: [0, s < 0 ? Math.PI : 0, 0] }));
				});
			}
		});
		// the legs, two to the left and two to the right on either side, in three lengths bolted at collars
		[-1, 1].forEach((s) => {
			K.add(BX(0.9, 1.3, 0.5), c, { p: [0, cy - 0.5, s * 1.32] });
			[-4.3, -2.5, 2.5, 4.3].forEach((q) => {
				const A = [Math.sign(q) * 0.28, cy - 0.7, s * 1.3], B2 = [q, 0.8, s * 2.7];
				const g = CY(0.2, 0.25, Math.hypot(A[0] - q, A[1] - 0.8, A[2] - B2[2]), 10), d = new T.Vector3(A[0] - q, A[1] - 0.8, A[2] - B2[2]).normalize();
				g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), d));
				K.add(g, c, { p: A.map((v, i) => (v + B2[i]) / 2) });
				[0.36, 0.68].forEach((t) => { const k = CY(0.29, 0.29, 0.12, 10); k.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), d)); K.add(k, shade, { p: B2.map((v, i) => v + (A[i] - v) * t) }); });
				K.add(BX(0.8, 0.24, 0.8), '#9aa2a4', { p: [q, 0.9, B2[2]] });
			});
		});
		// where people board, in front: steps up to a platform under an arched roof of glass on white ribs
		K.add(BX(5, 0.4, 2.2), '#c9ced0', { p: [0, 0.98, 2.1] });
		const arch = (u) => [(u - 0.5) * 7.8, 3 + Math.sin(u * Math.PI) * 0.95];
		for (let i = 0; i < 10; i++) {
			const [a, b] = arch(i / 10), [p, q] = arch((i + 1) / 10);
			K.add(faces([[[a, b, 4.7], [p, q, 4.7], [p, q, 1.7], [a, b, 1.7]], [[a, b - 0.04, 1.7], [p, q - 0.04, 1.7], [p, q - 0.04, 4.7], [a, b - 0.04, 4.7]]]), i % 2 ? '#a9cfca' : '#9cc6c1', { m: 4 });
			[1.65, 2.42, 3.2, 3.98, 4.75].forEach((w) => bar([a, b, w], [p, q, w], w === 1.65 || w === 4.75 ? 0.16 : 0.08, c));
		}
		for (let i = 0; i <= 20; i++) { const [a, b] = arch(i / 20); K.add(BX(0.05, 0.05, 3.1), c, { p: [a, b + 0.02, 3.2] }); }
		[-1, 1].forEach((s) => [1.9, 4.5].forEach((w) => K.add(TUBE([[s * 3, 0.8, w], [s * 3.1, 1.9, w], [s * 3.5, 2.6, w], [s * 3.95, 3.05, w]], 0.1, 8, 6), c)));
		// behind it, two ticket huts with dark hipped roofs edged in blue, and tables under blue umbrellas
		[-6.6, 6.4].forEach((q) => {
			K.add(BX(2.2, 1.9, 1.8), '#eceeec', { p: [q, 1.75, -4.2], m: 7 }).add(new T.ConeGeometry(1.95, 0.9, 4).rotateY(Math.PI / 4), '#4c3a33', { p: [q, 3.2, -4.2], s: [1, 1, 0.85] }).add(BX(2.7, 0.1, 2.3), '#2b4db4', { p: [q, 2.75, -4.2] });
			[0, Math.PI].forEach((a) => put(q, 0, -4.2, a, () => K.add(BX(1.3, 0.8, 0.06), '#34454e', { p: [0, 1.95, 0.91], m: 4 }).add(BX(1.5, 0.08, 0.34), c, { p: [0, 1.5, 1] })));
		});
		[-3, -0.9, 1.2, 3.3].forEach((q, i) => {
			const b = -4 - (i % 2) * 0.8;
			K.add(new T.ConeGeometry(0.8, 0.4, 8), i % 2 ? '#2f56c0' : '#3b66d2', { p: [q, 2.75, b] }).add(CY(0.03, 0.03, 1.9, 5), '#d9dcda', { p: [q, 1.75, b] }).add(CY(0.4, 0.4, 0.06, 10), '#e9e4d8', { p: [q, 1.5, b] });
		});
		K.base.identity();
		const S = (w, d, lo, hi, a, b) => solids.box(x, z, ry, w, d, y + lo, y + hi, a, b);
		S(18.2, 11.2, -y - 8, 0.85, 0, -0.4);
		S(5, 2.4, 0, 1.25, 0, 2.1);
		S(19.6, 2.4, 1.1, 20.9, 0, 0);
		// the legs, in four steps as they close in
		[[9.6, 6.6, 0.8, 3.4], [7.8, 5.8, 3.4, 6], [5.8, 4.8, 6, 8.6], [3, 4.4, 8.6, 12.2]].forEach(([w, d, a, b]) => S(w, d, a, b, 0, 0));
		S(8.2, 3.3, 2.6, 4.1, 0, 3.2);
		[-1, 1].forEach((s) => { S(0.4, 3, 0, 3, s * 3.05, 3.2); S(0.3, 11, 0, 1.75, s * 8.9, -0.4); S(4.6, 0.3, 0, 1.75, s * 6.7, 5); });
		S(18, 0.3, 0, 1.75, 0, -5.8);
		[-6.6, 6.4].forEach((q) => S(2.7, 2.3, 0, 3.7, q, -4.2));
		S(8.2, 2.6, 0, 3, 0.15, -4.4);
	};
	/**
	 * A Washington State ferry, the same at both ends: green hull, two rows of car deck windows and one of the cabin,
	 * a car deck one can look right through, a green-roofed wheelhouse and a mast at each end, the striped funnel between.
	 */
	const ferry = (x, z, ry) => {
		const w = '#f7f9f7',
			g = '#1d7455',
			dark = '#22303a',
			grey = '#8d9a9c',
			black = '#1f2426',
			glow = '#ffe2a0';
		O(x, 0, z, ry);
		// half the beam at a distance from the middle: straight sides that draw in to blunt ends
		const side = [[0, 2.9], [5.8, 2.9], [7.4, 2.76], [8.7, 2.45], [9.8, 2.02], [10.6, 1.58], [11, 1.2]],
			beam = (q) => { const a = Math.abs(q); for (let i = 1; i < side.length; i++) if (a <= side[i][0]) { const [p, u] = side[i - 1], [r, v] = side[i]; return u + ((v - u) * (a - p)) / (r - p); } return 1.2; },
			plan = (end) => { const p = side.filter(([a]) => a < end).map(([a, b]) => [a, b]); p.push([end, beam(end)]); const h = [...p.slice(1).reverse().map(([a, b]) => [-a, b]), ...p.slice(1)]; return [...h.map(([a, b]) => [a, -b]), ...h.reverse()]; },
			deck = (end, y, h, c, grow = 0, m = 0) => K.add(EX(plan(end).map(([a, b]) => [a * (1 + grow / 11), b * (1 + grow / 2.9)]), h), c, { p: [0, y + h / 2, 0], r: [-Math.PI / 2, 0, 0], m });
		// the hull draws in towards the water
		const top = plan(11), low = top.map(([a, b]) => [a * 0.9, b * 0.86]);
		K.add(faces(top.map((p, i) => { const q = top[(i + 1) % top.length], u = low[i], v = low[(i + 1) % top.length]; return [[u[0], -0.9, -u[1]], [v[0], -0.9, -v[1]], [q[0], 0.9, -q[1]], [p[0], 0.9, -p[1]]]; })), '#174b3b');
		deck(11, 0.82, 0.24, black, 0.12);
		deck(10.98, 1.04, 0.04, '#7d8485');
		/** A sheet of the ship's side from x = a to b, seen from outside and from within. */
		const skin = (a, b, y0, y1, c, inner, out = 0) => {
			const xs = [a, ...side.flatMap(([q]) => [q, -q]).filter((q) => q > a && q < b).sort((p, q) => p - q), b].filter((q, i, l) => !i || q !== l[i - 1]);
			[-1, 1].forEach((s) => {
				const o = [], n = [];
				for (let i = 1; i < xs.length; i++) {
					const p = xs[i - 1], q = xs[i], u = s * (beam(p) + out), v = s * (beam(q) + out);
					const f = [[p, y0, u], [q, y0, v], [q, y1, v], [p, y1, u]], r = f.map(([e, h, k]) => [e, h, k - s * 0.06]).reverse();
					o.push(s > 0 ? f : [...f].reverse());
					n.push(s > 0 ? r : [...r].reverse());
				}
				K.add(faces(o), c);
				if (inner) K.add(faces(n), inner);
			});
		};
		/** One window on the ship's side. */
		const pane = (q, y, a, h, c = dark, o = {}) => [-1, 1].forEach((s) => { const t = Math.atan2(beam(q + 0.1) - beam(q - 0.1), 0.2); put(q, y, s * (beam(q) + 0.025), s > 0 ? -t : Math.PI + t, () => K.add(BX(a, h, 0.03), c, { m: 4, ...o })); });
		skin(-9, 9, 1.04, 1.42, g, grey);
		skin(-9, 9, 1.42, 3.4, w, grey);
		// the sides lean out over the mouth of the car deck
		[-1, 1].forEach((e) => [-1, 1].forEach((s) => {
			const P = [[9, 1.04], [9.02, 1.7], [9.25, 2.5], [9.7, 3], [10.4, 3.26], [10.9, 3.4], [9, 3.4]].map(([q, h]) => [e * q, h, s * beam(q)]);
			for (let i = 0; i < 5; i++) { const t = [P[6], P[i], P[i + 1]]; K.add(faces([e * s > 0 ? t : [...t].reverse()]), w).add(faces([e * s > 0 ? [...t].reverse() : t]), grey, { p: [0, 0, -s * 0.05] }); }
			K.add(BX(0.12, 2.3, 0.18), w, { p: [e * 10.72, 2.24, s * 1.42] });
			K.add(BX(1.7, 0.22, 0.06), g, { p: [e * 9.9, 1.2, s * (beam(9.9) + 0.01)], r: [0, e * s * 0.42, 0] });
		}));
		for (let i = 0; i < 22; i++) { const q = -7.35 + i * 0.7; pane(q, 2.86, 0.5, 0.36); if (Math.abs(q) < 5.4) pane(q, 1.92, 0.5, 0.36); }
		// the rescue boat in its bay, and the name on the bow
		[-1, 1].forEach((e) => { pane(e * 6.7, 1.86, 0.95, 0.8, '#33403f'); [-1, 1].forEach((s) => K.add(SP(0.2, 8, 6), '#f0582c', { p: [e * 6.7, 1.66, s * (beam(6.7) + 0.02)], s: [1.9, 0.7, 0.7] })); });
		[-1, 1].forEach((e) => [-1, 1].forEach((s) => { const q = 8.3 * e, t = e * s * 0.235; put(q, 1.25, s * (beam(8.3) + 0.03), s > 0 ? t : Math.PI + t, () => K.add(capitals('TACOMA', 0.17, { fat: 0.18, deep: 0, gap: 0.3 }), w, { p: [0, 0.03, 0] }).add(capitals('SEATTLE', 0.08, { fat: 0.18, deep: 0, gap: 0.3 }), w, { p: [0, -0.12, 0] })); }));
		// the car deck: the casing down the middle, lanes, cars waiting at either end, yellow chains
		K.add(BX(13, 2.3, 0.9), w, { p: [0, 2.2, 0] });
		[-1, 1].forEach((e) => {
			[[-1.45, 8.4, '#c8402f'], [1.35, 8.1, '#3f6fa8'], [-1.4, 6.3, '#dfe2e2'], [1.45, 5.9, '#4b5256'], [0, 8.8, '#e6e4dc']].forEach(([b, a, c]) => K.add(BX(1.45, 0.34, 0.74), c, { p: [e * a, 1.34, b] }).add(BX(0.8, 0.3, 0.66), dark, { p: [e * (a - 0.08), 1.64, b], m: 4 }).add(BX(0.03, 0.1, 0.62), '#fff3c4', { p: [e * (a + 0.74), 1.36, b], m: 6 }));
			[-0.5, 0.5].forEach((b) => K.add(BX(3.4, 0.02, 0.05), '#f2c53d', { p: [e * 9, 1.1, b] }));
			bar([e * 10.5, 1.45, -1.4], [e * 10.5, 1.45, 1.4], 0.05, '#f2c53d');
			[-0.9, 0, 0.9].forEach((b) => K.add(BX(0.06, 0.4, 0.06), '#f2c53d', { p: [e * 10.5, 1.25, b] }));
			[-1.2, 0, 1.2].forEach((b) => K.add(BX(0.12, 0.05, 0.6), glow, { p: [e * 9.6, 3.36, b], m: 6 }));
		});
		// the cabin deck, open at both ends, then the sun deck over it
		deck(10.95, 3.4, 0.16, w);
		deck(10.8, 3.56, 0.03, '#a9b4b1');
		skin(-7.4, 7.4, 3.56, 4.9, w, null);
		for (let i = 0; i < 26; i++) pane(-6.9 + i * 0.552, 4.26, 0.4, 0.46);
		[-1, 1].forEach((e) => {
			// the lounge at the bow: a rounded front of slanted windows between two open wings
			const P = [[7.4, 2.7], [7.5, 1.75], [8.5, 1.55], [8.95, 0.9], [8.95, -0.9], [8.5, -1.55], [7.5, -1.75], [7.4, -2.7]].map(([a, b]) => [e * a, b]);
			for (let i = 1; i < P.length; i++) {
				const [a, b] = e > 0 ? [P[i], P[i - 1]] : [P[i - 1], P[i]], t = Math.atan2(a[1] - b[1], b[0] - a[0]), l = Math.hypot(a[0] - b[0], a[1] - b[1]), n = l > 1.5 ? 3 : 1;
				put((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, t, () => {
					K.add(BX(l + 0.04, 1.34, 0.08), w, { p: [0, 4.23, 0] });
					if (l > 0.6) for (let k = 0; k < n; k++) K.add(BX(l / n - 0.14, 0.5, 0.03), dark, { p: [((k + 0.5) / n - 0.5) * l, 4.3, 0.05], m: 4 }).add(BX(l / n - 0.14, 0.5, 0.03), dark, { p: [((k + 0.5) / n - 0.5) * l, 4.3, -0.05], m: 4 });
				});
			}
		});
		deck(8.7, 4.88, 0.14, w, 0.1);
		deck(8.6, 5.02, 0.02, '#a9b4b1');
		/** The green rail round a deck. */
		const rail = (from, end, y) => {
			const xs = side.map(([a]) => a).filter((a) => a > from && a < end);
			const pts = [from, ...xs, end];
			[-1, 1].forEach((s) => (from ? [-1, 1] : [1]).forEach((e) => {
				const line = from ? pts.map((q) => [e * q, s * (beam(q) - 0.08)]) : [...pts.slice(1).reverse().map((q) => [-q, s * (beam(q) - 0.08)]), ...pts.map((q) => [q, s * (beam(q) - 0.08)])];
				for (let i = 1; i < line.length; i++) {
					const [a, b] = line[i - 1], [p, q] = line[i], n = Math.max(1, Math.round(Math.hypot(p - a, q - b) / 0.6));
					[0.24, 0.5].forEach((h) => bar([a, y + h, b], [p, y + h, q], 0.045, g));
					for (let k = 0; k <= n; k++) K.add(BX(0.045, 0.5, 0.045), g, { p: [a + ((p - a) * k) / n, y + 0.25, b + ((q - b) * k) / n] });
				}
			}));
			[-1, 1].forEach((e) => { const b = beam(end) - 0.08; [0.24, 0.5].forEach((h) => bar([e * end, y + h, -b], [e * end, y + h, b], 0.045, g)); for (let k = 1; k < 6; k++) K.add(BX(0.045, 0.5, 0.045), g, { p: [e * end, y + 0.25, (k / 3 - 1) * b] }); });
		};
		rail(7.5, 10.8, 3.58);
		rail(0, 8.55, 5.04);
		[-1, 1].forEach((e) => {
			// green stairs from the bow up to the sun deck, orange life rings on the rails
			[-1, 1].forEach((s) => {
				for (let i = 0; i < 7; i++) K.add(BX(0.2, 0.05, 0.46), g, { p: [e * (9.75 - i * 0.18), 3.72 + i * 0.21, s * 1.66] });
				[-0.25, 0.25].forEach((o) => { bar([e * 9.85, 3.6, s * 1.66 + o], [e * 8.55, 5.1, s * 1.66 + o], 0.07, g); bar([e * 9.85, 4.1, s * 1.66 + o], [e * 8.55, 5.6, s * 1.66 + o], 0.045, g); });
				[[8.2, 5.3], [9.4, 3.84]].forEach(([q, h]) => K.add(new T.TorusGeometry(0.15, 0.045, 5, 12), '#f0582c', { p: [e * q, h, s * (beam(q) - 0.02)] }));
			});
			// the wheelhouse: a white house, a rounded front of leaning windows, a wide green roof
			put(e * 6.9, 5.04, 0, e > 0 ? Math.PI / 2 : -Math.PI / 2, () => {
				K.add(BX(3.6, 0.72, 1.9), w, { p: [0, 0.36, 0] }).add(BX(1.6, 0.12, 0.05), '#6b4a2e', { p: [0, 0.42, 0.97] });
				[-1.25, 1.25].forEach((q) => K.add(BX(0.42, 0.26, 0.04), dark, { p: [q, 0.42, 0.95], m: 4 }));
				const Q = [[-1.5, -0.95], [1.5, -0.95], [1.7, 0.1], [1.35, 0.8], [0.7, 1.12], [-0.7, 1.12], [-1.35, 0.8], [-1.7, 0.1]], at2 = (k, h) => Q.map(([a, b]) => [a * k, h, b * k]), ring2 = (A, B2, c, m) => K.add(faces(A.map((p, i) => { const j = (i + 1) % A.length; return [A[j], p, B2[i], B2[j]]; })), c, { m });
				ring2(at2(0.92, 0.72), at2(0.96, 0.95), w, 0);
				ring2(at2(0.95, 0.95), at2(1.03, 1.42), dark, 4);
				Q.forEach(([a, b], i) => { bar([a * 0.96, 0.94, b * 0.96], [a * 1.045, 1.43, b * 1.045], 0.07, w); const [p, q] = Q[(i + 1) % 8], n = i === 0 || i === 4 ? 4 : 2; for (let k = 1; k < n; k++) { const u = a + ((p - a) * k) / n, v = b + ((q - b) * k) / n; bar([u * 0.955, 0.95, v * 0.955], [u * 1.035, 1.42, v * 1.035], 0.045, w); } });
				ring2(at2(1.04, 1.42), at2(1.22, 1.46), g, 0);
				ring2(at2(1.22, 1.46), at2(1.16, 1.62), g, 0);
				ring2(at2(1.16, 1.62), at2(0.8, 1.78), g, 0);
				K.add(faces([at2(0.8, 1.78).reverse()]), g);
				// the mast behind: a tapering post, yards, radar bars, lamps, the flag
				K.add(CY(0.12, 0.26, 2.5, 8), w, { p: [0, 1.9, -1.35] }).add(CY(0.04, 0.06, 1.2, 6), w, { p: [0, 3.7, -1.35] });
				[[2.5, 1.3], [3.1, 1.7], [3.8, 0.9]].forEach(([h, l]) => { K.add(BX(l, 0.05, 0.07), w, { p: [0, h, -1.35] }); [-1, 1].forEach((s) => K.add(CY(0.035, 0.035, 0.22, 5), w, { p: [(s * l) / 2, h + 0.1, -1.35] })); });
				K.add(CY(0.4, 0.3, 0.06, 10), w, { p: [0, 2.72, -1.15] }).add(BX(1, 0.08, 0.1), '#dfe4e4', { p: [0, 2.86, -1], r: [0, 0.4, 0] }).add(BX(0.8, 0.08, 0.1), '#dfe4e4', { p: [0, 3.4, -1.2], r: [0, -0.7, 0] }).add(SP(0.09, 8, 6), '#fff3c4', { p: [0, 4.32, -1.35], m: 6 });
				for (let i = 0; i < 5; i++) K.add(BX(0.46, 0.055, 0.02), i % 2 ? w : '#c8352f', { p: [-0.55, 3.4 + i * 0.055, -1.4] });
				K.add(BX(0.2, 0.165, 0.03), '#2c3f7c', { p: [-0.42, 3.57, -1.4] });
				[-1.1, 1.1].forEach((q) => K.add(CY(0.05, 0.05, 0.3, 6), w, { p: [q, 1.9, 0.2] }).add(SP(0.12, 8, 6), '#dfe4e4', { p: [q, 2.1, 0.24], k: 1 }));
			});
			// the solarium: leaning windows lit from within, dark panels on its roof, a bench along the side
			const A = [[2.3, 1.55], [5, 1.55]], h0 = 5.04, h1 = 5.86;
			const lo = [[A[0][0], -1.55], [A[1][0], -1.55], [A[1][0], 1.55], [A[0][0], 1.55]].map(([a, b]) => [e * a, h0, b]), hi = [[A[0][0], -1.3], [A[1][0] - 0.3, -1.3], [A[1][0] - 0.3, 1.3], [A[0][0], 1.3]].map(([a, b]) => [e * a, h1, b]);
			K.add(faces([0, 1, 2, 3].map((i) => { const j = (i + 1) % 4, f = [lo[j], lo[i], hi[i], hi[j]]; return e > 0 ? f : f.reverse(); }).concat([e > 0 ? [...hi].reverse() : hi])), w);
			const on = (i, j, u, v, o) => { const P = (a, b) => [0, 1, 2].map((k) => { const p = lo[i][k] + (lo[j][k] - lo[i][k]) * a, q = hi[i][k] + (hi[j][k] - hi[i][k]) * a; return p + (q - p) * b; }); const c = P(u, v); return [c[0] + o[0], c[1], c[2] + o[2]]; };
			[[0, 1, [0, 0, -0.02], 5], [1, 2, [e * 0.02, 0, 0], 5], [2, 3, [0, 0, 0.02], 5]].forEach(([i, j, o, n]) => { for (let k = 0; k < n; k++) { const u = (k + 0.14) / n, v = (k + 0.86) / n, f = [on(i, j, v, 0.32, o), on(i, j, u, 0.32, o), on(i, j, u, 0.86, o), on(i, j, v, 0.86, o)]; K.add(faces([e > 0 ? f : f.reverse()]), glow, { m: 6 }); } });
			for (let i = 0; i < 4; i++) for (let k = 0; k < 4; k++) K.add(BX(0.52, 0.03, 0.54), '#2c3950', { p: [e * (2.65 + i * 0.58), h1 + 0.03, -0.9 + k * 0.6], k: 1 });
			[-1, 1].forEach((s) => K.add(BX(2.2, 0.05, 0.24), w, { p: [e * 3.6, 5.3, s * 1.82] }).add(BX(2.2, 0.2, 0.04), w, { p: [e * 3.6, 5.45, s * 1.7] }));
			[-1, 1].forEach((s) => [1.2, 1.9].forEach((q) => K.add(CY(0.17, 0.17, 0.5, 9), w, { p: [e * q, 5.26, s * 2.45], r: [0, 0, Math.PI / 2] }).add(BX(0.54, 0.1, 0.3), grey, { p: [e * q, 5.08, s * 2.45] })));
		});
		// the engine casing in the middle and the funnel: white, black louvres at its ends, a black brim, four pipes
		K.add(BX(4.6, 0.95, 2.4), w, { p: [0, 5.5, 0] }).add(BX(3.2, 0.36, 1.9), w, { p: [0, 6.12, 0] });
		[-1, 1].forEach((s) => { [-1.7, 1.7].forEach((q) => K.add(BX(0.4, 0.62, 0.04), g, { p: [q, 5.36, s * 1.21] })); [-0.6, 0.6].forEach((q) => { for (let i = 0; i < 4; i++) K.add(BX(0.7, 0.05, 0.04), grey, { p: [q, 5.4 + i * 0.1, s * 1.21] }); }); });
		{
			const L = (h) => { const t = (h - 6.3) / 1.6; return [[-1.35 + t * 0.3, 0.5], [-1.05 + t * 0.25, 0.75 - t * 0.05], [1.05 - t * 0.25, 0.75 - t * 0.05], [1.35 - t * 0.3, 0.5]].map(([a, b]) => [a, h, b]).concat([[1.35 - t * 0.3, 0.5], [1.05 - t * 0.25, 0.75 - t * 0.05], [-1.05 + t * 0.25, 0.75 - t * 0.05], [-1.35 + t * 0.3, 0.5]].map(([a, b]) => [a, h, -b])); };
			const band = (a, b, c, k = 1, m = 0) => { const A = L(a), B2 = L(b), o = (p) => [p[0] * k, p[1], p[2] * k]; K.add(faces(A.map((p, i) => { const j = (i + 1) % 8; return [p, A[j], B2[j], B2[i]].map(o); })), c, { m }); };
			band(6.28, 6.56, g);
			band(6.56, 7.9, w);
			// louvres only round the ends
			[6.78, 7.02, 7.26, 7.5].forEach((h) => { const A = L(h), B2 = L(h + 0.13); [[0, 1], [7, 0], [6, 7], [2, 3], [3, 4], [4, 5]].forEach(([i, j]) => K.add(faces([[A[i], A[j], B2[j], B2[i]].map((p) => [p[0] * 1.015, p[1], p[2] * 1.015])]), black)); });
			K.add(EX([[-1.7, -0.75], [-1.3, -1.05], [1.3, -1.05], [1.7, -0.75], [1.7, 0.75], [1.3, 1.05], [-1.3, 1.05], [-1.7, 0.75]], 0.14), black, { p: [0, 8.02, 0], r: [-Math.PI / 2, 0, 0] }).add(BX(2, 0.12, 1.2), black, { p: [0, 7.92, 0] });
			[[-0.55, -0.3], [-0.55, 0.3], [0.3, -0.3], [0.3, 0.3]].forEach(([a, b]) => K.add(CY(0.16, 0.16, 0.42, 10), '#33393b', { p: [a, 8.25, b] }));
			[0, Math.PI].forEach((a) => turned(a, () => { K.add(new T.CircleGeometry(0.34, 22), g, { p: [0, 7.24, 0.79], r: [-0.03, 0, 0] }).add(BX(0.62, 0.05, 0.02), w, { p: [0, 7.34, 0.79] }).add(BX(0.62, 0.04, 0.02), w, { p: [0, 7.24, 0.79] }).add(BX(0.07, 0.32, 0.02), w, { p: [0, 7.08, 0.79] }); }));
		}
		K.base.identity();
		const S = (a, b, lo, hi, u = 0) => solids.box(x, z, ry, a, b, lo, hi, u, 0);
		S(17.4, 5.9, -9, 5.05);
		[-1, 1].forEach((e) => { S(2.4, 4.4, -9, 4.2, e * 9.8); S(1.2, 4, 4, 5.6, e * 8.7); S(2.6, 3.9, 5, 6.9, e * 6.9); S(0.7, 1.6, 6.8, 9.3, e * 5.55); S(2.8, 3.1, 5, 5.9, e * 3.6); });
		S(17.2, 5.7, 5, 5.55);
		S(4.6, 2.4, 5, 6.4);
		S(3.2, 2, 6.3, 8.4);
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
		K.add(BX(4.2, 0.9, 2), '#c4bcae', { p: [0, 0.3, 0], m: 5 })
			.add(EX(I(0.3), 0.62), '#13294b', { p: [0, 2.85, 0] })
			.add(EX(I(0.12), 0.74), '#ffffff', { p: [0, 2.85, 0] })
			.add(EX(I(0), 0.86), '#ff5f05', { p: [0, 2.85, 0], k: 1 });
		K.base.identity();
		solids.box(x, z, ry, 4.2, 2, y - 2, y + 0.8);
		solids.box(x, z, ry, 3, 1, y, y + 5);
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
	/**
	 * TikTok's office at Coleman Highline in San Jose: four glass storeys that stand out over a pale two-storey frame, a
	 * dark slot from top to bottom where the lifts are, and a white roof with the machines in a screened well.
	 */
	const tiktok = (x, z, ry) => {
		const y = at(x, z) - 0.1,
			pale = '#ece6da',
			fin = '#d3d6d3',
			gl = '#3a6672',
			gl2 = '#2c505c',
			ink = '#15171c',
			W = 22.6,
			D = 10.6,
			B0 = 0.6, // the ground
			B1 = 6, // the top of the pale base
			H = 16.8; // the roof
		O(x, y, z, ry);
		K.add(BX(25, 1.4, 14.4), '#c9c3b7', { p: [0, -0.1, 0.7], m: 14 });
		K.add(BX(W - 2, B1, D - 2), gl2, { p: [0, B1 / 2 + 0.3, 0], m: 4 }).add(BX(W, H - B1, D), gl, { p: [0, (H + B1) / 2, 0], m: 4 });
		K.add(BX(W + 0.12, 0.5, D + 0.12), pale, { p: [0, B1 + 0.05, 0] }).add(BX(W + 0.16, 0.26, D + 0.16), '#f6f5f0', { p: [0, H, 0] }).add(BX(W - 0.3, 0.08, D - 0.3), '#fbfaf5', { p: [0, H + 0.14, 0] });
		const storeys = (H - B1) / 4;
		/**
		 * One side of the building, w wide, its face d from the middle; fins two storeys high, the upper ones shifted
		 * against the lower ones; cut leaves out what lies between two places along it.
		 */
		const facade = (w, d, n, cut = [9e9, 9e9]) => {
			const free = (q) => q < cut[0] || q > cut[1];
			const span = (h, t, c, out) => (cut[0] > 9e8 ? [[-w / 2, w / 2]] : [[-w / 2, cut[0]], [cut[1], w / 2]]).forEach(([a, b]) => K.add(BX(b - a, t, 0.08), c, { p: [(a + b) / 2, h, d + out] }));
			for (let f = 1; f < 4; f++) span(B1 + f * storeys, f === 2 ? 0.2 : 0.42, f === 2 ? '#e4e5e1' : gl2, f === 2 ? 0.1 : 0.02);
			for (let i = 0; i <= n; i++)
				[0, 1].forEach((k) => {
					const q = -w / 2 + ((i + (k ? 0.5 : 0)) * w) / n;
					if (q > w / 2 || !free(q)) return;
					K.add(BX(0.13, storeys * 2 - 0.1, i % 3 ? 0.36 : 0.56), fin, { p: [q, B1 + storeys * (k ? 3 : 1), d + 0.16] });
				});
			for (let i = 0; i < n * 2; i++) { const q = -w / 2 + ((i + 0.5) * w) / (n * 2); if (free(q)) K.add(BX(0.04, H - B1, 0.05), '#8fa6ab', { p: [q, (H + B1) / 2, d + 0.02] }); }
			// the base: square pale posts with two rows of glass set back between them
			for (let i = 0; i <= n; i++) { const q = -w / 2 + 0.25 + (i * (w - 0.5)) / n; if (free(q)) K.add(BX(0.42, B1 - B0, 0.7), pale, { p: [q, (B1 + B0) / 2, d - 0.35] }); }
			span(3.3, 0.42, pale, -0.3);
			for (let i = 0; i < n * 2; i++) { const q = -w / 2 + ((i + 0.5) * w) / (n * 2); if (free(q)) K.add(BX(0.06, B1 - 0.6, 0.06), '#59666b', { p: [q, B1 / 2 + 0.3, d - 0.98] }); }
		};
		const slot = [2.6, 4.7];
		facade(W, D / 2, 9, slot);
		turned(Math.PI, () => facade(W, D / 2, 9, [-4.7, -2.6]));
		[1, -1].forEach((s) => turned((s * Math.PI) / 2, () => facade(D, W / 2, 4)));
		// the slot through both long sides: dark, a landing on every floor with a lamp
		[0, Math.PI].forEach((a) => turned(a, () => {
			const q = a ? -3.65 : 3.65;
			K.add(BX(2.1, H - 0.8, 0.06), '#26343a', { p: [q, H / 2 + 0.5, D / 2 + 0.03], m: 4 });
			[-1.05, 1.05].forEach((o) => K.add(BX(0.2, H - 0.5, 0.5), pale, { p: [q + o, H / 2 + 0.3, D / 2 + 0.16] }));
			for (let i = 1; i < 6; i++) K.add(BX(1.9, 0.16, 0.3), pale, { p: [q, i < 2 ? 3.3 : B1 + (i - 2) * storeys, D / 2 + 0.14] }).add(BX(1.3, 0.06, 0.06), '#ffe3a8', { p: [q, (i < 2 ? 3.3 : B1 + (i - 2) * storeys) - 0.16, D / 2 + 0.2], m: 6 });
		}));
		// the way in: a white portal two storeys high beside the slot, 1199 over it
		put(-6.3, 0, D / 2, 0, () => {
			K.add(BX(5.4, B1 - 0.3, 0.9), pale, { p: [0, (B1 + 0.6) / 2, 0.1] }).add(BX(4.2, 4.1, 0.1), '#2b3a40', { p: [0, 2.65, 0.56], m: 4 }).add(BX(4.2, 0.5, 0.9), pale, { p: [0, 4.75, 0.6] });
			[-1.05, 0, 1.05].forEach((q) => K.add(BX(0.08, 4, 0.06), '#aeb6b6', { p: [q, 2.6, 0.63] }));
			K.add(BX(4.2, 0.08, 0.06), '#aeb6b6', { p: [0, 3, 0.63] }).add(BX(2, 2.3, 0.04), '#ffdf9f', { p: [0, 1.75, 0.62], m: 6 });
			[-0.12, 0.12].forEach((q) => K.add(BX(0.05, 0.9, 0.08), '#dfe3e2', { p: [q, 1.8, 0.7], k: 1 }));
			K.add(capitals('1199', 0.62, { fat: 0.2, deep: 0.08, gap: 0.24 }), '#2b2f33', { p: [-1, 5.42, 0.6] }).add(BX(5, 0.08, 2), '#b7b0a3', { p: [0, 0.62, 1.5], m: 14 });
		});
		// the name, on a dark band before the top storeys, and the note on the glass by the slot
		K.add(BX(8.6, 3, 0.16), ink, { p: [-5.6, H - 1.75, D / 2 + 0.42] });
		sign('tiktokName', 7, 2.45, [-5.6, H - 1.75, D / 2 + 0.52], [0, 0, 0], 6);
		K.add(BX(3.9, 3.9, 0.16), ink, { p: [8, H - 2.3, D / 2 + 0.42] }).add(BX(0.1, 3.9, 0.18), '#25f4ee', { p: [6, H - 2.3, D / 2 + 0.42], m: 6 }).add(BX(0.1, 3.9, 0.18), '#fe2c55', { p: [10, H - 2.3, D / 2 + 0.42], m: 6 });
		sign('tiktok', 3.6, 3.6, [8, H - 2.3, D / 2 + 0.52], [0, 0, 0], 6);
		// the roof: the well for the machines lies towards the left, behind a screen of thin slats
		put(-2.6, H + 0.14, 0, 0, () => {
			const w = 14.6, d = 7.8, h = 1.7;
			K.add(BX(w, 0.06, d), '#c9ccc9', { p: [0, 0.05, 0] });
			[0, Math.PI].forEach((a) => turned(a, () => { for (let i = 0; i <= 48; i++) K.add(BX(0.09, h, 0.05), '#e2e5e2', { p: [(i / 48 - 0.5) * w, h / 2, d / 2] }); [0.5, h].forEach((q) => K.add(BX(w, 0.08, 0.1), '#c3c9c7', { p: [0, q, d / 2 - 0.05] })); }));
			[1, -1].forEach((s) => turned((s * Math.PI) / 2, () => { for (let i = 0; i <= 26; i++) K.add(BX(0.09, h, 0.05), '#e2e5e2', { p: [(i / 26 - 0.5) * d, h / 2, w / 2] }); [0.5, h].forEach((q) => K.add(BX(d, 0.08, 0.1), '#c3c9c7', { p: [0, q, w / 2 - 0.05] })); }));
			[[-5, -1.7, 2.9, 1.5], [-5, 1.6, 2.6, 1.6], [-1.4, -1.8, 2.4, 1.6], [2, -1.7, 2.9, 1.5], [1.8, 1.6, 3.2, 1.6], [5.6, -1.4, 1.7, 2.4], [5.6, 1.9, 1.7, 1.5]].forEach(([a, b, u, v], i) => {
				K.add(BX(u, 1.1, v), i % 3 ? '#b9c0bf' : '#d2d5d2', { p: [a, 0.62, b] });
				for (let k = 0; k < Math.round(u / 0.95); k++) K.add(CY(0.36, 0.36, 0.1, 12), '#6d7778', { p: [a - u / 2 + 0.55 + k * 0.95, 1.2, b] });
			});
			K.add(BX(2.4, 2, 1.8), '#e8e8e3', { p: [-1.4, 1, 1.6] }).add(BX(9, 0.24, 0.3), '#dfe2e0', { p: [0, 0.9, 0], m: 0 });
		});
		// out front: the thin white walk that frames the court, planters with agaves, the dark sign with its panels
		[2.4, 5.4, 8.4, 11.2].forEach((q) => K.add(BX(0.24, 3.2, 0.24), '#f6f5f0', { p: [q, 2.1, 7.3] }));
		K.add(BX(9.4, 0.22, 1.9), '#f6f5f0', { p: [6.7, 3.75, 6.5] });
		[[-10.8, 7.1, 1.8], [-2, 7.1, 3], [6.8, 7.4, 2.6]].forEach(([a, b, u], k) => {
			K.add(BX(u, 0.34, 0.9), '#dcd6ca', { p: [a, 0.7, b] });
			for (let i = 0; i < u * 1.8; i++) {
				const q = a - u / 2 + 0.3 + i / 1.8;
				if ((i + k) % 2) for (let j = 0; j < 7; j++) { const t = (j / 7) * TAU; K.add(new T.ConeGeometry(0.07, 0.6, 4), '#7fa58d', { p: [q + Math.sin(t) * 0.16, 1.08, b + Math.cos(t) * 0.16], r: [Math.cos(t) * 0.7, 0, -Math.sin(t) * 0.7] }); }
				else for (let j = 0; j < 6; j++) K.add(new T.ConeGeometry(0.05, 0.6, 4), '#c8bd74', { p: [q + (rnd(i + j) - 0.5) * 0.5, 1.1, b + (rnd(i + j + 3) - 0.5) * 0.4], r: [(rnd(j) - 0.5) * 0.7, 0, (rnd(j + 5) - 0.5) * 0.7] });
			}
		});
		put(-9.9, 0.55, 7.9, 0.35, () => {
			K.add(BX(1.9, 0.4, 0.7), '#4a4f52', { p: [0, 0.2, 0] }).add(BX(1.6, 3.7, 0.4), ink, { p: [0, 2.1, 0] });
			[[3.55, 0.62], [2.3, 1.56], [1.02, 0.6]].forEach(([h, t]) => [0, Math.PI].forEach((a) => turned(a, () => K.add(BX(1.5, t, 0.04), h === 2.3 ? '#101216' : '#5d666a', { p: [0, h, 0.21] }))));
			[0, Math.PI].forEach((a) => put(0, 0, 0, a, () => { K.add(capitals('COLEMAN HIGHLINE', 0.13, { fat: 0.14, deep: 0, gap: 0.24 }), '#f4f4f0', { p: [0, 3.55, 0.24] }).add(capitals('1199', 0.26, { fat: 0.16, deep: 0, gap: 0.3 }), '#f4f4f0', { p: [0, 1.02, 0.24] }); sign('tiktok', 1.4, 1.4, [0, 2.3, 0.24], [0, 0, 0], 6); }));
		});
		K.base.identity();
		const S = (w, d, lo, hi, a, b) => solids.box(x, z, ry, w, d, y + lo, y + hi, a, b);
		S(25, 14.4, -3, 0.62, 0, 0.7);
		S(W + 0.6, D + 0.8, 0, H + 0.2, 0, 0);
		S(14.8, 8, H, H + 1.95, -2.6, 0);
		S(5.4, 1.1, 0, 6, -6.3, D / 2 + 0.4);
		S(9.4, 1.9, 3.5, 3.95, 6.7, 6.5);
		S(9.2, 0.3, 0, 3.7, 6.8, 7.3);
		S(2.1, 0.9, 0, 4.6, -9.9, 7.9);
		[[-10.8, 1.8], [-2, 3]].forEach(([a, w]) => S(w, 0.9, 0, 1.4, a, 7.1));
	};
	/**
	 * Apple Park, laid out with its north towards -z: a ring of curved glass under four white canopies, solar panels
	 * on its roof with a glass seam down the middle and nine glass cuts across, and the orchard, the meadow, the pond
	 * and the rainbow stage inside. One of the nine halls is open, so one can walk through to the garden.
	 */
	const ring = (x, z) => {
		const y = at(x, z) - 0.1,
			white = '#f8f9f8',
			gl = '#436f82',
			blue = '#5f9cc4',
			R = 13.4, // the edge of the canopies outside
			r = 9.7, // and inside
			f = 1.55, // one storey
			b = 0.55, // the ground
			gate = 0.55, // the open hall looks to where people arrive
			H = b + 4 * f;
		O(x, y, z);
		K.add(CY(14.3, 14.5, 1, 80), '#cfc8ba', { p: [0, -0.02, 0], m: 14 });
		// the glass, in storeys, left open where the hall goes through
		const gap = 0.098, gapIn = 0.137;
		const arc = (rad, h, g, seg, back) => { const e = new T.CylinderGeometry(rad, rad, h, seg, 1, true, gate + g, TAU - 2 * g); return back ? flip(e) : e; };
		const flip = (e) => { const i = e.index.array; for (let k = 0; k < i.length; k += 3) [i[k], i[k + 1]] = [i[k + 1], i[k]]; const n = e.attributes.normal.array; for (let k = 0; k < n.length; k++) n[k] = -n[k]; return e; };
		K.add(arc(R - 0.45, 2 * f, gap, 108), gl, { p: [0, b + f, 0], m: 4 }).add(arc(r + 0.4, 2 * f, gapIn, 84, 1), gl, { p: [0, b + f, 0], m: 4 });
		K.add(CY(R - 0.45, R - 0.45, 2 * f, 108, true), gl, { p: [0, b + 3 * f, 0], m: 4 }).add(flip(CY(r + 0.4, r + 0.4, 2 * f, 84, true)), gl, { p: [0, b + 3 * f, 0], m: 4 });
		for (let i = 0; i < 4; i++) {
			// a canopy: a thin white lens that stands out over each storey, outside and inside
			const h = b + (i + 1) * f - 0.16;
			const round = (pts, seg, g) => new T.LatheGeometry(pts.map(([p, q]) => new T.Vector2(p, q)), seg, i ? 0 : gate + g, i ? TAU : TAU - 2 * g); // the lowest one stops at the open hall
			K.add(round([[R - 0.5, h - 0.22], [R - 0.1, h - 0.1], [R + 0.12, h + 0.03], [R - 0.1, h + 0.1], [R - 0.5, h + 0.16]], 120, 0.106), white).add(round([[r + 0.45, h + 0.16], [r + 0.1, h + 0.1], [r - 0.12, h + 0.03], [r + 0.1, h - 0.1], [r + 0.45, h - 0.22]], 96, 0.146), white);
		}
		const spot = (a, q, h, g) => put(Math.sin(a) * q, h, Math.cos(a) * q, a, g);
		// thin joints between the panes
		for (let i = 0; i < 108; i++) { const a = gate + ((i + 0.5) / 108) * TAU, hall = Math.min(i + 0.5, 107.5 - i) < 2; K.add(BX(0.035, hall ? 2 * f : 4 * f - 0.1, 0.05), '#9db6bf', { p: [Math.sin(a) * (R - 0.44), hall ? b + 3 * f : b + 2 * f, Math.cos(a) * (R - 0.44)], r: [0, a, 0] }); }
		for (let i = 0; i < 72; i++) { const a = gate + ((i + 0.5) / 72) * TAU, hall = Math.min(i + 0.5, 71.5 - i) < 2; K.add(BX(0.035, hall ? 2 * f : 4 * f - 0.1, 0.05), '#9db6bf', { p: [Math.sin(a) * (r + 0.39), hall ? b + 3 * f : b + 2 * f, Math.cos(a) * (r + 0.39)], r: [0, a, 0] }); }
		// the roof: two rings of dark panels that slope away from a raised glass seam
		K.add(LA([[R - 0.02, H - 0.08], [R - 0.3, H + 0.08], [12, H + 0.3]], 108), '#59626b', { k: 1 }).add(LA([[11.4, H + 0.3], [r + 0.3, H + 0.08], [r + 0.02, H - 0.08]], 96), '#59626b', { k: 1 });
		K.add(LA([[12, H + 0.3], [11.98, H + 0.48], [11.42, H + 0.48], [11.4, H + 0.3]], 96), blue, { m: 4 }).add(LA([[12.04, H + 0.44], [12.04, H + 0.52], [11.96, H + 0.52]], 96), white).add(LA([[11.44, H + 0.52], [11.36, H + 0.52], [11.36, H + 0.44]], 96), white);
		for (let i = 0; i < 90; i++) {
			const a = gate + ((i + 0.5) / 90) * TAU;
			spot(a, 0, 0, () => {
				bar([0, H + 0.085, R - 0.32], [0, H + 0.305, 12.02], 0.05, '#7b858d', 0.03);
				bar([0, H + 0.085, r + 0.32], [0, H + 0.305, 11.38], 0.05, '#7b858d', 0.03);
				if (i % 2) K.add(BX(0.44, 0.03, 0.46), '#223744', { p: [0, H + 0.49, 11.7] });
			});
		}
		[[12.35, 0.254], [12.7, 0.187], [10.9, 0.24], [10.45, 0.167]].forEach(([q, h]) => K.add(new T.RingGeometry(q - 0.02, q + 0.02, 96), '#7b858d', { p: [0, H + h + 0.015, 0], r: [-Math.PI / 2, 0, 0] }));
		for (let i = 0; i < 9; i++) {
			const a = gate + (i / 9) * TAU;
			spot(a, 0, 0, () => {
				// a cut of blue glass across the roof, and the tall hall below it with its doors on both sides
				const strip = (p, q, hp, hq, w) => K.add(faces([[[-w, hp, p], [w, hp, p], [w, hq, q], [-w, hq, q]]]), blue, { m: 4 });
				strip(R - 0.3, 12.02, H + 0.11, H + 0.33, 0.5);
				strip(11.38, r + 0.3, H + 0.33, H + 0.11, 0.42);
				[-0.17, 0.17].forEach((o) => { bar([o, H + 0.12, R - 0.32], [o, H + 0.34, 12.02], 0.04, white, 0.03); bar([o, H + 0.12, r + 0.32], [o, H + 0.34, 11.38], 0.04, white, 0.03); });
				if (i) [[R - 0.36, 1], [r + 0.34, -1]].forEach(([q, s]) => {
					K.add(BX(1.9, 2 * f - 0.36, 0.08), '#a9cbd6', { p: [0, b + f - 0.1, q], m: 4 }).add(BX(1.1, 2.1, 0.06), '#ffe6b4', { p: [0, b + 1.05, q + s * 0.03], m: 6 });
					[-0.97, -0.55, 0, 0.55, 0.97].forEach((o) => K.add(BX(0.06, 2 * f - 0.4, 0.12), white, { p: [o, b + f - 0.12, q + s * 0.02] }));
				});
			});
		}
		// the open hall: pale stone walls, glass above, lamps along the ceiling, a white porch
		spot(gate, 0, 0, () => {
			[-1, 1].forEach((s) => { K.add(BX(0.16, 2 * f, R - r - 0.7), '#ece5d8', { p: [s * 1.36, b + f, (R + r) / 2] }); for (let i = 0; i < 4; i++) K.add(BX(0.03, 1.7, 0.5), '#cfe3e8', { p: [s * 1.27, b + 1.2, 10.5 + i * 0.7], m: 4 }); });
			K.add(BX(2.8, 0.12, R - r - 0.6), white, { p: [0, b + 2 * f - 0.05, (R + r) / 2] }).add(BX(0.24, 0.05, R - r - 1), '#fff0c8', { p: [0, b + 2 * f - 0.13, (R + r) / 2], m: 6 }).add(BX(2.6, 0.04, 6), '#e4ddd0', { p: [0, 0.5, 11.6], m: 14 });
			K.add(BX(3.4, 0.1, 1.2), white, { p: [0, b + 2 * f - 0.28, R + 0.5] });
			[-1.6, 1.6].forEach((q) => K.add(CY(0.06, 0.06, 2.8, 8), white, { p: [q, b + 1.35, R + 0.8] }));
		});
		// ── the garden ──
		K.add(CY(r + 0.42, r + 0.42, 0.3, 72), '#7da355', { p: [0, 0.35, 0] }).add(new T.RingGeometry(r - 0.55, r + 0.4, 72), '#d9cfba', { p: [0, 0.515, 0], r: [-Math.PI / 2, 0, 0] });
		const track = (pts, w, c, h) => { for (let i = 1; i < pts.length; i++) { const [p, q] = pts[i - 1], [u, v] = pts[i], l = Math.hypot(u - p, v - q); K.add(BX(w, 0.02, l + w * 0.6), c, { p: [(p + u) / 2, h, (q + v) / 2], r: [0, Math.atan2(u - p, v - q), 0] }); } };
		const curve = (pts, n = 14) => new T.CatmullRomCurve3(pts.map(([a, c]) => V(a, 0, c))).getPoints(n).map((q) => [q.x, q.z]);
		track(curve([[4.9, 8], [3.2, 5.4], [0.4, 3], [-2.4, 0.9], [-5.4, 0.2], [-9, -1.2]], 18), 0.36, '#dccfb4', 0.515);
		track(curve([[0.4, 3], [-1.2, -1.2], [1.2, -4.4], [4.4, -8]], 14), 0.3, '#dccfb4', 0.52);
		track(curve([[3.2, 5.4], [5.6, 1.6], [6.6, -2.2], [7, -5.8]], 14), 0.3, '#dccfb4', 0.518);
		// the meadow, a bright oval that runs from the stage to the north-east, mown in stripes
		put(2.7, 0.52, -1.6, Math.atan2(5, -8.6), () => { K.add(new T.CircleGeometry(1, 36).rotateX(-Math.PI / 2), '#95c25a', { s: [1.5, 1, 4.6] }); for (let i = -4; i <= 4; i++) K.add(BX(2 * 1.42 * Math.sqrt(1 - (i / 4.7) ** 2), 0.012, 0.5), '#a5cf66', { p: [0, 0.012, i * 0.98] }); });
		// the round pond with its pale rim
		K.add(CY(1.42, 1.42, 0.08, 36), '#d7cbb0', { p: [-3.6, 0.53, -3.2] }).add(CY(1.22, 1.22, 0.04, 36), '#4f93a8', { p: [-3.6, 0.57, -3.2], m: 4 });
		// the two cafés, white crossed roofs over glass
		[[-4.8, 1.5, 0.3], [4.3, 3.3, -0.5]].forEach(([a, c, t]) => put(a, 0.5, c, t, () => { K.add(BX(1.1, 0.62, 0.8), '#54747e', { p: [0, 0.31, 0], m: 4 }).add(BX(1.9, 0.08, 0.9), white, { p: [0, 0.68, 0] }).add(BX(0.9, 0.08, 1.7), white, { p: [0.15, 0.74, 0.05] }); }));
		[[2.6, -7.6, 0.4], [6.7, -4, 0.9], [7.6, -2.4, 1.2], [-0.4, -8, 0.1]].forEach(([a, c, t]) => K.add(BX(0.7, 0.34, 0.5), '#eceae2', { p: [a, 0.67, c], r: [0, t, 0] }));
		// the stage under its rainbow at the south end of the meadow
		put(0.75, 0.5, 2.35, Math.atan2(5, -8.6), () => {
			K.add(CY(2, 2, 0.14, 32), '#efeee9', { p: [0, 0.05, 0] });
			['#61bb46', '#fdb827', '#f5821f', '#e03a3e', '#963d97', '#009ddc'].forEach((c, i) => K.add(new T.TorusGeometry(1.95 - i * 0.17, 0.09, 7, 30, Math.PI), c, { p: [0, 0.1, 0] }));
		});
		const tree = (a, c, q, col) => K.add(CY(0.05, 0.08, 0.5, 5), '#7d5c48', { p: [a, 0.72, c] }).add(SP(q, 7, 5), col, { p: [a, 0.9 + q * 0.8, c], s: [1, 0.95, 1] });
		// the orchard: rows of small round fruit trees in arcs round the stage
		for (let i = 0; i < 4; i++) { const q = 3.1 + i * 0.95, n = 9 + i * 3; for (let k = 0; k < n; k++) { const a = -1.12 + (k / (n - 1)) * 1.62; tree(0.4 + Math.sin(a) * q, 2.4 + Math.cos(a) * q, 0.27, (i + k) % 5 ? '#7fae52' : '#eab6c4'); } }
		// the wood: oaks round the pond and along the ring, clear of the paths, the cafés and the meadow
		const keep = [[-3.6, -3.2, 1.8], [-4.8, 1.5, 1.3], [4.3, 3.3, 1.3], [0.75, 2.35, 2.2], [2.7, -1.6, 1.9], [1, 1.1, 1.6], [4.4, -4.6, 1.8], [2.6, -7.6, 0.7], [6.7, -4, 0.7], [7.6, -2.4, 0.7], [-0.4, -8, 0.7]];
		for (let i = 0; i < 170; i++) {
			const q = Math.sqrt((i + 0.5) / 170) * 8.7, a = i * 2.39996, u = Math.sin(a) * q, v = Math.cos(a) * q;
			if (keep.some(([k, l, m]) => Math.hypot(u - k, v - l) < m)) continue;
			const w = Math.atan2(u - 0.4, v - 2.4);
			if (Math.hypot(u - 0.4, v - 2.4) < 6.5 && w > -1.3 && w < 0.7) continue;
			if (Math.abs(Math.atan2(u, v) - gate) < 0.17) continue;
			tree(u, v, 0.4 + rnd(i) * 0.24, ['#4f7f41', '#5f9348', '#6c9c4b', '#48773f'][i % 4]);
		}
		K.base.identity();
		// solids: the ground, the ring in blocks, the walls and the ceiling of the open hall
		solids.round(x, z, 14.4, y - 3, y + 0.5);
		const at2 = (a, q, w, d, lo, hi, o = 0) => solids.box(x + Math.sin(a) * q + Math.cos(a) * o, z + Math.cos(a) * q - Math.sin(a) * o, a, w, d, y + lo, y + hi);
		for (let i = 2; i <= 38; i++) at2(gate + (i / 40) * TAU, 11.6, 2.12, 4, 0, H + 0.4);
		[-1, 1].forEach((s) => at2(gate, 11.7, 1.7, 3.6, 0, H + 0.4, s * 2.15));
		at2(gate, 11.7, 3, 3.6, b + 2 * f - 0.15, H + 0.4);
		at2(gate, R + 0.5, 3.4, 1.2, b + 2 * f - 0.35, b + 2 * f - 0.2);
		[[-4.8, 1.5], [4.3, 3.3]].forEach(([a, c]) => solids.round(x + a, z + c, 0.8, y, y + 1.3));
	};
	return { zhongmei, market, coffee, wheel, ferry, foellinger, altgeld, alma, blockI, banner, tiktok, ring, sign, letter };
}
