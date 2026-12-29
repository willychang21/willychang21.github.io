import * as T from 'three';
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

	const taipei = (x, z) => {
		O(x, at(x, z) - 0.4, z, 0.0);
		K.base.scale(new T.Vector3(0.86, 0.86, 0.86));
		const gl = '#2f8f8c',
			tr = '#cfeee0',
			gd = '#e9c46a',
			notch = (a, b, h, y, c, m) => {
				const g = new T.BufferGeometry(),
					P = [],
					U = [],
					ring = (s) => {
						const k = s * 0.84;
						return [
							[-k, s],
							[k, s],
							[k, k],
							[s, k],
							[s, -k],
							[k, -k],
							[k, -s],
							[-k, -s],
							[-k, -k],
							[-s, -k],
							[-s, k],
							[-k, k]
						];
					},
					B = ring(b),
					A = ring(a);
				for (let i = 0; i < 12; i++) {
					const j = (i + 1) % 12,
						L = Math.hypot(B[i][0] - B[j][0], B[i][1] - B[j][1]),
						q = [
							[...B[i], 0, 0],
							[...B[j], L, 0],
							[...A[j], L, h],
							[...B[i], 0, 0],
							[...A[j], L, h],
							[...A[i], 0, h]
						];
					q.forEach(([X, Z, u, v]) => {
						P.push(X, y + v, Z);
						U.push(u, v);
					});
				}
				[
					[A, y + h, 1],
					[B, y, -1]
				].forEach(([R, Y, s]) => {
					for (let i = 1; i < 11; i++)
						(s > 0 ? [0, i, i + 1] : [0, i + 1, i]).forEach((k) => {
							P.push(R[k][0], Y, R[k][1]);
							U.push(0, 0);
						});
				});
				g.setAttribute('position', new T.Float32BufferAttribute(P, 3));
				g.setAttribute('uv', new T.Float32BufferAttribute(U, 2));
				g.computeVertexNormals();
				K.add(g, c, { m });
			};
		notch(11, 11.6, 1.2, -0.6, '#b9afa1', 5);
		notch(9.4, 9.8, 5.2, 0.6, '#dfe9df', 5);
		notch(9.9, 9.9, 0.5, 5.8, tr, 0);
		for (let i = 0; i < 4; i++) {
			const M = K.base.clone();
			K.base.multiply(new T.Matrix4().makeRotationY((i * Math.PI) / 2));
			[-6, -3, 0, 3, 6].forEach((q) =>
				K.add(BX(1.9, 3.4, 0.2), '#3f6f8e', { p: [q, 2.6, 9.7], m: 4 })
					.add(new T.TorusGeometry(0.95, 0.13, 8, 20, Math.PI), tr, { p: [q, 4.3, 9.72] })
					.add(BX(0.34, 4.6, 0.4), tr, { p: [q + 1.5, 2.8, 9.8] })
			);
			K.add(new T.TorusGeometry(1.5, 0.26, 12, 36), gd, { p: [0, 15.2, 6.05], r: [-0.12, 0, 0], k: 1 }).add(BX(1.1, 1.1, 0.3), gd, {
				p: [0, 15.2, 6.05],
				r: [-0.12, 0, 0.785],
				k: 1
			});
			K.base.copy(M);
		}
		notch(5.1, 7.6, 12.6, 6.3, gl, 8);
		notch(5.7, 5.7, 0.55, 18.9, tr, 0);
		for (let i = 0; i < 8; i++) {
			const y = 19.45 + i * 4.05;
			notch(6.05, 4.65, 3.5, y, i % 2 ? '#2b8784' : '#349a95', 8);
			notch(6.45, 6.45, 0.26, y + 3.5, tr, 0);
			notch(5.3, 5.3, 0.3, y + 3.76, '#7fc4b8', 0);
			for (let q = 0; q < 4; q++) {
				const M = K.base.clone();
				K.base.multiply(new T.Matrix4().makeRotationY((q * Math.PI) / 2));
				K.add(new T.TorusGeometry(0.42, 0.12, 8, 20), gd, { p: [0, y + 3.05, 6.1], k: 1 });
				[-1, 1].forEach((s) =>
					K.add(new T.TorusGeometry(0.22, 0.09, 6, 14, 4.4), gd, { p: [s * 0.62, y + 3.2, 6.08], r: [0, 0, s > 0 ? -2.2 : 1], k: 1 })
				);
				K.add(BX(0.62, 3.3, 0.3), tr, { p: [0, y + 1.6, 5.42], r: [0.38, 0, 0] });
				K.base.copy(M);
			}
			[
				[1, 1],
				[1, -1],
				[-1, 1],
				[-1, -1]
			].forEach(([a, b]) => K.add(new T.ConeGeometry(0.3, 1.2, 5), tr, { p: [a * 5.75, y + 4.05, b * 5.75], r: [b * 0.35, 0, -a * 0.35] }));
		}
		const y = 51.85;
		notch(3.3, 4.1, 3.2, y, gl, 8);
		notch(3.7, 3.7, 0.3, y + 3.2, tr, 0);
		notch(2.1, 2.7, 2.6, y + 3.5, '#349a95', 8);
		notch(2.5, 2.5, 0.28, y + 6.1, tr, 0);
		K.add(CY(1.1, 1.5, 2.2, 16), tr, { p: [0, y + 7.4, 0] })
			.add(CY(0.8, 0.8, 0.3, 16), gd, { p: [0, y + 8.6, 0], k: 1 })
			.add(CY(0.3, 0.55, 5, 12), tr, { p: [0, y + 11, 0] })
			.add(CY(0.07, 0.24, 6, 8), '#f4fff9', { p: [0, y + 16.4, 0] })
			.add(SP(0.34, 12, 10), gd, { p: [0, y + 13.6, 0], k: 1 });
		K.base.identity();
		const g = at(x, z);
		// half width, from, to: base, waist, the eight tiers, and the crown
		[[10.1, -3, 5.1], [6.6, 5, 16.6], [5.6, 16, 44.6], [3.6, 44, 52.6], [1.3, 52, 58], [0.6, 57, 60]].forEach(([w, a, b]) => solids.box(x, z, 0, w * 2, w * 2, g + a, g + b));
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
