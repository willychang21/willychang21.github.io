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
