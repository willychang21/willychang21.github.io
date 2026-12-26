// More of Taiwan: buildings anyone there would know, modelled from photographs.
import * as T from 'three';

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
