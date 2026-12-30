import * as T from 'three';
import { palace } from './palace.js';
import { capitals } from './capitals.js';
import { rnd } from './terrain.js';

// Houses, two of the landmarks, the barn and the observatory, fences, lamps and waypoints. Each one
// also puts what is solid about it into `solids`.
export function builders(K, at, solids) {
	const V = (x, y, z) => new T.Vector3(x, y, z);
	const BX = (w, h, d) => {
		const g = new T.BoxGeometry(w, h, d),
			U = g.attributes.uv,
			S = [
				[d, h],
				[d, h],
				[w, d],
				[w, d],
				[w, h],
				[w, h]
			];
		for (let i = 0; i < 24; i++) {
			const [a, b] = S[i >> 2];
			U.setXY(i, U.getX(i) * a, U.getY(i) * b);
		}
		return g;
	};
	const CY = (a, b, h, n = 20, open = false) => {
		const g = new T.CylinderGeometry(a, b, h, n, 1, open),
			U = g.attributes.uv,
			m = (n + 1) * 2;
		for (let i = 0; i < m; i++) U.setXY(i, U.getX(i) * 6.283 * Math.max(a, b), U.getY(i) * h);
		return g;
	};
	const LA = (p, n = 40) =>
			new T.LatheGeometry(
				p.map((q) => new T.Vector2(q[0], q[1])),
				n
			),
		SP = (r, a = 16, b = 12) => new T.SphereGeometry(r, a, b);
	const TUBE = (p, r, n = 24, s = 8) => new T.TubeGeometry(new T.CatmullRomCurve3(p.map((a) => V(...a))), n, r, s);
	const EX = (pts, d, bev = 0) => {
		const g = new T.ExtrudeGeometry(new T.Shape(pts.map((q) => new T.Vector2(q[0], q[1]))), {
			depth: d,
			bevelEnabled: bev > 0,
			bevelSize: bev,
			bevelThickness: bev,
			bevelSegments: 2
		});
		return g.translate(0, 0, -d / 2);
	};
	const O = (x, y, z, ry = 0) => {
		K.base.makeRotationY(ry).setPosition(x, y, z);
	};
	const bloom = ['#f2695c', '#ffd35e', '#fff3ea', '#d88be0'];
	const win = (x, y, z, ry, tr, ac, fl, w = 0.92, h = 1.32) => {
		const M = K.base.clone();
		K.base.multiply(new T.Matrix4().makeRotationY(ry).setPosition(x, y, z));
		K.add(BX(w + 0.24, h + 0.24, 0.12), tr, { p: [0, 0, 0.03], m: 2 }).add(BX(w, h, 0.04), '#3f6f8e', { p: [0, 0, 0.085], m: 4 });
		K.add(BX(0.055, h, 0.05), tr, { p: [0, 0, 0.1] })
			.add(BX(w, 0.055, 0.05), tr, { p: [0, 0.16, 0.1] })
			.add(BX(w + 0.42, 0.1, 0.26), tr, { p: [0, -h / 2 - 0.14, 0.1], m: 2 })
			.add(BX(w + 0.36, 0.1, 0.2), tr, { p: [0, h / 2 + 0.16, 0.08], m: 2 });
		if (ac)
			[-1, 1].forEach((s) => {
				K.add(BX(w * 0.52, h + 0.06, 0.06), ac, { p: [s * (w * 0.79 + 0.1), 0, 0.1], r: [0, -s * 0.16, 0], m: 7 })
					.add(BX(w * 0.44, 0.07, 0.04), ac, { p: [s * (w * 0.79 + 0.1), h * 0.3, 0.145], r: [0, -s * 0.16, 0] })
					.add(BX(w * 0.44, 0.07, 0.04), ac, { p: [s * (w * 0.79 + 0.1), -h * 0.3, 0.145], r: [0, -s * 0.16, 0] });
			});
		if (fl) {
			K.add(BX(w + 0.3, 0.22, 0.28), '#8a5a3c', { p: [0, -h / 2 - 0.02, 0.27], m: 2 });
			for (let i = 0; i < 9; i++)
				K.add(SP(0.1 + rnd(i + x * 9) * 0.06, 7, 5), i % 3 ? '#5f9d45' : '#77b552', {
					p: [(i / 8 - 0.5) * (w + 0.15), -h / 2 + 0.13 + rnd(i) * 0.05, 0.27 + (rnd(i + 4) - 0.5) * 0.14]
				}).add(SP(0.055, 6, 5), bloom[(i + ((x * 7) | 0) + 40) % 4], {
					p: [(i / 8 - 0.5) * (w + 0.15), -h / 2 + 0.24 + rnd(i + 2) * 0.06, 0.33 + (rnd(i + 8) - 0.5) * 0.12]
				});
		}
		K.base.copy(M);
	};
	const lantern = (x, y, z, c = '#ff7d52', s = 1) =>
		K.add(SP(0.2 * s, 14, 10), c, { p: [x, y, z], s: [1, 1.15, 1], m: 6 })
			.add(CY(0.1 * s, 0.1 * s, 0.06 * s, 10), '#5a3a2a', { p: [x, y + 0.23 * s, z] })
			.add(CY(0.1 * s, 0.1 * s, 0.06 * s, 10), '#5a3a2a', { p: [x, y - 0.23 * s, z] })
			.add(CY(0.012, 0.012, 0.22 * s, 5), '#ffcf6a', { p: [x, y - 0.36 * s, z] });
	const house = (x, z, ry, o) => {
		const { w = 7, d = 6, f = 2, roof = '#c9573f', wall = '#f6e6c8', beam = '#8a5b3e', trim = '#fdf3df', ac = '#3f8a8a', shop = 0 } = o,
			y = Math.min(at(x - 2, z - 2), at(x + 2, z + 2), at(x - 2, z + 2), at(x + 2, z - 2)) - 0.1,
			H = f * 2.75 + 0.55,
			R = (n) => rnd(n + x * 3.1 + z);
		O(x, y, z, ry);
		K.add(BX(w + 0.3, 2.2, d + 0.3), '#a99f92', { p: [0, -0.55, 0], m: 5 }).add(BX(w, H, d), wall, { p: [0, H / 2, 0], m: 1 });
		[-1, 1].forEach((a) =>
			[-1, 1].forEach((b) => K.add(BX(0.26, H, 0.26), beam, { p: [a * (w / 2 - 0.02), H / 2, b * (d / 2 - 0.02)], m: 2 }))
		);
		for (let i = 1; i <= f; i++) K.add(BX(w + 0.14, 0.22, d + 0.14), beam, { p: [0, i * 2.75 + 0.5, 0], m: 2 });
		const n = Math.max(2, Math.round((w - 0.8) / 1.95)),
			step = (w - 0.7) / n,
			side = Math.max(1, Math.round((d - 1.4) / 2.2));
		for (let i = 0; i < f; i++) {
			const wy = 0.5 + i * 2.75 + 1.5;
			for (let j = 0; j < n; j++) {
				const wx = (j - (n - 1) / 2) * step;
				if (i || !(shop || j === n >> 1)) win(wx, wy, d / 2, 0, trim, step > 1.7 ? ac : null, i && R(j + i * 5) > 0.35);
				win(wx, wy, -d / 2, Math.PI, trim, step > 1.7 ? ac : null, 0);
			}
			for (let j = 0; j < side; j++)
				[-1, 1].forEach((s) => win((s * w) / 2, wy, (j - (side - 1) / 2) * 2.1, (s * Math.PI) / 2, trim, ac, i && R(j + 40) > 0.6));
		}
		if (!shop) {
			const dx = ((n >> 1) - (n - 1) / 2) * step;
			K.add(BX(1.36, 2.3, 0.16), trim, { p: [dx, 1.5, d / 2 + 0.04], m: 2 })
				.add(BX(1.06, 2.1, 0.1), '#7d4c34', { p: [dx, 1.45, d / 2 + 0.1], m: 7 })
				.add(SP(0.055, 8, 6), '#f0c25a', { p: [dx + 0.36, 1.4, d / 2 + 0.19], k: 1 })
				.add(BX(1.7, 0.2, 0.9), '#b9afa1', { p: [dx, 0.3, d / 2 + 0.5], m: 5 })
				.add(BX(2, 0.2, 1.4), '#b9afa1', { p: [dx, 0.1, d / 2 + 0.6], m: 5 })
				.add(
					EX(
						[
							[-1.05, 0],
							[1.05, 0],
							[0, 0.62]
						],
						0.9
					),
					roof,
					{ p: [dx, 2.72, d / 2 + 0.42], m: 0 }
				);
			lantern(dx + 1.05, 2.1, d / 2 + 0.35, '#ffd890', 0.8);
		} else {
			K.add(BX(w - 0.7, 1.9, 0.1), '#5b3a2a', { p: [0, 1.55, d / 2 + 0.02], m: 7 });
			for (let j = 0; j < n; j++)
				K.add(BX(step - 0.3, 1.5, 0.06), '#ffdf9c', { p: [(j - (n - 1) / 2) * step, 1.7, d / 2 + 0.08], m: 6 }).add(
					BX(0.07, 1.5, 0.08),
					trim,
					{ p: [(j - (n - 1) / 2) * step, 1.7, d / 2 + 0.1] }
				);
			K.add(BX(w - 0.5, 0.14, 0.7), '#9a6a45', { p: [0, 0.95, d / 2 + 0.36], m: 2 });
			for (let j = 0; j < 9; j++)
				K.add(SP(0.13, 8, 6), ['#f2a63c', '#e2543f', '#8fbf4f'][j % 3], { p: [(j / 8 - 0.5) * (w - 1.2), 1.12, d / 2 + 0.38] });
			K.add(BX(w + 0.3, 0.07, 1.75), ac, { p: [0, 2.72, d / 2 + 0.78], r: [0.42, 0, 0], m: 9 });
			for (let j = 0; j < w / 0.36; j++)
				K.add(CY(0.18, 0.18, 0.05, 12), j % 4 < 2 ? '#fdf3df' : ac, {
					p: [-w / 2 + 0.03 + j * 0.36, 2.3, d / 2 + 1.56],
					r: [1.57, 0, 0],
					s: [1, 1, 1]
				});
			[-1, 1].forEach((s) => lantern(s * (w / 2 - 0.2), 2.05, d / 2 + 1.4));
			K.add(BX(w * 0.56, 0.74, 0.14), '#6d4230', { p: [0, 3.45, d / 2 + 0.16], m: 2 }).add(BX(w * 0.56 - 0.2, 0.54, 0.06), '#f4d9a0', {
				p: [0, 3.45, d / 2 + 0.25]
			});
		}
		const h = d * 0.46,
			L = Math.hypot(d / 2 + 0.75, (h * (d / 2 + 0.75)) / (d / 2)),
			a = Math.atan2(h, d / 2);
		K.add(
			EX(
				[
					[-d / 2, 0],
					[d / 2, 0],
					[0, h]
				],
				w - 0.02
			),
			wall,
			{ p: [0, H, 0], r: [0, Math.PI / 2, 0], m: 1 }
		);
		[-1, 1].forEach((s) => {
			const cz = (s * (d / 2 + 0.75)) / 2,
				cy = H + h - (Math.sin(a) * L) / 2;
			K.add(BX(w + 1.3, 0.16, L), roof, { p: [0, cy + 0.1, cz], r: [s * a, 0, 0], m: 3 }).add(BX(w + 1.1, 0.1, L - 0.1), beam, {
				p: [0, cy - 0.04, cz],
				r: [s * a, 0, 0],
				m: 2
			});
			[-1, 1].forEach((e) => K.add(BX(0.14, 0.3, L + 0.06), trim, { p: [e * (w / 2 + 0.66), cy + 0.06, cz], r: [s * a, 0, 0], m: 2 }));
			K.add(BX(w + 1.34, 0.14, 0.16), trim, { p: [0, H + h - Math.sin(a) * L + 0.08, s * (d / 2 + 0.74)] });
		});
		K.add(CY(0.17, 0.17, w + 1.45, 10), roof, { p: [0, H + h + 0.22, 0], r: [0, 0, Math.PI / 2] });
		[-1, 1].forEach((e) => {
			K.add(SP(0.24, 10, 8), trim, { p: [e * (w / 2 + 0.72), H + h + 0.24, 0] });
			K.add(CY(0.42, 0.42, 0.1, 20), trim, { p: [e * (w / 2 + 0.03), H + h * 0.42, 0], r: [0, 0, 1.5708] }).add(
				CY(0.3, 0.3, 0.12, 20),
				'#3f6f8e',
				{ p: [e * (w / 2 + 0.05), H + h * 0.42, 0], r: [0, 0, 1.5708], m: 4 }
			);
		});
		K.add(BX(0.8, 1.9, 0.8), '#a99f92', { p: [w * 0.28, H + h * 0.8, -d * 0.2], m: 5 })
			.add(BX(1, 0.2, 1), '#8f857a', { p: [w * 0.28, H + h * 0.8 + 1, -d * 0.2] })
			.add(CY(0.16, 0.2, 0.4, 10), '#b9573f', { p: [w * 0.28, H + h * 0.8 + 1.25, -d * 0.2] });
		if (w > 6.6) {
			const dz = d * 0.27,
				dy = H + h * 0.5;
			K.add(BX(1.7, 1.5, 1.6), wall, { p: [-w * 0.18, dy, dz], m: 1 });
			win(-w * 0.18, dy + 0.1, dz + 0.8, 0, trim, null, 0, 0.8, 0.85);
			[-1, 1].forEach((s) =>
				K.add(BX(1.42, 0.12, 2.1), roof, { p: [-w * 0.18 + s * 0.55, dy + 1.08, dz + 0.1], r: [0, 0, -s * 0.62], m: 3 })
			);
			K.add(
				EX(
					[
						[-0.85, 0],
						[0.85, 0],
						[0, 0.6]
					],
					1.55
				),
				wall,
				{ p: [-w * 0.18, dy + 0.74, dz], m: 1 }
			);
		}
		K.base.identity();
		solids.box(x, z, ry, w + 0.4, d + 2.2, y - 4, y + (shop ? 4.2 : 3.6), 0, 0.9);
		solids.box(x, z, ry, w + 0.4, d + 0.4, y - 4, y + H);
		solids.box(x, z, ry, w + 1.5, d + 1.7, y + H - 1, y + H + h * 0.55);
		solids.box(x, z, ry, w + 1.5, d * 0.5, y + H, y + H + h + 1.1);
	};
	const lamp = (x, z) => {
		O(x, at(x, z), z);
		K.add(CY(0.16, 0.24, 0.5, 8), '#8f8a84', { p: [0, 0.1, 0], m: 5 })
			.add(CY(0.055, 0.075, 2.7, 8), '#4d4a52', { p: [0, 1.5, 0] })
			.add(
				TUBE(
					[
						[0, 2.75, 0],
						[0.12, 3.05, 0],
						[0.42, 3.08, 0],
						[0.5, 2.9, 0]
					],
					0.035,
					14,
					6
				),
				'#4d4a52'
			);
		lantern(0.5, 2.55, 0, '#ffd890', 1);
		K.add(new T.ConeGeometry(0.3, 0.2, 8), '#4d4a52', { p: [0.5, 2.88, 0] });
		K.base.identity();
		solids.round(x, z, 0.26, at(x, z) - 1, at(x, z) + 3.2, true);
		solids.round(x + 0.5, z, 0.25, at(x, z) + 2.2, at(x, z) + 3.1, true);
	};
	const fence = (pts) =>
		pts.forEach(([x, z], i) => {
			const y = at(x, z);
			K.add(BX(0.16, 1.15, 0.16), '#9a6e4c', {
				p: [x, y + 0.4, z],
				r: [(rnd(i) - 0.5) * 0.1, rnd(i + 3), (rnd(i + 5) - 0.5) * 0.1],
				m: 2
			}).add(new T.ConeGeometry(0.13, 0.12, 4), '#b88a62', { p: [x, y + 1.02, z], r: [0, 0.785 + rnd(i + 3), 0] });
			const n = pts[i + 1];
			if (n) {
				const y2 = at(n[0], n[1]),
					dx = n[0] - x,
					dz = n[1] - z,
					L = Math.hypot(dx, dz),
					q = Math.atan2(-dz, dx),
					t = Math.atan2(y2 - y, L);
				solids.box(x + dx / 2, z + dz / 2, q, L, 0.2, Math.min(y, y2) - 1, Math.max(y, y2) + 1.05, 0, 0, true);
				[0.42, 0.76].forEach((h, k) =>
					K.add(BX(Math.hypot(L, y2 - y) + 0.16, 0.11, 0.06), k ? '#b08059' : '#a27550', {
						p: [x + dx / 2, (y + y2) / 2 + h, z + dz / 2],
						r: [0, q, t + (rnd(i * 2 + k) - 0.5) * 0.03],
						m: 2
					})
				);
			}
		});

	/**
	 * Taipei 101, its front the side of Xinyi Road: a tower base that leans in, a belt with four coins, eight glass tiers that
	 * open upwards like bamboo or a stack of ingots, their corners notched, a stepped neck and a ringed spire. The shopping
	 * mall stands against its left side. A little stouter than life; the heights are to one scale.
	 */
	const taipei = (x, z) => {
		const g = at(x, z);
		O(x, g - 0.1, z);
		const { block, quad } = palace(K, { BX, CY, SP, TUBE, EX }),
			gl = '#3f6f72', gl2 = '#48797b', dark = '#2d5053', steel = '#c3cbcc', grey = '#8d9896', stone = '#e6e4dc',
			// a square of half width s with a notch at each corner, that has a small step in it
			ring = (s, n) => { const a = s - n, b = s - n * 0.55; return [[-a, s], [a, s], [a, b], [b, b], [b, a], [s, a], [s, -a], [b, -a], [b, -b], [a, -b], [a, -s], [-a, -s], [-a, -b], [-b, -b], [-b, -a], [-s, -a], [-s, a], [-b, a], [-b, b], [-a, b]]; },
			tier = (a, b, y0, y1, n, c, m) => K.add(block(ring(a, n), ring(b, n), y0, y1), c, { m }),
			round = (f, from = 0, to = 4) => { for (let i = from; i < to; i++) { const M = K.base.clone(); K.base.multiply(new T.Matrix4().makeRotationY((i * Math.PI) / 2)); f(i); K.base.copy(M); } },
			/** The ruyi, the curled sceptre head that brings good luck, `s` wide. */
			ruyi = (s, p, r = [0, 0, 0]) => {
				const M = K.base.clone();
				K.base.multiply(new T.Matrix4().makeRotationFromEuler(new T.Euler(...r)).setPosition(...p));
				[-1, 1].forEach((e) => K.add(new T.TorusGeometry(s * 0.19, s * 0.07, 4, 8, 4.9), steel, { p: [e * s * 0.27, 0, 0], r: [0, 0, e > 0 ? -2.4 : 0.65], k: 1 }));
				K.add(CY(s * 0.2, s * 0.24, s * 0.16, 7), steel, { p: [0, s * 0.16, 0], r: [Math.PI / 2, 0, 0], k: 1 }).add(BX(s * 0.13, s * 0.7, s * 0.14), steel, { p: [0, -s * 0.36, 0], k: 1 }).add(CY(s * 0.12, s * 0.12, s * 0.16, 6), steel, { p: [0, -s * 0.72, 0], r: [Math.PI / 2, 0, 0], k: 1 });
				K.base.copy(M);
			};
		// ── the base of the tower ──
		const B = 13.7, w0 = 5.6, w1 = 4.05, tilt = Math.atan2(w0 - w1, B), wall = (y) => w0 + ((w1 - w0) * y) / B;
		K.add(block(quad(-6.3, 6.3, -6.3, 6.3), quad(-6.2, 6.2, -6.2, 6.2), -1.2, 0.16), '#c9c2b6', { m: 14 });
		K.add(block(quad(-w0, w0, -w0, w0), quad(-w1, w1, -w1, w1), 0, B), gl, { m: 8 });
		round((i) => {
			/** Something flat on the leaning wall, w × h, `d` thick, its middle at (p, y). */
			const on = (w, h, d, p, y, c, m = 0) => K.add(BX(w, h, d), c, { p: [p, y, wall(y) + d / 2 - 0.02], r: [-tilt, 0, 0], m });
			on(wall(3.9) * 2, 0.16, 0.12, 0, 3.9, grey);
			on(wall(6.3) * 2, 0.12, 0.12, 0, 6.3, steel);
			[-1, 1].forEach((s) => { on(3.3, 0.07, 0.1, s * (wall(6.3) - 1.65), 6.22, steel); on(0.55, 1, 0.06, s * 2.3, 6.9, grey, 9); on(0.5, 0.7, 0.06, s * 2.25, 10.9, grey, 9); });
			on(3.3, 1.05, 0.06, 0, 7.15, grey, 9);
			for (let k = 0; k < 5; k++) on(3.4 - k * 0.12, 0.13, 0.14, 0, 8.25 + k * 0.45, steel);
			on(3, 0.6, 0.06, 0, 10.9, grey, 9);
			for (let k = 0; k < 3; k++) on(2.8, 0.1, 0.12, 0, 11.5 + k * 0.3, steel);
			// a ruyi on the corner at each line
			K.add(CY(0.2, 0.2, 0.5, 8), steel, { p: [wall(6.3), 6.35, wall(6.3)], r: [0, 0, 0.5], k: 1 }).add(BX(0.62, 0.55, 0.62), steel, { p: [wall(6.4) - 0.04, 6.75, wall(6.4) - 0.04], r: [0, Math.PI / 4, 0], k: 1 });
			// the doors: a stone portal hollowed at the top, glass in it, a ruyi above and a round steel canopy. The mall covers the left side
			if (i === 3) return;
			K.add(BX(4, 3.9, 1.1), stone, { p: [0, 1.95, 5.35], m: 12 });
			K.add(EX([[-2, 3.85], [2, 3.85], [2, 5], ...[...Array(9)].map((_, k) => { const q = 1 - k / 4; return [q * 1.8, 4.2 + 0.7 * q * q]; }), [-2, 5]], 0.9), stone, { p: [0, 0, 5.4] });
			K.add(BX(2.7, 2.1, 0.1), dark, { p: [0, 2.6, 5.88], m: 8 }).add(BX(2.7, 1.45, 0.1), '#2a3b42', { p: [0, 0.8, 5.9], m: 4 });
			for (let k = 0; k < 5; k++) K.add(BX(0.07, 3.5, 0.08), steel, { p: [(k - 2) * 0.66, 1.85, 5.96] });
			for (let k = 0; k < 3; k++) K.add(BX(2.7, 0.06, 0.08), steel, { p: [0, 2.3 + k * 0.62, 5.96] });
			K.add(CY(0.2, 0.2, 4.6, 10), steel, { p: [0, 1.75, 6.5], r: [0, 0, Math.PI / 2], k: 1 }).add(BX(4.4, 0.06, 0.7), grey, { p: [0, 1.78, 6.15] });
			ruyi(1, [0, 4.35, 5.95]);
			[-1.9, 1.9].forEach((p) => K.add(CY(0.06, 0.06, 1.7, 6), steel, { p: [p, 0.9, 6.45] }));
		});
		// ── the belt, and a coin with a square hole on each side ──
		K.add(BX(8.24, 0.8, 8.24), grey, { p: [0, B - 0.05, 0], m: 9 }).add(BX(8.5, 0.1, 8.5), steel, { p: [0, B + 0.36, 0] });
		round(() => {
			K.add(CY(1.32, 1.32, 1.1, 28), '#a3adac', { p: [0, B - 0.35, 4.55], r: [Math.PI / 2, 0, 0], k: 1 }).add(new T.TorusGeometry(1.26, 0.12, 6, 28), steel, { p: [0, B - 0.35, 5.1], k: 1 });
			K.add(new T.CircleGeometry(1.2, 24), '#7fa3a4', { p: [0, B - 0.35, 5.13], m: 8 });
			[[0, 0.42, 0.94, 0.1], [0, -0.42, 0.94, 0.1], [0.42, 0, 0.1, 0.84], [-0.42, 0, 0.1, 0.84]].forEach(([p, q, w, h]) => K.add(BX(w, h, 0.08), steel, { p: [p, B - 0.35 + q, 5.16], k: 1 }));
			K.add(BX(0.62, 0.62, 0.05), grey, { p: [4.05, B + 0.1, 4.05], r: [0, Math.PI / 4, 0] }).add(BX(0.5, 0.7, 0.75), steel, { p: [4.2, B + 0.1, 4.2], r: [0, Math.PI / 4, 0], k: 1 });
		});
		// ── the eight tiers ──
		const E = B + 0.42, F = 3.84, N = 0.62;
		for (let i = 0; i < 8; i++) {
			const y = E + i * F;
			tier(3.7, 4.28, y, y + 3.5, N, i % 2 ? gl2 : gl, 8);
			tier(4.31, 4.36, y + 3.49, y + 3.6, N, '#9fafaf', 0);
			tier(3.9, 3.75, y + 3.58, y + F + 0.02, N, dark, 0);
			round(() => {
				ruyi(0.95, [0, y + 3.42, 4.42]);
				// the heads that look out over the two edges of every notch
				[-1, 1].forEach((s) => K.add(BX(0.2, 0.34, 0.5), steel, { p: [s * 3.62, y + 3.62, 4.4], k: 1 }).add(CY(0.13, 0.13, 0.22, 6), steel, { p: [s * 3.62, y + 3.74, 4.66], r: [0, 0, Math.PI / 2], k: 1 }));
			});
		}
		// ── the top: shoulders with aerials, the round deck, the neck that opens upwards, a lantern and the spire ──
		const C = E + 8 * F;
		tier(3.7, 3.6, C - 0.04, C + 0.16, 0.5, steel, 0);
		K.add(CY(3.1, 3.2, 0.22, 28), stone, { p: [0, C + 0.26, 0] });
		tier(2.65, 2.45, C + 0.2, C + 0.9, 0.4, gl, 8);
		tier(2.6, 2.6, C + 0.88, C + 1, 0.4, steel, 0);
		tier(2.05, 1.85, C + 1, C + 1.6, 0.35, grey, 0);
		tier(1.45, 1.85, C + 1.5, C + 5.6, 0.3, gl2, 8);
		for (let k = 0; k < 6; k++) { const s = 1.6 + k * 0.075 + (k > 3 ? 0.08 : 0); tier(s, s, C + 2.2 + k * 0.66, C + 2.29 + k * 0.66, 0.3, steel, 0); }
		tier(2, 2, C + 5.58, C + 5.74, 0.3, steel, 0);
		round(() => {
			[-1.6, 0, 1.6].forEach((p) => K.add(CY(0.22, 0.12, 0.2, 7), '#f1f2ee', { p: [p, C + 1.15, 2.3], r: [0.7, 0, 0] }));
			ruyi(0.7, [0, C + 1.55, 1.98]);
			K.add(CY(0.03, 0.04, 1.3, 5), steel, { p: [2.35, C + 1.6, 2.35] });
			K.add(BX(0.3, 0.4, 0.3), steel, { p: [1.62, C + 5.8, 1.62], r: [0, Math.PI / 4, 0] });
		});
		tier(1.3, 1.3, C + 5.72, C + 6, 0.2, grey, 0);
		tier(0.8, 1, C + 6, C + 7.5, 0.18, gl, 8);
		tier(1.1, 1.1, C + 7.48, C + 7.62, 0.18, steel, 0);
		K.add(LA([[0.62, 0], [0.42, 0.35], [0.4, 1.2], [0.33, 2.6], [0.33, 2.7], [0.27, 2.72], [0.25, 4.2], [0.18, 4.3], [0.17, 5.1], [0.05, 5.5], [0, 5.55]], 12), '#dfe5e4', { p: [0, C + 7.6, 0] });
		for (let k = 0; k < 7; k++) K.add(CY(0.3 - k * 0.006, 0.3 - k * 0.006, 0.05, 10), grey, { p: [0, C + 10.45 + k * 0.22, 0] });
		K.add(SP(0.13, 8, 6), '#fff0c0', { p: [0, C + 13.15, 0], m: 6 });
		// ── the mall: glass towards the road, stone along the lane, a white vault over the court, a round stair tower at the back corner ──
		const L = -14.4, R = -4.6, H = 4.3;
		K.add(block(quad(L, R, -11.6, 4.4), quad(L, R, -11.6, 4.2), -1, H), '#d9d3c7', { m: 14 }).add(BX(R - L + 0.24, 0.24, 16.1), stone, { p: [(L + R) / 2, H, -3.6] });
		// the front: two storeys of glass under a grey cornice in steps, with curled brackets
		K.add(block(quad(L + 0.3, R - 0.3, 3, 5.4), quad(L + 0.5, R - 0.5, 3, 4.85), 0, 3.55), gl2, { m: 8 });
		K.add(BX(9.3, 0.12, 0.1), steel, { p: [-9.5, 2.1, 5.13] });
		[[9.5, 3.62, 2.1], [9.86, 3.9, 2.35], [10.1, 4.18, 2.6]].forEach(([w, v, d]) => K.add(BX(w, 0.24, d), v > 4 ? stone : grey, { p: [-9.5, v, 3 + d / 2], m: v > 4 ? 0 : 9 }));
		for (let k = 0; k < 9; k++) K.add(CY(0.14, 0.14, 0.12, 7), stone, { p: [-13.5 + k, 3.92, 5.42], r: [0, 0, Math.PI / 2] }).add(BX(0.1, 0.4, 0.3), stone, { p: [-13.5 + k, 3.72, 5.22] });
		K.add(BX(3.2, 2.5, 0.9), stone, { p: [-9.5, 1.25, 5.25], m: 12 }).add(BX(2.5, 1.95, 0.1), '#2a3b42', { p: [-9.5, 1.02, 5.72], m: 4 }).add(BX(3.8, 0.1, 1.5), '#9cc7c4', { p: [-9.5, 2.2, 6.1], m: 4 });
		for (let k = 0; k < 5; k++) K.add(BX(0.06, 1.95, 0.07), steel, { p: [-10.7 + k * 0.6, 1.02, 5.79] });
		// windows along the lane and at the back
		for (let k = 0; k < 7; k++) K.add(BX(0.1, 1.5, 1.5), dark, { p: [L - 0.02, 1.1, 2.6 - k * 2.1], m: 4 }).add(BX(0.1, 0.8, 1.5), dark, { p: [L - 0.02, 3, 2.6 - k * 2.1], m: 8 }).add(BX(0.3, 3.9, 0.24), stone, { p: [L - 0.06, 1.95, 1.55 - k * 2.1] });
		for (let k = 0; k < 4; k++) K.add(BX(1.6, 1.5, 0.1), dark, { p: [-12 + k * 2.1, 1.1, -11.62], m: 4 }).add(BX(1.6, 0.8, 0.1), dark, { p: [-12 + k * 2.1, 3, -11.62], m: 8 });
		// on its roof: the vault, ribbed and pointed like a leaf, plant rooms, and a row of fans along the lane
		const leaf = (u, v) => { const q = 2 * u - 1, t = v * Math.PI, s = Math.sin(t) ** 0.8; return [-9.1 + q * 3.7 * s, H + 0.12 + 1.75 * s * Math.sqrt(Math.max(0, 1 - q * q)), -10.6 + v * 9.6]; },
			G2 = new T.PlaneGeometry(1, 1, 14, 16), P2 = G2.attributes.position;
		for (let i = 0; i < P2.count; i++) P2.setXYZ(i, ...leaf(P2.getX(i) + 0.5, 0.5 - P2.getY(i)));
		G2.computeVertexNormals();
		K.add(G2, '#eef1ee', { m: 0 });
		for (let k = 1; k < 9; k++) K.add(TUBE([...Array(7)].map((_, i) => { const q = leaf(i / 6, k / 9.6); return [q[0], q[1] + 0.03, q[2]]; }), 0.05, 10, 4), '#b9c4c3');
		K.add(CY(1.15, 1.15, 5.6, 16), stone, { p: [L + 1, 2.7, -10.7], m: 12 }).add(CY(1.3, 1.3, 0.16, 16), steel, { p: [L + 1, 5.5, -10.7] }).add(CY(0.7, 0.7, 0.3, 14), '#a9c8c6', { p: [L + 1, 5.68, -10.7], m: 4 });
		K.add(BX(3.4, 0.7, 2), '#c9c6bd', { p: [-11.6, H + 0.4, 0.9], m: 9 }).add(BX(2, 0.5, 1.5), grey, { p: [-7.6, H + 0.32, 1.2], m: 9 });
		for (let k = 0; k < 7; k++) K.add(BX(0.6, 0.35, 0.7), '#b9bfbd', { p: [L + 0.6, H + 0.28, 2.4 - k * 1.3] }).add(CY(0.22, 0.22, 0.08, 8), '#5b6462', { p: [L + 0.6, H + 0.48, 2.4 - k * 1.3] });
		K.base.identity();
		// half width, from, to: the base in slices as it leans in, the belt, the tiers and the top
		const q = g - 0.1;
		[[w0, -3, 3.5], [wall(3.5), 3, 7], [wall(7), 7, 10.5], [wall(10.5), 10.5, 13.4], [4.45, 13.2, C + 0.3], [2.8, C, C + 1.2], [2.1, C + 1, C + 6], [1.15, C + 5.8, C + 7.7], [0.5, C + 7.5, C + 13.3]].forEach(([w, a, b]) => solids.box(x, z, 0, w * 2, w * 2, q + a, q + b));
		[[4.1, 1.5, 0, 5.75], [4.1, 1.5, 0, -5.75], [1.5, 4.1, 5.75, 0]].forEach(([w, d, a, b]) => solids.box(x, z, 0, w, d, q - 2, q + 4.8, a, b));
		[[4.6, 1.5, 0, 6.1], [4.6, 1.5, 0, -6.1], [1.5, 4.6, 6.1, 0]].forEach(([w, d, a, b]) => solids.box(x, z, 0, w, d, q + 1.6, q + 2, a, b));
		[0, 1].forEach((s) => solids.box(x, z, 0, s ? 2.7 : 10.6, s ? 10.6 : 2.7, q + 11.9, q + 14.8));
		solids.box(x, z, 0, R - L + 0.3, 16.2, q - 2, q + H + 0.15, (L + R) / 2, -3.6);
		solids.box(x, z, 0, 10.2, 2.8, q - 2, q + H, -9.5, 4.3);
		solids.box(x, z, 0, 3.9, 1.8, q + 2, q + 2.3, -9.5, 6);
		solids.box(x, z, 0, 7, 8.4, q + H, q + H + 1.4, -9.1, -5.8);
		solids.box(x, z, 0, 3.6, 6, q + H + 1, q + H + 1.95, -9.1, -5.8);
		solids.box(x, z, 0, 7.6, 2.2, q + H, q + H + 0.8, -10, 0.95);
		solids.box(x, z, 0, 0.7, 9, q + H, q + H + 0.55, L + 0.6, -1.5);
		solids.round(x + L + 1, z - 10.7, 1.35, q - 2, q + 5.9);
	};
	/** Builds `f` in a place of its own: moved to (x, y, z) and turned by ry inside the building. */
	const put = (x, y, z, ry, f) => {
		const M = K.base.clone();
		K.base.multiply(new T.Matrix4().makeRotationY(ry).setPosition(x, y, z));
		f();
		K.base.copy(M);
	};
	/** Flat faces: each a list of corners, seen from the side where they run anticlockwise. */
	const faces = (list) => {
		const P = [],
			U = [],
			N = [];
		list.forEach((q) => {
			const [a, b, c] = q.map((e) => V(...e)),
				n = b.clone().sub(a).cross(c.clone().sub(a)).normalize(),
				u = Math.abs(n.y) > 0.9 ? V(1, 0, 0) : V(n.z, 0, -n.x).normalize(),
				v = n.clone().cross(u);
			for (let i = 1; i < q.length - 1; i++)
				[q[0], q[i], q[i + 1]].forEach((e) => {
					const w = V(...e);
					P.push(...e);
					N.push(n.x, n.y, n.z);
					U.push(w.dot(u), w.dot(v));
				});
		});
		const g = new T.BufferGeometry();
		g.setAttribute('position', new T.Float32BufferAttribute(P, 3));
		g.setAttribute('normal', new T.Float32BufferAttribute(N, 3));
		g.setAttribute('uv', new T.Float32BufferAttribute(U, 2));
		return g;
	};
	/** A straight bar from a to b, w wide and d deep. */
	const bar = (a, b, w, c, d = w, o = {}) => {
		const p = V(...a),
			q = V(...b),
			g = BX(w, p.distanceTo(q), d);
		g.applyQuaternion(new T.Quaternion().setFromUnitVectors(V(0, 1, 0), q.clone().sub(p).normalize()));
		K.add(g, c, { p: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], ...o });
	};
	/**
	 * The Space Needle, in metres and then made small: three legs, each of two steel beams that lean together
	 * like a ladder, grow into one at the waist and part again under the saucer. One leg faces those who arrive.
	 */
	const needle = (x, z) => {
		const s = 0.263,
			c = '#f6f3ea',
			shade = '#dedacd',
			steel = '#55524a',
			glass = '#4b7486';
		O(x, at(x, z) - 0.1, z, Math.atan2(-18, -32));
		K.base.scale(V(s, s, s));
		// height, how far the leg's middle is out from the axis, half the way between its beams, and half a beam's width and depth
		const L = [
			[0, 17, 4.3, 1.2, 1.5],
			[10, 15.3, 4, 1.16, 1.45],
			[20, 13.7, 3.7, 1.12, 1.4],
			[30, 12.2, 3.35, 1.08, 1.35],
			[45, 10.3, 2.95, 1.02, 1.25],
			[60, 8.7, 2.6, 0.97, 1.15],
			[75, 7.4, 2.3, 0.92, 1.1],
			[90, 6.4, 2.08, 0.9, 1.05],
			[102, 5.9, 1.96, 0.88, 1],
			[114, 5.65, 1.92, 0.86, 1],
			[123, 5.8, 2.05, 0.82, 1],
			[128, 6.1, 2.45, 0.76, 0.95],
			[134, 6.65, 3.1, 0.7, 0.9],
			[141, 7.4, 3.9, 0.66, 0.85],
			[149.6, 8.3, 4.75, 0.62, 0.8]
		];
		const leg = (h) => {
			let i = 0;
			while (i < L.length - 2 && L[i + 1][0] < h) i++;
			const t = (h - L[i][0]) / (L[i + 1][0] - L[i][0]);
			return L[i].map((v, k) => v + (L[i + 1][k] - v) * t);
		};
		for (let k = 0; k < 3; k++)
			put(0, 0, 0, (k * Math.PI * 2) / 3, () => {
				[-1, 1].forEach((e) => {
					const ring = L.map(([h, r, t, w, d]) => [
						[e * t - w, h, r - d],
						[e * t + w, h, r - d],
						[e * t + w, h, r + d],
						[e * t - w, h, r + d]
					]);
					const F = [];
					for (let i = 0; i < ring.length - 1; i++) for (let j = 0; j < 4; j++) F.push([ring[i][(j + 1) % 4], ring[i][j], ring[i + 1][j], ring[i + 1][(j + 1) % 4]]);
					K.add(faces(F), c);
					// the shoe on the ground
					K.add(BX(3.6, 2.4, 4.4), shade, { p: [e * 4.35, 0.6, 17.1] });
				});
				// the rungs between the two beams, closer together as they climb
				[15, 24.5, 34, 43.5, 52, 60, 67.5, 74.5, 81].forEach((h) => {
					const [, r, t, , d] = leg(h);
					K.add(BX(2 * t, 1.5 - h * 0.007, d * 1.7), c, { p: [0, h, r] });
				});
				// the waist, one plate, its ends cut in arches
				const cut = (u, v) => {
					const q = 1 - Math.sqrt(Math.max(0, 1 - (u * 2 - 1) ** 2)),
						lo = 89 - q * 5,
						hi = 119 + q * 6,
						h = lo + (hi - lo) * v,
						[, r, t, w] = leg(h);
					return [(u * 2 - 1) * (t - w * 0.7), h, r];
				};
				const P = [];
				for (let i = 0; i < 8; i++)
					for (let j = 0; j < 7; j++) {
						const q = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]].map(([a, b]) => cut(a / 8, b / 7));
						P.push(q.map(([a, b, d]) => [a, b, d + 0.55]), [...q].reverse().map(([a, b, d]) => [a, b, d - 0.55]));
					}
				for (let i = 0; i < 8; i++)
					[0, 1].forEach((v) => {
						const [a, b] = [cut(i / 8, v), cut((i + 1) / 8, v)],
							f = [a, b].map(([p, q, r]) => [p, q, r + 0.55]),
							g = [b, a].map(([p, q, r]) => [p, q, r - 0.55]);
						P.push(v ? [...f, ...g] : [...f, ...g].reverse());
					});
				K.add(faces(P), c);
				// ties from the leg to the lifts
				[63, 78, 92, 106, 120].forEach((h) => {
					const [, r] = leg(h);
					K.add(BX(1.1, 1.1, r - 2.6), steel, { p: [0, h, (r + 2.6) / 2] });
				});
			});
		// the lift shaft: a six-sided cage of dark steel, and three golden cars that ride outside it
		K.add(CY(2.35, 2.35, 150, 6, true), '#3d3b36', { p: [0, 75, 0] });
		for (let i = 0; i < 6; i++)
			put(0, 0, 0, (i * Math.PI) / 3, () => {
				bar([1.55, 0, 2.7], [1.55, 149, 2.7], 0.34, steel);
				bar([-0.75, 0, 2.95], [-0.75, 149, 2.95], 0.18, '#76726a');
				bar([0.75, 0, 2.95], [0.75, 149, 2.95], 0.18, '#76726a');
				for (let h = 1; h < 146; h += 6) {
					bar([i % 2 ? -1.5 : 1.5, h, 2.62], [i % 2 ? 1.5 : -1.5, h + 6, 2.62], 0.22, steel);
					bar([-1.6, h, 2.7], [1.6, h, 2.7], 0.3, steel);
				}
			});
		[[0, 74], [1, 22], [2, 133]].forEach(([i, h]) =>
			put(0, h, 0, Math.PI / 3 + (i * Math.PI * 2) / 3, () => {
				K.add(CY(1.35, 1.35, 3, 10), '#c79a45', { p: [0, 0, 3.7], k: 1 }).add(CY(1.4, 1.4, 1, 10), '#33424a', { p: [0, 0.45, 3.7], m: 4 });
				[-1, 1].forEach((e) => K.add(CY(e > 0 ? 0.7 : 1.35, e > 0 ? 1.35 : 0.7, 0.8, 10), '#b3873a', { p: [0, e * 1.9, 3.7] }));
			})
		);
		// two decks tie the legs: the lower one carries the glazed bays of the hundred-foot level between the legs
		const deck = (h, t, cc) => {
			const [, r, w] = leg(h),
				P = [];
			for (let i = 0; i < 3; i++) [-1, 1].forEach((e) => { const a = (i * Math.PI * 2) / 3; P.push([Math.sin(a) * r + Math.cos(a) * e * w, Math.cos(a) * r - Math.sin(a) * e * w]); });
			const S = new T.Shape(P.map(([a, b]) => new T.Vector2(a, -b)));
			S.holes.push(new T.Path([...Array(6)].map((_, i) => new T.Vector2(Math.sin((-i * Math.PI) / 3) * 4.4, Math.cos((i * Math.PI) / 3) * 4.4))));
			K.add(new T.ExtrudeGeometry(S, { depth: t, bevelEnabled: false }), cc, { p: [0, h - t, 0], r: [-Math.PI / 2, 0, 0] });
		};
		deck(28.4, 1.3, c);
		deck(47, 1, c);
		for (let i = 0; i < 3; i++)
			put(0, 0, 0, Math.PI / 3 + (i * Math.PI * 2) / 3, () => {
				// a bay: a belly of boards on white ribs, a band of windows, a flat roof
				const side = (w, q) => q.map(([d, h]) => [w, h, d]),
					belly = [[8.6, 27.4], [10.6, 27.5], [12.6, 29.2], [13.7, 31.6]];
				for (let j = 0; j < 3; j++) {
					const [a, b] = [belly[j], belly[j + 1]];
					K.add(faces([[[-8.4, a[1], a[0]], [8.4, a[1], a[0]], [8.4, b[1], b[0]], [-8.4, b[1], b[0]]]].map((q) => q)), shade, { m: 9 });
				}
				for (let j = 0; j < 9; j++)
					K.add(EX([[8.6, 26.9], [10.8, 27], [12.9, 28.7], [14.1, 31.6], [13.4, 31.6], [12.3, 29.6], [10.4, 28], [8.6, 27.9]], 0.4), c, { p: [-8.4 + j * 2.1, 0, 0], r: [0, -Math.PI / 2, 0] });
				[-1, 1].forEach((e) => K.add(faces([e > 0 ? side(8.42, [...belly, [13.7, 34], [7.6, 34]]).reverse() : side(-8.42, [...belly, [13.7, 34], [7.6, 34]])]), c));
				K.add(BX(17.2, 0.6, 6), c, { p: [0, 31.7, 11.1] }).add(BX(16.4, 1.9, 5.4), glass, { p: [0, 32.9, 11.1], m: 4 });
				for (let j = 0; j < 14; j++) K.add(BX(0.18, 1.9, 0.2), '#2f3a40', { p: [-8 + (j * 16) / 13, 32.9, 13.86] });
				K.add(BX(18.4, 0.6, 8.6), c, { p: [0, 34.1, 10.4] });
				// the beam that carries the bay from leg to leg
				[28.4, 47].forEach((h) => {
					const [, r, t] = leg(h),
						f = r / 2 + (t * Math.sqrt(3)) / 2,
						w = (r * Math.sqrt(3)) / 2 - t / 2;
					K.add(BX(2 * w, 1.7, 1.2), c, { p: [0, h - 0.6, f] });
				});
			});
		// ── the saucer ──
		// fins on the underside, dark between them, round a white ring that stands on the six beam ends
		K.add(LA([[9.9, 149.3], [9.9, 150.2], [8.5, 150.2], [8.5, 149.3], [9.9, 149.3]], 48), c)
			.add(LA([[9.8, 149.8], [13.5, 151], [16.2, 152.6]], 48), '#4c4a45')
			.add(CY(8.6, 8.6, 0.3, 36), '#36342f', { p: [0, 150.3, 0] });
		for (let i = 0; i < 48; i++) put(0, 0, 0, (i / 48) * Math.PI * 2, () => K.add(EX([[9.6, 149.4], [13.4, 150], [17.1, 151.7], [17, 152.3], [13.4, 151.4], [9.6, 150.2]], 0.3), c, { r: [0, -Math.PI / 2, 0] }));
		// the restaurant's windows, leaning out
		K.add(CY(15.7, 14.9, 2.7, 48, true), '#26363f', { p: [0, 153.6, 0], m: 4 });
		for (let i = 0; i < 48; i++) put(0, 0, 0, ((i + 0.5) / 48) * Math.PI * 2, () => bar([0, 152.3, 14.95], [0, 154.9, 15.78], 0.14, '#11181c'));
		// the halo, a grille of slats on spokes with a rim
		K.add(LA([[15.6, 155.3], [15.8, 154.8], [17, 155.2], [17.2, 156.4]], 64), c).add(LA([[20.2, 155.5], [21, 155.4], [21.1, 155.8], [20.2, 156.1], [20.2, 155.5]], 64), c).add(new T.TorusGeometry(21.05, 0.14, 4, 64), '#b5553a', { p: [0, 155.6, 0], r: [Math.PI / 2, 0, 0] });
		[17.6, 18.2, 18.8, 19.4, 19.95].forEach((r) => K.add(new T.TorusGeometry(r, 0.09, 3, 64), c, { p: [0, 155.75, 0], r: [Math.PI / 2, 0, 0] }));
		for (let i = 0; i < 48; i++) put(0, 0, 0, (i / 48) * Math.PI * 2, () => bar([0, 155.5, 17], [0, 155.6, 20.4], 0.2, shade, 0.4));
		// the open deck behind leaning glass, its inner wall dark
		K.add(CY(17.4, 17.2, 0.7, 64), c, { p: [0, 156.6, 0] }).add(CY(14.4, 14.4, 3.2, 48, true), '#27343b', { p: [0, 158.5, 0], m: 4 });
		for (let i = 0; i < 48; i++)
			put(0, 0, 0, (i / 48) * Math.PI * 2, () => {
				bar([0, 157, 17.1], [0, 159.9, 17.9], 0.08, '#cfe0e4');
				if (i % 2) bar([0, 157, 14.5], [0, 160.2, 14.5], 0.3, c);
			});
		K.add(new T.TorusGeometry(17.9, 0.07, 4, 64), '#cfe0e4', { p: [0, 159.9, 0], r: [Math.PI / 2, 0, 0] }).add(new T.TorusGeometry(17.15, 0.12, 4, 64), '#cfe0e4', { p: [0, 157.05, 0], r: [Math.PI / 2, 0, 0] });
		// the roof sweeps up to a collar and flares again, like a cup, below the plant deck
		K.add(LA([[14.2, 160.1], [16.1, 159.9], [16.2, 160.5], [13.6, 161.3], [10, 162.5], [7.2, 163.4], [5.8, 164.4], [5.5, 165.2], [5.8, 166.1], [6.9, 167.1], [7, 167.4], [5, 167.4]], 64), c);
		K.add(CY(5.2, 5, 1.7, 32), '#343a3c', { p: [0, 168.2, 0] }).add(CY(5.4, 5.4, 0.25, 32), steel, { p: [0, 169.1, 0] }).add(BX(2.6, 1.8, 2.6), '#474b4b', { p: [0, 170, 0] });
		for (let i = 0; i < 16; i++) put(0, 0, 0, (i / 16) * Math.PI * 2, () => bar([0, 169.2, 5.3], [0, 170.3, 5.3], 0.1, steel));
		K.add(new T.TorusGeometry(5.3, 0.07, 4, 32), steel, { p: [0, 170.3, 0], r: [Math.PI / 2, 0, 0] });
		// the mast, three-legged and open
		for (let i = 0; i < 3; i++) {
			const p = (h) => { const r = 0.95 - ((h - 170) / 14) * 0.78, a = (i * Math.PI * 2) / 3; return [Math.sin(a) * r, h, Math.cos(a) * r]; },
				q = (h) => { const r = 0.95 - ((h - 170) / 14) * 0.78, a = ((i + 1) * Math.PI * 2) / 3; return [Math.sin(a) * r, h, Math.cos(a) * r]; };
			bar(p(170), p(184), 0.24, '#d9d5c8');
			for (let h = 171; h < 183; h += 2) bar(p(h), q(h + 1.4), 0.12, '#d9d5c8');
		}
		K.add(SP(0.5, 10, 8), '#ff5a3c', { p: [0, 184.3, 0], m: 6 });
		// ── the pavilion at the foot: a glass ring, and inside it a taller glass drum with a well for the lifts ──
		K.add(CY(24.5, 25, 1.4, 48), '#b9b3a7', { p: [0, -0.1, 0], m: 5 })
			.add(CY(21.6, 21.6, 7.8, 48, true), glass, { p: [0, 4.4, 0], m: 4 })
			.add(LA([[13, 9], [22.8, 8.5], [23, 8.1], [21.4, 8.1]], 48), '#d7e1e0')
			.add(CY(13.4, 13.4, 5.4, 40, true), '#32464f', { p: [0, 11, 0], m: 4 })
			.add(LA([[13.4, 13.6], [14, 13.7], [14, 14.2], [7.2, 14.6], [7, 14.1], [7, 9]], 40), c)
			.add(CY(7, 7, 0.2, 24), '#4d5a5e', { p: [0, 11, 0] });
		for (let i = 0; i < 48; i++) {
			const a = ((i + 0.5) / 48) * Math.PI * 2;
			put(0, 0, 0, a, () => {
				bar([0, 0.5, 21.7], [0, 8.2, 21.7], 0.22, '#59686c');
				if (i % 2) bar([0, 8.6, 13.5], [0, 13.7, 13.5], 0.18, '#1f2a2f');
				if (i % 2) bar([0, 8.85, 14], [0, 8.6, 22.7], 0.16, '#9fb0b1');
			});
		}
		[3.4, 6].forEach((h) => K.add(new T.TorusGeometry(21.7, 0.11, 4, 48), '#59686c', { p: [0, h, 0], r: [Math.PI / 2, 0, 0] }));
		// the way in is between the beams of the front leg, under a canopy of blue-green glass
		K.add(BX(6.6, 8, 1.6), '#2b353a', { p: [0, 4.4, 21.6] }).add(BX(5.6, 6.6, 0.2), '#ffe2a6', { p: [0, 3.8, 22.45], m: 6 });
		[-2.8, 0, 2.8].forEach((e) => K.add(BX(0.4, 6.8, 0.4), '#39464b', { p: [e, 3.8, 22.57] }));
		K.add(BX(12, 0.4, 4.4), '#8fbcc0', { p: [0, 8.9, 23.4], m: 4 });
		// the shop's straight wing, on one side
		put(0, 0, 0, 2.1, () => K.add(BX(11, 8.4, 9), glass, { p: [0, 4.6, 19], m: 4 }).add(BX(12, 0.7, 10), c, { p: [0, 9.2, 19] }));
		K.base.identity();
		const g = at(x, z) - 0.1;
		// how far out, from, to: the pavilion, the legs by stages, the bays, the saucer, the cup and the mast
		[[25, -9, 0.8], [23.4, -9, 9.3], [18.6, 9, 24], [15, 24, 35], [13.4, 35, 50], [11, 50, 70], [8.6, 70, 128], [10.4, 128, 150], [17.6, 149, 155], [21.4, 154.6, 156.4], [18.1, 156, 161], [11, 160.5, 163], [7.2, 162, 170.6], [1.4, 170, 185]].forEach(([r, a, b]) => solids.round(x, z, r * s, g + a * s, g + b * s));
		solids.box(x, z, Math.atan2(-18, -32) + 2.1, 12 * s, 10 * s, g - 2, g + 9.6 * s, 0, 19 * s);
		solids.box(x, z, Math.atan2(-18, -32), 12 * s, 4.4 * s, g + 8.4 * s, g + 9.2 * s, 0, 23.4 * s);
	};
	/**
	 * The University's round dairy barns, after photographs all round them and from the air. The large one has white
	 * shingled walls over a brick cellar, a shingle roof in two slopes and a white louvred cupola; the smaller one
	 * behind it has plain upright boards, two rows of small windows and no cupola.
	 */
	const barn = (x, z) => {
		const y = at(x, z) - 0.1,
			W = '#e9e8e0',
			TRIM = '#fbfaf5',
			SH = '#6d6661',
			SH2 = '#746d67',
			BRICK = '#9a4b3a',
			GL = '#3a4850',
			spin = (px, pz, a, r, f) => {
				const M = K.base.clone();
				K.base.multiply(new T.Matrix4().makeTranslation(px, 0, pz)).multiply(new T.Matrix4().makeRotationY(a)).multiply(new T.Matrix4().makeTranslation(0, 0, r));
				f();
				K.base.copy(M);
			},
			pane = (h, w, t, nx, ny) => {
				K.add(BX(w + 0.24, t + 0.24, 0.12), TRIM, { p: [0, h, 0.02] }).add(BX(w, t, 0.05), GL, { p: [0, h, 0.07], m: 4 }).add(BX(w + 0.36, 0.1, 0.2), TRIM, { p: [0, h - t / 2 - 0.14, 0.06] });
				for (let i = 1; i < nx; i++) K.add(BX(0.04, t, 0.04), TRIM, { p: [(i / nx - 0.5) * w, h, 0.1] });
				for (let i = 1; i < ny; i++) K.add(BX(w, i * 2 === ny ? 0.09 : 0.04, 0.04), TRIM, { p: [0, h + (i / ny - 0.5) * t, 0.1] });
			},
			/** Bands of shingles between the points of a profile, each lapping over the one below. */
			shingles = (P, px, pz, n) => {
				for (let i = 0; i < P.length - 1; i++) {
					const [[a, h], [b, k]] = [P[i], P[i + 1]], m = Math.max(1, Math.round(Math.hypot(a - b, k - h) / 0.62));
					for (let j = 0; j < m; j++) {
						const r0 = a + ((b - a) * j) / m, r1 = a + ((b - a) * (j + 1)) / m, h0 = h + ((k - h) * j) / m, h1 = h + ((k - h) * (j + 1)) / m;
						K.add(CY(r1, r0 + 0.05, h1 - h0 + 0.02, n, true), (i + j) % 2 ? SH : SH2, { p: [px, (h0 + h1) / 2, pz], m: 3 });
					}
				}
			};
		O(x, y, z);

		// ── the large barn
		const N = 48, F = 1.3, E = 6.3;
		K.add(CY(7.12, 7.2, 2.6, N), BRICK, { p: [0, 0.2, 0], m: 10 }).add(CY(7.3, 7.3, 0.16, N), TRIM, { p: [0, F + 0.18, 0] }).add(CY(7.24, 7.28, E - F, N), W, { p: [0, (E + F) / 2 + 0.1, 0], m: 12 }).add(CY(7.34, 7.34, 0.2, N), TRIM, { p: [0, 5.15, 0] })
			.add(CY(7.86, 7.86, 0.16, N), TRIM, { p: [0, E, 0] }).add(CY(7.8, 7.26, 0.3, N, true), '#d3d0c6', { p: [0, E - 0.2, 0] });
		shingles([[7.92, E + 0.06], [7.45, E + 0.75], [7.05, E + 1.7], [6.6, E + 2.55], [6.42, E + 2.8]], 0, 0, N);
		// the break in the slope, then the flatter upper roof
		K.add(CY(6.62, 6.62, 0.1, N), '#57504c', { p: [0, E + 2.82, 0] });
		shingles([[6.5, E + 2.86], [5.5, E + 3.85], [4.3, E + 4.7], [3, E + 5.3], [1.6, E + 5.7]], 0, 0, N);
		K.add(CY(1.62, 1.62, 1.5, 12), TRIM, { p: [0, E + 6.2, 0], m: 7 }).add(CY(1.95, 1.72, 0.16, 24), TRIM, { p: [0, E + 7, 0] }).add(CY(0.1, 2.02, 0.34, 24), SH, { p: [0, E + 7.24, 0] }).add(CY(0.03, 0.05, 0.6, 5), '#4d4a52', { p: [0, E + 7.6, 0] });
		for (let i = 0; i < 6; i++) spin(0, 0, (i * Math.PI) / 3 + 0.26, 1.57, () => { K.add(BX(0.62, 0.86, 0.06), '#8d9696', { p: [0, E + 6.28, 0.02] }); for (let k = 0; k < 6; k++) K.add(BX(0.62, 0.05, 0.1), TRIM, { p: [0, E + 5.92 + k * 0.145, 0.05], r: [0.5, 0, 0] }); });
		// round the front: three tall windows between two wide doors under shingled hoods, small square ones under the eaves
		const tall = () => pane(3.2, 0.78, 1.75, 3, 4), small = () => pane(5.72, 0.62, 0.5, 3, 2);
		[-0.36, 0, 0.36, 1.62, 2.1, 2.62, 3.14, 3.66, 4.18, 4.66].forEach((a) => { spin(0, 0, a, 7.27, tall); spin(0, 0, a, 7.27, small); });
		[-0.98, 0.98].forEach((a) => spin(0, 0, a, 7.2, () => {
			K.add(BX(2.9, 3.1, 0.3), TRIM, { p: [0, F + 1.65, -0.04] }).add(BX(2.6, 2.95, 0.2), '#dedcd2', { p: [0, F + 1.5, 0.07], m: 7 }).add(BX(0.06, 2.95, 0.06), '#a9a699', { p: [0, F + 1.5, 0.19] }).add(BX(3.3, 0.12, 0.12), '#8b8a83', { p: [0, F + 3.12, 0.22] });
			[-0.16, 0.16].forEach((q) => K.add(BX(0.07, 0.3, 0.06), '#5d5a55', { p: [q, F + 1.4, 0.2] }));
			K.add(BX(3.9, 0.12, 1.25), SH, { p: [0, F + 3.62, 0.62], r: [0.38, 0, 0], m: 3 }).add(BX(3.9, 0.16, 0.08), TRIM, { p: [0, F + 3.36, 1.2] });
			[-1.75, 1.75].forEach((q) => K.add(BX(0.12, 1.25, 0.12), TRIM, { p: [q, F + 2.95, 0.12] }).add(BX(0.12, 0.12, 1.1), TRIM, { p: [q, F + 3.36, 0.62] }).add(BX(0.12, 0.12, 1.25), TRIM, { p: [q, F + 2.92, 0.55], r: [-0.72, 0, 0] }));
		}));
		// the concrete deck that joins the two doors, on a brick wall with cellar windows, steps at its left end
		const ring = new T.Shape();
		ring.absarc(0, 0, 9.7, Math.PI / 2 - 1.3, Math.PI / 2 + 1.3, false);
		ring.absarc(0, 0, 7, Math.PI / 2 + 1.3, Math.PI / 2 - 1.3, true);
		K.add(new T.ExtrudeGeometry(ring, { depth: 0.2, bevelEnabled: false, curveSegments: 20 }).rotateX(Math.PI / 2), '#cfcabe', { p: [0, F + 0.16, 0] });
		for (let i = 0; i < 9; i++) spin(0, 0, (i - 4) * 0.285, 9.5, () => {
			K.add(BX(2.74, 1.9, 0.24), BRICK, { p: [0, 0.2, 0], m: 10 });
			if (i % 2) K.add(BX(0.9, 0.62, 0.1), TRIM, { p: [0, 0.7, 0.1] }).add(BX(0.74, 0.46, 0.06), GL, { p: [0, 0.7, 0.14], m: 4 }).add(BX(0.04, 0.46, 0.04), TRIM, { p: [0, 0.7, 0.18] });
			// a pipe rail along the edge
			K.add(BX(2.74, 0.05, 0.05), '#8f938f', { p: [0, F + 0.98, 0] }).add(BX(2.74, 0.05, 0.05), '#8f938f', { p: [0, F + 0.58, 0] }).add(BX(0.06, 0.9, 0.06), '#8f938f', { p: [-1.3, F + 0.58, 0] });
		});
		// they run on round the wall and down to the grass
		for (let i = 0; i < 6; i++) K.add(BX(0.86, F + 0.76 - i * 0.22, 2.55), i % 2 ? '#c4bfb2' : '#cfcabe', { p: [-Math.sin(1.3) * 8.4 - Math.cos(1.3) * (i + 0.45) * 0.8, (F - 0.44 - i * 0.22) / 2, Math.cos(1.3) * 8.4 - Math.sin(1.3) * (i + 0.45) * 0.8], r: [0, -1.3, 0] });
		// the right end of the deck is closed by a wall
		spin(0, 0, 1.3, 8.4, () => K.add(BX(0.24, 1.9, 2.5), BRICK, { p: [0, 0.2, 0], m: 10 }));

		// the cellar shows behind: a band of windows in the brick
		for (let i = 0; i < 15; i++) spin(0, 0, Math.PI + (i - 7) * 0.2, 7.12, () => { if (i !== 10) pane(0.72, 0.84, 0.95, 4, 2); });
		// a lean-to at the back
		spin(0, 0, Math.PI + 0.55, 7, () => { K.add(BX(3, 3.4, 3), W, { p: [0, 1, 0.8], m: 7 }).add(BX(1, 1.9, 0.1), '#8d8a80', { p: [-0.6, 0.95, 2.32], m: 7 }).add(BX(3.4, 0.14, 2.2), SH, { p: [0, 3.05, 1.6], r: [0.42, 0, 0], m: 3 }); });

		// ── the small barn behind, to the right
		const X = 14, Z = -3.6, R = 4.4;
		K.add(CY(R, R + 0.05, 4.4, 36), W, { p: [X, 1.6, Z], m: 7 }).add(CY(R + 0.05, R + 0.08, 0.5, 36), '#a7a196', { p: [X, 0.1, Z], m: 5 }).add(CY(R + 0.42, R + 0.42, 0.13, 36), TRIM, { p: [X, 3.8, Z] }).add(CY(R + 0.4, R, 0.26, 36, true), '#cdc9be', { p: [X, 3.62, Z] });
		shingles([[R + 0.46, 3.86], [R - 0.2, 4.5], [R - 0.95, 5.35], [R - 1.55, 6]], X, Z, 36);
		K.add(CY(R - 1.42, R - 1.42, 0.08, 36), '#57504c', { p: [X, 6.02, Z] });
		shingles([[R - 1.5, 6.05], [R - 2.4, 6.55], [R - 3.4, 6.85]], X, Z, 32);
		K.add(CY(0.1, R - 3.38, 0.12, 24), SH2, { p: [X, 6.9, Z] });
		for (let i = 0; i < 18; i++) {
			if (i > 14) break;
			spin(X, Z, i * 0.349 - 2.35, R, () => { pane(1.65, 0.46, 0.5, 2, 2); });
			spin(X, Z, i * 0.349 - 2.18, R, () => { pane(3.1, 0.42, 0.42, 2, 2); });
		}
		// its big door in a square porch, boarded in chevrons, facing away from the large barn
		spin(X, Z, 2.98, R - 0.4, () => {
			K.add(BX(3, 3.3, 1.6), W, { p: [0, 1.4, 0.4], m: 7 }).add(BX(3.4, 0.13, 1.8), SH, { p: [0, 3.25, 0.5], r: [0.3, 0, 0], m: 3 }).add(BX(2.2, 2.5, 0.1), '#d8d5ca', { p: [0, 1.25, 1.22], m: 7 }).add(BX(0.05, 2.5, 0.06), '#a9a699', { p: [0, 1.25, 1.29] });
			[-1, 1].forEach((s) => [0.5, 1.1, 1.7, 2.2].forEach((h) => K.add(BX(1.05, 0.05, 0.05), '#a9a699', { p: [s * 0.55, h, 1.29], r: [0, 0, s * 0.42] })));
		});
		// round bales on the grass to the left
		for (let i = 0; i < 7; i++) {
			const a = -11.6 - (i % 3) * 1.9,
				b = -3.6 + ((i / 3) | 0) * 1.7;
			K.add(CY(0.85, 0.85, 1.5, 20), '#e6bd62', { p: [a, 0.8, b], r: [1.5708, 0, rnd(i) * 0.5], m: 2 });
		}
		K.base.identity();
		solids.round(x, z, 7.9, y - 3, y + 7.2);
		[[7.5, 7, 8.2], [7, 8, 9.2], [5.7, 9.1, 10.4], [4.2, 10.3, 11.4], [2.8, 11.3, 12.2], [2.05, 12, 13.9]].forEach(([r, a, b]) => solids.round(x, z, r, y + a, y + b));
		// the deck and its steps, in pieces that follow the wall
		for (let i = 0; i < 9; i++) { const a = (i - 4) * 0.285; solids.box(x, z, a, 2.85, 2.7, y - 3, y + F + 0.16, 0, 8.35); }
		for (let i = 0; i < 9; i++) { const a = (i - 4) * 0.285; solids.box(x, z, a, 2.75, 0.2, y - 3, y + F + 1.05, 0, 9.5); }
		solids.box(x, z, -1.3, 2.4, 2.6, y - 3, y + 1.3, -1.2, 8.4);
		solids.box(x, z, -1.3, 2.4, 2.6, y - 3, y + 0.7, -3.6, 8.4);
		[-0.98, 0.98].forEach((a) => solids.box(x, z, a, 3.9, 1.4, y + F + 2.6, y + F + 4, 0, 7.8));
		solids.box(x, z, Math.PI + 0.55, 3.4, 3.4, y - 3, y + 3.8, 0, 7.8);
		solids.round(x + X, z + Z, R + 0.45, y - 3, y + 4.5);
		[[R - 0.1, 4.4, 5.4], [R - 0.9, 5.3, 6.2], [R - 1.5, 6.1, 7.1]].forEach(([r, a, b]) => solids.round(x + X, z + Z, r, y + a, y + b));
		solids.box(x + X, z + Z, 2.98, 3.4, 1.9, y - 3, y + 3.6, 0, R + 0.1);
		solids.box(x, z, 0, 5.8, 5.6, y - 2, y + 1.7, -13.5, -1.9);
	};
	/**
	 * Lick Observatory's main building, after photographs and a satellite picture. Seen from the front, the little dome
	 * stands at the left end and the great one at the right, with a long low hall between them, broken by a tall
	 * porch. Behind it: a two-storey link, a gabled house, a flat-roofed hall and a third, tiny dome.
	 */
	const dome = (x, z, ry = 0) => {
		// half a step aside, so that nobody is caught between the small dome and the tree beside it
		x -= 0.4;
		z += 0.5;
		const y = at(x, z) - 0.1,
			c = '#f5eedb',
			band = '#d8ccac',
			brick = '#a85c3c',
			dark = '#2f3f49',
			white = '#fafbf9',
			roof = '#eceeea',
			H = 3.2, // the hall's eaves
			PX = -2.2; // the middle of the porch
		O(x, y, z, ry);
		K.base.multiply(new T.Matrix4().makeTranslation(0, 0, 3));
		/** An arched outline w wide and h high, standing on 0. */
		const arch = (w, h, rise = w / 2) => {
			const p = [[-w / 2, 0], [w / 2, 0]];
			for (let i = 0; i <= 8; i++) { const a = (i / 8) * Math.PI; p.push([(Math.cos(a) * w) / 2, h - rise + Math.sin(a) * rise]); }
			return p;
		};
		/** A tall window under a hood of darker plaster, on a wall that faces +z here. */
		const pane = (w = 0.36, h = 1.3) => {
			K.add(EX(arch(w + 0.36, 0.62 + w / 2, w / 2 + 0.16), 0.08), band, { p: [0, h - 0.36, 0], m: 1 })
				.add(EX(arch(w, h), 0.06), dark, { p: [0, 0, 0.04], m: 4 })
				.add(BX(w, 0.05, 0.05), '#e9e4d4', { p: [0, h * 0.48, 0.07] })
				.add(BX(w + 0.16, 0.09, 0.16), '#7d4a35', { p: [0, -0.04, 0.05] });
		};
		/** Brick arches on white corbels under a parapet: w wide, on a wall that faces +z here. */
		const corbels = (w, h) => {
			const n = Math.round(w / 0.42);
			K.add(BX(w + 0.1, 0.2, 0.14), brick, { p: [0, h, 0.03], m: 10 });
			for (let i = 0; i <= n; i++) K.add(BX(0.12, 0.2, 0.16), white, { p: [-w / 2 + (i * w) / n, h - 0.18, 0.04] });
		};
		/** A block with a parapet, a band of brick arches and a dark foot. */
		const tower = (w, h, d, X, Z) =>
			put(X, 0, Z, 0, () => {
				K.add(BX(w, h + 1, d), c, { p: [0, h / 2 - 0.5, 0], m: 1 })
					.add(BX(w + 0.12, 1.5, d + 0.12), band, { p: [0, -0.35, 0], m: 1 })
					.add(BX(w + 0.16, 0.14, d + 0.16), white, { p: [0, h, 0] })
					.add(BX(w - 0.3, 0.1, d - 0.3), roof, { p: [0, h + 0.08, 0] });
				[[w, d, 0], [d, w, 1], [w, d, 2], [d, w, 3]].forEach(([a, b, i]) => put(0, 0, 0, (i * Math.PI) / 2, () => put(0, 0, b / 2, 0, () => corbels(a, h - 0.58))));
			});
		// ── the hall ──
		const x0 = -12.4,
			x1 = 7;
		K.add(BX(x1 - x0, H + 1, 5.8), c, { p: [(x0 + x1) / 2, H / 2 - 0.5, 0], m: 1 }).add(BX(x1 - x0 + 0.1, 1.45, 5.94), band, { p: [(x0 + x1) / 2, -0.3, 0], m: 1 });
		[-1, 1].forEach((s) => {
			// the string course at the springing of the arches, three fine lines above it, and the gutter
			K.add(BX(x1 - x0, 0.22, 0.05), band, { p: [(x0 + x1) / 2, 1.95, s * 2.92] });
			[2.62, 2.74, 2.86].forEach((h) => K.add(BX(x1 - x0, 0.04, 0.05), band, { p: [(x0 + x1) / 2, h, s * 2.92] }));
			K.add(BX(x1 - x0 + 0.1, 0.16, 0.3), white, { p: [(x0 + x1) / 2, H, s * 3] });
			K.add(faces([[[x0, H + 0.02, 3.1], [x1, H + 0.02, 3.1], [x1, H + 0.62, 0], [x0, H + 0.62, 0]]]), roof, { r: [0, s > 0 ? 0 : Math.PI, 0], p: [s > 0 ? 0 : x0 + x1, 0, 0] });
		});
		K.add(faces([[[x0, H, -3], [x0, H, 3], [x0, H + 0.6, 0]]]), c);
		// a row of vents along the ridge, on the side of the great dome
		K.add(BX(5.6, 0.16, 0.24), '#8f9693', { p: [2.6, H + 0.68, 0] });
		for (let i = 0; i < 14; i++) K.add(BX(0.1, 0.24, 0.34), white, { p: [0 + i * 0.4, H + 0.7, 0] });
		// ten windows on the left of the porch; on the right one, a pair, a pair, one and a hooded one
		for (let i = 0; i < 10; i++) put(-11.05 + i * 0.7, 0.85, 2.9, 0, () => pane());
		[0.35, 1.45, 2.1, 3.15, 3.7, 4.45].forEach((q) => put(q, 0.85, 2.9, 0, () => pane()));
		for (let i = 0; i < 5; i++) put(-0.1 - i * -1.05, 0.85, -2.9, Math.PI, () => pane());
		for (let i = 0; i < 6; i++) put(-9.4 + i * 1.02, 0.85, -2.9, Math.PI, () => pane());
		[-7.55, 0.95, 2.62].forEach((q) => K.add(BX(0.09, H, 0.1), white, { p: [q, H / 2, 2.98] }));
		// the plant room and a lattice rail on the roof, against the great dome
		K.add(BX(0.9, 1.1, 1.1), white, { p: [4.9, H + 0.75, 1.5] });
		for (let i = 0; i < 4; i++) {
			bar([2.7 + i * 0.44, H + 0.2, 2.05], [3.14 + i * 0.44, H + 0.75, 2.05], 0.05, white);
			bar([3.14 + i * 0.44, H + 0.2, 2.05], [2.7 + i * 0.44, H + 0.75, 2.05], 0.05, white);
		}
		[0.2, 0.78].forEach((h) => K.add(BX(1.8, 0.05, 0.05), white, { p: [3.58, H + h, 2.05] }));
		// ── the porch, standing out in front and behind ──
		tower(4, 6.1, 7.8, PX, 0.2);
		put(PX, 0, 4.1, 0, () => {
			// the deep arched way in: brick round its head, a wall of small panes behind, five brick steps
			K.add(EX(arch(2.3, 4.2, 0.62), 0.12), brick, { p: [0, 0.25, 0.02], m: 10 }).add(EX(arch(2, 3.96, 0.5), 0.12), '#c9bfa2', { p: [0, 0.3, 0.05] });
			K.add(EX(arch(1.66, 3.68, 0.42), 0.06), dark, { p: [0, 0.4, 0.1], m: 4 });
			[-0.5, 0, 0.5].forEach((q) => K.add(BX(0.05, 3.5, 0.05), white, { p: [q, 2.2, 0.14] }));
			[1.4, 2, 2.6, 3.2].forEach((h) => K.add(BX(1.66, 0.05, 0.05), white, { p: [0, h, 0.14] }));
			K.add(BX(0.9, 0.1, 0.07), white, { p: [0, 2.6, 0.15] }).add(BX(0.94, 2.1, 0.06), '#e8e3d3', { p: [0, 1.55, 0.13] });
			[-0.22, 0.22].forEach((q) => K.add(BX(0.36, 1.9, 0.06), '#40525c', { p: [q, 1.52, 0.17], m: 4 }));
			// the walls of the recess, folded out as a frame
			[-1, 1].forEach((s) => K.add(BX(0.16, 3.2, 0.26), '#efe7d2', { p: [s * 1.08, 1.75, 0.06], m: 1 }));
			for (let i = 0; i < 5; i++) K.add(BX(2.7, 0.12 * (5 - i) + 0.5, 0.3), i % 2 ? '#a9603f' : '#b66c49', { p: [0, 0.06 * (5 - i) - 0.25, 0.3 + i * 0.28], m: 10 });
			[-1.3, 0, 1.3].forEach((q) => {
				bar([q, 0.5, 0.35], [q, 1.35, 0.35], 0.05, '#4a5052');
				bar([q, 0, 1.6], [q, 0.8, 1.6], 0.05, '#4a5052');
				bar([q, 1.35, 0.35], [q, 0.8, 1.6], 0.05, '#4a5052');
			});
			// the panel that carries the name
			K.add(BX(3.2, 0.62, 0.05), '#ece3cb', { p: [0, 4.92, 0.02] });
			K.add(capitals('LICK OBSERVATORY', 0.2, { fat: 0.13, deep: 0, gap: 0.26 }), '#4c4840', { p: [0, 5.06, 0.055] }).add(capitals('UNIVERSITY OF CALIFORNIA', 0.16, { fat: 0.13, deep: 0, gap: 0.24 }), '#4c4840', { p: [0, 4.78, 0.055] });
			[-1.62, 1.62].forEach((q) => K.add(BX(0.03, 0.66, 0.06), '#cbbf9f', { p: [q, 4.92, 0.03] }));
			[-0.33, 0.33].forEach((q) => K.add(BX(3.26, 0.03, 0.06), '#cbbf9f', { p: [0, 4.92 + q, 0.03] }));
		});
		// its windows at the back and its rain pipes
		put(PX, 0, -3.7, Math.PI, () => {
			[-1.1, 1.1].forEach((q) => K.add(BX(0.62, 1.7, 0.08), white, { p: [q, 1.75, 0] }).add(BX(0.5, 1.58, 0.1), dark, { p: [q, 1.75, 0.02], m: 4 }).add(BX(0.8, 0.09, 0.16), brick, { p: [q, 0.86, 0.04] }).add(BX(0.6, 0.62, 0.08), white, { p: [q, 4.1, 0] }).add(BX(0.48, 0.5, 0.1), dark, { p: [q, 4.1, 0.02], m: 4 }).add(BX(0.8, 0.09, 0.16), brick, { p: [q, 3.74, 0.04] }));
			K.add(BX(0.9, 2.2, 0.1), '#6d4b38', { p: [0, 1.3, 0], m: 7 });
		});
		[-1, 1].forEach((s) => K.add(BX(0.1, 5, 0.1), white, { p: [PX + s * 2.06, 2.5, 3.2] }));
		bar([PX + 1.4, 6.1, -2.4], [PX + 1.4, 7.3, -2.4], 0.05, '#7b8285');
		// ── the domes ──
		/** A round tower with a dome: drum radius, height, dome radius, how many ribs, and which way its shutter faces. */
		const round = (X, Z, r, h, R, ribs, slit, open) =>
			put(X, 0, Z, 0, () => {
				const h0 = h + 0.34;
				K.add(CY(r, r, h + 1, 56), c, { p: [0, h / 2 - 0.5, 0], m: 1 })
					.add(CY(r + 0.07, r + 0.1, 1.5, 56), band, { p: [0, -0.3, 0], m: 1 })
					.add(LA([[r, h - 0.3], [r + 0.28, h - 0.12], [r + 0.34, h + 0.1], [R + 0.02, h + 0.1], [R + 0.12, h + 0.12], [R + 0.12, h0], [R - 0.1, h0]], 56), white);
				K.add(new T.SphereGeometry(R, 56, 16, 0, Math.PI * 2, 0, Math.PI / 2), white, { p: [0, h0, 0] });
				for (let i = 0; i < ribs; i++) put(0, h0, 0, (i / ribs) * Math.PI * 2, () => K.add(new T.TorusGeometry(R, ribs > 30 ? 0.025 : 0.018, 3, 12, 1.5), '#dfe5e5', { r: [0, -Math.PI / 2, 0] }));
				// the shutter runs from the rim over the crown; `open` slides its halves apart over the dark inside
				put(0, h0, 0, slit, () => {
					const strip = (a, b, q, from, to) => {
						const F = [], p = (u, t) => { const e = from + (to - from) * t, w = Math.sqrt(Math.max(0, q * q - u * u)); return [u, Math.sin(e) * w, Math.cos(e) * w]; };
						const m = (j) => a + ((b - a) * j) / 4;
						for (let i = 0; i < 14; i++) for (let j = 0; j < 4; j++) F.push([p(m(j), i / 14), p(m(j + 1), i / 14), p(m(j + 1), (i + 1) / 14), p(m(j), (i + 1) / 14)]);
						return faces(F);
					};
					const w = R * 0.15;
					if (open) K.add(strip(-w, w, R + 0.03, 0.12, 1.62), '#1c242b');
					[-1, 1].forEach((s) => {
						const a = open ? s * w * 1.95 : 0;
						K.add(strip(a - w, a + w, R + 0.12, 0.06, open ? 1.66 : 3), white);
						[a - w, a + w].forEach((u) => K.add(new T.TorusGeometry(Math.sqrt((R + 0.08) ** 2 - u * u), R * 0.016 + 0.02, 4, 18, open ? 1.64 : 3), '#d3dbdc', { p: [u, 0, 0], r: [0, -Math.PI / 2, 0] }));
					});
					// the ladder over the crown
					[-0.1, 0.1].forEach((u) => K.add(new T.TorusGeometry(R + 0.1, 0.022, 3, 14, 1.4), '#c4cccd', { p: [u, 0, 0], r: [0, Math.PI * 0.75, 0] }));
				});
				for (let i = 0; i < 28; i++) put(0, 0, 0, (i / 28) * Math.PI * 2, () => K.add(BX(0.035, 0.34, 0.035), white, { p: [0, h0 + 0.17, R + 0.1] }));
				K.add(new T.TorusGeometry(R + 0.1, 0.025, 4, 56), white, { p: [0, h0 + 0.34, 0], r: [Math.PI / 2, 0, 0] });
			});
		// the great dome, its shutter open to the front as on a clear night, with the long telescope inside
		round(10.4, 0, 5.15, 5.2, 5.25, 0, -0.5, 1);
		put(10.4, 5.5, 0, -0.5, () => {
			bar([0, 0.4, 0.9], [0, 3.62, 3.72], 0.5, '#8d9698', 0.5);
			K.add(CY(0.32, 0.32, 0.5, 14), '#b9a05a', { p: [0, 3.5, 3.6], r: [0.72, 0, 0], k: 1 });
		});
		for (let i = 0; i < 3; i++) K.add(new T.TorusGeometry(5.26 * Math.cos(0.32 + i * 0.36), 0.016, 3, 48), '#dfe5e5', { p: [10.4, 5.54 + 5.26 * Math.sin(0.32 + i * 0.36), 0], r: [Math.PI / 2, 0, 0] });
		[0.62, -0.9, 1.9, 2.6].forEach((a) => put(10.4, 3.5, 0, a, () => K.add(BX(0.3, 1, 0.1), band, { p: [0, 0, 5.14] }).add(BX(0.2, 0.86, 0.1), dark, { p: [0, 0, 5.17], m: 4 })));
		// its great door at the back: a square portal round an arch, three steps, and a low lobby beside it
		put(10.4, 0, 0, Math.PI + 0.42, () => {
			K.add(BX(2.2, 3.3, 0.6), c, { p: [0, 1.5, 5.05], m: 1 }).add(BX(2.5, 0.18, 0.8), white, { p: [0, 3.2, 5.08] }).add(EX(arch(1.3, 2.5), 0.1), '#e3dcc6', { p: [0, 0.3, 5.36], m: 7 });
			[-0.32, 0, 0.32].forEach((q) => K.add(BX(0.03, 2.2, 0.04), '#b9af93', { p: [q, 1.4, 5.42] }));
			[0.9, 1.5, 2.1].forEach((h) => K.add(BX(1.2, 0.03, 0.04), '#b9af93', { p: [0, h, 5.42] }));
			for (let i = 0; i < 3; i++) K.add(BX(1.9, 0.11 * (3 - i) + 0.4, 0.26), '#b9b2a4', { p: [0, 0.055 * (3 - i) - 0.2, 5.5 + i * 0.25], m: 5 });
		});
		put(5.3, 0, -3.3, 0.35, () => K.add(BX(1.3, 1.9, 1.2), c, { p: [0, 0.7, 0], m: 1 }).add(BX(1.45, 0.14, 1.35), white, { p: [0, 1.66, 0] }).add(BX(0.62, 1.4, 0.06), '#e3dcc6', { p: [0, 0.7, -0.62] }));
		// the little dome, two storeys of arched windows in line, a course at each springing
		round(-13.3, 1.9, 2.05, 5, 1.98, 32, 2.4, 0);
		[2.05, 4.1].forEach((h) => K.add(CY(2.1, 2.1, 0.2, 40, true), band, { p: [-13.3, h, 1.9] }));
		[0.78, -0.85, -2.45].forEach((a) => [0.85, 2.95].forEach((h) => put(-13.3, h, 1.9, a, () => put(0, 0, 2.06, 0, () => pane(0.44, 1.35)))));
		[[0.05, 0.7], [0.05, 3.5], [-1.6, 0.7]].forEach(([a, h]) => put(-13.3, h, 1.9, a, () => K.add(BX(0.24, 0.24, 0.24), white, { p: [0, 0, 2.1] })));
		// ── behind ──
		// a square pier beside the little dome, then the link of two storeys
		tower(1.5, 5.2, 1.5, -13.35, -1.2);
		tower(3.8, 4.7, 4.6, -11.5, -4.7);
		put(-13.4, 0, -4.7, -Math.PI / 2, () => [-1.4, 0, 1.4].forEach((q) => K.add(BX(0.62, 1.6, 0.08), white, { p: [q, 1.6, 0] }).add(BX(0.5, 1.48, 0.1), dark, { p: [q, 1.6, 0.02], m: 4 }).add(BX(0.78, 0.09, 0.16), brick, { p: [q, 0.76, 0.04] }).add(BX(0.56, 0.5, 0.08), white, { p: [q, 3.3, 0] }).add(BX(0.44, 0.38, 0.1), dark, { p: [q, 3.3, 0.02], m: 4 }).add(BX(0.72, 0.09, 0.16), brick, { p: [q, 3, 0.04] })));
		put(-9.6, 0, -4.7, Math.PI / 2, () => K.add(EX(arch(1.5, 2, 0.3), 0.1), brick, { p: [0.5, 1.4, 0], m: 10 }).add(EX(arch(1.2, 1.75, 0.2), 0.12), dark, { p: [0.5, 1.5, 0.02], m: 4 }).add(BX(0.8, 1.9, 0.1), '#6d4b38', { p: [-1, 0.95, 0.02], m: 7 }));
		// the gabled house, rust-red on one slope and white on the other, with a lean annex
		put(-11.4, 0, -10.2, 0, () => {
			const W = 4.4, D = 6.6, E = 4.2, G = 5.7;
			K.add(BX(W, E + 1, D), c, { p: [0, E / 2 - 0.5, 0], m: 1 }).add(faces([[[-W / 2, E, D / 2], [W / 2, E, D / 2], [0, G, D / 2]], [[W / 2, E, -D / 2], [-W / 2, E, -D / 2], [0, G, -D / 2]]]), c, { m: 1 });
			[-1, 1].forEach((s) => {
				const w = W / 2 + 0.25, e = E - 0.16, d = D / 2 + 0.2;
				K.add(faces([s > 0 ? [[w, e, d], [w, e, -d], [0, G + 0.04, -d], [0, G + 0.04, d]] : [[-w, e, -d], [-w, e, d], [0, G + 0.04, d], [0, G + 0.04, -d]]]), s > 0 ? roof : '#a9573f', { m: s > 0 ? 0 : 9 * 0 });
				K.add(faces([s > 0 ? [[0, G - 0.08, d], [0, G - 0.08, -d], [w, e - 0.12, -d], [w, e - 0.12, d]] : [[0, G - 0.08, -d], [0, G - 0.08, d], [-w, e - 0.12, d], [-w, e - 0.12, -d]]]), '#b9ae95');
				put((s * W) / 2, 0, 0, (s * Math.PI) / 2, () => {
					for (let i = 0; i < 7; i++) [1.3, 3.2].forEach((h) => { if (s > 0 || h > 2 || i > 4) K.add(BX(0.52, 0.94, 0.08), white, { p: [-2.7 + i * 0.9, h, 0] }).add(BX(0.4, 0.82, 0.1), dark, { p: [-2.7 + i * 0.9, h, 0.02], m: 4 }); });
				});
			});
			K.add(BX(0.7, 0.9, 0.1), dark, { p: [0, 4.4, -D / 2 - 0.02], m: 4 }).add(BX(0.9, 2, 0.1), '#6d4b38', { p: [-0.9, 1, -D / 2 - 0.02], m: 7 });
			[-0.1, 1.2].forEach((q) => [1.3, 3].forEach((h) => K.add(BX(0.4, 0.82, 0.1), dark, { p: [q + 0.2, h, -D / 2 - 0.02], m: 4 })));
			K.add(BX(1.7, 2.9, 4), c, { p: [-W / 2 - 0.8, 0.9, 0.4], m: 1 }).add(BX(1.9, 0.14, 4.2), '#9fb0b1', { p: [-W / 2 - 0.8, 2.4, 0.4] });
			for (let i = 0; i < 4; i++) K.add(BX(0.08, 0.8, 0.5), dark, { p: [-W / 2 - 1.66, 1.3, -1 + i * 0.9], m: 4 });
		});
		// the hall with a flat roof across the garden, and the third dome on its drum with a rim of brick
		tower(5.6, 4, 4, -4.9, -8);
		[0, 1].forEach((s) => put(-4.9, 0, -8 + (s ? -2 : 2), s * Math.PI, () => [-1.9, -0.65, 0.65, 1.9].forEach((q) => K.add(EX(arch(0.8, 1.4, 0.2), 0.08), brick, { p: [q, 0.8, 0], m: 10 }).add(EX(arch(0.62, 1.24, 0.14), 0.1), dark, { p: [q, 0.84, 0.02], m: 4 }))));
		put(-0.7, 0, -8.4, 0, () => {
			K.add(CY(1.25, 1.25, 3.2, 28), c, { p: [0, 1, 0], m: 1 }).add(CY(1.42, 1.42, 0.2, 28), brick, { p: [0, 2.66, 0], m: 10 }).add(new T.SphereGeometry(1.3, 28, 9, 0, Math.PI * 2, 0, Math.PI / 2), white, { p: [0, 2.74, 0] });
			for (let i = 0; i < 16; i++) K.add(new T.TorusGeometry(1.3, 0.018, 3, 8, 1.5), '#d3dbdc', { p: [0, 2.74, 0], r: [0, (i / 16) * Math.PI * 2, 0] });
		});
		// the garden between: a path, two lawns, a low wall
		K.add(BX(8.6, 0.5, 3.1), '#7da35a', { p: [-5.2, -0.13, -4.4] }).add(BX(8.6, 0.06, 0.8), '#c98a63', { p: [-5.2, 0.15, -4.5], m: 10 }).add(BX(0.24, 1.2, 3.4), c, { p: [-0.85, 0.4, -4.55] });
		// the terrace
		K.add(BX(32, 1.6, 9.4), '#a9a59b', { p: [0, -0.66, 0.6], m: 14 }).add(BX(16.4, 1.6, 10.4), '#a9a59b', { p: [-7.6, -0.67, -8.8], m: 14 });
		K.base.identity();
		const S = (w, d, hi, X, Z, lo = -4) => solids.box(x, z, ry, w, d, y + lo, y + hi, X, Z + 3),
			cs = Math.cos(ry),
			sn = Math.sin(ry),
			U = (a, b) => [x + a * cs + (b + 3) * sn, z - a * sn + (b + 3) * cs];
		S(x1 - x0 + 0.2, 6.4, H + 0.75, (x0 + x1) / 2, 0);
		S(1.1, 1.3, H + 1.4, 4.9, 1.5);
		S(4.2, 8, 6.3, PX, 0.2);
		S(2.8, 0.7, 1, PX, 4.5);
		S(0.1, 0.1, 7.3, PX + 1.4, -2.4, 6);
		[[10.4, 0, 5.62, 5.7], [10.4, 0, 5.45, 7.5], [10.4, 0, 4.9, 9], [10.4, 0, 3.5, 10.4], [10.4, 0, 1.9, 11], [-13.3, 1.9, 2.45, 5.8], [-13.3, 1.9, 1.95, 6.9], [-13.3, 1.9, 1, 7.5], [-0.7, -8.4, 1.46, 4.1]].forEach(([a, b, r, h]) => solids.round(...U(a, b), r, y - 4, y + h));
		const [gx, gz] = U(10.4, 0);
		solids.box(gx, gz, ry + Math.PI + 0.42, 2.5, 1.2, y - 4, y + 3.4, 0, 5.1);
		const [lx, lz] = U(5.3, -3.3);
		solids.box(lx, lz, ry + 0.35, 1.45, 1.35, y - 4, y + 1.8);
		S(1.7, 1.7, 5.4, -13.35, -1.2);
		S(4, 4.8, 4.9, -11.5, -4.7);
		S(4.9, 7, 4.5, -11.4, -10.2);
		S(2.4, 7, 5.8, -11.4, -10.2);
		S(1.9, 4.2, 2.5, -14.4, -9.8);
		S(5.8, 4.2, 4.2, -4.9, -8);
		S(0.3, 3.4, 1.1, -0.85, -4.55);
	};
	// a stone marker with a letter floating over it
	const marker = (x, z) => {
		O(x, at(x, z) - 0.1, z);
		K.add(CY(1.5, 1.7, 0.4, 8), '#b9afa1', { p: [0, 0.1, 0], m: 5 })
			.add(CY(1.0, 1.15, 0.4, 8), '#cfc6b8', { p: [0, 0.45, 0], m: 5 })
			.add(CY(0.34, 0.5, 1.5, 8), '#cfc6b8', { p: [0, 1.3, 0] })
			.add(CY(0.62, 0.4, 0.24, 8), '#b9afa1', { p: [0, 2.1, 0] })
			.add(new T.TorusGeometry(0.5, 0.05, 8, 32), '#e9c46a', { p: [0, 2.26, 0], r: [1.5708, 0, 0], k: 1 });
		for (let i = 0; i < 4; i++)
			K.add(new T.TorusGeometry(0.17, 0.035, 6, 18), '#e9c46a', {
				p: [Math.sin(i * 1.5708) * 0.44, 1.3, Math.cos(i * 1.5708) * 0.44],
				r: [0, i * 1.5708, 0],
				k: 1
			});
		K.base.identity();
		solids.round(x, z, 1.15, at(x, z) - 1, at(x, z) + 3.7);
	};
	const sign = (x, z, ry) => {
		O(x, at(x, z), z, ry);
		K.add(CY(0.09, 0.12, 2.7, 8), '#8a5f43', { p: [0, 1.2, 0], m: 2 }).add(new T.ConeGeometry(0.17, 0.22, 8), '#c9573f', {
			p: [0, 2.62, 0]
		});
		[
			[2.2, 0.25, 1],
			[1.8, -0.5, -1],
			[1.42, 0.1, 1]
		].forEach(([y, a, s], i) =>
			K.add(
				EX(
					[
						[-0.2, -0.15],
						[0.95, -0.15],
						[1.15, 0],
						[0.95, 0.15],
						[-0.2, 0.15]
					].map(([u, v]) => [u * s, v]),
					0.06,
					0.012
				),
				['#d9a566', '#c98f55', '#e0b377'][i],
				{ p: [0, y, 0.1], r: [0, a, 0], m: 2 }
			)
		);
		K.base.identity();
		solids.round(x, z, 0.7, at(x, z) - 1, at(x, z) + 2.8, true);
	};
	return { house, lamp, fence, taipei, needle, barn, dome, marker, sign, lantern, BX, CY, SP, LA, TUBE, EX, O, V, win, put, faces, bar };
}
