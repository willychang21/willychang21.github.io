// What makes each city itself: its landmarks, built at toy size but true to the real ones.
import * as T from 'three';
import { hex } from './kit.js';
import { rnd } from './terrain.js';
import { SIGNS, SIZE } from './signs.js';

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
	/** Fu Jen's Chung Mei Auditorium: a low white roof with a scalloped edge on 70 curved ribs, over a stone drum with three red doors. */
	const zhongmei = (x, z, ry) => {
		const y = at(x, z) - 0.1,
			white = '#f7f6f1',
			stone = '#a39b8d';
		O(x, y, z, ry);
		const roof = (a, t) => {
				const r = 13 - t * 10.2,
					w = Math.abs(Math.sin(a * 35)) ** 0.7;
				return [Math.sin(a) * r, 6 + 4.4 * t ** 1.1 + w * (0.5 * (1 - t) ** 2 + 0.1), Math.cos(a) * r];
			},
			S = 70 * 6;
		K.add(CY(11.3, 11.8, 2.4, 64), '#bdb5a7', { p: [0, 0.4, 0], m: 5 })
			.add(CY(10.2, 10.2, 5, 64), stone, { p: [0, 3.9, 0], m: 5 })
			.add(CY(10.35, 10.35, 0.95, 64), '#41586a', { p: [0, 5.55, 0], m: 8 })
			.add(CY(10.9, 10.9, 0.32, 64), white, { p: [0, 4.85, 0] })
			.add(
				sheet(S, 14, (u, v) => roof(u * TAU, v)),
				white
			)
			.add(CY(12.8, 10.6, 0.5, 70), '#dcd9d0', { p: [0, 5.86, 0] })
			.add(CY(2.75, 2.75, 0.75, 40), '#5d6c78', { p: [0, 10.6, 0], m: 8 })
			.add(LA([[0, 10.9], [3.5, 10.95], [3.4, 11.15], [1.4, 11.75], [0.5, 12.1], [0, 12.15]], 40), white);
		for (let i = 0; i < 70; i++) {
			const a = (i / 70) * TAU;
			K.add(BX(0.17, 5.2, 0.42), white, { p: [Math.sin(a) * 10.75, 3.6, Math.cos(a) * 10.75], r: [-0.13 * Math.cos(a), a, 0.13 * Math.sin(a)] });
		}
		// the pierced white screens each side of the doors
		for (let i = -9; i < 10; i++) if (Math.abs(i) > 5) turned(i * 0.092, () => {
			for (let k = 0; k < 5; k++) K.add(new T.TorusGeometry(0.3, 0.09, 6, 14), white, { p: [0, 1.95 + k * 0.62, 11.05] });
		});
		// the canopy reaches out past the edge of the roof, so that no scallop comes through the name
		K.add(BX(11.6, 4.4, 2.6), stone, { p: [0, 3.4, 10.1], m: 5 })
			.add(BX(12.6, 2.15, 3), white, { p: [0, 6.38, 11.8] })
			.add(BX(12.9, 0.18, 3.3), '#dcd9d0', { p: [0, 7.5, 11.8] });
		[-3.7, 0, 3.7].forEach((q, i) => {
			K.add(BX(2.1, 2.1, 0.24), '#d11f1f', { p: [q, 2.6, 11.42], m: 7 })
				.add(CY(1.05, 1.05, 0.24, 28), '#d11f1f', { p: [q, 3.6, 11.42], r: [Math.PI / 2, 0, 0] })
				.add(new T.TorusGeometry(1.1, 0.1, 8, 24, Math.PI), '#7d766b', { p: [q, 3.6, 11.5] })
				.add(BX(0.05, 3, 0.05), '#8f1212', { p: [q, 3, 11.56] });
			sign(['zhong', 'mei', 'tang'][i], 1.6, 1.6, [q, 6.42, 13.36]);
		});
		steps(13, 8, 11.5);
		// the crest on its slab, down the middle of the stairs
		const tilt = Math.atan2(1.6, 3.4);
		K.add(BX(3.5, 0.3, 4), '#8d9096', { p: [0, 0.98, 13.35], r: [tilt, 0, 0] });
		sign('fju', 2.9, 2.9, [0, 1.17, 13.42], [tilt - Math.PI / 2, 0, 0]);
		[-1, 1].forEach((s) => K.add(BX(0.3, 1.5, 4.2), white, { p: [s * 6.7, 1, 13.4], r: [tilt, 0, 0] }));
		// the name of the university, on a wall by the path
		K.add(BX(6.4, 1.9, 0.5), '#7c4a3a', { p: [-9.6, 0.85, 17], r: [0, 0.3, 0], m: 5 }).add(BX(6.8, 0.2, 0.8), '#d8cfbf', { p: [-9.6, 1.85, 17], r: [0, 0.3, 0] });
		sign('fujen', 4.8, 1.6, [-9.52, 0.95, 17.27], [0, 0.3, 0]);
		K.base.identity();
		solids.round(x, z, 11.6, y - 3, y + 6);
		solids.round(x, z, 12.6, y + 5, y + 11);
		solids.round(x, z, 4, y + 5, y + 12.2);
		solids.box(x, z, ry, 13.6, 5.6, y - 3, y + 7.7, 0, 9.8);
		solids.box(x, z, ry, 13.2, 3.6, y + 5.2, y + 7.7, 0, 11.8);
		solids.box(x, z, ry, 13.6, 3.6, y - 3, y + 1.9, 0, 13.4);
		solids.box(x, z, ry + 0.3, 6.8, 0.8, y - 3, y + 2, -9.6 * Math.cos(0.3) - 17 * Math.sin(0.3), 17 * Math.cos(0.3) - 9.6 * Math.sin(0.3));
	};
	/** A Taiwanese shophouse: an arcade at street level, window grilles, a hanging sign, a tin shed and a water tank on the roof. */
	const shophouse = (x, z, ry, { f = 3, wall = '#efe3c0', sign: n = 0 }) => {
		const w = 6.4,
			d = 7.4,
			H = 3.1 + (f - 1) * 2.7,
			y = Math.min(at(x - 3, z - 3), at(x + 3, z + 3), at(x - 3, z + 3), at(x + 3, z - 3)) - 0.05,
			trim = '#f4efe4',
			R = (i) => rnd(i + x * 2.3 + z);
		O(x, y, z, ry);
		K.add(BX(w + 0.2, 2.4, d + 0.2), '#a9a196', { p: [0, -1.05, 0], m: 5 })
			.add(BX(w, H - 3, d), wall, { p: [0, 3 + (H - 3) / 2, 0], m: 1 })
			.add(BX(w, 3, d - 2), '#d9cfbd', { p: [0, 1.5, -1], m: 1 })
			.add(BX(w - 0.8, 2.3, 0.08), '#ffe2a6', { p: [0, 1.35, d / 2 - 1.96], m: 6 })
			.add(BX(w + 0.24, 0.3, 0.24), trim, { p: [0, 3.05, d / 2 + 0.02] });
		[-1, 1].forEach((s) => K.add(BX(0.55, 3, 0.55), trim, { p: [s * (w / 2 - 0.28), 1.5, d / 2 - 0.28], m: 1 }));
		// the counter and what is on it
		K.add(BX(3.4, 0.9, 0.7), '#c8cdd0', { p: [-0.8, 0.55, d / 2 - 1.3] }).add(BX(3.6, 0.1, 0.9), '#8d5a3a', { p: [-0.8, 1.05, d / 2 - 1.3], m: 2 });
		for (let i = 0; i < 6; i++)
			K.add(CY(0.16, 0.13, 0.36, 12), ['#d9a877', '#f2e3cf', '#c98a55'][i % 3], { p: [-2.1 + i * 0.5, 1.28, d / 2 - 1.3] }).add(SP(0.16, 10, 6), '#ffffff', {
				p: [-2.1 + i * 0.5, 1.46, d / 2 - 1.3],
				s: [1, 0.5, 1]
			});
		for (let j = 1; j < f; j++) {
			const wy = 3 + (j - 1) * 2.7 + 1.5;
			for (const s of [-1, 0, 1]) {
				K.add(BX(1.62, 1.5, 0.1), trim, { p: [s * 1.95, wy, d / 2 + 0.02] }).add(BX(1.44, 1.32, 0.06), '#3f6f8e', { p: [s * 1.95, wy, d / 2 + 0.07], m: 4 });
				// the cage of bars, with plants in some
				for (let b = 0; b < 6; b++) K.add(BX(0.035, 1.5, 0.035), '#e9ecec', { p: [s * 1.95 - 0.72 + b * 0.288, wy, d / 2 + 0.5] });
				for (let b = 0; b < 3; b++) K.add(BX(1.5, 0.035, 0.035), '#e9ecec', { p: [s * 1.95, wy - 0.74 + b * 0.74, d / 2 + 0.5] });
				K.add(BX(1.54, 0.07, 0.55), '#cfd4d4', { p: [s * 1.95, wy - 0.76, d / 2 + 0.28] });
				if (R(j * 5 + s) > 0.45)
					for (let q = 0; q < 5; q++) K.add(SP(0.15, 7, 5), q % 2 ? '#5f9d45' : '#7ab552', { p: [s * 1.95 - 0.5 + q * 0.25, wy - 0.56, d / 2 + 0.3] });
				else
					K.add(BX(0.8, 0.55, 0.4), '#eceee9', { p: [s * 1.95, wy - 0.45, d / 2 + 0.26] }).add(CY(0.2, 0.2, 0.05, 16), '#9aa3a5', {
						p: [s * 1.95 + 0.12, wy - 0.45, d / 2 + 0.48],
						r: [Math.PI / 2, 0, 0]
					});
			}
			for (const s of [-1, 1]) win((s * w) / 2, wy, -0.5, (s * Math.PI) / 2, trim, null, 0, 1.1, 1.1);
			win(0, wy, -d / 2, Math.PI, trim, null, 0, 1.4, 1.1);
			K.add(BX(w + 0.1, 0.16, d + 0.1), trim, { p: [0, 3 + (j - 1) * 2.7, 0] });
		}
		// the signs: one hangs over the street, both faces lit
		const sh = Math.min(4.6, H - 3.4),
			sy = 3.5 + sh / 2,
			sx = w / 2 - 0.25,
			sz = d / 2 + 1.1;
		K.add(BX(0.22, sh + 0.1, 1.25), '#6b6f76', { p: [sx, sy, sz] });
		[-1, 1].forEach((s) => sign('shop' + n, 1.15, sh, [sx + s * 0.13, sy, sz], [0, (s * Math.PI) / 2, 0], 6));
		K.add(BX(0.08, 0.08, 1), '#6b6f76', { p: [sx, sy + sh * 0.35, d / 2 + 0.5] }).add(BX(0.08, 0.08, 1), '#6b6f76', { p: [sx, sy - sh * 0.35, d / 2 + 0.5] });
		[-1.6, 0, 1.6].forEach((q, i) => lantern(q - 0.5, 2.5, d / 2 - 0.1, i % 2 ? '#ffcf5e' : '#e8402f', 1));
		// the roof
		K.add(BX(w + 0.16, 0.7, 0.18), wall, { p: [0, H + 0.3, d / 2], m: 1 }).add(BX(w + 0.16, 0.7, 0.18), wall, { p: [0, H + 0.3, -d / 2], m: 1 });
		[-1, 1].forEach((s) => K.add(BX(0.18, 0.7, d), wall, { p: [(s * w) / 2, H + 0.3, 0], m: 1 }));
		K.add(BX(w * 0.62, 1.9, d * 0.5), '#7fae9a', { p: [-0.8, H + 0.95, -1.2], m: 7 })
			.add(BX(w * 0.68, 0.12, d * 0.58), '#c9573f', { p: [-0.8, H + 2, -1.2], r: [0.08, 0, 0], m: 7 })
			.add(CY(0.62, 0.62, 1.3, 20), '#d7dde0', { p: [2.1, H + 1.35, -2], k: 1 })
			.add(SP(0.62, 16, 8), '#e4e9eb', { p: [2.1, H + 2, -2], s: [1, 0.4, 1], k: 1 });
		[[-0.4, -0.4], [0.4, -0.4], [-0.4, 0.4], [0.4, 0.4]].forEach(([a, b]) => K.add(BX(0.08, 0.8, 0.08), '#7b8387', { p: [2.1 + a, H + 0.35, -2 + b] }));
		K.base.identity();
		solids.box(x, z, ry, w + 0.3, d + 1.4, y - 4, y + H + 0.7, 0, 0.6);
		solids.box(x, z, ry, w + 0.3, d + 0.3, y + H, y + H + 2.5);
		solids.box(x, z, ry, 0.5, 1.6, y + 3, y + 3.6 + sh, sx, sz);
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
			.add(CY(9.4, 9.4, 7.4, 56), brick, { p: [0, 4.5, 0], m: 5 })
			.add(CY(9.9, 9.7, 0.7, 56), lime, { p: [0, 8.2, 0] })
			.add(CY(8.7, 8.9, 1.4, 56), brick, { p: [0, 9.1, 0], m: 5 })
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
					.add(BX(0.6, 6.4, 0.24), brick, { p: [1.65, 4.6, 9.4], r: [0, 0.17, 0], m: 5 });
			});
		}
		// the front, on the Quad
		K.add(BX(13, 7.6, 4), brick, { p: [0, 4.4, 8.4], m: 5 })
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
				.add(SP(r * 0.45, 10, 8), dk, { p: [px, py + r * 0.3, pz - r * 1.2], k: 1 });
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
				.add(SP(0.17, 10, 8), br, { p: [s * 2.2, 5.04, 0.88], k: 1 })
				// the sleeves hang from her arms
				.add(EX([[0, 0.05], [0.5, 0], [0.95, 0.12], [0.93, -0.3], [0.72, -0.85], [0.42, -0.78], [0.12, -0.45]], 0.12, 0.05), br, { p: [s * 0.6, 4.62, 0.5], r: [0, s > 0 ? -0.24 : Math.PI + 0.24, 0], k: 1 });
			robe(s * 1.25, -0.75, 2.9, 0.6);
			head(s * 1.25, 5.05, -0.7, 0.32);
		});
		K.add(TUBE([[0.85, 4.35, -0.6], [0, 4.1, -0.45], [-0.85, 4.35, -0.6]], 0.13, 12, 8), br, { k: 1 });
		K.add(BX(1.9, 2.4, 0.3), dk, { p: [0, 3.2, -0.55], k: 1 });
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
	/** NVIDIA's headquarters: a triangle under a rippling roof that is itself all triangles. */
	const nvidia = (x, z, ry) => {
		const y = at(x, z) - 0.1,
			L = 25,
			n = 10,
			h = (L * Math.sqrt(3)) / 2,
			// corner towards the back, a flat side to the front
			P = (i, j) => [((j - i) / 2 / n) * L * 1 + 0, ((i + j) / n) * h - h * 0.667],
			top = (i, j) => 6.3 + 1.1 * Math.sin(i * 1.15 + 0.4) * Math.cos(j * 1.05) + (i + j === n ? 0.5 : 0);
		O(x, y, z, ry);
		const pos = [],
			col = [];
		const v = (i, j, up = 0, m = null, t = 0) => {
			const [a, b] = P(i, j),
				q = [a, top(i, j) + up, b];
			return m ? q.map((e, k) => e + (m[k] + (k === 1 ? up : 0) - e) * t) : q;
		};
		const tri = (a, b, c, dark) => {
			const A = v(...a),
				Q = v(...b),
				C = v(...c),
				m = A.map((e, k) => (e + Q[k] + C[k]) / 3),
				shade = 0.93 + 0.07 * rnd(a[0] * 7 + a[1] * 3 + (dark ? 1 : 0));
			pos.push(...A, ...C, ...Q);
			for (let k = 0; k < 3; k++) col.push(...hex('#eef0ee').map((e) => e * shade));
			if (dark) {
				pos.push(...v(...a, 0.05, m, 0.42), ...v(...c, 0.05, m, 0.42), ...v(...b, 0.05, m, 0.42));
				for (let k = 0; k < 3; k++) col.push(...hex('#33475a'));
			}
		};
		for (let i = 0; i < n; i++)
			for (let j = 0; i + j < n; j++) {
				tri([i, j], [i + 1, j], [i, j + 1], (i + 2 * j) % 3 === 0);
				if (i + j < n - 1) tri([i + 1, j], [i + 1, j + 1], [i, j + 1], (i + j) % 3 === 1);
			}
		for (let k = 0; k < pos.length; k += 9) {
			const g = new T.BufferGeometry();
			g.setAttribute('position', new T.Float32BufferAttribute(pos.slice(k, k + 9), 3));
			g.computeVertexNormals();
			K.add(g, col.slice(k, k + 3));
		}
		// the white edge of the roof, and glass set back under it
		const corners = [P(0, 0), P(n, 0), P(0, n)];
		const wallAt = 0.86;
		corners.forEach((a, i) => {
			const b = corners[(i + 1) % 3],
				len = Math.hypot(b[0] - a[0], b[1] - a[1]),
				ang = Math.atan2(-(b[1] - a[1]), b[0] - a[0]),
				m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
			K.add(BX(len * wallAt, 5.6, 0.3), '#2f5f73', { p: [m[0] * wallAt, 3, m[1] * wallAt], r: [0, ang, 0], m: 8 }).add(BX(len * wallAt, 0.35, 0.5), '#eef0ee', { p: [m[0] * wallAt, 3.1, m[1] * wallAt], r: [0, ang, 0] });
		});
		for (let k = 0; k < n; k++)
			[[[k, 0], [k + 1, 0]], [[0, k], [0, k + 1]], [[k, n - k], [k + 1, n - k - 1]]].forEach(([a, b]) => K.add(TUBE([v(...a), v(...b)], 0.17, 1, 6), '#ffffff'));
		for (let k = 1; k < n; k += 2) {
			const [a, b] = P(k, n - k);
			K.add(TUBE([[a * 0.97, 0, b * 0.95], [a * 0.96, 3.4, b * 0.94], [a, top(k, n - k), b]], 0.16, 6, 8), '#ffffff');
		}
		K.add(BX(L + 3, 1.2, 3), '#c9c3b7', { p: [0, -0.2, h * 0.333 + 0.4], m: 5 });
		K.add(BX(8.6, 2.3, 0.7), '#1b1d20', { p: [-3.4, 1.7, h * 0.333 + 3.6] }).add(BX(8.8, 0.14, 0.8), '#76b900', { p: [-3.4, 0.62, h * 0.333 + 3.6], m: 6 });
		sign('nvidia', 7.2, 1.98, [-3.4, 1.78, h * 0.333 + 3.97], [0, 0, 0], 6);
		K.base.identity();
		solids.outline([P(0, 0), P(n, 0), P(0, n)].map((p) => [p[0] * 1.02, p[1] * 1.02]).sort((a, b) => Math.atan2(a[1], a[0]) - Math.atan2(b[1], b[0])), x, z, ry, y - 3, y + 8.4);
		solids.box(x, z, ry, 8.8, 0.9, y - 2, y + 3, -3.4, h * 0.333 + 3.6);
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
	return { zhongmei, shophouse, market, coffee, wheel, ferry, foellinger, altgeld, alma, blockI, banner, tiktok, nvidia, ring };
}
