// The two engineering buildings of the University of Illinois, laid out on their real footprints
// (2/5 of life size across, a little taller) and modelled from photographs.
import * as T from 'three';
import { masonry } from './taiwan.js';

export function engineering(K, at, B, solids, sign) {
	const { BX, CY, TUBE, O } = B,
		{ put, cloth, slab, mix } = masonry(K, B),
		TAU = Math.PI * 2,
		done = () => K.base.identity();
	/** A window of nx × ny panes on a wall facing +z. */
	const panes = (x, y, z, w, h, nx, ny, { frame = '#c9cfd1', glass = '#3f6f8e', sill = null, bar = 0.05, m = 4 } = {}) => {
		K.add(BX(w + 0.14, h + 0.14, 0.1), frame, { p: [x, y, z] }).add(BX(w, h, 0.05), glass, { p: [x, y, z + 0.05], m });
		for (let i = 1; i < nx; i++) K.add(BX(bar, h, 0.06), frame, { p: [x - w / 2 + (w * i) / nx, y, z + 0.08] });
		for (let i = 1; i < ny; i++) K.add(BX(w, bar, 0.06), frame, { p: [x, y - h / 2 + (h * i) / ny, z + 0.08] });
		if (sill) K.add(BX(w + 0.4, 0.16, 0.24), sill, { p: [x, y - h / 2 - 0.14, z + 0.04] }).add(BX(w + 0.4, 0.16, 0.18), sill, { p: [x, y + h / 2 + 0.14, z + 0.02] });
	};
	/** Lays the seams of a tapering roof straight up the slope, whatever its width. */
	const straight = (g) => {
		const P = g.attributes.position, U = g.attributes.uv;
		for (let i = 0; i < P.count; i++) U.setX(i, P.getX(i) + 40);
		return g;
	};
	const beam = (a, b, t, c, k = 0) => {
		const A = new T.Vector3(...a), D = new T.Vector3(...b).sub(A), L = D.length(), g = BX(t, t, L);
		g.applyMatrix4(new T.Matrix4().makeRotationFromQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 0, 1), D.normalize())));
		K.add(g, c, { p: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], k });
	};
	/** A footprint, turned with the building, as [x, z] on the island. */
	const spot = (x, z, ry, a, b) => [x + a * Math.cos(ry) + b * Math.sin(ry), z - a * Math.sin(ry) + b * Math.cos(ry)];

	/**
	 * Grainger Engineering Library: two square ends under steep slate pyramids with a flaring chimney on each,
	 * joined by a middle that curves away from the lawn. Red brick with a lattice of dark bricks on the ends.
	 */
	const grainger = (x, z, ry) => {
		const y = at(x, z) - 0.1,
			BRICK = '#b04a35',
			DARK = '#5f2f2a',
			STONE = '#ddd2bd',
			SLATE = '#5f686e',
			IRON = '#33383c',
			GREEN = '#3f8f86',
			W = 10.2,
			D = 12.6,
			H = 7.6,
			X = 14.6,
			TURN = 0.13;
		O(x, y, z, ry);
		// ── the two ends
		const flank = (w) => {
			// a wall w wide, facing +z at z = 0: arches below, the lattice of dark brick above
			const n = Math.round(w / 3.35), step = w / n, a = step * 0.74;
			const low = (q) => (p) => { p.moveTo(q - a / 2, 0.02).lineTo(q + a / 2, 0.02).lineTo(q + a / 2, 1.55); p.absellipse(q, 1.55, a / 2, 0.55, 0, Math.PI, false); p.lineTo(q - a / 2, 0.02); };
			const at3 = [...Array(n)].map((_, i) => (i - (n - 1) / 2) * step);
			K.add(slab((p) => p.moveTo(-w / 2, 0).lineTo(w / 2, 0).lineTo(w / 2, 2.6).lineTo(-w / 2, 2.6).lineTo(-w / 2, 0), at3.map(low), 0.5), BRICK, { p: [0, 0, -0.25], m: 10 });
			at3.forEach((q) => {
				K.add(BX(a, 2.2, 0.06), '#22282c', { p: [q, 1.1, -0.72] });
				panes(q, 1, -0.64, a - 0.3, 1.7, 5, 2, { frame: '#4a5357', glass: '#4e7f86' });
				K.add(TUBE([...Array(11)].map((_, i) => { const t = (i / 10) * Math.PI; return [q + Math.cos(t) * (a / 2 + 0.06), 1.55 + Math.sin(t) * 0.61, 0.02]; }), 0.07, 14, 6), DARK);
				[-1, 1].forEach((s) => K.add(BX(0.3, 0.34, 0.56), STONE, { p: [q + s * (a / 2 + 0.12), 0.17, -0.24], m: 5 }));
			});
			K.add(BX(w, H - 2.8, 0.5), BRICK, { p: [0, 2.8 + (H - 2.8) / 2, -0.25], m: 11 });
			// a pair of tall windows with a pair of low ones under them, and a small square one each side
			[-0.86, 0.86].forEach((q) => { panes(q, 5.75, 0.02, 1.42, 1.9, 5, 6, { sill: STONE }); panes(q, 3.86, 0.02, 1.42, 0.86, 5, 3, { sill: STONE }); });
			[-1, 1].forEach((s) => panes(s * w * 0.32, 3.84, 0.02, 0.62, 0.86, 2, 3, { sill: STONE }));
		};
		[-1, 1].forEach((s) => put(s * X, 0, 0.6, -s * TURN, () => {
			K.add(BX(W + 0.5, 1.4, D + 0.5), '#b9ad98', { p: [0, -0.62, 0], m: 5 }).add(BX(W - 1, H, D - 1), '#3a2f2c', { p: [0, H / 2 - 0.1, 0] });
			[[0, W, D / 2], [1, D, W / 2], [2, W, D / 2], [3, D, W / 2]].forEach(([i, w, out]) => put(0, 0, 0, (i * Math.PI) / 2, () => put(0, 0, out, 0, () => {
				// the side that the middle joins has only its corners and the round window to show
				if ((s < 0 && i === 1) || (s > 0 && i === 3)) {
					K.add(BX(w, H, 0.5), BRICK, { p: [0, H / 2, -0.25], m: 11 });
					const q = (s < 0 ? -1 : 1) * (D / 2 - 1.15);
					K.add(new T.TorusGeometry(0.5, 0.1, 8, 28), STONE, { p: [q, 5.4, 0.04] }).add(new T.CircleGeometry(0.48, 24), '#3f6f8e', { p: [q, 5.4, 0.05], m: 4 }).add(BX(0.96, 0.05, 0.05), '#c9cfd1', { p: [q, 5.4, 0.08] }).add(BX(0.05, 0.96, 0.05), '#c9cfd1', { p: [q, 5.4, 0.08] });
				} else flank(w);
			})));
			// bands of limestone: over the arches, and a deep cornice in three steps
			[[2.7, 0.24, 0.2], [2.94, 0.1, 0.12], [H - 0.34, 0.14, 0.16], [H - 0.06, 0.42, 0.34], [H + 0.2, 0.16, 0.7]].forEach(([h, t, o]) => K.add(BX(W + o, t, D + o), STONE, { p: [0, h, 0] }));
			// the pyramid, in standing seams of slate grey, with the chimney through its point
			const r = 0.62, h = 4.9, a = W / 2 + 0.45, b = D / 2 + 0.45, y0 = H + 0.28;
			[[0, a, b], [1, b, a], [2, a, b], [3, b, a]].forEach(([i, half, out]) => put(0, 0, 0, (i * Math.PI) / 2, () => K.add(straight(cloth(1, 6, (u, v) => { const q = (u * 2 - 1); return [mix(half, r, v) * q, y0 + h * v ** 1.04, mix(out, r, v)]; }, half * 2, 8)), SLATE, { m: 7 })));
			[[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(([p, q]) => K.add(TUBE([[p * a, y0 + 0.03, q * b], [p * mix(a, r, 0.5), y0 + h * 0.49, q * mix(b, r, 0.5)], [p * r, y0 + h, q * r]], 0.08, 6, 6), '#4d555b'));
			K.add(BX(1.55, 3.4, 1.55), BRICK, { p: [0, y0 + h + 0.2, 0], m: 10 });
			[[1.7, 0.2, 1.74], [1.9, 0.26, 1.98], [2.16, 0.34, 2.24], [2.46, 0.2, 2.06]].forEach(([up, t, w]) => K.add(BX(w, t, w), up > 2.4 ? '#8d3d2d' : BRICK, { p: [0, y0 + h + up, 0], m: 10 }));
			K.add(BX(1.62, 0.12, 1.62), STONE, { p: [0, y0 + h + 0.7, 0] }).add(BX(1.2, 0.1, 1.2), '#2a2422', { p: [0, y0 + h + 2.6, 0] });
			// the great half-round window in the roof, under a dark hood
			[[0, b], [2, b], ...(s < 0 ? [[3, a]] : [[1, a]])].forEach(([i, out]) => put(0, 0, 0, (i * Math.PI) / 2, () => {
				const R = 1.72, zf = out - 0.5;
				K.add(CY(R, R, 3, 36, false), SLATE, { p: [0, y0 + 0.05, zf - 1.5], r: [Math.PI / 2, 0, 0], m: 7 });
				K.add(new T.TorusGeometry(R, 0.15, 8, 32, Math.PI), IRON, { p: [0, y0 + 0.05, zf + 0.02] }).add(new T.CircleGeometry(R - 0.1, 32, 0, Math.PI), '#5b8ea6', { p: [0, y0 + 0.05, zf + 0.03], m: 4 }).add(new T.TorusGeometry(R - 0.22, 0.06, 6, 28, Math.PI), '#dfe4e4', { p: [0, y0 + 0.05, zf + 0.06] });
				for (let k = -3; k < 4; k++) { const q = k * 0.4, t = Math.sqrt((R - 0.24) ** 2 - q * q); K.add(BX(0.05, t, 0.05), '#dfe4e4', { p: [q, y0 + 0.05 + t / 2, zf + 0.06] }); }
				[0.45, 0.9, 1.25].forEach((t) => K.add(BX(2 * Math.sqrt((R - 0.24) ** 2 - t * t), 0.05, 0.05), '#dfe4e4', { p: [0, y0 + 0.05 + t, zf + 0.06] }));
				K.add(BX(2 * R + 0.2, 0.14, 0.3), STONE, { p: [0, y0 + 0.04, zf + 0.04] });
			}));
		}));
		// ── the middle: hollow towards the lawn, round at the back
		const R = 30, half = 0.36, n = 20, h2 = 6.4, deep = 10.4, zc = R + 1;
		const arc = (t, r) => [Math.sin(t) * r, zc - Math.cos(t) * r];
		const bend = (r, y0, y1, c, m, k = 1) => K.add(cloth(40, 1, (u, v) => { const [p, q] = arc((k > 0 ? u : 1 - u) * 2 * half - half, r); return [p, mix(y0, y1, v), q]; }, 2 * half * r, y1 - y0).toNonIndexed(), c, { m });
		// (the front faces the centre of the curve)
		bend(R, -1, h2, BRICK, 10);
		bend(R + deep, -1, h2, BRICK, 10, -1);
		[[0.1, 0.5, 0.1], [2.55, 0.26, 0.1], [h2 - 0.4, 0.14, 0.08], [h2 - 0.1, 0.4, 0.22], [h2 + 0.16, 0.14, 0.4]].forEach(([hh, t, o]) => { for (let i = 0; i < n; i++) { const a = ((i + 0.5) / n) * 2 * half - half; [[R - o, 1], [R + deep + o, -1]].forEach(([r]) => { const [p, q] = arc(a, r + (r > R + 1 ? -0.2 : 0.2)); K.add(BX((2 * half * r) / n + 0.06, t, 0.4), STONE, { p: [p, hh, q], r: [0, -a, 0] }); }); } });
		// the roof falls both ways from a curving ridge
		const ridge = 3.5, sk = (v) => h2 + 0.25 + ridge * (v < 0.5 ? v * 2 : 2 - v * 2);
		K.add(cloth(48, 2, (u, v) => { const [p, q] = arc(u * 2 * half - half, mix(R - 0.3, R + deep + 0.3, v)); return [p, sk(v), q]; }, 2 * half * R, 12), SLATE, { m: 7 });
		K.add(TUBE([...Array(17)].map((_, i) => { const [p, q] = arc((i / 16) * 2 * half - half, R + deep / 2); return [p, h2 + 0.27 + ridge, q]; }), 0.1, 32, 6), '#4d555b');
		// the strip of green glass low on the front slope
		for (let i = 0; i < 14; i++) {
			const a = ((i + 0.5) / 14 - 0.5) * 2 * 0.25, f = (r, up) => { const [p, q] = arc(a, r); return [p, sk((r - R + 0.3) / (deep + 0.6)) + up, q]; }, lo = f(R + 0.5, 0.1), hi = f(R + 1.5, 0.1), c = [0, 1, 2].map((e) => (lo[e] + hi[e]) / 2), tilt = Math.atan2(hi[1] - lo[1], 1);
			put(c[0], c[1], c[2], -a, () => K.add(BX(1.04, 0.1, 1.24), '#dfe4e4', { r: [tilt, 0, 0] }).add(BX(0.92, 0.12, 1.12), GREEN, { r: [tilt, 0, 0], m: 4 }));
		}
		// windows: five tall pairs with green ones below, and a small square one between
		const along = (a, back, f) => { const [p, q] = arc(a, back ? R + deep : R); put(p, 0, q, back ? Math.PI - a : -a, f); };
		[-2, -1, 0, 1, 2].forEach((i) => {
			const a = i * 0.128;
			[0, 1].forEach((back) => along(a, back, () => [-0.62, 0.62].forEach((q) => {
				panes(q, 4.55, 0.02, 1.02, 2.7, 4, 7, { sill: STONE });
				if (i || back) panes(q, 1.62, 0.02, 1.02, 0.95, 3, 2, { frame: '#dfe4e4', glass: GREEN, sill: STONE });
			})));
			if (i < 2) [0, 1].forEach((back) => along(a + 0.064, back, () => panes(0, 3.6, 0.02, 0.5, 0.78, 2, 2, { sill: STONE })));
		});
		// the porch: a half circle of white columns with a balustrade on top
		along(0, 0, () => {
			K.add(CY(2.5, 2.6, 0.3, 36), '#d8d0c0', { p: [0, 0.1, 0], m: 5 }).add(CY(2.9, 3, 0.24, 36), '#cfc6b5', { p: [0, 0, 0], m: 5 });
			K.add(CY(2.3, 2.3, 0.46, 36), '#f6f1e6', { p: [0, 2.72, 0] }).add(CY(2.46, 2.46, 0.14, 36), '#fffdf6', { p: [0, 3, 0] }).add(CY(2.46, 2.36, 0.1, 36), '#fffdf6', { p: [0, 2.5, 0] });
			for (let i = 0; i < 7; i++) { const a = (i / 6 - 0.5) * Math.PI * 0.94; K.add(CY(0.15, 0.18, 2.2, 14), '#fffdf6', { p: [Math.sin(a) * 2.08, 1.36, Math.cos(a) * 2.08] }).add(CY(0.24, 0.2, 0.14, 14), '#fffdf6', { p: [Math.sin(a) * 2.08, 2.4, Math.cos(a) * 2.08] }).add(CY(0.24, 0.26, 0.14, 14), '#fffdf6', { p: [Math.sin(a) * 2.08, 0.3, Math.cos(a) * 2.08] }); }
			for (let i = 0; i < 25; i++) { const a = (i / 24 - 0.5) * Math.PI; K.add(CY(i % 6 ? 0.045 : 0.1, i % 6 ? 0.06 : 0.1, 0.5, 8), '#fffdf6', { p: [Math.sin(a) * 2.2, 3.3, Math.cos(a) * 2.2] }); }
			K.add(new T.TorusGeometry(2.2, 0.07, 6, 36, Math.PI), '#fffdf6', { p: [0, 3.58, 0], r: [Math.PI / 2, 0, 0] });
			[-0.72, 0.72].forEach((q) => panes(q, 1.28, 0.04, 1.2, 2.1, 2, 1, { frame: '#f6f1e6', glass: '#2f4d57' }));
			[-0.2, 0.2].forEach((q) => K.add(BX(0.05, 0.7, 0.08), '#d9b36a', { p: [q, 1.2, 0.14], k: 1 }));
		});
		// ── the lawn: a rusted steel sculpture, globe lamps, a bench, and the library's name on a low wall
		const RUST = '#7a4a36';
		put(12.5, 0, 11.6, -0.5, () => {
			const loop = TUBE([[-1.5, 0, 0.3], [-1.25, 1.3, 0.2], [-0.35, 2.6, 0], [0.5, 3.5, -0.1], [0.2, 4.3, 0], [-0.75, 4.35, 0.1], [-1, 3.5, 0.15], [-0.2, 2.5, 0], [0.8, 1.4, -0.1], [1.35, 0, -0.1]], 0.36, 70, 6);
			K.add(loop, RUST).add(TUBE([[0.7, 0, 0.9], [0.45, 1, 0.7], [-0.2, 1.7, 0.35], [-0.5, 2.3, 0.2]], 0.32, 24, 6), '#6c4031').add(BX(4, 0.24, 2.6), '#b9ad98', { p: [0, 0, 0.3], m: 5 });
		});
		put(-8.4, 0, 10.2, 0.25, () => {
			K.add(BX(5.8, 1.15, 0.6), BRICK, { p: [0, 0.4, 0], m: 10 }).add(BX(6.1, 0.18, 0.8), STONE, { p: [0, 1.05, 0] }).add(BX(5.2, 0.56, 0.06), STONE, { p: [0, 0.56, 0.31] });
			sign('grainger', 5, 0.5, [0, 0.56, 0.35]);
		});
		put(-2.6, 0, 9.2, 0.1, () => K.add(BX(2.2, 0.16, 0.6), '#c4bba9', { p: [0, 0.5, 0], m: 5 }).add(BX(0.3, 0.5, 0.5), '#b1a793', { p: [-0.7, 0.2, 0], m: 5 }).add(BX(0.3, 0.5, 0.5), '#b1a793', { p: [0.7, 0.2, 0], m: 5 }));
		done();
		// ── what is solid
		[-1, 1].forEach((s) => {
			const [cx, cz] = spot(x, z, ry, s * X, 0.6), r = ry - s * TURN;
			solids.box(cx, cz, r, W + 0.3, D + 0.3, y - 3, y + H + 0.3);
			[[0.72, 0.3, 1.7], [0.44, 1.6, 3.2], [0.18, 3, 7.8]].forEach(([k, lo, hi]) => solids.box(cx, cz, r, W * k + 1, D * k + 1, y + H + lo - 0.4, y + H + hi));
			solids.box(cx, cz, r, 3.5, D, y + H, y + H + 1.9);
		});
		for (let i = 0; i < 7; i++) {
			const a = ((i + 0.5) / 7) * 2 * half - half;
			[[0, deep, -3, h2 + 0.4], [2.6, deep - 5.2, h2, h2 + 2], [4, deep - 8, h2, h2 + 3.7]].forEach(([o, d, lo, hi]) => {
				const [p, q] = arc(a, R + o + d / 2), [cx, cz] = spot(x, z, ry, p, q);
				solids.box(cx, cz, ry - a, (2 * half * (R + deep)) / 7 + 0.1, d, y + lo, y + hi);
			});
		}
		{ const [p, q] = arc(0, R), [cx, cz] = spot(x, z, ry, p, q); solids.round(cx, cz, 2.5, y - 2, y + 3.7); }
		{ const [cx, cz] = spot(x, z, ry, 12.5, 11.8); solids.round(cx, cz, 1.9, y - 2, y + 4.8); }
		{ const [cx, cz] = spot(x, z, ry, -8.4, 10.2); solids.box(cx, cz, ry + 0.25, 6.1, 0.9, y - 2, y + 1.15); }
		{ const [cx, cz] = spot(x, z, ry, -2.6, 9.2); solids.box(cx, cz, ry + 0.1, 2.2, 0.6, y - 2, y + 0.58); }
	};

	/**
	 * Siebel Center for Computer Science: two wings round a lawn. Towards the lawn it is all glass, with a drum of
	 * green copper and a dark blade of roof over each pale stone end; towards the campus it is brick, limestone and slate.
	 */
	const siebel = (x, z, ry) => {
		const y = at(x, z) - 0.1,
			BRICK = '#9c3f34',
			STONE = '#d8ceb6',
			GLASS = '#3d7f86',
			STEEL = '#cfd6d6',
			SLATE = '#5c6c80',
			DARK = '#262b30',
			COPPER = '#8fdcbd',
			F = 2.9;
		O(x, y, z, ry);
		const wall = (w, h, d, p, c, m) => K.add(BX(w, h, d), c, { p, m });
		/** Curtain wall w × h facing +z: panes, floor bands and long steel sunshades. */
		const curtain = (w, h, z0, { base = 0, shade = 1, floors = Math.round(h / F) } = {}) => {
			K.add(BX(w, h, 0.12), GLASS, { p: [0, base + h / 2, z0], m: 4 });
			const nx = Math.max(2, Math.round(w / 1.15));
			for (let i = 0; i <= nx; i++) K.add(BX(0.05, h, 0.1), STEEL, { p: [-w / 2 + (w * i) / nx, base + h / 2, z0 + 0.08] });
			for (let f = 0; f <= floors; f++) {
				const q = base + (h * f) / floors;
				K.add(BX(w + 0.1, 0.16, 0.2), STEEL, { p: [0, q, z0 + 0.1] });
				if (f < floors) {
					K.add(BX(w, 0.42, 0.06), '#8cc4b8', { p: [0, q + 0.3, z0 + 0.08], m: 4 });
					[0.36, 0.52, 0.68, 0.84].forEach((t) => K.add(BX(w, 0.035, 0.08), STEEL, { p: [0, q + (h / floors) * t, z0 + 0.09] }));
					if (shade) K.add(BX(w + 0.3, 0.05, 0.36), '#e9eeee', { p: [0, q + (h / floors) * 0.93, z0 + 0.28] });
				}
			}
		};
		/** Pale stone in big panels, with its joints. */
		const slabs = (w, h, d, p) => {
			wall(w, h, d, p, STONE, 1);
			for (let q = 0.9; q < h; q += 0.9) K.add(BX(w + 0.02, 0.035, d + 0.02), '#b7ab90', { p: [p[0], p[1] - h / 2 + q, p[2]] });
		};
		/** A pitched roof of blue-grey metal, its ridge along x, reaching out past the walls. */
		const pitched = (w, d, h, y0, over = 0.9) => [0, 1].forEach((i) => put(0, 0, 0, i * Math.PI, () => {
			const run = d / 2 + over, t = Math.atan2(h, run), L = Math.hypot(h, run);
			K.add(BX(w, 0.16, L), SLATE, { p: [0, y0 + h / 2, run / 2], r: [t, 0, 0], m: 7 }).add(BX(w + 0.1, 0.2, 0.14), DARK, { p: [0, y0 - 0.02, run] });
			for (let q = -w / 2 + 0.4; q < w / 2; q += 0.9) K.add(BX(0.06, 0.1, over), '#8f979c', { p: [q, y0 + 0.12, d / 2 + over / 2], r: [t, 0, 0] });
		}));
		/** Brick, floor by floor, with punched windows in stone frames: the side towards the campus. */
		const old = (w, z0, floors, n) => {
			for (let f = 0; f < floors; f++) for (let i = 0; i < n; i++) panes((i - (n - 1) / 2) * (w / n), 3.1 + F * f + 1.5, z0, 1.1, 1.35, 2, 2, { frame: '#dfe4e0', glass: '#4f8a92', sill: STONE });
			K.add(BX(w, 0.2, 0.24), STONE, { p: [0, 3.1, z0] }).add(BX(w, 0.16, 0.2), STONE, { p: [0, 3.1 + F * floors - 0.05, z0] });
			for (let i = 0; i < n; i++) panes((i - (n - 1) / 2) * (w / n), 1.6, z0, 0.6, 1.5, 1, 2, { frame: '#b7ab90', glass: '#4f8a92' });
		};
		/** The dark blade over a stone end: thin, tilted up and out, on a strip of glass. */
		const blade = (w, d, y0, out) => {
			K.add(BX(w - 0.5, 1.2, d - 0.8), GLASS, { p: [0, y0 + 0.6, 0], m: 4 });
			for (let i = 0; i < 5; i++) K.add(BX(0.09, 1.7, 0.09), STEEL, { p: [(i / 4 - 0.5) * (w - 0.6), y0 + 0.8, d / 2 - 0.36] }).add(BX(0.09, 1.7, 0.09), STEEL, { p: [(i / 4 - 0.5) * (w - 0.6), y0 + 0.8, -d / 2 + 0.36] });
			const L = w + 3.4;
			K.add(BX(L, 0.3, d + 2), DARK, { p: [(out * 3.4) / 2, y0 + 1.72, 0], r: [0, 0, out * 0.15] }).add(BX(L - 0.8, 0.05, d + 1.4), '#4a4038', { p: [(out * 3.4) / 2, y0 + 1.53, 0], r: [0, 0, out * 0.15], m: 7 });
		};

		// ── the back: a long bar and a west wing of brick on limestone, under slate
		const long = 29, bar = 7.2;
		put(-2, 0, -8, 0, () => {
			wall(long, 3.1, bar + 0.2, [0, 1.5, 0], STONE, 5);
			wall(long, F * 3, bar, [0, 3.1 + F * 1.5, 0], BRICK, 10);
			wall(long, 1.5, bar - 0.4, [0, 3.1 + F * 3 + 0.7, 0], GLASS, 8);
			put(0, 0, 0, Math.PI, () => {
				old(long, bar / 2 + 0.03, 3, 11);
				// the door on the campus side, in a tall slot of glass under a flat canopy
				put(3, 0, bar / 2 + 0.05, 0, () => { K.add(BX(4.4, F * 4 - 0.6, 0.5), '#e6e0d0', { p: [0, F * 2 - 0.3, 0] }); curtain(3.8, F * 4 - 1.1, 0.3, { shade: 0 }); K.add(BX(5.6, 0.18, 2.6), DARK, { p: [0, 3.05, 1.5] }); [-2.4, 2.4].forEach((q) => K.add(CY(0.09, 0.09, 3, 10), STEEL, { p: [q, 1.5, 2.6], k: 1 })); K.add(BX(2, 2.2, 0.1), '#22333a', { p: [0, 1.2, 0.42], m: 4 }).add(BX(0.06, 2.2, 0.14), STEEL, { p: [0, 1.2, 0.44] }); });
			});
			put(0, 0, 0, -Math.PI / 2, () => old(bar, long / 2 + 0.03, 3, 2));
			pitched(long + 1.4, bar, 2.3, 3.1 + F * 3 + 1.5);
			// the gables: brick to the point
			[-1, 1].forEach((s) => K.add(slab((p) => p.moveTo(-bar / 2, 0).lineTo(bar / 2, 0).lineTo(0, 1.8).lineTo(-bar / 2, 0), [], 0.3), STONE, { p: [s * (long / 2 - 0.2), 3.1 + F * 3 + 1.4, 0], r: [0, Math.PI / 2, 0] }));
			// towards the lawn the elbow is glass from the ground to the eaves
			put(4.2, 0, bar / 2 + 0.05, 0, () => curtain(18.4, F * 4 + 0.3, 0.05));
		});
		put(15.2, 0, -1, Math.PI / 2, () => {
			// (along x here is towards the campus; +z is the outer side, -z the lawn)
			const L = 14.4, w = 7.4;
			put(0, 0, 0, 0, () => {
				wall(L, 3.1, w + 0.2, [-1, 1.5, 0], STONE, 5);
				wall(L, F * 2, w, [-1, 3.1 + F, 0], BRICK, 10);
				wall(L, F, w - 0.2, [-1, 3.1 + F * 2.5, 0], GLASS, 8);
				put(-1, 0, 0, 0, () => {
					old(L, w / 2 + 0.03, 2, 6);
					put(0, 0, 0, Math.PI, () => old(L, w / 2 + 0.03, 2, 6));
					pitched(L + 1, w, 2.2, 3.1 + F * 3);
					for (let i = 0; i < 12; i++) [-1, 1].forEach((s) => K.add(BX(0.06, 0.06, 1), '#e9eeee', { p: [(i / 11 - 0.5) * L, 3.1 + F * 2.86, s * (w / 2 + 0.5)] }));
				});
			});
			// its end: a glass bay that steps out over the lawn, then the pale stone tower and its blade
			put(-11.1, 0, 0, 0, () => {
				const h = F * 4 + 0.6;
				wall(6.4, 1.9, 8, [0, 0.9, -0.3], STONE, 5);
				wall(6.2, h - 1.8, 7.4, [0, 1.8 + (h - 1.8) / 2, 0], '#cfd9d4', 1);
				put(0, 0, 0, Math.PI, () => curtain(6.2, h - 1.9, 4.5, { base: 1.9 }));
				wall(6.2, h - 1.9, 0.8, [0, 1.9 + (h - 1.9) / 2, -4.05], '#cfe3dc', 0);
				put(0, 0, 0, 0, () => curtain(6.2, h - 1.9, 3.75, { base: 1.9 }));
				slabs(2.5, h + 0.2, 8.6, [-4.2, h / 2, -0.2]);
				put(-2.2, 0, -0.2, 0, () => blade(6.6, 7.6, h + 0.1, -1));
			});
		});

		// ── the drum of green copper, higher than all the roofs, with slits of window
		put(-3.2, 0, -2.6, 0, () => {
			const R = 4, h = F * 5 + 1.6;
			K.add(CY(R, R, h, 56), COPPER, { p: [0, h / 2, 0], m: 7 }).add(CY(R + 0.12, R + 0.12, 0.26, 56), '#6fbf9f', { p: [0, h, 0] }).add(CY(R - 0.3, R - 0.3, 0.1, 40), '#6d7a78', { p: [0, h + 0.1, 0] });
			for (let i = 0; i < 48; i++) { const a = (i / 48) * TAU; K.add(BX(0.05, h, 0.1), '#a9ecd0', { p: [Math.sin(a) * R, h / 2, Math.cos(a) * R], r: [0, a, 0] }); }
			[[-0.5, 12.6, 1.8], [-0.2, 10.2, 1.4], [0.15, 13.4, 2.2], [0.5, 11.2, 1.6], [0.8, 14, 1.4], [2.6, 12, 1.8], [3.2, 13.6, 2], [3.8, 11, 1.4]].forEach(([a, up, t]) => K.add(BX(0.34, t, 0.12), '#2b4a50', { p: [Math.sin(a) * (R + 0.03), up, Math.cos(a) * (R + 0.03)], r: [0, a, 0], m: 4 }));
		});

		// ── the east wing, turned towards the lawn: three glass bays, each a step behind the last
		put(-10.2, 0, 3.2, 0.46, () => {
			const h = F * 4 + 0.6;
			wall(15.6, h - 1, 6, [0.6, (h - 1) / 2, -2.4], '#cfd9d4', 1);
			put(0.6, 0, -1.6, Math.PI, () => { K.add(BX(15.7, F * 3, 0.1), BRICK, { p: [0, 3.1 + F * 1.5, 3.8], m: 10 }).add(BX(15.7, 3.1, 0.16), STONE, { p: [0, 1.5, 3.8], m: 5 }); old(15.4, 3.86, 3, 6); });
			[[-3.7, 3.2], [0.9, 2.4], [5.5, 1.6]].forEach(([q, zf], i) => put(q, 0, 0, 0, () => {
				const w = i === 2 ? 5 : 4.3;
				K.add(BX(w, h - 3.4, zf + 2), '#bfd8d0', { p: [0, 3.4 + (h - 3.4) / 2, zf / 2 - 1.1] });
				curtain(w, h - 3.2, zf, { base: 3.4 });
				// the clear side of each bay, and the frame that stands above it
				put(w / 2, 0, zf - 1, Math.PI / 2, () => curtain(1.8, h - 3.2, 0.02, { base: 3.4, shade: 0 }));
				K.add(BX(w, 0.09, 0.09), STEEL, { p: [0, h + 0.75, zf + 0.06] });
				for (let k = 0; k < 5; k++) K.add(BX(0.07, 0.6, 0.07), STEEL, { p: [(k / 4 - 0.5) * w, h + 0.45, zf + 0.06] });
			}));
			slabs(3, h + 0.2, 9, [-7.5, h / 2, -1]);
			put(-5.2, 0, -1.4, 0, () => blade(7.4, 7, h + 0.1, -1));
			K.add(BX(9, 0.2, 7), '#7b8688', { p: [4, h - 0.9, -1.8] });
			// the brick terrace in front of the glass, its stairs, and the steel frame on top
			const TZ = 5.6;
			wall(8.4, 3.3, 5.2, [3.6, 1.6, TZ - 0.6], BRICK, 10);
			K.add(BX(8.6, 0.16, 5.4), STONE, { p: [3.6, 3.3, TZ - 0.6] });
			for (let i = 0; i < 9; i++) wall(0.62, 3.3 - i * 0.36, 1.3, [8.1 + i * 0.6, (3.3 - i * 0.36) / 2 - 0.05, TZ + 1.2], i % 2 ? '#d8d2c4' : '#cbc4b4', 5);
			K.add(slab((p) => p.moveTo(7.8, 0).lineTo(13.4, 0).lineTo(13.4, 0.5).lineTo(7.8, 3.9).lineTo(7.8, 0), [], 0.24), BRICK, { p: [0, 0, TZ + 2], m: 10 });
			for (let i = 0; i < 4; i++) { const q = 0.4 + i * 1.9; K.add(BX(0.3, 2.3, 0.3), '#aeb9ba', { p: [q, 4.5, TZ + 1.4] }).add(BX(0.24, 2.3, 0.24), '#aeb9ba', { p: [q, 4.5, TZ - 1.4] }); beam([q, 5.4, TZ + 2.2], [q, 5.75, TZ - 2.4], 0.16, STEEL); }
			for (let i = 0; i < 9; i++) beam([-0.6, 5.62 + i * 0.045, TZ + 2 - i * 0.5], [7.8, 5.62 + i * 0.045, TZ + 2 - i * 0.5], 0.1, STEEL);
			// the way in: dark doors under a deep frame of steel, with struts fanning out over them
			put(-4.2, 0, 3.2, 0, () => {
				K.add(BX(7, 3.3, 0.5), BRICK, { p: [0, 1.6, 0], m: 10 }).add(BX(4, 2.5, 0.14), '#1d2326', { p: [0, 1.25, 0.26] });
				for (let i = 0; i < 4; i++) panes(-1.44 + i * 0.96, 1.2, 0.32, 0.78, 2.1, 1, 3, { frame: '#39464b', glass: '#36555c' });
				for (let i = 0; i < 6; i++) { const q = 0.7 + i * 1.05; beam([-3.5, 3.45, q], [3.5, 3.45, q], 0.2, STEEL); [-3.4, 3.4].forEach((s) => K.add(BX(0.24, 3.5, 0.24), '#b3bebf', { p: [s, 1.7, q] })); }
				[-3.4, 3.4].forEach((s) => beam([s, 3.62, 0.2], [s, 3.62, 6.2], 0.22, STEEL));
				[-2, -1, 0, 1, 2].forEach((i) => beam([i * 0.42, 2.5, 0.5], [i * 1.05, 3.36, 3.2], 0.13, DARK));
				// bands of brick and concrete in the paving
				for (let i = 0; i < 9; i++) K.add(BX(6.2, 0.14, 0.92), i % 2 ? '#9a5a4c' : '#cfc7b8', { p: [0, 0.05, 1 + i * 0.92], m: 5 });
				// racks of bicycles
				for (let i = 0; i < 6; i++) K.add(new T.TorusGeometry(0.42, 0.04, 6, 16, Math.PI), '#23282c', { p: [-4.6, 0.02, 1.4 + i * 0.7], r: [0, Math.PI / 2, 0] });
			});
		});
		// the lower glass wing at the foot of the drum, with a room of lamps inside
		put(2.6, 0, 0.2, 0.2, () => {
			K.add(BX(8.6, F * 2.6, 5), '#27454b', { p: [0, F * 1.3, -1] });
			curtain(8.8, F * 2.6, 1.6, { floors: 3 });
			put(4.4, 0, -1, Math.PI / 2, () => curtain(5.2, F * 2.6, 0.05, { floors: 3 }));
			K.add(BX(9.2, 0.2, 5.8), STEEL, { p: [0, F * 2.6 + 0.12, -1] });
			for (let i = 0; i < 6; i++) K.add(CY(0.07, 0.07, 0.4, 8), '#ffd98a', { p: [-3.4 + i * 1.35, F * 1.7 + (i % 2) * 0.4, 1.72], m: 6 });
			// the red steel tree that holds up the glass roof of the hall
			K.add(BX(8.6, 0.06, 5), '#a9d7d2', { p: [0, F * 2.6 + 0.3, -1], m: 8 });
		});
		// the name on a low wall by the lawn
		put(4.4, 0, 12.4, -0.12, () => {
			K.add(BX(7.4, 1.1, 0.5), STONE, { p: [0, 0.4, 0], m: 5 }).add(BX(7.6, 0.14, 0.66), '#b7ab90', { p: [0, 1, 0] });
			sign('siebel', 6.8, 0.68, [0, 0.52, 0.27]);
		});
		done();
		// ── what is solid
		const box = (a, b, turn, w, d, lo, hi) => { const [cx, cz] = spot(x, z, ry, a, b); solids.box(cx, cz, ry + turn, w, d, y + lo, y + hi); };
		const H4 = F * 4 + 0.6;
		box(-2, -8, 0, long + 0.4, bar + 0.6, -3, 3.1 + F * 3 + 1.7);
		box(-2, -8, 0, long + 1, 4.4, 10, 3.1 + F * 3 + 2.9);
		box(-2, -8, 0, long + 1, 1.6, 10, 3.1 + F * 3 + 3.9);
		box(-5, -12.8, 0, 5.6, 2.6, -3, 3.2);
		box(15.2, 0, 0, 7.8, 15, -3, 3.1 + F * 3 + 0.4);
		box(15.2, 0, 0, 4.2, 15, 10, 3.1 + F * 3 + 1.5);
		box(15.2, 0, 0, 1.6, 15, 10, 3.1 + F * 3 + 2.4);
		box(14.9, 11.6, 0, 9.4, 10, -3, H4 + 0.4);
		box(15, 14.2, 0, 9.8, 11, H4 + 0.6, H4 + 2.9);
		{ const [cx, cz] = spot(x, z, ry, -3.2, -2.6); solids.round(cx, cz, 4.2, y - 3, y + F * 5 + 1.8); }
		const c = Math.cos(0.46), s = Math.sin(0.46), east = (a, b, w, d, lo, hi) => box(-10.2 + a * c + b * s, 3.2 - a * s + b * c, 0.46, w, d, lo, hi);
		east(-0.4, -1.4, 17.4, 8.6, -3, H4 + 0.4);
		east(-0.2, 1.6, 11.4, 3.2, 3, H4 + 0.8);
		east(-7, -1.4, 11.4, 9.2, H4 + 0.6, H4 + 3.1);
		east(3.6, 4.9, 8.6, 5.5, -3, 3.4);
		east(3.5, 5.6, 8.6, 4.8, 5.2, 6);
		east(10.4, 6.8, 5.4, 1.6, -3, 1.6);
		east(-4.2, 3.2, 7.2, 1, -3, 3.8);
		east(-4.2, 6.4, 7.2, 6.6, 3.2, 3.8);
		[-1, 1].forEach((e) => east(-4.2 + e * 3.4, 6.5, 0.4, 5.8, -3, 3.8));
		box(2.6, -0.6, 0.2, 9.2, 5.4, -3, F * 2.6 + 0.4);
		box(4.4, 12.4, -0.12, 7.6, 0.7, -3, 1.1);
	};
	return { grainger, siebel };
}
