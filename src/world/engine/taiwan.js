// More of Taiwan: buildings anyone there would know, modelled from photographs.
import * as T from 'three';
import { palace } from './palace.js';

/** Shapes that several buildings share: a hipped roof with sweeping corners, wall panels with holes, local turns. */
export function masonry(K, B) {
	const { BX, CY, TUBE } = B,
		mix = (a, b, t) => a + (b - a) * t;
	/** Builds `f` in a place of its own: moved to (x, y, z) and turned by ry inside the building. */
	const put = (x, y, z, ry, f) => {
		const M = K.base.clone();
		K.base.multiply(new T.Matrix4().makeRotationY(ry).setPosition(x, y, z));
		f();
		K.base.copy(M);
	};
	/** A surface over (u, v) from 0 to 1, its texture laid out in metres. */
	const cloth = (nu, nv, f, wide = 1, long = 1) => {
		const g = new T.PlaneGeometry(1, 1, nu, nv),
			P = g.attributes.position,
			U = g.attributes.uv;
		for (let i = 0; i < P.count; i++) {
			const u = P.getX(i) + 0.5,
				v = 0.5 - P.getY(i);
			P.setXYZ(i, ...f(u, v));
			U.setXY(i, u * wide, (1 - v) * long);
		}
		g.computeVertexNormals();
		return g;
	};
	/**
	 * A hipped roof over w × d with a ridge L long, h high, sweeping up by `lift` at its corners.
	 * `ends` puts ornaments on the ridge; `eave` is the painted beam work below.
	 */
	const roof = (w, d, L, h, y, { c = '#d98a3d', ridge = '#c8742e', eave = '#2f7d6d', lift = 0.7, ends = 0, deep = 1.5, up = 0 } = {}) => {
		const side = (W, D, l, e) => (u, v) => {
			const q = 2 * u - 1,
				x = mix(W / 2, l, v) * q,
				z = mix(D / 2, e, v);
			return [x, y + h * v ** 1.4 + lift * Math.abs(q) ** 3.2 * (1 - v) ** 2 + up * Math.abs(q) ** 2.4 * v, z];
		};
		const slope = Math.hypot(d / 2, h),
			front = side(w, d, L / 2, 0),
			end = side(d, w, 0.001, L / 2);
		[0, Math.PI].forEach((a) =>
			put(0, 0, 0, a, () => {
				K.add(cloth(28, 10, front, w, slope), c, { m: 3 });
				K.add(cloth(20, 10, (u, v) => { const [p, q, r] = end(u, v); return [r, q, -p]; }, d, slope), c, { m: 3 });
				// the painted timber under the eaves, narrowing to the wall
				const under = (W, D, turn) => cloth(20, 1, (u, v) => {
					const q = 2 * u - 1, k = mix(1, 1 - (deep * 2) / D, v), x = mix(W / 2, W / 2 - deep, v) * q, z = (D / 2) * k, hy = y - 0.06 + lift * Math.abs(q) ** 3.2 * (1 - v) ** 2 - v * 0.55;
					return turn ? [z, hy, -x] : [x, hy, z];
				}, W * 1.8, 1);
				K.add(under(w, d, 0), eave, { m: 9 }).add(under(d, w, 1), eave, { m: 9 });
				const line = (f, n) => TUBE([...Array(n + 1)].map((_, i) => f(i / n)), 0.13, n * 2, 6);
				K.add(line((t) => front(t, 0), 14), ridge).add(line((t) => { const [p, q, r] = end(t, 0); return [r, q, -p]; }, 14), ridge);
				[0, 1].forEach((u) => K.add(line((t) => { const p = front(u, t); return [p[0], p[1] + 0.1, p[2]]; }, 8), ridge));
			})
		);
		if (L > 0.1) {
			const top = [...Array(9)].map((_, i) => { const q = (i / 8) * 2 - 1; return [(q * L) / 2, y + h + 0.16 + up * Math.abs(q) ** 2.4, 0]; });
			K.add(TUBE(top, 0.24, 20, 6), ridge);
			if (ends) [-1, 1].forEach((s) => K.add(TUBE([[(s * L) / 2, y + h + up, 0], [s * (L / 2 + 0.2 * ends), y + h + up + 0.6 * ends, 0], [s * (L / 2 - 0.15 * ends), y + h + up + 1.05 * ends, 0]], 0.17, 10, 6), ridge));
		}
	};
	/** A slab `t` thick: an outline with holes, both as functions that draw on a path. */
	const slab = (outline, holes, t) => {
		const s = new T.Shape();
		outline(s);
		holes.forEach((f) => {
			const p = new T.Path();
			f(p);
			s.holes.push(p);
		});
		return new T.ExtrudeGeometry(s, { depth: t, bevelEnabled: false, curveSegments: 14 }).translate(0, 0, -t / 2);
	};
	const rect = (x0, y0, x1, y1) => (p) => p.moveTo(x0, y0).lineTo(x1, y0).lineTo(x1, y1).lineTo(x0, y1).lineTo(x0, y0);
	/** An archway w wide, springing at y1. */
	const arch = (x, w, y0, y1) => (p) => {
		p.moveTo(x - w / 2, y0);
		p.lineTo(x + w / 2, y0);
		p.lineTo(x + w / 2, y1);
		p.absarc(x, y1, w / 2, 0, Math.PI, false);
		p.lineTo(x - w / 2, y0);
	};
	/** A square block that narrows upwards. */
	const taper = (w, w2, h) => CY(w2 / Math.SQRT2, w / Math.SQRT2, h, 4).rotateY(Math.PI / 4);
	/** A stone railing from (x0, z) to (x1, z). */
	const rail = (x0, x1, y, z, c = '#f7f5ef') => {
		const n = Math.max(1, Math.round(Math.abs(x1 - x0) / 1.3));
		for (let i = 0; i <= n; i++) K.add(BX(0.24, 0.95, 0.24), c, { p: [mix(x0, x1, i / n), y + 0.46, z] });
		K.add(BX(Math.abs(x1 - x0), 0.16, 0.16), c, { p: [(x0 + x1) / 2, y + 0.74, z] }).add(BX(Math.abs(x1 - x0), 0.4, 0.09), c, { p: [(x0 + x1) / 2, y + 0.34, z] });
	};
	return { put, cloth, roof, slab, rect, arch, taper, rail, mix };
}

export function taiwan(K, at, B, solids, sign) {
	const { BX, CY, SP, LA, TUBE, O, lantern } = B,
		{ put, cloth, roof, slab, rect, arch, mix } = masonry(K, B),
		{ lean, block, quad, fence, flight, brackets, tiles, plaque } = palace(K, B),
		WHITE = '#f8f6f0',
		TAU = Math.PI * 2;
	const done = () => K.base.identity();

	/**
	 * Chiang Kai-shek Memorial Hall. A white hall of four battered corner piers with walls set back between them, a tall
	 * arch in the front one only; a double octagonal roof, flat side to the front; three terraces with stairs on the front
	 * and both sides, none at the back.
	 */
	const cks = (x, z, ry) => {
		const y = at(x, z) - 0.1,
			TILE = '#283f7d', RIDGE = '#1b2a58', PALE = '#ebe8df', P = 3.5;
		O(x, y, z, ry);
		// the terraces: [half width, foot, top], the lowest with a battered wall
		K.add(block(quad(-13.6, 13.6, -13.6, 13.6), quad(-13.2, 13.2, -13.2, 13.2), -1, 1.9), '#e6e3d9', { m: 14 });
		[[11.7, 1.9, 2.7], [10.2, 2.7, P]].forEach(([a, lo, hi]) => K.add(block(quad(-a, a, -a, a), quad(-a, a, -a, a), lo, hi), '#e9e6dc', { m: 14 }));
		[[13.2, 1.9], [11.7, 2.7], [10.2, P]].forEach(([a, h]) => {
			K.add(BX(a * 2 + 0.16, 0.12, a * 2 + 0.16), PALE, { p: [0, h - 0.05, 0] });
			const b = a - 0.12;
			fence([-b, h, -b], [b, h, -b]);
			[-1, 1].forEach((s) => {
				fence([s * 6.25, h, b], [s * b, h, b], { ends: h === P });
				fence([s * b, h, -b], [s * b, h, -1.45], { ends: h === P });
				fence([s * b, h, 1.45], [s * b, h, b], { ends: h === P });
			});
		});
		// the front stairs: two grey flights, and between them the white ramp in relief
		[-1, 1].forEach((s) => flight(3.75, s * 4.2, 10.2, P, 17.6, 0.1, 24, ['#a3a29d', '#969590']));
		const back = Math.atan2(P - 0.1, 7.4), long = Math.hypot(P - 0.1, 7.4);
		K.add(block([[-2.32, 17.6], [2.32, 17.6], [2.32, 10.2], [-2.32, 10.2]], [[-2.32, 17.55], [2.32, 17.55], [2.32, 10.2], [-2.32, 10.2]], -0.5, 0.12, false), WHITE);
		lean(0, 0.14, 17.6, back, () => {
			K.add(BX(4.64, long, 0.16), WHITE, { p: [0, long / 2, 0], m: 1 });
			// a scrolled border round the field
			[-1.86, 1.86].forEach((a) => K.add(BX(0.07, long - 0.5, 0.05), '#d3cfc3', { p: [a, long / 2, 0.1] }));
			[0.32, long - 0.32].forEach((b) => K.add(BX(3.79, 0.07, 0.05), '#d3cfc3', { p: [0, b, 0.1] }));
			// the sun with twelve rays, in the middle near the top, and clouds round it
			K.add(CY(0.36, 0.36, 0.07, 20), '#d9d5ca', { p: [0, long - 1.75, 0.11], r: [Math.PI / 2, 0, 0] }).add(new T.TorusGeometry(0.42, 0.035, 4, 20), '#c4bfb1', { p: [0, long - 1.75, 0.11] });
			for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; K.add(new T.ConeGeometry(0.1, 0.36, 4), '#cfcabd', { p: [Math.sin(a) * 0.66, long - 1.75 + Math.cos(a) * 0.66, 0.1], r: [0, 0, -a], s: [1, 1, 0.4] }); }
			[[-1.25, 1.1], [1.25, 1.1], [-1.4, 2.4], [1.4, 2.4], [-0.75, 2.95], [0.75, 2.95]].forEach(([a, b]) => { for (let i = 0; i < 3; i++) K.add(new T.TorusGeometry(0.2 - (i % 2) * 0.05, 0.035, 4, 9, 3.6), '#d3cfc3', { p: [a + (i - 1) * 0.27, long - b + (i % 2) * 0.09, 0.09] }); });
			// waves, row behind row, down to the foot
			for (let j = 0; j < 8; j++) for (let i = 0; i < 6 - (j % 2); i++) K.add(new T.TorusGeometry(0.29, 0.04, 4, 8, Math.PI), j % 2 ? '#d3cfc3' : '#dedacf', { p: [(i - (5 - (j % 2)) / 2) * 0.62, 0.55 + j * 0.52, 0.09] }).add(new T.TorusGeometry(0.15, 0.035, 4, 7, Math.PI), '#d3cfc3', { p: [(i - (5 - (j % 2)) / 2) * 0.62, 0.55 + j * 0.52, 0.09] });
		});
		[-6.15, -2.32, 2.32, 6.15].forEach((a) => fence([a, P, 10.1], [a, 0.1, 17.7], { step: 1 }));
		// a marble lion on each side of the foot
		[-1, 1].forEach((s) => put(s * 7.6, 0, 17, 0, () => {
			K.add(BX(1, 0.8, 1.3), '#dcd8cc', { p: [0, 0.4, 0] }).add(BX(1.12, 0.12, 1.42), WHITE, { p: [0, 0.82, 0] })
				.add(SP(0.34, 9, 7), WHITE, { p: [0, 1.2, -0.2], s: [0.95, 1, 1.25] }).add(SP(0.3, 9, 7), WHITE, { p: [0, 1.5, 0.12], s: [1, 1.2, 0.9] })
				.add(SP(0.3, 9, 7), PALE, { p: [0, 1.85, 0.24] }).add(SP(0.22, 8, 6), WHITE, { p: [0, 1.82, 0.42] }).add(BX(0.2, 0.1, 0.12), '#cfcabd', { p: [0, 1.74, 0.6] });
			[-1, 1].forEach((e) => K.add(CY(0.09, 0.11, 0.62, 6), WHITE, { p: [e * 0.17, 1.15, 0.42] }).add(SP(0.07, 6, 5), PALE, { p: [e * 0.2, 2.1, 0.2] }));
			K.add(SP(0.16, 8, 6), PALE, { p: [-s * 0.24, 0.98, 0.52] });
		}));
		// the stairs on both sides, that run out over the terraces, with a dark arch into the ground floor each side of them
		[-1, 1].forEach((s) => put(0, 0, 0, (s * Math.PI) / 2, () => {
			flight(2.7, 0, 10.2, P, 16, 0.1, 20, ['#b9b7b0', '#aaa8a1']);
			[-1.42, 1.42].forEach((a) => {
				fence([a, P, 10.1], [a, 0.1, 16.1], { step: 1 });
				K.add(block([[a - 0.09, 16], [a + 0.09, 16], [a + 0.09, 10], [a - 0.09, 10]], [[a - 0.09, 15.9], [a + 0.09, 15.9], [a + 0.09, 10], [a - 0.09, 10]], -0.4, 0.1), PALE);
			});
			[-3.1, 3.1].forEach((a) => {
				K.add(slab(arch(a, 2, 0, 0.85), [arch(a, 1.4, 0.01, 0.8)], 0.3), PALE, { p: [0, 0, 13.42] }).add(slab(arch(a, 1.42, 0, 0.8), [], 0.05), '#3b2f2b', { p: [0, 0, 13.52] });
				K.add(BX(0.04, 1.4, 0.05), '#8d6a3c', { p: [a, 0.7, 13.56] });
			});
		}));
		// the hall: corner piers that lean in as they rise, and the walls set back between them
		const H = 6.95;
		[[1, 1], [1, -1], [-1, -1], [-1, 1]].forEach(([a], i) => put(0, P, 0, (i * Math.PI) / 2, () => {
			K.add(block(quad(3.6, 8.5, 3.6, 8.5), quad(3.6, 7.42, 3.6, 7.42), 0, 6.35), WHITE, { m: 14 });
			K.add(BX(3.98, 0.42, 3.98), PALE, { p: [5.55, 6.52, 5.55], m: 14 });
			// the fret cut on the outer corner of the coping
			K.add(BX(0.9, 0.14, 0.9), PALE, { p: [7.1, 6.8, 7.1] });
			[[7.25, 7.56, 0], [7.56, 7.25, 1]].forEach(([p, q, e]) => K.add(BX(e ? 0.04 : 0.5, 0.05, e ? 0.5 : 0.04), '#c9c5b8', { p: [p, 6.6, q] }).add(BX(e ? 0.04 : 0.05, 0.2, e ? 0.05 : 0.04), '#c9c5b8', { p: [e ? p : p - 0.25, 6.52, e ? q - 0.25 : q] }));
			if (a && i) K.add(BX(7.3, H, 0.3), WHITE, { p: [0, H / 2, 6.9], m: 14 });
		}));
		K.add(BX(14, 0.2, 14), '#d8d4c9', { p: [0, P + H - 0.12, 0] });
		// the front wall and its arch, framed by a band of fretwork that stands on two blocks
		put(0, P, 0, 0, () => {
			K.add(slab((p) => rect(-3.65, 0, 3.65, H)(p), [arch(0, 3.6, 0.001, 2.55)], 0.3), WHITE, { p: [0, 0, 6.9], m: 14 });
			K.add(slab(arch(0, 4.64, 0, 2.55), [arch(0, 3.6, 0.001, 2.55)], 0.2), '#e2ded2', { p: [0, 0, 7.12] });
			for (let i = 0; i < 25; i++) { const t = i / 24, a = Math.PI * t; K.add(BX(0.2, 0.2, 0.04), '#c9c4b6', { p: [-Math.cos(a) * 2.06, 2.55 + Math.sin(a) * 2.06, 7.23], r: [0, 0, -a] }); }
			[-1, 1].forEach((s) => {
				for (let i = 0; i < 7; i++) K.add(BX(0.2, 0.2, 0.04), '#c9c4b6', { p: [s * 2.06, 0.75 + i * 0.27, 7.23] });
				K.add(BX(0.66, 0.42, 0.42), PALE, { p: [s * 2.08, 0.21, 7.2] }).add(BX(0.76, 0.1, 0.5), WHITE, { p: [s * 2.08, 0.46, 7.2] });
				// the doors stand open against the sides
				K.add(BX(0.1, 3.9, 1.7), '#8f5a2c', { p: [s * 1.76, 1.95, 5.9], m: 7 });
				for (let i = 0; i < 4; i++) K.add(BX(0.04, 0.1, 1.5), '#d9a94e', { p: [s * 1.69, 0.6 + i * 0.9, 5.9] });
				// a flag each side of the statue
				K.add(CY(0.025, 0.025, 1.9, 5), '#d9c27a', { p: [s * 1.25, 0.95, 3.6] }).add(BX(0.2, 1, 0.06), '#c8202c', { p: [s * 1.25, 1.2, 3.62] }).add(BX(0.21, 0.32, 0.07), '#22409a', { p: [s * 1.25, 1.6, 3.62] });
			});
			// inside: a marble hall under a gilt ceiling, and the bronze figure seated at its end
			K.add(BX(5.4, 5, 0.1), '#eadcb4', { p: [0, 2.5, 2.9], m: 14 }).add(BX(5.4, 0.08, 4), '#9e2b25', { p: [0, 0.05, 4.9] }).add(BX(5.4, 0.1, 4), '#a87c38', { p: [0, 4.7, 4.9] }).add(CY(1, 1, 0.08, 8), '#fff0b8', { p: [0, 4.62, 4.9], m: 6 });
			[-2.7, 2.7].forEach((a) => K.add(BX(0.1, 5, 4), '#e4d6ae', { p: [a, 2.5, 4.9], m: 14 }));
			K.add(BX(1.5, 0.75, 1), WHITE, { p: [0, 0.42, 3.6] }).add(BX(1, 0.32, 0.05), '#33456e', { p: [0, 0.42, 4.12] });
			const br = '#5c4326';
			K.add(BX(1.05, 0.45, 0.6), br, { p: [0, 1, 3.6] }).add(BX(0.95, 1.05, 0.16), br, { p: [0, 1.5, 3.35] }).add(CY(0.24, 0.42, 0.85, 8), br, { p: [0, 1.55, 3.58] }).add(SP(0.19, 9, 7), br, { p: [0, 2.14, 3.62], s: [0.9, 1.1, 1] });
			[-1, 1].forEach((s) => K.add(BX(0.16, 0.14, 0.62), br, { p: [s * 0.44, 1.42, 3.72] }).add(CY(0.12, 0.14, 0.5, 6), br, { p: [s * 0.18, 1, 3.95] }));
			for (let i = 0; i < 3; i++) K.add(BX(7.1 - i * 0.1, 0.12, 0.3), '#c9c6bd', { p: [0, 0.3 - i * 0.12, 7.6 + i * 0.3] });
		});
		// the plaque over the arch hangs from the eave across the top of the wall
		put(0, P + 6.95, 7.3, 0, () => {
			K.add(BX(1.36, 1.8, 0.22), '#d8b3a2', { r: [0.12, 0, 0] }).add(BX(0.86, 1.3, 0.06), '#5a2622', { r: [0.12, 0, 0], p: [0, -0.02, 0.12] });
			for (let i = 0; i < 6; i++) [-1, 1].forEach((s) => K.add(CY(0.15, 0.15, 0.2, 6), '#d8b3a2', { p: [s * 0.66, (i - 2.5) * 0.31, -(i - 2.5) * -0.037], r: [Math.PI / 2 + 0.12, 0, 0] }));
		});
		// a ring of the octagonal roofs, eaves [R corner, y], up to [r, y + h]
		const eight = (R, r, h, b, wall, foot) => {
			const f = (u, v) => {
				const k = u * 8,
					a = (u + 1 / 16) * TAU,
					n = ((k % 1) + 1) % 1,
					e = Math.abs(2 * n - 1),
					w = Math.cos(Math.PI / 8) / Math.cos((n - 0.5) * (Math.PI / 4)),
					o = 0.55 * e ** 4 * (1 - v) ** 2,
					q = mix(R, r, v) * w + o * 0.35;
				return [Math.sin(a) * q, b + h * v ** 1.38 + o, Math.cos(a) * q];
			},
				ring = (k, d) => (u) => { const [a, c, e] = f(u, 0); return [a * k, c + d, e * k]; },
				band = (p, q, c, o, uv) => K.add(cloth(48, 1, (u, v) => { const s = p(u), t = q(u); return [mix(s[0], t[0], v), mix(s[1], t[1], v), mix(s[2], t[2], v)]; }, uv, 1), c, o);
			K.add(cloth(64, 7, f, R * 6, Math.hypot(R - r, h)), TILE, { m: 3 });
			// tile ends, a white board, the rafters, and the brackets that carry them
			band(ring(1.004, 0.03), ring(1.004, -0.08), RIDGE, { m: 9 }, R * 14);
			band(ring(1, -0.08), ring(0.995, -0.24), WHITE, {}, R * 6);
			band(ring(0.995, -0.24), ring(0.985, -0.36), '#8f9a9c', { m: 9 }, R * 16);
			const top = (u) => { const [a, , e] = f(u, 0), k = (wall + 0.25) / R; return [a * k, b - 0.05, e * k]; };
			band(ring(0.985, -0.3), top, '#dfe1da', { m: 7 }, R * 7);
			K.add(CY(wall, wall, b - foot, 8).rotateY(Math.PI / 8), '#a4afb0', { p: [0, (foot + b) / 2, 0] });
			for (let i = 0; i < 8; i++) {
				put(0, 0, 0, (i / 8) * TAU, () => {
					const s = wall * Math.sin(Math.PI / 8), g = wall * Math.cos(Math.PI / 8), hi = b - 0.12 - foot;
					for (let j = 0; j < 5; j++) for (let k = 0; k < 4; k++) K.add(BX(0.14 + k * 0.11, (hi / 4) * 0.7, 0.24 + k * 0.27), k % 2 ? '#c6cdc8' : '#e4e6df', { p: [((j - 2) / 2) * (s - 0.35), foot + ((k + 0.5) * hi) / 4, g + 0.1 + k * 0.13] });
				});
				put(0, 0, 0, ((i + 0.5) / 8) * TAU, () => {
					for (let k = 0; k < 4; k++) K.add(BX(0.3 + k * 0.16, ((b - 0.12 - foot) / 4) * 0.7, 0.3 + k * 0.34), k % 2 ? '#c6cdc8' : '#e4e6df', { p: [0, foot + ((k + 0.5) * (b - 0.12 - foot)) / 4, wall + 0.05 + k * 0.17] });
					// the beam that carries the corner, capped dark, and the beasts above it
					K.add(BX(0.24, 0.24, R - wall), PALE, { p: [0, b + 0.05, (R + wall) / 2 + 0.05], r: [-0.12, 0, 0] }).add(CY(0.17, 0.17, 0.14, 8), RIDGE, { p: [0, b + 0.24, R + 0.2], r: [Math.PI / 2, 0, 0] });
				});
				const c = (t) => { const p = f(i / 8, t); return [p[0], p[1] + 0.07, p[2]]; };
				K.add(TUBE([0, 0.12, 0.3, 0.55, 1].map(c), 0.12, 9, 5), RIDGE);
				for (let k = 0; k < 5; k++) { const q = c(0.02 + k * 0.045 * (6 / (R - r + 2))); K.add(new T.ConeGeometry(0.08, 0.28, 4), RIDGE, { p: [q[0], q[1] + 0.22, q[2]] }); }
				const q = c(0.3); K.add(BX(0.16, 0.4, 0.3), RIDGE, { p: [q[0], q[1] + 0.22, q[2]], r: [0, ((i + 0.5) / 8) * TAU, 0] });
			}
		};
		eight(8.55, 5.9, 1.35, P + 8, 6.7, P + H);
		eight(7.65, 0.55, 4.2, P + 11, 5.75, P + 9.25);
		// the copper ball: a flaring foot, rings, a bowl with a flat crown, and the lightning rod
		K.add(LA([[0.62, 0], [0.5, 0.12], [0.44, 0.3], [0.5, 0.36], [0.5, 0.44], [0.42, 0.5], [0.44, 0.6], [0.62, 0.9], [0.7, 1.2], [0.68, 1.42], [0.52, 1.6], [0.2, 1.68], [0, 1.7]], 20), '#c2622c', { p: [0, P + 15.1, 0], k: 1 }).add(CY(0.02, 0.03, 0.6, 5), '#7d8a94', { p: [0, P + 17.1, 0] });
		done();
		const S = solids;
		S.box(x, z, ry, 27, 27, y - 3, y + 1.9);
		S.box(x, z, ry, 23.4, 23.4, y, y + 2.7);
		S.box(x, z, ry, 20.4, 20.4, y, y + P);
		// the stairs, in rises that Willy can jump
		for (let i = 0; i < 7; i++) S.box(x, z, ry, 12.6, 1.06, y - 2, y + P - (i + 0.5) * 0.5, 0, 10.7 + i * 1.06);
		for (let i = 0; i < 6; i++) S.box(x, z, ry, 32 - i * 1.95, 3, y - 2, y + 0.3 + i * 0.55);
		[-7.6, 7.6].forEach((a) => S.box(x, z, ry, 1.2, 1.5, y - 1, y + 2.2, a, 17));
		S.box(x, z, ry, 17, 17, y + 3, y + P + 3.4);
		S.box(x, z, ry, 15.9, 15.9, y + 3, y + P + 7);
		S.round(x, z, 8.7, y + P + 6.9, y + P + 9.3);
		S.round(x, z, 7.8, y + P + 9.2, y + P + 12.4);
		S.round(x, z, 4.4, y + P + 12, y + P + 13.9);
		S.round(x, z, 1.9, y + P + 13.5, y + P + 17.4);
	};

	/**
	 * Liberty Square's gate: six pillars on high bases with scrolled drum stones before and behind, five arches, and eleven
	 * blue roofs: a big one over each bay, a small one over each pillar between them, and one at each end.
	 */
	const gate = (x, z, ry) => {
		const y = at(x, z) - 0.05,
			PALE = '#e6e2d8', CUT = '#cfcabd',
			// arches: middle, width, top; the wall between the pillars up to `wall`; then the neck and its roof
			bays = [[0, 5.35, 5.5, 7.55], [-6.6, 4.5, 4.85, 7.2], [6.6, 4.5, 4.85, 7.2], [-11.75, 3.3, 4.25, 6.9], [11.75, 3.3, 4.25, 6.9]],
			necks = [[0, 4.9, 9.85], [-6.6, 3.4, 8.95], [6.6, 3.4, 8.95], [-11.75, 2.25, 8.45], [11.75, 2.25, 8.45]],
			// roofs: middle, eave width, depth, ridge, eave height, rise
			roofs = [[0, 8.5, 4.3, 4.6, 10.95, 1.5], [-6.6, 6.7, 3.8, 3.5, 9.98, 1.25], [6.6, 6.7, 3.8, 3.5, 9.98, 1.25], [-11.8, 5.2, 3.4, 2.7, 9.3, 1.05], [11.8, 5.2, 3.4, 2.7, 9.3, 1.05]],
			posts = [[3.75, 7.75], [9.5, 7.4], [13.95, 7.05]],
			small = [[3.62, 2.1, 7.95], [9.45, 2.05, 7.55]],
			look = { c: '#2c4688', ridge: '#1b2a58', board: WHITE, dots: '#8f9a9c', under: '#dfe1da', beasts: 2, thin: 0.075, nu: 12, nv: 4, lift: 0.4, p: 1.25 };
		// reliefs are flat pieces a finger's breadth before the stone
		const flat = (w, h) => new T.PlaneGeometry(w, h);
		O(x, y, z, ry);
		bays.forEach(([a, w, h, top], i) => {
			const L = i ? (i < 3 ? 4.86 : 3.6) : 6.7, s = h - w / 2, g = top - h - 0.32;
			// open below, so its outline runs down one leg, over the arch and down the other
			const hollow = (p, x0, x1, y1, r) => { p.moveTo(x0, 2); p.lineTo(-r, 2); p.lineTo(-r, s); p.absarc(0, s, r, Math.PI, 0, true); p.lineTo(r, 2); p.lineTo(x1, 2); p.lineTo(x1, y1); p.lineTo(x0, y1); p.lineTo(x0, 2); };
			K.add(slab((p) => hollow(p, -L / 2, L / 2, top, w / 2), [], 1), WHITE, { p: [a, 0, 0], m: 1 });
			[-1, 1].forEach((f) => put(a, 0, 0, f > 0 ? 0 : Math.PI, () => {
				// the carved band round the arch, down to the pillar's base
				const R = w / 2 + 0.31;
				K.add(slab((p) => { p.moveTo(-R, 2.1); p.lineTo(-w / 2, 2.1); p.lineTo(-w / 2, s); p.absarc(0, s, w / 2, Math.PI, 0, true); p.lineTo(w / 2, 2.1); p.lineTo(R, 2.1); p.lineTo(R, s); p.absarc(0, s, R, 0, Math.PI, false); p.lineTo(-R, 2.1); }, [], 0.1), PALE, { p: [0, 0, 0.53] });
				const n = Math.round(w * 4.4);
				for (let k = 0; k <= n; k++) { const q = (k / n) * Math.PI; K.add(flat(0.1, 0.17), CUT, { p: [-Math.cos(q) * (w / 2 + 0.16), s + Math.sin(q) * (w / 2 + 0.16), 0.605], r: [0, 0, Math.PI / 2 - q + 0.5] }); }
				// three friezes: long lozenges between flowers, and a row of characters for long life between the two
				const b = h + 0.36, W = L - 0.3;
				[[b + g * 0.16, g * 0.26], [b + g * 0.86, g * 0.26]].forEach(([v, t]) => {
					K.add(BX(W * 0.42, t, 0.06), PALE, { p: [0, v, 0.53] }).add(BX(W * 0.38, t * 0.55, 0.04), WHITE, { p: [0, v, 0.56] });
					[-1, 1].forEach((e) => {
						K.add(BX(t * 0.74, t * 0.74, 0.06), PALE, { p: [e * W * 0.21, v, 0.525], r: [0, 0, 0.785] }).add(BX(W * 0.2, t, 0.05), PALE, { p: [e * W * 0.39, v, 0.525] });
						for (let k = 0; k < 3; k++) K.add(new T.CircleGeometry(t * 0.32, 7), CUT, { p: [e * W * (0.32 + k * 0.065), v, 0.575] });
					});
				});
				K.add(BX(W, g * 0.32, 0.05), PALE, { p: [0, b + g * 0.51, 0.525] });
				const m = Math.round(W / 0.34);
				for (let k = 0; k < m; k++) K.add(flat(0.18, g * 0.21), CUT, { p: [((k + 0.5) / m - 0.5) * W, b + g * 0.51, 0.575] });
				// the scrolled brackets in the corners beside the arch
				[-1, 1].forEach((e) => [[1.15, 0.2], [0.72, 0.24], [0.36, 0.26]].forEach(([l, t], k) => K.add(BX(l * (w / 5), t, 0.07), PALE, { p: [e * (W / 2 - (l * (w / 5)) / 2), h + 0.24 - k * 0.24, 0.52] })));
			}));
		});
		// the necks over the bays, with peonies in a frame, and the name of the square in the middle one, front and back
		necks.forEach(([a, w, top], i) => {
			const lo = bays[i][3], H = top - lo;
			K.add(BX(w, H, 0.92), WHITE, { p: [a, lo + H / 2, 0], m: 1 }).add(BX(w + 0.12, 0.12, 1), PALE, { p: [a, top - 0.04, 0] });
			[-1, 1].forEach((f) => put(a, 0, 0, f > 0 ? 0 : Math.PI, () => {
				const v = lo + H * 0.46, ph = H * 0.66, pw = w - 0.75;
				K.add(BX(w - 0.5, 0.1, 0.06), PALE, { p: [0, top - 0.2, 0.47] });
				[[0, ph / 2], [0, -ph / 2]].forEach(([p, q]) => K.add(BX(pw + 0.1, 0.1, 0.1), PALE, { p: [p, v + q, 0.48] }));
				[-1, 1].forEach((e) => K.add(BX(0.1, ph, 0.1), PALE, { p: [(e * pw) / 2, v, 0.48] }));
				if (!i) sign('liberty', 3.7, 1.27, [0, v, 0.49]);
				else for (let k = 0; k < 7; k++) { const r = k ? 0.17 : 0.24, q = (k * TAU) / 6; K.add(new T.ConeGeometry(r, 0.09, 7), k % 2 ? CUT : PALE, { p: [k ? Math.cos(q) * pw * 0.3 : 0, v + (k ? Math.sin(q) * ph * 0.24 : 0), 0.49], r: [Math.PI / 2, 0, 0] }); }
			}));
		});
		roofs.forEach(([a, w, d, L, e, h], i) => {
			const [, nw, top] = necks[i];
			put(a, 0, 0, 0, () => {
				// daylight shows between the feet of the brackets, as it does there
				K.add(BX(nw - 0.1, e - top - 0.25, 0.6), '#a4afb0', { p: [0, (e + top + 0.25) / 2, 0] });
				brackets(nw, 0.92, top, e - top - 0.02, d / 2 - 0.75, { every: 0.68, wide: 0.46, rows: i ? 3 : 4, c: ['#c6cdc8', '#e4e6df'] });
				tiles(w, d, L, h, e, { ...look, deep: d / 2 - 0.5, drop: 0.06, ends: 0.42 });
			});
		});
		// the small roofs over the pillars between the bays: only a front and a back, held between the necks
		small.forEach(([a, w, e]) => [-1, 1].forEach((s) => put(s * a, 0, 0, 0, () => {
			K.add(BX(w - 0.3, 0.5, 0.9), PALE, { p: [0, e - 0.3, 0] });
			brackets(w - 0.55, 0.9, e - 0.5, 0.46, 0.5, { every: 0.45, wide: 0.32, sides: 4, spots: [null, [], null, []], c: ['#c6cdc8', '#e4e6df'] });
			tiles(w, 2.4, w, 0.72, e, { ...look, lift: 0.03, deep: 0.75, drop: 0.04, ends: 0, beasts: 0, sides: [1, 0, 1, 0] });
			[-1, 1].forEach((q) => K.add(slab((p) => p.moveTo(-1.1, e).lineTo(1.1, e).lineTo(0, e + 0.72).lineTo(-1.1, e), [], 0.06), WHITE, { p: [q * (w / 2 - 0.04), 0, 0], r: [0, Math.PI / 2, 0] }));
		})));
		posts.forEach(([a, h], i) => [-1, 1].forEach((s) => put(s * a, 0, 0, 0, () => {
			K.add(BX(0.92, h - 2.1, 1.75), WHITE, { p: [0, (h + 2.1) / 2, 0], m: 1 });
			// the base: a battered block with a coping
			K.add(block(quad(-0.98, 0.98, -1.55, 1.55), quad(-0.86, 0.86, -1.42, 1.42), 0, 1.95), '#efece4', { m: 1 }).add(BX(1.95, 0.16, 3.05), WHITE, { p: [0, 2.02, 0] }).add(BX(2.16, 0.3, 3.4), PALE, { p: [0, 0.1, 0] });
			[-1, 1].forEach((f) => put(0, 0, 0, f > 0 ? 0 : Math.PI, () => {
				// a flower at the head of the pillar
				for (let k = 0; k < 5; k++) K.add(new T.CircleGeometry(0.1, 7), CUT, { p: [Math.cos(k * 1.257 + 0.3) * 0.13, h - 0.45 + Math.sin(k * 1.257 + 0.3) * 0.13, 0.9] });
				// the drum stone: a big scroll and a small one, on a plinth
				K.add(BX(1.24, 0.22, 1.9), PALE, { p: [0, 0.16, 2.35] }).add(BX(0.92, 0.75, 0.9), WHITE, { p: [0, 0.6, 1.95] });
				[[0.52, 1.02, 2.05], [0.4, 0.66, 2.75]].forEach(([r, v, q]) => {
					K.add(CY(r, r, 0.98, 16), WHITE, { p: [0, v, q], r: [0, 0, Math.PI / 2] });
					[-1, 1].forEach((e) => K.add(new T.TorusGeometry(r * 0.72, 0.045, 4, 14), CUT, { p: [e * 0.5, v, q], r: [0, Math.PI / 2, 0] }).add(new T.TorusGeometry(r * 0.34, 0.045, 4, 9, 4.8), CUT, { p: [e * 0.5, v, q], r: [0, Math.PI / 2, 0] }));
				});
			}));
			if (i < 2) return;
			// the ends: a roof hipped to the outside, and a stone tenon on the pillar's side
			K.add(BX(0.24, 0.42, 0.4), PALE, { p: [s * 0.55, 5.4, 0] });
			K.add(BX(1.1, 0.3, 1.9), PALE, { p: [s * 0.05, h, 0] });
			brackets(1, 1.8, h + 0.1, 0.5, 0.62, { every: 0.5, wide: 0.36, spots: [null, s > 0 ? null : [], null, s > 0 ? [] : null], c: ['#c6cdc8', '#e4e6df'] });
			put(s * 0.1, 0, 0, 0, () => tiles(2.9, 3.4, 0.5, 0.95, h + 0.66, { ...look, deep: 0.85, drop: 0.04, ends: 0.34 }));
		})));
		done();
		posts.forEach(([a, h]) => [-1, 1].forEach((s) => {
			solids.box(x, z, ry, 2.2, 3.4, y - 2, y + 2.1, s * a, 0);
			solids.box(x, z, ry, 1.26, 6.7, y - 2, y + 1.5, s * a, 0);
			solids.box(x, z, ry, 0.92, 1.75, y, y + h + 1, s * a, 0);
		}));
		// the walls over the arches, stepped to follow their curve, then the necks and the roofs
		bays.forEach(([a, w, h, top], i) => {
			const s = h - w / 2, L = i ? (i < 3 ? 4.86 : 3.6) : 6.7;
			solids.box(x, z, ry, L, 1.1, y + h, y + top, a, 0);
			[0.55, 0.85].forEach((k) => [-1, 1].forEach((e) => { const r = w / 2, q = r * Math.sqrt(1 - k * k), o = L / 2; solids.box(x, z, ry, o - q, 1.1, y + s + r * k, y + h + 0.1, a + (e * (o + q)) / 2, 0); }));
			const [, nw, nt] = necks[i], [ra, rw, rd, rl, e, rh] = roofs[i];
			solids.box(x, z, ry, nw, 1, y + top - 0.1, y + nt + 0.1, a, 0);
			solids.box(x, z, ry, rw - 1.6, rd - 1, y + nt, y + e, ra, 0);
			solids.box(x, z, ry, rw + 0.2, rd + 0.2, y + e - 0.2, y + e + 0.45, ra, 0);
			solids.box(x, z, ry, rl + 0.6, 1.4, y + e, y + e + rh + 0.25, ra, 0);
		});
		small.forEach(([a, w, e]) => [-1, 1].forEach((s) => solids.box(x, z, ry, w, 2.4, y + e - 0.5, y + e + 0.75, s * a, 0)));
		[-1, 1].forEach((s) => solids.box(x, z, ry, 3, 3.5, y + 7.1, y + 8.7, s * 14.05, 0));
	};

	/**
	 * The National Theater and the National Concert Hall, which face each other over the square. Below the roofs they are the
	 * same: a long colonnade on a stone podium, with a lower porch before and behind. The theater, on the east side here, is
	 * roofed with one great hip over a skirt; the concert hall with a tall gabled roof between two lower gabled ends.
	 */
	const theater = (x, z, ry) => {
		const y = at(x, z) - 0.1,
			drama = x > -92,
			GOLD = '#e2a02f', RIDGE = '#cb8128', RED = '#c22a2a', GREEN = '#43988a', WALL = '#d9c8b5', STONE = '#e4e1d8', GILT = '#dcae45',
			F = 1.5, TOP = 3.55, EAVE = 4.75,
			look = { c: GOLD, ridge: RIDGE, dots: '#2f7765', under: '#215a4b', lift: 0.55, deep: 1.45, drop: 0.1 };
		O(x, y, z, ry);
		// the podium: the long body, and the two porches that step out of it
		K.add(block(quad(-9.5, 9.5, -5.8, 5.8), quad(-9.2, 9.2, -5.5, 5.5), -1, F), STONE, { m: 14 }).add(BX(18.56, 0.1, 11.16), WHITE, { p: [0, F - 0.03, 0] });
		[0, Math.PI].forEach((a) => put(0, 0, 0, a, () => K.add(block(quad(-6.7, 6.7, 5, 8.15), quad(-6.4, 6.4, 5, 7.85), -1, F), STONE, { m: 14 }).add(BX(12.96, 0.1, 2.6), WHITE, { p: [0, F - 0.02, 6.63] })));
		const h = { h: 0.5, step: 1.1, t: 0.13 };
		[-1, 1].forEach((s) => {
			fence([s * 2.4, F, 7.7], [s * 6.3, F, 7.7], h);
			fence([s * 6.3, F, 7.7], [s * 6.3, F, 5.4], h);
			fence([s * 6.3, F, 5.4], [s * 9.05, F, 5.4], h);
			fence([s * 9.05, F, 5.4], [s * 9.05, F, -5.4], h);
			fence([s * 6.3, F, -5.4], [s * 8.2, F, -5.4], h);
			fence([s * 6.3, F, -5.4], [s * 6.3, F, -7.7], h);
			// the front stairs widen towards the square
			fence([s * 2.3, F, 7.8], [s * 2.75, 0.1, 10.5], h);
			// a side stair runs down along the back wall towards the porch, and carriages pass below the porch through an arch
			put(s * 8.9, 0, -6.4, (-s * Math.PI) / 2, () => { for (let i = 0; i < 9; i++) K.add(BX(0.95, F - i * 0.16 + 0.3, 0.26), i % 2 ? '#cfccc3' : '#c0bdb4', { p: [0, (F - i * 0.16 - 0.3) / 2, i * 0.26] }); });
			fence([s * 9.05, F, -6.85], [s * 6.7, 0.1, -6.85], h);
			fence([s * 9.05, F, -5.5], [s * 9.05, F, -6.85], h);
			K.add(slab(arch(6.95, 1.5, 0, 0.55), [], 0.06), '#3b3a3a', { p: [s * 6.66, 0, 0], r: [0, Math.PI / 2, 0] }).add(slab(arch(6.95, 1.8, 0, 0.55), [arch(6.95, 1.5, 0.001, 0.55)], 0.1), WHITE, { p: [s * 6.65, 0, 0], r: [0, Math.PI / 2, 0] });
		});
		fence([-6.3, F, -7.7], [6.3, F, -7.7], h);
		for (let i = 0; i < 11; i++) K.add(BX(4.7 + i * 0.085, F - i * 0.136 + 0.3, 0.26), i % 2 ? '#a9a79f' : '#9c9a92', { p: [0, (F - i * 0.136 - 0.3) / 2, 7.95 + i * 0.25] });
		// the walls behind the columns, with gilt medallions and a gilt dado
		K.add(BX(14.2, TOP - F, 6.9), WALL, { p: [0, (F + TOP) / 2, 0], m: 14 });
		const medal = (p, v) => K.add(BX(0.62, 0.62, 0.08), GILT, { p: [p, F + 1.15, v] }).add(BX(0.44, 0.44, 0.05), '#c08f2e', { p: [p, F + 1.15, v + 0.04] }).add(CY(0.13, 0.17, 0.06, 8), GILT, { p: [p, F + 1.15, v + 0.08], r: [Math.PI / 2, 0, 0] });
		const col = (p, v) => K.add(CY(0.15, 0.17, TOP - F, 9, true), RED, { p: [p, (F + TOP) / 2, v] }).add(CY(0.21, 0.23, 0.1, 8), '#d8d4ca', { p: [p, F + 0.05, v] });
		[0, Math.PI].forEach((a) => put(0, 0, 0, a, () => {
			K.add(BX(9, TOP - F, 2.3), WALL, { p: [0, (F + TOP) / 2, 4.55], m: 14 }).add(BX(9.04, 0.07, 2.34), GILT, { p: [0, F + 0.42, 4.55] }).add(BX(14.24, 0.07, 6.94), GILT, { p: [0, F + 0.42, 0] });
			[-3.7, -2.1, 2.1, 3.7].forEach((p) => medal(p, 5.72));
			[-5.8, 5.8].forEach((p) => medal(p, 3.47));
			// the doors: dark glass under a pale transom, with chandeliers behind it
			K.add(BX(2.3, 1.75, 0.08), '#2c2624', { p: [0, F + 0.88, 5.7], m: 4 }).add(BX(2.4, 0.2, 0.14), '#c9beb0', { p: [0, F + 1.85, 5.72] });
			for (let i = 0; i < 7; i++) K.add(BX(0.05, i % 3 ? 0.8 : 1.75, 0.05), GILT, { p: [(i - 3) * 0.375, F + (i % 3 ? 0.4 : 0.88), 5.76] });
			K.add(BX(2.3, 0.05, 0.05), GILT, { p: [0, F + 0.8, 5.76] });
			[-0.65, 0, 0.65].forEach((p) => K.add(SP(0.1, 6, 5), '#ffd98a', { p: [p, F + 1.5, 5.77], m: 6 }));
			// columns: six across the porch, two more behind its corners, three along each wing
			[-5, -3.17, -1.3, 1.3, 3.17, 5].forEach((p) => col(p, 7));
			[-5, 5].forEach((p) => { col(p, 5.75); });
			[-8.15, -7.1, -6.05, 6.05, 7.1, 8.15].forEach((p) => col(p, 4.45));
			// the painted beams over them, and the ceiling of the porch
			K.add(BX(10.5, 0.26, 0.3), GREEN, { p: [0, TOP - 0.05, 7] }).add(BX(10.5, 0.12, 0.34), '#9fd3c3', { p: [0, TOP + 0.16, 7] }).add(BX(10.6, 0.14, 0.36), '#1f5c4d', { p: [0, TOP + 0.3, 7] });
			for (let i = 0; i < 9; i++) K.add(new T.PlaneGeometry(0.62, 0.13), i % 2 ? '#c9e6d8' : '#2b5fa0', { p: [(i - 4) * 1.12, TOP - 0.05, 7.17] });
			[-5, 5].forEach((p) => K.add(BX(0.3, 0.26, 2.5), GREEN, { p: [p, TOP - 0.05, 5.75] }).add(BX(0.34, 0.3, 2.5), '#9fd3c3', { p: [p, TOP + 0.2, 5.75] }));
			K.add(BX(10.2, 0.08, 2.6), '#cfd8cc', { p: [0, TOP + 0.05, 5.7] });
			// the porch's roof: tiles on three sides round a flat black deck with skylights
			put(0, 0, 5.45, 0, () => {
				brackets(10.3, 3.1, TOP + 0.36, 0.72, 0.85, { every: 0.62, wide: 0.44, c: ['#2f7d6d', '#7d4a3c', '#3f9482'], spots: [null, null, [], null] });
				tiles(13.7, 6, 8.2, 2.9, EAVE, { ...look, cut: 0.42, p: 1.2, sides: [1, 1, 0, 1], deck: '#4c4d50' });
				[-1.6, -0.5, 0.9, 2].forEach((p) => K.add(BX(0.7, 0.08, 0.3), '#e8ecee', { p: [p, EAVE + 1.03, 1.35] }));
			});
			plaque(1, 1.25, [0, EAVE - 0.62, 7.95], {});
		}));
		[-1, 1].forEach((s) => put(0, 0, 0, (s * Math.PI) / 2, () => {
			for (let i = 1; i < 7; i++) col((i - 3.5) * 1.27, 8.15);
			medal(-2.2, 7.12); medal(2.2, 7.12);
			K.add(BX(2.4, 1.6, 0.08), '#33424a', { p: [0, F + 0.85, 7.13], m: 4 });
			for (let i = 0; i < 5; i++) K.add(BX(0.05, 1.6, 0.05), GILT, { p: [(i - 2) * 0.6, F + 0.85, 7.18] });
			K.add(BX(9.2, 0.26, 0.3), GREEN, { p: [0, TOP - 0.05, 8.15] }).add(BX(9.2, 0.12, 0.34), '#9fd3c3', { p: [0, TOP + 0.16, 8.15] }).add(BX(9.3, 0.14, 0.36), '#1f5c4d', { p: [0, TOP + 0.3, 8.15] });
			for (let i = 0; i < 7; i++) K.add(new T.PlaneGeometry(0.66, 0.13), i % 2 ? '#c9e6d8' : '#2b5fa0', { p: [(i - 3) * 1.27, TOP - 0.05, 8.32] });
		}));
		[-1, 1].forEach((s) => K.add(BX(16.5, 0.26, 0.28), GREEN, { p: [0, TOP - 0.05, s * 4.45] }).add(BX(16.5, 0.24, 0.32), '#9fd3c3', { p: [0, TOP + 0.2, s * 4.45] }));
		K.add(BX(16.2, 0.1, 8.8), '#cfd8cc', { p: [0, TOP + 0.02, 0] });
		brackets(16.5, 9.1, TOP + 0.36, 0.72, 0.85, { every: 0.63, wide: 0.44, c: ['#2f7d6d', '#7d4a3c', '#3f9482'], spots: [[-7.9, -7.3, -6.7, -6.1, 6.1, 6.7, 7.3, 7.9], null, [-7.9, -7.3, -6.7, -6.1, 6.1, 6.7, 7.3, 7.9], null] });
		if (drama) {
			tiles(19, 11.7, 7.3, 5, EAVE, { ...look, cut: 0.27, p: 1.2 });
			K.add(BX(15.9, 1.3, 8.6), '#2a3f3c', { p: [0, EAVE + 1.2, 0] }).add(BX(16, 0.12, 8.7), GREEN, { p: [0, EAVE + 1.1, 0] });
			brackets(15.9, 8.6, EAVE + 1.12, 0.7, 0.8, { every: 0.63, wide: 0.44, c: ['#2f7d6d', '#7d4a3c', '#3f9482'] });
			tiles(18.6, 11.3, 10.2, 4.2, EAVE + 1.95, { ...look, nu: 24, nv: 9, ends: 1.15, p: 1.4, thin: 0.13, lift: 0.65 });
		} else {
			tiles(19, 11.7, 14, 4.3, EAVE, { ...look, nu: 22, nv: 9, gable: 0.38, p: 1.5, ends: 1.05, thin: 0.13 });
			K.add(BX(10.3, 1.4, 8.6), '#2a3f3c', { p: [0, EAVE + 1.2, 0] });
			brackets(10.3, 8.6, EAVE + 1.12, 0.7, 0.8, { every: 0.63, wide: 0.44, c: ['#2f7d6d', '#7d4a3c', '#3f9482'] });
			tiles(12.4, 11.2, 8.1, 4.2, EAVE + 1.95, { ...look, nu: 22, nv: 9, gable: 0.38, p: 1.5, ends: 1.15, thin: 0.13 });
		}
		done();
		solids.box(x, z, ry, 19, 11.6, y - 3, y + F);
		solids.box(x, z, ry, 13.4, 16.3, y - 3, y + F);
		[1.05, 0.7, 0.35].forEach((q, i) => solids.box(x, z, ry, 5.4, 0.9, y - 2, y + q, 0, 8.4 + i * 0.85));
		[-1, 1].forEach((s) => [1.35, 0.9, 0.45].forEach((q, i) => solids.box(x, z, ry, 0.95, 1.2, y - 2, y + q, s * (8.75 - i * 0.8), -6.35)));
		// the colonnades are closed to him: columns, balustrade and wall stand too close together
		solids.box(x, z, ry, 16.7, 9.3, y, y + EAVE);
		solids.box(x, z, ry, 10.5, 14.4, y, y + EAVE);
		solids.box(x, z, ry, 13.9, 17.2, y + EAVE - 0.35, y + EAVE + 1.1);
		solids.box(x, z, ry, 19.2, 11.9, y + EAVE - 0.35, y + EAVE + 1.1);
		if (drama) {
			solids.box(x, z, ry, 16.1, 8.8, y + EAVE, y + EAVE + 2);
			solids.box(x, z, ry, 18.8, 11.5, y + EAVE + 1.6, y + EAVE + 2.9);
			solids.box(x, z, ry, 14.4, 6.6, y + EAVE + 2.5, y + EAVE + 4.4);
			solids.box(x, z, ry, 11, 2.6, y + EAVE + 4, y + EAVE + 7.6);
		} else {
			solids.box(x, z, ry, 14.4, 7.6, y + EAVE + 0.8, y + EAVE + 2.6);
			solids.box(x, z, ry, 14.6, 3.4, y + EAVE + 2.4, y + EAVE + 5.4);
			solids.box(x, z, ry, 13.1, 11.4, y + EAVE + 1.6, y + EAVE + 2.7);
			solids.box(x, z, ry, 9.4, 7, y + EAVE + 2.5, y + EAVE + 4);
			solids.box(x, z, ry, 8.9, 2.8, y + EAVE + 3.8, y + EAVE + 7.8);
		}
	};

	/**
	 * The Grand Hotel: a tall ground floor and nine storeys of open galleries behind red columns, a skirt of golden tiles, a
	 * set-back floor behind a white balustrade, and a gabled golden roof. The carriage porch before it has a double roof with
	 * a flat top; two white stairs with a flower bed between them lead up to it. Behind lies a low wing with dark red tiles.
	 */
	const grandHotel = (x, z, ry) => {
		const y = at(x, z) - 0.1,
			w = 22, d = 11.3, n = 9, f = 1.05, B0 = 1.3, G = B0 + 1.75, H = G + n * f,
			RED = '#c62d2a', PALE = '#c9d3c6', GOLD = '#dd9b3a', RIDGE = '#c07a2a',
			look = { gold: '#e9c25a', c: GOLD, ridge: RIDGE, board: '#a5251f', dots: '#2f7765', under: '#7e2620', field: '#23365c', lift: 0.6 },
			front = [0.15, 0.257, 0.364, 0.473, 0.583, 0.694, 0.806, 0.918, 1].flatMap((q) => [-q, q]).sort((a, b) => a - b).map((q) => q * (w / 2 - 0.2)),
			side = [-1, -0.8, -0.48, -0.16, 0.16, 0.48, 0.8, 1].map((q) => q * (d / 2 - 0.2)),
			// a corner bracket under a beam, seen from the front: one triangle
			wing = (s) => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([0, 0, 0, s * 0.3, 0, 0, 0, -0.2, 0], 3)); g.setAttribute('normal', new T.Float32BufferAttribute([0, 0, 1, 0, 0, 1, 0, 0, 1], 3)); return g; };
		O(x, y, z, ry);
		// the terrace, and the drive before the porch
		K.add(BX(w + 2.6, B0 + 1, d + 2.6), '#d8d4c9', { p: [0, B0 / 2 - 0.5, 0], m: 5 }).add(BX(15, B0 + 0.98, 5.2), '#d8d4c9', { p: [0, B0 / 2 - 0.51, 8.6], m: 5 });
		[-1, 1].forEach((s) => {
			fence([s * 7.4, B0, 6.85], [s * 12.2, B0, 6.85]);
			fence([s * 12.2, B0, 6.85], [s * 12.2, B0, -6.85]);
			fence([s * 12.2, B0, -6.85], [s * 7.7, B0, -6.85]);
			fence([s * 7.4, B0, 6.85], [s * 7.4, B0, 11.1]);
			fence([s * 7.4, B0, 11.1], [s * 5.5, B0, 11.1]);
			for (let i = 0; i < 8; i++) K.add(BX(3.4, B0 - i * 0.16 + 0.3, 0.32), i % 2 ? '#dcd9cf' : '#cfccc1', { p: [s * 3.6, (B0 - i * 0.16 - 0.3) / 2, 11.3 + i * 0.3] });
			[1.85, 5.4].forEach((a) => fence([s * a, B0, 11.1], [s * a, 0.05, 13.7], { step: 0.9 }));
		});
		// the bed between the stairs: a white slope in a clipped hedge, with a pattern of low plants on it
		put(0, 0, 0, 0, () => {
			K.add(block(quad(-1.7, 1.7, 11.1, 13.6), quad(-1.7, 1.7, 11.1, 11.4), -0.3, B0 + 0.02), '#5d8a3e');
			lean(0, 0.12, 13.55, Math.atan2(B0, 2.2), () => {
				K.add(BX(2.7, 2, 0.06), '#f2efe6', { p: [0, 1.15, 0.03] });
				[1.5, 2.1, 1.7, 1.2, 0.7].forEach((v, i) => K.add(BX(v, 0.14, 0.12), i % 2 ? '#4a7434' : '#6b9447', { p: [i % 2 ? 0.1 : -0.06, 0.5 + i * 0.3, 0.08] }));
			});
			for (let i = 0; i < 5; i++) K.add(SP(0.3, 7, 5), i % 2 ? '#4a7434' : '#3f6630', { p: [(i - 2) * 0.66, B0 + 0.2, 11.4] });
			K.add(BX(2.8, 0.4, 0.5), '#c1302f', { p: [0, 0.1, 13.95] }).add(BX(3.1, 0.3, 0.7), '#5d8a3e', { p: [0, 0.08, 13.95] });
		});
		// the rooms, set back behind the galleries on every side
		K.add(BX(w - 2.4, H - B0 + 0.6, d - 2.4), '#5b4a41', { p: [0, (H + B0 + 0.6) / 2, 0] });
		for (let i = 0; i <= n; i++) K.add(BX(w - 0.3, 0.12, d - 0.3), '#8d8a80', { p: [0, G + i * f - 0.06, 0] });
		[0, 1, 2, 3].forEach((s) => put(0, 0, 0, (s * Math.PI) / 2, () => {
			const cols = s % 2 ? side : front, a = s % 2 ? d : w, b = (s % 2 ? w : d) / 2;
			cols.forEach((p, i) => { if (i < cols.length - 1) K.add(CY(0.17, 0.18, H - B0, 8, true), RED, { p: [p, (H + B0) / 2, b - 0.2] }).add(BX(0.4, 0.2, 0.4), '#d8d4c9', { p: [p, B0 + 0.1, b - 0.2] }); });
			for (let j = 0; j <= n; j++) {
				const v = G + j * f;
				// the painted beam, blue-green and white, with a band of red above it
				K.add(BX(a - 0.3, 0.17, 0.2), PALE, { p: [0, v - 0.1, b - 0.2] }).add(new T.PlaneGeometry(a - 0.4, 0.08), '#3d8f85', { p: [0, v - 0.1, b - 0.09] });
				cols.forEach((p, i) => { if (i) K.add(wing(-1), PALE, { p: [p - 0.16, v - 0.18, b - 0.14] }); if (i < cols.length - 1) K.add(wing(1), PALE, { p: [p + 0.16, v - 0.18, b - 0.14] }); });
				if (j === n) continue;
				K.add(BX(a - 0.4, 0.06, 0.08), '#d2453b', { p: [0, v + 0.38, b - 0.2] }).add(BX(a - 0.4, 0.05, 0.05), '#a5302b', { p: [0, v + 0.08, b - 0.2] }).add(new T.PlaneGeometry(a - 0.4, 0.2), '#8e2a26', { p: [0, v + 0.23, b - 0.2], m: 0 });
				cols.forEach((p, i) => {
					if (!i) return;
					const q = cols[i - 1], m = Math.max(1, Math.round((p - q) / 0.75)), lit = (i * 7 + j * 3 + s * 5) % 6 === 0;
					if (Math.min(Math.abs(p), Math.abs(q)) > a / 2 - 1.3) return;
					for (let k = 0; k < m; k++) {
						const c = q + ((k + 0.5) * (p - q)) / m, W = Math.min(0.62, (p - q) / m - 0.12);
						K.add(new T.PlaneGeometry(W + 0.1, 0.72), '#d9d2c4', { p: [c, v + 0.4, b - 1.18] }).add(new T.PlaneGeometry(W, 0.62), lit ? '#ffdf9a' : '#46606a', { p: [c, v + 0.4, b - 1.15], m: lit ? 6 : 4 });
					}
					for (let k = 1; k < m; k++) K.add(BX(0.05, 0.36, 0.06), '#e0b04c', { p: [q + (k * (p - q)) / m, v + 0.24, b - 0.2] });
				});
			}
			// the ground floor: glass between dark frames
			cols.forEach((p, i) => { if (i && Math.abs(p + cols[i - 1]) / 2 < a / 2 - 1.3) K.add(new T.PlaneGeometry(p - cols[i - 1] - 0.3, 1.3), '#6f8d94', { p: [(p + cols[i - 1]) / 2, B0 + 0.75, b - 1.17], m: 4 }); });
		}));
		// the skirt roof on its brackets, the balustrade that stands on it, and the floor set back behind
		const BR = ['#3d8f85', '#c9a24a', '#2f6f66', '#b9c6b6'];
		K.add(BX(w - 0.2, 0.9, d - 0.2), '#8a2621', { p: [0, H + 0.42, 0] });
		brackets(w - 0.2, d - 0.2, H + 0.02, 0.84, 1.5, { every: 0.78, wide: 0.5, rows: 4, c: BR });
		tiles(w + 4.4, d + 4, 8, 6.4, H + 0.95, { ...look, cut: 0.24, p: 1.35, deep: 2, drop: -0.05, nu: 24, thin: 0.11, deck: '#b9b4a8' });
		const D = H + 0.95 + 6.4 * 0.24 ** 1.35;
		K.add(BX(w - 0.3, 1.1, d - 0.3), '#ece6d8', { p: [0, D - 0.1, 0] }).add(BX(w - 1.6, 1.6, d - 1.6), '#b03530', { p: [0, D + 0.95, 0] });
		[-1, 1].forEach((s) => { fence([-w / 2 + 0.3, D + 0.44, s * (d / 2 - 0.3)], [w / 2 - 0.3, D + 0.44, s * (d / 2 - 0.3)], { h: 0.45, step: 1, t: 0.12 }); fence([s * (w / 2 - 0.3), D + 0.44, -d / 2 + 0.3], [s * (w / 2 - 0.3), D + 0.44, d / 2 - 0.3], { h: 0.45, step: 1, t: 0.12 }); });
		[0, 1, 2, 3].forEach((s) => put(0, 0, 0, (s * Math.PI) / 2, () => { const a = (s % 2 ? d : w) - 1.6, b = (s % 2 ? w : d) / 2 - 0.8, m = Math.round(a / 1.2); for (let i = 0; i < m; i++) K.add(new T.PlaneGeometry(0.95, 0.7), '#e6dcc2', { p: [((i + 0.5) / m - 0.5) * a, D + 1.05, b + 0.02] }).add(new T.PlaneGeometry(0.8, 0.56), '#53646a', { p: [((i + 0.5) / m - 0.5) * a, D + 1.05, b + 0.04], m: 4 }); }));
		brackets(w - 1.6, d - 1.6, D + 1.45, 0.6, 1.2, { every: 0.78, wide: 0.5, rows: 3, c: BR });
		tiles(w + 2.4, d + 2, 17.4, 4.2, D + 2.1, { ...look, gable: 0.4, p: 1.5, deep: 1.7, drop: -0.02, nu: 26, nv: 10, thin: 0.14, ends: 0.95 });
		// the carriage porch: four columns in front, two roofs, red panels in gilt frames between them
		put(0, B0, 8.2, 0, () => {
			[-4.7, -2.3, 2.3, 4.7].forEach((p) => [2, -1.6].forEach((q) => K.add(CY(0.2, 0.22, 2.6, 10, true), RED, { p: [p, 1.3, q] }).add(CY(0.28, 0.3, 0.14, 8), '#d8d4c9', { p: [p, 0.07, q] })));
			K.add(BX(9.9, 0.3, 4.5), '#3d8f85', { p: [0, 2.32, 0.1] }).add(BX(9.96, 0.1, 4.56), PALE, { p: [0, 2.22, 0.1] }).add(BX(9.4, 0.05, 4), '#e9e2cf', { p: [0, 2.15, 0.1] });
			tiles(12, 6.4, 7.6, 1.9, 2.6, { ...look, cut: 0.34, p: 1.2, lift: 0.3, deep: 0.95, beasts: 2, thin: 0.08 });
			K.add(BX(10, 1.1, 4.4), '#a5302b', { p: [0, 3.4, 0] });
			[[-3.55, 2.3], [0, 4.3], [3.55, 2.3]].forEach(([p, W]) => K.add(BX(W, 0.42, 0.06), GOLD, { p: [p, 3.42, 2.2] }).add(BX(W - 0.12, 0.32, 0.06), '#c0303a', { p: [p, 3.42, 2.22] }));
			[-1, 1].forEach((s) => K.add(BX(0.06, 0.42, 3.4), GOLD, { p: [s * 5, 3.42, 0] }).add(BX(0.06, 0.32, 3.28), '#c0303a', { p: [s * 5.02, 3.42, 0] }));
			brackets(10, 4.4, 3.66, 0.3, 0.6, { every: 0.6, wide: 0.4, rows: 2, c: BR });
			tiles(12.2, 6.6, 7.8, 2.1, 3.98, { ...look, cut: 0.34, p: 1.2, lift: 0.34, deep: 1.05, beasts: 2, thin: 0.08, deck: '#c2b8a4' });
			for (let i = 0; i < 4; i++) lantern((i - 1.5) * 1.15, 1.7, 2.2, '#ff5a3a', 1);
			// the doors
			K.add(BX(4.4, 1.5, 0.1), '#3a2a24', { p: [0, 0.8, -3.7], m: 4 });
			for (let i = 0; i < 6; i++) K.add(BX(0.07, 1.5, 0.08), '#d9a94e', { p: [(i - 2.5) * 0.88, 0.8, -3.62] });
		});
		// the low wing at the back, joined to the tower by a flat roof
		put(0, 0, -9.7, 0, () => {
			K.add(BX(15, 3, 2.6), '#e6dfd0', { p: [0, 1, 0], m: 1 }).add(BX(8, 2.6, 3.4), '#cfc8ba', { p: [0, 0.9, 2.6], m: 1 }).add(BX(8.2, 0.14, 3.4), '#8d8a80', { p: [0, 2.25, 2.5] });
			for (let i = 0; i <= 10; i++) K.add(CY(0.1, 0.1, 2.4, 6, true), RED, { p: [(i - 5) * 1.48, 1.2, -1.4] });
			for (let i = 0; i < 10; i++) K.add(new T.PlaneGeometry(1.05, 1.15), '#53646a', { p: [(i - 4.5) * 1.48, 1.25, -1.33], r: [0, Math.PI, 0], m: 4 });
			K.add(BX(15.1, 0.2, 2.9), '#3d8f85', { p: [0, 2.4, 0] });
			tiles(16.6, 4.6, 13, 1.5, 2.6, { ...look, c: '#9c4a38', ridge: '#6f2f26', field: '#7e2620', gable: 0.45, lift: 0.3, deep: 0.8, beasts: 2, ends: 0.5, thin: 0.08 });
		});
		done();
		const S = solids;
		S.box(x, z, ry, w + 2.6, d + 2.6, y - 4, y + B0);
		S.box(x, z, ry, 15, 5.2, y - 4, y + B0, 0, 8.6);
		[-3.6, 3.6].forEach((a) => [0.95, 0.5].forEach((h, i) => S.box(x, z, ry, 3.6, 1.2, y - 3, y + h, a, 11.8 + i * 1.2)));
		S.box(x, z, ry, 3.6, 2.6, y - 3, y + B0 + 0.1, 0, 12.4);
		S.box(x, z, ry, w, d, y, y + H + 1);
		S.box(x, z, ry, w + 4.6, d + 4.2, y + H + 0.6, y + H + 1.7);
		S.box(x, z, ry, w, d, y + H, y + D + 1.4);
		S.box(x, z, ry, w - 1.4, d - 1.4, y + D, y + D + 2.6);
		S.box(x, z, ry, w + 2.6, d + 2.2, y + D + 1.8, y + D + 2.9);
		S.box(x, z, ry, 19.6, 8.4, y + D + 2.7, y + D + 4.3);
		S.box(x, z, ry, 18.2, 3.6, y + D + 4.1, y + D + 7.4);
		[-4.7, -2.3, 2.3, 4.7].forEach((p) => [10.2, 6.6].forEach((q) => { const c = Math.cos(ry), s = Math.sin(ry); S.round(x + p * c + q * s, z - p * s + q * c, 0.3, y, y + B0 + 2.4); }));
		S.box(x, z, ry, 12.2, 6.6, y + B0 + 2.12, y + B0 + 4.8, 0, 8.2);
		S.box(x, z, ry, 15.1, 3, y - 2, y + 2.6, 0, -9.7);
		S.box(x, z, ry, 8.2, 3.4, y - 2, y + 2.35, 0, -7.1);
		// no further out than the walls: a low eave would hold down a Willy who flies up from under it
		S.box(x, z, ry, 15.1, 3, y + 2.3, y + 3.1, 0, -9.7);
		S.box(x, z, ry, 13.4, 1.8, y + 3, y + 4.4, 0, -9.7);
	};

	/** Longshan Temple: swallow-tailed roofs crowded with dragons, over carved stone. */
	const longshan = (x, z, ry) => {
		const y = at(x, z) - 0.1,
			OR = '#d9742f', RD = '#b5552a', ST = '#a49b8c';
		O(x, y, z, ry);
		const dragon = (a, b, c, s, col) => {
			const p = [...Array(9)].map((_, i) => [a + s * i * 0.26, b + 0.34 + 0.28 * Math.sin(i * 1.5) + i * 0.06, c]);
			K.add(TUBE(p, 0.13, 28, 7), col);
			const h = p[8];
			K.add(SP(0.26, 10, 8), col, { p: h, s: [1.3, 0.9, 0.9] }).add(new T.ConeGeometry(0.07, 0.5, 6), '#f2c14e', { p: [h[0] - s * 0.1, h[1] + 0.32, c - 0.1], r: [0, 0, s * 0.5] }).add(new T.ConeGeometry(0.07, 0.5, 6), '#f2c14e', { p: [h[0] - s * 0.1, h[1] + 0.32, c + 0.1], r: [0, 0, s * 0.5] }).add(SP(0.1, 8, 6), '#e23b2e', { p: [h[0] + s * 0.42, h[1], c], m: 6 });
			for (let i = 1; i < 8; i++) K.add(new T.ConeGeometry(0.08, 0.26, 5), i % 2 ? '#f2c14e' : '#3fae8f', { p: [p[i][0], p[i][1] + 0.18, c] });
		};
		const hall = (w, d, h, py, big) => {
			roof(w, d, w - 1.4, h, py, { c: OR, ridge: RD, eave: '#b03a2a', lift: 0.55, up: big, deep: 0.9 });
			// the swallowtails, forked at each end of the ridge
			[-1, 1].forEach((s) => [-0.12, 0.12].forEach((e) => K.add(TUBE([[s * (w / 2 - 1.6), py + h + big * 0.6, e], [s * (w / 2 - 0.2), py + h + big * 1.1, e * 2], [s * (w / 2 + 0.7), py + h + big * 1.8 + 0.3, e * 4]], 0.11, 10, 6), '#c8452f')));
			[-1, 1].forEach((s) => dragon(s * (w * 0.36), py + h + 0.25 + big * 0.35, 0, -s, s > 0 ? '#3f9f7f' : '#4f86b8'));
			K.add(SP(0.24, 12, 10), '#f0532f', { p: [0, py + h + 0.75, 0], m: 6 }).add(CY(0.1, 0.16, 0.5, 8), '#f2c14e', { p: [0, py + h + 0.4, 0] });
		};
		K.add(BX(23, 1.4, 17), '#8f887c', { p: [0, -0.3, -1], m: 5 });
		const front = (cx, w, h) => {
			K.add(BX(w, h, 0.7), ST, { p: [cx, h / 2 + 0.3, 5.6], m: 5 }).add(BX(w + 0.2, 0.3, 0.9), '#c8bfae', { p: [cx, h + 0.3, 5.6] });
		};
		[-1, 1].forEach((s) => {
			front(s * 8.6, 5.4, 3.6);
			// round windows ringed by eight sides
			K.add(CY(0.95, 0.95, 0.2, 8).rotateY(Math.PI / 8), '#d8d0be', { p: [s * 7.8, 2.2, 5.98], r: [Math.PI / 2, 0, 0] }).add(CY(0.7, 0.7, 0.24, 24), '#3b3a3c', { p: [s * 7.8, 2.2, 5.99], r: [Math.PI / 2, 0, 0] });
			for (let i = -2; i < 3; i++) K.add(BX(0.07, 1.3 - Math.abs(i) * 0.12, 0.08), '#5f8f7a', { p: [s * 7.8 + i * 0.24, 2.2, 6.12] });
			K.add(BX(1.3, 2.4, 0.16), '#2d2a2c', { p: [s * 10.2, 1.5, 5.96] });
			put(s * 8.6, 0, 4.4, 0, () => hall(6.6, 4.6, 1.3, 4.1, 0.35));
			K.add(BX(3.6, 3.4, 12), '#a4553d', { p: [s * 9.6, 1.9, -2], m: 1 });
			put(s * 9.6, 0, -2.6, Math.PI / 2, () => roof(11, 4.6, 9.6, 1.3, 3.8, { c: OR, ridge: RD, eave: '#b03a2a', lift: 0.4, up: 0.4, deep: 0.7 }));
		});
		// the front hall: dragon columns, red doors
		K.add(BX(11.6, 4.4, 3), '#7d3a2c', { p: [0, 2.4, 3.7], m: 1 });
		for (let i = 0; i < 6; i++) {
			const cx = (i - 2.5) * 2.1;
			K.add(CY(0.24, 0.27, 4.2, 12), i % 5 ? '#77706a' : '#b0302a', { p: [cx, 2.4, 6] });
			if (i % 5) K.add(TUBE([...Array(15)].map((_, k) => [cx + Math.cos(k * 0.95) * 0.32, 0.6 + k * 0.26, 6 + Math.sin(k * 0.95) * 0.32]), 0.08, 40, 6), '#a59c8d');
		}
		[-1, 0, 1].forEach((i) => K.add(BX(1.7, 3, 0.12), '#c02e28', { p: [i * 2.1, 1.9, 5.26] }).add(BX(0.06, 3, 0.14), '#f2c14e', { p: [i * 2.1, 1.9, 5.28] }).add(SP(0.1, 8, 6), '#f2c14e', { p: [i * 2.1 - 0.25, 1.9, 5.36], k: 1 }).add(SP(0.1, 8, 6), '#f2c14e', { p: [i * 2.1 + 0.25, 1.9, 5.36], k: 1 }));
		K.add(BX(12, 0.6, 0.5), '#2f7d8d', { p: [0, 4.5, 6], m: 9 }).add(BX(12, 0.24, 0.6), '#f2c14e', { p: [0, 4.1, 6] }).add(BX(3, 0.94, 0.12), '#f2c14e', { p: [0, 3.95, 6.66], k: 1 }).add(BX(2.8, 0.76, 0.14), '#23272e', { p: [0, 3.95, 6.7] });
		sign('longshan', 2.5, 0.71, [0, 3.95, 6.79]);
		[-3.2, 3.2].forEach((q) => lantern(q, 3.3, 6.5, '#ff4a34', 1.5));
		put(0, 0, 4, 0, () => hall(13.6, 6.4, 2.1, 5, 0.7));
		// the main hall behind it, with two roofs
		K.add(BX(11, 6.4, 6.4), '#8f3428', { p: [0, 3.4, -4.6], m: 1 });
		put(0, 0, -4.6, 0, () => { roof(14, 9, 11, 1.4, 5.6, { c: OR, ridge: RD, eave: '#b03a2a', lift: 0.6, deep: 1.3 }); K.add(BX(9.6, 1.4, 5), '#b03a2a', { p: [0, 7.4, 0] }); hall(12, 7.4, 2.3, 8.2, 0.8); });
		// potted pines and the censer in the forecourt
		[-1, 1].forEach((s) => {
			K.add(LA([[0, 0], [0.42, 0], [0.62, 0.6], [0.7, 0.8], [0, 0.8]], 20), '#e8e4da', { p: [s * 4.4, 0, 8.4] }).add(TUBE([[s * 4.4, 0.7, 8.4], [s * 4.1, 1.3, 8.4], [s * 4.6, 1.8, 8.4]], 0.09, 10, 6), '#6d4a36');
			[[0, 1.9, 0.62], [-0.5, 1.5, 0.45], [0.5, 1.45, 0.42]].forEach(([a, b, r]) => K.add(SP(r, 12, 8), '#4d8a45', { p: [s * 4.4 + a, b + 0.2, 8.4], s: [1.2, 0.5, 1] }));
		});
		done();
		solids.box(x, z, ry, 23.2, 17.2, y - 3, y + 0.42, 0, -1);
		solids.box(x, z, ry, 23.6, 6, y - 1, y + 4.6, 0, 3.8);
		solids.box(x, z, ry, 24.2, 13, y + 3.4, y + 6.6, 0, 0);
		solids.box(x, z, ry, 24, 14, y - 1, y + 5.2, 0, -2.4);
		solids.box(x, z, ry, 15.4, 6.8, y + 4.4, y + 8.9, 0, 4);
		solids.box(x, z, ry, 14.4, 9.4, y + 5, y + 9, 0, -4.6);
		solids.box(x, z, ry, 13.8, 7.6, y + 8, y + 12.4, 0, -4.6);
		[-1, 1].forEach((s) => solids.box(x, z, ry, 1.5, 1.5, y - 1, y + 2.5, s * 4.4, 8.4));
	};

	/** Jiufen's teahouse: timber floors stacked up the hill, strung with red lanterns, beside the stone stairs. */
	const jiufen = (x, z, ry) => {
		const y = at(x, z) - 0.2,
			DK = '#4d2f24', GR = '#4f6b52';
		O(x, y, z, ry);
		const floors = [[13, 7, 0, 2.2], [11.4, 6.4, 3.4, 0.6], [9.6, 5.6, 6.8, -0.8], [6, 4.4, 10.2, -1.6]];
		K.add(BX(14.4, 3, 9.6), '#8f887c', { p: [0, -1.1, 1.2], m: 5 });
		floors.forEach(([w, d, b, oz], k) => {
			K.add(BX(w - 1, 3.3, d - 1.6), '#6d4030', { p: [0, b + 2, oz - 0.4], m: 7 }).add(BX(w + 0.4, 0.24, d + 0.6), DK, { p: [0, b + 0.42, oz], m: 2 });
			const n = Math.round(w / 1.3);
			for (let i = 0; i <= n; i++) K.add(BX(0.18, 3.1, 0.18), DK, { p: [(i / n - 0.5) * w, b + 1.95, oz + d / 2], m: 2 });
			for (let i = 0; i < n; i++) K.add(BX(w / n - 0.34, 1.7, 0.08), '#ffd489', { p: [((i + 0.5) / n - 0.5) * (w - 1), b + 2.1, oz + d / 2 - 1.16], m: 6 }).add(BX(0.06, 1.7, 0.1), DK, { p: [((i + 0.5) / n - 0.5) * (w - 1), b + 2.1, oz + d / 2 - 1.14] }).add(BX(w / n - 0.34, 0.06, 0.1), DK, { p: [((i + 0.5) / n - 0.5) * (w - 1), b + 2.2, oz + d / 2 - 1.14] });
			K.add(BX(w, 0.12, 0.12), DK, { p: [0, b + 1.35, oz + d / 2 + 0.05] }).add(BX(w, 0.5, 0.06), '#7a4a34', { p: [0, b + 0.95, oz + d / 2 + 0.05], m: 9 });
			// awning of green tiles with lanterns along its edge
			K.add(cloth(12, 3, (u, v) => [(u - 0.5) * (w + 1.2), b + 3.95 - v * 0.75, oz + d / 2 - 0.9 + v * 1.9], w, 2), GR, { m: 3 }).add(BX(w + 1.2, 0.12, 0.12), DK, { p: [0, b + 3.2, oz + d / 2 + 1] });
			const m = Math.round(w / 1.05);
			for (let i = 0; i <= m; i++) lantern((i / m - 0.5) * (w + 0.6), b + 2.72 - 0.12 * Math.sin((i / m) * Math.PI), oz + d / 2 + 0.95, i % 6 === 3 ? '#ffb347' : '#ff3d2a', 1.15);
			if (k === 1) { K.add(BX(4.4, 0.95, 0.12), '#2a1c18', { p: [0, b + 3.65, oz + d / 2 + 1.06] }); sign('jiufen', 4, 0.86, [0, b + 3.65, oz + d / 2 + 1.14], [0, 0, 0], 6); }
		});
		put(0, 0, -1.6, 0, () => roof(8, 6.4, 5.6, 1.7, 13.8, { c: GR, ridge: '#3b513f', eave: DK, lift: 0.4, deep: 0.8 }));
		// a wooden mask looks out from the side, and the stairs climb past it
		for (let i = 0; i < 15; i++) K.add(BX(2.6, 0.24 * (i + 1) + 1.4, 0.56), '#9a9388', { p: [8.4, (0.24 * (i + 1)) / 2 - 0.7, 5.4 - i * 0.56], m: 5 });
		for (let i = 0; i < 5; i++) { lantern(9.9, 3.1 + i * 0.62, 5 - i * 1.9, '#ff3d2a', 1.3); K.add(CY(0.05, 0.06, 3.4, 6), DK, { p: [9.9, 1.9 + i * 0.6, 4.8 - i * 1.9] }); }
		done();
		solids.box(x, z, ry, 14.6, 9.8, y - 4, y + 0.6, 0, 1.2);
		floors.forEach(([w, d, b, oz], k) => solids.box(x, z, ry, w + 1.6, d + 2.6, y + b - 0.3, y + b + 3.8, 0, oz + (k ? 0 : 0.2)));
		solids.box(x, z, ry, 8.6, 6.8, y + 13, y + 15.8, 0, -1.6);
		[0, 1, 2, 3, 4].forEach((i) => solids.box(x, z, ry, 3.2, 1.8, y - 3, y + 0.24 * (i * 3 + 3), 8.6, 4.8 - i * 1.68));
	};

	/** The National Taichung Theater: a white box whose walls swell and pinch like jars, all glass between. */
	const opera = (x, z, ry) => {
		const y = at(x, z) - 0.1,
			w = 21, h = 9.6, d = 13;
		O(x, y, z, ry);
		K.add(BX(w + 9, 1.2, d + 9), '#e7e3da', { p: [0, -0.35, 1], m: 5 });
		/** Half the width of a glass opening at height v: a jar with a foot, a waist and a lip. */
		const jar = (s) => (v) => s * (0.5 + 0.34 * Math.cos(v * TAU * 1.05 + 0.4) + 0.24 * v ** 6 + 0.2 * (1 - v) ** 5);
		const wall = (W, list) => slab(rect(-W / 2, 0, W / 2, h), list.map(([c, s, top]) => (p) => {
			const f = jar(s), n = 26, P = [];
			for (let i = 0; i <= n; i++) P.push([c + f(i / n), 0.02 + (i / n) * top]);
			for (let i = n; i >= 0; i--) P.push([c - f(i / n), 0.02 + (i / n) * top]);
			P.forEach((q, i) => p[i ? 'lineTo' : 'moveTo'](...q));
			p.lineTo(...P[0]);
		}), 0.7);
		const faces = [[w, [[-6.4, 2.5, h - 0.3], [0.2, 2.7, h - 0.5], [6.6, 2.3, h - 0.3]]], [d, [[-2.9, 2, h - 0.4], [3, 2.2, h - 0.7]]]];
		[0, 1, 2, 3].forEach((i) => put(0, 0, 0, (i * Math.PI) / 2, () => {
			const [W, list] = faces[i % 2], off = (i % 2 ? w : d) / 2;
			K.add(wall(W, list), '#e4e1d9', { p: [0, 0, off - 0.35], m: 1 }).add(BX(W - 1.4, h - 0.5, 0.2), '#3f6f7e', { p: [0, h / 2, off - 1.1], m: 8 });
			list.forEach(([c, s, top]) => [-1, 1].forEach((e) => K.add(TUBE([...Array(14)].map((_, k) => [c + e * jar(s)(k / 13), 0.05 + (k / 13) * top, off + 0.02]), 0.1, 40, 6), '#ffffff')));
			[2.6, 5.2].forEach((q) => K.add(BX(W - 1.4, 0.24, 0.8), '#dcd8ce', { p: [0, q, off - 1.4] }));
		}));
		K.add(CY(1.5, 1.5, 0.08, 32), '#ff8fb8', { p: [0.2, 4, d / 2 - 0.95], r: [Math.PI / 2, 0, 0], m: 6 }).add(CY(1, 1, 0.1, 32), '#8fd8ff', { p: [0.2, 4, d / 2 - 0.93], r: [Math.PI / 2, 0, 0], m: 6 });
		K.add(BX(w - 0.8, 0.4, d - 0.8), '#d9d6cc', { p: [0, h - 0.4, 0] });
		[[-6, 1.2, 1.5], [-1.5, -2, 2], [4, 1.6, 1.7], [7, -2.4, 1.3], [-7.4, -3, 1.2]].forEach(([a, b, r]) => K.add(LA([[r * 1.5, 0], [r, 0.5], [r * 0.85, 1.1], [r * 1.05, 1.7], [r * 0.9, 1.72], [0, 1.5]], 28), '#e4e1d9', { p: [a, h - 0.2, b] }));
		K.add(CY(3.6, 3.6, 0.12, 48), '#8fd0dc', { p: [7, 0.3, d / 2 + 3.4], m: 4, s: [1, 1, 0.42] });
		done();
		solids.box(x, z, ry, w + 9.2, d + 9.2, y - 3, y + 0.3, 0, 1);
		solids.box(x, z, ry, w + 0.4, d + 0.4, y - 1, y + h + 0.1);
		solids.box(x, z, ry, w - 1, d - 3.2, y + h - 0.6, y + h + 1.8);
	};

	/** The Dragon and Tiger Pagodas: two seven-storey towers on the water. Go in at the dragon, out at the tiger. */
	const pagodas = (x, z, ry) => {
		const y = Math.max(at(x, z), 0.9) - 0.1,
			YL = '#f3cf6a', RD = '#c8352b';
		O(x, y, z, ry);
		K.add(BX(19, 3, 9), '#cfc8bb', { p: [0, -1.1, 0], m: 5 });
		[-1, 1].forEach((s) => put(s * 5.2, 0, -1, 0, () => {
			for (let k = 0; k < 7; k++) {
				const r = 2.7 - k * 0.12, b = 0.4 + k * 2.35;
				K.add(CY(r, r, 2, 8), YL, { p: [0, b + 1, 0], m: 1 });
				for (let i = 0; i < 8; i++) {
					const a = ((i + 0.5) / 8) * TAU, c = (i / 8) * TAU;
					K.add(CY(0.14, 0.14, 2, 8), RD, { p: [Math.sin(c) * (r + 0.42), b + 1, Math.cos(c) * (r + 0.42)] }).add(BX(0.8, 1.35, 0.1), '#6d2a24', { p: [Math.sin(a) * r * 0.93, b + 0.95, Math.cos(a) * r * 0.93], r: [0, a, 0] }).add(BX(r * 0.8, 0.32, 0.08), RD, { p: [Math.sin(a) * (r + 0.32), b + 0.4, Math.cos(a) * (r + 0.32)], r: [0, a, 0], m: 9 });
				}
				const R = r + 1.25;
				K.add(cloth(64, 5, (u, v) => { const a = u * TAU, n = (u * 8) % 1, e = Math.abs(2 * n - 1), q = mix(R, r - 0.4, v) * (Math.cos(Math.PI / 8) / Math.cos((n - 0.5) * (Math.PI / 4))); return [Math.sin(a) * q, b + 2 + 0.85 * v ** 1.4 + 0.45 * e ** 3 * (1 - v) ** 2, Math.cos(a) * q]; }, 20, 1.6), '#e08a34', { m: 3 });
				K.add(cloth(64, 1, (u, v) => { const a = u * TAU, n = (u * 8) % 1, e = Math.abs(2 * n - 1), q = mix(R, r, v) * (Math.cos(Math.PI / 8) / Math.cos((n - 0.5) * (Math.PI / 4))); return [Math.sin(a) * q, b + 1.96 + 0.45 * e ** 3 * (1 - v) ** 2, Math.cos(a) * q]; }), RD);
			}
			K.add(new T.ConeGeometry(2.6, 1.8, 8), '#e08a34', { p: [0, 17.7, 0], m: 3 }).add(LA([[0.5, 0], [0.24, 0.3], [0.5, 0.7], [0.2, 1.1], [0.3, 1.4], [0.04, 2.2], [0, 2.3]], 16), '#f2c14e', { p: [0, 18.4, 0], k: 1 });
		}));
		// the dragon's head and body, by the left tower
		put(-5.2, 0, 4.4, 0, () => {
			const G = '#2f9f6f';
			K.add(TUBE([[3.4, 0.6, -1.6], [2.8, 1.8, -0.6], [1.6, 1.2, -0.2], [0.6, 2, -0.2], [0, 1.7, 0.6]], 0.62, 40, 12), G).add(SP(1.15, 20, 14), G, { p: [0, 1.9, 0.9], s: [1.05, 0.9, 1.1] }).add(BX(1.7, 0.36, 1.6), G, { p: [0, 2.05, 2] }).add(BX(1.5, 0.26, 1.4), '#1f7f57', { p: [0, 0.75, 1.9] }).add(BX(1.3, 1, 0.2), '#8f2420', { p: [0, 1.4, 1.3] }).add(BX(0.5, 0.1, 1.6), '#ff5a4a', { p: [0, 0.98, 2] });
			[-1, 1].forEach((e) => { K.add(SP(0.24, 12, 10), '#ffffff', { p: [e * 0.55, 2.62, 1.6] }).add(SP(0.13, 10, 8), '#1c1a20', { p: [e * 0.58, 2.66, 1.8] }).add(TUBE([[e * 0.4, 2.7, 0.8], [e * 0.8, 3.5, 0.4], [e * 1.3, 3.9, 0.3]], 0.12, 12, 6), '#f2c14e').add(TUBE([[e * 0.6, 2.1, 2.6], [e * 1.4, 2.3, 2.8], [e * 1.9, 1.8, 2.4]], 0.05, 12, 5), '#f2c14e'); for (let i = 0; i < 3; i++) K.add(new T.ConeGeometry(0.11, 0.36, 6), '#fffdf4', { p: [e * 0.62, 1.74, 1.6 + i * 0.5], r: [Math.PI, 0, 0] }); });
			for (let i = 0; i < 6; i++) K.add(new T.ConeGeometry(0.3, 0.8, 6), '#e2502f', { p: [(i - 2.5) * 0.42, 2.7 - Math.abs(i - 2.5) * 0.18, 0.1], r: [-0.7, 0, (2.5 - i) * 0.24] });
		});
		put(5.2, 0, 4.4, 0, () => {
			const Y = '#f0a93a';
			K.add(SP(1.25, 22, 16), Y, { p: [0, 1.8, 0.9], s: [1.1, 0.95, 1] }).add(SP(1, 16, 12), Y, { p: [0, 1.1, -1], s: [1.1, 0.9, 1.7] }).add(SP(0.62, 14, 10), '#fff3dc', { p: [0, 1.45, 1.95], s: [1.25, 0.75, 0.6] }).add(SP(0.18, 10, 8), '#33201c', { p: [0, 1.82, 2.3] }).add(BX(1.1, 0.7, 0.3), '#8f2420', { p: [0, 0.85, 1.9] });
			[-1, 1].forEach((e) => { K.add(SP(0.24, 12, 10), '#ffffff', { p: [e * 0.5, 2.25, 1.86] }).add(SP(0.13, 10, 8), '#1c1a20', { p: [e * 0.5, 2.27, 2.06] }).add(SP(0.36, 12, 8), Y, { p: [e * 0.95, 2.85, 0.7] }).add(SP(0.2, 10, 8), '#e2705a', { p: [e * 0.95, 2.88, 0.95] }); for (let i = 0; i < 3; i++) K.add(TUBE([[e * 0.55, 2.62 - i * 0.42, 1.98 - i * 0.03], [e * 0.95, 2.6 - i * 0.44, 1.66], [e * 1.28, 2.45 - i * 0.42, 1.0]], 0.07, 10, 5), '#33201c'); });
			for (let i = 0; i < 3; i++) K.add(TUBE([[-0.9, 1.5 - 0.1 * i, -0.4 - i * 0.7], [0, 2.06 - 0.1 * i, -0.4 - i * 0.7], [0.9, 1.5 - 0.1 * i, -0.4 - i * 0.7]], 0.1, 14, 5), '#33201c');
		});
		done();
		solids.box(x, z, ry, 19.2, 9.2, y - 5, y + 0.5);
		[-1, 1].forEach((s) => {
			const c = Math.cos(ry), n = Math.sin(ry), a = x + s * 5.2 * c - n, b = z - s * 5.2 * n - c;
			solids.round(a, b, 4.2, y, y + 17);
			solids.round(a, b, 2.8, y + 16, y + 20.8);
			solids.box(x, z, ry, s < 0 ? 6.6 : 3, 5, y, y + 4.2, s < 0 ? -4 : 5.2, 4.8);
		});
	};

	/** The lighthouse at Eluanbi, the southern end of Taiwan, in its fort. */
	const lighthouse = (x, z) => {
		const y = at(x, z) - 0.2;
		O(x, y, z);
		K.add(CY(3.6, 3.9, 8.4, 40), WHITE, { p: [0, -2, 0], m: 1 });
		for (let i = 0; i < 16; i++) { const a = (i / 16) * TAU; K.add(BX(0.8, 0.5, 0.5), WHITE, { p: [Math.sin(a) * 3.4, 2.4, Math.cos(a) * 3.4], r: [0, a, 0] }).add(BX(0.24, 0.7, 0.1), '#3b3a3c', { p: [Math.sin(a + 0.2) * 3.72, 1.4, Math.cos(a + 0.2) * 3.72], r: [0, a + 0.2, 0] }); }
		K.add(CY(1.45, 2.1, 9, 36), WHITE, { p: [0, 6.4, 0], m: 1 }).add(CY(2.1, 1.5, 0.5, 36), '#e6e2d8', { p: [0, 11, 0] }).add(new T.TorusGeometry(2, 0.06, 6, 40), '#3b3a3c', { p: [0, 12, 0], r: [Math.PI / 2, 0, 0] });
		for (let i = 0; i < 14; i++) { const a = (i / 14) * TAU; K.add(CY(0.04, 0.04, 0.9, 6), '#3b3a3c', { p: [Math.sin(a) * 2, 11.6, Math.cos(a) * 2] }); }
		K.add(CY(1, 1, 1.7, 20), '#ffe9a8', { p: [0, 12, 0], m: 6 });
		for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU; K.add(BX(0.08, 1.7, 0.08), '#3b3a3c', { p: [Math.sin(a) * 1.04, 12, Math.cos(a) * 1.04] }); }
		K.add(LA([[1.3, 0], [1.2, 0.2], [0.7, 0.8], [0.16, 1.1], [0.05, 1.8], [0, 1.8]], 28), '#3b3a3c', { p: [0, 12.8, 0] });
		[4, 7, 9.4].forEach((h, i) => K.add(BX(0.6, 0.9, 0.16), '#3f6f8e', { p: [0, h, 2.12 - h * 0.075 - 0.02 * i], m: 4 }));
		done();
		solids.round(x, z, 3.9, y - 3, y + 2.9);
		solids.round(x, z, 2.2, y + 2, y + 14.8);
	};
	return { cks, gate, theater, grandHotel, longshan, jiufen, opera, pagodas, lighthouse };
}
