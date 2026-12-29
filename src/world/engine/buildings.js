import * as T from 'three';
import { palace } from './palace.js';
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
			gl = '#37767f', gl2 = '#3f838a', dark = '#28545d', steel = '#c3cbcc', grey = '#8d9896', stone = '#e6e4dc',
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
		[[9.5, 3.62, 2.1], [9.8, 3.9, 2.35], [10.1, 4.18, 2.6]].forEach(([w, v, d]) => K.add(BX(w, 0.24, d), v > 4 ? stone : grey, { p: [-9.5, v, 3 + d / 2], m: v > 4 ? 0 : 9 }));
		for (let k = 0; k < 9; k++) K.add(CY(0.14, 0.14, 0.12, 7), stone, { p: [-13.5 + k, 3.92, 5.42], r: [0, 0, Math.PI / 2] }).add(BX(0.1, 0.4, 0.3), stone, { p: [-13.5 + k, 3.72, 5.2] });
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
	const needle = (x, z) => {
		O(x, at(x, z) - 0.3, z);
		K.base.scale(new T.Vector3(0.82, 0.82, 0.82));
		const c = '#f7f1e4',
			sh = '#d9d3c6';
		K.add(CY(7.4, 7.8, 0.8, 40), '#b9afa1', { p: [0, 0.2, 0], m: 5 })
			.add(CY(6, 6.2, 3.2, 40), '#5f97b4', { p: [0, 2, 0], m: 8 })
			.add(CY(6.7, 6.5, 0.4, 40), c, { p: [0, 3.8, 0] });
		for (let i = 0; i < 3; i++) {
			[-0.17, 0.17].forEach((e) => {
				const a = i * 2.0944 + e,
					a2 = i * 2.0944 + e * 1.7;
				K.add(
					TUBE(
						[
							[Math.cos(a) * 5.8, 0, Math.sin(a) * 5.8],
							[Math.cos(a) * 3.3, 11, Math.sin(a) * 3.3],
							[Math.cos(a) * 1.75, 24, Math.sin(a) * 1.75],
							[Math.cos(a) * 2.1, 33, Math.sin(a) * 2.1],
							[Math.cos(a2) * 5, 40.2, Math.sin(a2) * 5]
						],
						0.4,
						44,
						8
					),
					c
				);
			});
			const a = i * 2.0944;
			for (let k = 0; k < 7; k++) {
				const y = 5 + k * 4.3,
					r = [4.6, 3.6, 2.9, 2.3, 1.95, 1.8, 1.9][k];
				K.add(BX(0.28, 0.28, r * 0.36 + 0.3), sh, { p: [Math.cos(a) * r, y, Math.sin(a) * r], r: [0, -a, 0] });
			}
		}
		K.add(CY(0.85, 0.85, 38, 6), sh, { p: [0, 19, 0], m: 8 })
			.add(CY(3.3, 2.9, 0.5, 40), c, { p: [0, 13, 0] })
			.add(CY(3.0, 3.0, 1.0, 40), '#5f97b4', { p: [0, 13.7, 0], m: 8 })
			.add(CY(3.4, 3.4, 0.3, 40), c, { p: [0, 14.3, 0] });
		K.add(
			LA(
				[
					[0, 38.6],
					[2.4, 38.8],
					[6, 40.2],
					[9.2, 41.4],
					[10.4, 41.9],
					[10.5, 42.3],
					[10, 42.5]
				],
				64
			),
			c
		);
		for (let i = 0; i < 48; i++) {
			const a = (i / 48) * 6.2832;
			K.add(BX(3.6, 0.1, 0.13), sh, { p: [Math.cos(a) * 8.6, 41.3, Math.sin(a) * 8.6], r: [0, -a, 0.33] });
		}
		K.add(CY(7.7, 7.2, 2, 48), '#3b7b9c', { p: [0, 43.4, 0], m: 8 })
			.add(new T.TorusGeometry(9.9, 0.07, 6, 64), c, { p: [0, 43.4, 0], r: [1.5708, 0, 0] })
			.add(CY(8.4, 8.2, 0.4, 48), c, { p: [0, 44.6, 0] })
			.add(
				LA(
					[
						[8.6, 44.8],
						[8.5, 45.1],
						[5, 46.5],
						[2.2, 47.6],
						[1.3, 48.6]
					],
					64
				),
				'#e98a4b'
			)
			.add(CY(1.2, 1.5, 1.6, 20), c, { p: [0, 49, 0] })
			.add(CY(0.85, 1, 0.4, 20), '#e98a4b', { p: [0, 50, 0] })
			.add(CY(0.12, 0.6, 9, 10), c, { p: [0, 54.4, 0] })
			.add(SP(0.24, 10, 8), '#ff9a6a', { p: [0, 59, 0], m: 6 });
		K.base.identity();
		const g = at(x, z);
		[[7.9, -3, 4], [5.7, 3, 14.6], [3, 14, 34], [5.6, 33, 39], [10.6, 38, 45.6], [5, 45, 49], [1.4, 48, 59.2]].forEach(([r, a, b]) => solids.round(x, z, r * 0.82, g + a * 0.82, g + b * 0.82));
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
	const dome = (x, z) => {
		O(x, at(x, z) - 0.3, z);
		const c = '#fbf4e6',
			r = '#c96a45',
			gd = '#e9c46a';
		K.add(CY(10.5, 11, 1.2, 48), '#b9afa1', { p: [0, 0.2, 0], m: 5 })
			.add(CY(7, 7, 6.4, 48), c, { p: [0, 4, 0], m: 1 })
			.add(CY(7.7, 7.4, 0.6, 48), c, { p: [0, 7.3, 0] })
			.add(new T.TorusGeometry(7.6, 0.14, 8, 64), gd, { p: [0, 7.7, 0], r: [1.5708, 0, 0], k: 1 });
		for (let i = 0; i < 16; i++) {
			const a = (i / 16) * 6.2832,
				s = Math.sin(a),
				q = Math.cos(a);
			K.add(CY(0.26, 0.3, 5.4, 12), '#fffaf0', { p: [s * 7.9, 3.6, q * 7.9] })
				.add(BX(0.8, 0.34, 0.8), c, { p: [s * 7.9, 6.4, q * 7.9], r: [0, a, 0] })
				.add(BX(0.8, 0.3, 0.8), c, { p: [s * 7.9, 0.95, q * 7.9], r: [0, a, 0] });
			const M = K.base.clone();
			K.base.multiply(new T.Matrix4().makeRotationY(a + 0.196));
			K.add(BX(1.1, 2.9, 0.12), '#3f6f8e', { p: [0, 3.6, 7], m: 4 })
				.add(new T.TorusGeometry(0.62, 0.1, 8, 18, Math.PI), c, { p: [0, 5.05, 7.04] })
				.add(BX(0.12, 2.9, 0.16), c, { p: [0, 3.6, 7.05] });
			K.base.copy(M);
		}
		K.add(CY(8.6, 8.6, 0.4, 48), c, { p: [0, 6.75, 0] }).add(new T.SphereGeometry(6.7, 56, 28, 0, 6.2832, 0, 1.5708), '#dfe9ea', {
			p: [0, 7.6, 0]
		});
		for (let i = 0; i < 24; i++) {
			const a = (i / 24) * 6.2832;
			K.add(new T.TorusGeometry(6.72, 0.05, 5, 20, 1.5), '#b7c7cb', { p: [0, 7.6, 0], r: [0, a, 0] });
		}
		const M = K.base.clone();
		K.base.multiply(new T.Matrix4().makeRotationY(0.45));
		K.add(new T.SphereGeometry(6.8, 8, 24, 1.42, 0.3, 0.12, 1.3), '#2c3f55', { p: [0, 7.6, 0] });
		[-1, 1].forEach((s) => K.add(new T.TorusGeometry(6.82, 0.13, 8, 24, 1.35), c, { p: [s * 1.0, 7.6, 0], r: [0, -1.5708, 0] }));
		K.add(CY(0.75, 0.85, 7, 24), '#f3efe4', { p: [0, 12.4, 4.4], r: [0.72, 0, 0] })
			.add(CY(0.95, 0.95, 0.6, 24), gd, { p: [0, 15, 6.7], r: [0.72, 0, 0], k: 1 })
			.add(CY(0.7, 0.7, 0.1, 24), '#3f6f8e', { p: [0, 15.25, 6.93], r: [0.72, 0, 0], m: 4 });
		K.base.copy(M);
		K.add(SP(0.5, 14, 10), gd, { p: [0, 14.6, 0], k: 1 });
		K.add(BX(13, 4.6, 7), c, { p: [14, 2.9, 0], m: 1 }).add(BX(13.4, 0.4, 7.4), '#b9afa1', { p: [14, 0.6, 0], m: 5 });
		[-1, 1].forEach((s) => K.add(BX(14, 0.16, 4.5), r, { p: [14, 6.2, s * 2], r: [s * 0.42, 0, 0], m: 3 }));
		K.add(
			EX(
				[
					[-3.5, 0],
					[3.5, 0],
					[0, 1.6]
				],
				13
			),
			c,
			{ p: [14, 5.2, 0], r: [0, 1.5708, 0], m: 1 }
		).add(CY(0.16, 0.16, 14.2, 10), r, { p: [14, 7.2, 0], r: [0, 0, 1.5708] });
		for (let i = 0; i < 5; i++)
			K.add(BX(1.5, 2.7, 0.1), '#3f6f8e', { p: [9.4 + i * 2.35, 2.6, 3.52], m: 4 })
				.add(new T.TorusGeometry(0.82, 0.12, 8, 18, Math.PI), c, { p: [9.4 + i * 2.35, 3.95, 3.56] })
				.add(CY(0.16, 0.2, 3.2, 10), '#fffaf0', { p: [8.25 + i * 2.35, 2.5, 3.7] });
		K.base.identity();
		const g = at(x, z);
		solids.round(x, z, 10.8, g - 3, g + 0.6);
		solids.round(x, z, 8.8, g - 3, g + 7.8);
		solids.round(x, z, 7.1, g + 7, g + 15.4);
		solids.box(x, z, 0.45, 2.4, 6, g + 9, g + 15.6, 0, 5.4);
		solids.box(x, z, 0, 14.2, 8.6, g - 3, g + 7.2, 14, 0);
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
	return { house, lamp, fence, taipei, needle, barn, dome, marker, sign, lantern, BX, CY, SP, LA, TUBE, EX, O, V, win };
}
