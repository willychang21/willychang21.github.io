// More of the University of Illinois: buildings around the Quad and the south end of campus.
import * as T from 'three';
import { masonry } from './taiwan.js';

/** Shapes that the old buildings of the campus share: tiled roofs with hips, stone arches, windows. */
export function gables(K, B) {
	const { BX, CY } = B;
	/** A flat piece with 3 or 4 corners, seen from the side where they run anticlockwise; its pattern is laid along the first edge. */
	const flat = (P, c, o = {}) => {
		const A = P.map((p) => new T.Vector3(...p)),
			u = A[1].clone().sub(A[0]).normalize(),
			n = u.clone().cross(A[A.length - 1].clone().sub(A[0])).normalize(),
			v = n.clone().cross(u),
			pos = [],
			nor = [],
			uv = [];
		(A.length > 3 ? [0, 1, 2, 0, 2, 3] : [0, 1, 2]).forEach((i) => {
			pos.push(...A[i]);
			nor.push(...n);
			uv.push(A[i].clone().sub(A[0]).dot(u), A[i].clone().sub(A[0]).dot(v));
		});
		const g = new T.BufferGeometry();
		g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
		g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3));
		g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
		K.add(g, c, o);
	};
	/** A round bar from a to b. */
	const bar = (a, b, r, c, n = 5, o = {}) => {
		const p = new T.Vector3(...a),
			q = new T.Vector3(...b),
			d = q.clone().sub(p),
			g = CY(r, r, d.length(), n);
		g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize()));
		K.add(g, c, { p: p.add(q).multiplyScalar(0.5).toArray(), ...o });
	};
	/**
	 * A roof over x0..x1 × z0..z1 with its eaves at y and its ridge h higher, along x, or along z if `turn`.
	 * `lo` and `hi` say how far the ridge stops short of each end: 0 is a gable (left open).
	 */
	const roof = (x0, x1, z0, z1, y, h, c, { turn = 0, lo = null, hi = null, ridge = c } = {}) => {
		const [a0, a1, b0, b1] = turn ? [z0, z1, x0, x1] : [x0, x1, z0, z1],
			mid = (b0 + b1) / 2,
			e0 = a0 + (lo ?? (b1 - b0) / 2),
			e1 = a1 - (hi ?? (b1 - b0) / 2),
			P = (a, q, b) => (turn ? [b, q, a] : [a, q, b]),
			put = (...L) => flat(turn ? [L[1], L[0], ...L.slice(2).reverse()] : L, c, { m: 3 });
		put(P(a0, y, b1), P(a1, y, b1), P(e1, y + h, mid), P(e0, y + h, mid));
		put(P(a1, y, b0), P(a0, y, b0), P(e0, y + h, mid), P(e1, y + h, mid));
		if (e0 > a0) put(P(a0, y, b0), P(a0, y, b1), P(e0, y + h, mid));
		if (e1 < a1) put(P(a1, y, b1), P(a1, y, b0), P(e1, y + h, mid));
		bar(P(e0, y + h, mid), P(e1, y + h, mid), 0.1, ridge);
		if (e0 > a0) [b0, b1].forEach((b) => bar(P(a0, y, b), P(e0, y + h, mid), 0.07, ridge));
		if (e1 < a1) [b0, b1].forEach((b) => bar(P(a1, y, b), P(e1, y + h, mid), 0.07, ridge));
	};
	/** Half a ring standing on its ends, r0 inside and r1 outside, t thick. */
	const hoop = (r0, r1, t, n = 9) => {
		const s = new T.Shape();
		s.moveTo(r1, 0);
		s.absarc(0, 0, r1, 0, Math.PI, false);
		s.lineTo(-r0, 0);
		s.absarc(0, 0, r0, Math.PI, 0, true);
		s.lineTo(r1, 0);
		return new T.ExtrudeGeometry(s, { depth: t, bevelEnabled: false, curveSegments: n }).translate(0, 0, -t / 2);
	};
	/** The solid of a roof: three layers, each as wide as the roof at its foot. */
	const solidRoof = (box, x0, x1, z0, z1, y, h, { turn = 0, lo = null, hi = null } = {}) => {
		const half = (turn ? x1 - x0 : z1 - z0) / 2;
		for (let i = 0; i < 3; i++) {
			const t = i / 3,
				a = (lo ?? half) * t,
				b = (hi ?? half) * t,
				s = half * t;
			if (turn) box(x0 + s, x1 - s, z0 + a, z1 - b, y + h * t - 0.3, y + h * (t + 1 / 3) + 0.1);
			else box(x0 + a, x1 - b, z0 + s, z1 - s, y + h * t - 0.3, y + h * (t + 1 / 3) + 0.1);
		}
	};
	/** A sash window with small panes, w × h, centred on (x, y) in the wall at z = 0. */
	const sash = (x, y, w, h, c, { m = 1, n = 2, glass = '#4a6474', d = 0 } = {}) => {
		K.add(BX(w + 0.2, h + 0.2, 0.1), c, { p: [x, y, 0.03 + d] })
			.add(new T.PlaneGeometry(w, h), glass, { p: [x, y, 0.1 + d], m: 4 })
			.add(BX(w + 0.36, 0.1, 0.2), c, { p: [x, y - h / 2 - 0.12, 0.09 + d] });
		for (let i = 1; i <= m; i++) K.add(new T.PlaneGeometry(0.05, h), c, { p: [x + (i / (m + 1) - 0.5) * w, y, 0.12 + d] });
		for (let i = 1; i <= n; i++) K.add(new T.PlaneGeometry(w, 0.05), c, { p: [x, y + (i / (n + 1) - 0.5) * h, 0.12 + d] });
	};
	return { flat, bar, roof, hoop, solidRoof, sash };
}

export function campus(K, at, B, solids, sign) {
	const { BX, CY, SP, LA, TUBE, O } = B,
		{ flat, bar, roof, hoop, solidRoof, sash } = gables(K, B),
		{ put, cloth, slab, rect, arch, mix } = masonry(K, B),
		TAU = Math.PI * 2,
		BRICK = '#a9543d',
		TRIM = '#f3ecdc';
	const done = () => K.base.identity();

	/**
	 * The Illini Union, after photographs of both fronts and from the air: two long Georgian ranges of brick with
	 * dormers, chimneys and a white cupola each, joined by a low hall. The front (+z) is the south side on the
	 * Quad: a wing at its left end, three bow windows under a long balcony, a terrace. The north side has two
	 * wings and a white porch on pairs of columns.
	 */
	const union = (x, z, ry) => {
		const y = at(x, z) - 0.1,
			BRK = '#a55b47',
			ROOF = '#6a5248',
			WHITE = '#f6f3ea',
			STONE = '#d9cdb8',
			GL = '#46606e',
			E = 7.8,
			box = (x0, x1, z0, z1, lo, hi) => solids.box(x, z, ry, x1 - x0, z1 - z0, y + lo, y + hi, (x0 + x1) / 2, (z0 + z1) / 2),
			block = (x0, x1, z0, z1, y0, y1, c = BRK, m = 10) => K.add(BX(x1 - x0, y1 - y0, z1 - z0), c, { p: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], m }),
			/** Three storeys of windows at `q`; the ground floor can be left to something else. */
			bay = (q, { ground = 1, upper = 1 } = {}) => {
				if (ground) { sash(q, 1.95, 0.84, 1.9, WHITE, { m: 2, n: 3, glass: GL }); K.add(BX(0.24, 0.3, 0.12), STONE, { p: [q, 3.2, 0.05] }); }
				if (upper) sash(q, 4.85, 0.8, 1.55, WHITE, { m: 2, n: 3, glass: GL });
				sash(q, 6.75, 0.78, 1, WHITE, { m: 2, n: 1, glass: GL });
			},
			/** Fan-headed double doors in a white frame. */
			fan = (q, y0 = 0.5) => {
				K.add(BX(1.24, 1.9, 0.12), WHITE, { p: [q, y0 + 0.95, 0.02] }).add(hoop(0.5, 0.74, 0.14, 9), WHITE, { p: [q, y0 + 1.9, 0.03] }).add(new T.CircleGeometry(0.52, 12, 0, Math.PI), GL, { p: [q, y0 + 1.9, 0.05], m: 4 }).add(BX(1.2, 0.1, 0.16), WHITE, { p: [q, y0 + 1.9, 0.04] });
				for (let i = 1; i < 6; i++) bar([q, y0 + 1.9, 0.08], [q + Math.cos((i * Math.PI) / 6) * 0.52, y0 + 1.9 + Math.sin((i * Math.PI) / 6) * 0.52, 0.08], 0.016, WHITE, 3);
				[-0.26, 0.26].forEach((e) => { K.add(BX(0.36, 1.1, 0.04), GL, { p: [q + e, y0 + 1.2, 0.09], m: 4 }); [0.85, 1.2, 1.55].forEach((h) => K.add(BX(0.36, 0.03, 0.03), WHITE, { p: [q + e, y0 + h, 0.12] })); K.add(BX(0.03, 1.1, 0.03), WHITE, { p: [q + e, y0 + 1.2, 0.12] }); });
			},
			/** Belts and the white cornice with its brackets along a wall w wide. */
			trim = (w) => {
				K.add(BX(w + 0.1, 0.18, 0.14), STONE, { p: [0, 3.55, 0.03] }).add(BX(w + 0.1, 0.2, 0.22), '#b7ab97', { p: [0, 0.5, 0.05] }).add(BX(w + 0.1, 0.16, 0.18), WHITE, { p: [0, E - 0.36, 0.06] }).add(BX(w + 0.62, 0.18, 0.62), WHITE, { p: [0, E - 0.08, 0.14] });
				for (let i = 0; i < Math.round(w / 0.42); i++) K.add(BX(0.16, 0.12, 0.3), WHITE, { p: [-w / 2 + 0.21 + i * 0.42, E - 0.22, 0.2] });
			},
			/** A white dormer with a round-headed window under a small gable, on a slope that starts at z = 0. */
			dormer = (q) => {
				K.add(BX(0.96, 1.06, 0.9), WHITE, { p: [q, E + 0.72, -0.95] }).add(BX(0.52, 0.62, 0.04), GL, { p: [q, E + 0.56, -0.48], m: 4 }).add(new T.CircleGeometry(0.26, 8, 0, Math.PI), GL, { p: [q, E + 0.87, -0.47], m: 4 })
					.add(BX(0.03, 0.85, 0.03), WHITE, { p: [q, E + 0.68, -0.46] }).add(BX(0.52, 0.03, 0.03), WHITE, { p: [q, E + 0.6, -0.46] }).add(BX(0.52, 0.03, 0.03), WHITE, { p: [q, E + 0.87, -0.45] });
				flat([[q - 0.62, E + 1.25, -0.42], [q + 0.62, E + 1.25, -0.42], [q, E + 1.66, -0.42]], WHITE);
				K.add(BX(1.24, 0.08, 0.16), WHITE, { p: [q, E + 1.25, -0.48] });
				[-1, 1].forEach((s) => {
					bar([q + s * 0.64, E + 1.27, -0.42], [q, E + 1.7, -0.42], 0.045, WHITE, 4);
					flat(s > 0 ? [[q + 0.64, E + 1.29, -0.4], [q + 0.64, E + 1.29, -1.6], [q, E + 1.72, -2], [q, E + 1.72, -0.4]] : [[q - 0.64, E + 1.29, -1.6], [q - 0.64, E + 1.29, -0.4], [q, E + 1.72, -0.4], [q, E + 1.72, -2]], ROOF, { m: 3 });
				});
			},
			chimney = (px, pz, top, w = 0.95, d = 0.75) => { block(px - w / 2, px + w / 2, pz - d / 2, pz + d / 2, E, top); block(px - w / 2 - 0.1, px + w / 2 + 0.1, pz - d / 2 - 0.1, pz + d / 2 + 0.1, E, E + 2.6); block(px - w / 2 - 0.1, px + w / 2 + 0.1, pz - d / 2 - 0.1, pz + d / 2 + 0.1, top - 0.1, top + 0.08, STONE, 0); block(px - w / 2 + 0.06, px + w / 2 - 0.06, pz - d / 2 + 0.06, pz + d / 2 - 0.06, top, top + 0.3, STONE, 0); },
			/** The cupola: a square clock stage, then eight sides (glazed, or open arches), a bell roof and the arrow vane. */
			cupola = (px, h, pz, open) => put(px, h, pz, 0, () => {
				K.add(BX(1.9, 1.9, 1.9), WHITE, { p: [0, 0.2, 0], m: 7 }).add(BX(2.2, 0.14, 2.2), WHITE, { p: [0, 1.16, 0] }).add(BX(2.04, 0.14, 2.04), WHITE, { p: [0, 1.28, 0] });
				for (let i = 0; i < 4; i++) turned2((i * Math.PI) / 2, () => {
					K.add(CY(0.5, 0.5, 0.08, 18), '#7fa6b4', { p: [0, 0.5, 0.96], r: [Math.PI / 2, 0, 0] }).add(new T.TorusGeometry(0.5, 0.05, 5, 18), WHITE, { p: [0, 0.5, 0.99] }).add(BX(0.05, 0.36, 0.03), '#2b3a42', { p: [0.06, 0.62, 1.02], r: [0, 0, -0.4] }).add(BX(0.05, 0.28, 0.03), '#2b3a42', { p: [0.11, 0.47, 1.02], r: [0, 0, 1.3] });
				});
				K.add(CY(0.98, 1.02, 0.4, 8).rotateY(Math.PI / 8), WHITE, { p: [0, 1.5, 0] });
				if (!open) K.add(CY(0.9, 0.9, 1.9, 8).rotateY(Math.PI / 8), WHITE, { p: [0, 2.5, 0] });
				else K.add(SP(0.3, 10, 6), '#b08a4a', { p: [0, 2.6, 0], k: 1 }).add(CY(0.2, 0.42, 0.4, 10), '#b08a4a', { p: [0, 2.3, 0], k: 1 }).add(CY(0.95, 0.95, 0.3, 8).rotateY(Math.PI / 8), WHITE, { p: [0, 3.35, 0] });
				for (let i = 0; i < 8; i++) turned2((i * Math.PI) / 4, () => {
					if (open) K.add(slab((p) => p.moveTo(-0.38, 0).lineTo(0.38, 0).lineTo(0.38, 1.7).lineTo(-0.38, 1.7).lineTo(-0.38, 0), [arch(0, 0.48, 0.12, 1.12)], 0.14), WHITE, { p: [0, 1.66, 0.84] });
					else if (i % 2 === 0) put(0, 0, 0.83, 0, () => sash(0, 2.5, 0.42, 1.2, WHITE, { m: 2, n: 4, glass: GL }));
				});
				K.add(CY(1.14, 0.98, 0.16, 8).rotateY(Math.PI / 8), WHITE, { p: [0, 3.5, 0] }).add(CY(1.24, 1.16, 0.1, 8).rotateY(Math.PI / 8), WHITE, { p: [0, 3.62, 0] })
					.add(LA([[1.28, 3.66], [1.02, 3.95], [0.84, 4.4], [0.62, 4.85], [0.3, 5.08], [0, 5.12]], 8).rotateY(Math.PI / 8), ROOF, { m: 3 })
					.add(SP(0.17, 8, 6), '#7d9a8c', { p: [0, 5.26, 0] }).add(CY(0.03, 0.04, 1.6, 5), '#54706a', { p: [0, 6.1, 0] }).add(BX(1.1, 0.05, 0.05), '#54706a', { p: [0, 6.2, 0] }).add(BX(0.5, 0.3, 0.05), '#54706a', { p: [0.4, 6.2, 0] }).add(new T.ConeGeometry(0.12, 0.3, 4), '#54706a', { p: [-0.62, 6.2, 0], r: [0, 0, Math.PI / 2] });
			}),
			turned2 = (a, f) => put(0, 0, 0, a, f),
			/** The roof of a range: high over the middle, hipped down at the ends to a lower flat-topped part. */
			top = (x0, x1, z0, z1, ends) => {
				const d = (z1 - z0) / 2, low = 2.3, H = 3.5, t = low / H;
				roof(x0, x1, z0, z1, E, H, ROOF, { lo: 3, hi: 3 });
				[[x0, 1], [x1, -1]].forEach(([a, s], i) => {
					const p = [a, E + low, z1 - d * t], q = [a + s * 3 * t, E + low, z1 - d * t], P = [a, E + low, z0 + d * t], Q = [a + s * 3 * t, E + low, z0 + d * t], e = [a, E, z1], f = [a, E, z0];
					flat(s > 0 ? [e, q, p] : [e, p, q], ROOF, { m: 3 });
					flat(s > 0 ? [f, P, Q] : [f, Q, P], ROOF, { m: 3 });
					flat(s > 0 ? [p, q, Q, P] : [q, p, P, Q], '#cfcabf');
					// an end that stands free is closed by a brick gable with a stone coping
					if (ends[i]) {
						const g = a - s * 0.02;
						flat(s > 0 ? [[g, E, z0], [g, E, z1], [g, E + low, z1 - d * t], [g, E + low, z0 + d * t]] : [[g, E, z1], [g, E, z0], [g, E + low, z0 + d * t], [g, E + low, z1 - d * t]], BRK, { m: 10 });
						bar([a, E, z1], [a, E + low + 0.1, z1 - d * t], 0.15, STONE, 5); bar([a, E, z0], [a, E + low + 0.1, z0 + d * t], 0.15, STONE, 5); bar([a, E + low + 0.1, z1 - d * t], [a, E + low + 0.1, z0 + d * t], 0.15, STONE, 5);
					}
				});
			},
			railing = (a, b, h) => {
				const L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.round(L / 0.16);
				bar([a[0], h + 0.85, a[1]], [b[0], h + 0.85, b[1]], 0.035, WHITE, 4);
				bar([a[0], h + 0.1, a[1]], [b[0], h + 0.1, b[1]], 0.03, WHITE, 4);
				put(a[0], h, a[1], Math.atan2(-(b[1] - a[1]), b[0] - a[0]), () => {
					for (let i = 0; i <= n; i++) if (i % 9 < 6) K.add(CY(0.02, 0.02, 0.78, 3, true), WHITE, { p: [(i / n) * L, 0.46, 0] });
					for (let i = 7; i < n; i += 9) K.add(new T.TorusGeometry(0.26, 0.025, 4, 12), WHITE, { p: [(i / n) * L, 0.46, 0] }).add(new T.TorusGeometry(0.1, 0.025, 4, 8), WHITE, { p: [(i / n) * L, 0.46, 0] });
				});
			};
		O(x, y, z, ry);

		// ── the south range, on the Quad
		const M = 3.4;
		block(-7.2, 13.7, 0.5, 7, -1.5, E);
		block(-7.2, 13.8, 0.4, 7.1, -1.5, 0.5, '#b7ab97', 5);
		top(-7.2, 13.75, 0.2, 7.3, [0, 1]);
		const BAYS = [-9.31, -7.73, -6.15, -3.95, -2.37, -0.79, 0.79, 2.37, 3.95, 6.15, 7.73, 9.31];
		put(M, 0, 7, 0, () => {
			trim(20.6);
			BAYS.forEach((q, i) => { bay(q, { ground: 0 }); if (i < 3 || i > 8) fan(q); });
			put(0, 0, 0.3, 0, () => BAYS.forEach(dormer));
			// three shallow bow windows, white, under the long balcony
			[-3.16, 0, 3.16].forEach((q) => {
				K.add(CY(1.3, 1.3, 2.7, 20), WHITE, { p: [q, 1.75, 0], s: [1, 1, 0.55] }).add(CY(1.4, 1.36, 0.2, 20), WHITE, { p: [q, 3.05, 0], s: [1, 1, 0.55] });
				for (let i = 0; i < 5; i++) {
					const a = (i - 2) * 0.5, X = Math.sin(a) * 1.3, Z = Math.cos(a) * 0.715;
					put(q + X, 0, Z, Math.atan2(Math.sin(a) * 0.55, Math.cos(a)), () => sash(0, 1.85, 0.5, 1.75, WHITE, { m: 2, n: 4, glass: GL }));
				}
			});
			K.add(BX(10.6, 0.16, 1.3), STONE, { p: [0, 3.6, 0.62] });
			for (let i = 0; i < 12; i++) K.add(BX(0.2, 0.22, 0.95), STONE, { p: [-5.06 + i * 0.92, 3.42, 0.5] });
			railing([-5.2, 1.18], [5.2, 1.18], 3.66);
			[-1, 1].forEach((s) => railing(s > 0 ? [5.2, 1.18] : [-5.2, 0.06], s > 0 ? [5.2, 0.06] : [-5.2, 1.18], 3.66));
		});
		put(13.7, 0, 3.7, Math.PI / 2, () => { trim(6.5); [-1.8, 0, 1.8].forEach((q) => bay(q)); });
		put(M, 0, 0.5, Math.PI, () => { trim(20.6); BAYS.forEach((q) => { bay(q, { ground: 0, upper: Math.abs(q) > 0 }); }); });
		[-4.95, 4.95].forEach((q) => chimney(M + q, 5.2, 12.4));
		cupola(M, 11.1, 3.75, 0);

		// its west wing, nearer the Quad, hipped the other way
		block(-14.7, -7.2, -1, 9.3, -1.5, E);
		block(-14.8, -7.1, -1.1, 9.4, -1.5, 0.5, '#b7ab97', 5);
		roof(-15, -6.9, -1.3, 9.6, E, 3.3, ROOF, { turn: 1, lo: 3.4, hi: 3.4 });
		put(-10.95, 0, 9.3, 0, () => { trim(7.5); [-2.7, -0.9, 0.9, 2.7].forEach((q) => { bay(q); put(0, 0, 0.3, 0, () => Math.abs(q) < 3 && dormer(q * 0.86)); }); });
		put(-14.7, 0, 4.15, -Math.PI / 2, () => { trim(10.3); for (let i = 0; i < 6; i++) { const q = (i - 2.5) * 1.64; bay(q); if (i && i < 5) put(0, 0, 0.3, 0, () => dormer(q)); } });
		put(-7.2, 0, 8.1, Math.PI / 2, () => bay(0));
		put(-10.95, 0, -1, Math.PI, () => {
			trim(7.5);
			[-2.4, 0, 2.4].forEach((q) => { bay(q, { ground: 1 }); if (Math.abs(q) < 2.6) put(0, 0, 0.3, 0, () => dormer(q * 0.8)); });
		});
		chimney(-12.6, 7, 11.9);
		chimney(-12.6, 1.6, 11.9);

		// ── the low hall between the ranges: arches with doors, a flat roof, dark red skylights
		block(-5.4, 11.6, -5, 0.7, -1.5, 3.9);
		block(-5.55, 11.75, -5, 0.7, 3.8, 4, STONE, 0);
		block(-5.2, 11.4, -4.9, 0.6, 3.95, 4.05, '#58585a', 0);
		[[-5.4, -Math.PI / 2], [11.6, Math.PI / 2]].forEach(([q, a]) => put(q, 0, -2.3, a, () => { [-1.6, 0, 1.6].forEach((e) => { fan(e); K.add(hoop(0.76, 0.98, 0.1, 9), '#8c4a39', { p: [e, 2.4, 0.02] }).add(BX(0.18, 0.3, 0.16), STONE, { p: [e, 3.32, 0.04] }); }); K.add(BX(5.3, 0.2, 0.2), '#b7ab97', { p: [0, 0.5, 0.05] }); }));
		roof(-3.6, 9.6, -2.6, -1.3, 4, 0.9, '#7d3546', { lo: 0.65, hi: 0.65 });
		[-1.2, 2.7, 6.6].forEach((q) => { block(q - 0.7, q + 0.7, -4.4, -2.6, 4, 4.7, WHITE, 0); roof(q - 0.95, q + 0.95, -4.65, -2.3, 4.66, 0.85, '#7d3546', { turn: 1 }); });
		[[9.4, -0.4], [10.3, -0.5], [-4.4, -0.3]].forEach(([p, q]) => K.add(CY(0.3, 0.34, 0.6, 8), '#b9bcbb', { p: [p, 4.35, q] }));

		// ── the north range, with a wing at each end
		block(-9, 9, -10.6, -4.8, -1.5, E);
		block(-9, 9, -10.7, -4.7, -1.5, 0.5, '#b7ab97', 5);
		top(-9.4, 9.4, -10.9, -4.5, [0, 0]);
		const N = Array.from({ length: 11 }, (_, i) => (i - 5) * 1.58);
		put(0, 0, -4.8, 0, () => { trim(18); N.forEach((q) => bay(q, { ground: 0 })); put(0, 0, 0.3, 0, () => N.forEach(dormer)); });
		put(0, 0, -10.6, Math.PI, () => {
			trim(18);
			N.forEach((q) => bay(q, { ground: Math.abs(q) > 4.2 }));
			put(0, 0, 0.3, 0, () => N.slice(1, -1).forEach(dormer));
			[-1.9, 0, 1.9].forEach((q) => fan(q, 0.4));
			// the porch: four pairs of round columns, a flat roof with an iron rail, square pillars at the wall
			K.add(BX(8.7, 1.4, 2.7), '#9c5a48', { p: [0, -0.3, 1.35], m: 10 }).add(BX(8.6, 0.5, 2.5), WHITE, { p: [0, 3.62, 1.25] }).add(BX(9, 0.16, 2.72), WHITE, { p: [0, 3.92, 1.3] });
			[-3.75, -1.28, 1.28, 3.75].forEach((q) => {
				[-0.3, 0.3].forEach((e) => K.add(CY(0.19, 0.23, 2.75, 12), WHITE, { p: [q + e, 1.85, 2.2] }).add(CY(0.27, 0.27, 0.14, 12), STONE, { p: [q + e, 0.46, 2.2] }).add(CY(0.28, 0.21, 0.14, 12), WHITE, { p: [q + e, 3.27, 2.2] }));
				K.add(BX(0.44, 3, 0.16), WHITE, { p: [q, 1.9, 0.08] });
			});
			K.add(BX(0.44, 3, 0.4), WHITE, { p: [-4.05, 1.9, 1.1] }).add(BX(0.44, 3, 0.4), WHITE, { p: [4.05, 1.9, 1.1] });
			railing([-4.3, 2.5], [4.3, 2.5], 4);
			railing([4.3, 2.5], [4.3, 0.1], 4);
			railing([-4.3, 0.1], [-4.3, 2.5], 4);
		});
		[-1, 1].forEach((s) => {
			const a = s > 0 ? 9 : -14.6, b = s > 0 ? 14.6 : -9;
			block(a, b, -12.9, -3.8, -1.5, E);
			block(a - 0.1, b + 0.1, -13, -3.7, -1.5, 0.5, '#b7ab97', 5);
			roof(a - 0.3, b + 0.3, -13.2, -3.5, E, 3.1, ROOF, { turn: 1, lo: 2.8, hi: 2.8 });
			const tall = (q) => { K.add(BX(1.2, 2.2, 0.1), WHITE, { p: [q, 5.2, 0.03] }).add(hoop(0.46, 0.6, 0.12, 9), WHITE, { p: [q, 6.3, 0.03] }).add(BX(0.92, 2, 0.05), GL, { p: [q, 5.3, 0.07], m: 4 }).add(new T.CircleGeometry(0.47, 12, 0, Math.PI), GL, { p: [q, 6.3, 0.08], m: 4 }); [-0.16, 0.16].forEach((e) => K.add(BX(0.035, 2.3, 0.03), WHITE, { p: [q + e, 5.45, 0.1] })); [4.7, 5.2, 5.7, 6.2].forEach((h) => K.add(BX(0.92, 0.035, 0.03), WHITE, { p: [q, h, 0.1] })); sash(q, 1.75, 0.84, 1.5, WHITE, { m: 2, n: 3, glass: GL }); };
			put(s * 11.8, 0, -12.9, Math.PI, () => { trim(5.6); [-1.5, 1.5].forEach(tall); put(0, 0, 0.3, 0, () => [-1, 1].forEach(dormer)); });
			put(s * 11.8, 0, -3.8, 0, () => { trim(5.6); [-1.6, 0, 1.6].forEach((q) => bay(q)); K.add(new T.TorusGeometry(0.42, 0.09, 5, 16), WHITE, { p: [0, 6.75, 0.12] }).add(new T.CircleGeometry(0.42, 16), GL, { p: [0, 6.75, 0.15], m: 4 }); put(0, 0, 0.3, 0, () => [-1, 1].forEach(dormer)); });
			put(s * 14.6, 0, -8.35, (s * Math.PI) / 2, () => { trim(9.1); for (let i = 0; i < 5; i++) { const q = (i - 2) * 1.75; bay(q); if (i && i < 4) put(0, 0, 0.3, 0, () => dormer(q)); } });
			put(s * 9, 0, -11.75, (-s * Math.PI) / 2, () => tall(0));
			chimney(s * 13, -8.4, 11.6);
			chimney(s * 5.1, -6.2, 12.4);
			chimney(s * 5.1, -9.2, 12.2);
		});
		cupola(0, 11.1, -7.7, 1);

		// ── the terrace on the Quad with its tables, and the fountain of Diana on the west side
		block(-6.9, 13.7, 7, 9.2, -1, 0.3, '#b9ad9c', 5);
		[-5.4, -3, 9.6, 12.2].forEach((q, i) => K.add(CY(0.04, 0.04, 2.2, 5), '#5a4a40', { p: [q, 1.3, 8.4] }).add(new T.ConeGeometry(1, 0.5, 8), i % 2 ? '#f1eee6' : '#e8762c', { p: [q, 2.5, 8.4] }).add(CY(0.48, 0.48, 0.06, 12), '#d9d6cc', { p: [q, 1, 8.4] }));
		K.add(CY(1.25, 1.35, 0.7, 16), STONE, { p: [-10.6, 0.1, -2.45], m: 5 }).add(CY(1.1, 1.1, 0.04, 16), '#6fa6b4', { p: [-10.6, 0.48, -2.45], m: 4 }).add(CY(0.55, 0.3, 1.1, 8), '#4d6a55', { p: [-10.6, 0.95, -2.45] }).add(CY(0.6, 0.6, 0.12, 8), '#5f7f68', { p: [-10.6, 1.52, -2.45] }).add(CY(0.1, 0.17, 0.9, 7), '#5f8a78', { p: [-10.6, 2, -2.45] }).add(SP(0.13, 7, 6), '#5f8a78', { p: [-10.6, 2.6, -2.45] });
		[-1, 1].forEach((s) => bar([-10.6, 2.35, -2.45], [-10.6 + s * 0.42, 2.6 + s * 0.14, -2.35], 0.045, '#5f8a78'));
		// the name, on a low wall by the path: the building itself carries none
		K.add(BX(4.6, 0.95, 0.4), BRK, { p: [10.6, 0.45, 9.75], m: 10 }).add(BX(4.8, 0.12, 0.56), STONE, { p: [10.6, 0.97, 9.75] }).add(BX(4.2, 0.56, 0.06), STONE, { p: [10.6, 0.5, 9.96] });
		sign('union', 3.9, 0.44, [10.6, 0.5, 10.01]);
		done();

		box(-7.2, 14, 0.2, 7.3, -3, E + 0.1);
		solidRoof(box, -7.2, 13.75, 0.2, 7.3, E, 3.5, { lo: 1.2, hi: 1.2 });
		box(-15, -6.9, -1.3, 9.6, -3, E + 0.1);
		solidRoof(box, -15, -6.9, -1.3, 9.6, E, 3.3, { turn: 1, lo: 3.4, hi: 3.4 });
		box(M - 5.35, M + 5.35, 7, 8.35, 3.2, 4.6);
		box(M - 4.6, M + 4.6, 7, 7.85, -3, 3.4);
		box(-5.6, 11.8, -5, 0.6, -3, 5.6);
		box(-9.4, 9.4, -10.9, -4.5, -3, E + 0.1);
		solidRoof(box, -9.4, 9.4, -10.9, -4.5, E, 3.5, { lo: 1.2, hi: 1.2 });
		[-1, 1].forEach((s) => {
			const a = s > 0 ? 8.7 : -14.9, b = s > 0 ? 14.9 : -8.7;
			box(a, b, -13.2, -3.5, -3, E + 0.1);
			solidRoof(box, a, b, -13.2, -3.5, E, 3.1, { turn: 1, lo: 2.8, hi: 2.8 });
			box(s * 13 - 0.6, s * 13 + 0.6, -8.9, -7.9, 9, 12);
			box(s * 5.1 - 0.6, s * 5.1 + 0.6, -9.7, -5.7, 9, 12.8);
			box(M + s * 4.95 - 0.6, M + s * 4.95 + 0.6, 4.7, 5.7, 9, 12.8);
		});
		box(-13.2, -12, 6.5, 7.5, 9, 12.3);
		box(-13.2, -12, 1.1, 2.1, 9, 12.3);
		box(M - 1.15, M + 1.15, 2.6, 4.9, 10, 18.2);
		box(-1.15, 1.15, -8.85, -6.55, 10, 18.2);
		box(-4.5, 4.5, -13.3, -10.6, 3.3, 5);
		box(-4.4, 4.4, -13.3, -10.6, -3, 0.42);
		[-3.75, -1.28, 1.28, 3.75].forEach((q) => box(q - 0.6, q + 0.6, -13.1, -12.5, -3, 3.5));
		[-5.4, -3, 9.6, 12.2].forEach((q) => { box(q - 0.5, q + 0.5, 7.9, 8.9, -3, 1.1); box(q - 0.9, q + 0.9, 7.5, 9.3, 2.2, 2.8); });
		box(-11.9, -9.3, -3.7, -1.2, -3, 1.6);
		box(-11, -10.2, -2.9, -2, 1, 2.8);
		box(8.2, 13, 9.45, 10.05, -3, 1.1);
	};

	/** McFarland Carillon: slim brick walls with a white slot cut down the middle, bells in a black cage. */
	const carillon = (x, z, ry) => {
		const y = at(x, z) - 0.1;
		O(x, y, z, ry);
		K.add(CY(6.4, 6.6, 0.8, 48), '#d2cabc', { p: [0, 0, 0], m: 5 }).add(new T.TorusGeometry(5.6, 0.12, 6, 48), '#b5583c', { p: [0, 0.42, 0], r: [Math.PI / 2, 0, 0] });
		const W = 4.8, H = 23;
		const face = () => slab((p) => {
			p.moveTo(-W / 2, 0).lineTo(W / 2, 0).lineTo(W / 2, H - 0.7);
			p.absarc(W / 2 - 0.6, H - 0.6, 0.6, 0, Math.PI / 2, false);
			p.lineTo(1.15, H - 0.2);
			p.lineTo(1.15, 13.2);
			p.absarc(0, 13.2, 1.15, 0, Math.PI, true);
			p.lineTo(-1.15, H - 0.2);
			p.lineTo(-W / 2 + 0.6, H);
			p.absarc(-W / 2 + 0.6, H - 0.6, 0.6, Math.PI / 2, Math.PI, false);
			p.lineTo(-W / 2, 0);
		}, [arch(-1.45, 1.05, 0.05, 3.7), arch(1.45, 1.05, 0.05, 3.7), rect(-0.32, 0.6, 0.32, 10.6)], 0.62);
		[0, 1].forEach((i) => put(0, 0, 0, i * Math.PI, () => {
			K.add(face(), '#b5644c', { p: [0, 0.4, 1.75], m: 10 });
			K.add(TUBE([[1.12, H + 0.1, 2], [1.12, 17, 2], [1.12, 13.8, 2], [0.8, 12.8, 2], [0, 12.42, 2], [-0.8, 12.8, 2], [-1.12, 13.8, 2], [-1.12, 17, 2], [-1.12, H + 0.1, 2]], 0.16, 60, 8), '#fbf8f0');
			[-1.45, 1.45].forEach((q) => K.add(new T.TorusGeometry(0.6, 0.1, 6, 18, Math.PI), '#8f4532', { p: [q, 4.1, 2.08] }));
			K.add(BX(0.62, H - 6, 3.2), '#a85a43', { p: [W / 2 - 0.33, (H - 6) / 2 + 5.6, 0], m: 10 });
		}));
		for (let i = 0; i < 8; i++) K.add(BX(2.2, 0.12, 2.6), '#3a3f45', { p: [0, 3 + i * 2.5, 0] });
		// the bell cage and its flaring roof
		for (let k = 0; k < 4; k++) { K.add(BX(4.2, 0.16, 4.2), '#24282d', { p: [0, 23.3 + k * 1.75, 0] }); for (let i = 0; i < 4; i++) { const a = [-1.4, -0.45, 0.5, 1.4][i], r = 0.52 - k * 0.09; for (let j = -1; j < 2; j += 2) K.add(LA([[0, 0.9], [0.24, 0.86], [0.42, 0.5], [0.52, 0.12], [0.72, -0.1], [0.7, -0.14], [0, -0.05]].map(([p, q]) => [p * r * 1.7, q * r * 1.7]), 16), '#8a6a3a', { p: [a, 24.1 + k * 1.75, j * 1.2], k: 1 }); } }
		[[-1, -1], [1, -1], [-1, 1], [1, 1], [0, 1.0], [0, -1], [1, 0], [-1, 0]].forEach(([a, b]) => K.add(BX(0.2, 7.2, 0.2), '#24282d', { p: [a * 2, 26.4, b * 2] }));
		for (let k = 0; k < 3; k++) for (let i = 0; i < 4; i++) put(0, 0, 0, (i * Math.PI) / 2, () => K.add(BX(4.3, 0.08, 0.08), '#24282d', { p: [0, 24.2 + k * 1.75, 2], r: [0, 0, k % 2 ? 0.4 : -0.4] }));
		K.add(CY(2.2, 4.2, 3.4, 4).rotateY(Math.PI / 4), '#343c43', { p: [0, 31.6, 0], m: 7 }).add(BX(5.9, 0.2, 5.9), '#24282d', { p: [0, 29.95, 0] }).add(BX(3.2, 0.2, 3.2), '#24282d', { p: [0, 33.4, 0] });
		done();
		solids.round(x, z, 6.5, y - 3, y + 0.5);
		solids.box(x, z, ry, 5, 4.4, y - 1, y + 24.2);
		solids.box(x, z, ry, 4.6, 4.6, y + 23, y + 30.2);
		solids.box(x, z, ry, 6, 6, y + 29.6, y + 33.8);
	};

	/** Memorial Stadium: brick towers and colonnades, steep stands, orange end zones. */
	const stadium = (x, z, ry) => {
		const y = at(x, z) - 0.1,
			L = 27, W = 13.4;
		O(x, y, z, ry);
		K.add(BX(W + 3.4, 1.2, L + 3), '#5e9c4a', { p: [0, -0.35, 0] });
		for (let i = 0; i < 12; i++) K.add(BX(W - 1.4, 0.05, (L - 5) / 12), i % 2 ? '#4f9143' : '#62a94f', { p: [0, 0.27, ((i + 0.5) / 12 - 0.5) * (L - 5)] });
		for (let i = 0; i <= 10; i++) K.add(BX(W - 1.5, 0.05, 0.1), '#ffffff', { p: [0, 0.29, (i / 10 - 0.5) * (L - 5)] });
		[-1, 1].forEach((s) => {
			K.add(BX(0.12, 0.05, L - 1), '#ffffff', { p: [s * (W / 2 - 0.7), 0.3, 0] }).add(BX(W - 1.4, 0.06, 2.4), '#e8602c', { p: [0, 0.27, s * (L / 2 - 1.4)] });
			sign('illinois', 9.6, 1.9, [0, 0.33, s * (L / 2 - 1.4)], [-Math.PI / 2, 0, s > 0 ? 0 : Math.PI]);
			K.add(TUBE([[0, 0.2, s * (L / 2 + 0.5)], [0, 1.7, s * (L / 2 + 0.5)], [0, 2, s * (L / 2 - 0.1)]], 0.1, 10, 6), '#f6c945').add(BX(3, 0.12, 0.12), '#f6c945', { p: [0, 2, s * (L / 2 - 0.1)] });
			[-1.5, 1.5].forEach((q) => K.add(CY(0.06, 0.06, 3.4, 6), '#f6c945', { p: [q, 3.7, s * (L / 2 - 0.1)] }));
			// the long stands, in two decks, with a colonnade of brick outside
			const n = 15;
			for (let i = 0; i < n; i++) K.add(BX(0.72, 0.6 + i * 0.52, L + 1), i % 5 === 4 ? '#e8602c' : i % 2 ? '#c3c6c8' : '#aeb3b7', { p: [s * (W / 2 + 0.9 + i * 0.68), (0.6 + i * 0.52) / 2, 0] });
			const o = W / 2 + 0.9 + n * 0.68 + 0.5;
			K.add(BX(1, 9, L + 1), BRICK, { p: [s * o, 4.5, 0], m: 10 }).add(BX(1.6, 0.4, L + 1.4), TRIM, { p: [s * o, 9.1, 0] }).add(BX(1.3, 0.3, L + 1.2), TRIM, { p: [s * o, 3.4, 0] });
			put(s * (o + 0.5), 0, 0, (s * Math.PI) / 2, () => { for (let i = 0; i < 11; i++) { const q = (i - 5) * 2.4; K.add(BX(1.3, 2, 0.1), '#33272a', { p: [q, 1.3, 0.02] }).add(new T.CircleGeometry(0.65, 18, 0, Math.PI), '#33272a', { p: [q, 2.3, 0.08] }).add(BX(1.3, 4, 0.1), '#40343a', { p: [q, 6, 0.02] }); K.add(CY(0.24, 0.27, 5.2, 12), TRIM, { p: [q + 1.2, 6.2, 0.36] }); } });
			// corner towers
			[-1, 1].forEach((e) => put(s * (o - 2.4), 0, e * (L / 2 + 3), 0, () => {
				K.add(BX(6.4, 10.6, 6), BRICK, { p: [0, 5.3, 0], m: 10 }).add(BX(7, 0.5, 6.6), TRIM, { p: [0, 8.8, 0] }).add(BX(6.8, 0.5, 6.4), TRIM, { p: [0, 10.8, 0] }).add(BX(5, 0.5, 4.6), '#d9d6cc', { p: [0, 11.1, 0] });
				for (let i = 0; i < 4; i++) put(0, 0, 0, (i * Math.PI) / 2, () => { const f = i % 2 ? 3.22 : 3.02; [-1.7, 0, 1.7].forEach((q) => { K.add(BX(0.9, 3.4, 0.1), '#3f6f8e', { p: [q, 6.2, f], m: 4 }).add(BX(0.08, 3.4, 0.14), TRIM, { p: [q, 6.2, f] }).add(BX(1.2, 0.2, 0.2), TRIM, { p: [q, 4.4, f] }); }); K.add(BX(1.6, 2.4, 0.12), '#33272a', { p: [0, 1.3, f] }); });
			}));
			if (s > 0) { K.add(BX(2.4, 3.6, L - 4), '#eceae4', { p: [o - 1, 10.9, 0] }).add(BX(0.1, 1.3, L - 5), '#3f6f8e', { p: [o - 2.24, 11.6, 0], m: 4 }).add(BX(0.1, 0.9, L - 5), '#3f6f8e', { p: [o - 2.24, 9.9, 0], m: 4 }); }
		});
		// the horseshoe closes the north end; the south end has the big screen
		for (let i = 0; i < 9; i++) K.add(BX(W + 2 + i * 1.1, 0.6 + i * 0.52, 0.72), i % 2 ? '#c3c6c8' : '#aeb3b7', { p: [0, (0.6 + i * 0.52) / 2, -(L / 2 + 1.4 + i * 0.68)] });
		K.add(BX(W + 11.6, 5.4, 0.9), BRICK, { p: [0, 2.7, -(L / 2 + 7.9)], m: 10 }).add(BX(W + 12, 0.35, 1.3), TRIM, { p: [0, 5.5, -(L / 2 + 7.9)] });
		K.add(BX(11, 4.4, 0.6), '#1b2433', { p: [0, 6.4, L / 2 + 4.4] }).add(BX(10.2, 0.2, 0.7), '#e8602c', { p: [0, 4.4, L / 2 + 4.4], m: 6 });
		[-4, 4].forEach((q) => K.add(BX(0.6, 4.4, 0.6), '#d9d6cc', { p: [q, 2.2, L / 2 + 4.4] }));
		sign('illinois', 9, 1.8, [0, 6.5, L / 2 + 4.08], [0, Math.PI, 0], 6);
		sign('illinois', 9, 1.8, [0, 6.5, L / 2 + 4.72], [0, 0, 0], 6);
		done();
		const o = W / 2 + 0.9 + 15 * 0.68 + 0.5;
		[-1, 1].forEach((s) => {
			for (let i = 0; i < 5; i++) solids.box(x, z, ry, 2.2, L + 1.2, y - 3, y + 1.8 + i * 1.56, s * (W / 2 + 1.6 + i * 2.04), 0);
			solids.box(x, z, ry, 1.8, L + 1.6, y - 3, y + 9.4, s * o, 0);
			[-1, 1].forEach((e) => solids.box(x, z, ry, 7, 6.6, y - 3, y + 11.5, s * (o - 2.4), e * (L / 2 + 3)));
		});
		solids.box(x, z, ry, 2.8, L - 3.6, y + 8, y + 12.8, o - 1, 0);
		solids.box(x, z, ry, W + 6, 6.8, y - 3, y + 5, 0, -(L / 2 + 4.4));
		solids.box(x, z, ry, W + 12, 1.4, y - 3, y + 5.8, 0, -(L / 2 + 7.9));
		solids.box(x, z, ry, 11.2, 0.9, y - 1, y + 8.8, 0, L / 2 + 4.4);
	};

	/** State Farm Center: a white pleated saucer resting on a folded, flaring ring. */
	const stateFarm = (x, z) => {
		const y = at(x, z) - 0.1,
			N = 48, R = 13;
		O(x, y, z);
		K.add(CY(R + 2, R + 2.4, 1, 64), '#d2cabc', { p: [0, 0, 0], m: 5 }).add(CY(8.6, 8.6, 3, 48), '#5f97b4', { p: [0, 1.9, 0], m: 8 });
		const fold = (u) => Math.abs(((u * N) % 1) * 2 - 1);
		K.add(cloth(N * 4, 12, (u, v) => { const a = u * TAU, r = R * (1 - v), k = fold(u) * 0.6 * Math.sin(Math.PI * (0.08 + 0.92 * (1 - v)) * 0.94) * (1 - v) ** 0.4; return [Math.sin(a) * r, 5.8 + 4.8 * Math.sqrt(Math.max(0, 1 - (r / (R + 0.4)) ** 2)) + k, Math.cos(a) * r]; }), '#dedbd3', { m: 1 });
		K.add(cloth(N * 4, 5, (u, v) => { const a = u * TAU, r = mix(8.2, R + 0.1, v), k = (fold(u) - 0.5) * 1.1 * (0.35 + 0.65 * v); return [Math.sin(a) * r, 2.4 + 4 * v ** 1.15 + k * 0.55, Math.cos(a) * r]; }), '#e6e1d5', { m: 1 });
		K.add(new T.TorusGeometry(R + 0.1, 0.42, 10, 96), '#efece4', { p: [0, 6.8, 0], r: [Math.PI / 2, 0, 0] });
		for (let i = 0; i < 24; i++) { const a = (i / 24) * TAU; put(0, 0, 0, a, () => { K.add(slab((p) => p.moveTo(8, 0).lineTo(9.4, 0).lineTo(11.6, 4.6).lineTo(10.4, 4.6).lineTo(8, 2.4).lineTo(8, 0), [], 0.8), '#d9d3c5').add(BX(0.1, 1.3, 1.2), '#ffd98c', { p: [8.62, 1.6, 1.1], r: [0, 0.13, 0], m: 6 }); }); }
		K.add(CY(0.9, 1.1, 0.5, 24), '#e6e1d5', { p: [0, 10.75, 0] });
		done();
		solids.round(x, z, R + 2.2, y - 3, y + 0.55);
		solids.round(x, z, 10.4, y - 2, y + 3.8);
		solids.round(x, z, R + 0.5, y + 3.4, y + 8);
		solids.round(x, z, 9.6, y + 7, y + 10);
		solids.round(x, z, 5.4, y + 9, y + 11.4);
	};
	return { union, carillon, stadium, stateFarm };
}
