// The two engineering buildings of the University of Illinois, laid out on their real footprints
// (2/5 of life size across, a little taller) and modelled from photographs.
import * as T from 'three';
import { masonry } from './taiwan.js';

export function engineering(K, at, B, solids, sign) {
	const { BX, CY, SP, EX, TUBE, O } = B,
		{ put, cloth, slab, mix } = masonry(K, B),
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
			SLATE = '#6f8d98',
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
		// the side to Springfield Avenue is another wall altogether; e is 1 where the middle joins on its left
		const north = (w, e) => {
			const arcs = [[-2.1 * e, 3.3], [2.1 * e, 3.5]].map(([q, a]) => (p) => { p.moveTo(q - a / 2, 0.02).lineTo(q + a / 2, 0.02).lineTo(q + a / 2, 1.5); p.absellipse(q, 1.5, a / 2, 0.6, 0, Math.PI, false); p.lineTo(q - a / 2, 0.02); });
			K.add(slab((p) => p.moveTo(-w / 2, 0).lineTo(w / 2, 0).lineTo(w / 2, 2.6).lineTo(-w / 2, 2.6).lineTo(-w / 2, 0), arcs, 0.5), BRICK, { p: [0, 0, -0.25], m: 10 }).add(BX(w, H - 2.6, 0.5), BRICK, { p: [0, 2.6 + (H - 2.6) / 2, -0.25], m: 10 });
			K.add(BX(w - 0.6, 2.3, 0.06), '#22282c', { p: [0, 1.15, -0.6] });
			[[-2.1 * e, 3.3], [2.1 * e, 3.5]].forEach(([q, a]) => K.add(TUBE([...Array(11)].map((_, i) => { const t = (i / 10) * Math.PI; return [q + Math.cos(t) * (a / 2 + 0.06), 1.5 + Math.sin(t) * 0.66, 0.02]; }), 0.07, 14, 6), DARK));
			// one arch holds a wide window, the other a way in with doors of wood
			panes(-2.1 * e, 1.25, -0.3, 3.2, 1.6, 9, 4, { frame: '#dfe4e4' });
			K.add(BX(3.2, 0.5, 0.3), BRICK, { p: [-2.1 * e, 0.2, -0.25], m: 10 });
			[-0.95, -0.32, 0.32, 0.95].forEach((q) => K.add(BX(0.58, 1.7, 0.08), '#a8763f', { p: [2.1 * e + q, 0.95, -0.52], m: 2 }).add(BX(0.36, 1.1, 0.1), '#33474d', { p: [2.1 * e + q, 1.1, -0.51], m: 4 }));
			panes(-3.4 * e, 5.7, 0.02, 0.62, 1.9, 2, 5, { sill: STONE });
			panes(-3.4 * e, 3.75, 0.02, 0.62, 0.86, 2, 3, { sill: STONE });
			[0.2, 2.5].forEach((q) => { panes(q * e, 5.75, 0.02, 1.7, 2.1, 5, 6, { sill: STONE }); panes(q * e, 3.75, 0.02, 1.9, 0.9, 5, 3, { sill: STONE }); });
		};
		[-1, 1].forEach((s) => put(s * X, 0, 0.6, -s * TURN, () => {
			K.add(BX(W + 0.5, 1.4, D + 0.5), '#b9ad98', { p: [0, -0.62, 0], m: 5 }).add(BX(W - 1, H, D - 1), '#3a2f2c', { p: [0, H / 2 - 0.1, 0] });
			[[0, W, D / 2], [1, D, W / 2], [2, W, D / 2], [3, D, W / 2]].forEach(([i, w, out]) => put(0, 0, 0, (i * Math.PI) / 2, () => put(0, 0, out, 0, () => {
				// the side that the middle joins has only its corners and the round window to show
				if ((s < 0 && i === 1) || (s > 0 && i === 3)) {
					K.add(BX(w, H, 0.5), BRICK, { p: [0, H / 2, -0.25], m: 11 });
					const q = (s < 0 ? -1 : 1) * (D / 2 - 1.15);
					K.add(new T.TorusGeometry(0.5, 0.1, 8, 28), STONE, { p: [q, 5.4, 0.04] }).add(new T.CircleGeometry(0.48, 24), '#3f6f8e', { p: [q, 5.4, 0.05], m: 4 }).add(BX(0.96, 0.05, 0.05), '#c9cfd1', { p: [q, 5.4, 0.08] }).add(BX(0.05, 0.96, 0.05), '#c9cfd1', { p: [q, 5.4, 0.08] });
				} else if (i === 2) north(w, s < 0 ? 1 : -1);
				else flank(w);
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
			// the great half-round window in the roof towards the lawn, under a dark hood
			[[0, b]].forEach(([i, out]) => put(0, 0, 0, (i * Math.PI) / 2, () => {
				const R = 1.72, zf = out - 0.5;
				K.add(CY(R, R, 3, 36, false), SLATE, { p: [0, y0 + 0.05, zf - 1.5], r: [Math.PI / 2, 0, 0], m: 7 });
				K.add(new T.TorusGeometry(R, 0.15, 8, 32, Math.PI), IRON, { p: [0, y0 + 0.05, zf + 0.02] }).add(new T.CircleGeometry(R - 0.1, 32, 0, Math.PI), '#5b8ea6', { p: [0, y0 + 0.05, zf + 0.03], m: 4 }).add(new T.TorusGeometry(R - 0.22, 0.06, 6, 28, Math.PI), '#dfe4e4', { p: [0, y0 + 0.05, zf + 0.06] });
				for (let k = -3; k < 4; k++) { const q = k * 0.4, t = Math.sqrt((R - 0.24) ** 2 - q * q); K.add(BX(0.05, t, 0.05), '#dfe4e4', { p: [q, y0 + 0.05 + t / 2, zf + 0.06] }); }
				[0.45, 0.9, 1.25].forEach((t) => K.add(BX(2 * Math.sqrt((R - 0.24) ** 2 - t * t), 0.05, 0.05), '#dfe4e4', { p: [0, y0 + 0.05 + t, zf + 0.06] }));
				K.add(BX(2 * R + 0.2, 0.14, 0.3), STONE, { p: [0, y0 + 0.04, zf + 0.04] });
			}));
			// to the north it is a gable of glass between dark rafters
			put(0, 0, 0, Math.PI, () => {
				const zf = b - 0.45, R = 2.1, up = 2.05;
				K.add(EX([[-R, 0], [R, 0], [0, up]], 2.6), SLATE, { p: [0, y0, zf - 1.32], m: 7 }).add(EX([[-R + 0.3, 0.1], [R - 0.3, 0.1], [0, up - 0.24]], 0.06), '#5b8ea6', { p: [0, y0, zf + 0.02], m: 4 });
				[-1, 1].forEach((e) => beam([e * (R + 0.12), y0 - 0.02, zf + 0.06], [0, y0 + up + 0.1, zf + 0.06], 0.24, IRON));
				for (let k = -3; k < 4; k++) { const q = k * 0.45, t = (up - 0.2) * (1 - Math.abs(q) / (R - 0.2)); K.add(BX(0.05, t, 0.05), '#dfe4e4', { p: [q, y0 + 0.08 + t / 2, zf + 0.08] }); }
				[0.5, 1].forEach((t) => K.add(BX(2 * (R - 0.25) * (1 - t / up), 0.05, 0.05), '#dfe4e4', { p: [0, y0 + 0.08 + t, zf + 0.08] }));
				K.add(BX(2 * R + 0.3, 0.14, 0.3), STONE, { p: [0, y0 + 0.04, zf + 0.04] });
			});
			// and on the outer side a strip of green glass lies low in the slope
			put(0, 0, 0, (s * Math.PI) / 2, () => {
				const at1 = (v) => [y0 + h * v ** 1.04, mix(a, r, v)], [h1, z1] = at1(0.06), [h2, z2] = at1(0.24), tilt = Math.atan2(h2 - h1, z1 - z2), L = Math.hypot(h2 - h1, z1 - z2);
				for (let k = 0; k < 9; k++) K.add(BX(1, 0.1, L + 0.14), '#dfe4e4', { p: [(k - 4) * 1.02, (h1 + h2) / 2 + 0.05, (z1 + z2) / 2], r: [tilt, 0, 0] }).add(BX(0.88, 0.12, L), GREEN, { p: [(k - 4) * 1.02, (h1 + h2) / 2 + 0.075, (z1 + z2) / 2], r: [tilt, 0, 0], m: 4 });
			});
		}));
		// ── the middle: hollow towards the lawn, round at the back
		const R = 30, half = 0.36, n = 20, h2 = 6.4, deep = 7.7, zc = R + 1;
		const arc = (t, r) => [Math.sin(t) * r, zc - Math.cos(t) * r];
		const bend = (r, y0, y1, c, m, k = 1) => K.add(cloth(40, 1, (u, v) => { const [p, q] = arc((k > 0 ? u : 1 - u) * 2 * half - half, r); return [p, mix(y0, y1, v), q]; }, 2 * half * r, y1 - y0).toNonIndexed(), c, { m });
		// (the front faces the centre of the curve)
		bend(R, -1, h2, BRICK, 10);
		bend(R + deep, -1, h2, BRICK, 11, -1);
		[[0.1, 0.5, 0.1], [2.55, 0.26, 0.1], [h2 - 0.4, 0.14, 0.08], [h2 - 0.1, 0.4, 0.22], [h2 + 0.16, 0.14, 0.4]].forEach(([hh, t, o]) => { for (let i = 0; i < n; i++) { const a = ((i + 0.5) / n) * 2 * half - half; [[R - o, 1], [R + deep + o, -1]].forEach(([r]) => { const [p, q] = arc(a, r + (r > R + 1 ? -0.2 : 0.2)); K.add(BX((2 * half * r) / n + 0.06, t, 0.4), STONE, { p: [p, hh, q], r: [0, -a, 0] }); }); } });
		// the roof: a slope to the lawn, a flat well behind its crest with a long dark skylight in it, a slope to the street
		const ridge = 3.5, slopeTo = 0.42, sk = (v) => h2 + 0.25 + ridge * Math.min(1, v / slopeTo);
		const strip = (v0, y0, v1, y1, c, m, a = half) => K.add(cloth(48, 1, (u, v) => { const [p, q] = arc(u * 2 * a - a, mix(R - 0.3, R + deep + 0.3, mix(v0, v1, v))); return [p, mix(y0, y1, v), q]; }, 2 * a * R, Math.hypot(y1 - y0, (v1 - v0) * deep)), c, { m });
		const crest = h2 + 0.25 + ridge, well = crest - 0.75;
		strip(0, h2 + 0.25, slopeTo, crest, SLATE, 7);
		strip(slopeTo, crest, slopeTo + 0.04, crest, '#d9d4c4', 0);
		strip(slopeTo + 0.04, crest, slopeTo + 0.041, well, '#b9b4a6', 0);
		strip(slopeTo + 0.04, well, 0.73, well, '#a9a698', 0);
		strip(0.73, well, 0.731, crest - 0.3, '#b9b4a6', 0);
		strip(0.73, crest - 0.3, 0.77, crest - 0.3, '#e3dfd0', 0);
		strip(0.77, crest - 0.3, 1, h2 + 0.25, SLATE, 7);
		strip(0.53, well + 0.3, 0.66, well + 0.3, '#2f3c42', 4, 0.2);
		[0.53, 0.66].forEach((q) => strip(q, well, q + (q < 0.6 ? -0.001 : 0.001), well + 0.3, '#5d676b', 0, 0.2));
		for (let i = 0; i < 13; i++) { const a = (i / 12 - 0.5) * 0.4, [p, q] = arc(a, R - 0.3 + (deep + 0.6) * 0.595); K.add(BX(0.07, 0.36, 1.1), '#8d979a', { p: [p, well + 0.16, q], r: [0, -a, 0] }); }
		// the strip of green glass low on the front slope
		for (let i = 0; i < 14; i++) {
			const a = ((i + 0.5) / 14 - 0.5) * 2 * 0.25, f = (r, up) => { const [p, q] = arc(a, r); return [p, sk((r - R + 0.3) / (deep + 0.6)) + up, q]; }, lo = f(R + 0.5, 0.1), hi = f(R + 1.5, 0.1), c = [0, 1, 2].map((e) => (lo[e] + hi[e]) / 2), tilt = Math.atan2(hi[1] - lo[1], 1);
			put(c[0], c[1], c[2], -a, () => K.add(BX(1.04, 0.1, 1.24), '#dfe4e4', { r: [tilt, 0, 0] }).add(BX(0.92, 0.12, 1.12), GREEN, { r: [tilt, 0, 0], m: 4 }));
		}
		// to the lawn: four tall pairs with green ones below, the porch under the second, and a small square one between
		const along = (a, back, f) => { const [p, q] = arc(a, back ? R + deep : R); put(p, 0, q, back ? Math.PI - a : -a, f); }, PORCH = -0.1;
		[-0.255, PORCH, 0.055, 0.21].forEach((a, i) => {
			along(a, 0, () => [-0.62, 0.62].forEach((q) => {
				panes(q, 4.5, 0.02, 1.02, 2.7, 4, 6, { sill: STONE });
				if (i !== 1) panes(q, 1.6, 0.02, 1.02, 0.95, 4, 2, { frame: '#dfe4e4', glass: GREEN, sill: STONE });
			}));
			if (i < 3) along(a + 0.0775, 0, () => panes(0, 3.65, 0.02, 0.5, 0.9, 2, 2, { sill: STONE }));
		});
		// to the street: a band of thirteen square windows under the cornice, single small ones, a row by the ground
		for (let i = 0; i < 13; i++) along((i - 6) * 0.034, 1, () => panes(0, 5.2, 0.02, 1.14, 1.26, 3, 3));
		for (let i = 0; i < 7; i++) {
			along((i - 3) * 0.066, 1, () => { K.add(BX(2.9, 0.2, 0.26), STONE, { p: [0, 4.44, 0.02] }); panes(i % 2 ? 0.7 : 0, 1.35, 0.02, 0.62, 0.86, 2, 2, { sill: STONE }); });
			if (i % 2 === 0) along((i - 3) * 0.066 + 0.02, 1, () => panes(0, 3.35, 0.02, 0.55, 0.78, 2, 2, { sill: STONE }));
		}
		// the porch: a half circle of white columns with a balustrade on top
		along(PORCH, 0, () => {
			K.add(CY(2.5, 2.6, 0.3, 36), '#d8d0c0', { p: [0, 0.1, 0], m: 5 }).add(CY(2.9, 3, 0.24, 36), '#cfc6b5', { p: [0, 0, 0], m: 5 });
			K.add(CY(2.3, 2.3, 0.46, 36), '#f6f1e6', { p: [0, 2.72, 0] }).add(CY(2.46, 2.46, 0.14, 36), '#fffdf6', { p: [0, 3, 0] }).add(CY(2.46, 2.36, 0.1, 36), '#fffdf6', { p: [0, 2.5, 0] });
			for (let i = 0; i < 6; i++) { const a = (i / 5 - 0.5) * Math.PI * 0.94; K.add(CY(0.15, 0.18, 2.2, 14), '#fffdf6', { p: [Math.sin(a) * 2.08, 1.36, Math.cos(a) * 2.08] }).add(CY(0.24, 0.2, 0.14, 14), '#fffdf6', { p: [Math.sin(a) * 2.08, 2.4, Math.cos(a) * 2.08] }).add(CY(0.24, 0.26, 0.14, 14), '#fffdf6', { p: [Math.sin(a) * 2.08, 0.3, Math.cos(a) * 2.08] }); }
			// a light railing of bent iron: posts, hoops between them, a rail below and above
			for (let i = 0; i < 29; i++) { const a = (i / 28 - 0.5) * Math.PI, p = [Math.sin(a) * 2.3, Math.cos(a) * 2.3]; K.add(CY(0.03, 0.03, 0.66, 5), '#fffdf6', { p: [p[0], 3.4, p[1]] }); if (i % 2) K.add(new T.TorusGeometry(0.1, 0.022, 4, 10), '#fffdf6', { p: [p[0], 3.52, p[1]], r: [0, a, 0] }); }
			[3.12, 3.72].forEach((h) => K.add(new T.TorusGeometry(2.3, 0.04, 5, 32, Math.PI), '#fffdf6', { p: [0, h, 0], r: [Math.PI / 2, 0, 0] }));
			K.add(BX(3.2, 2.3, 0.08), '#2f4d57', { p: [0, 1.3, 0.06], m: 4 }).add(BX(3.24, 0.08, 0.12), '#d8b480', { p: [0, 2.02, 0.09] });
			// doors of pale wood with a tall pane in each
			[-1.2, -0.4, 0.4, 1.2].forEach((q) => K.add(BX(0.62, 1.8, 0.1), '#d8a868', { p: [q, 1.08, 0.08], m: 2 }).add(BX(0.3, 1.15, 0.12), '#2f4d57', { p: [q, 1.25, 0.09], m: 4 }));
		});
		// ── the lawn: a rusted steel sculpture, globe lamps, a bench, and the library's name on a low wall
		const RUST = '#7a4a36', SX = 5.5, SZ = 9.9;
		put(SX, 0, SZ, -0.35, () => {
			K.add(CY(2.6, 2.65, 0.2, 40), '#cfc5b0', { p: [0, 0.06, 0], m: 5 }).add(CY(2.3, 2.3, 0.05, 40), '#8f7d68', { p: [0, 0.17, 0] });
			K.add(SP(1.12, 28, 20), RUST, { p: [-1.15, 1.22, 0.35] });
			// plates of steel, seen from both sides
			const plate = (f, c) => [0, 1].forEach((k) => K.add(cloth(8, 22, (u, v) => { const q = f(k ? 1 - u : u, v); return k ? [q[0], q[1], q[2] - 0.03] : q; }, 2, 5), c));
			// the tall leaf, hollow like a spoon and pointed at the top; a second one hugs its back; a folded shell leans on both
			const leaf = (x0, y0, z0, tall, wide, lean) => (u, v) => { const w = wide * Math.sin(Math.PI * Math.min(1, 0.16 + v * 0.84)) ** 0.75, a = (u - 0.5) * 2.6; return [x0 + Math.sin(a) * w + lean * v * v, y0 + tall * v, z0 - Math.cos(a) * w * 0.9]; };
			plate(leaf(0.25, 0.15, 0.4, 6.1, 0.85, 0.35), RUST);
			plate(leaf(0.75, 2.6, -0.1, 2.5, 0.5, 0.05), '#6c4031');
			plate((u, v) => { const a = -0.5 + u * 2.5, w = 1.75 * (1 - v ** 1.5) + 0.12; return [0.75 + Math.sin(a) * w, 0.15 + 3.1 * v, 0.2 + Math.cos(a) * w * 0.6]; }, '#81503b');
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
			solids.box(cx, cz, r, 4.2, D, y + H, y + H + 2.2);
		});
		for (let i = 0; i < 7; i++) {
			const a = ((i + 0.5) / 7) * 2 * half - half;
			[[0, deep, -3, h2 + 0.4], [1.2, deep - 2.4, h2, h2 + 2], [2.4, deep - 4.4, h2, h2 + 3.8]].forEach(([o, d, lo, hi]) => {
				const [p, q] = arc(a, R + o + d / 2), [cx, cz] = spot(x, z, ry, p, q);
				solids.box(cx, cz, ry - a, (2 * half * (R + deep)) / 7 + 0.1, d, y + lo, y + hi);
			});
		}
		{ const [p, q] = arc(PORCH, R), [cx, cz] = spot(x, z, ry, p, q); solids.round(cx, cz, 2.5, y - 2, y + 3.7); }
		{ const [cx, cz] = spot(x, z, ry, SX, SZ); solids.round(cx, cz, 1.95, y - 2, y + 3.2); solids.round(cx, cz, 1.1, y + 3, y + 6.3); }
		{ const [cx, cz] = spot(x, z, ry, -8.4, 10.2); solids.box(cx, cz, ry + 0.25, 6.1, 0.9, y - 2, y + 1.15); }
		{ const [cx, cz] = spot(x, z, ry, -2.6, 9.2); solids.box(cx, cz, ry + 0.1, 2.2, 0.6, y - 2, y + 0.58); }
	};

	/**
	 * Siebel Center for Computer Science, an L of brick under one long hipped roof (+z is north, +x is west). The way in
	 * from the campus is under the glass corner at the south-west; the inner side opens to a lawn with three glass bays set
	 * like the teeth of a saw, a brick terrace, and a tower of green copper shaped like a lens.
	 */
	const siebel = (x, z, ry) => {
		const y = at(x, z) - 0.1,
			BRICK = '#9c4a3a', STONE = '#d8ceb6', GLASS = '#3d7f86', STEEL = '#cfd6d6', SLATE = '#4f6470', DARK = '#262b30', COPPER = '#6fae98', F = 2.9, BASE = 3.1, EAVE = BASE + 3 * F;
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
		/** Rows of punched windows in stone frames over the small ones of the stone foot, on a wall facing +z. */
		const old = (w, z0, floors, n) => {
			for (let f = 0; f < floors; f++) for (let i = 0; i < n; i++) panes((i - (n - 1) / 2) * (w / n), BASE + F * f + 1.5, z0, 0.92, 1.4, 2, 2, { frame: '#dfe4e0', glass: '#4f8a92', sill: STONE });
			K.add(BX(w, 0.14, 0.12), STONE, { p: [0, BASE, z0] });
			for (let i = 0; i < n; i++) panes((i - (n - 1) / 2) * (w / n), 1.7, z0 + 0.06, 0.62, 1.4, 1, 2, { frame: '#b7ab90', glass: '#4f8a92' });
		};
		/** Two floors of brick with a third of glass under a flat eave with steel sunshades: a block in front of the main roof. */
		const block = (w, d, n) => {
			const top = EAVE - 1;
			wall(w, BASE, d + 0.12, [0, BASE / 2 - 0.05, -d / 2], STONE, 5);
			wall(w - 0.02, F * 2, d, [0, BASE + F, -d / 2], BRICK, 10);
			old(w, 0.03, 2, n);
			wall(w - 0.2, top - BASE - 2 * F, d, [0, (top + BASE + 2 * F) / 2, -d / 2 - 0.12], GLASS, 4);
			K.add(BX(w, 0.16, 0.3), STONE, { p: [0, BASE + 2 * F, -0.06] });
			for (let i = 0; i <= n * 2; i++) K.add(BX(0.09, top - BASE - 2 * F, 0.12), STEEL, { p: [(i / n / 2 - 0.5) * (w - 0.2), (top + BASE + 2 * F) / 2, -0.09] });
			K.add(BX(w - 0.2, 0.06, 0.12), STEEL, { p: [0, top - 0.55, -0.09] });
			K.add(BX(w + 0.5, 0.18, d + 1), DARK, { p: [0, top + 0.08, 0.5 - d / 2] });
			for (let i = 0; i < 4; i++) K.add(BX(w + 0.2, 0.05, 0.07), '#e9eeee', { p: [0, top - 0.24, 0.24 + i * 0.2] });
			for (let i = 0; i <= n; i++) K.add(BX(0.06, 0.06, 0.95), '#e9eeee', { p: [(i / n - 0.5) * w, top - 0.18, 0.45] });
		};
		/** The dark blade over a stone end: thin, tilted up and out, on a strip of glass. */
		const blade = (w, d, y0, over = 2) => {
			K.add(BX(w - 0.3, 1.1, d - 0.4), GLASS, { p: [0, y0 + 0.55, 0], m: 4 });
			for (let i = 0; i < 5; i++) [-1, 1].forEach((s) => K.add(BX(0.08, 1.2, 0.08), STEEL, { p: [(i / 4 - 0.5) * (w - 0.3), y0 + 0.6, s * (d / 2 - 0.18)] }));
			K.add(BX(w + over, 0.22, d + 1.2), DARK, { p: [over / 2, y0 + 1.45, 0], r: [0, 0, 0.13], m: 7 }).add(BX(w + over - 0.5, 0.05, d + 0.8), '#5a4f44', { p: [over / 2, y0 + 1.31, 0], r: [0, 0, 0.13], m: 7 });
		};

		// ── the walls of the L: a bar along the south, a wing along the west
		const E0 = -16.6, W0 = 18.9, S0 = -11.7, N0 = -5.3, WI = 12.5, NW = 9.3;
		wall(WI - E0, BASE, N0 - S0 + 0.1, [(E0 + WI) / 2, BASE / 2 - 0.05, (S0 + N0) / 2], STONE, 5);
		wall(WI - E0, EAVE - BASE + 0.2, N0 - S0, [(E0 + WI) / 2, (EAVE + BASE) / 2 + 0.1, (S0 + N0) / 2], BRICK, 10);
		wall(W0 - WI + 0.1, BASE, NW + 4.4, [(W0 + WI) / 2, BASE / 2 - 0.05, (NW - 4.4) / 2], STONE, 5);
		wall(W0 - WI, EAVE - BASE + 0.2, NW + 4.4, [(W0 + WI) / 2, (EAVE + BASE) / 2 + 0.1, (NW - 4.4) / 2], BRICK, 10);
		put(W0, 0, (NW - 4.4) / 2, Math.PI / 2, () => old(NW + 4.2, 0.03, 3, 7));
		put((W0 + WI) / 2, 0, NW, 0, () => old(W0 - WI, 0.03, 3, 3));
		put(E0, 0, (S0 + N0) / 2, -Math.PI / 2, () => old(N0 - S0, 0.03, 3, 4));
		put(-14.6, 0, S0, Math.PI, () => old(3.6, 0.03, 3, 2));
		// the longer blocks that stand out from it, to the south and to the lawn
		put(1.4, 0, -14.1, Math.PI, () => block(28, 2.5, 14));
		put(WI - 1.8, 0, 1.4, -Math.PI / 2, () => block(11.6, 1.9, 6));
		// towards the lawn the bar is all glass
		put(5.6, 0, N0, 0, () => curtain(13.6, EAVE - 0.2, 0.05));

		// ── one roof of blue-grey metal over it all, hipped at every end, its ridges meeting over the corner
		const slope = (a, b, c, d) => {
			const V = [a, b, c, d].map((q) => new T.Vector3(...q)), e = V[1].clone().sub(V[0]).normalize(), P = [], U = [];
			[0, 1, 2, 0, 2, 3].forEach((i) => { const q = V[i], r = q.clone().sub(V[0]), s = r.dot(e); P.push(q.x, q.y, q.z); U.push(s + 40, r.addScaledVector(e, -s).length()); });
			const g = new T.BufferGeometry();
			g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); g.computeVertexNormals();
			K.add(g, SLATE, { m: 7 });
		};
		const e = E0 - 0.9, w = W0 + 0.9, s = S0 - 0.9, n = N0 + 0.9, i = WI - 0.9, t = NW + 0.9, Y = EAVE + 0.36, TOP = Y + 2.3, rz = (s + n) / 2, rx = (w + i) / 2, RE = e + 4.1, RN = t - 4.1;
		slope([w, Y, s], [e, Y, s], [RE, TOP, rz], [rx, TOP, rz]);
		slope([e, Y, s], [e, Y, n], [RE, TOP, rz], [RE, TOP, rz]);
		slope([e, Y, n], [i, Y, n], [rx, TOP, rz], [RE, TOP, rz]);
		slope([i, Y, n], [i, Y, t], [rx, TOP, RN], [rx, TOP, rz]);
		slope([i, Y, t], [w, Y, t], [rx, TOP, RN], [rx, TOP, RN]);
		slope([w, Y, t], [w, Y, s], [rx, TOP, rz], [rx, TOP, RN]);
		[[RE, rz, rx, rz], [rx, rz, rx, RN], [e, s, RE, rz], [e, n, RE, rz], [w, s, rx, rz], [w, t, rx, RN], [i, t, rx, RN]].forEach(([a, b, c, d]) => beam([a, a === RE || a === rx ? TOP : Y, b], [c, TOP, d], 0.12, '#42545f'));
		// its eaves: a dark edge, a soffit with brackets
		wall(w - e, 0.2, n - s, [(w + e) / 2, Y - 0.12, (n + s) / 2], '#4a4038', 7);
		wall(w - i, 0.2, t - n, [(w + i) / 2, Y - 0.12, (t + n) / 2], '#4a4038', 7);
		[[e, s, w, s], [w, s, w, t], [w, t, i, t], [i, t, i, n], [i, n, e, n], [e, n, e, s]].forEach(([a, b, c, d]) => beam([a, Y - 0.06, b], [c, Y - 0.06, d], 0.24, DARK));

		// ── the corner on Goodwin Avenue: three floors of glass over an open porch on two fat columns of stone
		const CX = 19.45, CS = -12.3, CN = -4.6, CI = 15.6;
		wall(CX - CI, EAVE - BASE, CN - CS, [(CX + CI) / 2, (EAVE + BASE) / 2 + 0.05, (CN + CS) / 2], '#2f5f66', 8);
		put(CX, 0, (CN + CS) / 2, Math.PI / 2, () => curtain(CN - CS, EAVE - BASE, 0.05, { base: BASE }));
		put((CX + CI) / 2, 0, CS, Math.PI, () => curtain(CX - CI, EAVE - BASE, 0.05, { base: BASE }));
		wall(4.2, 0.2, 7.8, [17.5, 0.08, -8.5], '#b9afa0', 5);
		wall(1.6, BASE, 7.4, [15.6, BASE / 2 - 0.05, -8.4], STONE, 5);
		wall(2.8, BASE, 0.4, [17.6, BASE / 2 - 0.05, -4.7], STONE, 5);
		[-11.6, -7.65].forEach((q) => { K.add(CY(0.52, 0.52, 3, 20), '#cfc5ae', { p: [18.75, 1.5, q], m: 1 }); for (let k = 0.7; k < 3; k += 0.75) K.add(CY(0.53, 0.53, 0.03, 20), '#aaa08a', { p: [18.75, k, q] }); });
		put(16.45, 0, 0, Math.PI / 2, () => {
			// (x runs to the south here: the doors stand at the north end, the name on the wall beside them)
			K.add(BX(2.5, 2.7, 0.12), '#5d6a6e', { p: [6, 1.45, 0] });
			[-0.9, -0.3, 0.3, 0.9].forEach((q) => panes(6 + q, 1.3, 0.05, 0.5, 2.1, 1, 1, { frame: '#dfe4e0', glass: '#28474c' }));
			sign('siebel', 3.3, 0.33, [9.6, 2.2, 0.03]);
			K.add(BX(1.6, 0.14, 0.5), '#8d959a', { p: [9.4, 0.62, 0.5] }).add(BX(1.4, 0.4, 0.3), '#6f777b', { p: [9.4, 0.35, 0.5] });
		});
		// the sunshade of steel fins round the foot of the glass
		for (let k = 0; k < 6; k++) { const o = 0.3 + k * 0.24; beam([CX + o, BASE + 0.05 + k * 0.03, CS - o], [CX + o, BASE + 0.05 + k * 0.03, CN], 0.1, STEEL); beam([CI, BASE + 0.05 + k * 0.03, CS - o], [CX + o, BASE + 0.05 + k * 0.03, CS - o], 0.1, STEEL); }
		for (let k = 0; k < 6; k++) beam([CX, BASE - 0.05, CS + 0.3 + k * 1.45], [CX + 1.7, BASE + 0.12, CS + 0.3 + k * 1.45], 0.09, '#8f999c');
		wall(2.6, 0.16, 10, [21, 0.02, -9], '#a2604f', 5);
		wall(3, 0.7, 0.5, [17.4, 0.35, -13.6], STONE, 5);
		[-11.6, -9].forEach((q) => K.add(CY(0.62, 0.46, 0.5, 16), '#c9bfaa', { p: [21.6, 0.35, q] }).add(CY(0.52, 0.52, 0.1, 12), '#5f8a45', { p: [21.6, 0.6, q] }));

		// ── the north end of the wing: glass landings and a stone end under a blade that rises to the north
		put(10.8, 0, 9.4, 0, () => {
			wall(3.9, EAVE, 4.4, [0, EAVE / 2, 0], '#cfd9d4', 1);
			put(-1.95, 0, 0, -Math.PI / 2, () => curtain(4.4, EAVE - 2.2, 0.05, { base: 2.2 }));
			put(1.95, 0, 1.1, Math.PI / 2, () => curtain(2, EAVE - 2.2, 0.05, { base: 2.2 }));
			wall(4.1, 2.2, 4.5, [0, 1.05, 0], STONE, 5);
			slabs(4.5, EAVE + 0.5, 1.1, [0, EAVE / 2 + 0.2, 2.7]);
			put(0, 0, 0.6, -Math.PI / 2, () => blade(5, 3.6, EAVE + 0.4, 1.6));
		});

		// ── the tower of copper: a lens in plan, higher than the roofs, with a grid of glass on top
		put(-4.2, 0, -5.8, 0.28, () => {
			const h = EAVE + 4, A = 3.8, B = 1.75, rim = [...Array(40)].map((_, k) => { const a = (k / 40) * 2, f = a < 1 ? 1 : -1, q = f > 0 ? 1 - 2 * a : 2 * a - 3; return [q * A, f * B * (1 - q * q)]; });
			K.add(EX(rim, h).rotateX(-Math.PI / 2), COPPER, { p: [0, h / 2, 0], m: 7 });
			rim.forEach(([a, b], k) => { const [c, d] = rim[(k + 1) % 40]; beam([a, h + 0.05, b], [c, h + 0.05, d], 0.2, '#8fcdb6'); K.add(BX(0.05, h, 0.05), '#96d2bc', { p: [a, h / 2, b] }); });
			K.add(EX(rim.map(([a, b]) => [a * 0.92, b * 0.9]), 0.1).rotateX(-Math.PI / 2), '#8fc4c6', { p: [0, h + 0.12, 0], m: 4 });
			for (let k = -3; k < 4; k++) K.add(BX(0.07, 0.08, 1.8 * B * (1 - (k / A) ** 2)), '#eef2f0', { p: [k, h + 0.2, 0] });
			[-0.9, 0, 0.9].forEach((q) => K.add(BX(2 * A * 0.92 * Math.sqrt(1 - Math.abs(q) / B), 0.08, 0.07), '#eef2f0', { p: [0, h + 0.2, q] }));
			[[2.6, 13.6, 1.2], [1.5, 14.2, 0.9], [0.6, 12.9, 1.3], [-0.5, 13.9, 1], [-1.6, 13, 0.8]].forEach(([q, up, l]) => K.add(BX(0.24, l, 0.12), '#23434a', { p: [q, up, B * (1 - (q / A) ** 2) + 0.02], r: [0, Math.atan((2 * B * q) / A / A), 0] }));
		});

		// ── the side of the lawn, turned towards the north-west (x falls to the east, z to the lawn)
		const P = [-5.1, -2.3], a = 0.405, HALL = 0.1, H4 = EAVE + 0.5, bays = [[0, -5.3, 0], [-5.3, -8.3, -1.05], [-8.3, -11.3, -2.1]];
		put(P[0], 0, P[1], HALL, () => {
			// the lower hall of glass at the foot of the copper tower, held up on round columns
			const LH = 9.6;
			wall(6.4, LH - 3.2, 4, [3.2, (LH + 3.2) / 2, -2.8], '#27454b', 4);
			put(3.2, 0, -0.75, 0, () => curtain(6.4, LH - 3.2, 0, { base: 3.2, floors: 2 }));
			put(6.4, 0, -2.8, Math.PI / 2, () => curtain(4, LH - 3.2, 0.03, { base: 3.2, floors: 2, shade: 0 }));
			K.add(BX(6.8, 0.22, 4.6), STEEL, { p: [3.3, LH + 0.05, -2.8] });
			for (let k = 0; k < 7; k++) K.add(BX(0.05, 0.7, 0.05), STEEL, { p: [k * 1.06, LH + 0.45, -0.7] });
			K.add(BX(6.4, 0.6, 0.04), '#a9d7d2', { p: [3.2, LH + 0.45, -0.7], m: 4 });
			put(3.2, 0, -2.6, 0, () => curtain(6.4, 3.1, 0, { shade: 0, floors: 1 }));
			[1.4, 3.6, 5.8].forEach((q) => K.add(CY(0.2, 0.2, 3.2, 14), '#a8b4b6', { p: [q, 1.6, -1.1] }));
			for (let k = 0; k < 5; k++) K.add(CY(0.06, 0.06, 0.35, 8), '#ffd98a', { p: [0.8 + k * 1.2, 6 + (k % 2) * 0.4, -0.66], m: 6 });
		});
		put(P[0], 0, P[1], a, () => {
			K.add(EX([[0.2, 7.5], [0.2, 0.15], [-5.3, 0.15], [-5.3, 1.2], [-8.3, 1.2], [-8.3, 2.25], [-11.3, 2.25], [-11.3, 8]].map(([q, d]) => [q, d]), H4 - 0.1).rotateX(-Math.PI / 2), '#c3cbca', { p: [0, H4 / 2, 0], m: 8 });
			bays.forEach(([q1, q0, zf]) => put((q0 + q1) / 2, 0, 0, 0, () => {
				const l = q1 - q0;
				curtain(l, H4 - 3.3, zf, { base: 3.3 });
				K.add(BX(l, 0.09, 0.09), STEEL, { p: [0, H4 + 0.6, zf + 0.06] });
				for (let k = 0; k < 5; k++) K.add(BX(0.07, 0.6, 0.07), STEEL, { p: [(k / 4 - 0.5) * l, H4 + 0.3, zf + 0.06] });
				// each tooth shows a clear side to the east
				put(-l / 2, 0, zf - 0.55, -Math.PI / 2, () => curtain(1, H4 - 3.3, 0.02, { base: 3.3, shade: 0 }));
			}));
			// the brick terrace before the bays, and the stair of concrete and steel that comes down along its wall
			const TZ = 3.3, T0 = -11, T1 = 1.6;
			wall(T1 - T0, 3.3, 5.6, [(T0 + T1) / 2, 1.6, TZ - 2.8], BRICK, 10);
			K.add(BX(T1 - T0 + 0.16, 0.14, 5.7), STONE, { p: [(T0 + T1) / 2, 3.3, TZ - 2.8] });
			const steps = 11, X0 = -3.4;
			for (let k = 0; k < steps; k++) { const top = 3.3 - (k + 0.5) * 0.3; wall(0.46, 0.34, 1, [X0 + k * 0.46, top - 0.17, TZ + 0.5], k % 2 ? '#d8d2c4' : '#c5bdac', 5); }
			beam([X0 - 0.3, 3.1, TZ + 1.02], [X0 + steps * 0.46, -0.1, TZ + 1.02], 0.24, '#cfc7b6');
			[0.55, 0.95].forEach((u) => beam([X0 - 0.3, 3.2 + u, TZ + 1.02], [X0 + steps * 0.46, u, TZ + 1.02], 0.05, STEEL));
			for (let k = 0; k <= steps; k += 2) K.add(BX(0.05, 1, 0.05), STEEL, { p: [X0 + k * 0.46, 3.45 - k * 0.3, TZ + 1.02] });
			// a railing along the terrace, and the frame of steel that leans over it
			[[T0, X0 - 0.9], [X0 + 0.6, T1]].forEach(([p, q]) => { K.add(BX(q - p, 0.06, 0.06), STEEL, { p: [(p + q) / 2, 4.2, TZ - 0.15] }); for (let k = 0; k <= 4; k++) K.add(BX(0.06, 0.9, 0.06), STEEL, { p: [mix(p, q, k / 4), 3.8, TZ - 0.15] }); });
			for (let k = 0; k < 4; k++) { const q = -10.2 + k * 1.75; K.add(BX(0.24, 2.2, 0.24), '#aeb9ba', { p: [q, 4.4, 2.5] }).add(BX(0.18, 2, 0.18), '#aeb9ba', { p: [q, 4.3, 0.2] }); beam([q, 5.3, 3.4], [q, 5.7, -0.4], 0.16, STEEL); }
			for (let k = 0; k < 8; k++) beam([-10.7, 5.45 + k * 0.05, 3.2 - k * 0.48], [-4.4, 5.45 + k * 0.05, 3.2 - k * 0.48], 0.1, STEEL);
			// the door from the lawn: under a deep frame of white steel, struts fanning over it, bands in the paving
			put(-8, 0, TZ, 0, () => {
				K.add(BX(4, 2.7, 0.1), '#1d2326', { p: [0, 1.4, 0.04] });
				for (let k = 0; k < 4; k++) panes(-1.44 + k * 0.96, 1.25, 0.1, 0.78, 2.15, 1, 3, { frame: '#39464b', glass: '#36555c' });
				for (let k = 0; k < 6; k++) { const q = 0.5 + k * 0.95; beam([-2.9, 3.45, q], [2.9, 3.45, q], 0.18, STEEL); [-2.8, 2.8].forEach((f) => { K.add(BX(0.22, 3.4, 0.22), '#dfe4e3', { p: [f, 1.7, q] }).add(BX(0.4, 0.4, 0.4), '#c9bfaa', { p: [f, 0.2, q] }); }); }
				[-2.8, 2.8].forEach((f) => beam([f, 3.62, 0.1], [f, 3.62, 5.5], 0.2, STEEL));
				[-2, -1, 0, 1, 2].forEach((k) => beam([k * 0.36, 2.6, 0.3], [k * 0.9, 3.34, 3], 0.11, DARK));
				for (let k = 0; k < 8; k++) K.add(BX(5.2, 0.14, 0.92), k % 2 ? '#9a5a4c' : '#cfc7b8', { p: [0, 0.05, 0.6 + k * 0.92], m: 5 });
			});
		});

		// ── the east end: a slab of stone beside the brick, its blade rising over the street, and a low wall to the north
		slabs(2.6, H4 + 0.3, 3.6, [-16.4, H4 / 2 + 0.1, -3.3]);
		put(-16.2, 0, -3.3, Math.PI, () => blade(3.6, 3, H4 + 0.2, 2.2));
		put(-17.4, 0, 0, 0, () => {
			slabs(0.5, 2.3, 9.6, [0, 1.05, 3.4]);
			K.add(BX(0.62, 0.12, 9.7), '#c3b89f', { p: [0, 2.24, 3.4] });
			[0.4, 2.2, 4, 5.8].forEach((q, k) => K.add(BX(0.54, k === 1 ? 1.1 : 0.6, 0.4), '#3b4a4e', { p: [0, 1.3, q] }));
		});
		// ── on the lawn: three dark spindles with a band of cream, each under a stone petal, on a round of brick
		put(3.4, 0, 6.6, 0, () => {
			K.add(CY(2.75, 2.8, 0.16, 40), '#cfc7b8', { p: [0, 0.06, 0], m: 5 }).add(CY(2.4, 2.4, 0.06, 40), '#9a5a4c', { p: [0, 0.15, 0], m: 10 }).add(CY(0.6, 0.6, 0.04, 20), '#c9c2b0', { p: [0, 0.19, 0] }).add(CY(0.3, 0.3, 0.04, 16), '#6fa9b8', { p: [0, 0.21, 0] });
			[0.5, 2.6, 4.7].forEach((q) => put(Math.sin(q) * 1.05, 0.16, Math.cos(q) * 1.05, q, () => {
				const r = (h) => 0.15 + 0.2 * Math.sin(Math.PI * h) ** 0.8, part = (p, l, c) => K.add(B.LA([...Array(7)].map((_, k) => { const h = p + ((l - p) * k) / 6; return [r(h), h * 2.9]; }), 14), c, { k: 1 });
				part(0, 0.42, '#4a3128'); part(0.42, 0.58, '#e6e2c4'); part(0.58, 1, '#4a3128');
				K.add(CY(0.85, 0.75, 0.24, 20), '#dcdac2', { p: [0, 3.02, 0.12], s: [1, 1, 0.55] }).add(CY(0.75, 0.55, 0.1, 20), '#a8a58f', { p: [0, 2.88, 0.12], s: [1, 1, 0.55] });
			}));
			K.add(CY(0.24, 0.24, 1.6, 12), '#8f9496', { p: [-2.1, 0.36, -0.9], r: [Math.PI / 2, 0, 0.6] });
		});
		done();
		// ── what is solid
		const box = (p, q, turn, l, d, lo, hi) => { const [cx, cz] = spot(x, z, ry, p, q); solids.box(cx, cz, ry + turn, l, d, y + lo, y + hi); };
		box((E0 + WI) / 2, (S0 + N0) / 2, 0, WI - E0 + 0.2, N0 - S0 + 0.2, -3, EAVE + 0.3);
		box((W0 + WI) / 2, (NW - 4.4) / 2, 0, W0 - WI + 0.2, NW + 4.6, -3, EAVE + 0.3);
		// the roof, in steps
		[[0, EAVE, 0.5], [1.3, EAVE + 0.3, 1.25], [2.6, EAVE + 0.8, 2]].forEach(([k, lo, up]) => { box((e + w) / 2, rz, 0, w - e - 2 * k, n - s - 2 * k, lo, EAVE + 0.3 + up); box(rx, (s + t) / 2, 0, w - i - 2 * k, t - s - 2 * k, lo, EAVE + 0.3 + up); });
		box(1.4, -12.9, 0, 28.2, 2.6, -3, EAVE - 0.8);
		box(11.7, 1.4, 0, 2.1, 11.8, -3, EAVE - 0.8);
		// the corner: open below, but for its columns and walls
		box((CX + CI) / 2, (CS + CN) / 2, 0, CX - CI + 0.4, CN - CS + 0.4, BASE - 0.1, EAVE + 0.3);
		box(15.65, -8.4, 0, 1.7, 7.5, -3, BASE);
		box(17.6, -4.7, 0, 2.9, 0.5, -3, BASE);
		[-11.6, -7.65].forEach((q) => { const [cx, cz] = spot(x, z, ry, 18.75, q); solids.round(cx, cz, 0.56, y - 2, y + BASE); });
		box(16.95, -9.4, 0, 0.6, 1.7, -2, 0.7);
		box(17.4, -13.6, 0, 3, 0.5, -2, 0.7);
		[-11.6, -9].forEach((q) => { const [cx, cz] = spot(x, z, ry, 21.6, q); solids.round(cx, cz, 0.64, y - 2, y + 0.66); });
		box(10.8, 9.8, 0, 4.6, 6.2, -3, EAVE + 0.9);
		box(10.8, 10.6, 0, 4.9, 7.2, EAVE + 0.6, EAVE + 2.4);
		{ const h = EAVE + 4.2; [[1.9, 3.4], [4.4, 2.4], [6.4, 1.2]].forEach(([l, d]) => box(-4.2, -5.8, 0.28, l, d, -3, h)); }
		const c = Math.cos(a), sn = Math.sin(a), east = (p, q, l, d, lo, hi) => box(P[0] + p * c + q * sn, P[1] - p * sn + q * c, a, l, d, lo, hi);
		bays.forEach(([q1, q0, zf]) => east((q0 + q1) / 2, zf - 2, q1 - q0 + 0.1, 4.6, -3, H4 + 0.7));
		const hall = (p, q, l, d, lo, hi) => box(P[0] + p * Math.cos(HALL) + q * Math.sin(HALL), P[1] - p * Math.sin(HALL) + q * Math.cos(HALL), HALL, l, d, lo, hi);
		hall(3.2, -2.7, 6.6, 4.3, 3, 10.4);
		hall(3.2, -3.7, 6.5, 2.4, -3, 3.2);
		[1.4, 3.6, 5.8].forEach((q) => hall(q, -1.1, 0.42, 0.42, -3, 3.2));
		east(-4.7, 0.5, 12.8, 5.7, -3, 3.38);
		for (let k = 0; k < 11; k++) east(-3.4 + k * 0.46, 3.85, 0.48, 1.1, -3, 3.3 - (k + 0.5) * 0.3);
		east(-7.55, 1.5, 6.4, 4, 5.2, 5.9);
		for (let k = 0; k < 4; k++) [2.5, 0.2].forEach((q) => east(-10.2 + k * 1.75, q, 0.26, 0.26, 3, 5.5));
		east(-7.6, 3.15, 6.9, 0.12, 3, 4.25);
		east(-0.6, 3.15, 4.4, 0.12, 3, 4.25);
		east(-8, 6, 6, 5.5, 3.3, 3.75);
		[-2.8, 2.8].forEach((f) => east(-8 + f, 6.2, 0.42, 5.3, -3, 3.75));
		box(-16.4, -3.3, 0, 2.8, 3.8, -3, H4 + 0.5);
		box(-17, -3.3, 0, 6.2, 4.3, H4 + 0.3, H4 + 2.2);
		box(-17.4, 3.4, 0, 0.64, 9.7, -3, 2.3);
		[0.5, 2.6, 4.7].forEach((q) => { const [cx, cz] = spot(x, z, ry, 3.4 + Math.sin(q) * 1.05, 6.6 + Math.cos(q) * 1.05); solids.round(cx, cz, 0.4, y - 2, y + 3.3); });
		box(1.3, 5.7, 0.6, 0.55, 1.6, -2, 0.62);
	};
	return { grainger, siebel };
}
