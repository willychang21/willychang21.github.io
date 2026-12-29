// What makes each city itself: its landmarks, built at toy size but true to the real ones.
import * as T from 'three';
import { gables } from './campus.js';
import { masonry } from './taiwan.js';
import { rnd } from './terrain.js';
import { SIGNS, SIZE } from './signs.js';
import { STROKES } from './strokes.js';

export function landmarks(K, at, B, solids, signs) {
	const { BX, CY, SP, LA, TUBE, EX, O, win, lantern } = B,
		{ put, slab, arch, cloth } = masonry(K, B),
		{ flat, bar, roof, hoop, solidRoof, sash } = gables(K, B),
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
			K.add(CY(0.05, 0.07, 0.2, 6), '#2a2d2f', { p: [0, 6.34, 13.3] }).add(SP(0.075, 6, 4), '#2a2d2f', { p: [0, 6.48, 13.33] });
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
			for (let u = 0; u < 11; u++) for (let v = 0; v < 12; v++) K.add(new T.CircleGeometry(0.078, 7), '#2b383e', { p: [(u - 5) * 0.206, F + 0.2 + v * 0.21, 12.55] });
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
						[-1, 1].forEach((e) => K.add(SP(1, 6, 4), cut, { p: [px + Math.cos(a) * e * 0.085, py + Math.sin(a) * e * 0.085, 0.055], r: [0, 0, a + (s > 0 ? 0 : Math.PI) - e * s * 0.6 * (s > 0 ? 1 : -1)], s: [0.042, 0.115, 0.03] }));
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
				K.add(BX(2.8, 0.75, 0.16), lime, { p: [0, 6.95, 0.02] }).add(BX(2.8, 0.14, 0.24), shade, { p: [0, 6.6, 0.04] }).add(new T.TorusGeometry(0.17, 0.05, 5, 12), shade, { p: [0.85, 7.02, 0.13] }).add(new T.TorusGeometry(0.17, 0.05, 5, 12), shade, { p: [-0.85, 7.02, 0.13] });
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
					.add(BX(1.64, 2.3, 0.08), tan, { p: [q, 2.55, 0.02] }).add(BX(2.2, 0.12, 0.12), lime, { p: [q, 4.86, 0.03] }).add(BX(0.34, 0.5, 0.26), lime, { p: [q, 4.68, 0.1] })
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
			put(s * 8, 0, 12.1, 0, () => { K.add(BX(1.7, 6.4, 0.16), brick, { p: [0, 4.3, 0.02], m: 10 }).add(BX(1.7, 0.42, 0.4), lime, { p: [0, C + 0.1, 0.1] }).add(BX(1.8, 0.2, 0.7), lime, { p: [0, C + 0.42, 0.2] }).add(BX(1.7, 2.6, 0.3), lime, { p: [0, 0.1, 0.05], m: 5 }).add(BX(1.7, 0.14, 0.24), lime, { p: [0, 4.86, 0.04] }); K.add(BX(1, 0.95, 0.1), lime, { p: [0.1 * s, 5.75, 0.1] }).add(BX(0.4, 0.4, 0.08), shade, { p: [0.1 * s, 5.75, 0.14], r: [0, 0, Math.PI / 4] }); mosaic(0.1 * s, 4.1, 0.8); });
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
					.add(BX(w, y1 - y0, 0.05), GL, { p: [q, (y0 + y1) / 2, 0.06], m: 4 })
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
		block(-3.14, 4.54, -9.9, 9.44, -1.5, 0.9, DK);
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
