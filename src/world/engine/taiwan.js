// More of Taiwan: buildings anyone there would know, modelled from photographs.
import * as T from 'three';
import { rnd } from './terrain.js';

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
		{ put, cloth, roof, slab, rect, arch, taper, rail, mix } = masonry(K, B),
		WHITE = '#f8f6f0',
		BLUE = '#23408f',
		TAU = Math.PI * 2;
	const done = () => K.base.identity();

	/** Chiang Kai-shek Memorial Hall: white battered walls, a tall arch, a double octagonal roof of deep blue tiles. */
	const cks = (x, z, ry) => {
		const y = at(x, z) - 0.1;
		O(x, y, z, ry);
		[[25, 1.2, 0], [21, 1.2, 1.2], [17.4, 1.2, 2.4]].forEach(([w, h, b]) => {
			K.add(BX(w, h + (b ? 0 : 1), w), WHITE, { p: [0, b + h / 2 - (b ? 0 : 0.5), 0], m: 1 }).add(BX(w + 0.2, 0.16, w + 0.2), '#e3dfd4', { p: [0, b + h - 0.08, 0] });
			[0, 1, 2, 3].forEach((i) => put(0, 0, 0, (i * Math.PI) / 2, () => (i ? rail(-w / 2 + 0.2, w / 2 - 0.2, b + h, w / 2 - 0.2) : [-1, 1].forEach((s) => rail((s * w) / 2 - s * 0.2, s * 4.6, b + h, w / 2 - 0.2)))));
		});
		// the long stairs, with the carved ramp between them
		for (let i = 0; i < 18; i++) [-1, 1].forEach((s) => K.add(BX(3, 0.2 * (18 - i) + 0.4, 0.42), i % 2 ? '#c4c1b9' : '#b4b1a8', { p: [s * 2.9, (0.2 * (18 - i)) / 2 - 0.2, 8.9 + i * 0.42] }));
		K.add(cloth(1, 1, (u, v) => [(u - 0.5) * 2.7, mix(3.75, 0.16, v), mix(8.7, 16.5, v)], 3, 8), WHITE, { m: 1 });
		for (let i = 0; i < 6; i++) K.add(new T.TorusGeometry(0.72, 0.07, 6, 24), '#dcd8cc', { p: [0, mix(3.5, 0.5, i / 5), mix(9.4, 15.9, i / 5)], r: [-Math.PI / 2 + 0.43, 0, 0] });
		[-4.5, 4.5].forEach((a) => K.add(cloth(1, 1, (u, v) => [a + (u - 0.5) * 0.4, mix(4.5, 0.9, v), mix(8.7, 16.5, v)]), WHITE).add(TUBE([[a, 4.4, 8.7], [a, 0.8, 16.5]], 0.2, 2, 6), WHITE));
		// the hall
		K.add(taper(13.6, 11, 9.6), WHITE, { p: [0, 8.4, 0], m: 1 });
		K.add(slab((p) => p.moveTo(-3.7, 0).lineTo(3.7, 0).lineTo(3.2, 9.3).lineTo(-3.2, 9.3).lineTo(-3.7, 0), [arch(0, 4.4, 0.01, 4.1)], 1.4), WHITE, { p: [0, 3.6, 6.7], m: 1 });
		K.add(BX(4.4, 6.4, 0.2), '#2b2a30', { p: [0, 6.7, 6.3] }).add(new T.TorusGeometry(2.36, 0.2, 8, 28, Math.PI), '#e9e6dd', { p: [0, 7.7, 7.42] });
		[-1, 1].forEach((s) => K.add(BX(0.36, 4.1, 0.3), '#e9e6dd', { p: [s * 2.36, 5.65, 7.42] }).add(BX(1.9, 5.4, 0.16), '#8b2f22', { p: [s * 1.1, 6.3, 6.42], m: 7 }));
		K.add(BX(11.7, 0.6, 11.7), '#e9e6dd', { p: [0, 13.4, 0] }).add(BX(12.2, 0.25, 12.2), WHITE, { p: [0, 13.8, 0] });
		K.add(BX(1.1, 1.7, 0.24), '#b3372a', { p: [0, 12.5, 6.55], r: [0.1, 0, 0] }).add(BX(0.8, 1.4, 0.26), '#27418c', { p: [0, 12.5, 6.57], r: [0.1, 0, 0] });
		const eight = (R, r, h, b, lift) => {
			const f = (u, v) => {
				const k = u * 8,
					a = (u + 1 / 16) * TAU,
					n = ((k % 1) + 1) % 1,
					e = Math.abs(2 * n - 1),
					w = Math.cos(Math.PI / 8) / Math.cos((n - 0.5) * (Math.PI / 4)),
					q = mix(R, r, v) * w;
				return [Math.sin(a) * q, b + h * v ** 1.45 + lift * e ** 3 * (1 - v) ** 2, Math.cos(a) * q];
			};
			K.add(cloth(128, 12, f, R * 6, Math.hypot(R - r, h)), BLUE, { m: 3 });
			K.add(cloth(128, 1, (u, v) => { const [a, c, d] = f(u, 0), k = mix(1, (r + 1) / R, v); return [a * k, c - 0.05 - v * 0.5, d * k]; }, R * 9, 1), '#e8e4da', { m: 9 });
			K.add(TUBE([...Array(65)].map((_, i) => f(i / 64, 0)), 0.15, 128, 6), '#1b2f6c');
			for (let i = 0; i < 8; i++) K.add(TUBE([0, 0.25, 0.5, 0.75, 1].map((t) => { const p = f(i / 8, t); return [p[0], p[1] + 0.12, p[2]]; }), 0.17, 12, 6), '#1b2f6c');
		};
		K.add(CY(5.6, 5.9, 0.9, 8).rotateY(Math.PI / 8), WHITE, { p: [0, 14.3, 0] });
		eight(8.3, 4.6, 2.3, 14.9, 0.75);
		K.add(CY(4.5, 4.7, 1.9, 8).rotateY(Math.PI / 8), '#e8e4da', { p: [0, 17.6, 0] });
		for (let i = 0; i < 16; i++) { const a = (i / 16) * TAU; K.add(BX(0.8, 0.8, 0.1), '#27418c', { p: [Math.sin(a) * 4.62, 17.6, Math.cos(a) * 4.62], r: [0, a, 0] }); }
		eight(6.6, 0.45, 5.4, 18.4, 0.8);
		K.add(LA([[0.6, 0], [0.8, 0.2], [0.42, 0.5], [0.95, 1.1], [0.9, 1.5], [0.35, 2], [0.08, 2.5], [0, 2.6]], 24), '#d9702f', { p: [0, 23.6, 0], k: 1 });
		done();
		const S = solids;
		S.box(x, z, ry, 25.4, 25.4, y - 3, y + 1.3);
		S.box(x, z, ry, 21.2, 21.2, y, y + 2.5);
		S.box(x, z, ry, 17.6, 17.6, y, y + 4.6);
		[0, 1, 2, 3, 4, 5].forEach((i) => S.box(x, z, ry, 9.6, 1.4, y - 2, y + 3.9 - i * 0.62, 0, 9.4 + i * 1.3));
		S.box(x, z, ry, 13.8, 15.2, y + 3, y + 14.2, 0, 0.3);
		S.round(x, z, 8.6, y + 13.8, y + 17.4);
		S.round(x, z, 6.8, y + 17, y + 21);
		S.round(x, z, 2.6, y + 20, y + 26.4);
	};

	/** Liberty Square's gate: five arches, six pillars and eleven blue roofs. */
	const gate = (x, z, ry) => {
		const y = at(x, z) - 0.05;
		O(x, y, z, ry);
		const bays = [[0, 6.4, 5.4, 10.4], [-6.5, 4.7, 4.3, 8.4], [6.5, 4.7, 4.3, 8.4], [-11.9, 3.7, 3.4, 6.6], [11.9, 3.7, 3.4, 6.6]],
			posts = [[3.9, 9.2], [9.4, 7.2], [14.3, 5.4]];
		K.add(slab((p) => {
			p.moveTo(-14.3, 0).lineTo(-14.3, 6.6).lineTo(-9.4, 6.6).lineTo(-9.4, 8.4).lineTo(-3.6, 8.4).lineTo(-3.6, 10.4).lineTo(3.6, 10.4).lineTo(3.6, 8.4).lineTo(9.4, 8.4).lineTo(9.4, 6.6).lineTo(14.3, 6.6).lineTo(14.3, 0).lineTo(-14.3, 0);
		}, bays.map(([a, w, h]) => arch(a, w, 0.01, h - w / 2)), 1), WHITE, { m: 1 });
		bays.forEach(([a, w, h, t], i) => {
			[-0.58, 0.58].forEach((f) => {
				K.add(new T.TorusGeometry(w / 2 + 0.16, 0.17, 6, 28, Math.PI), '#e6e2d8', { p: [a, h - w / 2, f] });
				if (i) K.add(BX(w - 0.8, 0.9, 0.1), '#e6e2d8', { p: [a, h + 1.35, f] }).add(BX(w - 1.2, 0.6, 0.12), WHITE, { p: [a, h + 1.35, f * 1.02] });
			});
			K.add(BX(w + 1, 0.5, 1.7), '#e6e2d8', { p: [a, t + 0.1, 0] }).add(BX(w + 1.8, 0.4, 2.3), WHITE, { p: [a, t + 0.5, 0] });
			put(a, 0, 0, 0, () => roof(w + 2.2, 4, w + 0.2, 1.3, t + 0.95, { c: BLUE, ridge: '#1b2f6c', eave: '#e8e4da', lift: 0.5, ends: 0.7, deep: 0.9 }));
		});
		posts.forEach(([a, h]) => [-1, 1].forEach((s) => {
			K.add(BX(0.95, h, 1.5), WHITE, { p: [s * a, h / 2, 0], m: 1 }).add(taper(1.9, 1.3, 1.5), '#efece4', { p: [s * a, 0.75, 0], s: [1, 1, 1.9] }).add(BX(1.2, 0.3, 3), WHITE, { p: [s * a, 1.6, 0] });
			K.add(BX(1.3, 0.3, 1.9), '#e6e2d8', { p: [s * a, h + 0.1, 0] });
			put(s * a, 0, 0, 0, () => roof(2, 2.9, 0.8, 0.8, h + 0.35, { c: BLUE, ridge: '#1b2f6c', eave: '#e8e4da', lift: 0.3, deep: 0.5 }));
		}));
		K.add(BX(4.6, 1.8, 0.2), '#e9e4d4', { p: [0, 8.2, 0.6] });
		sign('liberty', 4.3, 1.48, [0, 8.2, 0.72]);
		done();
		posts.forEach(([a, h]) => [-1, 1].forEach((s) => {
			solids.box(x, z, ry, 1.9, 3.7, y - 2, y + 2, s * a, 0);
			solids.box(x, z, ry, 1.3, 1.9, y, y + h + 1.6, s * a, 0);
		}));
		bays.forEach(([a, w, h, t]) => solids.box(x, z, ry, w + 3, 3.4, y + h - 0.9, y + t + 2.8, a, 0));
	};

	/** The National Theater and the Concert Hall: golden double roofs on red columns. */
	const theater = (x, z, ry) => {
		const y = at(x, z) - 0.1,
			w = 13, d = 9;
		O(x, y, z, ry);
		K.add(BX(w + 4, 2.4, d + 4), WHITE, { p: [0, 0.2, 0], m: 1 });
		[0, 1, 2, 3].forEach((i) => put(0, 0, 0, (i * Math.PI) / 2, () => { const a = (i % 2 ? d : w) / 2 + 1.8, b = (i % 2 ? w : d) / 2 + 1.8; if (i) rail(-a, a, 1.4, b); else [-1, 1].forEach((s) => rail(s * a, s * 2.4, 1.4, b)); }));
		for (let i = 0; i < 7; i++) K.add(BX(4.6, 0.2 * (7 - i) + 0.5, 0.36), i % 2 ? '#d9d5ca' : '#c9c5ba', { p: [0, (0.2 * (7 - i)) / 2 - 0.25, d / 2 + 2.2 + i * 0.36] });
		K.add(BX(w - 1.6, 5.4, d - 1.6), '#efe6d2', { p: [0, 4.1, 0], m: 1 }).add(BX(w - 3, 3.6, 0.14), '#3a2a2a', { p: [0, 3.2, d / 2 - 0.76] });
		for (let i = 0; i < 8; i++) [-1, 1].forEach((s) => K.add(CY(0.3, 0.32, 5.2, 14), '#c2302a', { p: [((i - 3.5) * (w - 0.8)) / 7, 4, (s * d) / 2 - s * 0.2] }));
		for (let i = 1; i < 5; i++) [-1, 1].forEach((s) => K.add(CY(0.3, 0.32, 5.2, 14), '#c2302a', { p: [(s * w) / 2 - s * 0.4, 4, ((i - 2.5) * (d - 0.4)) / 5] }));
		for (let i = 0; i < 5; i++) K.add(BX(1.3, 3.2, 0.1), '#a5402c', { p: [(i - 2) * 1.8, 3.1, d / 2 - 0.68], m: 7 });
		K.add(BX(w, 0.7, d), '#2f7d6d', { p: [0, 6.8, 0] }).add(BX(w + 0.1, 0.16, d + 0.1), '#f0c75a', { p: [0, 6.5, 0] });
		roof(w + 3.4, d + 3.4, w - 2, 1.9, 7.2, { c: '#e09a35', ridge: '#c87b28', deep: 1.6 });
		K.add(BX(w - 3, 1.7, d - 3), '#c2302a', { p: [0, 9.5, 0] });
		roof(w + 0.6, d + 0.6, w - 4.6, 3.1, 10.3, { c: '#e09a35', ridge: '#c87b28', ends: 1, deep: 1.6 });
		done();
		solids.box(x, z, ry, w + 4.2, d + 4.2, y - 3, y + 2.4);
		solids.box(x, z, ry, 4.8, 3, y - 2, y + 1.3, 0, d / 2 + 3.2);
		solids.box(x, z, ry, w + 0.4, d + 0.4, y, y + 7.4);
		solids.box(x, z, ry, w + 3.6, d + 3.6, y + 6.8, y + 10.2);
		solids.box(x, z, ry, w + 1, d + 1, y + 10, y + 12.4);
		solids.box(x, z, ry, w - 3.6, 3, y + 12, y + 15.4);
	};

	/** The Grand Hotel: fourteen storeys of red columns and balconies under two golden roofs. */
	const grandHotel = (x, z, ry) => {
		const y = at(x, z) - 0.1,
			w = 21, d = 9, n = 9, f = 1.55,
			base = 2.6, H = base + n * f;
		O(x, y, z, ry);
		K.add(BX(w + 3, 2.6, d + 3), '#d8d2c4', { p: [0, 0.3, 0], m: 5 }).add(BX(w - 1.6, n * f + 1, d - 1.6), '#7c2622', { p: [0, base + (n * f) / 2 - 0.4, 0], m: 1 });
		for (let i = 0; i <= n; i++) K.add(BX(w, 0.2, d), '#b32a26', { p: [0, base + i * f - 0.1, 0] });
		for (let s = 0; s < 4; s++) put(0, 0, 0, (s * Math.PI) / 2, () => {
			const a = s % 2 ? d : w, b = (s % 2 ? w : d) / 2, m = s % 2 ? 6 : 14;
			for (let i = 0; i <= m; i++) K.add(CY(0.19, 0.19, n * f, 10), '#d2342c', { p: [(i / m - 0.5) * (a - 0.4), base + (n * f) / 2, b - 0.2] });
			for (let j = 0; j < n; j++) {
				const v = base + j * f;
				K.add(BX(a - 0.4, 0.08, 0.08), '#ef5a40', { p: [0, v + 0.55, b - 0.16] }).add(BX(a - 0.4, 0.3, 0.04), '#a62824', { p: [0, v + 0.28, b - 0.16], m: 9 }).add(BX(a - 0.4, 0.2, 0.1), '#2f8f7a', { p: [0, v + f - 0.32, b - 0.14] });
				for (let i = 0; i < m; i++) K.add(BX((a / m) * 0.62, 0.95, 0.06), (i * 7 + j * 3 + s) % 5 ? '#4b3030' : '#ffd98c', { p: [((i + 0.5) / m - 0.5) * (a - 0.4), v + 0.62, b - 0.76], m: (i * 7 + j * 3 + s) % 5 ? 0 : 6 });
			}
		});
		roof(w + 4.4, d + 4.4, w - 1, 1.7, H + 0.55, { c: '#e2923a', ridge: '#c2602a', eave: '#2f8f7a', lift: 0.8, deep: 2 });
		K.add(BX(w - 1.6, 1.9, d - 1.6), '#b32a26', { p: [0, H + 2.6, 0] });
		rail(-w / 2 + 0.6, w / 2 - 0.6, H + 2, d / 2 - 0.2, '#f1e9d6');
		roof(w + 2, d + 2.2, w - 5, 3.6, H + 3.9, { c: '#e2923a', ridge: '#c2602a', eave: '#2f8f7a', lift: 0.9, deep: 1.8, ends: 1.3 });
		// the porch and the stairs down to the garden
		K.add(BX(9.4, 0.3, 3.6), '#b32a26', { p: [0, 4.3, d / 2 + 2] });
		for (let i = 0; i < 6; i++) K.add(CY(0.22, 0.24, 3.4, 12), '#d2342c', { p: [(i - 2.5) * 1.75, 2.8, d / 2 + 3.5] });
		put(0, 0, d / 2 + 2, 0, () => roof(11, 5, 7.6, 1.2, 4.6, { c: '#e2923a', ridge: '#c2602a', eave: '#2f8f7a', lift: 0.4, deep: 0.9, ends: 0.6 }));
		for (let i = 0; i < 4; i++) lantern((i - 1.5) * 2.2, 3.6, d / 2 + 3.7, '#ff5a3a', 1);
		for (let i = 0; i < 8; i++) K.add(BX(11, 0.2 * (8 - i) + 0.5, 0.42), '#d8d2c4', { p: [0, (0.2 * (8 - i)) / 2 - 0.25, d / 2 + 4.4 + i * 0.42], m: 5 });
		[-1, 1].forEach((s) => { rail(s * 5.8, s * (w / 2 + 1.3), 1.6, d / 2 + 1.3); });
		done();
		solids.box(x, z, ry, w + 3.2, d + 3.2, y - 4, y + 2.5);
		solids.box(x, z, ry, w + 0.2, d + 0.2, y, y + H + 1);
		solids.box(x, z, ry, w + 4.8, d + 4.8, y + H + 0.2, y + H + 3.2);
		solids.box(x, z, ry, w + 2.4, d + 2.6, y + H + 3, y + H + 5.6);
		solids.box(x, z, ry, w - 3, 3.4, y + H + 5, y + H + 9.6);
		solids.box(x, z, ry, 11.2, 5.2, y, y + 6.8, 0, d / 2 + 2);
		solids.box(x, z, ry, 11.2, 3.6, y - 3, y + 1.6, 0, d / 2 + 6);
	};

	// ---- tile roofs, ridges and carved beasts that the temple, the pagodas and the teahouse share
	/** A round limb along `pts` whose radius at t (0 to 1) is R(t): horns, tails, bodies. */
	const limb = (pts, R, n = 12, s = 6) => {
		const c = new T.CatmullRomCurve3(pts.map((p) => new T.Vector3(...p))),
			g = new T.TubeGeometry(c, n, 1, s),
			P = g.attributes.position;
		for (let i = 0; i <= n; i++) {
			const o = c.getPointAt(i / n), r = R(i / n);
			for (let j = i * (s + 1); j < (i + 1) * (s + 1); j++) P.setXYZ(j, o.x + (P.getX(j) - o.x) * r, o.y + (P.getY(j) - o.y) * r, o.z + (P.getZ(j) - o.z) * r);
		}
		return g;
	};
	/** `n` rows of half-round tiles up the slope f(u, v), v from the eave to the ridge. */
	const barrels = (f, n, c, rows = 2, r = 0.09) => {
		const P = [], I = [];
		for (let i = 0; i < n; i++)
			for (let j = 0; j <= rows; j++) {
				const u = (i + 0.5) / n, e = 0.3 / n, b = P.length / 3;
				P.push(...f(u - e, j / rows));
				const m = f(u, j / rows);
				P.push(m[0], m[1] + r, m[2], ...f(u + e, j / rows));
				if (j) I.push(b - 3, b - 2, b, b - 2, b + 1, b, b - 2, b - 1, b + 1, b - 1, b + 2, b + 1);
			}
		const g = new T.BufferGeometry();
		g.setAttribute('position', new T.Float32BufferAttribute(P, 3));
		g.setIndex(I);
		g.computeVertexNormals();
		K.add(g, c);
	};
	/** A line along f(t) in n steps, square in section and set on its edge. */
	const cord = (f, n, r, c) => {
		const P = [], I = [];
		for (let i = 0; i <= n; i++) {
			const p = f(i / n), a = f(Math.max(0, i - 1) / n), b = f(Math.min(n, i + 1) / n), L = Math.hypot(b[0] - a[0], b[2] - a[2]) || 1, e = ((b[2] - a[2]) / L) * r, o = (-(b[0] - a[0]) / L) * r;
			P.push(p[0] + e, p[1], p[2] + o, p[0], p[1] + r, p[2], p[0] - e, p[1], p[2] - o, p[0], p[1] - r, p[2]);
			if (i) for (let j = 0; j < 4; j++) { const q = i * 4 + j, w = i * 4 + ((j + 1) % 4); I.push(q - 4, q, w - 4, q, w, w - 4); }
		}
		const g = new T.BufferGeometry();
		g.setAttribute('position', new T.Float32BufferAttribute(P, 3));
		g.setIndex(I);
		g.computeVertexNormals();
		K.add(g, c);
	};
	const TILE = { c: '#bd5a3b', bed: '#74392a', edge: '#4f9068', under: '#7e2b22', ridge: '#b9b4a6' };
	/** A roof between two outlines, from the eave P at height y to Q, h higher: `per` rows of tiles to a side, corners lifted. */
	const skirt = (P, Q, y, h, { c, bed, edge, under, ridge } = TILE, { lift = 0.4, per = 8, drop = 0.35, hip = 0.09, rows = 2 } = {}) =>
		P.forEach((a, i) => {
			const j = (i + 1) % P.length, b = P[j], m = Q[i], n = Q[j], L = Math.hypot(b[0] - a[0], b[1] - a[1]);
			const f = (u, v) => {
				const o = (k) => mix(mix(a[k], b[k], u), mix(m[k], n[k], u), v);
				return [o(0), y + h * (0.62 * v + 0.38 * v * v) + lift * Math.abs(2 * u - 1) ** 3 * (1 - v) ** 2, o(1)];
			};
			K.add(cloth(rows > 1 ? 6 : 4, rows, f), bed);
			barrels(f, Math.max(3, Math.round((per * L) / Math.hypot(P[1][0] - P[0][0], P[1][1] - P[0][1]))), c, rows);
			K.add(cloth(4, 1, (u, v) => { const p = f(u, v); return [p[0], mix(f(u, 0)[1] - 0.05, y - drop, v), p[2]]; }), under);
			cord((t) => f(t, 0), rows > 1 ? 5 : 3, 0.08, edge);
			cord((t) => { const p = f(0, t); return [p[0], p[1] + 0.07, p[2]]; }, rows, hip, ridge);
		});
	/** A dragon of coloured porcelain on a ridge, 1.3 s long, its head towards `s`. */
	const wyrm = (x, y, z, s, k, c) => {
		const M = K.base.clone();
		K.base.multiply(new T.Matrix4().makeTranslation(x, y, z)).multiply(new T.Matrix4().makeScale(s * k, k, k));
		K.add(limb([[-0.75, 0.62, 0], [-0.55, 0.28, 0.05], [-0.28, 0.34, -0.05], [-0.05, 0.14, 0.05], [0.2, 0.4, 0], [0.36, 0.52, 0]], (t) => 0.03 + 0.085 * Math.sin(Math.PI * Math.min(1, t * 0.85 + 0.12)), k < 0.8 ? 7 : 12, k < 0.8 ? 4 : 5), c)
			.add(SP(0.13, k < 0.8 ? 5 : 7, k < 0.8 ? 4 : 5), c, { p: [0.45, 0.55, 0], s: [1.35, 0.85, 0.9] })
			.add(BX(0.2, 0.05, 0.12), '#c8452f', { p: [0.58, 0.47, 0], r: [0, 0, -0.35] });
		if (k >= 0.8) [-1, 1].forEach((e) => K.add(limb([[0.4, 0.62, e * 0.05], [0.3, 0.8, e * 0.1], [0.34, 0.95, e * 0.12]], (t) => 0.03 * (1.1 - t), 2, 3), '#f0dfae').add(limb([[0.1, 0.2, e * 0.06], [0.2, 0.06, e * 0.18], [0.32, 0.1, e * 0.2]], () => 0.035, 2, 3), c));
		for (let i = 0; i < 6; i += k < 0.8 ? 2 : 1) K.add(new T.ConeGeometry(0.05, 0.18, 3, 1, true), i % 2 ? '#e0a63a' : '#d9543a', { p: [-0.55 + i * 0.16, [0.42, 0.47, 0.42, 0.33, 0.33, 0.48][i], 0], r: [0, 0, 0.3] });
		K.base.copy(M);
	};
	const FLECK = ['#3f86a8', '#d9543a', '#4b9a6c', '#e0b04a', '#e9e2d0', '#2f5f8a', '#d98aa0'];
	/**
	 * A southern temple roof over w × d, its ridge along x: concave slopes, the ridge sagging between two swallowtails
	 * and set with porcelain. With `hip`, the ends slope too, below a gable that far in.
	 */
	const swallow = (w, d, h, y, { hip = 0, up = 0.5, lift = 0.35, n = 20, tail = 1, band = 0.4, curl = 0.5, tone = TILE, spine = tone.ridge, rows = 2 } = {}) => {
		const g = w / 2 - hip, k = hip / (d / 2),
			rise = (q, v) => y + h * (0.6 * v + 0.4 * v * v) + up * Math.abs(q) ** 2.4 * v * v + lift * Math.abs(q) ** 3 * (1 - v) ** 2,
			f = (u, v) => { const q = 2 * u - 1; return [(k && v < k ? mix(w / 2, g, v / k) : g) * q, rise(q, v), (d / 2) * (1 - v)]; },
			top = (u, o = 0) => [g * (2 * u - 1), rise(2 * u - 1, 1) + o, 0];
		[0, Math.PI].forEach((a) => put(0, 0, 0, a, () => {
			K.add(cloth(tail > 0.4 ? 10 : 6, rows, f), tone.bed);
			barrels(f, n, tone.c, rows);
			K.add(cloth(5, 1, (u, v) => { const p = f(u, 0); return [p[0] * (1 - v * 0.06), p[1] - 0.05 - v * 0.42, p[2] - v * Math.min(1, d / 5)]; }), tone.under);
			cord((t) => f(t, 0), 8, 0.09, tone.edge);
			// the ridges that run down the slope end in a scroll with figures on it
			[0, 1].forEach((u) => {
				const s = u ? 1 : -1, low = k || 0.1, e = f(u, low), o = f(u, 0);
				cord((t) => { const p = f(u, mix(1, low, t)); return [p[0], p[1] + 0.12, p[2]]; }, rows, 0.13, spine);
				if (k) cord((t) => { const p = f(u, k * (1 - t)); return [p[0], p[1] + 0.1, p[2]]; }, 3, 0.11, spine);
				if (curl) {
					K.add(limb([[e[0], e[1] + 0.1, e[2] - 0.2], [e[0] + s * 0.1, e[1] + 0.2, e[2] + 0.15], [e[0] + s * 0.35 * curl, e[1] + 0.5 * curl, e[2] + 0.3], [e[0] + s * 0.5 * curl, e[1] + 1.25 * curl, e[2] + 0.25]], (t) => 0.13 * (1.1 - t), 3, 3), spine);
					(tail ? [0, 1, 2] : [0]).forEach((i) => K.add(new T.OctahedronGeometry(0.19), FLECK[(i * 2 + u) % 7], { p: [e[0] - s * i * 0.13, e[1] + 0.32 * (curl + 0.5) + (i % 2) * 0.16, e[2] - 0.1 + i * 0.07], r: [0.4 * i, i, 0.3] }));
					if (k) K.add(limb([[o[0] - s * 0.2, o[1] + 0.05, o[2] - 0.2], [o[0] + s * 0.15, o[1] + 0.2, o[2] + 0.15], [o[0] + s * 0.4, o[1] + 0.6, o[2] + 0.4]], (t) => 0.11 * (1.1 - t), 3, 3), spine);
				}
			});
			if (k) {
				const end = (u, v) => [w / 2 - hip * v, rise(1, v * k) - (1 - Math.abs(2 * u - 1) ** 3) * lift * (1 - v * k) ** 2, (d / 2) * (1 - v * k) * (2 * u - 1)];
				K.add(cloth(8, 2, end), tone.bed);
				barrels(end, Math.round((n * d) / w), tone.c, 2);
				K.add(cloth(8, 1, (u, v) => { const p = end(u, 0); return [p[0] - v * 0.8, p[1] - 0.05 - v * 0.42, p[2]]; }), tone.under);
				cord((t) => end(t, 0), 8, 0.08, tone.edge);
			}
			K.add(cloth(2, 2, (u, v) => { const t = mix(k, 1, v); return [g - (k ? 0.06 : 0.3), rise(1, t) - 0.06, (d / 2 - (k ? 0 : 0.35)) * (1 - t) * (2 * u - 1)]; }), k ? '#c9803a' : '#b7ab98');
			K.add(cloth(8, 1, (u, v) => { const p = top(u, v * band); return [p[0], p[1], 0.1]; }), spine);
			const m = Math.round(g * 3.4);
			for (let i = 0; i < m; i++) { const p = top((i + 0.5) / m, band * 0.55 + (i % 3) * 0.04); K.add(new T.PlaneGeometry(0.2, band * 0.5), FLECK[(i * 3) % 7], { p: [p[0], p[1], 0.13], r: [0, 0, (i % 3) - 1] }); }
		}));
		cord((t) => top(t, band), 8, 0.09, '#7f8f98');
		if (tail) [-1, 1].forEach((s) => {
			const e = top(s < 0 ? 0 : 1, band);
			K.add(limb([[e[0] - s * 0.5, e[1] - 0.12, 0], [e[0] + s * 0.05, e[1] + 0.02, 0], [e[0] + s * 0.42 * tail, e[1] + 0.42 * tail, 0], [e[0] + s * 0.66 * tail, e[1] + 1.05 * tail, 0]], (t) => 0.14 * (1.08 - t), 5, 4), spine);
			K.add(BX(0.16, band + 0.3, 0.3), '#d3cdbd', { p: [e[0], e[1] - band / 2, 0] });
		});
		return top;
	};

	/**
	 * Longshan Temple at Mengjia (Taipei): the front hall with its lower wings and two side gates, the court between the
	 * drum tower (left) and the bell tower (right), the main hall under two roofs, long side halls and the rear hall.
	 */
	const longshan = (x, z, ry) => {
		const y = at(x, z) - 0.1,
			ST = '#a89f90', PALE = '#cbc2b0', DK = '#4a4744', RED = '#a92f27', GOLD = '#c9973a', F = 0.45;
		O(x, y, z, ry);
		K.add(BX(22.6, 4, 21.6), '#8f887c', { p: [0, F - 2, -1.7], m: 14 });
		/** A stone column with a dragon wound round it. */
		const pillar = (a, b, base, h, wound = 1) => {
			K.add(CY(0.17, 0.19, h, 10), wound ? '#5b5751' : '#77716a', { p: [a, base + h / 2, b] }).add(CY(0.28, 0.32, 0.3, 8), ST, { p: [a, base + 0.15, b] }).add(BX(0.5, 0.26, 0.5), GOLD, { p: [a, base + h - 0.1, b] });
			if (wound) K.add(limb([...Array(13)].map((_, i) => [a + Math.cos(i * 0.95) * 0.23, base + 0.35 + (i * (h - 0.8)) / 12, b + Math.sin(i * 0.95) * 0.23]), (t) => 0.06 + 0.05 * t, 14, 3), '#8b857a').add(SP(0.14, 7, 5), '#8b857a', { p: [a - 0.05, base + h - 0.5, b + 0.28], s: [1, 0.8, 1.4] });
		};
		/** Carved and gilded beams under an eave, w long. */
		const beams = (w, a, h, b) => {
			K.add(BX(w, 0.5, 0.2), '#3f2a22', { p: [a, h, b] }).add(BX(w, 0.14, 0.26), GOLD, { p: [a, h - 0.25, b] }).add(BX(w, 0.08, 0.26), '#3d7f78', { p: [a, h + 0.08, b] });
			const n = Math.round(w / 0.7);
			for (let i = 0; i < n; i++) K.add(BX(0.2, 0.3, 0.42), i % 2 ? GOLD : '#7e5a2c', { p: [a + ((i + 0.5) / n - 0.5) * w, h + 0.2, b + 0.14] });
		};
		/** A dark carved window in a pale frame. */
		const lattice = (w, h, p) => K.add(BX(w + 0.2, h + 0.2, 0.08), '#ded6c6', { p }).add(BX(w, h, 0.12), '#57524b', { p }).add(BX(w * 0.5, h * 0.5, 0.16), '#7d766b', { p, r: [0, 0, 0.78] });

		// ---- the front hall: a middle bay with the way in, two open bays with lanterns, four columns
		const E = 3.7;
		K.add(BX(8.2, E - F, 0.3), '#5a4a40', { p: [0, (E + F) / 2 + 0.1, 5.2] });
		[-1, 1].forEach((s) => {
			K.add(BX(1, E - F, 0.4), ST, { p: [s * 1.32, (E + F) / 2, 6.6], m: 5 });
			lattice(0.55, 0.95, [s * 1.32, 1.85, 6.82]);
			K.add(BX(0.6, 0.35, 0.1), '#6b655b', { p: [s * 1.32, 0.95, 6.83] }).add(BX(0.6, 0.35, 0.1), '#6b655b', { p: [s * 1.32, 2.85, 6.83] });
			K.add(BX(0.22, E - F, 0.5), PALE, { p: [s * 0.74, (E + F) / 2, 6.62] }).add(BX(0.2, E - F, 0.5), PALE, { p: [s * 1.92, (E + F) / 2, 6.62] });
			K.add(BX(1.7, 2.7, 0.1), '#2e2422', { p: [s * 2.85, 1.8, 5.42] });
			// red railings close the side bays; the great lanterns hang above them
			for (let i = 0; i < 9; i++) K.add(BX(0.06, 1, 0.06), RED, { p: [s * (2.1 + i * 0.18), F + 0.55, 6.6] });
			K.add(BX(1.6, 0.1, 0.1), RED, { p: [s * 2.85, F + 1.05, 6.6] });
			K.add(SP(0.4, 12, 9), '#dd4636', { p: [s * 2.75, 2.45, 7.5], s: [1, 1.2, 1], m: 6 }).add(BX(0.34, 0.5, 0.5), '#f2e3c4', { p: [s * 2.75, 2.45, 7.7] }).add(CY(0.2, 0.2, 0.09, 10), DK, { p: [s * 2.75, 2.95, 7.5] }).add(CY(0.03, 0.03, 0.6, 5), DK, { p: [s * 2.75, 3.25, 7.5] });
			pillar(s * 1.92, 8.05, F, E - F);
			pillar(s * 3.75, 8.05, F, E - F, 0);
		});
		// the way in: red pales between two drum stones, the board above
		for (let i = 0; i < 9; i++) K.add(BX(0.07, 1.25, 0.07), '#c02e28', { p: [(i - 4) * 0.145, F + 0.65, 6.7] });
		[0.12, 0.62, 1.2].forEach((h) => K.add(BX(1.26, 0.09, 0.1), '#c02e28', { p: [0, F + h, 6.7] }));
		K.add(BX(1.3, 0.9, 0.3), '#6b3a2c', { p: [0, 3.35, 6.6] }).add(BX(1.4, 2.2, 0.08), '#2a2220', { p: [0, 1.6, 5.42] });
		[-1, 1].forEach((s) => K.add(CY(0.3, 0.3, 0.2, 14), '#8d867a', { p: [s * 0.9, F + 0.45, 7], r: [0, 0, Math.PI / 2] }).add(BX(0.24, 0.25, 0.7), '#77716a', { p: [s * 0.9, F + 0.12, 7] }));
		beams(8.2, 0, E + 0.15, 8.05);
		beams(2.3, 0, 3.05, 7.05);
		K.add(BX(1.92, 0.62, 0.1), GOLD, { p: [0, 3.36, 8.3], k: 1 }).add(BX(1.8, 0.5, 0.12), '#23272e', { p: [0, 3.36, 8.32] });
		sign('longshan', 1.7, 0.485, [0, 3.36, 8.4]);
		// the dark stone fence along the platform, open at the steps
		[-1, 1].forEach((s) => {
			for (let i = 0; i < 15; i++) K.add(BX(0.08, 0.7, 0.08), DK, { p: [s * (1.6 + i * 0.26), F + 0.35, 8.75] });
			for (let i = 0; i < 4; i++) K.add(BX(0.16, 1, 0.16), DK, { p: [s * (1.5 + i * 1.27), F + 0.5, 8.75] });
			K.add(BX(3.8, 0.12, 0.16), DK, { p: [s * 3.4, F + 0.76, 8.75] }).add(BX(3.8, 0.1, 0.14), DK, { p: [s * 3.4, F + 0.08, 8.75] });
		});
		[0, 1].forEach((i) => K.add(BX(3.6 + i * 0.7, F - 0.16 * (i + 1) + 0.3, 0.4), i ? '#77716a' : '#8a8478', { p: [0, (F - 0.16 * (i + 1) - 0.3) / 2, 9.25 + i * 0.36] }));
		put(0, 0, 6.6, 0, () => {
			const top = swallow(9, 5.4, 1.65, E + 0.35, { rows: 3, up: 1.15, lift: 0.5, n: 30, tail: 1.2, band: 0.5, curl: 0.75 });
			// the pearl between two dragons
			const m = top(0.5, 0.5);
			K.add(SP(0.17, 10, 8), '#f0612f', { p: [0, m[1] + 0.42, 0], m: 6 }).add(limb([[-0.5, m[1] + 0.05, 0], [-0.2, m[1] + 0.25, 0], [0, m[1] + 0.12, 0], [0.2, m[1] + 0.25, 0], [0.5, m[1] + 0.05, 0]], () => 0.07, 10, 5), '#3f86a8');
			[-1, 1].forEach((s) => { const p = top(0.5 + s * 0.42, 0.45); wyrm(p[0], p[1], 0, -s, 1.05, s > 0 ? '#5fae9a' : '#5c93b0'); });
		});
		// ---- on each side: a wing with an eight-sided window, a white pier, a side gate and another pier
		[-1, 1].forEach((s) => {
			K.add(BX(1.7, 2.9, 0.4), PALE, { p: [s * 4.85, 1.75, 6.7], m: 5 }).add(CY(0.62, 0.62, 0.12, 8).rotateY(Math.PI / 8), '#e6dfd0', { p: [s * 4.9, 1.95, 6.93], r: [Math.PI / 2, 0, 0] }).add(CY(0.48, 0.48, 0.16, 8).rotateY(Math.PI / 8), '#33302e', { p: [s * 4.9, 1.95, 6.94], r: [Math.PI / 2, 0, 0] });
			for (let i = -2; i < 3; i++) K.add(CY(0.035, 0.035, 0.84 - Math.abs(i) * 0.1, 5), '#8b9a84', { p: [s * 4.9 + i * 0.17, 1.95, 7.05] });
			beams(2.2, s * 4.9, 3.05, 7.7);
			put(s * 4.75, 0, 6.5, 0, () => swallow(3.5, 4.5, 1.2, 3.2, { up: 0.45, lift: 0.3, n: 12, tail: 0.8, band: 0.34, curl: 0.75 }));
			wyrm(s * 5.7, 5.05, 6.5, -s, 0.7, '#c9a24a');
			[6.2, 10.25].forEach((a, i) => {
				K.add(BX(1.75, 2.35, 1.3), PALE, { p: [s * a, F / 2 + 1.17, 7.75], m: 14 }).add(BX(1.9, 0.35, 1.45), '#a89f90', { p: [s * a, 0.25, 7.75] }).add(BX(1.9, 0.14, 1.45), '#a89f90', { p: [s * a, 2.42, 7.75] });
				lattice(0.5, 0.62, [s * a, 1.5, 8.42]);
				put(s * a, 0, 7.75, 0, () => skirt([[-1.05, 0.85], [1.05, 0.85], [1.05, -0.85], [-1.05, -0.85]], [[-0.8, 0.1], [0.8, 0.1], [0.8, -0.1], [-0.8, -0.1]], 2.5, 0.34, { ...TILE, c: '#5f9a6e', bed: '#3f6e50' }, { lift: 0.1, per: 9, drop: 0.05 }));
				if (i) K.add(BX(0.3, 2.35, 3), ST, { p: [s * 11, 1.4, 5.8], m: 5 });
			});
			// the side gate: an arched porch and a small high roof
			K.add(BX(2.4, 3.1, 0.3), '#c9b999', { p: [s * 8.2, 1.9, 6.7], m: 5 }).add(BX(1, 2.1, 0.12), '#2b2624', { p: [s * 8.2, 1.5, 6.9] }).add(BX(1.3, 0.24, 0.2), '#77716a', { p: [s * 8.2, 2.66, 6.92] }).add(BX(0.95, 0.42, 0.12), '#23272e', { p: [s * 8.2, 3.05, 6.92] });
			[-0.68, 0.68].forEach((e) => { K.add(BX(0.24, 2.2, 0.4), '#8b8478', { p: [s * 8.2 + e, 1.5, 6.95] }); lattice(0.24, 0.9, [s * 8.2 + e * 1.55, 1.7, 6.87]); lantern(s * 8.2 + e, 2.9, 7.8, '#ffe0a0', 0.7); });
			beams(2.4, s * 8.2, 3.2, 7.75);
			put(s * 8.2, 0, 6.6, 0, () => swallow(3, 4.4, 1.15, 3.4, { up: 0.6, lift: 0.35, n: 11, tail: 0.95, band: 0.32, curl: 0.6 }));
			[6.45, 9.95].forEach((a) => put(s * a, 0, 6.2, 0, () => swallow(1.3, 3.2, 0.85, 2.75, { up: 0.12, lift: 0.1, n: 5, tail: 0, band: 0.24, curl: 0.35 })));
		});

		// ---- the court: the towers stand on flat terraces of the side halls, drum at the left, bell at the right
		const ring = (r) => [...Array(6)].map((_, i) => [Math.cos((i / 6) * TAU) * r, Math.sin((i / 6) * TAU) * r]);
		[-1, 1].forEach((s) => {
			K.add(BX(4, 2.5, 4.2), '#8d8579', { p: [s * 9, F + 1.25, 2.9], m: 5 }).add(BX(4.5, 0.2, 4.6), PALE, { p: [s * 8.85, 3.02, 2.9] }).add(BX(4.4, 0.24, 0.1), '#7e2b22', { p: [s * 8.85, 2.78, 5.2] });
			// towards the court: two red posts, a round-topped door, lattices
			put(s * 6.98, 0, 2.9, (s * -Math.PI) / 2, () => {
				K.add(BX(0.9, 1.9, 0.1), '#3a2c26', { p: [0, F + 0.95, 0.04] }); [-1.35, 1.35].forEach((e) => { lattice(0.6, 0.8, [e, 1.75, 0.05]); K.add(CY(0.1, 0.1, 2.5, 7), RED, { p: [e * 0.62, F + 1.25, 0.3] }); });
				K.add(BX(4.4, 0.42, 0.1), '#e8e4da', { p: [0, 3.42, -0.3] }).add(BX(4.2, 0.2, 0.13), '#4f9a86', { p: [0, 3.42, -0.3], m: 9 });
				[-2.1, -0.7, 0.7, 2.1].forEach((e) => K.add(BX(0.16, 0.6, 0.18), '#cfc8ba', { p: [e, 3.4, -0.3] }));
			});
			put(s * 8.9, 0, 2.9, 0, () => {
				[[0, -2.2], [0, 2.2]].forEach(([a, b]) => K.add(BX(4.2, 0.42, 0.1), '#e8e4da', { p: [a, 3.42, b] }).add(BX(4, 0.2, 0.13), '#4f9a86', { p: [a, 3.42, b], m: 9 }));
				K.add(CY(1.15, 1.15, 2, 6), '#7f9f94', { p: [0, 4.1, 0] }).add(CY(1.18, 1.18, 0.6, 6), '#ece7da', { p: [0, 3.45, 0] });
				ring(1.45).forEach(([a, b], i) => { K.add(CY(0.09, 0.1, 2.1, 6, 1, true), '#9a9184', { p: [a, 4.15, b] }).add(CY(0.07, 0.07, 2.1, 4, 1, true), RED, { p: [a * 0.82, 4.15, b * 0.82] }).add(CY(0.08, 0.04, 0.3, 4), GOLD, { p: [a * 1.22, 4.95, b * 1.22] }); if (i % 2) K.add(BX(0.1, 0.1, 0.1), GOLD, { p: [a, 5.2, b] }); });
				// two eaves and a roof like a helmet, a dragon on every corner
				skirt(ring(2.25), ring(1.25), 5.25, 0.6, TILE, { lift: 0.45, per: 6 });
				K.add(CY(1.25, 1.25, 0.6, 6), '#5a3f34', { p: [0, 6.05, 0] }).add(CY(1.32, 1.32, 0.16, 6), '#4f9a86', { p: [0, 5.95, 0] });
				skirt(ring(1.85), ring(1.02), 6.25, 0.5, TILE, { lift: 0.4, per: 5 });
				K.add(cloth(24, 4, (u, v) => { const r = [1.02, 1, 0.72, 0.42, 0.12][Math.round(v * 4)], a = u * TAU, n = (u * 6) % 1, e = Math.cos(Math.PI / 6) / Math.cos((n - 0.5) * (Math.PI / 3)); return [Math.cos(a) * r * e, 6.7 + [0, 0.22, 0.6, 0.8, 0.95][Math.round(v * 4)], Math.sin(a) * r * e]; }), TILE.c);
				for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU, c = Math.cos(a), q = Math.sin(a); K.add(TUBE([[c * 1.04, 6.75, q * 1.04], [c * 1.02, 6.98, q * 1.02], [c * 0.6, 7.45, q * 0.6], [c * 0.12, 7.7, q * 0.12]], 0.07, 5, 4), '#d8d2c2'); put(c * 1.75, 6.55, q * 1.75, -a, () => wyrm(0, 0, 0, 1, 0.62, i % 2 ? '#5fae9a' : '#c9a24a')); put(c * 2.1, 5.6, q * 2.1, -a, () => wyrm(0, 0, 0, 1, 0.7, i % 2 ? '#d2694a' : '#4f9a6c')); }
				K.add(LA([[0.16, 0], [0.24, 0.15], [0.1, 0.32], [0.2, 0.5], [0.04, 0.72], [0, 0.75]], 8), '#d9543a', { p: [0, 7.6, 0] });
			});
			// the side halls behind the towers, and the short link to the main hall
			K.add(BX(3, 2.5, 9), '#8d8579', { p: [s * 9.3, F + 1.25, -3.9], m: 5 });
			for (let i = 0; i < 4; i++) K.add(CY(0.11, 0.12, 2.4, 7), '#9a9184', { p: [s * 7.45, F + 1.2, 0 - i * 2.5] }).add(BX(0.08, 1.8, 1.5), i % 2 ? '#8f2f26' : '#3a2c26', { p: [s * 7.78, 1.5, -1.2 - i * 2.3] });
			put(s * 9.1, 0, -3.9, Math.PI / 2, () => swallow(9.6, 4.2, 1.15, 2.95, { up: 0.12, lift: 0.1, n: 24, tail: 0.3, band: 0.24, curl: 0.3 }));
			put(s * 6.2, 0, -1.2, 0, () => swallow(1.6, 2.2, 0.6, 3.05, { up: 0.1, lift: 0.1, n: 6, tail: 0, band: 0.22, curl: 0.25 }));
			// the outer wall, seen from the lane: windows high in the stone
			for (let i = 0; i < 5; i++) K.add(BX(0.1, 0.7, 0.9), '#57524b', { p: [s * 10.82, 2, 0 - i * 2.1] }).add(BX(0.14, 0.1, 1.1), PALE, { p: [s * 10.82, 1.6, 0 - i * 2.1] });
			// trees by the terrace
			K.add(CY(0.12, 0.16, 1.4, 7), '#6d4a36', { p: [s * 3.6, F + 0.6, 2.1] }).add(BX(1.3, 0.45, 1.3), ST, { p: [s * 3.6, F + 0.22, 2.1], m: 5 });
			[[0, 2.35, 0, 0.95], [0.5, 2.05, 0.35, 0.65], [-0.5, 2.1, -0.25, 0.65]].forEach(([a, b, c, r], i) => K.add(new T.IcosahedronGeometry(r, 1), ['#5d9a45', '#548d3f', '#6aa84f'][i], { p: [s * 3.6 + a, b, 2.1 + c] }));
		});
		// the great bronze censer in the middle of the court
		K.add(LA([[0, 0], [0.55, 0], [0.55, 0.12], [0.3, 0.2], [0.36, 0.42], [0.6, 0.6], [0.62, 0.9], [0.52, 1.02], [0.6, 1.1], [0, 1.1]], 16), '#c79a3b', { p: [0, F, 3.9], k: 1 }).add(LA([[0.62, 0], [0.4, 0.2], [0.12, 0.36], [0.14, 0.5], [0, 0.62]], 8), '#d9ac4a', { p: [0, F + 1.62, 3.9], k: 1 });
		for (let i = 0; i < 4; i++) { const a = (i + 0.5) * (TAU / 4); K.add(CY(0.05, 0.05, 0.6, 5), '#c79a3b', { p: [Math.cos(a) * 0.42, F + 1.35, 3.9 + Math.sin(a) * 0.42], k: 1 }); }

		// ---- the main hall on its own platform, the moon terrace before it
		const G = 1;
		K.add(BX(10.2, 0.75, 7.6), ST, { p: [0, F + 0.18, -3.6], m: 5 }).add(BX(3.4, 0.75, 2), ST, { p: [0, F + 0.18, 1.2], m: 5 });
		const fence = (n, w) => { for (let i = 0; i <= n; i++) K.add(CY(0.115, 0.115, 0.62, 4, 1, true), PALE, { p: [(i / n - 0.5) * w, G + 0.3, 0], r: [0, Math.PI / 4, 0] }).add(new T.OctahedronGeometry(0.14), PALE, { p: [(i / n - 0.5) * w, G + 0.7, 0] }); K.add(BX(w, 0.1, 0.1), PALE, { p: [0, G + 0.48, 0] }).add(BX(w, 0.22, 0.07), PALE, { p: [0, G + 0.18, 0] }); };
		put(0, 0, 2.12, 0, () => fence(4, 3.3));
		[-1, 1].forEach((s) => { put(s * 1.62, 0, 1.3, Math.PI / 2, () => fence(2, 1.5)); put(s * 3.4, 0, 0.12, 0, () => fence(3, 3)); [0, 1].forEach((i) => K.add(BX(0.4, 0.38 - i * 0.18, 0.9), '#8a8478', { p: [s * (1.95 + i * 0.36), F + 0.17 - i * 0.09, 0.75] })); });
		K.add(BX(7.6, 3.4, 5), '#6e3128', { p: [0, G + 1.7, -3.9] });
		for (let e = -1; e < 2; e++) {
			const w = e ? 1.5 : 2.6, a = e * 2.65;
			K.add(BX(w, 2.3, 0.1), '#2f2622', { p: [a, G + 1.15, -1.36] }).add(BX(w, 0.6, 0.1), '#d9b04a', { p: [a, G + 2.6, -1.3] });
			const n = Math.round(w / 0.22);
			for (let i = 0; i <= n; i++) if (e || Math.abs(i / n - 0.5) > 0.2) K.add(BX(0.05, 2.3, 0.05), '#63a99a', { p: [a + (i / n - 0.5) * w, G + 1.15, -1.28] });
			K.add(BX(w, 0.06, 0.06), '#63a99a', { p: [a, G + 1.7, -1.27] });
			K.add(BX(w * 0.6, 0.44, 0.1), GOLD, { p: [a, G + 3.05, -0.3] }).add(BX(w * 0.6 - 0.12, 0.32, 0.12), '#23272e', { p: [a, G + 3.05, -0.29] });
		}
		[-1.75, 1.75, -3.6, 3.6].forEach((a) => pillar(a, -0.35, G, 3.1));
		[-4.55, 4.55].forEach((a) => [-0.35, -2.5, -4.7, -6.9].forEach((b) => pillar(a, b, G, 3.1, 0)));
		[-1.75, 1.75].forEach((a) => pillar(a, -6.9, G, 3.1, 0));
		beams(9.6, 0, G + 3.05, -0.45);
		put(0, 0, -3.6, Math.PI, () => beams(9.6, 0, G + 3.05, 3.4));
		[-1, 1].forEach((s) => put(0, 0, -3.6, (s * Math.PI) / 2, () => beams(6.8, 0, G + 3.05, 4.65)));
		// side and back doors of the main hall
		[-1, 1].forEach((s) => K.add(BX(0.1, 2.3, 1.3), '#3a2c26', { p: [s * 3.84, G + 1.15, -3.9] }).add(BX(0.12, 0.9, 0.9), '#57524b', { p: [s * 3.84, G + 1.6, -5.4] }));
		K.add(BX(1.6, 2.3, 0.1), '#3a2c26', { p: [0, G + 1.15, -6.44] }); [-2.5, 2.5].forEach((a) => lattice(0.9, 0.9, [a, G + 1.5, -6.42]));
		const box = (w, d) => [[-w / 2, d / 2], [w / 2, d / 2], [w / 2, -d / 2], [-w / 2, -d / 2]];
		put(0, 0, -3.6, 0, () => {
			skirt(box(11.4, 8.8), box(8, 5.4), 4.35, 1.05, TILE, { lift: 0.55, per: 28, hip: 0.12 });
			K.add(BX(7.6, 1.2, 5), '#7e2b22', { p: [0, 5.75, 0] });
			[0, 1, 2, 3].forEach((i) => put(0, 0, 0, (i * Math.PI) / 2, () => { const w = i % 2 ? 5 : 7.6; beams(w, 0, 5.85, (i % 2 ? 7.6 : 5) / 2); }));
			const top = swallow(9.2, 6.6, 2.15, 6.2, { hip: 1, up: 0.65, lift: 0.5, n: 32, tail: 0.55, band: 0.5, curl: 0.8 }), m = top(0.5, 0.5);
			K.add(LA([[0.24, 0], [0.12, 0.12], [0.22, 0.26], [0.1, 0.4], [0.18, 0.54], [0.07, 0.68], [0.12, 0.8], [0, 1.25]], 8), '#d9a23a', { p: [0, m[1], 0], k: 1 });
			[-1, 1].forEach((s) => { let p = top(0.5 + s * 0.4, 0.45); wyrm(p[0], p[1], 0, -s, 1.05, '#d2894a'); p = top(0.5 + s * 0.2, 0.48); wyrm(p[0], p[1], 0, -s, 0.6, '#5fae9a'); [-1, 1].forEach((e) => put(s * 5.5, 4.85, e * 4.2, s > 0 ? (e * -Math.PI) / 4 : Math.PI + (e * Math.PI) / 4, () => wyrm(0, 0, 0, 1, 0.95, '#6fa8c8'))); });
		});

		// ---- the rear hall: a high middle under two roofs, a lower hall with red lattice on each side
		K.add(BX(21, 2.9, 2.9), '#8d8579', { p: [0, F + 1.45, -10.7], m: 5 }).add(BX(5.6, 4.6, 2.8), '#7e3a2c', { p: [0, F + 2.3, -10.7] });
		[-1, 1].forEach((s) => {
			for (let i = 0; i < 4; i++) K.add(BX(1.4, 2.2, 0.1), '#b8392c', { p: [s * (4.1 + i * 1.6), F + 1.15, -9.2], m: 9 }).add(CY(0.1, 0.11, 2.8, 7), '#9a9184', { p: [s * (3.3 + i * 1.6), F + 1.4, -8.9] });
			put(s * 6.7, 0, -10.6, 0, () => swallow(7.8, 4.4, 1.3, 3.3, { up: 0.4, lift: 0.25, n: 21, tail: 0.7, band: 0.34, curl: 0.45 }));
			lantern(s * 5, 2.6, -8.7, '#ffd890', 0.9);
		});
		[-2.4, -0.9, 0.9, 2.4].forEach((a) => pillar(a, -8.75, F, 3.6, 0));
		[-1.65, 0, 1.65].forEach((a) => K.add(BX(1.3, 2.4, 0.1), '#3a2420', { p: [a, F + 1.2, -9.25] }));
		put(0, 0, -10.6, 0, () => {
			skirt(box(6.8, 5), box(5.2, 3.2), 4.05, 0.75, TILE, { lift: 0.35, per: 17 });
			beams(5.2, 0, 4.95, 1.6);
			swallow(6.2, 4.2, 1.35, 5.25, { up: 0.5, lift: 0.35, n: 18, tail: 0.7, band: 0.4, curl: 0.5 });
		});
		// its back: small windows, a door to the lane
		for (let i = -4; i < 5; i++) if (i) K.add(BX(0.9, 0.8, 0.1), '#57524b', { p: [i * 2.2, 2.1, -12.18] }).add(BX(1.1, 0.12, 0.14), PALE, { p: [i * 2.2, 1.64, -12.18] });
		K.add(BX(1.2, 2.1, 0.1), '#6b3a2c', { p: [0, F + 1.05, -12.18], m: 7 });

		// clipped pines in blue and white tubs before the front hall
		[-1, 1].forEach((s) => {
			const a = s * 3, b = 9.9;
			K.add(CY(0.3, 0.26, 0.35, 12), '#dfe6ea', { p: [a, 0.25, b] }).add(LA([[0.24, 0], [0.42, 0.12], [0.46, 0.34], [0.4, 0.42], [0.46, 0.5], [0, 0.48]], 14), '#a9c3d3', { p: [a, 0.4, b] }).add(limb([[a, 0.85, b], [a - 0.1, 1.2, b], [a + 0.12, 1.7, b], [a, 2.2, b]], (t) => 0.08 * (1.2 - t), 6, 5), '#5d4636');
			[[0, 2.25, 0, 0.42], [-0.42, 1.8, 0.1, 0.4], [0.45, 1.6, -0.05, 0.42], [-0.35, 1.3, -0.15, 0.36], [0.2, 1.95, 0.25, 0.34]].forEach(([p, h, q, r]) => K.add(SP(r, 7, 5), '#3f6f45', { p: [a + p, h, b + q], s: [1.25, 0.38, 1.1] }));
		});
		done();
		const S = (w, d, lo, hi, a, b) => solids.box(x, z, ry, w, d, y + lo, y + hi, a, b);
		S(22.6, 21.6, -4, 0.46, 0, -1.7);
		S(9.4, 5.8, 0, 6.4, 0, 6.6); S(9.6, 1.8, 6, 7.5, 0, 6.6); S(8.6, 2, 9, 10.3, 0, -3.6);
		S(23, 3.4, 0, 3, 0, 7.3);
		[-1, 1].forEach((s) => {
			S(6.6, 5, 0, 5.4, s * 7.7, 6.4); S(4.7, 5, 0, 5.4, s * 8.9, 2.9); S(4.8, 5, 5, 8.5, s * 8.9, 2.9); S(7.6, 1.2, 5, 6.3, s * 8, 6.5); S(7.8, 1.2, 5, 6.2, s * 6.7, -10.6);
			S(4.4, 10.8, 0, 4.5, s * 9.1, -4); S(2.2, 2.6, 0, 4, s * 6.2, -1.2); S(1.4, 1.4, 0, 1, s * 3.6, 2.1);
			solids.round(x + s * 3.6 * Math.cos(ry) + 2.1 * Math.sin(ry), z - s * 3.6 * Math.sin(ry) + 2.1 * Math.cos(ry), 1.2, y + 1.2, y + 3.4);
			solids.round(x + s * 3 * Math.cos(ry) + 9.9 * Math.sin(ry), z - s * 3 * Math.sin(ry) + 9.9 * Math.cos(ry), 0.7, y - 1, y + 2.5);
			S(7.8, 4.6, 2.5, 5.5, s * 6.7, -10.6);
		});
		S(10.2, 7.6, 0, 1.02, 0, -3.6); S(3.5, 2.2, 0, 1.8, 0, 1.2); S(9.4, 7.2, 0, 4.4, 0, -3.6); S(11.6, 9, 3.9, 5.8, 0, -3.6); S(9.4, 6.8, 5.5, 9.4, 0, -3.6);
		S(21.2, 3.8, 0, 3.6, 0, -10.5); S(7, 5.2, 3.4, 7.6, 0, -10.6); S(1.3, 1.3, 0, 2.6, 0, 3.9);
	};

	/**
	 * Jiufen's A-Mei teahouse: three storeys of green-black boards with orange casements, bending back round a corner on the
	 * right where the stone stairs climb past; at the left, open decks under a tin roof. Flat-topped, not a tower.
	 */
	const jiufen = (x, z, ry) => {
		const y = at(x, z) - 0.2,
			GR = '#35564a', DK = '#28342f', WD = '#5a3a2a', OR = '#d98a2b', TL = '#575d61', F = 0.5;
		O(x, y, z, ry);
		/** A wall of lapped boards, w wide and h high, its foot in the middle at p. */
		const boards = (w, h, p, r = 0, c = GR) => {
			const g = new T.PlaneGeometry(w, h), U = g.attributes.uv;
			for (let i = 0; i < 4; i++) U.setXY(i, U.getY(i) * h, U.getX(i) * w);
			K.add(g, c, { p: [p[0], p[1] + h / 2, p[2]], r: [0, r, 0], m: 7 });
			for (let i = 1; i < h / 0.34; i++) put(p[0], p[1], p[2], r, () => K.add(BX(w, 0.035, 0.04), '#24382f', { p: [0, i * 0.34, 0] }));
		};
		/** A shelf of grey tiles over a floor, w long, falling forward by `out`. */
		const shelf = (w, b, out = 0.8, back = 0.1) => {
			const f = (u, v) => [(u - 0.5) * w, b + 0.42 * v, mix(out, -back, v)];
			K.add(cloth(1, 1, f), '#474d51'); barrels(f, Math.round(w / 0.3), TL, 1, 0.07);
			K.add(BX(w, 0.09, 0.07), '#30363a', { p: [0, b - 0.03, out] }).add(cloth(1, 1, (u, v) => [(u - 0.5) * w, b - 0.06, mix(out, 0, v)]), DK);
		};
		const lamps = (w, b, o, n, k = 0.85) => { for (let i = 0; i < n; i++) lantern(((i + 0.5) / n - 0.5) * w, b - 0.12, o, i % 5 === 3 ? '#ffa53d' : '#f2402b', k); };
		/** Casements in an orange frame, w wide, with a hanging planter below each pair. */
		const panes = (a, w, b, h, n) => {
			K.add(BX(w, h, 0.06), '#ffdf9e', { p: [a, b + h / 2, 0.03], m: 6 }).add(BX(w + 0.14, 0.1, 0.16), OR, { p: [a, b, 0.07] }).add(BX(w + 0.14, 0.1, 0.16), OR, { p: [a, b + h, 0.07] });
			for (let i = 0; i <= n; i++) K.add(BX(0.09, h, 0.15), OR, { p: [a + (i / n - 0.5) * w, b + h / 2, 0.08] });
			for (let i = 0; i < n; i++) { K.add(BX(w / n, 0.05, 0.1), OR, { p: [a + ((i + 0.5) / n - 0.5) * w, b + h * 0.68, 0.08] }); if (i % 2) K.add(BX(0.04, h, 0.1), '#b56c22', { p: [a + ((i + 0.5) / n - 0.5) * w, b + h / 2, 0.08] }); }
			const m = Math.max(1, Math.round(w / 0.95));
			for (let i = 0; i < m; i++) {
				const q = a + ((i + 0.5) / m - 0.5) * w;
				K.add(BX(0.62, 0.08, 0.3), WD, { p: [q, b - 0.2, 0.22] }).add(new T.IcosahedronGeometry(0.3, 0), '#6fae4c', { p: [q, b - 0.22, 0.26], s: [1, 0.55, 0.6] }).add(new T.ConeGeometry(0.27, 0.5, 6), '#5b9a42', { p: [q, b - 0.46, 0.28], r: [Math.PI, 0, 0], s: [1, 1, 0.55] });
			}
		};
		const leaves = (a, b, c, r, i) => K.add(new T.IcosahedronGeometry(r, 0), ['#5b9a42', '#6fae4c', '#4c8839', '#82b85a'][i % 4], { p: [a, b, c], r: [i, i * 2, 0], s: [1.2, 0.6, 0.8] });
		const redPaper = (a, b, c, w = 0.42, h = 1.3) => K.add(BX(w, h, 0.05), '#d3261f', { p: [a, b, c] }).add(BX(w * 0.35, h * 0.75, 0.07), '#5a1512', { p: [a, b, c] });
		// plan of the timber house: the long front, the bend, the wall along the stairs, the back
		const Z0 = 2.6, BEND = -0.62, C = 3.9, W2 = 4.3,
			ex = C + W2 * Math.cos(BEND), ez = Z0 + W2 * Math.sin(BEND),
			plan = [[-3.7, Z0], [C, Z0], [ex, ez], [ex, -5.4], [-3.7, -5.4]],
			f2 = 3.75, f3 = 6.75, top = 9.45;
		K.add(slab((p) => { plan.forEach((q, i) => p[i ? 'lineTo' : 'moveTo'](q[0], -q[1])); }, [], top - F).rotateX(-Math.PI / 2), DK, { p: [0, (top + F) / 2, 0] });
		K.add(BX(20.4, 1.8, 9), '#7f776b', { p: [-0.3, F - 0.9, -1.2], m: 5 }).add(BX(16, 1.5, 4.4), '#8a8276', { p: [-1.8, F - 0.75, 5.2], m: 5 });

		// ---- the long front
		put(0, 0, Z0 + 0.02, 0, () => {
			boards(C + 3.7, top - F, [(C - 3.7) / 2, F, 0]);
			// ground floor: lattice doors with red couplets, the shutters, dark door
			K.add(BX(2, 2.4, 0.1), WD, { p: [-2.4, F + 1.2, 0.05] }).add(BX(0.8, 2.2, 0.12), '#ffd58c', { p: [-2.4, F + 1.1, 0.06], m: 6 });
			for (let i = 0; i < 9; i++) K.add(BX(0.05, 2.3, 0.08), '#7e4a30', { p: [-3.35 + i * 0.24, F + 1.2, 0.12] });
			redPaper(-3.15, F + 1.4, 0.18); redPaper(-1.65, F + 1.4, 0.18);
			K.add(BX(1.2, 2.3, 0.1), '#33211a', { p: [0.7, F + 1.15, 0.05] }); redPaper(-0.15, F + 1.5, 0.06, 0.36); redPaper(1.55, F + 1.5, 0.06, 0.36);
			K.add(BX(0.9, 1, 0.08), '#1f2a26', { p: [2.9, F + 1.6, 0.05] }); for (let i = 0; i < 5; i++) K.add(BX(0.05, 1, 0.06), '#5b8a78', { p: [2.55 + i * 0.18, F + 1.6, 0.1] });
			redPaper(2.2, F + 0.9, 0.06, 0.5, 0.5); redPaper(3.5, F + 0.9, 0.06, 0.34, 1);
			put(0.1, 0, 0, 0, () => { shelf(7.8, f2 - 0.55, 1); lamps(7.4, f2 - 0.75, 0.85, 10); shelf(7.8, f3 - 0.5, 0.7); lamps(7.4, f3 - 0.72, 0.62, 9); });
			[[-2.95, 1.2, 3], [-1.15, 1.8, 4], [0.95, 1.8, 4], [2.9, 1.6, 4]].forEach(([a, w, n]) => panes(a, w, f2 + 0.5, 1.55, n));
			[[0.55, 1.2, 3], [2.5, 2.3, 6]].forEach(([a, w, n]) => panes(a, w, f3 + 0.55, 1.45, n));
			// ivy along the first shelf
			for (let i = 0; i < 24; i++) leaves(-3.7 + i * 0.32, f2 - 0.2 + rnd(i) * 0.15, 0.75 + rnd(i + 9) * 0.25, 0.26 + rnd(i + 3) * 0.1, i);
			// the open balcony at the left of the top floor, its rail hung with green
			K.add(BX(3.3, 1.9, 0.12), '#3a2a20', { p: [-2.05, f3 + 1.4, 0.03] }).add(BX(3.3, 0.1, 0.12), WD, { p: [-2.05, f3 + 1.05, 0.6] });
			for (let i = 0; i < 16; i++) K.add(BX(0.05, 0.75, 0.05), WD, { p: [-3.65 + i * 0.215, f3 + 0.68, 0.6] });
			for (let i = 0; i < 5; i++) K.add(BX(0.55, 0.42, 0.2), '#6fae4c', { p: [-3.35 + i * 0.66, f3 + 0.15, 0.72] });
			put(1.95, 0, 0, 0, () => { shelf(4.2, top - 0.1, 0.8, 0.2); lamps(3.9, top - 0.3, 0.7, 6, 1); });
			put(-2, 0, 0, 0, () => lamps(3.4, top - 0.35, 0.7, 5, 1));
		});
		// ---- the front past the bend: an altar between white posts below, windows above
		put(C, 0, Z0 + 0.02, -BEND, () => put(W2 / 2, 0, 0, 0, () => {
			boards(W2, top - F, [0, F, 0]);
			K.add(BX(2.5, 2.4, 0.1), '#2c1d18', { p: [0, F + 1.2, 0.04] }).add(BX(1.9, 1.3, 0.12), '#efe1bd', { p: [0, F + 1.65, 0.06] }).add(BX(1.5, 1.05, 0.14), '#27457e', { p: [0, F + 1.65, 0.07] }).add(CY(0.44, 0.44, 0.1, 20), '#e4b647', { p: [0, F + 1.65, 0.12], r: [Math.PI / 2, 0, 0], k: 1 }).add(CY(0.28, 0.28, 0.12, 16), '#8a5a22', { p: [0, F + 1.65, 0.13], r: [Math.PI / 2, 0, 0] }).add(CY(0.12, 0.12, 0.15, 12), '#f3d886', { p: [0, F + 1.65, 0.14], r: [Math.PI / 2, 0, 0] });
			K.add(BX(2, 0.75, 0.6), '#cf2a22', { p: [0, F + 0.38, 0.4] }); [-0.6, 0, 0.6].forEach((a) => K.add(LA([[0, 0], [0.12, 0], [0.15, 0.12], [0.04, 0.3], [0, 0.32]], 8), '#e9e2d0', { p: [a, F + 0.75, 0.45] }));
			[-1.6, 1.75].forEach((a) => K.add(BX(0.36, 2.75, 0.36), '#f0ede4', { p: [a, F + 1.37, 0.2] })); redPaper(-1.15, F + 1.5, 0.12, 0.34); redPaper(1.15, F + 1.5, 0.12, 0.34);
			shelf(W2 + 0.35, f2 - 0.55, 1); lamps(W2 - 0.4, f2 - 0.75, 0.85, 5); shelf(W2 + 0.35, f3 - 0.5, 0.7); lamps(W2 - 0.4, f3 - 0.72, 0.62, 5);
			panes(0.1, 3.5, f2 + 0.5, 1.55, 8); panes(0.1, 3.5, f3 + 0.55, 1.45, 8);
			shelf(W2 + 0.35, top - 0.1, 0.8, 0.2); lamps(W2 - 0.4, top - 0.3, 0.7, 5, 1);
			for (let i = 0; i < 9; i++) leaves(-1.9 + i * 0.45, f2 - 0.22, 0.8, 0.22, i);
			// the long red banner at the corner
			K.add(BX(0.06, 2.9, 0.75), '#d8281f', { p: [-W2 / 2 + 0.02, f2 + 1.45, 0.75] }).add(BX(0.07, 0.07, 1), DK, { p: [-W2 / 2 + 0.02, f2 + 2.93, 0.6] });
		}));
		// ---- the wall along the stairs, and the back: plain boards, a few windows, pipes
		put(ex + 0.02, 0, (ez - 5.4) / 2, Math.PI / 2, () => {
			const w = ez + 5.4; boards(w, top - F, [0, F, 0], 0, '#2f4c41');
			[f2 + 0.6, f3 + 0.6].forEach((b) => { K.add(BX(1.5, 1.2, 0.06), '#ffdf9e', { p: [0.4, b + 0.6, 0.03], m: 6 }); [-0.75, -0.25, 0.25, 0.75].forEach((e) => K.add(BX(0.08, 1.3, 0.12), OR, { p: [0.4 + e, b + 0.6, 0.05] })); [0, 1.25].forEach((e) => K.add(BX(1.6, 0.08, 0.12), OR, { p: [0.4, b + e, 0.05] })); });
			K.add(CY(0.06, 0.06, 8, 6), '#c9c6bd', { p: [w / 2 - 0.25, 5, 0.1] });
		});
		put((ex - 3.7) / 2, 0, -5.42, Math.PI, () => {
			const w = ex + 3.7; boards(w, top - F, [0, F, 0], 0, '#2f4c41');
			[F + 0.9, f2 + 0.6, f3 + 0.6].forEach((b, k) => [-3.6, -1.2, 1.2, 3.6].forEach((a, i) => { if (k || i % 2) K.add(BX(1.2, 1.1, 0.08), '#dfe6e2', { p: [a, b + 0.5, 0.03] }).add(BX(1, 0.9, 0.1), '#4d6d78', { p: [a, b + 0.5, 0.04], m: 4 }).add(BX(0.06, 0.95, 0.12), '#dfe6e2', { p: [a, b + 0.5, 0.05] }); }));
			K.add(BX(1.1, 2.1, 0.08), WD, { p: [-3.4, F + 1.05, 0.04], m: 7 }).add(BX(0.9, 0.7, 0.5), '#dcd9d0', { p: [2.6, f2 - 0.2, 0.3] }).add(CY(0.07, 0.07, 8.4, 6), '#8f9a94', { p: [4.9, 4.8, 0.12] });
		});
		// the left wall, plain where the decks end
		put(-3.72, 0, -4, -Math.PI / 2, () => { boards(2.8, top - F, [0, F, 0], 0, '#2f4c41'); [f2 + 0.6, f3 + 0.6].forEach((b) => K.add(BX(1.1, 1, 0.08), '#dfe6e2', { p: [0, b + 0.5, 0.03] }).add(BX(0.9, 0.8, 0.1), '#4d6d78', { p: [0, b + 0.5, 0.04], m: 4 })); });
		// ---- roofs: grey tiles over the right half, ribbed tin with wide gutters over the balcony and the deck
		{
			const over = [[-0.2, Z0 + 0.4], [C, Z0 + 0.4], [ex + 0.2, ez + 0.35], [ex + 0.2, -5.6], [-0.2, -5.6]],
				h = (b) => top + 0.3 + (Z0 - b) * 0.11, n = 26;
			// rows of tiles running back from the front edge, following the bend
			const edge = (a) => (a < C ? Z0 + 0.4 : mix(Z0 + 0.4, ez + 0.35, (a - C) / (ex + 0.2 - C)));
			const f = (u, v) => { const a = mix(-0.2, ex + 0.2, u), b = mix(edge(a), -5.6, v); return [a, h(b), b]; };
			K.add(cloth(n, 1, f), '#474d51'); barrels(f, n, TL, 2, 0.09);
			K.add(BX(ex + 0.4, h(-5.6) - top + 0.1, 0.12), DK, { p: [ex / 2, (h(-5.6) + top) / 2, -5.55] });
			K.add(cloth(1, 1, (u, v) => [ex + 0.18, mix(top - 0.1, h(mix(ez + 0.35, -5.6, u)), v), mix(ez + 0.35, -5.6, u)]), DK).add(cloth(1, 1, (u, v) => [-0.18, mix(top - 0.1, h(mix(over[0][1], -5.6, u)), v), mix(over[0][1], -5.6, u)]), DK);
		}
		[[-2.1, 3.7], [-6.8, 5]].forEach(([a, w], i) => {
			const f = (u, v) => [a + (u - 0.5) * w, top + 0.06 + v * 0.75, mix(Z0 + 1 + i * 0.5, i ? -2.6 : -5.6, v)];
			K.add(cloth(1, 1, f), '#8b9a84'); barrels(f, Math.round(w / 0.42), '#a3b096', 1, 0.05);
			K.add(BX(w, 0.22, 0.16), '#4b5a50', { p: [a, top, Z0 + 1 + i * 0.5] });
		});
		put(-4.25, top + 0.55, -1.2, 0, () => K.add(BX(0.5, 0.14, 8.6), '#b9bdb8', { r: [0.1, 0, 0] }));
		// ---- the open decks at the left: lower one with its own tin awning, the upper under the big roof
		const deck = (x0, x1, z0, z1, b, c) => {
			const w = x1 - x0, a = (x0 + x1) / 2;
			K.add(BX(w, 0.24, z1 - z0), DK, { p: [a, b - 0.12, (z0 + z1) / 2] });
			const bar = (len, p, r) => put(...p, r, () => { K.add(BX(len, 0.09, 0.1), c, { p: [0, 0.95, 0] }).add(BX(len, 0.07, 0.08), c, { p: [0, 0.15, 0] }); const n = Math.round(len / 0.26); for (let i = 0; i <= n; i++) K.add(BX(0.05, 0.85, 0.05), c, { p: [(i / n - 0.5) * len, 0.52, 0] }); });
			bar(w, [a, b, z1 - 0.06], 0); bar(z1 - z0, [x0 + 0.06, b, (z0 + z1) / 2], Math.PI / 2);
		};
		deck(-9.4, -3.7, -2.8, 3.6, f3 + 0.1, '#46565c');
		deck(-9.8, -4.6, -2.6, 4.6, f2 - 0.2, WD);
		K.add(BX(5.2, 2.6, 5.2), '#5b4a3c', { p: [-6.6, F + 1.3, 0.2], m: 7 }).add(BX(5, 2.6, 0.14), '#3a2a20', { p: [-6.5, f2 + 1.3, -2.6], m: 7 }).add(BX(5, 2.5, 0.14), '#3a2a20', { p: [-6.5, f3 + 1.3, -2.7], m: 7 });
		for (let i = 0; i < 4; i++) K.add(BX(0.14, top - F, 0.14), DK, { p: [[-9.3, -7.4, -5.6, -3.85][i], (top + F) / 2, 3.45] }).add(BX(0.14, i ? 2.7 : top - F, 0.14), DK, { p: [[-9.3, -7.4, -5.6, -9.3][i], i ? F + 1.35 : (top + F) / 2, i ? 4.4 : -2.6] });
		{
			const f = (u, v) => [-7.2 + (u - 0.5) * 5.6, f2 + 1.95 + v * 0.95, mix(5.1, 3.3, v)];
			K.add(cloth(1, 1, f), '#59666b'); barrels(f, 14, '#6c7a80', 1, 0.05);
			K.add(BX(5.6, 0.1, 0.1), DK, { p: [-7.2, f2 + 1.92, 5.1] }); [-9.7, -4.8].forEach((a) => K.add(BX(0.12, 2.2, 0.12), DK, { p: [a, f2 + 0.9, 4.5] }));
			put(-7.2, 0, 0, 0, () => lamps(5.2, f2 + 1.85, 4.95, 8));
		}
		put(-6.8, 0, 0, 0, () => lamps(5, top - 0.35, Z0 + 1.35, 7, 1));
		for (let i = 0; i < 6; i++) {
			const a = -9 + (i % 3) * 1.9, b = i < 3 ? f2 - 0.2 : f3 + 0.1, c = i < 3 ? 3.7 : 2.7;
			K.add(BX(1, 0.08, 0.7), '#8a5a3a', { p: [a, b + 0.72, c] }).add(BX(0.1, 0.7, 0.1), DK, { p: [a, b + 0.36, c] }).add(BX(0.4, 0.5, 0.1), '#b0392c', { p: [a, b + 0.5, c - 0.6] });
		}
		// lower ground floor of the decks: shutters, warm light
		for (let i = 0; i < 4; i++) K.add(BX(0.95, 1.7, 0.08), i % 2 ? '#3a2a20' : '#ffd58c', { p: [-8.5 + i * 1.25, F + 1.15, 2.84], m: i % 2 ? 0 : 6 }).add(BX(0.06, 1.7, 0.1), DK, { p: [-8.5 + i * 1.25, F + 1.15, 2.86] });
		// left side: boards behind the posts, one window a floor
		put(-9.22, 0, 0.2, -Math.PI / 2, () => { boards(5.2, 2.6, [0, F, 0], 0, '#46382e'); K.add(BX(1.4, 1, 0.06), '#ffd58c', { p: [0.4, F + 1.4, 0.04], m: 6 }).add(BX(0.07, 1, 0.1), DK, { p: [0.4, F + 1.4, 0.05] }); });
		// wooden stairs from the garden up to the middle floor
		for (let i = 0; i < 9; i++) K.add(BX(0.36, 0.09, 1), WD, { p: [-6.6 + i * 0.33, F + 0.3 + i * 0.3, 5.7] });
		[5.2, 6.2].forEach((b) => K.add(TUBE([[-6.8, F + 0.1, b], [-3.8, F + 2.8, b]], 0.07, 1, 4), WD).add(TUBE([[-6.8, F + 1, b], [-3.8, F + 3.7, b]], 0.05, 1, 4), '#8e3b2c'));
		for (let i = 0; i < 6; i++) K.add(BX(0.06, 0.95, 0.06), '#8e3b2c', { p: [-6.7 + i * 0.57, F + 0.55 + i * 0.51, 6.2] });
		K.add(BX(1.2, 0.16, 2.6), WD, { p: [-3.8, f2 - 0.5, 5] }).add(BX(0.14, 2.7, 0.14), WD, { p: [-3.4, F + 1.35, 6.1] });
		// ---- the garden wall in front with its row of clay jars, and the gate under a small tiled roof
		K.add(BX(8.6, 1.1, 0.5), '#6f675c', { p: [-3.1, F + 0.4, 7.3], m: 5 });
		for (let i = 0; i < 13; i++) K.add(LA([[0, 0], [0.14, 0], [0.24, 0.2], [0.2, 0.38], [0.12, 0.42], [0, 0.4]], 8), i % 3 ? '#8a5a3a' : '#a87a4a', { p: [-7 + i * 0.6, F + 0.95, 7.25] });
		for (let i = 0; i < 26; i++) leaves(-7.4 + i * 0.33, F + (i % 3 ? 0.95 : 0.2) + rnd(i) * 0.3, 7.55 + rnd(i + 5) * 0.15, 0.24 + rnd(i + 8) * 0.12, i);
		put(1.9, 0, 6.6, 0, () => {
			[-1.15, 1.15].forEach((a) => K.add(BX(0.2, 2.6, 0.2), WD, { p: [a, F + 1.3, 0] }));
			K.add(BX(2.7, 0.6, 0.12), '#2a1c18', { p: [0, F + 2.5, 0.12] }).add(BX(2.8, 0.06, 0.16), '#b98a3e', { p: [0, F + 2.82, 0.12] }).add(BX(2.8, 0.06, 0.16), '#b98a3e', { p: [0, F + 2.18, 0.12] });
			sign('jiufen', 2.6, 0.557, [0, F + 2.5, 0.2], [0, 0, 0], 6);
			[0, Math.PI].forEach((r) => put(0, 0, 0, r, () => shelf(3.1, F + 2.95, 0.75, 0)));
			K.add(BX(3.1, 0.12, 0.16), '#30363a', { p: [0, F + 3.4, 0] });
			[-1.15, 1.15].forEach((a) => lantern(a, F + 1.95, 0.4, '#f2402b', 1.1));
			for (let i = 0; i < 2; i++) K.add(BX(2.3, 0.18 + (1 - i) * 0.16 + 0.3, 0.5), '#9a9388', { p: [0, (1 - i) * 0.08, 1.1 + i * 0.5], m: 5 });
		});
		// strings of lanterns over the way in
		[[[-7.4, 4.2, 7.6], [-3.2, 3.5, 7.9], [0.7, 3.9, 6.9]], [[3.1, 3.9, 6.7], [5.4, 3.6, 5.6], [7.5, 4.6, 1.6]]].forEach((l) => {
			K.add(TUBE(l, 0.018, 10, 3), DK);
			const c = new T.CatmullRomCurve3(l.map((p) => new T.Vector3(...p)));
			for (let i = 1; i < 6; i++) { const p = c.getPoint(i / 6); lantern(p.x, p.y - 0.3, p.z, '#f2402b', 0.9); }
		});
		// ---- the stone stairs that climb past the right side, a rough rock by the house, a brick parapet
		for (let i = 0; i < 20; i++) K.add(BX(2.5, 0.22 * (i + 1) + 1.4, 0.62), i % 2 ? '#8f897e' : '#9a9388', { p: [9.1, (0.22 * (i + 1)) / 2 - 0.7, 5.6 - i * 0.6], m: 14 });
		for (let i = 0; i < 6; i++) { const b = 5 - i * 2, h = Math.max(0, (5.9 - b) / 0.6) * 0.22; K.add(BX(0.3, 1.9, 2.04), '#a5503a', { p: [10.5, h - 0.1, b], m: 10 }).add(BX(0.42, 0.14, 2.04), '#b9b2a5', { p: [10.5, h + 0.9, b] }).add(CY(0.05, 0.05, 1.6, 5), DK, { p: [10.5, h + 1.6, b - 0.9] }); lantern(10.5, h + 2.2, b - 0.62, '#f2402b', 1.25); }
		[[7.75, 1.1, -1, 1.1], [7.9, 2.3, -2.5, 1.1], [7.75, 3.2, -4.2, 1.1]].forEach(([a, b, c, r], i) => K.add(new T.IcosahedronGeometry(r, 1), ['#8b8579', '#7d776c', '#948d80'][i], { p: [a, b, c], s: [0.55, 1.2, 1.1], r: [0, i, 0] }));
		done();
		const S = (w, d, lo, hi, a, b, r = 0) => solids.box(x + a * Math.cos(ry) + b * Math.sin(ry), z - a * Math.sin(ry) + b * Math.cos(ry), ry + r, w, d, y + lo, y + hi);
		S(20.4, 9, -3, F, -0.3, -1.2); S(16, 4.4, -3, F, -1.8, 5.2);
		solids.outline([[-3.8, -5.6], [ex + 0.2, -5.6], [ex + 0.2, ez], [C, Z0 + 0.2], [-3.8, Z0 + 0.2]], x, z, ry, y, y + top + 1.2);
		S(8, 1.4, 2.7, 4.2, 0.1, Z0 + 0.6); S(8, 1.2, 5.7, 7.2, 0.1, Z0 + 0.5); S(8, 1.5, 8.6, 10, 0.1, Z0 + 0.6);
		const q = [C + (W2 / 2) * Math.cos(BEND) + 0.45 * Math.sin(-BEND), Z0 + (W2 / 2) * Math.sin(BEND) + 0.45 * Math.cos(BEND)];
		S(W2 + 0.5, 1.4, 2.7, 4.2, ...q, -BEND); S(W2 + 0.5, 1.2, 5.7, 7.2, ...q, -BEND); S(W2 + 0.5, 1.4, 8.6, 10, ...q, -BEND); S(2, 0.8, 0, 1.4, ...q, -BEND);
		S(5.4, 7.6, 0, 3.6, -7.2, 1.1); S(5.3, 7.2, 3.3, 6.2, -7.2, 1); S(6.2, 7.4, 6.2, 10.6, -6.6, 0.8); S(5.8, 2.2, 5, 6.7, -7.2, 4.2); S(3.6, 1.2, 0, 4.2, -5.2, 5.7);
		S(8.8, 0.9, 0, 1.9, -3.1, 7.35); [-1.15, 1.15].forEach((a) => S(0.3, 0.3, 0, 3, 1.9 + a, 6.6)); S(3.2, 1.6, 2.6, 4, 1.9, 6.6);
		for (let i = 0; i < 5; i++) { S(2.6, 2.5, -3, 0.22 * (i * 4 + 4), 9.1, 4.7 - i * 2.4); S(0.5, 2.5, -1, 0.22 * (i * 4 + 4) + 1, 10.5, 4.7 - i * 2.4); }
		S(1, 6, 0, 4.4, 7.9, -2.7);
		for (let i = 0; i < 6; i++) { const b = 5 - i * 2, h = Math.max(0, (5.9 - b) / 0.6) * 0.22; S(0.5, 0.8, h, h + 2.6, 10.5, b - 0.75); }
	};

	/**
	 * The National Taichung Theater: a long low box whose grey walls are cut into jars of glass. Three on the front (the
	 * third is a white shell open to the sky), two on the left and right, a garden of white funnels and two fly towers on the roof.
	 */
	const opera = (x, z, ry) => {
		const y = at(x, z) - 0.1,
			W = 24, D = 13, H = 7, GY = '#c4c5c6', WH = '#f3f1ec', GL = '#35686a';
		O(x, y, z, ry);
		// half the width of an opening at each height, as a share of its half width at the foot
		const keys = [1, 0.86, 0.64, 0.53, 0.5, 0.54, 0.74, 1.05, 1.18, 0.98, 0.6];
		const jar = (v) => {
			const q = Math.max(0, Math.min(9.999, v * 10)), i = Math.floor(q), t = q - i, a = keys[Math.max(0, i - 1)], b = keys[i], c = keys[i + 1], d = keys[Math.min(10, i + 2)];
			return 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
		};
		/** One face `wide` long: `holes` are [middle, half width at the foot, shell instead of glass], `low` are the heights at its two ends. */
		const face = (wide, off, turn, holes, low) => put(0, 0, 0, turn, () => {
			const n = 24, side = (h, e, t) => h[0] + e * h[1] * jar(t);
			for (let i = 0; i <= holes.length; i++) {
				const a = holes[i - 1], b = holes[i], top = i === 0 ? low[0] : i === holes.length ? low[1] : H, P = [];
				for (let j = 0; j <= n; j++) P.push([a ? side(a, 1, ((j / n) * top) / H) : -wide / 2, (j / n) * top]);
				for (let j = n; j >= 0; j--) P.push([b ? side(b, -1, ((j / n) * top) / H) : wide / 2, (j / n) * top]);
				K.add(slab((p) => P.forEach((q, k) => p[k ? 'lineTo' : 'moveTo'](...q)), [], 0.34), GY, { p: [0, 0, off - 0.17], m: 1 });
				// the round lights sunk in the concrete
				const x0 = a ? a[0] + a[1] * 0.75 : -wide / 2 + 0.5, x1 = b ? b[0] - b[1] * 0.75 : wide / 2 - 0.5;
				for (let j = 0; j < (x1 - x0) * 3; j++) { const p = [mix(x0, x1, rnd(j * 3 + i * 17 + wide)), 0.6 + rnd(j * 7 + i * 5 + 2) * (top - 1.2)], v = p[1] / H; if ((a && p[0] < side(a, 1, v) + 0.25) || (b && p[0] > side(b, -1, v) - 0.25)) continue; K.add(new T.CircleGeometry(0.055, 6), '#fff6dc', { p: [p[0], p[1], off + 0.02], m: 6 }); }
			}
			holes.forEach((h) => {
				[-1, 1].forEach((e) => K.add(TUBE([...Array(19)].map((_, k) => [side(h, e, k / 18), Math.max(0.04, (k / 18) * H), off]), 0.12, 44, 6), '#ffffff'));
				const P = []; for (let j = 0; j <= n; j++) P.push([side(h, 1, j / n), (j / n) * H]); for (let j = n; j >= 0; j--) P.push([side(h, -1, j / n), (j / n) * H]);
				if (!h[2]) {
					K.add(slab((p) => P.forEach((q, k) => p[k ? 'lineTo' : 'moveTo'](...q)), [], 0.1), GL, { p: [0, 0, off - 0.3], m: 8 });
					[0.24, 0.47, 0.7].forEach((v) => K.add(BX(h[1] * jar(v) * 2, 0.14, 0.12), '#dcd9d1', { p: [h[0], v * H, off - 0.22] }));
					const m = Math.round(h[1] * 2.6);
					for (let j = 1; j < m; j++) { const q = (j / m - 0.5) * 2 * h[1]; let v1 = 1; for (let k = 0; k <= n; k++) if (Math.abs(q) > h[1] * jar(k / n)) { v1 = k / n; break; } K.add(BX(0.05, v1 * H, 0.06), '#24474a', { p: [h[0] + q, (v1 * H) / 2, off - 0.22] }); }
					K.add(BX(h[1] * 1.24, 0.12, 0.5), WH, { p: [h[0], H + 0.03, off - 0.3] });
				} else {
					// the white shell: a low arch of glass at its foot, then a hollow that widens into a funnel with a hole to the sky
					const R = (v) => 0.5 + 1.75 * Math.max(0, (v - 0.35) / 0.65) ** 1.2;
					K.add(cloth(14, 20, (u, v) => { const t = mix(0.17, 1, v), q = 2 * u - 1; return [h[0] + q * h[1] * jar(t), t * H + 0.42 * v ** 8 * (1 - q * q), off - 0.06 - R(t) * Math.sqrt(Math.max(0, 1 - q * q))]; }), WH);
					K.add(slab((p) => { p.moveTo(h[0] - h[1] * 0.96, 0).lineTo(h[0] + h[1] * 0.96, 0); for (let j = 0; j <= 12; j++) p.lineTo(h[0] + h[1] * 0.9 * Math.cos((j / 12) * Math.PI), 0.3 + 1.05 * Math.sin((j / 12) * Math.PI) ** 0.7); }, [], 0.1), GL, { p: [0, 0, off - 0.35], m: 8 });
					K.add(cloth(14, 1, (u, v) => { const a = u * Math.PI; return [h[0] - h[1] * mix(0.9, 0.93, v) * Math.cos(a), mix(0.3 + 1.05 * Math.sin(a) ** 0.7, 1.55, v), off - mix(0.3, 0.1, v) - 0.45 * v * Math.sin(a)]; }), WH);
					K.add(CY(0.62, 0.62, 0.08, 20), '#4a5a58', { p: [h[0] + 0.35, H * 0.86, off - 1.75], r: [Math.PI / 2 - 0.35, 0, 0], s: [1.25, 1, 0.75] }).add(new T.TorusGeometry(0.62, 0.09, 6, 20), '#ffffff', { p: [h[0] + 0.35, H * 0.86, off - 1.72], r: [-0.35, 0, 0], s: [1.25, 0.75, 1] });
					// its lip rises above the roof
					K.add(TUBE([...Array(9)].map((_, k) => { const q = k / 4 - 1; return [h[0] + q * h[1] * jar(1), H + 0.42 * (1 - q * q), off - 0.06 - 1.9 * Math.sqrt(1 - q * q)]; }), 0.1, 16, 5), '#ffffff');
				}
			});
		});
		const L = 5.75;
		face(W, D / 2, 0, [[-7.2, 2.15, 0], [0.4, 2.3, 0], [7, 1.75, 1]], [L, L]);
		// left side, as seen from it: its right end is the front corner
		face(D, W / 2, -Math.PI / 2, [[-1.25, 1.65, 0], [3.2, 0.95, 0]], [L, L]);
		face(D, W / 2, Math.PI / 2, [[-1.4, 1.35, 0], [4.1, 1.1, 0]], [L, H]);
		face(W, D / 2, Math.PI, [[-7.8, 1.5, 0], [-0.3, 1.7, 0], [6.1, 1.4, 0]], [H, L]);
		// the body behind the walls, its corners cut away for small open terraces with white curved sides
		const cut = [[-W / 2, D / 2, 2.6, 2.4], [W / 2, D / 2, 2.5, 2.2], [-W / 2, -D / 2, 2.7, 2.6]], Q = [];
		const bow = (a, b, sx, sz) => [...Array(9)].map((_, i) => { const k = (i / 8) * (Math.PI / 2); return [a - Math.sign(a) * (0.4 + sx * Math.cos(k)), b - Math.sign(b) * (0.4 + sz * Math.sin(k))]; });
		// the third opening is hollow right through to the sky, so floor and roof stop short of its shell
		const nick = (r, d) => [...Array(11)].map((_, i) => { const k = (i / 10) * Math.PI; return [7 - r * Math.cos(k), D / 2 - 0.4 - d * Math.sin(k)]; });
		const deck = (l, t, c, h, sx = 1, sz = 1) => K.add(slab((p) => l.forEach((q, i) => p[i ? 'lineTo' : 'moveTo'](q[0] * sx, -q[1] * sz)), [], t).rotateX(-Math.PI / 2), c, { p: [0, h, 0] });
		Q.push(...bow(...cut[0]).reverse(), 'nick', ...bow(...cut[1]), [W / 2 - 0.4, -D / 2 + 0.4], ...bow(...cut[2]));
		const with3 = (r, d) => Q.flatMap((q) => (q === 'nick' ? nick(r, d) : [q]));
		deck(with3(2.04, 2.2), 1.4, WH, H - 0.72);
		deck([[-W / 2 + 0.35, D / 2 - 0.4], ...nick(2.04, 2.2), [W / 2 - 0.35, D / 2 - 0.4], [W / 2 - 0.35, -D / 2 + 0.35], [-W / 2 + 0.35, -D / 2 + 0.35]], L - 0.3, WH, (L - 0.3) / 2);
		cut.forEach(([a, b], i) => K.add(BX(2.6, 0.08, 2.4), i ? '#6f9a52' : '#a5765a', { p: [a - Math.sign(a) * 1.65, L - 0.24, b - Math.sign(b) * 1.55] }));
		K.add(new T.TorusGeometry(0.42, 0.12, 6, 18), '#ffffff', { p: [-10.7, L - 0.12, 5.3], r: [Math.PI / 2, 0, 0] }).add(CY(0.36, 0.36, 0.1, 14), '#6f9a52', { p: [-10.7, L - 0.14, 5.3] });
		// ---- the roof: lawn, winding cream paths, the funnels, two towers. (u, v) run from the left end and from the front
		const at2 = (u, v) => [(u - 0.5) * W, D / 2 - v * D],
			R0 = H - 0.02;
		deck(with3(1.15, 2.05), 0.06, '#86ab55', R0 + 0.03, 0.985, 0.975);
		const way = (l, w) => { const c = new T.CatmullRomCurve3(l.map(([u, v]) => { const p = at2(u, v); return new T.Vector3(p[0], 0, p[1]); })); K.add(cloth(28, 1, (u, v) => { const o = c.getPoint(u), t = c.getTangent(u); return [o.x + t.z * (v - 0.5) * w, R0 + 0.1, o.z - t.x * (v - 0.5) * w]; }), '#e6dccb'); };
		way([[0.05, 0.45], [0.13, 0.5], [0.2, 0.3], [0.3, 0.12], [0.42, 0.3], [0.5, 0.5], [0.48, 0.75], [0.6, 0.87], [0.73, 0.66], [0.66, 0.4], [0.7, 0.1], [0.92, 0.14], [0.95, 0.4]], 0.8);
		way([[0.42, 0.3], [0.33, 0.62], [0.36, 0.85], [0.24, 0.72]], 0.7);
		{ const [a, b] = at2(0.61, 0.6); K.add(CY(1.15, 1.15, 0.06, 28), '#e9dfcd', { p: [a, R0 + 0.1, b] }); for (let i = 1; i < 4; i++) K.add(new T.TorusGeometry(i * 0.3, 0.025, 4, 24), '#c9b79c', { p: [a, R0 + 0.14, b], r: [Math.PI / 2, 0, 0] }); }
		/** A white funnel, rx by rz at its rim; `half` ones are cut by the wall and capped. */
		const funnel = (u, v, rx, rz, h = 0.95, turn = 0) => {
			const [a, b] = at2(u, v);
			K.add(LA([[1.65, 0], [1.34, 0.1], [1.12, 0.32], [1.02, 0.62], [1, 0.9], [1.05, 1], [0.95, 1.01], [0.9, 0.86]], 20), WH, { p: [a, R0 + 0.06, b], r: [0, turn, 0], s: [rx, h, rz] }).add(CY(0.93, 0.93, 0.06, 20), '#8d938f', { p: [a, R0 + 0.06 + h * 0.86, b], r: [0, turn, 0], s: [rx, 1, rz] });
			put(a, R0 + h * 0.9 + 0.1, b, turn, () => [-0.3, 0.05, 0.4].forEach((q) => K.add(BX(rx * 0.24, 0.1, rz * 0.9), '#c9ccc8', { p: [q * rx, 0.02, 0] })));
		};
		[[0.055, 0.6, 0.72, 0.8], [0.1, 0.3, 0.78, 0.6], [0.35, 0.3, 0.82, 0.8, 1.05], [0.37, 0.57, 0.5, 0.7], [0.565, 0.33, 0.95, 0.5, 0.85], [0.47, 0.65, 0.68, 0.52, 0.85], [0.775, 0.78, 0.92, 0.85, 1], [0.54, 0.9, 0.95, 0.8], [0.27, 0.9, 0.9, 0.8]].forEach((q) => funnel(...q));
		// the halves behind the glass of the front and the ends
		[[0.22, 0.09, 1.15, 0.7], [0.525, 0.13, 1.35, 1, 1.1], [0.972, 0.4, 0.5, 0.75, 0.8]].forEach((q) => funnel(...q));
		const tower = (u, v, a, b, h, turn) => { const p = at2(u, v); put(p[0], R0, p[1], turn, () => K.add(BX(a, h, b), '#8f8d8a', { p: [0, h / 2, 0], m: 1 }).add(BX(a + 0.06, 0.1, b + 0.06), '#a9a7a2', { p: [0, h, 0] }).add(BX(a * 0.38, 0.35, b * 0.36), '#83817e', { p: [a * 0.05, h + 0.2, 0] })); };
		tower(0.215, 0.58, 3.5, 3.9, 1.25, 0); tower(0.81, 0.36, 4.5, 4.5, 1.9, -0.6);
		// ---- on the ground: the canopy over the doors, paving, mounds of green at the corners, the oval of fountains, the round seats behind the left end
		K.add(BX(4.2, 0.42, 0.6), '#24302f', { p: [0.4, 2.35, D / 2 + 0.1] }).add(BX(4.3, 0.08, 0.7), '#e6e4de', { p: [0.4, 2.6, D / 2 + 0.1] });
		for (let i = 0; i < 6; i++) K.add(BX(0.6, 2.05, 0.06), '#a9d2d2', { p: [-1.2 + i * 0.64, 1.1, D / 2 - 0.16], m: 4 });
		K.add(BX(W + 3.6, 0.6, D + 2.4), '#ddd5c8', { p: [0, -0.14, 0], m: 14 }).add(BX(W - 1, 0.6, 5.2), '#ddd5c8', { p: [0, -0.145, D / 2 + 3.6], m: 14 });
		const mound = (a, b, rx, rz, turn = 0) => K.add(CY(1, 1.02, 0.1, 28), WH, { p: [a, 0.18, b], r: [0, turn, 0], s: [rx + 0.12, 1, rz + 0.12] }).add(SP(1, 20, 6), '#7ba34f', { p: [a, 0.18, b], r: [0, turn, 0], s: [rx, 0.24, rz] });
		mound(-11.2, 7.1, 2, 1.5, 0.5); mound(10.8, 6.9, 2.2, 1.2, -0.3); mound(-3.6, 7.1, 1, 0.62); mound(4.4, 7, 0.9, 0.5); mound(12.9, -1, 0.9, 2.2);
		for (let i = 0; i < 9; i++) K.add(new T.IcosahedronGeometry(0.34, 0), i % 2 ? '#5f8f42' : '#6f9f4c', { p: [-12.4 + (i % 3) * 1 + rnd(i) * 0.4, 0.5, 6.6 + Math.floor(i / 3) * 0.6] });
		{ const a = 4.4, b = D / 2 + 3.7; K.add(CY(1, 1, 0.08, 40), '#b9b8bd', { p: [a, 0.2, b], s: [3, 1, 1.8] }).add(CY(1, 1, 0.08, 40), '#86b9d6', { p: [a + 0.1, 0.23, b], s: [2.4, 1, 1.35], m: 4 }); for (let i = 0; i < 28; i++) { const k = (i / 28) * TAU; K.add(CY(0.05, 0.05, 0.05, 6), '#ff9fd0', { p: [a + 2.65 * Math.cos(k), 0.27, b + 1.55 * Math.sin(k)], m: 6 }); } }
		[1.1, 1.7, 2.3, 2.9].forEach((r, i) => K.add(new T.TorusGeometry(r, 0.09, 4, 18, Math.PI), i % 2 ? '#e4ddcf' : '#d3ccbd', { p: [-12.1, 0.22 + i * 0.07, -4.6], r: [-Math.PI / 2, 0, Math.PI / 2] }));
		done();
		const S = (w, d, lo, hi, a, b) => solids.box(x, z, ry, w, d, y + lo, y + hi, a, b);
		S(W + 0.3, D + 0.3, -1, L, 0, 0);
		S(W - 5.6, D + 0.2, L - 0.1, H + 0.3, 0, 0); S(W + 0.2, 6, L - 0.1, H + 0.3, 0, 0.3); S(3, 5.6, L - 0.1, H + 0.3, W / 2 - 1.5, -3.7);
		S(W - 1.4, D - 0.6, H, H + 1.2, 0, 0); S(3.9, 4.2, H, H + 1.8, -6.84, -1.04); solids.box(x + 7.44 * Math.cos(ry) + 1.82 * Math.sin(ry), z - 7.44 * Math.sin(ry) + 1.82 * Math.cos(ry), ry - 0.6, 4.6, 4.6, y + H, y + H + 2.4);
		S(4.4, 0.7, 2.1, 2.7, 0.4, D / 2 + 0.2);
		// the sides of the openings that stand up beside the corner terraces
		S(0.6, 1.5, L - 0.1, H, -11.8, 3.7); S(0.6, 1.2, L - 0.1, H, -11.8, -2.8); S(1.2, 0.7, L - 0.1, H, -9.4, 6.2); S(1.2, 2, H, H + 1, 11.5, 1.3);
	};

	/**
	 * The Dragon and Tiger Pagodas on Lotus Pond, Kaohsiung: two seven-storey towers joined at the back. Seen from the
	 * zigzag bridge the dragon is on the left, the way in, and the tiger on the right, the way out.
	 */
	const pagodas = (x, z, ry) => {
		const y = Math.max(at(x, z), 0.9) - 0.1,
			YL = '#ffd888', RD = '#c8322a', GN = '#4d6a60', CR = '#c9c4b8', WT = '#f3f0e8', D = 0.75, TX = 5.8, TZ = -5,
			tone = { c: '#e58f3c', bed: '#a85524', edge: '#d6812f', under: '#a8332a', ridge: '#3f8a63' };
		O(x, y, z, ry);
		// the pond, walled where the ground falls away, with lotus leaves
		const shore = [[-10.4, -9.9], [10.4, -9.9], [10.4, 4.5], [5.6, 13.7], [-5.6, 13.7], [-10.4, 4.5]],
			plate = (pts, t) => slab((p) => pts.forEach((q, i) => p[i ? 'lineTo' : 'moveTo'](q[0], -q[1])), [], t).rotateX(-Math.PI / 2);
		K.add(plate(shore, 6.2), '#9c968a', { p: [0, -2.95, 0], m: 5 }).add(plate(shore.map(([a, b]) => [a * 0.965, b * 0.965]), 0.1), '#4f8577', { p: [0, 0.14, 0], k: 1, m: 4 });
		for (let i = 0; i < 90; i++) {
			const a = (rnd(i) - 0.5) * 18, b = -9 + rnd(i + 200) * 20;
			if (Math.abs(a) > 9 - Math.max(0, b - 4) * 0.5 || (Math.hypot(Math.abs(a) - TX, b - TZ) < 4.6) || (Math.abs(a) < 4.6 && b > -4)) continue;
			K.add(new T.CircleGeometry(0.3 + rnd(i + 50) * 0.2, 7), i % 3 ? '#5d9a4f' : '#7bb25f', { p: [a, 0.21 + rnd(i + 7) * 0.05, b], r: [-Math.PI / 2 + 0.1, 0, i] });
			if (i % 9 === 0) K.add(new T.ConeGeometry(0.12, 0.26, 6), '#f29ab8', { p: [a + 0.2, 0.45, b], r: [Math.PI, 0, 0] });
		}
		/** A balustrade along a line of points at height b: posts with white heads, a rail, carved panels. */
		const fence = (pts, b, c, open, cap = WT, h = 0.62) => {
			for (let i = 0; i < pts.length - (open ? 1 : 0); i++) {
				const p = pts[i], q = pts[(i + 1) % pts.length], L = Math.hypot(q[0] - p[0], q[1] - p[1]), n = Math.max(1, Math.round(L / 1.35));
				put((p[0] + q[0]) / 2, b, (p[1] + q[1]) / 2, -Math.atan2(q[1] - p[1], q[0] - p[0]), () => {
					for (let j = 0; j < n + (open && i === pts.length - 2 ? 1 : 0); j++) K.add(CY(0.095, 0.095, h, 4, 1, true), c, { p: [(j / n - 0.5) * L, h / 2, 0], r: [0, Math.PI / 4, 0] }).add(CY(0.03, 0.12, 0.24, 4, 1, true), cap, { p: [(j / n - 0.5) * L, h + 0.12, 0], r: [0, Math.PI / 4, 0] });
					K.add(BX(L, 0.08, 0.1), c, { p: [0, h - 0.08, 0] }).add(new T.PlaneGeometry(L, h * 0.45), c, { p: [0, h * 0.3, 0] });
				});
			}
		};
		// a round-headed doorway, w wide and h to its crown
		const door = (w, h) => new T.ShapeGeometry(new T.Shape([[-w / 2, 0], [w / 2, 0], ...[...Array(7)].map((_, i) => [(w / 2) * Math.cos((i / 6) * Math.PI), h - w / 2 + (w / 2) * Math.sin((i / 6) * Math.PI)])].map((q) => new T.Vector2(...q))));
		const eight = (r) => [...Array(8)].map((_, i) => { const a = ((i + 0.5) / 8) * TAU; return [Math.sin(a) * r, Math.cos(a) * r]; }),
			// the lower galleries: eight sides with a porch thrown out on every other one
			cross = [0, 1, 2, 3].flatMap((k) => [[-1.45, 3.3], [-1.45, 4.15], [1.45, 4.15], [1.45, 3.3]].map(([a, b]) => { const c = Math.cos((k * Math.PI) / 2), q = Math.sin((k * Math.PI) / 2); return [a * c + b * q, b * c - a * q]; }));
		const figure = (tiger) => (tiger
			? () => { K.add(SP(0.2, 7, 5), '#eda53a', { p: [0, 0.28, 0], s: [2, 0.8, 0.8] }).add(SP(0.16, 7, 5), '#eda53a', { p: [0.45, 0.42, 0] }).add(limb([[-0.35, 0.3, 0], [-0.6, 0.35, 0], [-0.65, 0.65, 0]], () => 0.04, 4, 4), '#3a2a20'); [-0.2, 0, 0.18].forEach((a) => K.add(BX(0.05, 0.2, 0.34), '#3a2a20', { p: [a, 0.34, 0] })); [-0.28, 0.28].forEach((a) => K.add(BX(0.1, 0.25, 0.26), '#eda53a', { p: [a, 0.1, 0] })); }
			: () => wyrm(0, -0.05, 0, 1, 0.75, '#3fa574'));
		[-1, 1].forEach((s) => put(s * TX, 0, TZ, 0, () => {
			// deck on stout legs, the ground floor, the gallery above it
			K.add(plate(cross, 0.22), CR, { p: [0, D - 0.11, 0] }).add(CY(2.6, 2.6, 0.6, 8).rotateY(Math.PI / 8), '#8fa6a4', { p: [0, 0.3, 0] });
			cross.forEach(([a, b], i) => i % 4 && i % 4 < 3 && K.add(BX(0.36, 0.7, 0.36), '#a9c0bf', { p: [a * 0.93, 0.3, b * 0.93] }));
			fence(cross, D, GN, false, WT, 0.6);
			K.add(CY(2.25, 2.25, 5.1, 8).rotateY(Math.PI / 8), YL, { p: [0, D + 2.55, 0], m: 1 });
			K.add(plate(cross, 0.26), WT, { p: [0, 3.2, 0] }).add(plate(cross.map(([a, b]) => [a * 1.008, b * 1.008]), 0.08), '#4a5560', { p: [0, 3.19, 0] });
			fence(cross, 3.33, WT, false, WT, 0.58);
			for (let i = 0; i < 8; i++) {
				const a = (i / 8) * TAU, w = 2.25 * Math.cos(Math.PI / 8);
				put(0, 0, 0, a, () => [D, 3.33].forEach((b, k) => {
					if (i % 2) K.add(CY(0.5, 0.5, 0.06, 8).rotateY(Math.PI / 8), '#8d2f28', { p: [0, b + 1.05, w + 0.02], r: [Math.PI / 2, 0, 0] }).add(CY(0.41, 0.41, 0.08, 8).rotateY(Math.PI / 8), '#2c2526', { p: [0, b + 1.05, w + 0.03], r: [Math.PI / 2, 0, 0] }).add(BX(0.06, 0.8, 0.1), '#8d2f28', { p: [0, b + 1.05, w + 0.04] }).add(BX(0.8, 0.06, 0.1), '#8d2f28', { p: [0, b + 1.05, w + 0.04] });
					else K.add(BX(1.15, 2.05, 0.06), k ? '#7d5f78' : '#2b2a30', { p: [0, b + 1.02, w + 0.02] }).add(BX(0.85, 1.85, 0.08), '#241d20', { p: [0, b + 0.95, w + 0.03] }).add(BX(0.9, 0.4, 0.05), k ? YL : '#3f7f86', { p: [0, b + 2.25, w + 0.03] });
					if (i % 2) K.add(BX(0.55, 0.24, 0.06), '#3f7f8a', { p: [0, b + 1.9, w + 0.03] });
				}));
				K.add(CY(0.1, 0.1, 5, 6), RD, { p: [Math.sin(a + 0.39) * 2.45, D + 2.45, Math.cos(a + 0.39) * 2.45] });
			}
			for (let k = 0; k < 4; k++) put(0, 0, 0, (k * Math.PI) / 2, () => {
				[-1.18, 1.18].forEach((a) => K.add(CY(0.16, 0.16, 4.7, 8), RD, { p: [a, D + 2.35, 3.85] }));
				[[2.85, 1], [5.35, 1.1]].forEach(([b, w]) => K.add(BX(2.3, 0.34, 0.12), '#3a7f78', { p: [0, b, 3.85] }).add(BX(1.2 * w, 0.2, 0.16), '#d9a63f', { p: [0, b, 3.86] }));
				put(0, 0, 3.1, 0, () => skirt([[-1.75, 1.55], [1.75, 1.55], [1.75, -1.5], [-1.75, -1.5]], [[-1, 0.12], [1, 0.12], [1, -0.12], [-1, -0.12]], 5.55, 0.75, tone, { lift: 0.22, per: 7, drop: 0.2, rows: 1 }));
				put(0, 6.3, 3.1, k === 0 && s > 0 ? Math.PI : 0, figure(s > 0));
			});
			skirt(eight(3.35), eight(2), 5.45, 0.55, tone, { lift: 0.15, per: 6, rows: 1 });
			// five more storeys: a yellow wall, doors and eight-sided windows by turns, a white balustrade, a ring of tiles
			for (let k = 0; k < 5; k++) {
				const b = 6 + k * 2.03, R = 2.05 - k * 0.11, w = R * Math.cos(Math.PI / 8), last = k === 4;
				K.add(CY(R, R, 1.75, 8).rotateY(Math.PI / 8), YL, { p: [0, b + 0.85, 0], m: 1 }).add(CY(R + 0.05, R + 0.05, 0.07, 8).rotateY(Math.PI / 8), RD, { p: [0, b + 1.38, 0] }).add(CY(R + 0.86, R + 0.86, 0.12, 8).rotateY(Math.PI / 8), WT, { p: [0, b, 0] });
				fence(eight(R + 0.8), b + 0.06, WT, false, WT, 0.42);
				for (let i = 0; i < 8; i++) put(0, 0, 0, (i / 8) * TAU, () => {
					if (i % 2) K.add(new T.CircleGeometry(0.42, 8, Math.PI / 8), '#8d5f63', { p: [0, b + 0.82, w + 0.045] }).add(new T.CircleGeometry(0.34, 8, Math.PI / 8), '#2c2526', { p: [0, b + 0.82, w + 0.07] });
					else K.add(door(0.92, 1.18), '#7d5f78', { p: [0, b + 0.06, w + 0.045] }).add(door(0.68, 1.06), '#2c2526', { p: [0, b + 0.06, w + 0.07] });
				});
				if (!last) skirt(eight(R + 1.32), eight(R + 0.35), b + 1.45, 0.46, tone, { lift: 0.3, per: 5, drop: 0.12, rows: 1 });
				for (let i = 0; i < 8; i++) { const a = ((i + 0.5) / 8) * TAU; K.add(CY(0.07, 0.04, 0.24, 4, 1, true), '#3a7f78', { p: [Math.sin(a) * (R + 0.75), b + 1.36, Math.cos(a) * (R + 0.75)] }); }
			}
			skirt(eight(2.85), eight(0.45), 15.55, 1.35, tone, { lift: 0.32, per: 6, drop: 0.12 });
			K.add(CY(0.5, 0.55, 0.22, 12), WT, { p: [0, 16.95, 0] }).add(LA([...Array(8)].flatMap((_, i) => { const r = 0.46 - i * 0.045, b = i * 0.25; return [[r * 0.62, b], [r, b + 0.06], [r, b + 0.12], [r * 0.6, b + 0.2]]; }).concat([[0.06, 2.1], [0, 2.3]]), 8), '#d98436', { p: [0, 17.05, 0] }).add(CY(0.02, 0.03, 0.9, 4), '#8f8a80', { p: [0, 19.6, 0] });
		}));
		// the arched bridge that joins them at the back
		K.add(TUBE([[-2, 0.6, -6.2], [0, 0.95, -6.2], [2, 0.6, -6.2]], 0.12, 8, 4), CR).add(cloth(8, 1, (u, v) => [mix(-2, 2, u), 0.72 + 0.3 * Math.sin(u * Math.PI), -5.7 - v]), '#a98d86');
		[-5.7, -6.7].forEach((b) => { for (let i = 0; i < 6; i++) { const u = i / 5, h = 0.72 + 0.3 * Math.sin(u * Math.PI); K.add(BX(0.12, 0.6, 0.12), GN, { p: [mix(-1.6, 1.6, u), h + 0.3, b] }).add(CY(0.07, 0.06, 0.18, 6), WT, { p: [mix(-1.6, 1.6, u), h + 0.68, b] }); } K.add(TUBE([[-1.7, 1.2, b], [0, 1.52, b], [1.7, 1.2, b]], 0.05, 8, 4), GN).add(cloth(8, 1, (u, v) => [mix(-1.7, 1.7, u), 0.78 + 0.3 * Math.sin(u * Math.PI) + v * 0.3, b]), GN); });

		// ---- the zigzag bridge: one path from the shore that forks to an eight-sided landing before each mouth
		const PZ = 5.4, HW = 0.72, M = 3.1,
			land = (s) => [...Array(8)].map((_, i) => { const a = ((i + 0.5) / 8) * TAU; return [s * M + Math.sin(a) * 1.75, PZ + Math.cos(a) * 1.75]; }),
			leg = (l) => {
				const off = (e) => l.map((p, i) => {
					const a = l[i - 1] ?? p, b = l[i + 1] ?? p, n = (q, r) => { const L = Math.hypot(r[0] - q[0], r[1] - q[1]) || 1; return [-(r[1] - q[1]) / L, (r[0] - q[0]) / L]; },
						u = i ? n(a, p) : n(p, b), v = i < l.length - 1 ? n(p, b) : u, k = 1 + u[0] * v[0] + u[1] * v[1];
					return [p[0] + (e * HW * (u[0] + v[0])) / k, p[1] + (e * HW * (u[1] + v[1])) / k];
				});
				return [off(1), off(-1)];
			},
			trunk = [[-M + 0.5, PZ + 0.9], [2.55, 8.3], [-2.4, 10.2], [2.4, 12], [0, 13.6]],
			spur = [[M, PZ + 1.2], [2.95, 8.3]];
		const [ta, tb] = leg(trunk), [sa, sb] = leg(spur);
		[-1, 1].forEach((s) => K.add(plate(land(s), 0.24), CR, { p: [0, D - 0.13, 0] }).add(plate(land(s).map(([a, b]) => [s * M + (a - s * M) * 0.95, PZ + (b - PZ) * 0.95]), 0.05), '#b59a92', { p: [0, D, 0] }));
		const path = (a, b) => { for (let i = 0; i < a.length - 1; i++) { const q = [a[i], a[i + 1], b[i + 1], b[i]]; K.add(plate(q, 0.24), CR, { p: [0, D - 0.13 - i * 0.002, 0] }).add(plate(q, 0.03), '#b59a92', { p: [0, D + 0.005 + i * 0.002, 0] }); } };
		path(ta, tb); path(sa, sb);
		// rails: the outer edges only, left open where paths meet and before the mouths
		const near = (p, l) => { for (let i = 0; i < l.length - 1; i++) { const [a, b] = l[i], [c, d] = l[i + 1], L = (c - a) ** 2 + (d - b) ** 2, t = Math.max(0, Math.min(1, ((p[0] - a) * (c - a) + (p[1] - b) * (d - b)) / L)); if (Math.hypot(p[0] - a - (c - a) * t, p[1] - b - (d - b) * t) < HW - 0.06) return true; } return false; };
		const walls = [];
		const guard = (pts, skip) => { for (let i = 0; i < pts.length - 1; i++) { const p = pts[i], q = pts[i + 1], n = Math.max(1, Math.round(Math.hypot(q[0] - p[0], q[1] - p[1]) / 0.6)); let run = []; for (let j = 0; j <= n; j++) { const e = [mix(p[0], q[0], j / n), mix(p[1], q[1], j / n)]; if (skip(e)) { if (run.length > 1) walls.push([run[0], run[run.length - 1]]); run = []; } else run.push(e); } if (run.length > 1) walls.push([run[0], run[run.length - 1]]); } };
		const onLand = (e) => [-1, 1].some((s) => Math.hypot(e[0] - s * M, e[1] - PZ) < 1.55);
		guard(ta, (e) => onLand(e) || near(e, spur)); guard(tb, (e) => onLand(e) || near(e, spur)); guard(sa, (e) => onLand(e) || near(e, trunk)); guard(sb, (e) => onLand(e) || near(e, trunk));
		[-1, 1].forEach((s) => { const l = land(s); guard([...l, l[0]], (e) => near(e, trunk) || near(e, spur) || (e[1] < PZ - 0.9 && Math.abs(e[0] - s * M) < 1.35)); });
		walls.forEach((w) => fence(w, D, GN, true, WT, 0.55));
		trunk.concat(spur, [[-M, PZ], [M, PZ]]).forEach(([a, b]) => K.add(BX(0.4, 0.7, 0.4), '#a9c0bf', { p: [a, 0.3, b - 0.1] }));

		// ---- the two beasts: a body along a line, a point on its skin at (t, angle)
		const hide = (pts, rx, ry2) => {
			const c = new T.CatmullRomCurve3(pts.map((p) => new T.Vector3(...p))), up = new T.Vector3(0, 1, 0);
			return (t, a, o = 0) => { const p = c.getPointAt(Math.min(1, Math.max(0, t))), n = c.getTangentAt(Math.min(1, Math.max(0, t))), e = new T.Vector3().crossVectors(up, n).normalize(), u = new T.Vector3().crossVectors(n, e); const q = Math.cos(a) * (rx(t) + o), w = Math.sin(a) * (ry2(t) + o); return [p.x + e.x * q + u.x * w, p.y + e.y * q + u.y * w, p.z + e.z * q + u.z * w]; };
		};
		// the dragon: green and scaled, flames down its back, its tail rising again by the back bridge
		{
			const G = '#2f9a6c', rx = (t) => 1.02 + 0.3 * Math.sin(Math.min(1, t * 1.4) * Math.PI) - 0.75 * t * t, rz = (t) => 1.05 + 0.55 * Math.sin(Math.min(1, t * 1.35) * Math.PI) - 0.75 * t * t,
				S = hide([[-3.1, 2.2, 3.2], [-3.25, 2.15, 1.4], [-3, 2.1, -0.4], [-1.9, 1.5, -2.2], [-0.95, 0.7, -3.4]], rx, rz);
			K.add(cloth(16, 14, (u, v) => S(v, u * TAU)), G);
			const P = [];
			for (let i = 0; i < 17; i++) for (let j = 0; j < 13; j++) {
				const t = 0.06 + i * 0.054, a = -0.45 + ((j + (i % 2) / 2) / 13) * (Math.PI + 0.9), e = 0.11, b = S(t + 0.034, a, 0.05);
				P.push(...S(t - 0.012, a - e, 0.03), ...b, ...S(t - 0.012, a + e, 0.03));
			}
			const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.computeVertexNormals(); K.add(g, '#b9dfa2');
			const Q = P.slice(); for (let i = 0; i < Q.length; i += 9) for (let k = 0; k < 3; k++) { const c = (Q[i + k] + Q[i + 3 + k] + Q[i + 6 + k]) / 3; [0, 3, 6].forEach((o) => { Q[i + o + k] = c + (Q[i + o + k] - c) * 0.6; }); }
			const g2 = new T.BufferGeometry(); g2.setAttribute('position', new T.Float32BufferAttribute(Q.map((v, i) => v + (i % 3 === 1 ? 0.025 : 0)), 3)); g2.computeVertexNormals(); K.add(g2, '#45ab7c');
			// a pale belly on a block of painted waves
			K.add(cloth(6, 12, (u, v) => S(v, -2.2 + u * 1.26, 0.03)), '#e6c9a0').add(BX(1.7, 0.95, 2.4), '#3a6fb0', { p: [-3.15, 0.5, 0.3] }).add(BX(1.9, 0.3, 2.6), '#cfe6ee', { p: [-3.15, 0.25, 0.3] });
			for (let i = 0; i < 13; i++) { const t = 0.12 + i * 0.066, p = S(t, Math.PI / 2, -0.06), k = 0.75 + 0.5 * Math.sin(i * 0.26); K.add(limb([p, [p[0], p[1] + 0.35 * k, p[2] - 0.05], [p[0], p[1] + 0.8 * k, p[2] - 0.35]], (q) => 0.2 * k * (1.05 - q), 4, 5), i % 2 ? '#e8452f' : '#f07a2c'); }
			[-1, 1].forEach((e) => {
				[[0.2, 0.6], [0.72, 0.1]].forEach(([t, w]) => { const p = S(t, e > 0 ? 0 : Math.PI, -0.35); if (t > 0.5 && e < 0) return; K.add(limb([p, [p[0] + e * 0.35, 1.1, p[2] + w * 0.5], [p[0] + e * 0.3, 0.35, p[2] + w]], (q) => 0.5 - 0.22 * q, 6, 7), G).add(CY(0.34, 0.42, 0.5, 8), '#d6e8ea', { p: [p[0] + e * 0.3, 0.3, p[2] + w] }); [0, 1, 2].forEach((i) => K.add(limb([[p[0] + e * 0.25, 1.5, p[2] + 0.1], [p[0] + e * (0.6 + i * 0.06), 1.8 + i * 0.2, p[2] - 0.3 - i * 0.12], [p[0] + e * (0.62 + i * 0.1), 2 + i * 0.4, p[2] - 0.65 - i * 0.1]], (q) => 0.15 * (1.05 - q), 4, 5), i % 2 ? '#f3a33a' : '#e8452f')); });
			});
			// the last coil and the golden tip
			K.add(limb([[-0.95, 0.1, -4], [-0.85, 1.05, -4.7], [-0.9, 0.9, -5.4], [-0.75, 1.5, -5.75]], (t) => 0.42 - 0.2 * t, 10, 8), G).add(limb([[-0.75, 1.4, -5.7], [-0.6, 2.1, -5.6], [-0.75, 2.9, -5.9]], (t) => 0.24 * Math.sin(Math.PI * (0.25 + 0.75 * t)), 6, 6), '#f0a92e');
			for (let i = 0; i < 4; i++) K.add(new T.ConeGeometry(0.12, 0.4, 5), '#e8452f', { p: [-0.88, 1.45 - Math.abs(i - 1) * 0.12, -4.4 - i * 0.35] });
			put(-M, D, 3.25, 0, () => {
				const PK = '#e8879a';
				K.add(BX(1.7, 2.3, 0.12), '#2a1420', { p: [0, 1.2, 0.35] }).add(SP(1.42, 18, 12), G, { p: [0, 2.45, -0.15], s: [1, 0.8, 0.95] });
				// jaws: an arch one walks in under, green outside and pink within
				const jaw = (o, r0) => (u, v) => { const a = Math.PI * u, f = mix(0, 1, v); return [Math.cos(a) * (1.18 + o - 0.12 * f), 1.35 + (1.02 + o) * Math.sin(a) ** 0.8 + 0.25 * f * f * Math.sin(a) + r0, 0.3 + f * 1.55]; };
				K.add(cloth(14, 5, jaw(0.16, 0)), '#3fae80').add(cloth(14, 5, jaw(0, -0.03)), PK);
				[-1, 1].forEach((e) => {
					K.add(BX(0.2, 1.45, 1.1), G, { p: [e * 1.24, 0.72, 0.5] }).add(BX(0.1, 1.3, 1), PK, { p: [e * 1.1, 0.65, 0.55] }).add(limb([[e * 1.2, 0.1, 1.9], [e * 1.26, 0.35, 1.4], [e * 1.28, 0.9, 1], [e * 1.26, 1.4, 1.2], [e * 1.12, 1.55, 1.8]], () => 0.13, 10, 6), '#86cfae');
					// teeth above and below
					for (let i = 0; i < 4; i++) K.add(new T.ConeGeometry(0.09, 0.36, 5), WT, { p: [e * (1.02 - i * 0.02), 1.32 + i * 0.02, 0.75 + i * 0.32], r: [Math.PI, 0, 0] }).add(new T.ConeGeometry(0.09, 0.3, 5), WT, { p: [e * 1.05, 0.2, 0.8 + i * 0.3] });
					K.add(new T.ConeGeometry(0.12, 0.55, 6), '#e9959f', { p: [e * 0.45, 2.15, 1.82], r: [Math.PI, 0, 0] });
					// fringe of the lip
					for (let i = 0; i < 6; i++) { const q = jaw(0.2, 0)(0.5 - e * (0.1 + i * 0.075), 1); K.add(new T.ConeGeometry(0.13, 0.5, 5), i % 2 ? '#bfe6cf' : '#5cc096', { p: [q[0], q[1] - 0.12, q[2] - 0.05], r: [Math.PI, 0, e * 0.3] }); }
					// red nose with wide nostrils, eyes under green flames, red ears
					K.add(SP(0.42, 12, 8), '#d92a35', { p: [e * 0.36, 2.98, 1.55], s: [1.05, 0.8, 1.1] }).add(SP(0.17, 8, 6), '#241016', { p: [e * 0.42, 2.96, 1.93] });
					K.add(SP(0.3, 12, 8), '#ffffff', { p: [e * 0.98, 2.72, 0.72], s: [0.8, 0.75, 1] }).add(SP(0.17, 8, 6), '#e9b83a', { p: [e * 1.14, 2.74, 0.84] }).add(SP(0.09, 6, 5), '#1c1a20', { p: [e * 1.26, 2.75, 0.92] }).add(limb([[e * 0.75, 2.85, 1.25], [e * 1.15, 2.95, 0.9], [e * 1.3, 2.7, 0.35]], (t) => 0.09 + 0.05 * Math.sin(t * Math.PI), 6, 5), '#c92b36');
					for (let i = 0; i < 4; i++) K.add(new T.ConeGeometry(0.17, 0.62, 5), i % 2 ? '#e7d23f' : '#2f9a5c', { p: [e * (0.8 + i * 0.11), 3.18 - i * 0.05, 0.95 - i * 0.28], r: [-0.35, 0, -e * 0.25] });
					K.add(SP(0.36, 8, 6), '#cf2438', { p: [e * 1.4, 2.6, -0.2], s: [0.35, 1.2, 0.8], r: [-0.5, 0, -e * 0.35] });
					[0, 1, 2, 3].forEach((i) => K.add(SP(0.13, 6, 5), '#a5ead0', { p: [e * 1.32, 2.15 - (i >> 1) * 0.36, 0.55 - (i % 2) * 0.36], s: [0.5, 1.2, 1] }));
					// yellow whiskers, a mane of blue
					K.add(limb([[e * 0.55, 2.55, 1.75], [e * 1.35, 2.3, 1.1], [e * 1.55, 1.95, 0.1], [e * 1.85, 2.15, -0.7]], (t) => 0.075 * (1.15 - t), 12, 5), '#e8b72f');
					for (let i = 0; i < 9; i++) { const a = -0.5 + i * 0.26; K.add(limb([[e * Math.cos(a) * 1.1, 2.1 + Math.sin(a) * 1.1, -0.5], [e * Math.cos(a) * 1.55, 2.1 + Math.sin(a) * 1.5, -0.85], [e * Math.cos(a) * 1.85, 2.15 + Math.sin(a) * 1.75, -1.5 + (i % 2) * 0.3]], (t) => 0.2 * (1.05 - t), 4, 5), ['#2f7fc4', '#5fb0e0', '#1f5fa0'][i % 3]); }
					for (let i = 0; i < 4; i++) K.add(limb([[e * 1.25, 1.75 - i * 0.35, 0.2], [e * 1.55, 1.7 - i * 0.35, -0.1], [e * 1.75, 1.85 - i * 0.35, -0.5]], (t) => 0.13 * (1.05 - t), 4, 5), i % 2 ? '#8fd9b8' : '#39a878');
				});
				K.add(BX(2.5, 0.16, 0.3), '#86cfae', { p: [0, 0.08, 1.85] });
				// the white crest and its horns
				K.add(SP(1, 14, 9), '#f4f3ef', { p: [0, 3.1, -0.25], s: [1, 0.55, 1.15] });
				[[0.35, 4.75, -1.3], [0.95, 4.25, -1.55], [1.35, 3.6, -1.6]].forEach(([a, b, c], i) => [-1, 1].forEach((e) => K.add(limb([[e * a * 0.7, 3.25 - i * 0.12, -0.3], [e * a * 0.95, 3.3 + (b - 3.3) * 0.5, -0.75], [e * a * 1.2, b, c]], (t) => (0.3 - i * 0.04) * (1.04 - t), 6, 6), '#f4f3ef')));
			});
		}
		// the tiger: orange with black stripes, forelegs stretched out on blue blocks, its tail up by the back bridge
		{
			const Y = '#f2a631', BK = '#2a201c', rx = (t) => 1.08 + 0.2 * Math.sin(t * Math.PI) - 0.15 * t, rz = (t) => 1.1 + 0.22 * Math.sin(t * Math.PI),
				S = hide([[3.1, 2.15, 3.2], [3.25, 2.1, 1.4], [3, 2.05, -0.4], [2.2, 1.95, -2], [1.6, 1.85, -3]], rx, rz);
			K.add(cloth(16, 12, (u, v) => S(v, u * TAU)), Y).add(SP(1, 14, 9), Y, { p: S(1, Math.PI / 2, -1.2), s: [0.95, 1.12, 0.7], r: [0, 0.6, 0] }).add(cloth(6, 10, (u, v) => S(v, -2.25 + u * 1.36, 0.03)), '#f6e6c6');
			for (let i = 0; i < 15; i++) [0, 1].forEach((e) => { const t = 0.06 + i * 0.064, len = 1 + 0.5 * rnd(i + e * 31), a0 = e ? Math.PI / 2 + 0.1 + 0.3 * rnd(i) : Math.PI / 2 - 0.1 - 0.3 * rnd(i + 3); K.add(cloth(7, 1, (u, v) => S(t + Math.sin(u * 5 + i) * 0.013 + (v - 0.5) * 0.034 * Math.sin(Math.PI * (0.1 + 0.9 * u)), a0 + (e ? 1 : -1) * u * len, 0.03)), BK); if (i % 2) K.add(cloth(4, 1, (u, v) => S(t + 0.03 + (v - 0.5) * 0.026 * (1 - u), (e ? Math.PI + 0.5 : -0.5) - (e ? 1 : -1) * u * 0.8, 0.03)), BK); });
			const leg = (l, r, k) => { K.add(limb(l, (t) => r * (1 - 0.28 * t), 8, 8), Y); const c = new T.CatmullRomCurve3(l.map((p) => new T.Vector3(...p))); for (let i = 1; i < 5; i++) { const p = c.getPointAt(i * 0.18), q = c.getTangentAt(i * 0.18); const M4 = K.base.clone(); K.base.multiply(new T.Matrix4().compose(p, new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 0, 1), q), new T.Vector3(1, 1, 1))); K.add(new T.TorusGeometry(r * (1.01 - 0.05 * i), 0.045, 4, 10, Math.PI * 1.3), BK, { r: [0, 0, i] }); K.base.copy(M4); } const e = l[l.length - 1]; K.add(SP(r * 0.85, 9, 6), Y, { p: [e[0], e[1], e[2] + 0.1], s: [1, 0.65, 1.3] }); [-1, 0, 1].forEach((i) => K.add(SP(0.1, 6, 4), '#fbf3e2', { p: [e[0] + i * 0.18, e[1] - 0.05, e[2] + 0.12 + r] })); if (k) K.add(BX(0.75, 0.62, 0.95), '#9fc3da', { p: [e[0], 0.3, e[2] + 0.1] }); };
			leg([[4.05, 1.7, 1.2], [4.5, 1.15, 1.5], [4.72, 0.85, 2.3]], 0.52, 1); leg([[2.15, 1.7, 1.2], [1.7, 1.15, 1.4], [1.45, 0.85, 2.1]], 0.52, 1);
			leg([[1.2, 1.7, -2.4], [0.7, 1.1, -2.1], [0.55, 0.8, -1.5]], 0.6, 1);
			K.add(CY(0.6, 0.9, 1.1, 8), '#b9ab90', { p: [2.2, 0.6, -2], m: 5 });
			{ const l = [[1.35, 2.1, -3.7], [0.95, 1.7, -4.4], [0.8, 2.3, -5], [0.85, 3.3, -5]], c = new T.CatmullRomCurve3(l.map((p) => new T.Vector3(...p))); K.add(limb(l, () => 0.23, 12, 7), Y); for (let i = 1; i < 7; i++) { const a = c.getPointAt(i * 0.13), b = c.getPointAt(i * 0.13 + 0.05); K.add(limb([a.toArray(), a.clone().lerp(b, 0.5).toArray(), b.toArray()], () => 0.25, 2, 7), BK); } K.add(SP(0.25, 8, 6), BK, { p: [0.86, 3.4, -5], s: [1, 1.6, 1] }); }
			put(M, D, 3.25, 0, () => {
				const WH = '#fbf6ec', PK = '#e9a0a6';
				K.add(BX(1.6, 2.2, 0.12), '#1d1418', { p: [0, 1.1, 0.6] }).add(SP(1.45, 20, 14), Y, { p: [0, 2.45, -0.1], s: [1.02, 0.86, 0.95] }).add(new T.TorusGeometry(1.25, 0.24, 7, 20), WH, { p: [0, 1.95, -0.65], s: [1.12, 1.1, 0.9] });
				[-1, 1].forEach((e) => {
					// cheeks, the white muzzle with black dots, fangs
					K.add(SP(0.6, 10, 8), Y, { p: [e * 1.12, 1.3, 0.25], s: [0.6, 2, 1.15] }).add(SP(0.74, 14, 10), WH, { p: [e * 0.55, 2.28, 1.15], s: [1.12, 0.66, 0.95] }).add(SP(0.36, 10, 7), WH, { p: [e * 1.15, 1.72, 1.1], s: [0.7, 1.3, 1] });
					K.add(limb([[e * 1.05, 1.7, 1.25], [e * 0.98, 0.9, 1.1], [e * 1.02, 0.2, 1.45]], () => 0.2, 8, 7), WH).add(limb([[e * 0.88, 1.85, 1.2], [e * 0.82, 0.9, 1.05], [e * 0.86, 0.2, 1.4]], () => 0.13, 8, 6), PK);
					K.add(new T.ConeGeometry(0.15, 0.75, 7), WH, { p: [e * 0.78, 1.62, 1.5], r: [Math.PI, 0, 0] }).add(new T.ConeGeometry(0.12, 0.5, 6), WH, { p: [e * 0.72, 0.42, 1.5] });
					for (let i = 0; i < 9; i++) { const a = 0.35 + (i % 3) * 0.4, b = -0.2 + Math.floor(i / 3) * 0.32; K.add(SP(0.032, 4, 3), BK, { p: [e * (0.55 + 0.83 * Math.sin(a) * Math.cos(b)), 2.28 + 0.49 * Math.sin(b), 1.15 + 0.71 * Math.cos(a) * Math.cos(b)] }); }
					K.add(SP(0.24, 9, 6), BK, { p: [e * 0.27, 2.78, 1.72], s: [1, 1, 0.6] });
					// eyes, ears, whiskers
					K.add(SP(0.33, 12, 8), WH, { p: [e * 0.78, 3.02, 0.72], s: [1.1, 0.8, 0.7] }).add(SP(0.17, 9, 6), '#4fb0b8', { p: [e * 0.82, 3.03, 0.89] }).add(SP(0.09, 7, 5), '#15131a', { p: [e * 0.84, 3.04, 1] }).add(limb([[e * 0.45, 2.95, 1.05], [e * 0.8, 3.32, 0.8], [e * 1.2, 3.05, 0.5]], (t) => 0.05 + 0.05 * Math.sin(t * Math.PI), 6, 5), BK);
					K.add(SP(0.42, 10, 7), Y, { p: [e * 1.15, 3.6, -0.25], s: [0.85, 1.1, 0.4], r: [0, 0, -e * 0.35] }).add(SP(0.27, 8, 6), '#f7ead0', { p: [e * 1.15, 3.58, -0.12], s: [0.85, 1.1, 0.35], r: [0, 0, -e * 0.35] }).add(limb([[e * 0.85, 3.8, -0.22], [e * 1.25, 4.05, -0.22], [e * 1.55, 3.55, -0.22]], () => 0.05, 5, 4), BK);
					for (let i = 0; i < 4; i++) K.add(limb([[e * 1.15, 2.35 - i * 0.12, 1.35], [e * 1.7, 2.5 - i * 0.16, 1.4], [e * 2.25, 2.55 - i * 0.24, 1.25]], () => 0.014, 3, 3), WH);
					// stripes of the brow and the cheeks
					const E = (a, b) => [e * 1.5 * Math.sin(a) * Math.cos(b), 2.45 + 1.27 * Math.sin(b), -0.1 + 1.4 * Math.cos(a) * Math.cos(b)];
					[[0.12, 0.75, 0.3, 1.05], [0.15, 0.95, 0.6, 1.2], [1.25, 0.35, 1.05, 0.7], [1.35, 0.1, 1.6, 0.5], [1.4, -0.25, 1.75, 0.05], [1.45, -0.55, 1.85, -0.3]].forEach(([a, b, c, f]) => K.add(limb([E(a, b), E((a + c) / 2 + 0.05, (b + f) / 2), E(c, f)], (t) => 0.02 + 0.06 * Math.sin(t * Math.PI), 6, 5), BK));
				});
				K.add(SP(0.62, 12, 8), '#ef8434', { p: [0, 2.86, 1.18], s: [0.85, 0.6, 0.95] }).add(BX(0.62, 0.16, 0.12), WH, { p: [0, 1.86, 1.62] }).add(limb([[-0.95, 1.86, 1.4], [0, 2, 1.65], [0.95, 1.86, 1.4]], () => 0.08, 8, 5), PK);
				K.add(BX(2.2, 0.2, 0.42), Y, { p: [0, 0.1, 1.5] }).add(BX(2.22, 0.07, 0.44), BK, { p: [0, 0.22, 1.5] }).add(BX(1.5, 0.05, 0.5), '#c9372f', { p: [0, 0.05, 1.1] });
			});
		}
		done();
		const S = (w, d, lo, hi, a, b, r = 0) => solids.box(x + a * Math.cos(ry) + b * Math.sin(ry), z - a * Math.sin(ry) + b * Math.cos(ry), ry + r, w, d, y + lo, y + hi),
			C = (a, b, r, lo, hi) => solids.round(x + a * Math.cos(ry) + b * Math.sin(ry), z - a * Math.sin(ry) + b * Math.cos(ry), r, y + lo, y + hi);
		solids.outline(shore, x, z, ry, y - 6, y + 0.2);
		[-1, 1].forEach((s) => {
			S(8.5, 3, 0, 7, s * TX, TZ); S(3, 8.5, 0, 7, s * TX, TZ); C(s * TX, TZ, 3.75, 0, 6.1); C(s * TX, TZ, 3.4, 5, 16.2); C(s * TX, TZ, 1.6, 16, 17.2); C(s * TX, TZ, 0.6, 17, 20);
			C(s * M, PZ, 1.75, 0, D + 0.02);
			S(3.2, 5, 0, s < 0 ? 4.6 : 4.4, s * 3.1, 2.3); S(3, 2.4, 0, 3.9, s * 2.9, -1.2); S(2.4, 2.2, 0, 3.4, s * 1.6, -3.1); S(1.4, 2.4, 0, 3.6, s * 0.85, -4.9);
			S(1.6, 1.8, 0, 2, s * 4.4, 2); S(3.2, 3.4, 0, 4.2, s * 3.1, 3.55); S(2.8, 2.6, 4, s < 0 ? 5.4 : 4.7, s * 3.1, 3);
		});
		S(1.2, 3, 4, 5.6, -3.1, 0.6); S(1.6, 3, 0, 2.2, 0.9, -1.8); S(1.4, 1.8, 0, 1.9, 1.6, 1.7); S(1, 3, 0, 3.3, 0, -3.6); S(0.9, 1.4, 0, D + 0.7, 1.5, 6.5);
		S(4.4, 1.2, 0, 1.7, 0, -6.2);
		[[trunk, 4], [spur, 1]].forEach(([l, n]) => { for (let i = 0; i < n; i++) { const [a, b] = [l[i], l[i + 1]]; S(Math.hypot(b[0] - a[0], b[1] - a[1]), HW * 2, 0, D + 0.02, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, -Math.atan2(b[1] - a[1], b[0] - a[0])); } });
		walls.forEach(([a, b]) => S(Math.hypot(b[0] - a[0], b[1] - a[1]) + 0.1, 0.18, 0, D + 0.7, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, -Math.atan2(b[1] - a[1], b[0] - a[0])));
	};

	/**
	 * Eluanbi Lighthouse in its fort: the white iron tower near the back wall, the keepers' house with its arcades at the front
	 * left, service rooms on the right, a white wall with loopholes on a slope of red brick, and the bridge to the gate.
	 */
	const lighthouse = (x, z, ry = 0) => {
		const y = at(x, z) - 0.05,
			W = 8.2, D = 7.8, H = 1.6, GY = '#8d99a3', TX = 0, TZ = -4.1;
		O(x, y, z, ry);
		// the lawn inside is level, though the hill drops away at the front left
		K.add(BX(W * 2 - 0.1, 10, D * 2 - 0.1), '#93b45c', { p: [0, -4.98, 0] });
		// ---- the wall: white, with loopholes, brick below it outside where the ditch was
		const run = (a, b, c, d) => {
			const L = Math.hypot(c - a, d - b), r = -Math.atan2(d - b, c - a);
			put((a + c) / 2, 0, (b + d) / 2, r, () => {
				K.add(BX(L, H + 2.6, 0.42), WHITE, { p: [0, H / 2 - 1.3, 0], m: 10 }).add(BX(L + 0.1, 0.12, 0.52), '#eceae2', { p: [0, H, 0] });
				const n = Math.max(1, Math.round(L / 2.1));
				for (let i = 0; i < n; i++) K.add(BX(0.1, 0.26, 0.48), '#4b4a4c', { p: [((i + 0.5) / n - 0.5) * L, 1.15, 0] });
				// the outward side is +z here: brick sloping out and down
				K.add(cloth(1, 1, (u, v) => [(u - 0.5) * (L + 0.4 + v * 1.6), 0.62 - v * 10, 0.24 + v * 1.6], L * 1.4, 14), '#b5583b', { m: 10 });
			});
		};
		run(W, -D, 1.7, -D); run(0.6, -D, -W, -D); run(-W, -D, -W, D); run(-W, D, -1.35, D); run(1.35, D, W, D); run(W, D, W, -D);
		// the iron gate in the back wall
		[0.6, 1.7].forEach((a) => K.add(BX(0.34, 2.3, 0.55), WHITE, { p: [a, 1.1, -D] })); for (let i = 0; i < 6; i++) K.add(BX(0.05, 1.8, 0.05), '#c9cdd0', { p: [0.82 + i * 0.13, 0.95, -D] });
		// the way in at the front: two tall pillars with their boards, a short bridge with stone parapets
		[-1, 1].forEach((s) => {
			K.add(BX(0.62, 3, 0.62), WHITE, { p: [s * 1.35, 1.5, D] }).add(BX(0.76, 0.12, 0.76), '#eceae2', { p: [s * 1.35, 3.02, D] });
			K.add(BX(0.42, 0.95, 0.06), s > 0 ? '#3a2a1e' : '#6d6470', { p: [s * 1.35, 1.95, D + 0.33] });
			K.add(BX(0.3, 0.16, 2.6), '#a29b8d', { p: [s * 1.45, 0.72, D + 1.7], m: 1 }).add(BX(0.18, 0.12, 2.6), '#a29b8d', { p: [s * 1.45, 0.1, D + 1.7] });
			for (let i = 0; i < 8; i++) K.add(BX(0.13, 0.6, 0.12), '#a29b8d', { p: [s * 1.45, 0.4, D + 0.6 + i * 0.31] });
			K.add(BX(0.46, 1, 0.46), '#a29b8d', { p: [s * 1.45, 0.45, D + 3], m: 1 });
		});
		K.add(BX(2.6, 1.6, 3.2), '#8f8a80', { p: [0, -0.74, D + 1.6] });
		// paths and the round terrace of the tower
		K.add(BX(1.7, 0.1, D - TZ - 2.6), '#b8b0a2', { p: [0, 0.06, (D + TZ + 2.6) / 2], m: 14 }).add(BX(0.8, 0.12, D - TZ - 2.7), '#d8c9a4', { p: [0, 0.07, (D + TZ + 2.7) / 2], m: 14 }).add(BX(7, 0.1, 0.7), '#b8b0a2', { p: [4, 0.055, -0.2] });
		K.add(CY(2.9, 2.95, 0.36, 40), '#b8b3a7', { p: [TX, 0.05, TZ] }).add(BX(2, 0.16, 0.6), '#aaa598', { p: [0, 0.08, TZ + 2.95] });
		// ---- the tower: riveted plates drawing in, a gallery on brackets, the lantern
		put(TX, 0.2, TZ, 0, () => {
			const R = (h) => mix(1.72, 1.3, Math.min(1, h / 9.6)) + 0.12 * Math.max(0, 1 - h / 0.35);
			K.add(LA([...Array(9)].map((_, i) => [R(i * 1.2), i * 1.2]), 40), WHITE);
			[1.5, 3.1, 4.7, 6.3, 7.9].forEach((h, k) => { K.add(CY(R(h) + 0.016, R(h) + 0.016, 0.035, 40, true), '#dcdad3', { p: [0, h, 0] }); for (let i = 0; i < 12; i++) { const a = ((i + (k % 2) / 2) / 12) * TAU; K.add(BX(0.025, 1.6, 0.02), '#dcdad3', { p: [Math.sin(a) * (R(h - 0.8) + 0.004), h - 0.8, Math.cos(a) * (R(h - 0.8) + 0.004)], r: [0, a, 0] }); } });
			K.add(LA([[1.3, 0], [1.42, 0.08], [1.42, 0.2], [1.3, 0.3], [1.3, 1.05]], 40), WHITE, { p: [0, 9.3, 0] });
			// brackets, the overhanging floor, the drum with its little round ports
			for (let i = 0; i < 16; i++) { const a = ((i + 0.5) / 16) * TAU; put(0, 0, 0, a, () => K.add(slab((p) => { p.moveTo(1.28, 9.55).lineTo(1.42, 9.55); p.quadraticCurveTo(1.5, 10.2, 2.16, 10.42); p.lineTo(2.16, 10.55).lineTo(1.28, 10.55).lineTo(1.28, 9.55); }, [], 0.07), '#efede6')); }
			K.add(CY(2.24, 2.2, 0.1, 40), '#d9d5c8', { p: [0, 10.52, 0] }).add(LA([[2.24, 0], [2.3, 0.06], [2.24, 0.14], [2.24, 1.32], [2.3, 1.4], [2.2, 1.48], [1.5, 1.72], [1.46, 1.78], [1.46, 2.25], [1.52, 2.32], [1.4, 2.38], [0.98, 2.4]], 40), WHITE, { p: [0, 10.55, 0] });
			for (let i = 0; i < 16; i++) { const a = (i / 16) * TAU; K.add(new T.TorusGeometry(0.075, 0.025, 4, 8), '#bdbab0', { p: [Math.sin(a) * 2.25, 11.55, Math.cos(a) * 2.25], r: [0, a, 0] }); }
			for (let i = 0; i < 14; i++) { const a = (i / 14) * TAU; K.add(CY(0.022, 0.022, 0.75, 4), '#33343a', { p: [Math.sin(a) * 1.46, 13.2, Math.cos(a) * 1.46] }); }
			[13.25, 13.57].forEach((h) => K.add(new T.TorusGeometry(1.46, 0.028, 4, 32), '#33343a', { p: [0, h, 0], r: [Math.PI / 2, 0, 0] }));
			K.add(CY(0.92, 0.95, 0.6, 24), WHITE, { p: [0, 13.2, 0] }).add(CY(0.84, 0.88, 1.15, 24), '#cfe4e4', { p: [0, 14.05, 0], m: 4 }).add(CY(0.42, 0.42, 1, 12), '#ffe9a8', { p: [0, 14, 0], m: 6 });
			// the crossed bars of the lantern
			for (let i = 0; i < 12; i++) [-1, 1].forEach((e) => { const p = [...Array(5)].map((_, j) => { const a = ((i + e * j * 0.27) / 12) * TAU; return [Math.sin(a) * (0.9 - j * 0.01), 13.48 + j * 0.29, Math.cos(a) * (0.9 - j * 0.01)]; }); K.add(TUBE(p, 0.022, 5, 4), '#f1f1ec'); });
			K.add(LA([[1, 0], [1.02, 0.08], [0.94, 0.16], [0.6, 0.36], [0.22, 0.46], [0.2, 0.62], [0.08, 0.7], [0, 0.72]], 28), '#2f3036', { p: [0, 14.62, 0] }).add(new T.TorusGeometry(0.92, 0.02, 4, 24), '#33343a', { p: [0, 14.98, 0], r: [Math.PI / 2, 0, 0] });
			for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU; K.add(CY(0.015, 0.015, 0.3, 4), '#33343a', { p: [Math.sin(a) * 0.92, 14.83, Math.cos(a) * 0.92] }); }
			// the weather vane
			K.add(CY(0.025, 0.03, 1, 5), '#2f3036', { p: [0, 15.75, 0] }).add(BX(0.62, 0.035, 0.035), '#2f3036', { p: [0, 15.75, 0] }).add(BX(0.035, 0.035, 0.62), '#2f3036', { p: [0, 15.75, 0] }).add(BX(0.62, 0.05, 0.03), '#2f3036', { p: [0, 16.08, 0], r: [0, 0.6, 0.15] }).add(new T.ConeGeometry(0.1, 0.26, 4), '#2f3036', { p: [0.24, 16.13, -0.17], r: [0, 0.6, -Math.PI / 2] });
			[-0.31, 0.31].forEach((a) => K.add(BX(0.12, 0.16, 0.03), '#2f3036', { p: [a, 15.87, 0] }).add(BX(0.03, 0.16, 0.12), '#2f3036', { p: [0, 15.87, a] }));
			// four small windows up each quarter, turning as the stair does
			const pane = (h, a) => { const r = R(h) + 0.01; put(0, 0, 0, a, () => K.add(BX(0.42, 0.5, 0.08), '#dcd9cf', { p: [0, h, r] }).add(BX(0.3, 0.38, 0.1), '#4c5560', { p: [0, h, r] }).add(BX(0.03, 0.38, 0.12), WHITE, { p: [0, h, r] }).add(BX(0.3, 0.03, 0.12), WHITE, { p: [0, h, r] })); };
			for (let q = 0; q < 4; q++) { const a = (q * Math.PI) / 2; pane(8.7, a); pane(6.6, a); pane(4, a + Math.PI / 4); pane(8.4, a + Math.PI / 4); }
			// the door between pilasters under a pediment, facing the gate
			K.add(BX(1.5, 2.3, 0.5), WHITE, { p: [0, 1.15, 1.62] }).add(BX(0.92, 1.95, 0.1), '#8695a5', { p: [0, 0.98, 1.86] }).add(BX(0.03, 1.95, 0.12), '#5d6b78', { p: [0, 0.98, 1.87] });
			[-0.62, 0.62].forEach((a) => K.add(BX(0.24, 2.1, 0.2), WHITE, { p: [a, 1.05, 1.92] }).add(BX(0.3, 0.14, 0.26), '#eceae2', { p: [a, 2.05, 1.92] }).add(BX(0.3, 0.2, 0.26), '#eceae2', { p: [a, 0.1, 1.92] }));
			K.add(BX(1.66, 0.2, 0.6), '#eceae2', { p: [0, 2.24, 1.76] }).add(slab((p) => p.moveTo(-0.9, 0).lineTo(0.9, 0).lineTo(0, 0.44).lineTo(-0.9, 0), [], 0.66), WHITE, { p: [0, 2.33, 1.76] }).add(slab((p) => p.moveTo(-0.62, 0.07).lineTo(0.62, 0.07).lineTo(0, 0.36).lineTo(-0.62, 0.07), [], 0.02), '#dcdad3', { p: [0, 2.33, 2.1] });
		});
		// ---- the keepers' house, front left: seven arches to the south, four and a window to the west
		put(-4.75, 0, 4.7, 0, () => {
			const w = 5.6, d = 4.3, h = 3.35;
			K.add(BX(w - 1.1, h, d - 1.1), '#e9e6dc', { p: [0.2, h / 2, -0.2] }).add(BX(w, 0.24, d), '#cfcabd', { p: [0, 0.12, 0] });
			const side = (len, off, r, holes) => put(0, 0, 0, r, () => {
				K.add(slab(rect(-len / 2, 0.1, len / 2, h), holes.map((a) => arch(a, 0.56, 0.24, 2.15)), 0.2), WHITE, { p: [0, 0, off - 0.1], m: 1 });
				holes.forEach((a) => K.add(BX(0.56, 0.05, 0.05), GY, { p: [a, 1.05, off - 0.12] }).add(BX(0.56, 0.04, 0.04), GY, { p: [a, 0.4, off - 0.12] }).add(BX(0.03, 0.5, 0.03), GY, { p: [a - 0.14, 0.58, off - 0.12] }).add(BX(0.03, 0.5, 0.03), GY, { p: [a + 0.14, 0.58, off - 0.12] }));
			});
			side(w, d / 2, 0, [...Array(7)].map((_, i) => (i - 3) * 0.75));
			side(d, w / 2, -Math.PI / 2, [-0.85, -0.1, 0.65, 1.4]);
			K.add(BX(0.06, 0.6, 0.42), '#57636d', { p: [-w / 2 - 0.02, 1.7, -1.6] });
			// towards the path and the lawn: plain walls with grey shutters, one arch by the corner
			put(0, 0, 0, Math.PI / 2, () => { K.add(slab(rect(-d / 2, 0.1, d / 2, h), [arch(-1.55, 0.6, 0.24, 2.1)], 0.2), WHITE, { p: [0, 0, w / 2 - 0.1], m: 1 }); [-0.3, 1.1].forEach((a) => K.add(BX(0.75, 1.15, 0.06), GY, { p: [a, 1.55, w / 2 + 0.02], m: 9 }).add(BX(0.95, 0.1, 0.12), WHITE, { p: [a, 0.92, w / 2 + 0.03] })); });
			put(0, 0, 0, Math.PI, () => { K.add(BX(w, h - 0.1, 0.2), WHITE, { p: [0, h / 2, d / 2 - 0.1], m: 1 }); [-1.9, 0.9, 2].forEach((a) => K.add(BX(0.75, 1.15, 0.06), GY, { p: [a, 1.55, d / 2 + 0.02], m: 9 })); K.add(BX(0.8, 2, 0.06), GY, { p: [-0.5, 1.1, d / 2 + 0.02], m: 7 }); });
			K.add(BX(w + 0.5, 0.22, d + 0.5), WHITE, { p: [0, h + 0.1, 0] }).add(BX(w + 0.3, 0.12, d + 0.3), '#d5d3cb', { p: [0, h + 0.25, 0], m: 14 });
			[[-2.8, 0.95], [-2.8, -0.5], [-1.2, 2.17], [1.2, 2.17]].forEach(([a, b]) => K.add(CY(0.04, 0.04, h, 5), '#6f7b86', { p: [a - (b < 2 ? 0.06 : 0), h / 2, b + (b > 2 ? 0.05 : 0)] }));
			K.add(CY(0.16, 0.18, 0.4, 8), '#3f4248', { p: [-1.3, h + 0.5, -0.8] }).add(BX(0.24, 0.4, 0.24), WHITE, { p: [1.9, h + 0.45, -1.2] });
		});
		// ---- the low rooms on the right, flat roofs with wide eaves
		const hut = (a, b, w, d, h, turn, doors, panes) => put(a, 0, b, turn, () => {
			K.add(BX(w, h, d), WHITE, { p: [0, h / 2, 0], m: 1 }).add(BX(w + 0.36, 0.2, d + 0.36), '#f1efe8', { p: [0, h + 0.02, 0] }).add(BX(w + 0.2, 0.1, d + 0.2), '#d5d3cb', { p: [0, h + 0.14, 0] });
			doors.forEach((q) => K.add(BX(0.75, 1.9, 0.06), GY, { p: [q, 1, d / 2 + 0.02], m: 7 }).add(BX(0.95, 0.08, 0.3), WHITE, { p: [q, 2.05, d / 2 + 0.1] }));
			panes.forEach((q) => K.add(BX(0.7, 0.85, 0.06), '#5f6d78', { p: [q, 1.45, d / 2 + 0.02], m: 9 }).add(BX(0.9, 0.08, 0.14), WHITE, { p: [q, 0.98, d / 2 + 0.05] }));
			panes.forEach((q) => K.add(BX(0.6, 0.6, 0.06), '#5f6d78', { p: [q, 1.6, -d / 2 - 0.02] }));
		});
		hut(5.9, -4.4, 5.4, 3, 2.5, -Math.PI / 2, [-1.6, 1], [-0.4, 2.1]);
		hut(5.3, 1.7, 2.9, 2.4, 2.4, -Math.PI / 2, [0.6], [-0.6]);
		hut(4.9, 5.3, 3.4, 2.5, 2.5, 0, [-0.9], [0.4, 1.2]);
		K.add(BX(1.1, 1.3, 0.12), '#f4f2ec', { p: [6, 0.75, -0.3], m: 12 });
		// two flagpoles behind the office by the gate
		[[3.4, 6.7, 5.4], [5.6, 6.7, 4.8]].forEach(([a, b, h], i) => { K.add(CY(0.035, 0.045, h, 6), '#e9e9e6', { p: [a, h / 2, b] }).add(cloth(5, 1, (u, v) => [a + 0.04 + u * 0.85, h - 0.1 - v * 0.56 - u * 0.12, b + 0.07 * Math.sin(u * 5)]), i ? '#eef2f4' : '#d8232f'); if (!i) K.add(BX(0.42, 0.3, 0.03), '#1d3f94', { p: [a + 0.25, h - 0.27, b + 0.04] }).add(CY(0.075, 0.075, 0.05, 10), '#ffffff', { p: [a + 0.25, h - 0.27, b + 0.045], r: [Math.PI / 2, 0, 0] }); });
		// ---- the two-storey lookout at the back left corner, a small block halfway along that wall
		K.add(BX(2.1, 3.4, 2), WHITE, { p: [-W + 0.5, 1.7, -D + 0.5], m: 1 }).add(BX(2.35, 0.16, 2.25), '#eceae2', { p: [-W + 0.5, 3.42, -D + 0.5] });
		[1, 2.5].forEach((h) => { [-0.45, 0.45].forEach((a) => K.add(BX(0.28, 0.32, 0.05), '#4b4a4c', { p: [-W + 0.5 + a, h, -D - 0.52] }).add(BX(0.05, 0.32, 0.28), '#4b4a4c', { p: [-W - 0.57, h, -D + 0.5 + a] })); K.add(BX(0.6, h < 2 ? 1.6 : 0.9, 0.06), GY, { p: [-W + 0.7, h, -D + 1.52] }); });
		K.add(BX(1.3, 2.3, 1.9), WHITE, { p: [-W + 0.4, 1.15, 0.6], m: 1 }).add(BX(1.5, 0.12, 2.1), '#eceae2', { p: [-W + 0.4, 2.35, 0.6] }).add(BX(0.05, 0.3, 0.3), '#4b4a4c', { p: [-W - 0.27, 1.5, 0.6] });
		// clipped trees on the lawn, cycads outside
		[[-3.1, -3.9], [3, -6.4], [-4.6, -1.2]].forEach(([a, b]) => K.add(CY(0.05, 0.08, 0.9, 5), '#6d4a36', { p: [a, 0.45, b] }).add(new T.IcosahedronGeometry(0.55, 1), '#4d7f3f', { p: [a, 1.05, b], s: [1.2, 0.45, 1.2] }));
		done();
		const S = (w, d, lo, hi, a, b) => solids.box(x, z, ry, w, d, y + lo, y + hi, a, b), C = (r, lo, hi) => solids.round(x + TX * Math.cos(ry) + TZ * Math.sin(ry), z - TX * Math.sin(ry) + TZ * Math.cos(ry), r, y + lo, y + hi);
		S(W * 2 + 1, D * 2 + 1, -10, 0.02, 0, 0); S(W + 0.2, 0.55, -10, H + 0.06, -W / 2 + 0.5, -D); S(W - 1.4, 0.55, -10, H + 0.06, W / 2 + 0.7, -D); S(1.3, 0.6, 0, 2.2, 1.1, -D);
		[-1, 1].forEach((s) => { S(0.55, D * 2 + 0.4, -10, H + 0.06, s * W, 0); S(W - 1.1, 0.55, -10, H + 0.06, s * (W / 2 + 0.65), D); S(0.78, 0.78, -1, 3.1, s * 1.35, D); S(0.46, 2.9, -1, 0.95, s * 1.45, D + 1.75); });
		C(1.95, -1, 3); C(1.75, 2, 10.6); C(2.32, 10, 12.2); C(1.52, 12, 13.7); C(1.05, 13, 15.5); C(0.35, 15, 16.3);
		{ const c = Math.cos(ry), s = Math.sin(ry), b = TZ + 1.9; solids.box(x + b * s, z + b * c, ry, 1.8, 0.8, y - 1, y + 3); }
		S(6, 4.7, -1, 3.7, -4.75, 4.7); S(3.3, 5.7, -1, 2.75, 5.9, -4.4); S(2.7, 3.2, -1, 2.65, 5.3, 1.7); S(3.7, 2.8, -1, 2.75, 4.9, 5.3); S(1.1, 0.3, 0, 1.4, 6, -0.3);
		S(2.3, 2.2, -2, 3.55, -W + 0.5, -D + 0.5); S(1.5, 2.1, -2, 2.45, -W + 0.4, 0.6);
		[[-3.1, -3.9, 0.55, 1.3], [3, -6.4, 0.55, 1.3], [-4.6, -1.2, 0.55, 1.3], [3.4, 6.7, 0.08, 5.4], [5.6, 6.7, 0.08, 4.8]].forEach(([a, b, r, h]) => solids.round(x + a * Math.cos(ry) + b * Math.sin(ry), z - a * Math.sin(ry) + b * Math.cos(ry), r, y - 1, y + h));
		// gaps too narrow to stand in, between the houses and the wall and from one house to the next
		[[1, 4.7, -7.9, 4.7], [6, 1, -4.75, 7.3], [1.5, 0.9, -7.8, 2], [1, 5.7, 7.7, -4.4], [3.3, 0.8, 5.9, -7.4], [3.7, 1, 4.9, 7.1], [2.7, 0.9, 5.3, 3.6, 2.65], [1.1, 0.5, 6, -0.05]].forEach(([w, d, a, b, h = H]) => S(w, d, -2, h, a, b));
	};
	return { cks, gate, theater, grandHotel, longshan, jiufen, opera, pagodas, lighthouse };
}
