// Parts of the big halls of Taipei in the northern palace style: tiled roofs with rafters and brackets
// under them, stone balustrades, and blocks with battered sides.
import * as T from 'three';
import { masonry } from './taiwan.js';

export function palace(K, B) {
	const { BX, CY, TUBE, EX } = B,
		{ put, cloth, mix } = masonry(K, B);
	/** Builds `f` on a plane of its own that leans back by `a`: x across, y up the slope, z out of it. */
	const lean = (x, y, z, a, f) => {
		const M = K.base.clone();
		K.base.multiply(new T.Matrix4().makeRotationX(a - Math.PI / 2).setPosition(x, y, z));
		f();
		K.base.copy(M);
	};
	/** Four walls from the outline P at y0 to the outline Q at y1, both [x, z] lists, with a lid; surfaces are laid out in metres. */
	const block = (P, Q, y0, y1, lid = true) => {
		const p = [],
			uv = [],
			n = P.length;
		for (let i = 0; i < n; i++) {
			const j = (i + 1) % n,
				[a, b, c, d] = [P[i], P[j], Q[j], Q[i]],
				L = Math.hypot(a[0] - b[0], a[1] - b[1]),
				e = Math.hypot(y1 - y0, a[0] - d[0], a[1] - d[1]);
			[[a, y0, 0, 0], [b, y0, L, 0], [c, y1, L, e], [a, y0, 0, 0], [c, y1, L, e], [d, y1, 0, e]].forEach(([q, y, u, v]) => { p.push(q[0], y, q[1]); uv.push(u, v); });
			if (lid && i > 0 && i < n - 1) [Q[0], Q[i], Q[j]].forEach((q) => { p.push(q[0], y1, q[1]); uv.push(q[0], q[1]); });
		}
		const g = new T.BufferGeometry();
		g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
		g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
		g.computeVertexNormals();
		return g;
	};
	/** The outline of a box, in the order block() wants. */
	const quad = (x0, x1, z0, z1) => [[x0, z1], [x1, z1], [x1, z0], [x0, z0]];
	/** A stone balustrade from a to b, each [x, y, z]; it may run down a stair. Posts with turned heads, a rail, and slabs between. */
	const fence = (a, b, { c = '#f4f2ea', h = 0.62, step = 1.3, ends = true, t = 0.15 } = {}) => {
		const L = Math.hypot(b[0] - a[0], b[2] - a[2]),
			n = Math.max(1, Math.round(L / step)),
			slope = Math.atan2(b[1] - a[1], L);
		put((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2, -Math.atan2(b[2] - a[2], b[0] - a[0]), () => {
			for (let i = ends ? 0 : 1; i <= (ends ? n : n - 1); i++) {
				const q = i / n - 0.5, y = q * (b[1] - a[1]);
				K.add(BX(t, h + 0.1, t), c, { p: [q * L, y + h / 2, 0] }).add(CY(t * 0.42, t * 0.5, t * 1.5, 6), c, { p: [q * L, y + h + 0.05 + t * 0.75, 0] });
			}
			const S = L / Math.cos(slope);
			K.add(BX(S, h * 0.14, t * 0.75), c, { p: [0, h * 0.86, 0], r: [0, 0, slope] }).add(BX(S, h * 0.46, t * 0.36), c, { p: [0, h * 0.33, 0], r: [0, 0, slope] });
		});
	};
	/** A flight of `n` steps w wide along +z, from height y0 at z0 down to y1 at z1. */
	const flight = (w, x, z0, y0, z1, y1, n, c = ['#c4c1b9', '#b4b1a8']) => {
		const run = (z1 - z0) / n, rise = (y0 - y1) / n;
		for (let i = 0; i < n; i++) K.add(BX(w, y0 - y1 - rise * i + 0.3, run), c[i % 2], { p: [x, (y0 + y1 - rise * i - 0.3) / 2, z0 + run * (i + 0.5)] });
	};
	/** Rows of brackets round a wall w × d, spreading out and up from height y to y + h by `reach`. */
	const brackets = (w, d, y, h, reach, { every = 0.6, c = ['#2f7d6d'], wide = 0.42, rows = 3, sides = 4, spots = null } = {}) => {
		for (let s = 0; s < sides; s++) put(0, 0, 0, (s * Math.PI) / 2, () => {
			const [a, b] = s % 2 ? [d, w / 2] : [w, d / 2],
				n = Math.max(1, Math.round(a / every));
			(spots?.[s] ?? [...Array(n + 1)].map((_, i) => (i / n - 0.5) * a)).forEach((x) => {
				for (let j = 0; j < rows; j++) {
					const k = (j + 1) / rows;
					K.add(BX(wide * mix(0.4, 1, j / (rows - 1)), (h / rows) * 0.72, reach * k), c[j % c.length], { p: [x, y + ((j + 0.5) * h) / rows, b + (reach * k) / 2 - 0.02] });
				}
			});
		});
	};
	/** The curled tail that ends a ridge, `s` tall, its back to +x. */
	const tail = (s, c, p, ry) => K.add(EX([[-0.34, -0.1], [0.3, -0.1], [0.3, 0.6], [0.24, 0.68], [0.08, 0.68], [0.08, 1], [0.02, 1.06], [-0.12, 1.06], [-0.16, 0.92], [-0.22, 1.02], [-0.36, 1.02], [-0.46, 0.9], [-0.46, 0.74], [-0.38, 0.5], [-0.3, 0.3]], 0.34), c, { p, r: [0, ry, 0], s });
	/**
	 * A tiled roof over w × d, its eaves at y, its ridge L long and h higher. `gable` is how far up (0 to 1, seen from
	 * above) the hipped ends stop at an upright gable; without it the ends run up to the ridge. `cut` stops the
	 * whole roof that far up, at a flat deck. Under the tiles: a board, a row of rafter ends, the rafters.
	 */
	const tiles = (w, d, L, h, y, o = {}) => {
		const { c = '#e09a35', ridge = '#c87b28', board = '#b3261e', dots = '#2a6f5e', under = '#1f5c4d', field = '#2c5f9e', gold = '#ecdca4', lift = 0.5, deep = 1.4, drop = 0.35, gable = 0, cut = 1, deck = '#5d5c5a', p = 1.35, ends = 0.8, beasts = 3, nu = 18, nv = 6, thin = 0.1, sides = [1, 1, 1, 1] } = o,
			G = gable || 1,
			top = Math.min(G, cut),
			rise = (v) => h * v ** p,
			halfX = (v) => mix(w / 2, L / 2, Math.min(1, v / G)),
			up = (q, v) => lift * Math.abs(q) ** 4 * Math.max(0, 1 - v / G) ** 2,
			front = (u, v) => { const q = 2 * u - 1, f = up(q, v); return [halfX(v) * q + Math.sign(q) * f * 0.3, y + rise(v) + f, mix(d / 2, 0, v) + f * 0.3]; },
			end = (u, v) => { const q = 2 * u - 1, f = up(q, v); return [halfX(v) + f * 0.3, y + rise(v) + f, -mix(d / 2, 0, v) * q - Math.sign(q) * f * 0.3]; },
			slope = Math.hypot(d / 2, h),
			fall = 0.05 + d * 0.006;
		[0, Math.PI].forEach((a, i) => put(0, 0, 0, a, () => {
			// [surface, its width, how far up it runs]
			[[front, w, cut, sides[i * 2]], [end, d, top, sides[i * 2 + 1]]].forEach(([f, W, V, shown]) => {
				if (!shown) return;
				K.add(cloth(nu, nv, (u, v) => f(u, v * V), W, slope * V), c, { m: 3 });
				const down = (u, k, t) => { const q = f(u, 0), z = 1 - t / (d / 2); return [f === front ? q[0] * (1 - t / (w / 2)) : q[0] - t, q[1] - k, f === front ? q[2] - t : q[2] * z]; };
				K.add(cloth(nu, 1, (u, v) => down(u, v * fall * 2, v * 0.04), W, 1), board);
				K.add(cloth(nu, 1, (u, v) => down(u, fall * (2 + v * 1.6), 0.05 + v * 0.05), W * 3, 1), dots, { m: 9 });
				K.add(cloth(nu, 1, (u, v) => { const q = down(u, fall * 2, 0.02), e = down(u, 0, deep); return [mix(q[0], e[0], v), mix(q[1], y - drop, v), mix(q[2], e[2], v)]; }, W, 1), under, { m: 7 });
			});
			const hip = (u, V0, V1, n) => TUBE([...Array(n + 1)].map((_, k) => { const q = front(u, mix(V0, V1, k / n)); return [q[0], q[1] + thin * 0.7, q[2]]; }), thin, n * 2, 5);
			[0, 1].forEach((u) => {
				if (!sides[i * 2] && !sides[(i * 2 + (u ? 1 : 3)) % 4]) return;
				K.add(hip(u, 0, cut, 5), ridge);
				// the beasts that sit on the corner of a hip, and the bigger one above them
				for (let k = 0; k < beasts; k++) { const q = front(u, 0.04 + k * 0.055); K.add(new T.ConeGeometry(thin * 0.8, thin * 2.6, 4), ridge, { p: [q[0], q[1] + thin * 2.4, q[2]] }); }
				if (beasts) { const q = front(u, 0.08 + beasts * 0.06); K.add(BX(thin * 1.6, thin * 4, thin * 2.2), ridge, { p: [q[0], q[1] + thin * 2.4, q[2]], r: [0, (u ? 1 : -1) * 0.78, 0] }); }
			});
			if (cut < 1) return;
			if (gable) {
				// the upright gable: a painted field with gilt scrolls, and boards along the rakes
				const x = L / 2 - 0.22 - thin, V = [...Array(6)].map((_, k) => mix(G, 1, k / 5)), z = (v) => mix(d / 2, 0, v),
					s = new T.Shape(V.map((v) => new T.Vector2(z(v), y + rise(v) - 0.05)).concat(V.slice(0, 5).reverse().map((v) => new T.Vector2(-z(v), y + rise(v) - 0.05)))), g = z(G), H = h - rise(G);
				K.add(new T.ShapeGeometry(s, 1), field, { p: [x, 0, 0], r: [0, Math.PI / 2, 0] });
				[-1, 1].forEach((e) => {
					K.add(cloth(5, 1, (u, v) => { const q = mix(G, 1, u), t = v * H * 0.17; return [L / 2 + 0.03, y + rise(q) - 0.02 - t, e * z(q)]; }), board);
					K.add(cloth(5, 1, (u, v) => { const q = mix(G, 1, u); return [mix(L / 2 + 0.03, x, v), y + rise(q) - 0.02 - H * 0.17, e * z(q)]; }), board);
				});
				// each scroll is a flat ring left open, [across, up, radius, where it opens, how long, how thick], mirrored to the other side
				[-1, 1].forEach((e) => {
					[[0.09, 0.17, 0.11, -2.6, 4.6, 0.42], [0.2, 0.21, 0.09, 0.6, 3.6, 0.45], [0.3, 0.13, 0.075, 2.4, 4.4, 0.45], [0.4, 0.17, 0.07, -0.4, 3.8, 0.5], [0.5, 0.1, 0.05, 2.4, 4.4, 0.5], [0.29, 0.31, 0.06, -0.6, 4, 0.5], [0.07, 0.42, 0.085, -2.4, 4.6, 0.42], [0.17, 0.44, 0.055, 0.8, 4, 0.5], [0.05, 0.62, 0.05, -2.4, 4.6, 0.5], [0.11, 0.58, 0.035, 0.8, 4, 0.55]].forEach(([a, b, r, from, arc, t]) =>
						K.add(new T.RingGeometry(r * H * (1 - t), r * H, 10, 1, e > 0 ? Math.PI - from - arc : from, arc), gold, { p: [x + 0.04, y + rise(G) + b * H, e * a * g], r: [0, Math.PI / 2, 0] }));
					// the leaves they run out into
					[[0.63, 0.08, 0.075, 0.35], [0.36, 0.29, 0.06, 0.9], [0.24, 0.43, 0.05, 0.9], [0.14, 0.09, 0.06, 0]].forEach(([a, b, l, up]) => K.add(new T.CircleGeometry(l * H, 6), gold, { p: [x + 0.045, y + rise(G) + b * H, e * a * g], r: [0, Math.PI / 2, e * up, 'YXZ'], s: [1.3, 0.42, 1] }));
				});
				[[0.27, 0.05, 1.5], [0.47, 0.045, 1.3], [0.71, 0.04, 2.2]].forEach(([b, l, k]) => K.add(new T.CircleGeometry(l * H, 8), gold, { p: [x + 0.05, y + rise(G) + b * H, 0], r: [0, Math.PI / 2, 0], s: [1, k, 1] }));
			}
			if (ends) tail(ends, ridge, [L / 2 - 0.12 * ends, y + h + thin, 0], 0);
		}));
		if (cut < 1) K.add(BX(halfX(cut) * 2 - 0.1, 0.1, mix(d / 2, 0, cut) * 2 - 0.1), deck, { p: [0, y + rise(cut) - 0.06, 0] });
		else K.add(BX(L, thin * 3.4, thin * 2), ridge, { p: [0, y + h + thin * 1.1, 0] });
	};
	/** A plaque that hangs under an eave, its board upright and leaning forward: `rim` round `edge` round `face`. */
	const plaque = (w, h, p, { rim = '#e3b04b', edge = '#b3261e', face = '#1f4a63', tip = 0.14 } = {}) => {
		put(...p, 0, () => {
			const r = [tip, 0, 0], at = (k) => [0, -Math.sin(tip) * k, Math.cos(tip) * k];
			K.add(BX(w, h, 0.12), rim, { r }).add(BX(w * 0.68, h * 0.78, 0.05), edge, { r, p: at(0.07) }).add(BX(w * 0.54, h * 0.68, 0.05), face, { r, p: at(0.09) });
			// the scalloped edge of its frame
			for (let i = 0; i < 4; i++) [-1, 1].forEach((s) => K.add(CY(w * 0.09, w * 0.09, 0.1, 6), rim, { r: [Math.PI / 2 + tip, 0, 0], p: [s * w * 0.48, (i - 1.5) * h * 0.27, -(i - 1.5) * h * 0.27 * -Math.sin(tip)] }));
		});
	};
	return { lean, block, quad, fence, flight, brackets, tail, tiles, plaque };
}
