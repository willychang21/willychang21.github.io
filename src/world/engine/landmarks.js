// What makes each city itself: its landmarks, built at toy size but true to the real ones.
import * as T from 'three';
import { gables } from './campus.js';
import { masonry } from './taiwan.js';
import { capitals } from './capitals.js';
import { stalls } from './stalls.js';
import { rnd } from './terrain.js';
import { SIGNS, SIZE } from './signs.js';
import { STROKES } from './strokes.js';

export function landmarks(K, at, B, solids, signs) {
	const { BX, CY, SP, LA, TUBE, EX, O, faces, bar: beam, V } = B,
		{ put, slab, arch, cloth } = masonry(K, B),
		{ flat, bar, roof, hoop, solidRoof, sash } = gables(K, B),
		{ trim, small, words, price, card, lamp, goods, produce, ristra, florist, planter, fishmonger, bag, cup, basket, rachel } = stalls(K, B),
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

	// ── Taipei ──────────────────────────────────────────────────────────────
	/**
	 * Fu Jen's Chung Mei Auditorium: a round hall of rubble stone on a raised terrace, under a white roof folded into 72 arches
	 * (counted on a satellite picture), with a gate and a fan of stairs on each of its four sides. Only the south gate, our front, has the
	 * name over it; the crest lies on the middle of the stairs of the south and the north gate. Everything is set out in steps of one arch.
	 */
	const zhongmei = (x, z, ry) => {
		const y = at(x, z) - 0.1,
			white = '#f7f6f1',
			stone = '#a39d92',
			ARCHES = 72,
			ARCH = TAU / ARCHES,
			F = 1.7,
			GATE = 3.4 * ARCH,
			GATES = [0, 1, 2, 3].map((i) => (i * TAU) / 4),
			/** A band round the middle from angle a to b, radius r to R, h high. */
			arc = (a, c, r, R, h) => new T.ExtrudeGeometry(new T.Shape().absarc(0, 0, R, a, c, false).absarc(0, 0, r, c, a, true), { depth: h, bevelEnabled: false, curveSegments: 20 }).rotateX(-Math.PI / 2).rotateY(Math.PI / 2),
			/** Something of cross-section w by h laid from p to q. */
			bar = (p, q, w, h, c, o = {}) => {
				const A = new T.Vector3(...p),
					D = new T.Vector3(...q).sub(A),
					M = K.base.clone();
				K.base.multiply(new T.Matrix4().makeRotationY(Math.atan2(D.x, D.z)).setPosition(A.addScaledVector(D, 0.5))).multiply(new T.Matrix4().makeRotationX(-Math.atan2(D.y, Math.hypot(D.x, D.z))));
				K.add(BX(w, h, D.length()), c, o);
				K.base.copy(M);
			};
		O(x, y, z, ry);
		// the terrace: a pale slab on posts, with the dark ground floor set back under it
		K.add(CY(12.9, 12.9, 2, 72, true), '#3d3b38', { p: [0, 0.5, 0] })
			.add(CY(14.2, 14.2, 0.3, 72), '#dcd7ca', { p: [0, F - 0.15, 0] })
			.add(CY(14.26, 14.26, 0.1, 72, true), '#f0ece1', { p: [0, F - 0.06, 0] });
		// the round wall, the parapet under the windows, the windows, and the white beam that carries the roof
		K.add(CY(12.5, 12.4, 2.7, 72, true), stone, { p: [0, F + 1.35, 0], m: 15 })
			.add(CY(12.62, 12.62, 0.5, 72), stone, { p: [0, 4.55, 0], m: 15 })
			.add(CY(12.3, 12.3, 0.95, 72, true), '#6d858c', { p: [0, 5.2, 0], m: 4 })
			.add(CY(13.3, 13.12, 0.6, 72), white, { p: [0, 5.95, 0] });
		const eave = 13.42,
			fold = (u, v) => {
				const a = (u - 0.5) * ARCH,
					r = eave - v * 8.7;
				return [Math.sin(a) * r, 6.24 + 3 * v + Math.sqrt(Math.max(0, 1 - (2 * u - 1) ** 2)) * 0.52 * (1 - 0.82 * v), Math.cos(a) * r];
			};
		for (let i = 0; i < ARCHES; i++) turned((i + 0.5) * ARCH, () => {
			// one arch of the roof, its lip, and the dark behind it
			K.add(sheet(8, 5, fold), white);
			K.add(sheet(8, 1, (u, v) => { const p = fold(u, 0.002); return [p[0] * (1 - 0.03 * v), 6.24 + (p[1] - 6.24) * (1 - 0.13 * v), eave + 0.01 - (u - 0.5) ** 2 * 0.1]; }), '#e3e1da');
			K.add(new T.CircleGeometry(1, 10, 0, Math.PI), '#20282c', { p: [0, 6.24, eave - 0.3], s: [0.56, 0.49, 1] });
			K.add(BX(0.03, 0.44, 0.03), '#59636a', { p: [0, 6.45, eave - 0.27] });
			// two panes, with a frame between
			K.add(BX(0.05, 0.95, 0.06), '#d9dcd8', { p: [0, 5.2, 12.32] }).add(BX(1.05, 0.05, 0.06), '#c9ccc8', { p: [0, 4.84, 12.32] });
		});
		for (let i = 0; i < ARCHES; i++) turned(i * ARCH, () => {
			// between two arches: a pier of stone, a lamp on the beam, and a post under the terrace
			K.add(BX(0.24, 0.95, 0.3), '#8d8577', { p: [0, 5.2, 12.42] });
			K.add(CY(0.05, 0.07, 0.2, 6), '#2a2d2f', { p: [0, 6.34, 13.3] }).add(SP(0.075, 5, 3), '#2a2d2f', { p: [0, 6.48, 13.33] });
			if (i % 2) K.add(BX(0.2, 1.5, 0.2), '#a8a294', { p: [0, 0.7, 13.75] });
		});
		// the lantern on the top: a ring of windows under a flat cone with folds of its own
		K.add(CY(4.75, 4.85, 0.3, 48), white, { p: [0, 9.3, 0] })
			.add(CY(4.5, 4.5, 0.6, 48, true), '#46565e', { p: [0, 9.7, 0], m: 4 })
			.add(CY(5.2, 5.12, 0.16, 48), white, { p: [0, 10.06, 0] })
			.add(CY(0.18, 5.12, 1.2, 36, true), '#f1efe8', { p: [0, 10.74, 0] })
			.add(CY(0.2, 0.24, 0.12, 12), white, { p: [0, 11.38, 0] })
			.add(CY(0.025, 0.045, 0.9, 6), '#8b9296', { p: [0, 11.85, 0] });
		for (let i = 0; i < 36; i++) turned((i / 36) * TAU, () => {
			K.add(BX(0.2, 0.6, 0.12), white, { p: [0, 9.7, 4.54] });
			bar([0, 10.17, 5.1], [0, 11.33, 0.2], 0.05, 0.05, white);
		});
		// screens of white blocks with round holes: one on each side of every gate, and one half way to the next
		GATES.forEach((g) => [-24.6, 24.6, 45].forEach((deg) => turned(g + (deg * Math.PI) / 180, () => {
			K.add(BX(2.35, 2.62, 0.16), white, { p: [0, F + 1.36, 12.46] });
			for (let u = 0; u < 11; u++) for (let v = 0; v < 12; v++) K.add(new T.CircleGeometry(0.08, 6), '#2b383e', { p: [(u - 5) * 0.206, F + 0.2 + v * 0.21, 12.55] });
		})));
		const door = (r, h) => new T.ExtrudeGeometry(new T.Shape().moveTo(-r, 0).lineTo(r, 0).lineTo(r, h).absarc(0, h, r, 0, Math.PI, false).lineTo(-r, 0), { depth: 0.1, bevelEnabled: false, curveSegments: 16 }),
			RED = '#c31c22',
			DARK = '#8b1016',
			crest = (w, [edge, field, cross] = ['#d9bb72', '#e9e4d6', '#b8923f']) => {
				// the shield, quartered, on whatever it is let into
				const shape = (q) => new T.Shape().moveTo(-0.5 * q, 0.5 * q).lineTo(0.5 * q, 0.5 * q).lineTo(0.5 * q, 0).quadraticCurveTo(0.46 * q, -0.42 * q, 0, -0.64 * q).quadraticCurveTo(-0.46 * q, -0.42 * q, -0.5 * q, 0);
				K.add(new T.ExtrudeGeometry(shape(w), { depth: 0.05, bevelEnabled: false, curveSegments: 5 }), edge)
					.add(new T.ExtrudeGeometry(shape(w * 0.84), { depth: 0.07, bevelEnabled: false, curveSegments: 5 }), field)
					.add(BX(w * 0.07, w * 0.92, 0.03), cross, { p: [0, -w * 0.04, 0.085] })
					.add(BX(w * 0.84, w * 0.07, 0.03), cross, { p: [0, w * 0.02, 0.085] });
			};
		GATES.forEach((g, side) => turned(g, () => {
			const front = side === 0,
				slab = side % 2 === 0;
			// three red doors in the round wall
			[-1, 0, 1].forEach((q) => turned((q * 10.9 * Math.PI) / 180, () => {
				const r = q ? 0.68 : 0.8,
					h = q ? 1.08 : 1.42;
				K.add(door(r + 0.09, h), '#7b7468', { p: [0, F, 12.42] }).add(door(r, h), RED, { p: [0, F, 12.47] });
				for (let i = -3; i < 4; i++) K.add(BX(i ? 0.012 : 0.04, h + (q ? 0.5 : 0) - (i ? 0.04 : 0), 0.03), DARK, { p: [i * r * 0.26, F + (h + (q ? 0.5 : 0)) / 2, 12.575] });
				if (!q) {
					K.add(BX(2 * r, 0.07, 0.05), DARK, { p: [0, F + h, 12.58] });
					// the middle door carries the shield at the front; at the other gates its arch is glazed
					if (front) {
						const M = K.base.clone();
						K.base.multiply(new T.Matrix4().makeTranslation(0, F + h + 0.38, 12.57));
						crest(0.42);
						K.base.copy(M);
					} else {
						K.add(new T.CircleGeometry(r * 0.88, 16, 0, Math.PI), '#6d858c', { p: [0, F + h + 0.05, 12.585], m: 4 });
						[-0.3, 0.3].forEach((e) => K.add(BX(0.05, r * 0.8, 0.04), RED, { p: [e, F + h + r * 0.38, 12.6] }));
					}
				}
				[-0.09, 0.09].forEach((e) => K.add(BX(0.03, 0.24, 0.05), '#d2a24c', { p: [e, F + 0.85, 12.6], k: 1 }));
			}));
			// the canopy follows the curve of the wall, with lamps under it and blocks of concrete along its edge
			K.add(arc(-GATE, GATE, 12.45, 14, 0.17), '#e6e2d7', { p: [0, 4.3, 0] }).add(arc(-GATE + 0.02, GATE - 0.02, 12.45, 13.8, 0.1), '#c9c4b7', { p: [0, 4.21, 0] });
			[-2, 0, 2].forEach((q) => turned(q * ARCH, () => K.add(BX(0.8, 0.05, 0.26), '#fff4d8', { p: [0, 4.2, 13.2], m: 6 })));
			[-3, -1, 1, 3].forEach((q) => turned(q * ARCH * 1.02, () => K.add(BX(0.46, 0.46, 0.4), '#c2bcae', { p: [0, 4.7, 13.72] })));
			// The name, from the right, as it has stood since the letters were put on white boards. It is Chiang Kai-shek's own hand.
			if (front) {
				[['中', 1, 0.94], ['美', 0, 1.12], ['堂', -1, 1.04]].forEach(([c, q, wide]) => turned(q * 2 * ARCH, () => {
					K.add(BX(1.02, 1.02, 0.07), '#f6f4ee', { p: [0, 5.42, 13.82] });
					letter(c, 0.86, 0.08, '#c9211d', [0, 5.42, 13.88], { fat: 20, wide });
					[-0.22, 0.22].forEach((e) => K.add(BX(0.035, 0.6, 0.035), '#5a6064', { p: [e, 4.7, 13.78] }));
				}));
				// his signature, a narrow board before the first letter
				turned(-2.55 * ARCH, () => K.add(BX(0.15, 0.42, 0.05), '#c9211d', { p: [0, 5.5, 13.84] }).add(BX(0.15, 0.17, 0.05), '#f6f4ee', { p: [0, 5.2, 13.84] }).add(BX(0.03, 0.7, 0.03), '#5a6064', { p: [0, 4.78, 13.82] }));
			}
			// the stairs widen on their way down
			const N = 9,
				A = 13.75,
				E = 18,
				half = (d) => 3.95 + ((d - A) / (E - A)) * 1.5;
			for (let i = 0; i < N; i++) {
				const d = A + ((E - A) / N) * (i + 0.5),
					top = F - (F / N) * (i + 0.12);
				K.add(BX(2 * half(d), top + 0.5, (E - A) / N + 0.004), '#cbc6bb', { p: [0, top / 2 - 0.25, d], m: 13 });
				K.add(BX(2 * half(d) - 0.02, 0.03, 0.05), '#8f8b82', { p: [0, top + 0.004, d + (E - A) / N / 2 - 0.03] });
			}
			[-1, 1].forEach((s) => {
				const a = [s * (half(A) + 0.08), F + 0.12, A],
					c = [s * (half(E) + 0.08), 0.18, E + 0.05],
					up = (p, h) => [p[0], p[1] + h, p[2]];
				// a low white kerb over a wall of rubble, a black rail, and at the front the red boards of the university
				K.add(new T.ExtrudeGeometry(new T.Shape().moveTo(0, -0.4).lineTo(Math.hypot(E - A, 1.5), -0.4).lineTo(Math.hypot(E - A, 1.5), 0.1).lineTo(0, F), { depth: 0.12, bevelEnabled: false }), '#9b9385', { p: [a[0] - 0.05, 0, A], r: [0, Math.atan2(-(E - A), s * 1.5), 0], m: 15 });
				bar(a, c, 0.2, 0.2, '#e9e6dc');
				bar(up(a, 0.72), up(c, 0.72), 0.06, 0.06, '#24282a');
				for (let i = 0; i < 6; i++) { const q = i / 5; K.add(BX(0.045, 0.72, 0.045), '#24282a', { p: [a[0] + (c[0] - a[0]) * q, a[1] + (c[1] - a[1]) * q + 0.36, a[2] + (c[2] - a[2]) * q] }); }
				if (front) {
					bar([a[0] - s * 0.02, a[1] + 0.4, a[2]], [c[0] - s * 0.02, c[1] + 0.4, c[2]], 0.07, 0.46, '#7e1c22');
					bar([a[0] - s * 0.07, a[1] + 0.4, a[2] + 0.5], [c[0] - s * 0.07, c[1] + 0.4, c[2] - 0.5], 0.03, 0.1, '#e8dcc0');
				}
				// the rail turns along the terrace; at the front it carries a board with three squares
				turned(s * (GATE + 0.05), () => {
					K.add(BX(1.7, 0.06, 0.06), '#24282a', { p: [s * 0.7, F + 0.84, 14.05] });
					if (front) {
						K.add(BX(1.6, 0.56, 0.08), '#7e1c22', { p: [s * 0.8, F + 0.42, 14.1] });
						[-0.4, 0, 0.4].forEach((e) => K.add(BX(0.27, 0.3, 0.03), '#efe6d2', { p: [s * 0.8 + e, F + 0.42, 14.15] }).add(BX(0.13, 0.15, 0.03), '#7e1c22', { p: [s * 0.8 + e, F + 0.42, 14.165] }));
					}
				});
			});
			if (slab) {
				// the crest, cut in relief in a slab of grey terrazzo down the middle of the stairs, right before the middle door
				const M = K.base.clone(),
					L = Math.hypot(E - A, F) - 0.1;
				K.base.multiply(new T.Matrix4().makeTranslation(0, F / 2 + 0.21, (A + E) / 2 + 0.03)).multiply(new T.Matrix4().makeRotationX(-Math.PI / 2 + Math.atan2(F, E - A)));
				K.add(BX(1.9, L, 0.34), '#bdbcb5', { p: [0, 0, -0.12], m: 13 });
				[-1, 1].forEach((s) => K.add(BX(0.09, L, 0.4), '#e6e6e0', { p: [s * 0.98, 0, -0.12] }).add(BX(0.03, L, 0.41), '#4d6c93', { p: [s * 0.92, 0, -0.12] }));
				const cut = '#75797a';
				[-1, 1].forEach((s) => {
					const way = (t) => { const a = -Math.PI / 2 + s * (0.16 + t * 2.35); return [Math.cos(a) * 0.72, Math.sin(a) * 0.86 + 0.18, a]; };
					K.add(TUBE(Array.from({ length: 8 }, (_, i) => [...way(i / 7).slice(0, 2), 0.06]), 0.018, 14, 4), cut);
					for (let i = 0; i < 12; i++) {
						const [px, py, a] = way(i / 11.5);
						[-1, 1].forEach((e) => K.add(SP(1, 5, 3), cut, { p: [px + Math.cos(a) * e * 0.085, py + Math.sin(a) * e * 0.085, 0.055], r: [0, 0, a + (s > 0 ? 0 : Math.PI) - e * s * 0.6 * (s > 0 ? 1 : -1)], s: [0.042, 0.115, 0.03] }));
					}
					// the ribbon under the wreath, in three folds
					K.add(BX(0.5, 0.11, 0.06), cut, { p: [s * 0.52, -0.98, 0.05], r: [0, 0, s * 0.16] });
				});
				K.add(BX(0.78, 0.12, 0.08), '#8b8f8f', { p: [0, -0.87, 0.05] });
				K.base.multiply(new T.Matrix4().makeTranslation(0, 0.2, 0.05));
				crest(0.66, ['#7c8081', '#d3d1c8', '#a58d55']);
				K.base.copy(M);
			}
		}));
		// the rail round the terrace, open at the gates
		const from = GATE + 0.13;
		GATES.forEach((g) => {
			[0.42, 0.84].forEach((h) => K.add(TUBE(Array.from({ length: 13 }, (_, i) => { const a = g + from + (i / 12) * (TAU / 4 - 2 * from); return [Math.sin(a) * 14.05, F + h, Math.cos(a) * 14.05]; }), 0.03, 30, 5), '#30363a'));
			for (let i = 0; i < 10; i++) turned(g + from + (i / 9) * (TAU / 4 - 2 * from), () => K.add(BX(0.05, 0.84, 0.05), '#30363a', { p: [0, F + 0.42, 14.05] }));
		});
		// the name of the university, on a wall by the path
		const wall = [-10.2, 18.4];
		K.add(BX(6.4, 2.5, 0.5), '#7c4a3a', { p: [wall[0], 0.55, wall[1]], r: [0, 0.3, 0], m: 5 }).add(BX(6.8, 0.2, 0.8), '#d8cfbf', { p: [wall[0], 1.85, wall[1]], r: [0, 0.3, 0] });
		sign('fujen', 4.8, 1.6, [wall[0] + 0.08, 0.95, wall[1] + 0.27], [0, 0.3, 0]);
		K.base.identity();
		solids.round(x, z, 14.25, y - 3, y + F + 0.86);
		solids.round(x, z, 12.75, y - 3, y + 6.3);
		solids.round(x, z, 13.5, y + 5.6, y + 7);
		solids.round(x, z, 9.4, y + 5.4, y + 8.3);
		solids.round(x, z, 5.25, y + 5, y + 11.5);
		GATES.forEach((g) => {
			solids.box(x, z, ry + g, 8.4, 2, y + 4.1, y + 6, 0, 13.1);
			solids.outline([[-4.1, 13], [4.1, 13], [5.65, 18.1], [-5.65, 18.1]], x, z, ry + g, y - 3, y + F + 0.95);
		});
		solids.box(x, z, ry + 0.3, 6.8, 0.8, y - 3, y + 2, wall[0] * Math.cos(0.3) - wall[1] * Math.sin(0.3), wall[1] * Math.cos(0.3) + wall[0] * Math.sin(0.3));
	};
	// ── Seattle ─────────────────────────────────────────────────────────────
	/** A flat window: a frame, its glass and its bars, on a wall that faces +z here. */
	const pane = (x, y, z, w, h, frame, cols = 2, rows = 2, glass = '#46616f') => {
		K.add(cols * rows > 9 ? new T.PlaneGeometry(w + 0.16, h + 0.16) : BX(w + 0.16, h + 0.16, 0.07), frame, { p: [x, y, z + (cols * rows > 9 ? 0.034 : 0)] }).add(new T.PlaneGeometry(w, h), glass, { p: [x, y, z + 0.056], m: 4 });
		for (let i = 1; i < cols; i++) K.add(new T.PlaneGeometry(0.05, h), frame, { p: [x + (i / cols - 0.5) * w, y, z + 0.078] });
		for (let i = 1; i < rows; i++) K.add(new T.PlaneGeometry(w, 0.05), frame, { p: [x, y + (i / rows - 0.5) * h, z + 0.078] });
	};
	/**
	 * Pike Place Market, Pike Street and Pike Place, Seattle, as seen down Pike Street. The arcade is one deep hall, open to
	 * the street: on the left its wing follows Pike Place under a white fascia and flowers, on the right is the portal under
	 * FARMERS MARKET, with the fish market in it and Rachel the bronze pig before it. On the roof stand the neon letters and
	 * the clock; behind are the LaSalle Hotel on the left and the Leland on the right, whose roof says MEET THE PRODUCER.
	 */
	const market = (x, z, ry) => {
		const y = at(x, z) - 0.1,
			green = '#27493f',
			cream = '#e9e6da',
			white = '#f6f4ea',
			iron = '#262b2f',
			red = '#d4202e',
			neon = '#ff6a50',
			beige = '#cfc4a6',
			roof = '#7d9a83',
			Z = 3.6, // the front of the arcade
			BACK = -0.6, // the wall behind the hall
			bend = 0.34, // how far its left wing turns towards the street
			wing = (f) => put(-3.4, 0, Z, 0, () => put(0, 0, 0, bend, () => put(-3, 0, 0, 0, f))),
			END = [-3.4 - 6 * Math.cos(bend), Z + 6 * Math.sin(bend)],
			/** A flat plate from height h to h + t over the outline P of [x, z]. */
			plate = (P, h, t, c, o) => K.add(new T.ExtrudeGeometry(new T.Shape(P.map(([a, b]) => new T.Vector2(a, -b))), { depth: t, bevelEnabled: false }).rotateX(-Math.PI / 2), c, { p: [0, h, 0], ...o }),
			HALL = [END, [-3.4, Z], [8.88, Z], [8.88, BACK], [-8.7, BACK]];
		O(x, y, z, ry);
		// the brick street, the pavement along the arcade with its kerb, and the red tiles of the hall
		K.add(BX(19.4, 1.6, 14), '#9a6455', { p: [0, -0.62, 0.4], m: 10 });
		plate([[END[0] - 0.1, END[1] + 1.5], [-3, Z + 1.95], [9.3, Z + 1.95], [9.3, Z - 1], [-9.3, Z - 1]], -0.2, 0.42, '#a7a49c', { m: 14 });
		plate(HALL, 0.1, 0.18, '#a4553f', { m: 12 });
		plate(HALL, 3.9, 0.1, '#a9c2ae', { m: 7 });

		// ── inside: the wall towards the water with its long windows, beams, posts and bulbs ──
		K.add(BX(17.5, 2, 0.1), '#66705a', { p: [0.1, 1.28, BACK + 0.05], m: 7 }).add(BX(17.5, 0.12, 0.2), '#3c5647', { p: [0.1, 2.3, BACK + 0.12] }).add(BX(17.5, 0.5, 0.1), '#5a6a58', { p: [0.1, 3.7, BACK + 0.05] });
		for (let i = 0; i < 8; i++) pane(-7.6 + i * 2.2, 2.9, BACK + 0.06, 1.96, 1, '#dfe3d8', 5, 3, '#b8d8e6');
		/** A post of the arcade: green iron, a gilded capital of leaves, a bracket to either side. */
		const post = (a, b, foot = 1) => {
			K.add(CY(0.1, 0.12, 2.9, 8), green, { p: [a, 1.72, b] }).add(CY(0.15, 0.15, 0.07, 8), '#c9a64e', { p: [a, 2.98, b] }).add(CY(0.23, 0.12, 0.34, 8), '#d2b45e', { p: [a, 3.2, b] }).add(BX(0.5, 0.1, 0.5), '#e2c878', { p: [a, 3.42, b] });
			for (let i = 0; i < (foot ? 8 : 0); i++) { const q = (i / 8) * TAU; K.add(trim(new T.ConeGeometry(0.07, 0.24, 4, 1, true)), '#f0d98f', { p: [a + Math.sin(q) * 0.18, 3.2, b + Math.cos(q) * 0.18], r: [0.4 * Math.cos(q), 0, -0.4 * Math.sin(q)] }); }
			if (foot) K.add(BX(0.34, 0.34, 0.34), green, { p: [a, 0.42, b] }).add(BX(0.4, 0.06, 0.4), '#1e3a32', { p: [a, 0.61, b] });
			[-1, 1].forEach((s) => { beam([a + s * 0.2, 3.46, b], [a + s * 0.62, 3.84, b], 0.07, green); K.add(BX(0.05, 0.3, 0.07), green, { p: [a + s * 0.62, 3.72, b] }); });
		};
		[-7.4, -3.4, 0.4, 5.2].forEach((q) => post(q, 1, 0));
		K.add(BX(17.4, 0.22, 0.2), '#4d7461', { p: [0.1, 3.8, 1] });
		for (let i = 0; i < 11; i++) K.add(BX(0.14, 0.16, 3.9), '#5c8570', { p: [-8 + i * 1.65, 3.83, 1.5] }).add(SP(0.06, 5, 3), '#fff0c4', { p: [-7.2 + i * 1.6, 3.62, 1.9], m: 6 }).add(CY(0.035, 0.05, 0.08, 5, true), '#efece2', { p: [-7.2 + i * 1.6, 3.7, 1.9] });
		/** Shelves w long against the back wall, with what is packed on them. */
		const shelves = (q, w, seed) =>
			put(q, 0.28, BACK + 0.45, 0, () => {
				K.add(BX(w, 0.9, 0.55), '#6d5138', { p: [0, 0.45, 0.02], m: 7 }).add(BX(w + 0.06, 0.06, 0.62), '#b28d5e', { p: [0, 0.93, 0.02] });
				[1.32, 1.7].forEach((h) => K.add(BX(w, 0.04, 0.26), '#8a6844', { p: [0, h, -0.16] }));
				for (let i = 0; i < w / 0.32; i++) {
					const e = -w / 2 + 0.16 + i * 0.32, k = (i * 5 + seed) % 7;
					K.add(CY(0.06, 0.07, 0.2, 6, true), ['#c9462e', '#e0a93c', '#5b8f4a', '#8d3f56', '#d8cfae'][k % 5], { p: [e, 1.44, -0.16] }).add(trim(new T.ConeGeometry(0.06, 0.05, 6, 1, true)), '#e9dfc4', { p: [e, 1.565, -0.16] });
					if (i % 2) K.add(BX(0.3, 0.22, 0.2), ['#c79b68', '#ece7d8', '#b98a55'][k % 3], { p: [e, 1.83, -0.16] });
					if (i % 4 === 1) K.add(BX(0.5, 0.26, 0.4), ['#c79b68', '#d8c49a'][k % 2], { p: [e, 1.09, 0.04], m: 7 });
				}
			});
		shelves(-6.6, 3, 1);
		shelves(-1.4, 3.4, 4);
		shelves(3.3, 2.8, 2);
		/** A board that hangs from the beams, its words on both sides. */
		const board = (q, h, b, w, t, color, ink, text, size, o = {}) => {
			K.add(BX(w, t, 0.06), color, { p: [q, h, b] }).add(BX(w + 0.06, 0.04, 0.1), o.trim ?? '#e8dfc6', { p: [q, h + t / 2, b] }).add(BX(w + 0.06, 0.04, 0.1), o.trim ?? '#e8dfc6', { p: [q, h - t / 2, b] });
			[-1, 1].forEach((s) => K.add(BX(0.02, 3.95 - h - t / 2, 0.02), iron, { p: [q + s * w * 0.4, (3.95 + h + t / 2) / 2, b] }));
			words(text, size, ink, [q, h + (o.up ?? 0), b + 0.03], o);
		};

		// ── the stalls ──
		const inWing = (6 - 0.32) / 3;
		wing(() => {
			for (let i = 0; i <= 3; i++) post(-2.84 + i * inWing, -0.14);
			const bay = (i, f) => put(-2.84 + (i + 0.5) * inWing, 0.28, -0.34, 0, f);
			bay(0, () => florist(inWing - 0.42, 1));
			bay(1, () => produce(inWing - 0.44, [[['apple', 'APPLES', '2.99'], ['orange'], ['green']], [['berries', 'BERRIES', '4.50'], ['pear'], ['lemon']], [['orange', 'NAVELS', '1.99'], ['banana'], ['apple']]], 3));
			bay(2, () => florist(inWing - 0.42, 4));
			[-1.9, 0, 1.9].forEach((q, i) => { lamp(q - 0.4, 3.9, -0.95, 0.62); lamp(q + 0.42, 3.9, -0.95, 0.62); if (i !== 1) card(i ? 'DAHLIAS' : 'FRESH CUT/TULIPS', i ? '12' : '10', q, 2.62, -0.7, { stick: 0, w: 0.62, h: 0.44, paper: i ? '#a88460' : '#a39d8c', tilt: 0 }); });
			board(0, 3.05, -0.55, 1.35, 0.32, '#234f3c', '#f6edcf', 'MANZO BROS', 0.15);
			// green awnings over the two flower stalls, with a scalloped edge
			[-1, 1].forEach((s) => put(s * inWing, 0, 0, 0, () => {
				const w = inWing - 0.34;
				K.add(faces([[[-w / 2, 3.22, 0.82], [w / 2, 3.22, 0.82], [w / 2, 3.66, 0.04], [-w / 2, 3.66, 0.04]]]), '#2f7a5c').add(faces([[[-w / 2, 3.64, 0.04], [w / 2, 3.64, 0.04], [w / 2, 3.2, 0.82], [-w / 2, 3.2, 0.82]]]), '#9cc4ae');
				for (let i = 0; i < 9; i++) K.add(new T.CircleGeometry(w / 18, 6, Math.PI, Math.PI), i % 2 ? '#f4f1e4' : '#2f7a5c', { p: [((i + 0.5) / 9 - 0.5) * w, 3.21, 0.825] });
				[-1, 1].forEach((e) => beam([e * (w / 2 - 0.02), 3.21, 0.8], [e * (w / 2 - 0.02), 3.0, 0], 0.025, iron));
			}));
		});
		put(-0.95, 0, Z, 0, () => {
			[-2.1, 0.02].forEach((q) => post(q, -0.14));
			put(-1.04, 0.28, -0.34, 0, () => produce(1.72, [[['pepper', 'PEPPERS', '1.99'], ['tomato']], [['corn', 'CORN', '1.00'], ['carrot']], [['cauliflower'], ['lettuce', 'LETTUCE', '1.99']]], 8));
			put(1.16, 0.28, -0.34, 0, () => produce(1.86, [[['green', 'FUJI', '2.49'], ['apple'], ['tomato', 'TOMATO', '2.99']], [['banana', 'BANANAS', '0.99'], ['aubergine'], ['lemon']], [['pear', 'COMICE', '2.49'], ['orange'], ['berries']]], 14));
			[-1.5, -0.6, 0.7, 1.6].forEach((q) => lamp(q, 3.9, -0.95, 0.62));
			// the neon salmon of the Market Grill
			put(1.15, 2.98, -0.62, 0, () => {
				const way = [[-0.86, 0, 0], [-0.6, 0.2, 0], [-0.1, 0.27, 0], [0.4, 0.13, 0], [0.62, 0.06, 0], [0.9, 0.22, 0], [0.82, 0, 0], [0.9, -0.2, 0], [0.62, -0.06, 0], [0.3, -0.17, 0], [-0.2, -0.25, 0], [-0.62, -0.18, 0], [-0.86, 0, 0]];
				K.add(new T.ExtrudeGeometry(new T.Shape(way.map(([a, b]) => new T.Vector2(a, b))), { depth: 0.06, bevelEnabled: false }).translate(0, 0, -0.08), '#1d2a30').add(TUBE(way.map(([a, b]) => [a * 0.97, b * 0.94, 0.02]), 0.027, 36, 4), '#3fe08a', { m: 6 });
				words('MARKET', 0.14, neon, [-0.12, 0.075, 0], { m: 6 }).add(capitals('GRILL', 0.13, { fat: 0.17, deep: 0, gap: 0.24 }), neon, { p: [-0.1, -0.1, 0.022], m: 6 });
				[-0.4, 0.4].forEach((q) => K.add(BX(0.02, 0.75, 0.02), iron, { p: [q, 0.56, -0.05] }));
			});
			board(-1.04, 3.02, -0.55, 1.5, 0.3, '#f4ecd2', '#a3241f', 'FRUIT - PRODUCE', 0.12, { trim: green });
		});
		// the fish market, first in the portal
		put(3.4, 0.28, Z - 0.42, 0, () => {
			fishmonger(3.05);
			[-1.15, -0.4, 0.4, 1.15].forEach((q, i) => lamp(q, 3.62, -0.8 - (i % 2) * 0.3, 0.56, '#f2f3ee', 1.1));
		});
		// its board, hung from the beams in front of the lamps, and the papers with prices behind the ice
		K.add(BX(3, 0.56, 0.08), '#4d8f93', { p: [3.4, 3.48, 2.9] }).add(BX(3.08, 0.05, 0.12), '#e9d9a6', { p: [3.4, 3.77, 2.9] }).add(BX(3.08, 0.05, 0.12), '#e9d9a6', { p: [3.4, 3.19, 2.9] });
		words('PIKE PLACE FISH CO', 0.22, '#fbf3d6', [3.4, 3.56, 2.94], { fat: 0.17 });
		words('WE PACK FISH TO KEEP FRESH 48 HOURS', 0.075, '#e6f4ef', [3.4, 3.3, 2.94]);
		K.add(BX(3.1, 0.05, 0.05), '#8d989d', { p: [3.4, 2.68, 1.6] });
		[-1.05, -0.35, 0.35, 1.05].forEach((q, i) => card(['HALIBUT', 'CLAMS', 'COD', 'LOBSTER'][i], ['27.99', '8.99', '14.99', '69.50'][i], 3.4 + q, 2.34, 1.62, { stick: 0, w: 0.4, h: 0.32, edge: 1, tilt: 0 }));
		// beside it a stand of vegetables under strings of chillies, and the bakery and the butcher behind
		put(7.05, 0.28, Z - 0.75, 0, () => {
			produce(2.7, [[['corn', 'CORN', '1.00'], ['pepper', 'PEPPERS', '1.99'], ['lettuce'], ['tomato']], [['apple'], ['banana'], ['aubergine', 'EGGPLANT', '2.00'], ['orange']], [['lemon', 'LEMONS', '0.75'], ['berries'], ['green'], ['cauliflower', 'SNOW CROWN', '3.00']]], 21);
			beam([-1.4, 2.84, -0.42], [1.4, 2.84, -0.42], 0.04, '#6b4a30');
			for (let i = 0; i < 6; i++) ristra(-1.25 + i * 0.5, 2.82, -0.42, i % 2 ? 0.45 : 0.62, i);
			[-1, 0, 1].forEach((q) => lamp(q, 3.62, -0.95, 0.56));
		});
		K.add(BX(3, 0.66, 0.1), '#2a2422', { p: [7.05, 3.44, 2.75] }).add(BX(3.06, 0.05, 0.14), red, { p: [7.05, 3.79, 2.75] }).add(BX(3.06, 0.05, 0.14), red, { p: [7.05, 3.09, 2.75] });
		words('LOBACK MEAT CO', 0.24, neon, [7.05, 3.53, 2.81], { m: 6 });
		words('QUALITY ALWAYS', 0.13, '#ffb84a', [7.05, 3.24, 2.81], { m: 6 });
		K.add(BX(3, 1.9, 0.12), '#f0e9d6', { p: [7.1, 1.23, BACK + 0.26], m: 12 });
		for (let i = 0; i < 12; i++) K.add(BX(2.3, 0.1, 0.03), i % 2 ? '#8b9490' : '#a4ada9', { p: [7.1, 1 + i * 0.1, BACK + 0.35] });

		// ── the fascia: white, a row of dark studs, a lip above and below, flowers on top ──
		const fascia = (w, seed) => {
			K.add(BX(w, 0.5, 0.2), cream, { p: [0, 4.07, 0.05] }).add(BX(w + 0.02, 0.1, 0.36), white, { p: [0, 4.36, 0.09] }).add(BX(w + 0.02, 0.06, 0.28), white, { p: [0, 4.27, 0.07] }).add(BX(w + 0.02, 0.1, 0.3), white, { p: [0, 3.79, 0.06] });
			for (let i = 0; i < Math.floor(w / 0.6); i++) K.add(new T.CircleGeometry(0.068, 8), '#2e322f', { p: [(i - (Math.floor(w / 0.6) - 1) / 2) * 0.6, 4.06, 0.18] });
			put(0, 4.41, 0.02, 0, () => planter(w - 0.3, seed));
		};
		wing(() => fascia(6.06, 3));
		put(-0.95, 0, Z, 0, () => fascia(4.8, 40));

		// ── the portal: two ribbed piers with carved red heads, one thin post between, the board with its neon ──
		[1.55, 8.85].forEach((q) => {
			K.add(BX(0.5, 5.1, 0.5), green, { p: [q, 2.65, Z + 0.1] }).add(BX(0.64, 0.34, 0.64), '#1e3a32', { p: [q, 0.3, Z + 0.1] }).add(BX(0.6, 0.12, 0.6), '#1e3a32', { p: [q, 5.24, Z + 0.1] });
			for (let i = 0; i < 5; i++) K.add(BX(0.045, 3.55, 0.05), '#386a5b', { p: [q - 0.18 + i * 0.09, 2.3, Z + 0.36] });
			K.add(BX(0.42, 0.98, 0.05), '#a23a45', { p: [q, 4.62, Z + 0.37] });
			// a fan at the foot of the panel, plumes over it
			for (let i = 0; i < 7; i++) { const a = ((i - 3) * Math.PI) / 7; K.add(trim(new T.ConeGeometry(0.04, 0.2, 4, 1, true)), '#d8737a', { p: [q + Math.sin(a) * 0.11, 4.24 + Math.cos(a) * 0.11, Z + 0.4], r: [0, 0, -a], s: [1, 1, 0.5] }); }
			for (let i = 0; i < 3; i++) [-1, 1].forEach((s) => K.add(SP(0.075, 6, 4), i % 2 ? '#c9565f' : '#d8737a', { p: [q + s * 0.09, 4.55 + i * 0.17, Z + 0.4], r: [0, 0, s * 0.7], s: [0.7, 1.3, 0.35] }));
		});
		K.add(BX(0.26, 3.8, 0.3), green, { p: [5.2, 1.95, Z + 0.05] }).add(BX(0.34, 0.3, 0.38), '#1e3a32', { p: [5.2, 0.4, Z + 0.05] }).add(BX(0.24, 0.34, 0.03), '#f7f5ee', { p: [5.2, 1.75, Z + 0.225] });
		words('NO', 0.07, red, [5.2, 1.84, Z + 0.24]);
		words('STOPS', 0.05, red, [5.2, 1.73, Z + 0.24]);
		put(5.2, 0, Z, 0, () => {
			// The board, a frame round it, a corrugated coping above and a fringe of points below.
			K.add(BX(6.8, 1.44, 0.2), green, { p: [0, 4.52, 0.06] }).add(BX(6.62, 1.06, 0.1), '#dcdcd6', { p: [0, 4.5, 0.17] }).add(BX(6.8, 0.1, 0.3), '#1e3a32', { p: [0, 3.82, 0.08] }).add(BX(7.5, 0.12, 2.9), roof, { p: [0, 5.36, -1.3] });
			for (let i = 0; i < 22; i++) K.add(BX(0.13, 0.2, 0.06), '#386a5b', { p: [-3.31 + i * 0.3152, 5.16, 0.18] });
			for (let i = 0; i < 40; i++) K.add(trim(new T.ConeGeometry(0.07, 0.1, 4, 1, true)), '#7fa08f', { p: [-3.3 + i * 0.1692, 3.92, 0.2], r: [Math.PI, 0, 0], s: [1, 1, 0.4] });
			put(0, 4.5, 0.22, 0, () => {
				const o = { gap: 0.24 };
				K.add(capitals('FARMERS MARKET', 0.6, { fat: 0.22, deep: 0, ...o }), '#8d1c22', { p: [0, 0, 0.025] }).add(capitals('FARMERS MARKET', 0.6, { fat: 0.15, deep: 0.05, ...o }), '#e2402f', { p: [0, 0, 0.075] }).add(capitals('FARMERS MARKET', 0.6, { fat: 0.085, deep: 0, ...o }), '#ff8a62', { p: [0, 0, 0.13], m: 6 });
			});
			// tubes round the board: a green one inside, a red one that runs over the coping
			const tube = (P, c) => { for (let i = 0; i < P.length - 1; i++) beam([...P[i], 0.3], [...P[i + 1], 0.3], 0.052, c, 0.052, { m: 6 }); };
			tube([[-3.36, 3.98], [-3.36, 5.06], [3.36, 5.06], [3.36, 3.98]], '#3fcf86');
			tube([[-3.44, 3.9], [-3.44, 5.18], [0.9, 5.18], [0.9, 5.4], [1.05, 5.4], [1.05, 5.18], [3.44, 5.18], [3.44, 3.9]], neon);
			// lamps under the board and the row of painted panels in the shadow behind
			for (let i = 0; i < 6; i++) K.add(SP(0.065, 7, 5), '#fff0c4', { p: [-2.9 + i * 1.16, 3.66, -0.2], m: 6 }).add(CY(0.05, 0.05, 0.1, 6), '#e9e6da', { p: [-2.9 + i * 1.16, 3.74, -0.2] });
		});

		// ── the great sign: three rows of red letters on an iron frame, the clock at the end of the middle one ──
		put(0, 0, Z - 1.7, 0, () => {
			const x0 = -5.2, x1 = 1.3, xs = [x0, -3.55, -1.95, -0.35, x1];
			xs.forEach((q, i) => {
				beam([q, 4.3, 0], [q, 9.62, 0], i % 2 ? 0.07 : 0.14, iron);
				if (i % 2 === 0) { beam([q, 4.3, -1.3], [q, 9.4, -0.06], 0.1, iron); for (let k = 0; k < 4; k++) { beam([q, 5 + k * 1.1, 0], [q, 5.6 + k * 1.1, -0.95 + k * 0.25], 0.05, iron); } }
			});
			// rails that carry the letters, stubs at their ends, and the walk along each row for whoever mends the tubes
			[4.98, 6.4, 6.52, 7.98, 8.1, 9.5].forEach((h) => K.add(BX(x1 - x0 + 0.9, 0.07, 0.07), iron, { p: [(x0 + x1) / 2, h, 0.01] }));
			[6.46, 8.04].forEach((h) => K.add(BX(x1 - x0, 0.04, 0.34), '#3a4146', { p: [(x0 + x1) / 2, h, -0.24] }));
			for (let i = 0; i < 4; i++) [4.98, 6.52, 8.1].forEach((h) => beam([xs[i + (i % 2)], h, -0.06], [xs[i + 1 - (i % 2)], h + 1.42, -0.06], 0.045, iron));
			// the ladder up the middle
			[-2.13, -1.79].forEach((q) => beam([q, 4.6, -0.42], [q, 9.5, -0.42], 0.04, iron));
			for (let i = 0; i < 16; i++) K.add(BX(0.34, 0.035, 0.035), iron, { p: [-1.96, 4.75 + i * 0.3, -0.42] });
			[['PUBLIC', -1.86, 8.8, 1.2, 0.26], ['MARKET', -3.02, 7.25, 1.27, 0.13], ['CENTER', -1.94, 5.69, 1.2, 0.21]].forEach(([t, q, h, size, gap]) =>
				K.add(capitals(t, size, { fat: 0.205, deep: 0, gap }), '#8d141e', { p: [q, h, 0.09] }).add(capitals(t, size, { fat: 0.165, deep: 0.1, gap }), red, { p: [q, h, 0.17] }).add(capitals(t, size, { fat: 0.058, deep: 0, gap }), '#ff8066', { p: [q, h, 0.255], m: 6 }));
			// The clock: a white ring with red figures round a sunken dial, edged with a black and white cord.
			put(0.56, 7.25, 0.2, 0, () => {
				K.add(LA([[0.62, 0.02], [0.68, 0.12], [0.99, 0.12], [0.99, -0.1], [0, -0.1]], 28), '#f7f6f0', { r: [Math.PI / 2, 0, 0] }).add(new T.CircleGeometry(0.64, 32), '#e9e9e2', { p: [0, 0, 0.025] }).add(CY(0.9, 0.9, 0.06, 32), '#2b2e31', { p: [0, 0, -0.15], r: [Math.PI / 2, 0, 0] });
				for (let i = 0; i < 36; i++) { const a = (i / 36) * TAU; K.add(BX(0.095, 0.09, 0.1), i % 2 ? '#1c1e20' : '#ffffff', { p: [Math.sin(a) * 1.02, Math.cos(a) * 1.02, 0.08], r: [0, 0, -a] }); }
				for (let i = 1; i <= 12; i++) { const a = (i / 12) * TAU; K.add(capitals(String(i), 0.2, { fat: 0.24, deep: 0, gap: 0.28 }), '#c81c28', { p: [Math.sin(a) * 0.82, Math.cos(a) * 0.82, 0.145] }); }
				// hands like paddles, with a weight at their other end
				[[10.27, 0.46, 0.13, 0.17], [3.2, 0.74, 0.1, 0.2]].forEach(([h, l, w, f]) => { const a = -(h / 12) * TAU; K.add(new T.ShapeGeometry(new T.Shape().moveTo(-0.03, -0.24).lineTo(0.03, -0.24).lineTo(0.035, 0).lineTo(w / 2, l * 0.72).lineTo(0, l).lineTo(-w / 2, l * 0.72).lineTo(-0.035, 0)), red, { p: [0, 0, f], r: [0, 0, a] }).add(BX(0.13, 0.1, 0.03), red, { p: [Math.sin(a) * 0.24, -Math.cos(a) * 0.24, f], r: [0, 0, a] }); });
				K.add(CY(0.07, 0.07, 0.24, 10), red, { p: [0, 0, 0.13], r: [Math.PI / 2, 0, 0] });
			});
		});

		// ── the old hotels behind ──
		/** A stucco block with a deep cornice over dentils, windows on its front and sides. */
		const hotel = (X, w, h, d, zb, wall, edge, f) =>
			put(X, 0, zb + d / 2, 0, () => {
				K.add(BX(w, h - 4.2, d), wall, { p: [0, (h + 4.2) / 2, 0], m: 1 }).add(BX(w + 0.8, 0.14, d + 0.8), edge, { p: [0, h, 0] }).add(BX(w + 0.5, 0.12, d + 0.5), wall, { p: [0, h - 0.13, 0] }).add(BX(w + 0.2, 0.1, d + 0.2), edge, { p: [0, h - 0.24, 0] }).add(BX(w - 0.3, 0.1, d - 0.3), '#c9c6bb', { p: [0, h + 0.06, 0] });
				[0, 1, 3].forEach((s) => turned((s * Math.PI) / 2, () => { const a = s % 2 ? d : w, b = s % 2 ? w : d; for (let i = 0; i < a / 0.5; i++) K.add(new T.PlaneGeometry(0.22, 0.1), edge, { p: [(i - (Math.ceil(a / 0.5) - 1) / 2) * 0.5, h - 0.36, b / 2 + 0.03] }); }));
				f(w, h, d);
			});
		const sides = (d, f) => [-1, 1].forEach((s) => turned((s * Math.PI) / 2, () => f(d, s))),
			stud = (q, h, b, r = 0.05) => K.add(new T.CircleGeometry(r, 6), '#5f5946', { p: [q, h, b + 0.02] });
		hotel(5.4, 7, 9, 5.4, -5.4, beige, '#6d7a6b', (w, h, d) => {
			// Wide windows in pairs, narrow ones and one small one, out of step as they are; piers with four studs in their heads.
			const pier = (q, b) => { K.add(BX(0.66, h - 4.92, 0.09), '#c4b896', { p: [q, (h + 3.68) / 2, b + 0.03], m: 1 }).add(BX(0.74, 0.06, 0.14), '#6d7a6b', { p: [q, h - 0.86, b + 0.05] }); [-0.21, -0.07, 0.07, 0.21].forEach((e) => stud(q + e, h - 0.68, b + 0.09, 0.048)); },
				hole = (q, v, b, wide, n) => { pane(q, v, b + 0.02, wide, 0.98, '#8b2f33', n, 2); K.add(BX(wide + 0.3, 0.08, 0.16), '#7d2a2f', { p: [q, v - 0.58, b + 0.06] }); if (n > 1) K.add(BX(0.1, 0.98, 0.07), '#8b2f33', { p: [q, v, b + 0.065] }); };
			[-3.1, -1.28, 1.75, 3.1].forEach((q) => pier(q, d / 2));
			[6.15, 7.62].forEach((v) => { hole(-2.2, v, d / 2, 0.92, 2); hole(-0.58, v, d / 2, 0.46, 1); hole(0.02, v, d / 2, 0.2, 1); hole(0.84, v, d / 2, 0.86, 2); hole(2.43, v, d / 2, 0.46, 1); });
			sides(d, () => { [-2.3, 2.3].forEach((q) => pier(q, w / 2)); [6.15, 7.62].forEach((v) => [-1.2, 0.2, 1.4].forEach((q, i) => hole(q, v, w / 2, i === 1 ? 0.46 : 0.8, i === 1 ? 1 : 2))); });
			turned(Math.PI, () => [6.15, 7.62].forEach((v) => [-2.6, -1.3, 0, 1.3, 2.6].forEach((q) => hole(q, v, d / 2, 0.76, 1))));
			// the green board on the roof, letters on its front, struts and a gravel roof behind
			K.add(BX(6.3, 0.94, 0.14), '#2f7a63', { p: [0.1, h + 0.72, d / 2 - 0.1] }).add(BX(6.4, 0.07, 0.22), '#1d4a3e', { p: [0.1, h + 1.22, d / 2 - 0.1] }).add(BX(6.4, 0.07, 0.22), '#1d4a3e', { p: [0.1, h + 0.22, d / 2 - 0.1] }).add(capitals('MEET THE PRODUCER', 0.5, { fat: 0.18, deep: 0.05, gap: 0.21 }), '#f7f5ec', { p: [0.1, h + 0.72, d / 2 + 0.01] });
			[-2.8, -1, 1, 2.9].forEach((q) => { beam([q, h + 1, d / 2 - 0.2], [q, h + 0.1, d / 2 - 1.1], 0.07, iron); beam([q, h + 0.08, d / 2 - 0.22], [q, h + 1.15, d / 2 - 0.22], 0.06, iron); });
			K.add(BX(1.5, 1, 1.3), beige, { p: [-1.6, h + 0.6, -1.2], m: 1 }).add(BX(1.7, 0.1, 1.5), '#6d7a6b', { p: [-1.6, h + 1.14, -1.2] }).add(BX(0.5, 0.8, 0.04), '#5a4636', { p: [-1.6, h + 0.5, -0.53] });
			[[1.3, -0.6], [2.2, -1.7]].forEach(([a, b]) => K.add(BX(0.9, 0.5, 0.7), '#b5bab8', { p: [a, h + 0.35, b] }).add(CY(0.25, 0.25, 0.06, 10), '#70777a', { p: [a, h + 0.63, b] }));
			K.add(CY(0.07, 0.07, 0.9, 6), '#8d9290', { p: [0.2, h + 0.5, -2] }).add(BX(0.5, 0.9, 0.5), '#8f4d3c', { p: [3, h + 0.5, 0.6], m: 10 });
		});
		hotel(-6.6, 4.4, 8.2, 4.6, -5.4, '#e3dcc2', '#7f9188', (w, h, d) => {
			// Grey-green bays three windows wide with red panels between the floors, plain windows beside them.
			const G = '#71857b', bay = (q, a) => put(q, 0, a, 0, () => {
				K.add(faces([[[-0.72, 4.6, 0], [-0.36, 4.6, 0.42], [-0.36, 7.7, 0.42], [-0.72, 7.7, 0]], [[-0.36, 4.6, 0.42], [0.36, 4.6, 0.42], [0.36, 7.7, 0.42], [-0.36, 7.7, 0.42]], [[0.36, 4.6, 0.42], [0.72, 4.6, 0], [0.72, 7.7, 0], [0.36, 7.7, 0.42]], [[-0.72, 7.7, 0], [-0.36, 7.7, 0.42], [0.36, 7.7, 0.42], [0.72, 7.7, 0]], [[0.72, 4.6, 0], [0.36, 4.6, 0.42], [-0.36, 4.6, 0.42], [-0.72, 4.6, 0]]]), G);
				[[0, 0.42, 0, 0.56], [-0.54, 0.21, -0.862, 0.4], [0.54, 0.21, 0.862, 0.4]].forEach(([e, b, r, l]) => put(e, 0, b, r, () => {
					const flat = (a, h, c, v, f, m = 0) => K.add(new T.PlaneGeometry(a, h), c, { p: [0, v, f], m });
					[5.5, 6.9].forEach((v) => { flat(l, 0.86, '#50707c', v, 0.03, 4); flat(l, 0.05, '#92a59b', v, 0.055); K.add(BX(l + 0.06, 0.05, 0.07), '#92a59b', { p: [0, v - 0.46, 0.03] }); });
					[4.84, 6.2].forEach((v) => { flat(l - 0.06, 0.38, '#a5453d', v, 0.025); flat(l - 0.16, 0.26, '#d8d3c0', v, 0.05); flat(l - 0.24, 0.17, G, v, 0.075); });
				}));
			});
			const plain = (q, b) => [5.5, 6.9].forEach((v) => { pane(q, v, b + 0.02, 0.56, 0.9, '#6f7f76', 1, 2); K.add(BX(0.8, 0.07, 0.14), '#cfc7ab', { p: [q, v - 0.53, b + 0.05] }); });
			/** LA SALLE HOTEL, its letters one under the other. */
			const upright = (q, b, wide, a) => { K.add(BX(wide + 0.1, 3.1, 0.06), '#f3f1e8', { p: [q, 6.05, b + 0.03] }).add(BX(wide, 3, 0.06), '#191b1d', { p: [q, 6.05, b + 0.055] }); [...'LA SALLE HOTEL'].forEach((c, i) => c !== ' ' && K.add(capitals(c, 0.165, { fat: 0.24, deep: 0, wide: a }), '#ffffff', { p: [q, 7.42 - i * 0.211, b + 0.107] })); };
			bay(0.95, d / 2);
			plain(-0.4, d / 2);
			upright(-1.8, d / 2, 0.42, 1.4);
			sides(d, (_, s) => { bay(0.1 * s, w / 2); plain(-1.05, w / 2); plain(1.3 + (s > 0 ? 0 : 0.3), w / 2); if (s > 0) upright(-1.85, w / 2, 0.3, 1); });
			turned(Math.PI, () => { bay(-0.95, d / 2); plain(0, d / 2); bay(0.95, d / 2); });
			K.add(BX(1, 0.8, 1), '#d8d0b4', { p: [0.9, h + 0.5, -0.9] }).add(BX(1.2, 0.08, 1.2), '#7f9188', { p: [0.9, h + 0.92, -0.9] }).add(BX(0.5, 1, 0.5), '#8f4d3c', { p: [-1.2, h + 0.55, 0.3], m: 10 });
		});

		// ── the low roofs, and the wall over the water: open below, blue windows above ──
		K.add(BX(17.6, 2.7, 4.9), beige, { p: [0.1, 2.95, -3.05], m: 1 }).add(BX(17.4, 1.7, 4.2), '#2a2c2c', { p: [0.1, 0.9, -2.72] });
		const [ex, ez] = END, e = 4.46;
		K.add(faces([[[ex, e, ez - 0.05], [-3.4, e, Z - 0.05], [-3.4, 5, -1.9]], [[ex, e, ez - 0.05], [-3.4, 5, -1.9], [-8.78, 5, -1.9]], [[-3.4, e, Z - 0.05], [8.98, e, Z - 0.05], [8.98, 5, -1.9], [-3.4, 5, -1.9]], [[8.98, 4.3, -5.75], [-8.78, 4.3, -5.75], [-8.78, 5, -1.9], [8.98, 5, -1.9]], [[8.98, e, Z - 0.05], [8.98, 4.3, Z - 0.05], [8.98, 4.3, -5.75], [8.98, 5, -1.9]], [[-8.78, 4.3, -5.75], [ex, 4.3, ez - 0.05], [ex, e, ez - 0.05], [-8.78, 5, -1.9]]]), roof, { m: 7 });
		K.add(BX(18.1, 0.16, 0.4), '#6e8c92', { p: [0.1, 4.28, -5.72] });
		put(0.1, 0, -5.5, Math.PI, () => {
			K.add(BX(17.7, 0.22, 0.24), '#d9d8d0', { p: [0, 1.72, 0.02] }).add(BX(17.7, 0.08, 0.3), '#b9bab2', { p: [0, 2.6, 0.02] });
			for (let i = 0; i < 7; i++) {
				const q = -8.65 + i * 2.88;
				K.add(BX(0.34, 4.2, 0.6), '#dedcd2', { p: [q, 2.1, -0.14] }).add(BX(0.46, 0.4, 0.72), '#b9bab2', { p: [q, 0.36, -0.14] });
				if (i > 5) continue;
				// four casements of twelve panes in a blue frame, now and then one stands open
				K.add(BX(2.42, 1.22, 0.08), '#5f85a5', { p: [q + 1.44, 3.32, 0.02] });
				for (let k = 0; k < 4; k++) put(q + 0.55 + k * 0.59, 3.32, 0.06, 0, () => pane((k === i % 4 ? -1 : 0) * 0, 0, k === i % 4 ? 0.05 : 0, 0.42, 0.98, '#6f95b5', 3, 4, '#3e4f58'));
				// what stands in the open ground floor: steel doors, a lamp
				K.add(BX(1.9, 1.3, 0.06), i % 2 ? '#48575c' : '#5a4f45', { p: [q + 1.44, 0.85, -0.62], m: 7 }).add(SP(0.07, 6, 4), '#ffe2a0', { p: [q + 1.44, 1.5, -0.4], m: 6 });
			}
			[-5.2, 3.6].forEach((q) => K.add(CY(0.06, 0.06, 4, 6), '#8d9290', { p: [q - 0.05, 2.2, 0.36] }));
		});

		// ── the two ends, as the sides of the market are: green boards, a band of windows, the white fascia with flowers ──
		const side = (l, seed) => {
			K.add(BX(l - 0.04, 2.24, 0.1), '#3f8064', { p: [0, 1.2, 0.05], m: 7 }).add(BX(l, 0.08, 0.16), '#2d6650', { p: [0, 2.34, 0.08] }).add(BX(l, 0.3, 0.16), '#2d6650', { p: [0, 0.32, 0.07] }).add(BX(l, 1.5, 0.08), cream, { p: [0, 3.1, 0.04] }).add(BX(l, 0.42, 0.24), cream, { p: [0, 4.02, 0.08] }).add(BX(l + 0.04, 0.09, 0.4), white, { p: [0, 4.27, 0.12] }).add(BX(l + 0.04, 0.09, 0.32), white, { p: [0, 3.78, 0.1] });
			const n = Math.round(l / 1.5), s = l / n;
			for (let i = 0; i < n; i++) { const q = (i + 0.5) * s - l / 2; pane(q, 3.02, 0.1, s - 0.34, 0.9, white, 6, 3, '#4c6470'); K.add(BX(0.08, 1.9, 0.06), '#2d6650', { p: [q - s / 2 + 0.05, 1.35, 0.12] }); }
			for (let i = 0; i < l / 0.6 - 1; i++) K.add(new T.CircleGeometry(0.068, 8), '#2e322f', { p: [-l / 2 + 0.5 + i * 0.6, 4.02, 0.23] });
			// a door in the boards with a lamp on a bent arm over it
			K.add(BX(1.1, 2.12, 0.1), '#2d6650', { p: [l * 0.22, 1.26, 0.1] }).add(BX(0.92, 1.98, 0.06), '#24302d', { p: [l * 0.22, 1.24, 0.15] }).add(BX(0.62, 0.9, 0.03), '#6d8a94', { p: [l * 0.22, 1.68, 0.19], m: 4 }).add(BX(0.04, 0.22, 0.07), '#d2b45e', { p: [l * 0.22 + 0.36, 1.16, 0.2], k: 1 });
			K.add(TUBE([[l * 0.22, 3.78, 0.2], [l * 0.22, 3.95, 0.55], [l * 0.22, 3.62, 0.62]], 0.025, 8, 5), iron);
			lamp(l * 0.22, 3.68, 0.62, 0.05, '#2f5a48', 0.9);
			put(0, 4.31, 0.02, 0, () => planter(l - 0.5, seed));
		};
		put(8.9, 0, (Z - 5.5) / 2 - 0.05, Math.PI / 2, () => side(9, 60));
		const [lx, lz] = [ex + 8.7, ez + 5.5];
		put((ex - 8.7) / 2, 0, (ez - 5.5) / 2, -Math.PI / 2 + Math.atan2(lx, lz), () => side(Math.hypot(lx, lz) - 0.05, 80));

		// Rachel under the clock, where the whole market meets, and the way she came: her footprints in bronze
		put(1.1, 0.24, Z + 1.05, -0.45, () => {
			put(0, -0.02, 0, 0, rachel);
		});
		K.add(BX(0.5, 0.02, 0.32), '#6f5a35', { p: [2.45, 0.23, Z + 1.55], k: 1 });
		[[2.15, 1.15], [2.42, 0.98], [2.7, 1.16], [2.97, 1], [3.24, 1.18]].forEach(([a, b]) => [-1, 1].forEach((s) => K.add(CY(0.038, 0.038, 0.012, 6), '#a07c40', { p: [a, 0.23, Z + b + s * 0.036], s: [1.4, 1, 0.75], k: 1 })));
		K.base.identity();
		const c = Math.cos(ry),
			s = Math.sin(ry),
			U = (a, b) => [x + a * c + b * s, z - a * s + b * c],
			S = (w, d, lo, hi, a, b) => solids.box(x, z, ry, w, d, y + lo, y + hi, a, b);
		S(18.3, 9.7, -3, 4.6, 0, -1);
		S(18.4, 9.3, 3.6, 4.95, 0, -1);
		S(18, 3, 4, 5.05, 0, -1.9);
		S(7.9, 3.2, 3, 5.5, 5.2, 2.4);
		S(7.8, 6.2, 4, 9.2, 5.4, -2.7);
		S(7, 1.4, 9, 10.4, 5.4, -0.4);
		S(5.2, 5.4, 4, 8.4, -6.6, -3.1);
		S(7.8, 1.5, 4, 9.7, -2, Z - 2.2);
		const [ax, az] = U(-3.4, Z);
		solids.box(ax, az, ry + bend, 6.2, 2.8, y - 3, y + 5, -3, -1.2);
		solids.box(ax, az, ry + bend, 6.1, 1.2, y + 2.95, y + 3.9, -3, 0.25);
		const [px, pz] = U(1.1, Z + 1.05);
		solids.round(px, pz, 0.8, y - 1, y + 1.35);
	};
	/**
	 * The first Starbucks, 1912 Pike Place, Seattle: one low storey of cream painted brick with a green coping, a canopy hung on
	 * rods, white letters on the panes above it, and a green shopfront whose door stands back between two show windows with
	 * slanting cheeks. One looks in through them at the counter, the lamps and the wall at the far end. The brick house on the
	 * right and the next shop on the left are cut off at the party walls.
	 */
	const coffee = (x, z, ry) => {
		const y = at(x, z) - 0.1,
			w = 8,
			d = 6.4,
			H = 5.7,
			brick = '#ecdfae',
			green = '#1f5a4a',
			light = '#2a6e5a',
			brown = '#46291f',
			white = '#f8f6ef',
			GLASS = '#aaa79f', // white paint on the windows, in the light from within
			wood = '#5a3a28',
			red = '#9c4f3e',
			F = d / 2,
			G = 0.18; // the pavement
		O(x, y, z, ry);
		K.add(BX(w + 0.4, 1.6, d + 3.6), '#aaa59b', { p: [0, -0.62, 1.4], m: 14 }).add(BX(w + 0.4, 0.1, 0.16), '#8f8c84', { p: [0, 0.16, F + 2.95] });

		// ── the shell: party walls, back wall, the wall over the shopfront, floor and ceiling ──
		[-1, 1].forEach((s) => K.add(BX(0.4, H, d), brick, { p: [s * 3.8, H / 2, 0], m: 10 }).add(BX(0.62, H, 1.1), brick, { p: [s * 3.31, H / 2, F - 0.55], m: 10 }));
		K.add(BX(7.2, H, 0.3), brick, { p: [0, H / 2, -F + 0.15], m: 10 }).add(BX(6, H - 3.18, 1.1), brick, { p: [0, (H + 3.18) / 2, F - 0.55], m: 10 });
		K.add(BX(7.2, 0.1, 5), '#7a5236', { p: [0, 0.23, -0.5], m: 7 }).add(BX(7.2, 0.12, 4.9), '#3a2a22', { p: [0, 3.5, -0.4] }).add(BX(7.6, 0.1, d - 0.4), '#dcdad2', { p: [0, H - 0.12, 0] });
		// the green coping, broad in front
		K.add(BX(w + 0.16, 0.36, 0.34), green, { p: [0, H + 0.05, F] }).add(BX(w + 0.2, 0.06, 0.42), light, { p: [0, H + 0.25, F] }).add(BX(0.34, 0.3, d - 0.34), green, { p: [-w / 2 + 0.1, H + 0.05, 0] }).add(BX(w - 0.1, 0.3, 0.3), green, { p: [-0.05, H + 0.05, -F + 0.05] });

		// ── STARBUCKS on nine panes over the canopy ──
		K.add(BX(6.1, 0.96, 0.1), green, { p: [0, 4.34, F + 0.03] }).add(BX(6.2, 0.07, 0.18), light, { p: [0, 4.85, F + 0.05] });
		[...'STARBUCKS'].forEach((c, i) => K.add(BX(0.59, 0.76, 0.05), '#46565a', { p: [-2.64 + i * 0.66, 4.34, F + 0.075] }).add(capitals(c, 0.5, { fat: 0.27, deep: 0.03, wide: c === 'T' || c === 'S' ? 0.95 : 0.85 }), white, { p: [-2.64 + i * 0.66, 4.4, F + 0.145] }));

		// ── the canopy: ribbed sheet within a green edge, on three rods, bare bulbs on a pipe below ──
		K.add(BX(w - 0.1, 0.06, 1.86), '#e6e7e0', { p: [0, 3.42, F + 0.98] }).add(BX(w + 0.1, 0.16, 0.14), green, { p: [0, 3.5, F + 1.92] }).add(BX(w + 0.14, 0.12, 0.1), light, { p: [0, 3.35, F + 1.9] });
		for (let i = 0; i < 36; i++) K.add(BX(0.07, 0.05, 1.8), '#f3f1e8', { p: [-3.85 + i * 0.22, 3.37, F + 0.98] });
		[-1, 1].forEach((s) => K.add(BX(0.12, 0.26, 1.9), green, { p: [s * (w / 2 - 0.02), 3.44, F + 0.95] }));
		[-3.35, 0, 3.35].forEach((q) => { beam([q, 5.14, F + 0.04], [q, 3.56, F + 1.8], 0.05, '#4d5a56'); K.add(CY(0.12, 0.12, 0.06, 8), '#dcd3ab', { p: [q, 5.16, F + 0.03], r: [Math.PI / 2, 0, 0] }).add(SP(0.06, 6, 4), '#4d5a56', { p: [q, 5.14, F + 0.08] }); });
		K.add(BX(6.4, 0.03, 0.03), '#d9d4c6', { p: [0, 3.31, F + 1.25] });
		[-3, -1, 1, 3].forEach((q) => K.add(CY(0.07, 0.1, 0.1, 8), '#e9e6dd', { p: [q, 3.28, F + 1.25] }).add(SP(0.085, 8, 6), '#fff0c0', { p: [q, 3.17, F + 1.25], m: 6 }));

		/** The brown roundel of 1971: two rings, the name round the edge, the crowned siren holding up her two tails, her hair over her. */
		const roundel = (r, big = 0, lit = 0, name = 1) => {
			const c = brown, pale = lit ? GLASS : white, n = big ? 32 : 22, o = { m: lit };
			K.add(new T.CircleGeometry(r, n), c).add(new T.RingGeometry(r * 0.9, r * 0.95, n), pale, { p: [0, 0, 0.02], ...o }).add(new T.RingGeometry(r * 0.56, r * 0.6, n), pale, { p: [0, 0, 0.02], ...o });
			const round = (text, a0, step, up) => [...text].forEach((q, i) => { const a = a0 + i * step; if (q !== ' ') K.add((big ? capitals : small)(q, r * 0.2, { fat: 0.2, deep: 0 }), pale, { p: [Math.sin(a) * r * 0.75, Math.cos(a) * r * 0.75, 0.02], r: [0, 0, up ? -a : Math.PI - a], ...o }); });
			if (name) round('STARBUCKS', -1.02, 0.255, 1);
			if (name) round('COFFEE TEA SPICES', Math.PI + 1.44, -0.18, 0);
			const flat = (P, col = pale, f = 0.024) => K.add(new T.ShapeGeometry(new T.Shape(P.map(([a, b]) => new T.Vector2(a * r, b * r)))), col, { p: [0, 0, f], m: col === pale ? lit : 0 }),
				spot = (u, v, a, b = a, col = pale, f = 0.024) => K.add(new T.CircleGeometry(r * a, 8), col, { p: [u * r, v * r, f], s: [1, b / a, 1], m: col === pale ? lit : 0 });
			[-1, 1].forEach((s) => {
				const own = (P) => (s > 0 ? P : [...P].reverse()).map(([a, b]) => [a * s, b]);
				spot(s * 0.75, -0.06, 0.028);
				// a tail, from her middle down and round and up beside her, narrowing, and the feathered fin at its end
				const way = (t) => { const a = -1.62 + t * 1.95; return [0.02 + Math.cos(a) * 0.33, -0.08 + Math.sin(a) * 0.32, a]; }, A = [], Z = [];
				for (let i = 0; i <= 6; i++) { const [u, v, a] = way(i / 6), b = 0.1 - i * 0.0105; A.push([u + Math.cos(a) * b, v + Math.sin(a) * b]); Z.unshift([u - Math.cos(a) * b, v - Math.sin(a) * b]); }
				flat(own([...A, ...Z]));
				flat(own([[0.3, 0.02], [0.4, 0.03], [0.51, 0.14], [0.46, 0.17], [0.5, 0.24], [0.42, 0.24], [0.42, 0.32], [0.35, 0.27], [0.3, 0.32], [0.28, 0.24], [0.21, 0.24], [0.25, 0.14]]));
				if (big) {
					for (let i = 1; i < 7; i++) { const [u, v, a] = way(i / 7); [-0.05, 0, 0.05].forEach((b, k) => spot(s * (u + Math.cos(a + (k % 2) * 0.12) * b), v + Math.sin(a + (k % 2) * 0.12) * b, 0.015 - i * 0.0009, 0.015, c, 0.044)); }
					[0.05, 0.35, 0.65].forEach((a) => K.add(new T.PlaneGeometry(0.012 * r, 0.16 * r), c, { p: [s * (0.33 + a * 0.13) * r, (0.17 - a * 0.03) * r, 0.044], r: [0, 0, -s * a] }));
				}
				// her arm out to the fin, her long hair down over her shoulder
				flat(own([[0.06, 0.06], [0.17, 0], [0.29, 0.09], [0.27, 0.13], [0.17, 0.06], [0.07, 0.14]]), pale, 0.03);
				flat(own([[0, 0.34], [0.07, 0.33], [0.11, 0.24], [0.1, 0.12], [0.13, -0.02], [0.08, -0.12], [0.02, -0.06], [0.02, 0.1]]), pale, 0.034);
				if (big) [[0.055, 0.12, 0.2], [0.08, 0, 0.16]].forEach(([u, v, l]) => K.add(new T.PlaneGeometry(0.012 * r, l * r), c, { p: [s * u * r, v * r, 0.05], r: [0, 0, s * 0.1] }));
			});
			spot(0, -0.12, 0.1, 0.17);
			spot(0, 0.25, 0.062, 0.08, pale, 0.04);
			if (big) {
				// a brown line round her face, eyes and mouth
				K.add(new T.RingGeometry(0.068 * r, 0.082 * r, 12, 1, -2.6, 5.25), c, { p: [0, 0.25 * r, 0.05], r: [0, 0, -Math.PI / 2 + 0.05] });
				[-0.024, 0.024].forEach((u) => spot(u, 0.262, 0.01, 0.01, c, 0.06));
				flat([[-0.018, 0.212], [0.018, 0.212], [0.018, 0.221], [-0.018, 0.221]], c, 0.06);
			}
			flat([[-0.085, 0.34], [0.085, 0.34], [0.12, 0.46], [0.055, 0.4], [0, 0.49], [-0.055, 0.4], [-0.12, 0.46]], pale, 0.04);
		};

		// ── the shopfront ──
		const base = 0.86, top = 3.08, IN = 0.96, DOOR = 0.6, back = F - 1.05; // sill, head, where the glass ends towards the door, half the doorway, where the door stands
		K.add(BX(1.95, 0.08, 1.15), '#d8d2c2', { p: [0, G + 0.03, F - 0.52], m: 12 }).add(BX(1.1, 0.03, 0.7), '#4a2f28', { p: [0, G + 0.085, F - 0.55] });
		K.add(BX(6, 0.14, 0.16), green, { p: [0, top + 0.03, F - 0.03] }).add(BX(1.9, 0.08, 1), '#2b4a40', { p: [0, top + 0.05, F - 0.52] });
		[-1, 1].forEach((s) => {
			const m = (s * (2.98 + IN)) / 2, l = 2.98 - IN;
			// panels under the glass, sill and posts
			K.add(BX(l, base - G, 0.14), green, { p: [m, (base + G) / 2, F - 0.07] }).add(BX(l + 0.06, 0.09, 0.24), light, { p: [m, base + 0.02, F - 0.05] }).add(BX(l + 0.02, 0.1, 0.18), light, { p: [m, G + 0.07, F - 0.04] });
			[-0.48, 0.48].forEach((q) => K.add(BX(0.8, 0.42, 0.03), '#17473a', { p: [m + q, 0.56, F + 0.015] }).add(BX(0.7, 0.32, 0.04), light, { p: [m + q, 0.56, F + 0.025] }));
			[s * 2.93, s * (IN + 0.03)].forEach((q) => K.add(BX(0.11, top - base, 0.13), green, { p: [q, (top + base) / 2, F - 0.06] }));
			// inside the window: a cream bed, and the low back of the show case
			K.add(faces([[[s * 2.98, base, F - 0.1], [s * IN, base, F - 0.1], [s * DOOR, base, back], [s * 2.98, base, back]]]), '#e9dfc4').add(BX(2.3, 0.72, 0.05), '#4a3022', { p: [s * 1.82, 0.52, back - 0.02], m: 7 });
			// the cheek that slants back to the door
			const X = s * (IN + DOOR) / 2, L = Math.hypot(IN - DOOR, 0.95), a = s * (Math.PI / 2 - Math.atan2(IN - DOOR, 0.95));
			put(X, 0, F - 0.57, -a, () => K.add(BX(L, base - G, 0.08), green, { p: [0, (base + G) / 2, 0] }).add(BX(L, 0.08, 0.13), light, { p: [0, base + 0.02, 0] }).add(BX(L, 0.1, 0.1), green, { p: [0, top - 0.02, 0] }).add(BX(0.62, 0.36, 0.13), '#17473a', { p: [0, 0.55, 0] }));
			K.add(BX(0.12, top - G, 0.12), green, { p: [s * (DOOR + 0.03), (top + G) / 2, back] });
			// lamps in the window
			[-0.62, 0.05, 0.7].forEach((q, i) => lamp(s * 1.95 + q, 3.4, F - 0.4 - (i % 2) * 0.25, 0.22, '#f4f2ea', 0.72));
			// the words on the glass lean forward
			const M = K.base.clone();
			K.base.multiply(new T.Matrix4().makeTranslation(m, 1.32, F - 0.05)).multiply(new T.Matrix4().makeShear(0, 0, 0.22, 0, 0, 0));
			words(s < 0 ? 'CAPPUCCINO' : 'LATTE', 0.135, GLASS, [s < 0 ? -0.4 : -0.5, 0, 0.02], { fat: 0.25, m: 6 });
			words(s < 0 ? 'CAFFE' : 'ESPRESSO', 0.135, GLASS, [s < 0 ? 0.62 : 0.4, 0, 0.02], { fat: 0.25, m: 6 });
			K.add(BX(0.035, 0.035, 0.01), GLASS, { p: [s < 0 ? 0.26 : -0.13, 0, 0.04], m: 6 });
			K.base.copy(M);
		});
		// the standpipe in the left panel, the roundel and its brown band on the right window
		K.add(CY(0.1, 0.1, 0.1, 10), light, { p: [-2.5, 0.5, F + 0.08], r: [Math.PI / 2, 0, 0] }).add(CY(0.06, 0.06, 0.12, 8), '#8c2f2a', { p: [-2.5, 0.5, F + 0.16], r: [Math.PI / 2, 0, 0] });
		put(1.95, 2.42, F - 0.05, 0, () => {
			roundel(0.43, 1, 6);
			[-1, 1].forEach((s) => { K.add(BX(0.48, 0.3, 0.012), brown, { p: [s * 0.69, 0, -0.01] }); [-0.11, 0.11].forEach((v) => K.add(BX(0.44, 0.025, 0.012), GLASS, { p: [s * 0.7, v, 0.012], m: 6 })); });
		});
		// Over the doorway the number of the house, a pane to each figure; the door, brass at its foot, stands open to the right.
		K.add(BX(1.3, 0.44, 0.06), green, { p: [0, 2.78, back] }).add(BX(1.3, 0.1, 0.1), green, { p: [0, 2.52, back] });
		[...'1912'].forEach((c, i) => K.add(BX(0.25, 0.32, 0.03), '#2f2219', { p: [-0.42 + i * 0.28, 2.79, back + 0.045] }).add(capitals(c, 0.22, { fat: 0.22, deep: 0 }), '#e0b45c', { p: [-0.42 + i * 0.28, 2.79, back + 0.085] }));
		put(DOOR - 0.04, 0, back + 0.08, -1.18, () => {
			[-0.02, 0.94].forEach((q) => K.add(BX(0.13, 2.2, 0.06), green, { p: [q + 0.04, G + 1.18, 0] }));
			[[0.42, 0.62], [1.02, 0.12], [2.22, 0.14]].forEach(([v, h]) => K.add(BX(0.9, h, 0.055), green, { p: [0.5, G + v - 0.04, 0] }));
			K.add(BX(0.98, 0.24, 0.075), '#d0a24a', { p: [0.5, G + 0.2, 0], k: 1 });
			[-1, 1].forEach((s) => { K.add(TUBE([[0.98, G + 0.98, s * 0.03], [0.98, G + 1, s * 0.1], [0.98, G + 1.4, s * 0.1], [0.98, G + 1.42, s * 0.03]], 0.02, 10, 6), '#e0b45c', { k: 1 }).add(BX(0.07, 0.12, 0.08), '#d0a24a', { p: [0.98, G + 1.58, 0], k: 1 }); });
			// notices on the glass
			K.add(BX(0.34, 0.46, 0.02), '#f7f5ee', { p: [0.44, G + 1.72, 0] }).add(BX(0.34, 0.3, 0.02), '#3a231b', { p: [0.44, G + 1.3, 0] });
			turned(Math.PI, () => { const q = -0.44; ['NEVER BE', 'WITHOUT', 'GREAT', 'COFFEE'].forEach((t, i) => words(t, 0.055, '#1c1a18', [q, G + 1.88 - i * 0.1, 0.01], { gap: 0.2 })); words('OPEN', 0.09, white, [q, G + 1.3, 0.01]); });
		});

		// ── in the left window two baskets of coffee with chalk boards, in the right one cups, bags and a poster ──
		put(-2.42, base - 0.02, F - 0.55, 0, () => basket(0, 0, 0));
		put(-1.55, base - 0.02, F - 0.62, 0, () => basket(0, 0, 0));
		[[-2.42, 'PIKE PLACE/ROAST'], [-1.55, 'TRAVEL/TUMBLER']].forEach(([q, t], i) => K.add(BX(0.42, 0.44, 0.03), '#26231f', { p: [q, 1.95, F - 0.86] }).add(BX(0.02, 0.5, 0.02), '#8a6844', { p: [q, 1.55, F - 0.88] }) && t.split('/').forEach((e, k) => words(e, 0.052, '#f2ead6', [q, 2.08 - k * 0.09, F - 0.845])) || price(i ? '14.95' : '11.95', 0.12, '#f3c98a', [q, 1.84, F - 0.845]));
		K.add(BX(1.3, 0.2, 0.34), wood, { p: [1.75, base + 0.1, F - 0.7], m: 2 }).add(BX(0.9, 0.2, 0.2), wood, { p: [1.75, base + 0.3, F - 0.78], m: 2 });
		[-0.5, -0.25, 0, 0.25, 0.5].forEach((q, i) => cup(1.75 + q, base + 0.2, F - 0.6, 0.14 + (i % 3) * 0.02, i % 2 ? '#6d3a2c' : '#f7f4ec'));
		[-0.33, -0.11, 0.11, 0.33].forEach((q, i) => bag(1.75 + q, base + 0.4, F - 0.78, i % 2 ? '#efe6d2' : '#c99e66', 0.85));
		K.add(CY(0.16, 0.13, 0.2, 10), '#c49a5e', { p: [2.62, base + 0.1, F - 0.45] });
		for (let i = 0; i < 14; i++) K.add(SP(0.035, 5, 3), '#4a2614', { p: [2.62 + Math.sin(i * 2.4) * 0.1 * Math.sqrt(i / 14), base + 0.21, F - 0.45 + Math.cos(i * 2.4) * 0.1 * Math.sqrt(i / 14)], s: [1, 0.7, 1.3] });

		// ── inside ──
		// The far wall, yellow in the lamplight, three framed pictures, the brown band with the roundel between two words of neon.
		put(0, 0, -F + 0.32, 0, () => {
			K.add(BX(7.2, 1.9, 0.04), '#d8b75c', { p: [0, 1.75, 0] }).add(BX(7.2, 0.62, 0.1), brown, { p: [0, 2.98, 0.03] }).add(BX(7.2, 0.03, 0.12), white, { p: [0, 2.74, 0.03] }).add(BX(7.2, 0.03, 0.12), white, { p: [0, 3.22, 0.03] });
			put(0, 2.98, 0.1, 0, () => roundel(0.36, 0, 0, 0));
			words('ESPRESSO', 0.2, '#ffe9c0', [-1.25, 2.98, 0.085], { m: 6 });
			words('CAPPUCCINO', 0.2, '#ffe9c0', [1.4, 2.98, 0.085], { m: 6 });
			[-1.3, 0, 1.3].forEach((q, i) => K.add(BX(0.74, 0.54, 0.05), '#1f1a17', { p: [q, 2.1, 0.03] }).add(BX(0.6, 0.4, 0.03), '#e9e2cf', { p: [q, 2.1, 0.06] }).add(BX(0.42, 0.13 + i * 0.04, 0.02), '#7f7a70', { p: [q, 2.02 + i * 0.02, 0.085] }).add(BX(0.2, 0.1, 0.02), '#4d4943', { p: [q + 0.08, 2.14, 0.11] }));
			K.add(BX(3.4, 0.9, 0.5), wood, { p: [-0.9, 0.73, 0.35], m: 7 }).add(BX(3.5, 0.06, 0.6), '#8a5c3a', { p: [-0.9, 1.2, 0.35], m: 2 });
			// the espresso machine on it, and cups
			K.add(BX(0.8, 0.44, 0.4), '#c9ced0', { p: [-1.4, 1.46, 0.34], k: 1 }).add(BX(0.86, 0.08, 0.44), '#8f979a', { p: [-1.4, 1.72, 0.34], k: 1 }).add(BX(0.7, 0.14, 0.06), '#3a3f41', { p: [-1.4, 1.42, 0.56] });
			[-0.55, -0.35, -0.15, 0.1, 0.3].forEach((q) => cup(q, 1.23, 0.44, 0.15));
		});
		// along the right wall the long counter, menus on black boards above it, shelves and boxes behind
		put(3.6, 0, 0, -Math.PI / 2, () => {
			K.add(BX(3.9, 0.95, 0.5), wood, { p: [-0.5, 0.76, 1.35], m: 7 }).add(BX(4, 0.07, 0.66), '#94633d', { p: [-0.5, 1.26, 1.35], m: 2 });
			['BREWED', 'ESPRESSO', 'TEA'].forEach((t, i) => { const q = -1.5 + i * 1.1; K.add(BX(1, 0.72, 0.05), '#6b4a30', { p: [q, 2.6, 0.12] }).add(BX(0.92, 0.64, 0.03), '#1e1c1a', { p: [q, 2.6, 0.145] }); words(t, 0.1, '#f3c98a', [q, 2.82, 0.155]); for (let k = 0; k < 4; k++) K.add(BX(0.44 - (k % 2) * 0.1, 0.025, 0.01), '#d9d2c0', { p: [q - 0.18, 2.68 - k * 0.09, 0.18] }).add(BX(0.1, 0.03, 0.01), '#f3c98a', { p: [q + 0.32, 2.68 - k * 0.09, 0.18] }); });
			[1.3, 1.75].forEach((h) => { K.add(BX(3.6, 0.04, 0.26), '#8a5c3a', { p: [-0.5, h, 0.15] }); for (let i = 0; i < 12; i++) i % 3 === 2 ? K.add(BX(0.26, 0.24, 0.2), '#c9a876', { p: [-2.15 + i * 0.3, h + 0.14, 0.15] }) : K.add(CY(0.07, 0.07, 0.2, 7), i % 2 ? '#d9b04a' : '#f2ecdc', { p: [-2.15 + i * 0.3, h + 0.12, 0.15] }); });
			[-1.7, -1.4, -1, 0.3].forEach((q, i) => (i < 3 ? bag(q, 1.3, 1.4, i % 2 ? '#efe6d2' : '#c99e66') : K.add(BX(0.4, 0.3, 0.3), '#3a3f41', { p: [q, 1.45, 1.35] })));
			// the brass pillar with the seal of the first store on its slanting top
			K.add(CY(0.17, 0.17, 1.1, 14), '#c89a40', { p: [1.62, 0.83, 1.42], k: 1 }).add(CY(0.21, 0.21, 0.05, 16), '#e0b45c', { p: [1.62, 1.42, 1.42], r: [0.4, 0, 0], k: 1 });
		});
		// the left wall: dark shelves up to the ceiling, bags, jars and mugs
		put(-3.6, 0, 0, Math.PI / 2, () => {
			K.add(BX(4, 2.8, 0.06), '#4a3022', { p: [0.4, 1.7, 0.05], m: 7 });
			for (let r = 0; r < 5; r++) { K.add(BX(4, 0.05, 0.32), '#7a5236', { p: [0.4, 0.62 + r * 0.46, 0.2] }); for (let i = 0; i < 13; i++) { const q = -1.45 + i * 0.3, h = 0.645 + r * 0.46, k = (i + r * 2) % 5; if (k < 2) bag(q, h, 0.22, k ? '#efe6d2' : '#c99e66', 0.95); else if (k === 2) cup(q, h, 0.22, 0.17); else if (k === 3) K.add(CY(0.085, 0.085, 0.24, 7), '#d9b04a', { p: [q, h + 0.12, 0.22] }).add(CY(0.06, 0.06, 0.05, 7), '#2c2a28', { p: [q, h + 0.26, 0.22] }); } }
		});
		// The stand of coffee just inside the door, and two rows of enamel lamps.
		K.add(BX(0.56, 1.5, 0.4), '#3a3a38', { p: [-0.28, 1.03, 0.85] });
		for (let r = 0; r < 4; r++) { K.add(BX(0.6, 0.03, 0.2), '#6d6a64', { p: [-0.28, 0.42 + r * 0.34, 1.12] }); [-0.18, 0, 0.18].forEach((q) => bag(-0.28 + q, 0.435 + r * 0.34, 1.12, r % 2 ? '#c99e66' : '#d8b884', 0.95)); }
		K.add(BX(0.44, 0.36, 0.04), '#2f1d16', { p: [-0.28, 2.0, 0.9] });
		words('PIKE PLACE', 0.05, '#f3e6c8', [-0.28, 2.04, 0.925]);
		[-1.6, 0.35, 1.7].forEach((q, i) => [1.3, -0.4, -2].forEach((b, k) => (i || k) && lamp(q, 3.44, b, 0.42 + ((i + k) % 2) * 0.1, '#f4f2ea', 0.95)));

		// The sign with three roundels hangs across the pavement, the same from both sides.
		put(0.68, 2.8, F + 1.02, Math.PI / 2, () => {
			K.add(BX(1.56, 0.56, 0.04), white).add(BX(1.56, 0.03, 0.07), '#b9bcb8', { p: [0, 0.29, 0] });
			[0, Math.PI].forEach((a) => turned(a, () => { K.add(BX(1.56, 0.22, 0.02), brown, { p: [0, 0, 0.032] }); [-0.08, 0.08].forEach((v) => K.add(BX(1.56, 0.014, 0.012), white, { p: [0, v, 0.056] })); [-0.5, 0, 0.5].forEach((q) => put(q, 0, 0.085, 0, () => roundel(0.245))); }));
			[-0.6, 0.6].forEach((q) => K.add(BX(0.02, 0.28, 0.02), '#55524c', { p: [q, 0.44, 0] }).add(new T.TorusGeometry(0.03, 0.008, 4, 8), '#55524c', { p: [q, 0.4, 0] }));
		});
		// baskets of petunias under the edge of the canopy, long and trailing
		[-3.4, 3.4].forEach((q, n) => {
			[-1, 1].forEach((s) => beam([q, 3.3, F + 1.66], [q + s * 0.2, 2.86, F + 1.66], 0.014, '#55524c'));
			K.add(CY(0.24, 0.14, 0.18, 9), '#5a4632', { p: [q, 2.78, F + 1.66] });
			for (let i = 0; i < 9; i++) { const a = i * 0.7; K.add(SP(0.13, 5, 3), i % 2 ? '#5d9148' : '#4a7d3c', { p: [q + Math.sin(a) * 0.2, 2.84 - (i % 3) * 0.14, F + 1.66 + Math.cos(a) * 0.2], s: [1, 1.2, 1] }); }
			for (let i = 0; i < 30; i++) { const a = i * 2.4, v = i / 30, r = 0.32 - v * 0.08; goods.petunia(q + Math.sin(a) * r, 2.98 - v * 0.62, F + 1.66 + Math.cos(a) * r, a, i + n); }
		});
		// the white rain pipe on the left pier, the rope for the queue before it
		beam([-3.25, G, F + 0.07], [-3.25, 2.7, F + 0.07], 0.09, white);
		beam([-3.25, 2.68, F + 0.07], [-3.62, 3.2, F + 0.07], 0.09, white);
		K.add(BX(0.14, 0.05, 0.12), '#c9c6bb', { p: [-3.25, 0.5, F + 0.06] }).add(BX(0.14, 0.05, 0.12), '#c9c6bb', { p: [-3.25, 2.2, F + 0.06] });
		[-3.75, -2.75].forEach((q) => K.add(CY(0.025, 0.025, 0.9, 6), '#2c2f2e', { p: [q, 0.62, F + 0.5] }).add(CY(0.14, 0.16, 0.05, 10), '#2c2f2e', { p: [q, 0.2, F + 0.5] }).add(new T.TorusGeometry(0.05, 0.014, 5, 10), '#2c2f2e', { p: [q, 1.12, F + 0.5] }));
		K.add(TUBE([[-3.75, 1.06, F + 0.5], [-3.5, 0.82, F + 0.5], [-3.25, 0.75, F + 0.5], [-3, 0.82, F + 0.5], [-2.75, 1.06, F + 0.5]], 0.04, 14, 6), '#d9b25a');

		// ── the party walls: on the right the brick house next door, white where it faces our roof; on the left what the next shop left ──
		K.add(BX(0.42, 7.7, d + 0.1), red, { p: [w / 2 + 0.22, 3.85, 0], m: 10 }).add(BX(0.05, 7.6 - H - 0.3, d - 0.3), '#eceae2', { p: [w / 2 - 0.02, (7.6 + H + 0.3) / 2, 0], m: 1 }).add(BX(0.6, 0.14, d + 0.3), '#4d6f86', { p: [w / 2 + 0.22, 7.76, 0] });
		K.add(BX(0.5, 3.1, 0.14), '#a7a59c', { p: [w / 2 + 0.24, 1.73, F + 0.06], m: 14 }).add(BX(0.56, 0.3, 0.2), green, { p: [w / 2 + 0.24, 3.42, F + 0.08] });
		put(w / 2 + 0.43, 0, 0, Math.PI / 2, () => {
			// where its floors and stairs were: a line of joist holes, a chimney flue, a bricked-up door, iron plates
			[3.2, 5.6].forEach((h) => { K.add(BX(d - 0.2, 0.07, 0.03), '#7d3d30', { p: [0, h + 0.22, 0.01] }); for (let i = 0; i < 9; i++) K.add(BX(0.2, 0.24, 0.02), '#4a2620', { p: [-2.6 + i * 0.65, h, 0.02] }); });
			K.add(BX(0.8, 7.5, 0.12), '#b0604c', { p: [1.7, 3.75, 0.05], m: 10 }).add(BX(1.1, 2.3, 0.05), '#c08a74', { p: [-1.2, 1.3, 0.02], m: 10 }).add(BX(1.4, 0.2, 0.08), '#a7a59c', { p: [-1.2, 2.55, 0.03] });
			[-2.3, 0.3].forEach((q) => K.add(CY(0.17, 0.17, 0.06, 8), '#33302d', { p: [q, 4.4, 0.03], r: [Math.PI / 2, 0, 0] }).add(BX(0.5, 0.06, 0.05), '#33302d', { p: [q, 4.4, 0.05] }).add(BX(0.06, 0.5, 0.05), '#33302d', { p: [q, 4.4, 0.075] }));
		});
		put(-w / 2, 0, 0, -Math.PI / 2, () => {
			K.add(BX(d - 1, H - 0.7, 0.06), '#a86a55', { p: [-0.4, H / 2 - 0.35, 0.01], m: 10 }).add(BX(d - 1.6, 2.6, 0.05), '#dcd2b2', { p: [-0.5, 1.62, 0.04], m: 1 }).add(BX(d - 0.9, 0.1, 0.12), '#8d9290', { p: [-0.4, 3.5, 0.06] }).add(BX(d - 1.5, 0.22, 0.05), '#6b4a30', { p: [-0.5, 0.42, 0.05] });
			[-2.2, -0.4, 1.4].forEach((q) => K.add(BX(0.1, 2.6, 0.05), '#c7bb98', { p: [q, 1.62, 0.055] }));
			[-2.2, 0.6].forEach((q) => K.add(CY(0.16, 0.16, 0.06, 8), '#33302d', { p: [q, 4.5, 0.05], r: [Math.PI / 2, 0, 0] }));
			for (let i = 0; i < 7; i++) K.add(BX(0.2, 0.22, 0.03), '#5a3328', { p: [-2.6 + i * 0.75, 3.85, 0.035] });
		});

		// ── the back: a service door under a lamp, barred windows, meters, a drain, bins ──
		put(0, 0, -F, Math.PI, () => {
			K.add(BX(1.36, 2.46, 0.1), green, { p: [-2.2, 1.42, 0.02] }).add(BX(1.1, 2.26, 0.1), '#7c8a86', { p: [-2.2, 1.34, 0.045] }).add(BX(0.08, 0.2, 0.06), '#c9ced0', { p: [-1.8, 1.25, 0.12], k: 1 }).add(BX(0.8, 0.4, 0.03), '#6c7a76', { p: [-2.2, 0.62, 0.105] }).add(BX(1.6, 0.16, 0.7), '#9a968c', { p: [-2.2, 0.22, 0.34] });
			lamp(-2.2, 3.1, 0.3, 0.05, '#2f5a48', 0.8);
			K.add(BX(0.05, 0.05, 0.32), '#2b2e2c', { p: [-2.2, 3.1, 0.15] });
			[0.1, 1.75].forEach((q) => { pane(q, 2.5, 0.02, 1.2, 1.2, green, 3, 2); K.add(BX(1.5, 0.1, 0.18), '#d8cfa8', { p: [q, 1.82, 0.05] }); for (let i = 0; i < 6; i++) K.add(BX(0.03, 1.36, 0.03), '#2c2f2e', { p: [q - 0.55 + i * 0.22, 2.5, 0.15] }); [1.95, 3.05].forEach((h) => K.add(BX(1.3, 0.04, 0.03), '#2c2f2e', { p: [q, h, 0.17] })); });
			K.add(BX(0.4, 0.55, 0.16), '#8d9290', { p: [3, 1.5, 0.08] }).add(CY(0.12, 0.12, 0.05, 10), '#dfe6e8', { p: [3, 1.62, 0.18], r: [Math.PI / 2, 0, 0] }).add(BX(0.05, 3.4, 0.05), '#8d9290', { p: [3, 3.5, 0.05] });
			K.add(BX(0.1, H - 0.3, 0.1), white, { p: [3.6, H / 2, 0.06] }).add(BX(0.9, 0.5, 0.3), '#b9bdba', { p: [-0.75, 4.3, 0.16] });
			for (let i = 0; i < 4; i++) K.add(BX(0.8, 0.03, 0.04), '#7f8785', { p: [-0.75, 4.13 + i * 0.11, 0.33] });
		});
		// on the roof: air units on kerbs, a duct between them, a skylight, vents
		[[-1.9, -1], [1.5, -1.7]].forEach(([a, b]) => { K.add(BX(1.5, 0.12, 1.2), '#8d9290', { p: [a, H, b] }).add(BX(1.36, 0.7, 1.06), '#b9bdba', { p: [a, H + 0.4, b] }).add(CY(0.4, 0.4, 0.06, 14), '#565c5b', { p: [a, H + 0.78, b] }); for (let i = 0; i < 4; i++) K.add(BX(1.1, 0.04, 0.03), '#7f8785', { p: [a, H + 0.22 + i * 0.13, b + 0.55] }); });
		beam([-1.2, H + 0.3, -1.2], [0.85, H + 0.3, -1.6], 0.34, '#a4aaa7');
		K.add(BX(1.7, 0.2, 1.1), '#8f9a92', { p: [0.1, H + 0.02, 1] }).add(BX(1.56, 0.14, 0.96), '#9dbcc4', { p: [0.1, H + 0.16, 1], m: 4 }).add(BX(0.05, 0.16, 1), '#8f9a92', { p: [0.1, H + 0.17, 1] });
		[[-2.9, 1], [2.9, 0.8], [2.7, 1.5]].forEach(([a, b]) => K.add(CY(0.07, 0.07, 0.6, 7), '#8d9290', { p: [a, H + 0.2, b] }).add(trim(new T.ConeGeometry(0.13, 0.1, 7, 1, true)), '#70777a', { p: [a, H + 0.54, b] }));
		K.base.identity();
		solids.box(x, z, ry, w + 0.3, d + 0.3, y - 3, y + H + 0.3);
		solids.box(x, z, ry, 5.4, 3, y + 5, y + H + 0.9, -0.1, -1.3);
		solids.box(x, z, ry, w + 0.3, 2.1, y + 2.3, y + 3.6, 0, F + 1);
		solids.box(x, z, ry, 0.62, d + 0.3, y - 3, y + 7.85, w / 2 + 0.24, 0);
		solids.box(x, z, ry, 1.3, 0.34, y - 1, y + 1.2, -3.25, F + 0.5);
		solids.box(x, z, ry, w - 0.6, 0.5, y - 1, y + 2.4, 0, -F - 0.4);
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
			[1.02, 1.32, 1.66].forEach((h) => beam([a[0], h, a[1]], [b[0], h, b[1]], h > 1.6 ? 0.09 : 0.045, '#e4e6e3'));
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
				[-1, 1].forEach((s) => beam(P(0.4, s), P(r, s), 0.09, c));
				for (let k = 0; k < 8; k++) { const q = 1.6 + k * 0.92; beam(P(q, k % 2 ? 1 : -1), P(q + 0.92, k % 2 ? -1 : 1), 0.045, c); }
				// thin rods from the hub to the rim between the trusses
				const b = a + Math.PI / 21;
				[-1, 1].forEach((s) => beam([Math.sin(b) * 0.4, Math.cos(b) * 0.4, s * 0.6], [Math.sin(b) * r, Math.cos(b) * r, s * 0.74], 0.02, shade));
			}
			for (let i = 0; i < 42; i++) {
				const a = ((i + 0.5) / 42) * TAU, X = Math.sin(a) * r, Y = Math.cos(a) * r, C = [[-0.3, -0.36], [0.3, -0.36], [0.42, -0.12], [0.4, 0.16], [0.28, 0.34], [-0.28, 0.34], [-0.4, 0.16], [-0.42, -0.12]];
				// a cabin: dark glass within a white frame, a white floor and an air unit on top; it hangs level
				put(X, Y - 0.1, 0, 0, () => {
					K.add(EX(C, 1.02), '#27333f', { m: 4 }).add(BX(0.64, 0.1, 1.06), c, { p: [0, -0.4, 0] }).add(BX(0.6, 0.06, 1.06), c, { p: [0, 0.37, 0] }).add(BX(0.34, 0.12, 0.4), shade, { p: [0, 0.45, 0] });
					[-1, 1].forEach((s) => [[1, 2], [2, 3], [3, 4], [5, 6], [6, 7], [7, 0]].forEach(([p, q]) => beam([...C[p], s * 0.53], [...C[q], s * 0.53], 0.055, c)));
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
			[1.65, 2.42, 3.2, 3.98, 4.75].forEach((w) => beam([a, b, w], [p, q, w], w === 1.65 || w === 4.75 ? 0.16 : 0.08, c));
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
			beam([e * 10.5, 1.45, -1.4], [e * 10.5, 1.45, 1.4], 0.05, '#f2c53d');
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
					[0.24, 0.5].forEach((h) => beam([a, y + h, b], [p, y + h, q], 0.045, g));
					for (let k = 0; k <= n; k++) K.add(BX(0.045, 0.5, 0.045), g, { p: [a + ((p - a) * k) / n, y + 0.25, b + ((q - b) * k) / n] });
				}
			}));
			[-1, 1].forEach((e) => { const b = beam(end) - 0.08; [0.24, 0.5].forEach((h) => beam([e * end, y + h, -b], [e * end, y + h, b], 0.045, g)); for (let k = 1; k < 6; k++) K.add(BX(0.045, 0.5, 0.045), g, { p: [e * end, y + 0.25, (k / 3 - 1) * b] }); });
		};
		rail(7.5, 10.8, 3.58);
		rail(0, 8.55, 5.04);
		[-1, 1].forEach((e) => {
			// green stairs from the bow up to the sun deck, orange life rings on the rails
			[-1, 1].forEach((s) => {
				for (let i = 0; i < 7; i++) K.add(BX(0.2, 0.05, 0.46), g, { p: [e * (9.75 - i * 0.18), 3.72 + i * 0.21, s * 1.66] });
				[-0.25, 0.25].forEach((o) => { beam([e * 9.85, 3.6, s * 1.66 + o], [e * 8.55, 5.1, s * 1.66 + o], 0.07, g); beam([e * 9.85, 4.1, s * 1.66 + o], [e * 8.55, 5.6, s * 1.66 + o], 0.045, g); });
				[[8.2, 5.3], [9.4, 3.84]].forEach(([q, h]) => K.add(new T.TorusGeometry(0.15, 0.045, 5, 12), '#f0582c', { p: [e * q, h, s * (beam(q) - 0.02)] }));
			});
			// the wheelhouse: a white house, a rounded front of leaning windows, a wide green roof
			put(e * 6.9, 5.04, 0, e > 0 ? Math.PI / 2 : -Math.PI / 2, () => {
				K.add(BX(3.6, 0.72, 1.9), w, { p: [0, 0.36, 0] }).add(BX(1.6, 0.12, 0.05), '#6b4a2e', { p: [0, 0.42, 0.97] });
				[-1.25, 1.25].forEach((q) => K.add(BX(0.42, 0.26, 0.04), dark, { p: [q, 0.42, 0.95], m: 4 }));
				const Q = [[-1.5, -0.95], [1.5, -0.95], [1.7, 0.1], [1.35, 0.8], [0.7, 1.12], [-0.7, 1.12], [-1.35, 0.8], [-1.7, 0.1]], at2 = (k, h) => Q.map(([a, b]) => [a * k, h, b * k]), ring2 = (A, B2, c, m) => K.add(faces(A.map((p, i) => { const j = (i + 1) % A.length; return [A[j], p, B2[i], B2[j]]; })), c, { m });
				ring2(at2(0.92, 0.72), at2(0.96, 0.95), w, 0);
				ring2(at2(0.95, 0.95), at2(1.03, 1.42), dark, 4);
				Q.forEach(([a, b], i) => { beam([a * 0.96, 0.94, b * 0.96], [a * 1.045, 1.43, b * 1.045], 0.07, w); const [p, q] = Q[(i + 1) % 8], n = i === 0 || i === 4 ? 4 : 2; for (let k = 1; k < n; k++) { const u = a + ((p - a) * k) / n, v = b + ((q - b) * k) / n; beam([u * 0.955, 0.95, v * 0.955], [u * 1.035, 1.42, v * 1.035], 0.045, w); } });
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
	/**
	 * Foellinger Auditorium at the south end of the Quad, after photographs of its front, sides and back: a
	 * brick drum under a low ribbed copper dome, a front block with six Ionic columns between two wings, a round
	 * lobe on each side, and a plain square block with blind panels behind.
	 */
	const foellinger = (x, z, ry) => {
		const y = at(x, z) - 0.1,
			brick = '#a35a45',
			deep = '#96492f',
			lime = '#ddd3c0',
			shade = '#c9bea9',
			copper = '#86b1aa',
			patina = '#4f9d85',
			bronze = '#3c5a52',
			tan = '#b98b62',
			GL = '#40525c',
			// heights: the terrace, the foot of the cornice, the top of the walls
			F = 1.4,
			C = 7.4,
			H = 9.5,
			box = (x0, x1, z0, z1, lo, hi) => solids.box(x, z, ry, x1 - x0, z1 - z0, y + lo, y + hi, (x0 + x1) / 2, (z0 + z1) / 2),
			block = (x0, x1, z0, z1, y0, y1, c = brick, m = 10) => K.add(BX(x1 - x0, y1 - y0, z1 - z0), c, { p: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], m }),
			/** A panel of coloured mosaic in a pale frame. */
			mosaic = (q, h, w = 1.1, t = 0.36) => {
				K.add(BX(w, t, 0.08), '#efe6d2', { p: [q, h, 0.02] }).add(BX(w - 0.1, t - 0.1, 0.04), '#b9a37c', { p: [q, h, 0.05] }).add(CY(t * 0.38, t * 0.38, 0.04, 10), '#efe6d2', { p: [q, h, 0.08], r: [Math.PI / 2, 0, 0] });
				[-1, 1].forEach((s) => [0.28, 0.4].forEach((e, i) => K.add(BX(0.11, 0.11, 0.03), i ? '#7d8f6b' : '#efe6d2', { p: [q + s * e * w, h, 0.075], r: [0, 0, Math.PI / 4] })));
			},
			/** The lyre that stands on the cresting over each break in the wall. */
			lyre = (px, pz, a) => put(px, H + 0.42, pz, a, () => {
				[-1, 1].forEach((s) => K.add(TUBE([[s * 0.1, 0, 0], [s * 0.32, 0.18, 0], [s * 0.2, 0.42, 0], [s * 0.3, 0.68, 0], [s * 0.42, 0.62, 0]], 0.055, 8, 4), patina));
				K.add(BX(0.62, 0.14, 0.16), patina, { p: [0, 0.03, 0] });
				[-0.09, 0, 0.09].forEach((q) => K.add(BX(0.035, 0.62 + (q ? 0 : 0.1), 0.035), patina, { p: [q, 0.36, 0] }));
			}),
			/** A length of wall top seen from its own front: pale cornice, brick attic, copper gutter with palmettes. */
			crown = (x0, x1, f, stone = lime) => {
				const w = x1 - x0, m = (x0 + x1) / 2;
				K.add(BX(w, 0.42, 0.3), stone, { p: [m, C + 0.26, f + 0.1] }).add(BX(w + 0.3, 0.2, 0.62), stone, { p: [m, C + 0.68, f + 0.22] }).add(BX(w + 0.1, 0.12, 0.3), shade, { p: [m, C + 0.84, f + 0.08] })
					.add(BX(w + 0.24, 0.2, 0.4), bronze, { p: [m, H + 0.02, f + 0.08] }).add(BX(w + 0.2, 0.24, 0.16), patina, { p: [m, H + 0.24, f + 0.16] });
				for (let i = 0; i < Math.round(w / 0.3); i++) K.add(BX(0.13, 0.12, 0.14), shade, { p: [x0 + 0.15 + i * 0.3, C + 0.52, f + 0.32] });
				const n = Math.max(1, Math.round(w / 0.95));
				for (let i = 0; i < n; i++) K.add(new T.CircleGeometry(0.2, 7), patina, { p: [x0 + ((i + 0.5) / n) * w, H + 0.38, f + 0.26], s: [1, 1.2, 1] });
			};
		O(x, y, z, ry);

		// ── the drum and the dome
		K.add(CY(9.5, 9.6, 2.6, 48), lime, { p: [0, 0, 0], m: 5 }).add(CY(9.2, 9.2, 8.2, 48), brick, { p: [0, 5.4, 0], m: 10 })
			.add(CY(9.45, 9.35, 0.42, 48), lime, { p: [0, C + 0.26, 0] }).add(CY(9.72, 9.6, 0.2, 48), lime, { p: [0, C + 0.68, 0] }).add(CY(9.34, 9.34, 0.14, 48), lime, { p: [0, 4.2, 0] })
			.add(CY(9.5, 9.4, 0.22, 48), bronze, { p: [0, H + 0.02, 0] }).add(CY(9.45, 9.45, 0.24, 48), patina, { p: [0, H + 0.24, 0] });
		K.add(LA([[9.45, H + 0.3], [9.1, H + 0.5], [9.02, H + 0.95], [8.6, H + 1.02], [8.52, H + 1.4], [7.9, H + 2.1], [6.9, H + 2.95], [5.6, H + 3.75], [4.4, H + 4.25], [3.5, H + 4.5]], 56), copper);
		[[9.06, 0.95], [8.56, 1.38]].forEach(([r, h]) => K.add(new T.TorusGeometry(r, 0.07, 4, 56), '#5d8d86', { p: [0, H + h, 0], r: [Math.PI / 2, 0, 0] }));
		for (let i = 0; i < 32; i++) turned((i / 32) * TAU, () => {
			K.add(TUBE([[0, H + 1.42, 8.5], [0, H + 2.13, 7.9], [0, H + 2.98, 6.9], [0, H + 3.79, 5.6], [0, H + 4.54, 3.5]], 0.05, 7, 4), '#5d8d86');
			// lamps are strung along every second rib
			if (i % 2) [[8.2, 1.86], [7.4, 2.68], [6.4, 3.42], [5.2, 4.02], [4.2, 4.42]].forEach(([r, h]) => K.add(BX(0.1, 0.12, 0.1), '#dfe9e4', { p: [0, H + h, r] }));
			// the crown: a flaring openwork ring
			K.add(BX(0.62, 0.05, 0.05), bronze, { p: [0, H + 4.85, 3.52], r: [0, 0, i % 2 ? 0.62 : -0.62] }).add(BX(0.07, 0.62, 0.07), bronze, { p: [0, H + 4.82, 3.56] }).add(SP(0.07, 5, 4), bronze, { p: [0, H + 5.28, 3.78] });
		});
		K.add(CY(3.34, 3.34, 0.6, 32), '#2c403c', { p: [0, H + 4.8, 0] }).add(CY(3.66, 3.6, 0.14, 32), bronze, { p: [0, H + 4.52, 0] }).add(CY(3.86, 3.62, 0.18, 32), bronze, { p: [0, H + 5.16, 0] })
			.add(CY(0.5, 3.7, 0.42, 32), '#6f9a94', { p: [0, H + 5.42, 0] }).add(CY(0.24, 0.4, 0.5, 10), patina, { p: [0, H + 5.8, 0] }).add(SP(0.28, 10, 8), patina, { p: [0, H + 6.2, 0] }).add(CY(0.03, 0.12, 0.5, 6), patina, { p: [0, H + 6.6, 0] });
		// the bays of the drum between the blocks: blind panels, a window above, mosaic in the attic
		for (let i = 0; i < 10; i++) turned((i < 5 ? 1 : -1) * (1.36 + (i % 5) * 0.23), () => {
			K.add(BX(1.5, 2.3, 0.1), deep, { p: [0, 2.9, 9.19], m: 10 }).add(BX(1.62, 0.14, 0.24), lime, { p: [0, 4.2, 9.24] });
			put(0, 0, 9.2, 0, () => { sash(0, 5.75, 1.05, 1.7, tan, { m: 0, n: 1, glass: GL }); mosaic(0, 8.75, 0.95, 0.32); K.add(BX(1.4, 0.18, 0.12), lime, { p: [0, 6.85, 0.02] }); });
			[-1.06, 1.06].forEach((q) => K.add(BX(0.4, 5.9, 0.22), brick, { p: [q, 4.4, 9.18], m: 10 }));
		});

		// ── the front block, on the Quad
		block(-7.4, 7.4, 4, 12, -1.5, H, brick);
		[-1, 1].forEach((s) => {
			const a = s > 0 ? 4.9 : -7.6, b = s > 0 ? 7.6 : -4.9;
			block(a, b, 11, 13.1, -1.5, H - 0.1);
			block(a - 0.12, b + 0.12, 7.6, 13.24, -1.5, F, lime, 5);
			put(s * 6.25, 0, 13.1, 0, () => {
				K.add(BX(2.8, 0.75, 0.16), lime, { p: [0, 6.95, 0.02] }).add(BX(2.84, 0.14, 0.24), shade, { p: [0, 6.6, 0.04] }).add(new T.TorusGeometry(0.17, 0.05, 5, 12), shade, { p: [0.85, 7.02, 0.13] }).add(new T.TorusGeometry(0.17, 0.05, 5, 12), shade, { p: [-0.85, 7.02, 0.13] });
				sash(0, 5.7, 0.78, 1.2, tan, { m: 0, n: 1, glass: GL });
				sash(0, 2.55, 0.86, 1.3, tan, { m: 0, n: 1, glass: GL });
				K.add(BX(1.6, 0.16, 0.12), lime, { p: [0, 4.72, 0.02] }).add(BX(0.3, 0.34, 0.16), lime, { p: [0, 3.44, 0.04] }).add(BX(1.7, 0.16, 0.12), lime, { p: [0, 1.62, 0.04] });
				mosaic(0, 4.1, 0.9);
				mosaic(0, 8.86, 1.1);
				crown(-1.35, 1.35, 0);
			});
			// round the corner, a mosaic and the same cornice as far as the lobe
			put(s * 7.6, 0, 12.6, (s * Math.PI) / 2, () => { crown(-0.5, 0.5, 0); mosaic(0, 8.86, 0.7); });
			put(s * 7.4, 0, 8.4, (s * Math.PI) / 2, () => { crown(-4.2, 4.2, 0); [-2.6, 0, 2.6].forEach((q) => mosaic(q, 8.86)); });
		});
		put(0, 0, 12, 0, () => {
			K.add(BX(9.9, 0.86, 1.1), lime, { p: [0, 7, 0.55] }).add(BX(9.9, 0.08, 1.14), shade, { p: [0, 6.86, 0.56] });
			put(0, 0, 0.75, 0, () => { K.add(BX(9.8, 1.3, 1), brick, { p: [0, 8.8, -0.52], m: 10 }); crown(-4.9, 4.9, 0.02); [-3.12, 0, 3.12].forEach((q) => mosaic(q, 8.86, 1.5, 0.42)); [-1.56, 1.56, -4.6, 4.6].forEach((q) => K.add(CY(0.17, 0.17, 0.08, 10), '#d8b98c', { p: [q, 8.86, 0.02], r: [Math.PI / 2, 0, 0] })); });
			// three doorways: three leaves of leaded glass, a fanlight, an eagle keystone and a stone panel above
			[-3.12, 0, 3.12].forEach((q) => {
				K.add(hoop(0.8, 1.1, 0.1, 12), deep, { p: [q, 3.7, 0.02], m: 10 }).add(BX(1.6, 0.12, 0.2), tan, { p: [q, 3.66, 0.08] })
					.add(new T.CircleGeometry(0.8, 16, 0, Math.PI), GL, { p: [q, 3.7, 0.05], m: 4 }).add(hoop(0.72, 0.82, 0.12, 12), tan, { p: [q, 3.7, 0.06] }).add(hoop(0.3, 0.36, 0.08, 8), tan, { p: [q, 3.7, 0.08] })
					.add(BX(1.64, 2.3, 0.08), tan, { p: [q, 2.55, 0.02] }).add(BX(2.2, 0.12, 0.12), lime, { p: [q, 4.86, 0.06] }).add(BX(0.34, 0.5, 0.3), lime, { p: [q, 4.68, 0.1] })
					.add(BX(1.5, 1.1, 0.12), lime, { p: [q, 5.62, 0.04] }).add(BX(1.24, 0.86, 0.06), shade, { p: [q, 5.62, 0.09] }).add(new T.TorusGeometry(0.28, 0.05, 5, 16), lime, { p: [q, 5.62, 0.12] }).add(BX(1.7, 0.12, 0.2), lime, { p: [q, 5.02, 0.06] });
				for (let i = 1; i < 6; i++) bar([q + Math.cos((i * Math.PI) / 6) * 0.33, 3.7 + Math.sin((i * Math.PI) / 6) * 0.33, 0.1], [q + Math.cos((i * Math.PI) / 6) * 0.75, 3.7 + Math.sin((i * Math.PI) / 6) * 0.75, 0.1], 0.02, tan, 4);
				[-0.52, 0, 0.52].forEach((e) => {
					K.add(BX(0.36, 1.4, 0.04), GL, { p: [q + e, 2.38, 0.08], m: 4 }).add(BX(0.36, 0.34, 0.04), GL, { p: [q + e, 3.36, 0.08], m: 4 }).add(BX(0.03, 1.4, 0.03), tan, { p: [q + e, 2.38, 0.11] });
					[2, 2.4, 2.8].forEach((h) => K.add(BX(0.36, 0.03, 0.03), tan, { p: [q + e, h, 0.11] }));
				});
			});
		});
		// six columns, single at the ends and in pairs between the doors
		[-4.4, -2, -1.22, 1.22, 2, 4.4].forEach((q) => {
			K.add(BX(0.78, 0.16, 0.78), lime, { p: [q, F + 0.06, 12.78] }).add(CY(0.32, 0.36, 0.14, 14), lime, { p: [q, F + 0.2, 12.78] }).add(CY(0.24, 0.29, 4.75, 14), lime, { p: [q, F + 2.6, 12.78] })
				.add(BX(0.74, 0.1, 0.6), lime, { p: [q, 6.52, 12.78] }).add(BX(0.6, 0.16, 0.5), lime, { p: [q, 6.4, 12.78] });
			[-1, 1].forEach((s) => K.add(CY(0.14, 0.14, 0.62, 9), shade, { p: [q + s * 0.29, 6.32, 12.78], r: [Math.PI / 2, 0, 0] }));
		});
		// the terrace, the steps down, and the pedestals with their lamps of five globes
		block(-5, 5, 12, 13.4, -1, F, shade, 5);
		for (let i = 0; i < 7; i++) K.add(BX(10.1, F - i * 0.2 + 0.8, 0.42), i % 2 ? '#b9b2a4' : '#c6bfb0', { p: [0, (F - i * 0.2 - 0.8) / 2, 13.5 + i * 0.42], m: 5 });
		[-1, 1].forEach((s) => {
			block(s > 0 ? 5.05 : -6.75, s > 0 ? 6.75 : -5.05, 13.2, 15.4, -1, F, lime, 5);
			block(s > 0 ? 4.97 : -6.83, s > 0 ? 6.83 : -4.97, 13.2, 15.5, F - 0.02, F + 0.14, lime, 5);
			K.add(BX(0.5, 0.3, 0.5), patina, { p: [s * 5.9, F + 0.28, 14.6] }).add(CY(0.07, 0.12, 2, 8), patina, { p: [s * 5.9, F + 1.4, 14.6] }).add(SP(0.17, 9, 7), '#fbf7ea', { p: [s * 5.9, F + 2.85, 14.6], m: 6 });
			for (let i = 0; i < 4; i++) { const a = (i * Math.PI) / 2 + 0.78, X = s * 5.9 + Math.sin(a) * 0.34, Z = 14.6 + Math.cos(a) * 0.34; bar([s * 5.9, F + 2.2, 14.6], [X, F + 2.38, Z], 0.03, patina); K.add(SP(0.15, 8, 6), '#fbf7ea', { p: [X, F + 2.52, Z], m: 6 }); }
			// a handrail between the doors
			bar([s * 1.6, F + 0.85, 13.3], [s * 1.6, 1, 16.1], 0.035, '#4a4f4c');
			[[13.3, F], [14.7, 0.75], [16.1, 0.1]].forEach(([q, h]) => bar([s * 1.6, h, q], [s * 1.6, h + 0.88, q], 0.03, '#4a4f4c'));
		});
		// the balustrade towards the Quad, with roses before it and a way round each end
		block(-3.6, 3.6, 18.5, 18.95, -0.6, 0.36, lime, 5);
		block(-3.6, 3.6, 18.48, 18.97, 0.94, 1.1, lime, 5);
		for (let i = 0; i < 17; i++) if (i % 8) K.add(LA([[0.06, 0], [0.1, 0.12], [0.13, 0.26], [0.05, 0.46], [0.09, 0.58]], 7), lime, { p: [-3.4 + i * 0.425, 0.36, 18.72] });
		[-3.4, 0, 3.4].forEach((q) => K.add(BX(0.52, 1.3, 0.6), lime, { p: [q, 0.5, 18.72], m: 5 }).add(BX(0.62, 0.14, 0.7), lime, { p: [q, 1.2, 18.72] }));
		for (let i = 0; i < 13; i++) K.add(SP(0.32, 6, 5), i % 3 ? '#4d7a3d' : '#5d8c48', { p: [-3.2 + i * 0.53, 0.32, 19.3], s: [1, 0.9, 0.8] }).add(SP(0.09, 5, 4), i % 2 ? '#d8486a' : '#c02f45', { p: [-3.1 + i * 0.53, 0.62, 19.36] }).add(SP(0.08, 5, 4), '#e36a86', { p: [-3.35 + i * 0.53, 0.5, 19.52] });

		// ── a round lobe on each side of the front, lower, with a pale metal roof
		[-1, 1].forEach((s) => {
			const X = s * 7.9, Z = 9.7, R = 2.45;
			K.add(CY(R + 0.1, R + 0.14, 2.9, 24), lime, { p: [X, -0.05, Z], m: 5 }).add(CY(R, R, 6.2, 24), brick, { p: [X, 4.4, Z], m: 10 })
				.add(CY(R + 0.24, R + 0.12, 0.42, 24), lime, { p: [X, C + 0.1, Z] }).add(CY(R + 0.5, R + 0.4, 0.2, 24), lime, { p: [X, C + 0.42, Z] }).add(CY(0.3, R + 0.4, 0.7, 24), '#cfd8d8', { p: [X, C + 0.86, Z] })
				.add(CY(R + 0.08, R + 0.08, 0.14, 24), lime, { p: [X, 4.86, Z] });
			put(X, 0, Z, (s * Math.PI) / 2, () => {
				[-0.62, 0, 0.62].forEach((a) => turned(a, () => put(0, 0, R, 0, () => { sash(0, 5.85, 0.76, 1.4, tan, { m: 0, n: 1, glass: GL }); K.add(BX(0.9, 0.24, 0.1), lime, { p: [0, 4.42, 0.02] }).add(BX(0.8, 0.2, 0.1), lime, { p: [0, 6.95, 0.02] }); })));
				// a side door under a small pediment
				put(0, 0, R, 0, () => { K.add(BX(1.5, 2.5, 0.3), lime, { p: [0, 2.6, 0] }).add(BX(1.06, 2.1, 0.1), '#7a5238', { p: [0, 2.4, 0.14], m: 7 }).add(BX(1.8, 0.14, 0.44), lime, { p: [0, 3.86, 0.08] }); flat([[-0.9, 3.92, 0.24], [0.9, 3.92, 0.24], [0, 4.34, 0.24]], lime); [-1, 1].forEach((e) => bar([e * 0.92, 3.95, 0.2], [0, 4.4, 0.2], 0.07, lime)); K.add(BX(2, 1.3, 1), shade, { p: [0, 0.65, 0.5], m: 5 }).add(BX(2, 0.8, 0.5), shade, { p: [0, 0.4, 1.2], m: 5 }).add(BX(2, 0.4, 0.5), shade, { p: [0, 0.2, 1.7], m: 5 }); });
			});
			// the flat piece of wall that faces the Quad, a stone diamond on it
			put(s * 8, 0, 12.1, 0, () => { K.add(BX(1.7, 6.4, 0.16), brick, { p: [0, 4.3, 0.02], m: 10 }).add(BX(1.74, 0.42, 0.4), lime, { p: [0, C + 0.1, 0.1] }).add(BX(1.8, 0.2, 0.7), lime, { p: [0, C + 0.42, 0.2] }).add(BX(1.74, 2.6, 0.3), lime, { p: [0, 0.1, 0.05], m: 5 }).add(BX(1.74, 0.14, 0.24), lime, { p: [0, 4.86, 0.04] }); K.add(BX(1, 0.95, 0.1), lime, { p: [0.1 * s, 5.75, 0.1] }).add(BX(0.4, 0.4, 0.08), shade, { p: [0.1 * s, 5.75, 0.14], r: [0, 0, Math.PI / 4] }); mosaic(0.1 * s, 4.1, 0.8); });
		});

		// ── the square block behind, with nothing but panels on it
		block(-7.4, 7.4, -12.6, -4, -1.5, H);
		block(-7.6, 7.6, -12.72, -5, -1.5, 0.9, lime, 5);
		[-1, 1].forEach((s) => block(s > 0 ? 4.9 : -7.55, s > 0 ? 7.55 : -4.9, -12.85, -6, -1.5, H - 0.05));
		[-1, 1].forEach((s) => block(s > 0 ? 4.8 : -7.65, s > 0 ? 7.65 : -4.8, -12.95, -9, -1.5, 0.9, lime, 5));
		const blind = (q, w, d = 0) => {
			K.add(BX(w, 2.2, 0.06), deep, { p: [q, 5.6, d + 0.01], m: 10 }).add(BX(w, 2.3, 0.06), deep, { p: [q, 2.55, d + 0.01], m: 10 }).add(BX(w + 0.3, 0.16, 0.14), lime, { p: [q, 4.1, d + 0.03] }).add(BX(w * 0.72, 0.2, 0.1), '#efe6d2', { p: [q, 7.02, d + 0.02] });
			[-1, 1].forEach((s) => [5.6, 2.55].forEach((h) => K.add(BX(0.08, 2.3, 0.12), brick, { p: [q + s * (w / 2 + 0.03), h, d + 0.02], m: 10 })));
			mosaic(q, 8.76, w * 0.85, 0.42);
		};
		put(0, 0, -12.6, Math.PI, () => {
			for (let i = 0; i < 5; i++) { blind((i - 2) * 1.86, 1.2); if (i) K.add(CY(0.1, 0.1, 0.08, 8), '#efe6d2', { p: [(i - 2.5) * 1.86, 7.02, 0.02], r: [Math.PI / 2, 0, 0] }); }
			crown(-4.9, 4.9, 0);
			[-1, 1].forEach((s) => { blind(s * 6.22, 1.5, 0.25); put(s * 6.22, 0, 0.25, 0, () => crown(-1.33, 1.33, 0)); K.add(BX(1.3, 2.3, 0.1), lime, { p: [s * 6.22, 1.3, 0.36] }).add(BX(1.06, 2.2, 0.08), '#a98a66', { p: [s * 6.22, 1.2, 0.42], m: 7 }); });
		});
		[-1, 1].forEach((s) => put(s * 7.4, 0, -9.4, (s * Math.PI) / 2, () => { crown(-3.3, 3.3, 0.1); [-2, 0, 2].forEach((q) => blind(q, 1.3, 0.15)); }));
		// flat roofs behind the parapets, with skylights at the back
		block(-7.5, 7.5, 6, 12.9, H - 0.1, H + 0.1, '#5f5e5b', 0);
		block(-7.4, 7.4, -12.7, -5, H - 0.1, H + 0.1, '#5f5e5b', 0);
		[-5.4, 0.8, 4.6].forEach((q) => K.add(BX(0.9, 0.4, 1.4), '#d9dcd8', { p: [q, H + 0.3, -10.9] }));
		[[-4.2, 11.7], [3, 11.9]].forEach(([p, q]) => K.add(BX(0.7, 0.4, 0.6), '#a9aaa6', { p: [p, H + 0.3, q] }));
		[-7.35, -5.05, 5.05, 7.35].forEach((q) => { lyre(q, 13.35, 0); lyre(q, -13.1, Math.PI); });
		[-1.56, 1.56].forEach((q) => { lyre(q, 13, 0); lyre(q, -12.85, Math.PI); });
		[-1, 1].forEach((s) => [-12, -6.6].forEach((q) => lyre(s * 7.75, q, (s * Math.PI) / 2)));
		K.base.identity();

		solids.round(x, z, 9.75, y - 3, y + 10.1);
		[[9.2, 10, 10.6], [8.6, 10.5, 11.5], [7.7, 11.4, 12.4], [6.6, 12.3, 13.3], [5.3, 13.2, 14], [4, 13.9, 15.3], [0.6, 15, 16.6]].forEach(([r, a, b]) => solids.round(x, z, r, y + a, y + b));
		box(-7.8, 7.8, 4, 13.5, -3, 10);
		box(-7.8, 7.8, -13.1, -4, -3, 10);
		[-1, 1].forEach((s) => {
			const X = s * 7.9, Z = 9.7;
			solids.round(x + X * Math.cos(ry) + Z * Math.sin(ry), z - X * Math.sin(ry) + Z * Math.cos(ry), 2.95, y - 3, y + 8.7);
			box(X - 1.05, X + 1.05, 10, 12.7, -3, 8);
			box(s > 0 ? 10 : -12.4, s > 0 ? 12.4 : -10, 8.6, 10.8, -3, 0.9);
			box(s > 0 ? 4.97 : -6.83, s > 0 ? 6.83 : -4.97, 13.2, 15.5, -3, 1.6);
			box(s * 5.9 - 0.3, s * 5.9 + 0.3, 14.3, 14.9, 1, 4.5);
		});
		box(-5.05, 5.05, 13.3, 14.6, -3, 1.4);
		box(-5.05, 5.05, 14.5, 15.8, -3, 0.75);
		box(-3.75, 3.75, 18.4, 19.6, -3, 1.3);
	};
	/**
	 * Altgeld Hall, after photographs from every side and from the air. The front (+z) is the real north front:
	 * the bell tower on its left, the gabled entrance in the middle, the stone-roofed turret and the west wing
	 * on its right. Behind them a court with a flat roof, the east range, the stair turret and the south wing.
	 */
	const altgeld = (x, z, ry) => {
		const y = at(x, z) - 0.1,
			ST = '#8d7563',
			DK = '#6f5d50',
			BELT = '#5b4d44',
			TAN = '#cdb596',
			EAST = '#ab8f6e',
			RED = '#c0553b',
			CAP = '#8f8779',
			GL = '#4c6372',
			PATINA = '#5f9d88',
			box = (x0, x1, z0, z1, lo, hi) => solids.box(x, z, ry, x1 - x0, z1 - z0, y + lo, y + hi, (x0 + x1) / 2, (z0 + z1) / 2),
			block = (x0, x1, z0, z1, y0, y1, c = ST) => K.add(BX(x1 - x0, y1 - y0, z1 - z0), c, { p: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], m: 5 }),
			/** A round-headed opening w wide, its spring at y1, with a fan of long stones over it. */
			arched = (q, y0, w, y1, { fan = 0.34, stone = BELT, frame = TAN } = {}) => {
				const r = w / 2;
				K.add(BX(w + 0.16, y1 - y0, 0.1), frame, { p: [q, (y0 + y1) / 2, 0.02] })
					.add(BX(w, y1 - y0 - 0.02, 0.05), GL, { p: [q, (y0 + y1) / 2, 0.06], m: 4 })
					.add(new T.CircleGeometry(r + 0.08, 10, 0, Math.PI), frame, { p: [q, y1, 0.08] })
					.add(hoop(r + 0.06, r + fan, 0.14, 8), stone, { p: [q, y1, 0.04] })
					.add(BX(w + 0.3, 0.1, 0.18), frame, { p: [q, y0 - 0.05, 0.06] })
					.add(BX(w, 0.05, 0.05), frame, { p: [q, (y0 + y1) / 2 + 0.1, 0.09] })
					.add(BX(w + 0.1, 0.08, 0.06), frame, { p: [q, y1, 0.09] });
			},
			/** Two arched lights side by side under one tan round head, a colonnette between them. */
			pair = (q, y0) => {
				const y1 = y0 + 1.25;
				K.add(BX(1.36, 1.3, 0.1), TAN, { p: [q, y0 + 0.65, 0.03] })
					.add(new T.CircleGeometry(0.68, 14, 0, Math.PI), TAN, { p: [q, y0 + 1.3, 0.082] })
					.add(hoop(0.72, 1.12, 0.16, 10), BELT, { p: [q, y0 + 1.3, 0.05] })
					.add(hoop(1.12, 1.2, 0.2, 10), DK, { p: [q, y0 + 1.3, 0.06] })
					.add(BX(1.6, 0.12, 0.22), TAN, { p: [q, y0 - 0.06, 0.08] })
					.add(CY(0.07, 0.07, 1.1, 6), DK, { p: [q, y0 + 0.6, 0.13] })
					.add(BX(0.2, 0.12, 0.14), DK, { p: [q, y0 + 1.2, 0.13] })
					.add(new T.TorusGeometry(0.11, 0.03, 4, 10), DK, { p: [q, y0 + 1.72, 0.1] });
				[-0.32, 0.32].forEach((e) => K.add(BX(0.44, y1 - y0 - 0.1, 0.05), GL, { p: [q + e, y0 + 0.62, 0.075], m: 4 }).add(new T.CircleGeometry(0.22, 8, 0, Math.PI), DK, { p: [q + e, y1 - 0.03, 0.1] }).add(BX(0.44, 0.05, 0.04), TAN, { p: [q + e, y0 + 0.62, 0.11] }));
			},
			/** A narrow square-headed window from y0 up; those at the foot sit on the thicker rough base. */
			slot = (q, y0, h, w = 0.5) => sash(q, y0 + h / 2, w, h, TAN, { m: 0, n: 1, glass: GL, d: y0 < 1 ? 0.16 : 0 }),
			/** A wall of wing windows: low ones in the rough base, arched ones above it, square ones under the eaves. */
			wing = (n, step, { base = 1, second = 5.9 } = {}) => {
				for (let i = 0; i < n; i++) {
					const q = (i - (n - 1) / 2) * step;
					if (base) slot(q, 0.55, 0.9, 0.7);
					arched(q, 2.85, 0.68, 4.45, { fan: 0.22, stone: DK });
					slot(q, second, 1.35, 0.68);
				}
			},
			/** Belts and a corbelled eaves cornice round a block. */
			belts = (x0, x1, z0, z1, top, c = ST) => {
				block(x0 - 0.16, x1 + 0.16, z0 - 0.16, z1 + 0.16, -1.5, 2.1, c === ST ? DK : '#94795c');
				[[2.1, 0.2], [5.3, 0.1]].forEach(([h, e]) => block(x0 - e, x1 + e, z0 - e, z1 + e, h, h + 0.16, BELT));
				block(x0 - 0.12, x1 + 0.12, z0 - 0.12, z1 + 0.12, top - 0.42, top - 0.22, DK);
				block(x0 - 0.3, x1 + 0.3, z0 - 0.3, z1 + 0.3, top - 0.18, top, BELT);
			};
		O(x, y, z, ry);

		// ── the walls and roofs of the wings
		// the nave behind the entrance runs from the front to the south range; its ridge stands over the door
		block(-3, 4.4, -9.9, 9.3, -1.5, 9);
		block(-3.14, 4.54, -9.94, 9.44, -1.5, 0.9, DK);
		roof(-3.35, 4.75, -10.2, 9.32, 8.98, 2.95, RED, { turn: 1, hi: 0 });
		block(4.3, 4.62, -7, 1.2, 8.62, 8.98, BELT);
		// west wing (right), four bays with a hipped roof
		block(4.4, 11, 1.2, 7.2, -1.5, 8.4);
		belts(4.42, 11, 1.2, 7.2, 8.4);
		roof(2.2, 11.32, 0.88, 7.52, 8.4, 2.5, RED, { lo: 0 });
		// east wing (left), behind the tower
		block(-11.2, -5, 0.8, 6.4, -1.5, 8.4);
		belts(-11.2, -5, 0.8, 6.4, 8.4);
		roof(-11.52, -4, 0.48, 6.72, 8.4, 2.4, RED, { hi: 0 });
		// east range, of paler stone, and the south range that joins it to the nave
		block(-8.9, -3, -10.2, 0.8, -1.5, 8.4, EAST);
		belts(-8.9, -3, -10.2, 0.8, 8.4, EAST);
		[[-9.22, -5.2]].forEach(([a, b]) => {
			roof(a, b + 1.2, -10.4, 2, 8.4, 1.5, RED, { turn: 1, hi: 0 });
			block(a + 3.2, b + 1.4, -8, 0.4, 8.4, 9, '#9f9a92');
		});
		// the flat roof over the court, with its plant
		block(-6.3, -2.6, -7.6, 2.6, 8.4, 9.75, '#b9b5ad');
		block(-6.4, -2.5, -7.7, 2.7, 9.7, 9.86, '#d6d3cb');
		[[-5.2, -1, 1.1, 0.8, 1.6], [-4, -3.2, 0.8, 0.5, 0.8], [-5.2, -5.4, 1, 0.6, 1], [-4.2, 1.4, 0.8, 0.7, 0.8]].forEach(([p, q, w, h, d]) => K.add(BX(w, h, d), '#a3a7a6', { p: [p, 9.86 + h / 2, q] }));
		// south wing, across the back
		block(-8.9, 7.2, -15, -10.1, -1.5, 8.4);
		belts(-8.9, 7.2, -15, -10.1, 8.4);
		roof(-9.22, 7.52, -15.32, -9.78, 8.4, 2.3, RED);
		[-6.45, 4.75].forEach((q) => K.add(CY(0.03, 0.12, 0.5, 6), RED, { p: [q, 10.95, -12.55] }));

		// ── windows, side by side with the photographs of each side
		put(7.9, 0, 7.2, 0, () => {
			// west wing, north side: arched heads above, tall ones with a transom below
			for (let i = 0; i < 4; i++) {
				const q = -1.75 + i * 1.5;
				arched(q, 5.75, 0.66, 7.05, { fan: 0.26 });
				slot(q, 2.85, 1.35, 0.8);
				slot(q, 4.4, 0.55, 0.8);
				slot(q, 0.55, 0.9, 0.8);
			}
		});
		put(11, 0, 4.2, Math.PI / 2, () => [-1.7, 0, 1.7].forEach((q) => { arched(q, 5.75, 0.66, 7.05, { fan: 0.26 }); slot(q, 2.85, 2.1, 0.8); slot(q, 0.55, 0.9, 0.8); }));
		put(8.2, 0, 1.2, Math.PI, () => [-1.8, 0, 1.6].forEach((q) => { arched(q, 5.75, 0.66, 7.05, { fan: 0.26 }); slot(q, 2.85, 2.1, 0.8); slot(q, 0.55, 0.9, 0.8); }));
		put(4.4, 0, -2.9, Math.PI / 2, () => {
			// the book stacks: tall slits, one above the other, the middle row ending in an arch
			[-2.7, 0, 2.5].forEach((q, k) => {
				[1, 2.75, 4.5].forEach((h) => slot(-q, h, 1.4, 0.46));
				if (k === 1) arched(-q, 6.25, 0.46, 7.3, { fan: 0.3 });
				else slot(-q, 6.25, 1.3, 0.46);
			});
		});
		put(-0.85, 0, -15, Math.PI, () => wing(10, 1.52));
		put(7.2, 0, -12.55, Math.PI / 2, () => wing(3, 1.45));
		put(-8.9, 0, -12.65, -Math.PI / 2, () => wing(3, 1.4));
		put(-8.9, 0, -4.6, -Math.PI / 2, () => wing(6, 1.6));
		put(-11.2, 0, 3.6, -Math.PI / 2, () => [-1.6, 0, 1.6].forEach((q) => { arched(q, 5.75, 0.66, 7.05, { fan: 0.26 }); slot(q, 2.85, 2, 0.8); slot(q, 0.55, 0.9, 0.8); }));
		put(-9.3, 0, 6.4, 0, () => [-0.9, 0.7].forEach((q) => { arched(q, 5.75, 0.62, 7.05, { fan: 0.26 }); slot(q, 2.85, 2, 0.74); slot(q, 0.55, 0.9, 0.7); }));
		put(-10.1, 0, 0.8, Math.PI, () => { arched(0, 5.75, 0.6, 7.05, { fan: 0.26 }); slot(0, 2.85, 2, 0.7); });
		// green downpipes at the corners
		[[4.62, -6.9], [11.2, 1], [-9.1, 0.6], [7.4, -9.9]].forEach(([p, q]) => K.add(CY(0.07, 0.07, 8, 5), '#6a5145', { p: [p, 4.2, q] }).add(BX(0.24, 0.3, 0.24), PATINA, { p: [p, 7.9, q] }));

		// ── the entrance front
		const c = 0.7;
		flat([[-3, 9, 9.3], [4.4, 9, 9.3], [c, 11.7, 9.3]], ST, { m: 5 });
		[-1, 1].forEach((s) => bar([c + s * 4.05, 8.86, 9.32], [c, 11.85, 9.32], 0.17, BELT, 6));
		K.add(SP(0.24, 8, 6), BELT, { p: [c, 12.1, 9.32] }).add(new T.TorusGeometry(0.2, 0.06, 4, 10), DK, { p: [c, 10.9, 9.32] });
		put(c, 0, 9.3, 0, () => {
			// four slits with green louvres in the gable
			[-0.9, -0.32, 0.32, 0.9].forEach((q) => K.add(BX(0.24, 0.95, 0.06), PATINA, { p: [q, 9.75, 0.02] }).add(BX(0.4, 0.14, 0.1), DK, { p: [q, 10.3, 0.03] }));
			[-2.05, 0, 2.05].forEach((q) => pair(q, 5.75));
			// the frieze: a stone tablet between runs of chequer work
			K.add(BX(7.4, 0.2, 0.24), BELT, { p: [0, 5.3, 0.06] }).add(BX(7.3, 0.1, 0.14), BELT, { p: [0, 4.6, 0.04] }).add(BX(2.7, 0.42, 0.12), TAN, { p: [0, 4.92, 0.04] });
			sign('law', 2.4, 0.4, [0, 4.92, 0.105]);
			for (let i = 0; i < 26; i++) {
				const q = -3.44 + (i % 13) * 0.18 + (i > 12 ? 4.98 : 0);
				[0, 1].forEach((k) => K.add(BX(0.17, 0.17, 0.05), (i + k) % 2 ? TAN : DK, { p: [q, 4.83 + k * 0.18, 0.03] }));
			}
			// the great arch: a fan of long stones about a moulded round head
			for (let i = 0; i < 19; i++) {
				const a = ((i + 0.5) / 19) * Math.PI;
				K.add(CY(0.155, 0.105, 0.78, 4).rotateY(Math.PI / 4), i % 2 ? '#a18a74' : ST, { p: [Math.cos(a) * 1.72, 2.55 + Math.sin(a) * 1.72, 0.05], r: [0, 0, a - Math.PI / 2] });
			}
			K.add(hoop(2.1, 2.24, 0.26, 16), BELT, { p: [0, 2.55, 0.05] })
				.add(hoop(1.16, 1.34, 0.36, 14), TAN, { p: [0, 2.55, 0.06] })
				.add(hoop(1, 1.16, 0.22, 14), '#b39b80', { p: [0, 2.55, 0.03] })
				.add(new T.CircleGeometry(1.02, 18, 0, Math.PI), '#26343b', { p: [0, 2.55, 0.07], m: 4 })
				.add(BX(2.04, 1.66, 0.06), '#26343b', { p: [0, 1.72, 0.05], m: 4 })
				.add(BX(2.04, 0.1, 0.12), '#1f2a30', { p: [0, 2.55, 0.1] });
			sign('math', 1.32, 0.22, [0, 2.76, 0.13], [0, 0, 0], 6);
			[-0.34, 0.34].forEach((q) => K.add(BX(0.62, 1.62, 0.08), '#6b4032', { p: [q, 1.72, 0.09], m: 7 }).add(BX(0.36, 1.1, 0.04), '#2d3a40', { p: [q, 1.86, 0.14], m: 4 }).add(BX(0.04, 0.5, 0.06), '#d9d4c6', { p: [q * 0.3, 1.7, 0.17], k: 1 }));
			for (let i = 1; i < 6; i++) bar([0, 2.6, 0.1], [Math.cos((i * Math.PI) / 6) * 0.98, 2.6 + Math.sin((i * Math.PI) / 6) * 0.98, 0.1], 0.018, '#1f2a30', 4);
			K.add(SP(0.13, 8, 6), '#ffe9b8', { p: [0, 3.05, 0.35], m: 6 }).add(BX(0.03, 0.35, 0.03), '#1f2a30', { p: [0, 3.3, 0.35] });
			// clustered shafts on both sides of the door
			[-1, 1].forEach((s) => {
				[1.12, 1.3, 1.48].forEach((q, i) => K.add(CY(0.085, 0.085, 1.5, 7), TAN, { p: [s * q, 1.7, 0.2 - i * 0.05] }));
				K.add(BX(0.62, 0.16, 0.36), DK, { p: [s * 1.32, 2.5, 0.12] }).add(BX(0.62, 0.14, 0.36), DK, { p: [s * 1.32, 0.95, 0.12] });
				// a small arched niche beside it, with a window and a bronze plate
				K.add(hoop(0.36, 1.02, 0.12, 10), '#a18a74', { p: [s * 2.86, 2.75, 0.03] }).add(hoop(0.28, 0.38, 0.18, 8), TAN, { p: [s * 2.86, 2.75, 0.04] })
					.add(new T.CircleGeometry(0.28, 10, 0, Math.PI), GL, { p: [s * 2.86, 2.75, 0.08], m: 4 }).add(BX(0.56, 0.5, 0.05), GL, { p: [s * 2.86, 2.5, 0.05], m: 4 })
					.add(BX(0.42, 0.42, 0.08), '#4d5a4e', { p: [s * 2.86, 1.85, 0.05] });
			});
			// broad steps between low walls
			for (let i = 0; i < 5; i++) K.add(BX(3.6 + i * 0.1, 0.18 * (5 - i) + 0.6, 0.4), i % 2 ? '#bdb4a4' : '#c9c0b0', { p: [0, (0.18 * (5 - i)) / 2 - 0.3, 0.5 + i * 0.38], m: 5 });
			[-1, 1].forEach((s) => K.add(BX(1.1, 1.6, 0.9), '#b3a896', { p: [s * 2.45, 0.1, 0.55], m: 5 }).add(BX(1.24, 0.14, 1.04), '#cfc6b5', { p: [s * 2.45, 0.92, 0.55] }));
			bar([0, 1.7, 0.5], [0, 0.9, 2.3], 0.03, '#6b4032');
			[[1.7, 0.5, 1], [0.9, 2.3, 0]].forEach(([h, q, b]) => bar([0, b * 0.8, q], [0, h, q], 0.03, '#6b4032'));
		});
		// the turret at the right of the front: eight sides, a stepped roof of stone slabs
		put(5.1, 0, 8.05, Math.PI / 8, () => {
			const eight = (r, h, q, col, r2 = r) => K.add(CY(r2, r, h, 8), col, { p: [0, q, 0], m: 5 });
			eight(1.55, 3.6, 0.3, DK);
			eight(1.42, 6.6, 5.3, ST);
			[[2.1, 1.6], [5.3, 1.56], [8.45, 1.62], [8.62, 1.74]].forEach(([h, r]) => eight(r, 0.16, h, BELT));
			for (let i = 0; i < 8; i++) K.add(CY(1.62 - i * 0.2, 1.8 - i * 0.2, 0.25, 8), i % 2 ? '#9a9284' : CAP, { p: [0, 8.8 + i * 0.25, 0] });
			K.add(SP(0.15, 7, 5), CAP, { p: [0, 10.95, 0] });
			for (let i = 0; i < 5; i++) put(0, 0, 0, (i - 1) * (Math.PI / 4) + Math.PI / 8, () => {
				const f = 1.42 * Math.cos(Math.PI / 8);
				put(0, 0, f, 0, () => {
					K.add(BX(0.6, 1.5, 0.08), TAN, { p: [0, 6.55, 0.02] }).add(BX(0.44, 1.36, 0.05), GL, { p: [0, 6.55, 0.05], m: 4 }).add(hoop(0.26, 0.34, 0.1, 6), TAN, { p: [0, 7.42, 0.03] }).add(new T.CircleGeometry(0.27, 8, 0, Math.PI), DK, { p: [0, 7.42, 0.05] });
					slot(0, 2.6, 1.3, 0.44);
					slot(0, 4.3, 0.56, 0.44);
				});
				put(0, 0, 1.55 * Math.cos(Math.PI / 8), 0, () => sash(0, 1, 0.44, 0.8, TAN, { m: 0, n: 1, glass: GL }));
			});
		});

		// ── the bell tower at the left of the front
		put(-5.2, 0, 7.5, 0, () => {
			block(-2.42, 2.42, -2.42, 2.42, -1.5, 2.1, DK);
			block(-2.3, 2.3, -2.3, 2.3, 2, 5.3);
			[[2.5, 2.1, 0.16], [2.44, 5.1, 0.2], [2.36, 5.3, 0.18], [2.24, 5.48, 0.16]].forEach(([r, h, t]) => block(-r, r, -r, r, h, h + t, BELT));
			block(-1.95, 1.95, -1.95, 1.95, 5.3, 9.1);
			// the open bell stage: dark inside, its walls only above and below the openings
			block(-1.55, 1.55, -1.55, 1.55, 9, 15, '#2e2826');
			block(-1.95, 1.95, -1.95, 1.95, 14.95, 15.3);
			block(-1.6, 1.6, -1.6, 1.6, 15.2, 16.5, '#2e2826');
			block(-2, 2, -2, 2, 16.35, 16.9);
			for (let i = 0; i < 4; i++) put(0, 0, 0, (i * Math.PI) / 2, () => {
				put(0, 0, 2.3, 0, () => { if (i !== 1) [-0.8, 0.8].forEach((q) => { slot(q, 2.6, 1.7, 0.56); if (i !== 2) slot(q, 0.5, 0.9, 0.56); }); });
				put(0, 0, 1.95, 0, () => {
					pair(0, 5.95);
					K.add(BX(3.9, 0.16, 0.16), BELT, { p: [0, 9.1, 0.02] });
					// three tall arches with bars across them
					K.add(slab((p) => p.moveTo(-1.95, 9.1).lineTo(1.95, 9.1).lineTo(1.95, 15).lineTo(-1.95, 15).lineTo(-1.95, 9.1), [-1.02, 0, 1.02].map((q) => arch(q, 0.78, 9.3, 13.6)), 0.3), ST, { p: [0, 0, -0.16], m: 5 });
					[-1.02, 0, 1.02].forEach((q) => {
						K.add(hoop(0.39, 0.51, 0.2, 7), TAN, { p: [q, 13.6, 0] }).add(hoop(0.56, 0.82, 0.08, 7), BELT, { p: [q, 13.6, 0.02] }).add(BX(0.06, 4.6, 0.06), '#6a5a4d', { p: [q, 11.6, -0.16] });
						for (let k = 0; k < 6; k++) K.add(BX(0.78, 0.07, 0.07), '#6a5a4d', { p: [q, 9.9 + k * 0.68, -0.16] });
					});
					[-1.53, -0.51, 0.51, 1.53].forEach((q) => K.add(CY(0.08, 0.08, 4.1, 6), TAN, { p: [q, 11.4, 0.06] }).add(BX(0.24, 0.16, 0.2), TAN, { p: [q, 13.52, 0.04] }));
					// a gallery of five little arches under the cornice
					K.add(BX(3.9, 0.14, 0.2), BELT, { p: [0, 15.32, 0.02] });
					K.add(slab((p) => p.moveTo(-1.95, 15.3).lineTo(1.95, 15.3).lineTo(1.95, 16.45).lineTo(-1.95, 16.45).lineTo(-1.95, 15.3), [-1.16, -0.58, 0, 0.58, 1.16].map((q) => arch(q, 0.42, 15.42, 15.95)), 0.24), ST, { p: [0, 0, -0.13], m: 5 });
					[-0.87, -0.29, 0.29, 0.87].forEach((q) => K.add(CY(0.07, 0.07, 0.5, 6), TAN, { p: [q, 15.66, 0.03] }));
					for (let k = 0; k < 15; k++) K.add(BX(0.13, 0.22, 0.2), DK, { p: [-1.75 + k * 0.25, 16.72, 0.12] });
					K.add(BX(4.2, 0.18, 0.34), BELT, { p: [0, 16.93, 0.1] });
				});
			});
			// round turrets up the four corners, each with a stepped stone cap and a finial
			[[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([p, q]) => {
				const X = p * 1.9, Z = q * 1.9;
				K.add(CY(0.46, 0.56, 11.7, 10), ST, { p: [X, 11.2, Z], m: 5 }).add(CY(0.58, 0.48, 0.3, 10), BELT, { p: [X, 17.05, Z] });
				for (let k = 0; k < 5; k++) K.add(CY(0.44 - k * 0.09, 0.56 - k * 0.09, 0.26, 9), k % 2 ? '#9a9284' : CAP, { p: [X, 17.33 + k * 0.26, Z] });
				K.add(CY(0.03, 0.05, 0.4, 5), CAP, { p: [X, 18.7, Z] }).add(SP(0.1, 6, 5), CAP, { p: [X, 18.95, Z] });
			});
			// the steep tiled pyramid, flared a little at the eaves
			for (let i = 0; i < 4; i++) put(0, 0, 0, (i * Math.PI) / 2, () => {
				flat([[-1.95, 16.98, 1.95], [1.95, 16.98, 1.95], [1.5, 17.9, 1.5], [-1.5, 17.9, 1.5]], RED, { m: 3 });
				flat([[-1.5, 17.9, 1.5], [1.5, 17.9, 1.5], [0, 21.6, 0]], RED, { m: 3 });
				bar([1.95, 16.98, 1.95], [1.5, 17.9, 1.5], 0.08, '#d56a4a');
				bar([1.5, 17.9, 1.5], [0, 21.6, 0], 0.08, '#d56a4a');
			});
			K.add(SP(0.16, 8, 6), RED, { p: [0, 21.65, 0] }).add(CY(0.02, 0.06, 0.6, 5), RED, { p: [0, 22, 0] });
			// the bronze tablet of the chimes, on the east side
			put(-2.3, 0, 0, -Math.PI / 2, () => K.add(BX(1.9, 0.5, 0.08), PATINA, { p: [0, 2.32, 0.24] }));
		});

		// ── the west court: a round oriel with a green cap in the corner, and the stair turret with its porch
		K.add(CY(0.95, 1.05, 5.4, 14), ST, { p: [5.2, 2.2, 0.75], m: 5 }).add(CY(1.06, 0.96, 0.3, 14), BELT, { p: [5.2, 4.95, 0.75] }).add(CY(0.98, 0.98, 1.6, 14), ST, { p: [5.2, 5.8, 0.75], m: 5 })
			.add(CY(1.12, 1.12, 0.14, 14), BELT, { p: [5.2, 6.62, 0.75] }).add(CY(0.04, 1.14, 1.45, 14), PATINA, { p: [5.2, 7.4, 0.75] });
		[0.35, 0.95, 1.55, 2.15].forEach((a) => put(5.2, 0, 0.75, a, () => put(0, 0, 0.96, 0, () => slot(0, 5.35, 0.9, 0.34))));
		put(5.2, 0, 0.75, 1.1, () => put(0, 0, 1.0, 0, () => slot(0, 1.2, 1.3, 0.4)));
		put(5.4, 0, -8.3, Math.PI / 8, () => {
			K.add(CY(1.36, 1.4, 3.4, 8), DK, { p: [0, 0.4, 0], m: 5 }).add(CY(1.26, 1.26, 9.2, 8), ST, { p: [0, 6.2, 0], m: 5 });
			[[2.1, 1.42], [8.7, 1.38], [10.75, 1.42]].forEach(([h, r]) => K.add(CY(r, r, 0.16, 8), BELT, { p: [0, h, 0] }));
			K.add(CY(0.03, 1.42, 2.4, 8), RED, { p: [0, 12.02, 0], m: 3 }).add(SP(0.12, 6, 5), RED, { p: [0, 13.25, 0] });
			for (let i = 0; i < 8; i++) put(0, 0, 0, (i * Math.PI) / 4 + Math.PI / 8, () => put(0, 0, 1.17, 0, () => {
				K.add(BX(0.36, 0.9, 0.06), TAN, { p: [0, 9.6, 0.02] }).add(BX(0.26, 0.86, 0.05), GL, { p: [0, 9.6, 0.04], m: 4 }).add(new T.CircleGeometry(0.18, 8, 0, Math.PI), TAN, { p: [0, 10.05, 0.05] });
				if (i === 1) [6.6, 4, 2.4].forEach((h) => slot(0, h, 0.95, 0.3));
			}));
		});
		// the porch: a small gable with a deep arch, facing west like the turret
		put(6.6, 0, -9.35, Math.PI / 2, () => {
			K.add(BX(1.9, 4.2, 1.7), ST, { p: [0, 1, -0.6], m: 5 });
			flat([[-0.95, 3.1, 0.25], [0.95, 3.1, 0.25], [0, 3.85, 0.25]], ST, { m: 5 });
			[-1, 1].forEach((s) => { bar([s * 1.05, 3.05, 0.27], [0, 3.95, 0.27], 0.09, BELT); flat(s > 0 ? [[1.05, 3.06, 0.3], [1.05, 3.06, -1.4], [0, 3.94, -1.4], [0, 3.94, 0.3]] : [[-1.05, 3.06, -1.4], [-1.05, 3.06, 0.3], [0, 3.94, 0.3], [0, 3.94, -1.4]], CAP, { m: 5 }); });
			K.add(BX(1.1, 1.8, 0.08), '#2b2421', { p: [0, 1.2, 0.24] }).add(new T.CircleGeometry(0.55, 12, 0, Math.PI), '#2b2421', { p: [0, 2.1, 0.285] }).add(hoop(0.55, 0.88, 0.16, 10), BELT, { p: [0, 2.1, 0.27] });
			K.add(BX(1.5, 0.3, 0.5), '#c9c0b0', { p: [0, 0.1, 0.5] });
		});
		// a chimney by the tower, one at the end of the west wing
		block(-7.9, -7.1, 1.6, 2.4, 9.4, 12, ST);
		block(-8, -7, 1.5, 2.5, 12, 12.2, BELT);
		block(9.4, 10.1, 1.7, 2.4, 9, 10.9, ST);
		K.base.identity();

		box(-3.2, 4.6, -10, 9.6, -3, 9.1);
		solidRoof(box, -3.35, 4.75, -10.2, 9.5, 9, 3, { turn: 1, hi: 0 });
		box(4, 11.35, 0.9, 7.5, -3, 8.5);
		solidRoof(box, 2.2, 11.32, 0.88, 7.52, 8.4, 2.5, { lo: 0 });
		box(-11.5, -4, 0.5, 6.7, -3, 8.5);
		solidRoof(box, -11.52, -4, 0.48, 6.72, 8.4, 2.4, { hi: 0 });
		box(-9.2, -3, -10.4, 0.8, -3, 8.5);
		solidRoof(box, -9.22, -4, -10.4, 2, 8.4, 1.5, { turn: 1, hi: 0 });
		box(-6.5, -2.4, -7.8, 2.8, 8, 10.6);
		box(-9.2, 7.5, -15.3, -9.8, -3, 8.5);
		solidRoof(box, -9.22, 7.52, -15.32, -9.78, 8.4, 2.3);
		box(-7.7, -2.7, 5, 10, -3, 5.6);
		box(-7.7, -2.7, 5, 10, 5.6, 17.3);
		box(-7, -3.4, 5.7, 9.3, 17.2, 19.2);
		box(-6.2, -4.2, 6.5, 8.5, 19, 22.2);
		const spot = (px, pz, r, hi) => solids.round(x + px * Math.cos(ry) + pz * Math.sin(ry), z - px * Math.sin(ry) + pz * Math.cos(ry), r, y - 3, y + hi);
		spot(5.1, 8.05, 1.75, 10.9);
		spot(5.2, 0.75, 1.15, 8.1);
		spot(5.4, -8.3, 1.45, 13.3);
		box(5.4, 7, -10.4, -8.3, -3, 4);
		box(-8, -7, 1.5, 2.5, 8, 12.3);
		box(9.3, 10.2, 1.6, 2.5, 8, 11);
		box(c - 1.95, c + 1.95, 9.3, 10.5, -3, 0.9);
		box(c - 1.95, c + 1.95, 10.5, 11.4, -3, 0.4);
		[-1, 1].forEach((s) => box(c + s * 2.45 - 0.62, c + s * 2.45 + 0.62, 9.3, 10.4, -3, 1));
	};
	/**
	 * Alma Mater, after photographs from both sides: she stands forward on a pedestal of her own with open arms;
	 * behind her is the empty throne, and over its back Labor (a workman in an apron, on the viewer's left) and
	 * Learning (a woman in classical dress, on the right) clasp hands. Restored bronze on dark granite.
	 */
	const alma = (x, z, ry) => {
		const y = at(x, z) - 0.1,
			br = '#7a5846',
			dk = '#573d32',
			hi = '#8d6a54',
			stone = '#5a5a5e',
			TOP = 2.35,
			B1 = { k: 1 },
			/** A body part: rings through the points [x, y, z, half-width, half-height], the last two across its way. */
			limb = (P, c = br, seg = 9, per = 3) => {
				const C = new T.CatmullRomCurve3(P.map((p) => new T.Vector3(p[0], p[1], p[2]))),
					n = (P.length - 1) * per,
					across = new T.Vector3(1, 0, 0),
					// at each ring: its middle, the two ways across it, and half its size in both
					R = Array.from({ length: n + 1 }, (_, k) => {
						const t = k / n, d = C.getTangent(t), f = Math.min(P.length - 1.0001, t * (P.length - 1)), i = Math.floor(f), e = f - i, s = new T.Vector3(0, 1, 0).cross(d);
						if (s.length() > 0.3) across.copy(s.multiplyScalar(s.dot(across) < 0 ? -1 : 1).normalize());
						const m = (q) => (P[i][q] ?? P[i][3]) + ((P[i + 1][q] ?? P[i + 1][3]) - (P[i][q] ?? P[i][3])) * e, side = across.clone().addScaledVector(d, -across.dot(d)).normalize();
						return [C.getPoint(t), side, d.clone().cross(side).normalize(), m(3), m(4)];
					});
				// both ends are closed
				R.unshift([...R[0].slice(0, 3), 0, 0]);
				R.push([...R[n + 1].slice(0, 3), 0, 0]);
				K.add(cloth(seg, n + 2, (u, v) => {
					const [q, side, up, w, h] = R[Math.round(v * (n + 2))];
					return q.clone().addScaledVector(side, Math.cos(u * TAU) * w).addScaledVector(up, -Math.sin(u * TAU) * h).toArray();
				}), c, B1);
			},
			/** Cloth hanging round the body in folds: rows of [height, half-width, half-depth, depth of fold]. `from` and `to` leave it open. */
			drape = (R, n, c = br, { from = 0, to = 1, seg = n * 4 } = {}) => {
				const side = (flip) => K.add(cloth(seg, (R.length - 1) * 2, (u, v) => {
					const f = Math.min(0.9999, 1 - v) * (R.length - 1), i = Math.floor(f), e = f - i, m = (k) => R[i][k] + (R[i + 1][k] - R[i][k]) * e,
						a = (from + (flip ? 1 - u : u) * (to - from)) * TAU, k = 1 + m(3) * (Math.cos(a * n) + 0.4 * Math.cos(a * n * 0.5 + 1));
					return [Math.sin(a) * m(1) * k, m(0), Math.cos(a) * m(2) * k];
				}), c, B1);
				side(false);
				// an open cloth is seen from inside too
				if (to - from < 1) side(true);
			},
			/** A head looking along +z: brow, nose, lips, chin, ears, and hair that is short (`man`) or gathered at the back. */
			head = (r, man) => {
				K.add(SP(r, 14, 11), br, { s: [0.84, 1.12, 0.96], ...B1 }).add(SP(r * 0.5, 9, 7), br, { p: [0, -r * 0.62, r * 0.42], s: [1.05, 0.8, 0.9], ...B1 })
					.add(BX(r * 0.2, r * 0.46, r * 0.24), br, { p: [0, -r * 0.08, r * 0.9], r: [-0.2, 0, 0], ...B1 }).add(BX(r * 0.42, r * 0.09, r * 0.12), dk, { p: [0, -r * 0.5, r * 0.86], ...B1 })
					.add(BX(r * 0.9, r * 0.08, r * 0.2), br, { p: [0, r * 0.24, r * 0.82], ...B1 });
				[-1, 1].forEach((s) => K.add(SP(r * 0.13, 6, 5), dk, { p: [s * r * 0.34, r * 0.1, r * 0.82], ...B1 }).add(SP(r * 0.2, 6, 5), br, { p: [s * r * 0.84, 0, 0], s: [0.5, 1, 0.8], ...B1 }));
				K.add(SP(r * 1.06, 14, 8), dk, { p: [0, r * 0.26, -r * 0.16], s: [0.88, 1, 0.96], r: [-0.35, 0, 0], ...B1 });
				if (man) for (let i = 0; i < 9; i++) K.add(SP(r * 0.2, 5, 4), dk, { p: [Math.sin(i * 2.4) * r * 0.55, r * (1.12 - (i % 3) * 0.06), r * (0.42 - (i % 4) * 0.3)], ...B1 });
				else {
					for (let i = 0; i < 9; i++) { const a = (i / 8 - 0.5) * 2.6; K.add(SP(r * 0.21, 6, 5), dk, { p: [Math.sin(a) * r * 0.86, r * (0.42 + 0.44 * Math.cos(a)), r * 0.74 * Math.cos(a)], ...B1 }); }
					K.add(SP(r * 0.46, 8, 7), dk, { p: [0, -r * 0.05, -r * 1.12], ...B1 });
				}
			},
			/** An open hand at the end of an arm, palm up. */
			hand = (px, py, pz, a, s) => put(px, py, pz, a, () => {
				K.add(SP(0.1, 8, 6), br, { p: [0, 0, 0.08], s: [0.85, 0.42, 1.2], ...B1 });
				for (let i = 0; i < 4; i++) limb([[(i - 1.5) * 0.045, 0, 0.17, 0.022], [(i - 1.5) * 0.055, 0.02, 0.27, 0.02], [(i - 1.5) * 0.06, 0.055, 0.34, 0.014]], br, 5, 1);
				limb([[s * 0.07, 0.01, 0.05, 0.026], [s * 0.13, 0.06, 0.13, 0.022], [s * 0.15, 0.1, 0.19, 0.014]], br, 5, 1);
			});
		O(x, y, z, ry);

		// ── a low step, then two blocks of granite: a wide one behind and a narrower one before it
		K.add(BX(7.6, 0.4, 6.2), '#c9c2b6', { p: [0, 0.02, 0.1], m: 5 });
		[[4.1, -0.75, 1.9], [2.45, 0.75, 2.1]].forEach(([w, q, d]) => K.add(BX(w + 0.95, 0.3, d + 0.95), stone, { p: [0, 0.34, q] }).add(BX(w + 0.6, 0.12, d + 0.6), stone, { p: [0, 0.54, q] }).add(CY(w / Math.SQRT2, (w + 0.12) / Math.SQRT2, 1.62, 4).rotateY(Math.PI / 4), '#64646a', { p: [0, 1.37, q], s: [1, 1, (d + 0.06) / (w + 0.06)] }).add(BX(w + 0.02, 0.16, d + 0.02), br, { p: [0, 2.24, q], ...B1 }));
		sign('alma', 1.95, 0.32, [0, 1.86, 1.835]);
		sign('almaLines', 1.9, 0.475, [0, 1.42, 1.86]);

		// ── the throne: a panelled seat, its arms ending in scrolls over lions' legs
		K.add(BX(1.7, 0.95, 1.1), dk, { p: [0, TOP + 0.45, -0.95], ...B1 }).add(BX(1.9, 0.14, 1.25), br, { p: [0, TOP + 0.98, -0.92], ...B1 }).add(BX(1.8, 1.05, 0.22), br, { p: [0, TOP + 1.5, -1.42], ...B1 }).add(BX(1.5, 0.75, 0.06), dk, { p: [0, TOP + 1.5, -1.3], ...B1 }).add(CY(0.12, 0.12, 1.96, 9), br, { p: [0, TOP + 2.06, -1.42], r: [0, 0, Math.PI / 2], ...B1 });
		[-1, 1].forEach((s) => {
			const X = s * 0.95;
			K.add(BX(0.24, 0.55, 1.15), br, { p: [X, TOP + 1.32, -0.92], ...B1 }).add(CY(0.23, 0.23, 0.34, 14), hi, { p: [X, TOP + 1.52, -0.3], r: [0, 0, Math.PI / 2], ...B1 }).add(new T.TorusGeometry(0.14, 0.035, 5, 12), dk, { p: [X + s * 0.18, TOP + 1.52, -0.3], r: [0, Math.PI / 2, 0], ...B1 }).add(BX(0.24, 0.16, 1.1), hi, { p: [X, TOP + 1.66, -0.88], ...B1 });
			limb([[X, TOP + 1.06, -0.55, 0.16, 0.14], [X, TOP + 0.98, -0.12, 0.17, 0.17], [X, TOP + 0.62, -0.02, 0.16, 0.15], [X, TOP + 0.3, -0.2, 0.12, 0.1], [X, TOP + 0.1, -0.12, 0.14, 0.12]], br, 9, 3);
			K.add(SP(0.17, 8, 6), br, { p: [X, TOP + 0.09, 0], s: [1, 0.62, 1.3], ...B1 });
			[-1, 0, 1].forEach((i) => K.add(SP(0.055, 5, 4), hi, { p: [X + i * 0.09, TOP + 0.05, 0.2], ...B1 }));
			K.add(BX(0.05, 0.7, 0.7), br, { p: [s * 0.87, TOP + 0.48, -0.95], ...B1 });
		});

		// ── Alma Mater herself: a high-waisted dress under an open gown with wide sleeves
		put(0, TOP, 0.85, 0, () => {
			drape([[0, 0.7, 0.58, 0.05], [0.5, 0.62, 0.5, 0.05], [1.5, 0.5, 0.4, 0.045], [2.45, 0.42, 0.35, 0.035], [2.5, 0.4, 0.33, 0.01], [2.85, 0.44, 0.37, 0.01], [3.1, 0.4, 0.29, 0], [3.24, 0.16, 0.15, 0]], 13, br, { seg: 60 });
			K.add(new T.TorusGeometry(0.38, 0.03, 5, 28), dk, { p: [0, 2.48, 0], r: [Math.PI / 2, 0, 0], s: [1.05, 0.88, 1], ...B1 }).add(new T.TorusGeometry(0.075, 0.018, 4, 12), hi, { p: [0, 2.92, 0.37], ...B1 });
			// the gown falls from the shoulders on both sides of the dress and closes behind
			drape([[0.02, 0.84, 0.7, 0.045], [0.6, 0.75, 0.6, 0.05], [1.6, 0.62, 0.48, 0.045], [2.5, 0.55, 0.42, 0.03], [3, 0.55, 0.38, 0.01], [3.2, 0.36, 0.27, 0], [3.3, 0.19, 0.19, 0]], 11, dk, { from: 0.105, to: 0.895, seg: 48 });
			[-1, 1].forEach((s) => {
				// its turned-back edge, from the neck to the hem
				limb([[s * 0.12, 3.27, 0.16, 0.05, 0.03], [s * 0.31, 3, 0.34, 0.08, 0.04], [s * 0.35, 2.4, 0.36, 0.08, 0.04], [s * 0.4, 1.4, 0.43, 0.08, 0.05], [s * 0.5, 0.04, 0.57, 0.09, 0.06]], hi, 6, 3);
				limb([[s * 0.36, 3.06, 0, 0.19], [s * 0.7, 2.98, 0.12, 0.16], [s * 0.98, 2.98, 0.3, 0.12], [s * 1.28, 3.08, 0.52, 0.085], [s * 1.42, 3.12, 0.62, 0.062]]);
				hand(s * 1.42, 3.12, 0.6, s * 0.95, -s);
				// the sleeve hangs open from the forearm
				limb([[s * 0.36, 2.94, 0, 0.12, 0.14], [s * 0.68, 2.72, 0.1, 0.25, 0.42], [s * 0.9, 2.62, 0.22, 0.22, 0.52], [s * 1.06, 2.72, 0.34, 0.14, 0.36], [s * 1.14, 2.92, 0.4, 0.1, 0.14]], br, 11, 3);
				[0, 1, 2].forEach((i) => limb([[s * (0.62 + i * 0.13), 3.02, 0.24 + i * 0.07, 0.03], [s * (0.68 + i * 0.13), 2.7, 0.36 + i * 0.06, 0.035], [s * (0.72 + i * 0.12), 2.3, 0.32 + i * 0.05, 0.02]], hi, 5, 2));
				K.add(SP(0.12, 7, 5), dk, { p: [s * 0.2, 0.05, 0.62], s: [0.9, 0.5, 1.5], ...B1 });
			});
			limb([[0, 3.12, -0.02, 0.15], [0, 3.3, 0, 0.12], [0, 3.46, 0.02, 0.12]]);
			put(0, 3.62, 0.05, 0, () => head(0.27, 0));
		});

		// ── Labor, turned to the middle: bare to the waist, a leather apron, a cloth thrown over the stump behind him
		put(-1.4, TOP, -0.72, 1, () => {
			[-1, 1].forEach((s) => { limb([[s * 0.17, 1.7, 0, 0.2], [s * 0.2, 1, 0.05 + s * 0.03, 0.17], [s * 0.21, 0.35, 0.02 + s * 0.08, 0.14], [s * 0.21, 0.06, 0.02 + s * 0.09, 0.13]], dk, 9, 3); K.add(SP(0.15, 8, 6), dk, { p: [s * 0.22, 0.07, 0.14 + s * 0.09], s: [0.9, 0.55, 1.7], ...B1 }); });
			limb([[0, 1.6, 0, 0.36, 0.28], [0, 1.95, 0.01, 0.33, 0.25], [0, 2.35, 0.03, 0.4, 0.27], [0, 2.7, 0.03, 0.46, 0.26], [0, 2.92, 0.02, 0.32, 0.18], [0, 3.02, 0.02, 0.14, 0.13]], br, 14, 3);
			[-1, 1].forEach((s) => K.add(SP(0.17, 8, 6), hi, { p: [s * 0.17, 2.58, 0.2], s: [1.05, 0.75, 0.5], ...B1 }).add(SP(0.16, 8, 6), br, { p: [s * 0.42, 2.74, 0.02], ...B1 }));
			drape([[0.82, 0.42, 0.42, 0.05], [1.3, 0.42, 0.38, 0.03], [1.75, 0.4, 0.33, 0.02], [2, 0.36, 0.29, 0]], 5, hi, { from: -0.34, to: 0.34, seg: 22 });
			K.add(new T.TorusGeometry(0.36, 0.045, 5, 22), dk, { p: [0, 1.96, 0], r: [Math.PI / 2, 0, 0], s: [1, 0.82, 1], ...B1 });
			// his right hand takes hers over the throne; the left lies across it
			limb([[0.44, 2.72, 0.05, 0.14], [0.54, 2.34, 0.4, 0.12], [0.53, 2.2, 0.85, 0.09], [0.49, 2.24, 1.32, 0.065]], br, 8, 3);
			limb([[-0.44, 2.72, 0.05, 0.14], [-0.38, 2.32, 0.34, 0.12], [0.02, 2.14, 0.72, 0.09], [0.4, 2.18, 1.08, 0.065]], br, 8, 3);
			K.add(SP(0.11, 8, 6), br, { p: [0.48, 2.25, 1.38], s: [1, 0.85, 1.4], ...B1 });
			limb([[0, 2.95, 0.01, 0.14], [0, 3.2, 0.05, 0.12]], br, 8, 2);
			put(0, 3.36, 0.08, 0.2, () => head(0.25, 1));
		});
		put(-1.68, TOP, -1.27, 0.4, () => { K.add(CY(0.22, 0.34, 1.1, 8), dk, { p: [0, 0.55, 0], ...B1 }); drape([[0, 0.38, 0.36, 0.12], [0.5, 0.36, 0.34, 0.1], [1.15, 0.26, 0.26, 0.05], [1.3, 0.05, 0.05, 0]], 6, br, { seg: 24 }); });

		// ── Learning, turned to him: a pleated peplos, the aegis with its mask on her breast, a mantle from her left shoulder
		put(1.4, TOP, -0.68, -0.95, () => {
			drape([[0, 0.5, 0.44, 0.07], [0.6, 0.42, 0.36, 0.07], [1.5, 0.36, 0.3, 0.05], [1.95, 0.32, 0.26, 0.03], [2.3, 0.35, 0.28, 0.02], [2.65, 0.4, 0.26, 0], [2.86, 0.3, 0.19, 0], [2.96, 0.13, 0.12, 0]], 11, br, { seg: 48 });
			drape([[1.5, 0.45, 0.37, 0.08], [1.75, 0.38, 0.31, 0.05], [2.02, 0.32, 0.26, 0.01]], 12, hi, { seg: 48 });
			K.add(SP(0.27, 10, 7), dk, { p: [0.02, 2.38, 0.17], s: [1.1, 0.95, 0.5], r: [0, 0, -0.3], ...B1 }).add(SP(0.085, 7, 6), hi, { p: [0.03, 2.4, 0.32], ...B1 });
			for (let i = 0; i < 7; i++) K.add(SP(0.04, 5, 4), hi, { p: [0.03 + Math.sin(i * 0.9) * 0.16, 2.4 + Math.cos(i * 0.9) * 0.15, 0.28], ...B1 });
			// left hand on her hip, the mantle over that arm and down her side
			limb([[0.38, 2.7, 0, 0.13], [0.66, 2.35, -0.04, 0.11], [0.52, 2.06, 0.16, 0.08], [0.3, 2.02, 0.27, 0.06]], br, 8, 3);
			K.add(SP(0.09, 7, 5), br, { p: [0.24, 2, 0.3], s: [1.3, 0.7, 0.8], ...B1 });
			limb([[0.3, 2.86, -0.06, 0.14, 0.12], [0.56, 2.52, -0.1, 0.2, 0.26], [0.7, 2.05, -0.06, 0.17, 0.24], [0.6, 1.5, 0.02, 0.15, 0.2], [0.5, 0.75, -0.06, 0.12, 0.2], [0.46, 0.2, -0.12, 0.06, 0.12]], dk, 10, 3);
			drape([[0.05, 0.58, 0.52, 0.06], [1, 0.52, 0.47, 0.05], [1.7, 0.5, 0.42, 0.04], [2.2, 0.42, 0.35, 0.02], [2.8, 0.38, 0.26, 0]], 8, dk, { from: 0.3, to: 0.72, seg: 20 });
			limb([[-0.38, 2.7, 0, 0.13], [-0.5, 2.34, 0.36, 0.1], [-0.54, 2.2, 0.78, 0.08], [-0.52, 2.25, 1.26, 0.06]], br, 8, 3);
			K.add(SP(0.1, 8, 6), hi, { p: [-0.52, 2.27, 1.3], s: [1, 0.85, 1.4], ...B1 });
			limb([[0, 2.9, 0, 0.12], [0, 3.14, 0.04, 0.1]], br, 8, 2);
			put(0, 3.3, 0.06, -0.15, () => { head(0.24, 0); K.add(new T.TorusGeometry(0.225, 0.035, 5, 18), hi, { p: [0, 0.1, -0.02], r: [Math.PI / 2 - 0.3, 0, 0], ...B1 }); });
		});
		K.base.identity();
		solids.box(x, z, ry, 7.6, 6.2, y - 2, y + 0.22, 0, 0.1);
		solids.box(x, z, ry, 5.05, 2.85, y - 2, y + 2.33, 0, -0.75);
		solids.box(x, z, ry, 3.4, 3.05, y - 2, y + 2.33, 0, 0.75);
		solids.box(x, z, ry, 4.5, 1.9, y + 2, y + 6.1, 0, -0.75);
		solids.box(x, z, ry, 1.7, 1.4, y + 2, y + 6.35, 0, 0.85);
		solids.box(x, z, ry, 3.4, 1.1, y + 4.4, y + 5.7, 0, 1.2);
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
		K.add(BX(W - 2, B1 - 0.1, D - 2), gl2, { p: [0, B1 / 2 + 0.25, 0], m: 4 }).add(BX(W, H - B1, D), gl, { p: [0, (H + B1) / 2, 0], m: 4 });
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
			K.add(BX(2.1, H - 0.8, 0.1), '#26343a', { p: [q, H / 2 + 0.5, D / 2 + 0.03], m: 4 });
			[-1.05, 1.05].forEach((o) => K.add(BX(0.2, H - 0.5, 0.5), pale, { p: [q + o, H / 2 + 0.3, D / 2 + 0.16] }));
			for (let i = 1; i < 6; i++) K.add(BX(1.9, 0.16, 0.3), pale, { p: [q, i < 2 ? 3.3 : B1 + (i - 2) * storeys, D / 2 + 0.14] }).add(BX(1.3, 0.06, 0.06), '#ffe3a8', { p: [q, (i < 2 ? 3.3 : B1 + (i - 2) * storeys) - 0.16, D / 2 + 0.2], m: 6 });
		}));
		// the way in: a white portal two storeys high beside the slot, 1199 over it
		put(-6.3, 0, D / 2, 0, () => {
			K.add(BX(5.4, B1 - 0.3, 0.9), pale, { p: [0, (B1 + 0.6) / 2, 0.1] }).add(BX(4.2, 4.1, 0.1), '#2b3a40', { p: [0, 2.65, 0.56], m: 4 }).add(BX(4.2, 0.5, 0.9), pale, { p: [0, 4.75, 0.6] });
			[-1.05, 0, 1.05].forEach((q) => K.add(BX(0.08, 4, 0.06), '#aeb6b6', { p: [q, 2.6, 0.63] }));
			K.add(BX(4.2, 0.08, 0.06), '#aeb6b6', { p: [0, 3, 0.63] }).add(BX(2, 2.3, 0.04), '#ffdf9f', { p: [0, 1.75, 0.63], m: 6 });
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
				beam([0, H + 0.085, R - 0.32], [0, H + 0.305, 12.02], 0.05, '#7b858d', 0.03);
				beam([0, H + 0.085, r + 0.32], [0, H + 0.305, 11.38], 0.05, '#7b858d', 0.03);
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
				[-0.17, 0.17].forEach((o) => { beam([o, H + 0.12, R - 0.32], [o, H + 0.34, 12.02], 0.04, white, 0.03); beam([o, H + 0.12, r + 0.32], [o, H + 0.34, 11.38], 0.04, white, 0.03); });
				if (i) [[R - 0.36, 1], [r + 0.34, -1]].forEach(([q, s]) => {
					K.add(BX(1.9, 2 * f - 0.36, 0.08), '#a9cbd6', { p: [0, b + f - 0.1, q], m: 4 }).add(BX(1.1, 2.1, 0.06), '#ffe6b4', { p: [0, b + 1.05, q + s * 0.03], m: 6 });
					[-0.97, -0.55, 0, 0.55, 0.97].forEach((o) => K.add(BX(0.06, 2 * f - 0.4, 0.14), white, { p: [o, b + f - 0.12, q + s * 0.02] }));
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
