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
	const { BX, CY, SP, LA, TUBE, EX, O } = B,
		{ flat, bar, roof, hoop, solidRoof, sash } = gables(K, B),
		{ put, cloth, slab, rect, arch, mix } = masonry(K, B),
		TAU = Math.PI * 2;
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
				[-0.26, 0.26].forEach((e) => { K.add(BX(0.348, 1.08, 0.04), GL, { p: [q + e, y0 + 1.2, 0.09], m: 4 }); [0.85, 1.2, 1.55].forEach((h) => K.add(BX(0.36, 0.03, 0.03), WHITE, { p: [q + e, y0 + h, 0.12] })); K.add(BX(0.03, 1.1, 0.03), WHITE, { p: [q + e, y0 + 1.2, 0.12] }); });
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
			const tall = (q) => { K.add(BX(1.2, 2.2, 0.1), WHITE, { p: [q, 5.2, 0.03] }).add(hoop(0.46, 0.6, 0.12, 9), WHITE, { p: [q, 6.3, 0.03] }).add(BX(0.92, 1.98, 0.05), GL, { p: [q, 5.3, 0.07], m: 4 }).add(new T.CircleGeometry(0.47, 12, 0, Math.PI), GL, { p: [q, 6.3, 0.08], m: 4 }); [-0.16, 0.16].forEach((e) => K.add(BX(0.035, 2.3, 0.03), WHITE, { p: [q + e, 5.45, 0.1] })); [4.7, 5.2, 5.7, 6.2].forEach((h) => K.add(BX(0.92, 0.035, 0.03), WHITE, { p: [q, h, 0.1] })); sash(q, 1.75, 0.84, 1.5, WHITE, { m: 2, n: 3, glass: GL }); };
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

	const ball = (r) => SP(r, 8, 6);
	/** A square bar from a to b. */
	const beam = (a, b, t, c, w = t) => {
		const A = new T.Vector3(...a), D = new T.Vector3(...b).sub(A), g = BX(w, t, D.length());
		g.applyMatrix4(new T.Matrix4().lookAt(D, new T.Vector3(), Math.abs(D.x) + Math.abs(D.z) < 1e-4 ? new T.Vector3(1, 0, 0) : new T.Vector3(0, 1, 0)));
		K.add(g, c, { p: a.map((q, i) => (q + b[i]) / 2) });
	};
	/** Every facet lit for itself: folds and steps keep their edges. */
	const crisp = (g) => { g = g.toNonIndexed(); g.computeVertexNormals(); return g; };
	// block capitals as strokes on a grid 4 wide and 6 high, each point as two digits
	const GLYPHS = {
		A: '00 04 16 36 44 40,02 42', C: '45 36 16 05 01 10 30 41', D: '00 06 36 45 41 30 00', E: '46 06 00 40,03 33', F: '46 06 00,03 33', G: '45 36 16 05 01 10 30 41 43 23',
		H: '00 06,40 46,03 43', I: '10 30,16 36,20 26', L: '06 00 40', M: '00 06 23 46 40', N: '00 06 40 46', O: '10 30 41 45 36 16 05 01 10', R: '00 06 36 45 44 33 03,23 40',
		S: '45 36 16 05 04 13 33 42 41 30 10 01', T: '06 46,20 26', U: '06 01 10 30 41 46'
	};
	/** Words in solid capitals `h` high, centred on (x, y) and facing +z. */
	const word = (text, h, x, y, z, c, { fat = 0.17, deep = 0.08, gap = 0.3 } = {}) => {
		const u = h / 6, step = 4 * u + gap * h, x0 = x - ((text.length - 1) * step) / 2;
		[...text].forEach((ch, i) => (GLYPHS[ch] ?? '').split(',').forEach((line) => {
			const P = line.split(' ').filter(Boolean).map((q) => [x0 + i * step + (q[0] - 2) * u, y + (q[1] - 3) * u]);
			for (let k = 1; k < P.length; k++) {
				const [a, b] = [P[k - 1], P[k]], dx = b[0] - a[0], dy = b[1] - a[1];
				K.add(BX(Math.hypot(dx, dy) + fat * h * (dx && dy ? 0.55 : 1), fat * h, deep), c, { p: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, z + (k % 2) * 0.004], r: [0, 0, Math.atan2(dy, dx)] });
			}
		}));
	};

	/**
	 * McFarland Carillon. Four brick walls stand on the sides of a square set cornerwise, open at every corner, one deep
	 * arch in each. Towards the front and the back their upper halves are cut away in a curve faced with white stone, which
	 * leaves a tall U against the sky. A thin steel frame with pointed ends goes up between them and carries the bells.
	 */
	const carillon = (x, z, ry) => {
		const y = at(x, z) - 0.1, RED = '#a05b46', DEEP = '#7f4434', PALE = '#efe8d6', IRON = '#262a2f', D = 3.5;
		O(x, y, z, ry);
		// the round plaza of brick, a ring of stone, a walk to each side and four curved benches
		K.add(CY(6.5, 6.6, 0.8, 48), '#cfc6b6', { p: [0, -0.06, 0], m: 14 }).add(CY(5.7, 5.7, 0.06, 48), '#a5604a', { p: [0, 0.36, 0], m: 10 }).add(CY(4.6, 4.6, 0.06, 48), '#c9bfae', { p: [0, 0.38, 0], m: 14 });
		[0, 1, 2, 3].forEach((i) => put(0, 0, 0, (i * Math.PI) / 2 + Math.PI / 4, () => { for (let k = -2; k < 3; k++) { const a = k * 0.13; K.add(BX(0.76, 0.12, 0.42), '#d9d2c4', { p: [Math.sin(a) * 5.4, 0.82, Math.cos(a) * 5.4], r: [0, a, 0] }); if (k % 2 === 0) K.add(BX(0.16, 0.42, 0.34), '#b9b0a0', { p: [Math.sin(a) * 5.4, 0.58, Math.cos(a) * 5.4], r: [0, a, 0] }); } }));
		// one wall: 0 is at the corner on the side, w at the corner in front, y up
		const w = 3.95, pier = 1.72, curve = 1.75, top = 23.7, low = 13.4;
		const edge = [...Array(9)].map((_, i) => { const a = (i / 8) * (Math.PI / 2); return [pier + (w - pier) * (1 - Math.cos(a)), low + curve * (1 - Math.sin(a)) - i * 0.03]; });
		const brick = (hole, t) => slab((p) => {
			p.moveTo(0, 0).lineTo(w, 0).lineTo(w, edge[8][1]);
			[...edge].reverse().forEach((q) => p.lineTo(...q));
			p.lineTo(pier, top).lineTo(pier - 0.22, top);
			// the scoop at the head of the pier, up to the shelf by the frame
			for (let i = 1; i < 6; i++) p.lineTo(pier - 0.22 - 0.62 * Math.sin((i / 5) * (Math.PI / 2)), top + 0.72 * (1 - Math.cos((i / 5) * (Math.PI / 2))));
			p.lineTo(0, top + 0.72).lineTo(0, 0);
		}, [arch(w / 2, hole, 0.01, 4.5)], t);
		[[1, 1], [-1, 1], [1, -1], [-1, -1]].forEach(([s, f]) => {
			// along the wall from the side corner to the front one
			const M = K.base.clone(), along = new T.Vector3(-s, 0, f).normalize(), out = new T.Vector3(s, 0, f).normalize(), off = (D * Math.SQRT2 - w) / 2;
			const at0 = new T.Vector3(s * D, 0.38, 0).addScaledVector(along, off).addScaledVector(out, -0.33), right = s * f > 0 ? -1 : 1;
			const N = new T.Matrix4().makeBasis(along.clone().multiplyScalar(right), new T.Vector3(0, 1, 0), out).setPosition(at0);
			K.base.multiply(N);
			// the ends are cut along the line of the open corner, so that one sees right through it
			const mitre = (g, o) => { const P = g.attributes.position; for (let i = 0; i < P.count; i++) { const d = 0.33 - o - P.getZ(i), u = P.getX(i); if (u < 0.001) P.setX(i, d); else if (u > w - 0.001) P.setX(i, w - d); } };
			// the shapes are drawn from the side corner, so half of the walls are drawn the other way round
			const flip = (g, o = 0) => { mitre(g, o); if (right < 0) { const P = g.attributes.position; g = g.index ? g.toNonIndexed() : g; const Q = g.attributes.position; for (let i = 0; i < P.count; i++) Q.setX(i, -Q.getX(i)); for (let i = 0; i < Q.count; i += 3) for (let k = 0; k < 3; k++) { const a = Q.getComponent(i + 1, k); Q.setComponent(i + 1, k, Q.getComponent(i + 2, k)); Q.setComponent(i + 2, k, a); } g.computeVertexNormals(); } return g; };
			// three rings of brick step in to the opening, inside and out
			K.add(flip(brick(1.4, 0.3)), DEEP, { m: 10 });
			[-1, 1].forEach((k) => K.add(flip(brick(1.78, 0.1), k * 0.2), '#8f4e3c', { p: [0, 0, k * 0.2], m: 10 }).add(flip(brick(2.16, 0.08), k * 0.29), RED, { p: [0, 0, k * 0.29], m: 10 }));
			// white stone along the cut
			const cut = [[pier, top], [pier, low + curve + 3], ...edge.slice(0, 8), [w - 0.42, edge[8][1]]];
			for (let i = 1; i < cut.length; i++) { const [a, b] = [cut[i - 1], cut[i]], dx = b[0] - a[0], dy = b[1] - a[1]; K.add(BX(Math.hypot(dx, dy) + 0.05, 0.12, 0.74), PALE, { p: [(right * (a[0] + b[0])) / 2, (a[1] + b[1]) / 2 + 0.02, 0], r: [0, 0, Math.atan2(dy, right * dx)] }); }
			K.base.copy(M);
		});
		// the steel frame: two flat sides and a point at each end
		const fx = 2.3, fz = 0.72, px = 3.0, base = 0.4, eave = 29.7, posts = [[fx, fz], [px, 0], [fx, -fz], [-fx, -fz], [-px, 0], [-fx, fz]];
		posts.forEach(([a, b]) => K.add(BX(0.23, eave - base, 0.23), IRON, { p: [a, (eave + base) / 2, b] }));
		const levels = [4.9, 7.5, 10.1, 12.7, 15.3, 17.9, 20.5, 23.1];
		levels.forEach((h, i) => {
			[-1, 1].forEach((f) => { K.add(BX(2 * fx, 0.22, 0.14), IRON, { p: [0, h, f * fz] }).add(BX(2 * fx, 0.04, 0.04), IRON, { p: [0, h + 0.85, f * fz] }).add(BX(2 * fx, 0.03, 0.03), IRON, { p: [0, h + 0.5, f * fz] }); for (let k = -3; k < 4; k++) K.add(BX(0.03, 0.8, 0.03), IRON, { p: [k * 0.65, h + 0.5, f * fz] }); });
			K.add(BX(2 * fx, 0.05, 2 * fz), '#4a4f55', { p: [0, h + 0.05, 0] });
			[-1, 1].forEach((s) => [-1, 1].forEach((f) => { beam([s * fx, h, f * fz], [s * px, h, 0], 0.12, IRON); beam([s * (i % 2 ? fx : px), h, i % 2 ? f * fz : 0], [s * (i % 2 ? px : fx), h + 2.6, i % 2 ? 0 : f * fz], 0.08, IRON); }));
		});
		// the bells: three rows of large ones over small ones on both sides, and the great one below
		const cup = [[0, 0.95], [0.2, 0.93], [0.36, 0.72], [0.42, 0.35], [0.56, 0.06], [0.62, 0], [0, 0.04]].map(([a, b]) => [a, b]);
		const bell = (a, h, b, r) => K.add(LA(cup.map(([p, q]) => [p * r, (q - 0.95) * r]), 10), '#5f5440', { p: [a, h, b], k: 1 });
		[24.4, 26.2, 28].forEach((h, k) => [-1, 1].forEach((f) => {
			K.add(BX(2 * fx, 0.24, 0.16), IRON, { p: [0, h + 0.66, f * fz] }).add(BX(2 * fx, 0.1, 0.1), IRON, { p: [0, h + 1, f * fz] }).add(BX(2 * fx, 0.1, 0.1), IRON, { p: [0, h - 0.2, f * fz] });
			[-2, -1, 0, 1, 2].forEach((i) => bell(i * 0.85, h + 0.56, f * fz, [0.78, 0.66, 0.54][k] * [1.15, 0.95, 0.8][Math.abs(i)]));
			for (let i = 0; i < 4; i++) bell((i - 1.5) * 0.85, h - 0.24, f * fz, 0.36 - k * 0.04);
		}));
		bell(0, 23, 0, 1.5);
		[24, 25.8, 27.6].forEach((h) => [-1, 1].forEach((s) => [-1, 1].forEach((f) => { beam([s * fx, h, f * fz], [s * px, h, 0], 0.1, IRON); beam([s * fx, h, f * fz], [s * px, h + 1.8, 0], 0.07, IRON); beam([s * fx, h + 1.8, f * fz], [s * px, h, 0], 0.07, IRON); })));
		// the roof of standing seams: flat sides front and back, a hip to the point at each end
		const E = (k) => [[fx + 0.12, 1.12], [px + 0.55, 0], [fx + 0.12, -1.12], [-fx - 0.12, -1.12], [-px - 0.55, 0], [-fx - 0.12, 1.12]][k % 6], H0 = 29.6, H1 = 33.2, rx = 1.78;
		for (let k = 0; k < 6; k++) {
			const [a, b] = [E(k), E(k + 1)], tip = (q) => [Math.sign(q[0]) * rx, 0];
			K.add(crisp(cloth(1, 1, (u, v) => { const A = [mix(a[0], b[0], u), mix(a[1], b[1], u)], C = [mix(tip(a)[0], tip(b)[0], u), 0]; return [mix(A[0], C[0], v), mix(H0, H1, v), mix(A[1], C[1], v)]; }, k === 2 || k === 5 ? 5 : 1.4, 3.6)), '#3a3f47', { m: 7 });
			beam([a[0], H0, a[1]], [b[0], H0, b[1]], 0.26, IRON);
		}
		K.add(BX(2 * rx + 0.1, 0.14, 0.16), IRON, { p: [0, H1, 0] }).add(EX([[fx, 1], [px + 0.4, 0], [fx, -1], [-fx, -1], [-px - 0.4, 0], [-fx, 1]], 0.06).rotateX(Math.PI / 2), '#3f454b', { p: [0, H0 - 0.05, 0] });
		done();
		solids.round(x, z, 6.55, y - 3, y + 0.42);
		// the arches can be walked through: a jamb to each side of them, the wall over them
		[1, 3, 5, 7].forEach((i) => { const a = ry + (i * Math.PI) / 4; [-1, 1].forEach((k) => solids.box(x, z, a, 1.25, 0.68, y - 1, y + 5, k * 1.33, 2.145)); solids.box(x, z, a, 3.95, 0.68, y + 4.95, y + 14, 0, 2.145); });
		[-1, 1].forEach((s) => solids.box(x, z, ry, 1, 1.7, y - 1, y + 14, s * 2.65, 0));
		[-1, 1].forEach((s) => solids.box(x, z, ry, 2.3, 2.8, y + 13, y + 24.9, s * 2.35, 0));
		solids.box(x, z, ry, 6.2, 1.9, y + 13, y + 29.6);
		solids.box(x, z, ry, 7.2, 2.4, y + 29.3, y + 31.4);
		solids.box(x, z, ry, 5, 1.3, y + 31, y + 33.4);
	};

	/**
	 * Memorial Stadium, laid out by the compass as it stands: +z is south. Two long stands behind brick halls with a
	 * colonnade of paired limestone columns, a tower at each of their ends, a low horseshoe on open piers closing the south
	 * with the screen behind it, benches at the north end, and the glass club building over the west stand.
	 */
	const stadium = (x, z, ry) => {
		const y = at(x, z) - 0.1, RED = '#94553f', DUSK = '#6d3f31', LIME = '#d9ccac', NAVY = '#13294b', ORANGE = '#f0561d', GLASS = '#31506b', WHITE = '#eceeee', ALU = '#aab1b6', SEAT = '#d3d8db', IRON = '#2a2e33';
		O(x, y, z, ry);
		const box = (w, h, d, c, p, m = 0) => K.add(BX(w, h, d), c, { p, m });
		box(37.4, 1, 33, '#c3baa9', [0, -0.35, -0.6]);
		box(14.8, 1, 29, '#4c8f43', [0, -0.25, 1]);
		// ── the field: 100 yards between the goal lines, everything painted flat
		const paint = (w, d, a, b, c, up = 0.27) => K.add(new T.PlaneGeometry(w, d).rotateX(-Math.PI / 2), c, { p: [a, up, b] });
		const W = 9.3, G = 8.7, END = 1.74;
		[-1, 1].forEach((s) => {
			paint(W, END, 0, s * (G + END / 2), ORANGE, 0.268);
			// each name is upright to someone in the middle of the field
			sign('illinois', 7.4, 1.48, [0, 0.29, s * (G + END / 2)], [-Math.PI / 2, 0, s > 0 ? Math.PI : 0]);
			paint(W + 0.6, 0.24, 0, s * (G + END + 0.12), '#ffffff');
			paint(0.3, 2 * (G + END), s * (W / 2 + 0.15), 0, '#ffffff');
			[-1, 1].forEach((e) => paint(0.34, 5.2, s * (W / 2 + 0.5), e * 7.8, ORANGE));
			paint(0.08, 10, s * (W / 2 + 1.1), 0, '#ffffff');
			[-1, 1].forEach((e) => paint(0.76, 0.08, s * (W / 2 + 0.72), e * 5, '#ffffff'));
			for (let i = -9; i < 10; i++) paint(0.24, 0.05, s * 1.2, (i * G) / 10, '#ffffff');
			// goal posts on one bent leg, with nets behind on tall masts
			const q = s * (G + END + 0.1);
			K.add(TUBE([[0, 0.2, q + s * 0.5], [0, 0.7, q + s * 0.5], [0, 1, q + s * 0.3], [0, 1.1, q]], 0.06, 8, 6), '#f2d21f').add(BX(1.7, 0.08, 0.08), '#f2d21f', { p: [0, 1.1, q] });
			[-0.85, 0.85].forEach((a) => box(0.06, 2.4, 0.06, '#f2d21f', [a, 2.3, q]));
			[-1.7, 1.7].forEach((a) => box(0.06, 5, 0.06, IRON, [a, 2.6, q + s * 0.9]));
		});
		for (let i = 0; i <= 10; i++) paint(W, 0.07, 0, (i / 5 - 1) * G, '#ffffff', 0.272);
		// the I at midfield, lying across, inside the outline of the state with its north to the east
		const I = (a, b, h, t) => EX([[-a, -h], [a, -h], [a, -t], [b, -t], [b, t], [a, t], [a, h], [-a, h], [-a, t], [-b, t], [-b, -t], [-a, -t]], 0.01).rotateX(-Math.PI / 2).rotateY(Math.PI / 2);
		K.add(I(0.62, 0.36, 0.86, 0.42), NAVY, { p: [0, 0.28, 0] }).add(I(0.52, 0.26, 0.76, 0.5), ORANGE, { p: [0, 0.295, 0] });
		const STATE = [[-0.35, 1], [0.55, 1], [0.62, 0.8], [0.62, -0.2], [0.5, -0.45], [0.45, -0.75], [0.2, -1], [0, -0.85], [-0.15, -0.6], [-0.35, -0.35], [-0.6, -0.05], [-0.62, 0.2], [-0.45, 0.4], [-0.42, 0.65], [-0.25, 0.85], [-0.35, 1]];
		for (let i = 1; i < STATE.length; i++) { const [a, b] = [STATE[i - 1], STATE[i]].map(([e, n]) => [n * 1.95, 0.29, e * 1.62]); beam(a, b, 0.01, '#ffffff', 0.06); }

		// ── stands
		/** Rows of benches from (x0, y0) up to (x1, y1), `len` long, going away from the field on side s. */
		const rows = (s, x0, x1, y0, y1, n, len, mid, { deep = 0, gates = 9, gate = 0.62 } = {}) => {
			const run = (x1 - x0) / n, up = (y1 - y0) / (n - 1), P = [[x0, deep ? y0 - deep : 0]];
			for (let i = 0; i < n; i++) P.push([x0 + i * run, y0 + i * up], [x0 + (i + 1) * run, y0 + i * up]);
			P.push([x1, deep ? y1 - deep : 0]);
			K.add(EX(P.map(([a, b]) => [s * a, b]), len), ALU, { p: [0, 0, mid] });
			for (let i = 0; i < n; i++) box(run * 0.42, 0.09, len - 0.1, SEAT, [s * (x0 + (i + 0.62) * run), y0 + i * up + 0.08, mid]);
			const slope = Math.atan2(y1 - y0, x1 - x0 - run), L = Math.hypot(x1 - x0 - run, y1 - y0);
			for (let k = 0; k < gates; k++) {
				const q = mid + ((k + 0.5) / gates - 0.5) * len, g = x0 + (x1 - x0) * gate, h = y0 + (y1 - y0) * gate;
				// a stair, and a gate in the seats with a white rail round it
				K.add(BX(L, 0.1, 0.24), '#8b9196', { p: [s * ((x0 + x1 - run) / 2 + run * 0.4), (y0 + y1) / 2 + 0.13, q], r: [0, 0, s * slope] });
				box(0.95, 0.5, 0.86, WHITE, [s * g, h + 0.1, q]);
				box(0.82, 0.52, 0.7, IRON, [s * (g - 0.02), h + 0.11, q]);
			}
		};
		const MID = -0.6, LEN = 24.6;
		[-1, 1].forEach((s) => {
			rows(s, 7.4, 13.2, 0.75, 4.1, 13, LEN + 1, MID + 0.5);
			box(0.08, 0.5, LEN + 1, NAVY, [s * 7.34, 0.52, MID + 0.5]);
			// the dark hall between the decks, its posts and the railing in front of the upper one
			box(0.2, 5.4, LEN, '#3a332f', [s * 14.4, 2.7, MID]);
			box(3.2, 0.2, LEN, '#8d857a', [s * 14, 3.97, MID]);
			for (let i = 0; i < 10; i++) box(0.16, 1.9, 0.16, '#7d7468', [s * 13.3, 5, MID + (i - 4.5) * 2.6]);
		});
		rows(1, 12.7, 17.9, 6, 9.3, 13, LEN, MID, { deep: 0.45, gate: 0.6 });
		box(0.14, 0.62, LEN, WHITE, [12.64, 5.95, MID]);

		// ── the halls on the west and the east
		const face = (s) => put(s * 18, 0, MID, (s * Math.PI) / 2, () => {
			const half = 9.65;
			box(2 * half, 5, 0.8, RED, [0, 2.5, 0.1], 10);
			box(2 * half, 0.6, 0.9, LIME, [0, 0.3, 0.12], 5);
			box(2 * half, 0.14, 0.9, LIME, [0, 4.5, 0.12]);
			box(2 * half, 0.2, 1.5, LIME, [0, 5.05, -0.15]);
			// the colonnade: twenty-six pairs of columns, a second row behind them
			box(2 * half, 3.1, 0.15, DUSK, [0, 6.6, -0.95], 10);
			const bay = (2 * half) / 26;
			for (let i = 0; i < 26; i++) {
				const q = (i - 12.5) * bay;
				[-1, 1].forEach((k) => K.add(CY(0.075, 0.095, 2.7, 8, true), LIME, { p: [q + k * 0.125, 6.6, 0.3] }));
				box(0.5, 0.1, 0.27, LIME, [q, 5.2, 0.3]);
				box(0.48, 0.12, 0.25, LIME, [q, 7.92, 0.3]);
				K.add(CY(0.08, 0.09, 2.8, 6, true), '#a99a7c', { p: [q, 6.6, -0.62] });
			}
			box(2 * half, 0.05, 0.05, IRON, [0, 5.62, 0.24]);
			box(2 * half, 0.5, 1.3, LIME, [0, 8.2, -0.1]);
			box(2 * half, 0.14, 1.65, LIME, [0, 8.52, 0]);
			box(2 * half, 0.6, 1.1, RED, [0, 8.88, -0.1], 10);
			box(2 * half, 0.1, 1.2, LIME, [0, 9.22, -0.1]);
			// eight doors under half-round vents, four small windows between each two
			for (let i = 0; i < 8; i++) {
				const q = (i - 3.5) * 2.4;
				box(1, 2.1, 0.14, LIME, [q, 1.5, 0.52]);
				K.add(CY(0.5, 0.5, 0.14, 16, false).rotateX(Math.PI / 2), LIME, { p: [q, 2.52, 0.52] });
				box(0.62, 1.55, 0.08, GLASS, [q, 1.22, 0.58], 4);
				box(0.05, 1.53, 0.1, LIME, [q, 1.22, 0.6]);
				box(0.6, 0.06, 0.1, LIME, [q, 1.62, 0.6]);
				K.add(new T.CircleGeometry(0.33, 12, 0, Math.PI), IRON, { p: [q, 2.46, 0.6] });
				box(0.3, 0.18, 0.2, WHITE, [q + 1.2, 4.75, 0.62]);
				if (i < 7) [-0.75, -0.25, 0.25, 0.75].forEach((e) => box(0.26, 0.72, 0.06, LIME, [q + 1.2 + e * 0.92, 1.72, 0.5]).add(BX(0.18, 0.64, 0.06), GLASS, { p: [q + 1.2 + e * 0.92, 1.72, 0.52], m: 4 }));
			}
			// a stone pavilion at each end, a little higher, with two columns in its opening
			[-1, 1].forEach((k) => put(k * (half + 1.3), 0, 0.1, 0, () => {
				K.add(slab(rect(-1.3, 0, 1.3, 9.35), [rect(-0.62, 5.15, 0.62, 8.1)], 1.2), LIME, { p: [0, 0, 0], m: 14 });
				box(1.3, 3, 0.1, DUSK, [0, 6.6, -0.55], 10);
				[-0.2, 0.2].forEach((q) => K.add(CY(0.09, 0.11, 2.95, 8, true), LIME, { p: [q, 6.62, 0.25] }));
				box(2.8, 0.16, 1.45, LIME, [0, 8.45, 0.02]);
				box(2.75, 0.16, 1.4, LIME, [0, 9.42, 0]);
				[-0.95, -0.4, 0.4, 0.95].forEach((q) => box(0.34, 0.34, 0.08, '#c2b391', [q, 8.92, 0.6]));
				K.add(new T.TorusGeometry(0.2, 0.05, 5, 14), '#c2b391', { p: [0, 3.9, 0.62] });
				box(1.7, 0.08, 0.08, '#c2b391', [0, 4.6, 0.6]);
				box(1.7, 0.08, 0.08, '#c2b391', [0, 1.2, 0.6]);
			}));
			// the terrace in front of the doors and its steps between stone blocks
			box(24.4, 0.5, 1, '#c9bfae', [0, 0.2, 1.05], 14);
			for (let i = 0; i < 3; i++) box(20.6, 0.36 - i * 0.12, 0.3, i % 2 ? '#d8d0c1' : '#c4bbab', [0, 0.18 - i * 0.06, 1.7 + i * 0.3]);
			for (let i = 0; i < 9; i++) box(0.36, 0.95, 1.1, '#d3c8b2', [(i - 4) * 2.4, 0.4, 2]);
		});
		face(-1);
		face(1);

		// ── the four towers: windows between pilasters towards the ends and the field, medallions, doors outside
		const TX = 14.7, TS = 13.75, TN = -14.95, TW = 7.7, TD = 4.3, TH = 9.8;
		const tower = (s, e) => put(s * TX, 0, e > 0 ? TS : TN, 0, () => {
			box(TW, TH, TD, RED, [0, TH / 2, 0], 10);
			box(TW + 0.7, 1.5, TD + (e > 0 ? 1.2 : 0.4), RED, [0, 0.7, e > 0 ? 0.3 : 0], 10);
			box(TW + 0.8, 0.14, TD + (e > 0 ? 1.3 : 0.5), LIME, [0, 1.5, e > 0 ? 0.3 : 0]);
			[[4.55, 0.14, 0.1], [5.2, 0.2, 0.12], [8.95, 0.22, 0.26]].forEach(([h, t, o]) => box(TW + o, t, TD + o, LIME, [0, h, 0]));
			[-1, 1].forEach((k) => { box(TW + 0.2, 0.3, 0.42, LIME, [0, TH + 0.05, k * (TD / 2 - 0.12)]); box(0.42, 0.3, TD + 0.2, LIME, [k * (TW / 2 - 0.12), TH + 0.06, 0]); });
			box(TW - 0.8, 0.06, TD - 0.8, '#3f4345', [0, TH + 0.02, 0]);
			box(2.5, 0.4, 2.5, '#c9c4b8', [s * -0.5, TH + 0.1, 0]);
			K.add(CY(0.02, 1.65, 0.8, 4).rotateY(Math.PI / 4), '#8fc3c4', { p: [s * -0.5, TH + 0.7, 0], m: 8 });
			const lights = (a, out) => put(0, 0, 0, a, () => {
				box(3.5, 0.24, 0.3, LIME, [0, 5.3, out]);
				[-1.5, -0.5, 0.5, 1.5].forEach((q) => box(0.3, 3.3, 0.24, LIME, [q, 7, out + 0.04]));
				[-1, 0, 1].forEach((q) => {
					box(0.62, 2.2, 0.08, LIME, [q, 6.55, out]);
					box(0.5, 2.1, 0.06, GLASS, [q, 6.55, out + 0.03], 4);
					[-0.12, 0.12].forEach((k) => box(0.03, 2.1, 0.05, LIME, [q + k, 6.55, out + 0.05]));
					[-0.6, 0, 0.6].forEach((k) => box(0.5, 0.03, 0.05, LIME, [q, 6.55 + k, out + 0.05]));
					box(0.52, 0.4, 0.08, '#c2b391', [q, 8.2, out]);
				});
				box(3.6, 0.34, 0.34, LIME, [0, 8.75, out + 0.04]);
				[-1.5, -0.5, 0.5, 1.5].forEach((q) => K.add(LA([[0, 0.7], [0.05, 0.6], [0.16, 0.42], [0.1, 0.24], [0.05, 0.16], [0.14, 0]], 7), LIME, { p: [q, TH + 0.2, out - 0.2] }));
			});
			const medal = (a, out, Q) => put(0, 0, 0, a, () => Q.forEach((q) => K.add(CY(0.2, 0.2, 0.08, 12).rotateX(Math.PI / 2), LIME, { p: [q, 8.35, out + 0.02] })));
			lights(e > 0 ? 0 : Math.PI, TD / 2 + 0.03);
			medal(e > 0 ? 0 : Math.PI, TD / 2, [-3, -2.3, 2.3, 3]);
			lights((-s * Math.PI) / 2, TW / 2 + 0.03);
			medal((s * Math.PI) / 2, TW / 2, [-1.7, -1.02, -0.34, 0.34, 1.02, 1.7]);
			put(0, 0, 0, (s * Math.PI) / 2, () => {
				box(2.7, 0.34, 0.06, LIME, [0, 3.1, TW / 2 + 0.03]);
				[-0.9, 0, 0.9].forEach((q) => { box(0.74, 2.3, 0.16, LIME, [q, 1.3, TW / 2 + 0.36]); box(0.5, 1.9, 0.08, GLASS, [q, 1.2, TW / 2 + 0.43], 4); box(0.04, 1.88, 0.1, LIME, [q, 1.2, TW / 2 + 0.45]); });
			});
			// the floodlights stand on the towers of the east side
			if (s > 0) {
				[[-0.5, -0.5], [0.5, -0.5], [-0.5, 0.5], [0.5, 0.5]].forEach(([a, b]) => beam([1.8 + a, TH, b], [1.8 + a * 0.6, TH + 4.2, b * 0.6], 0.07, '#8b9296'));
				for (let i = 0; i < 4; i++) [-1, 1].forEach((k) => { const t = 0.5 - i * 0.05; beam([1.8 - k * t, TH + i, 0.5 - i * 0.05], [1.8 + k * t, TH + i + 1, 0.5 - i * 0.05], 0.05, '#8b9296'); beam([1.8 - k * t, TH + i, -0.5 + i * 0.05], [1.8 + k * t, TH + i + 1, -0.5 + i * 0.05], 0.05, '#8b9296'); });
				put(1.8, TH + 4.4, 0, e > 0 ? -2.2 : -0.95, () => { for (let r = 0; r < 4; r++) { box(2.6, 0.07, 0.1, '#8b9296', [0, r * 0.36, 0]); for (let i = 0; i < 6; i++) box(0.26, 0.22, 0.12, '#e9eef0', [(i - 2.5) * 0.43, r * 0.36 + 0.02, 0.1]); } });
			}
		});
		[-1, 1].forEach((s) => [-1, 1].forEach((e) => tower(s, e)));

		// ── the club building over the west stand
		rows(-1, 10.7, 12.7, 5.7, 6.9, 5, LEN, MID, { deep: 0.4, gates: 0 });
		box(0.14, 0.6, LEN, WHITE, [-10.62, 5.6, MID]);
		put(0, 0, MID, 0, () => {
			// (from here z is measured from the middle of the hall)
			const grid = (z0, z1, x0, h0, h1, nx, ny, c = '#41525f') => {
				const w = z1 - z0, m = (z0 + z1) / 2, H = h1 - h0;
				box(3.4, H, w, '#cfd3d5', [x0 + 1.75, h0 + H / 2, m]);
				box(0.08, H, w - 0.04, c, [x0, h0 + H / 2, m], 4);
				for (let i = 0; i <= nx; i++) box(0.1, H, i % 2 ? 0.05 : 0.09, '#c9cfd2', [x0 - 0.05, h0 + H / 2, z0 + (w * i) / nx]);
				for (let i = 0; i <= ny; i++) box(0.12, i % 2 ? 0.05 : 0.12, w, '#c9cfd2', [x0 - 0.05, h0 + (H * i) / ny, m]);
				box(3.7, 0.16, w + 0.1, WHITE, [x0 + 1.75, h1 + 0.06, m]);
			};
			box(4, 4.4, 21, RED, [-14.8, 7, 0], 10);
			[-1, 1].forEach((k) => {
				grid(k > 0 ? 4.5 : -9.5, k > 0 ? 9.5 : -4.5, -17.5, 9.2, 13.1, 8, 6);
				grid(k > 0 ? 3.4 : -4.5, k > 0 ? 4.5 : -3.4, -16.9, 9.2, 13, 3, 6);
				grid(k > 0 ? 1.65 : -3.4, k > 0 ? 3.4 : -1.65, -17.2, 9.2, 14.4, 5, 10);
				// a brick shaft with a glass corner closes each end
				box(3.6, 9, 1.5, RED, [-14.6, 10.2, k * 10.35], 10);
				box(3.7, 0.2, 1.6, WHITE, [-14.6, 14.75, k * 10.35]);
				box(0.9, 5.4, 1.4, GLASS, [-16.7, 11.9, k * 10.3], 8);
				box(1, 0.14, 1.5, WHITE, [-16.7, 14.6, k * 10.3]);
				[0, 1, 2].forEach((i) => box(0.9, 0.7, 0.08, GLASS, [-13.6, 8.4 + i * 2, k * 11.12], 4).add(BX(0.8, 5.6, 0.1), WHITE, { p: [-12.85, 11.6, k * 11.08] }));
			});
			grid(-1.65, 1.65, -17.4, 9.2, 15.1, 8, 12);
			// the white porch with the name of the team, one letter to a bay
			box(0.1, 2.9, 4.6, '#bcd6d8', [-17.75, 10.6, 0], 4);
			box(1, 0.28, 5.4, WHITE, [-18, 12.2, 0]);
			box(0.96, 0.2, 5, WHITE, [-18, 9.2, 0]);
			[-2.5, 2.5].forEach((q) => box(0.9, 3.2, 0.36, WHITE, [-18, 10.65, q]));
			for (let i = 1; i < 6; i++) box(0.24, 2.8, 0.14, WHITE, [-18.1, 10.7, (i - 3) * 0.78]);
			box(0.06, 0.5, 4.6, GLASS, [-17.84, 10.15, 0], 4);
			for (let i = 0; i < 6; i++) box(0.9, 0.08, 0.5, '#c6cbce', [-18.55, 12.02, (i - 2.5) * 0.78]);
			put(-17.95, 0, 0, -Math.PI / 2, () => [...'ILLINI'].forEach((c, i) => { word(c, 0.98, (i - 2.5) * 0.78, 11.1, -0.03, NAVY, { fat: 0.3 }); word(c, 0.92, (i - 2.5) * 0.78, 11.1, 0.02, '#c8392b', { fat: 0.2 }); }));
			// towards the field: four floors of glass between white bands, bowed a little, under a wide roof
			const n = 9, w = 20.8 / n;
			for (let i = 0; i < n; i++) {
				const q = (i - (n - 1) / 2) * w, bow = 0.7 * (1 - (q / 11) ** 2), a = Math.atan(-0.127 * q * 0.1);
				put(-12.9 + bow, 0, q, Math.PI / 2 + a, () => {
					for (let f = 0; f < 4; f++) { box(w + 0.04, 0.5, 0.5, WHITE, [0, 7.2 + f * 1.55, 0.05 + f * 0.05]); box(w, 1.1, 0.2, f === 1 ? '#6fa9a8' : GLASS, [0, 8 + f * 1.55, -0.06], 4); [-0.5, 0, 0.5].forEach((e) => box(0.05, 1.1, 0.06, '#dfe3e5', [e * w, 8 + f * 1.55, 0.07])); }
					box(w + 0.1, 0.22, 2, WHITE, [0, 13.45, 0.1]);
				});
			}
			box(4.4, 0.3, 21, WHITE, [-14.6, 13.2, 0]);
			[[-7, 1.6], [-3.4, 1.2], [2.6, 1.4], [7.4, 1.2]].forEach(([q, d]) => box(1.5, 0.6, d, '#d5d9db', [-13.6, 13.7, q]));
			[-8.4, 8.4].forEach((q) => { box(0.1, 1.8, 0.1, '#8b9296', [-12.9, 14.2, q]); for (let r = 0; r < 3; r++) box(0.16, 0.24, 2.2, '#dfe5e8', [-12.8, 14.5 + r * 0.36, q]); });
		});

		// ── the horseshoe: rows round the south end on open piers
		const IN = { R: 10.16, c: 5.24, a: 0.817 }, OUT = { R: 15.4, c: 4.2, a: 0.914 }, round = (u, t) => { const p = (C) => { const a = (u * 2 - 1) * C.a; return [Math.sin(a) * C.R, C.c + Math.cos(a) * C.R]; }, [a, b] = [p(IN), p(OUT)]; return [mix(a[0], b[0], t), mix(a[1], b[1], t)]; };
		const n = 12, lo = 0.75, hi = 3.7, step = (i) => mix(lo, hi, i / (n - 1));
		const ring = (nu, P, c) => K.add(crisp(cloth(nu, P.length - 1, (u, v) => { const [t, h] = P[Math.round(v * (P.length - 1))], [a, b] = round(u, t); return [a, h, b]; }, 26, 1)), c);
		ring(30, [[0, 0], ...[...Array(n)].flatMap((_, i) => [[i / n, step(i)], [(i + 1) / n, step(i)]])], ALU);
		for (let i = 0; i < n; i++) ring(30, [[(i + 0.35) / n, step(i) + 0.1], [(i + 0.8) / n, step(i) + 0.1]], SEAT);
		ring(30, [[1, hi], [1, hi + 0.35], [1.04, hi + 0.35], [1.04, hi - 0.55], [0.98, hi - 0.55]], '#dcd7cb');
		ring(30, [[0.98, hi - 0.55], [0.72, 1.9], [0.72, 0]], '#7c4a3a');
		for (let i = 0; i < 25; i++) { const [a, b] = round((i + 0.5) / 25, 0.99); K.add(BX(0.24, hi - 0.6, 0.3), '#d9d2c2', { p: [a, (hi - 0.6) / 2, b], r: [0, Math.atan2(a, b - 4.2), 0] }); }
		for (let i = 0; i < 8; i++) { const u = (i + 0.5) / 8, [a, b] = round(u, 0.5), t = Math.atan2(a, b - 4.8); K.add(BX(0.74, 0.5, 0.8), WHITE, { p: [a, 2.25, b], r: [0, t, 0] }).add(BX(0.6, 0.52, 0.7), IRON, { p: [a, 2.26, b], r: [0, t, 0] }); const p = round(u, 0.03), q = round(u, 0.97); beam([p[0], lo + 0.13, p[1]], [q[0], hi + 0.13, q[1]], 0.08, '#8b9196', 0.2); }

		// ── the benches at the north end, up on steel, and the low buildings beside them
		put(0.6, 0, 0, Math.PI / 2, () => {
			rows(1, 13.5, 15.4, 0.9, 1.9, 4, 14.6, 0, { deep: 0.4, gates: 6, gate: 0.98 });
			rows(1, 15.7, 19.9, 2.7, 5.4, 11, 14.6, 0, { deep: 0.35, gates: 0 });
			for (let i = 0; i < 5; i++) K.add(BX(4.9, 0.08, 0.24), '#8b9196', { p: [17.6, 4.15, (i - 2) * 3], r: [0, 0, 0.6] });
			box(0.12, 0.8, 14.6, WHITE, [15.62, 2.6, 0]);
			box(0.1, 0.5, 14.6, ORANGE, [20, 5.9, 0]);
			for (let i = 0; i < 8; i++) { const q = (i - 3.5) * 2; box(0.18, 4.9, 0.18, '#868d91', [19.7, 2.5, q]); box(0.18, 2.6, 0.18, '#868d91', [16.4, 1.3, q]); beam([16.4, 0.4, q], [19.7, 4.4, q], 0.1, '#868d91'); }
		});
		box(3.4, 2.4, 5, RED, [-9, 1.2, -16.2], 10);
		box(3.5, 0.14, 5.1, LIME, [-9, 2.42, -16.2]);
		// a striped canopy on the terrace of the north-west corner
		for (let i = 0; i < 12; i++) K.add(crisp(cloth(1, 1, (u, v) => { const e = (k) => { const s = ((k % 12) + 12) % 12, q = (s % 3) / 1.5 - 1, f = Math.floor(s / 3); return [[q, 1], [1, -q], [-q, -1], [-1, q]][f]; }, a = e(i), b = e(i + 1); return [mix(mix(a[0], b[0], u) * 1.25, 0, v), mix(3.7, 4.5, v), mix(mix(a[1], b[1], u) * 1.25, 0, v)]; })), i % 2 ? '#ffffff' : '#d8402c', { p: [-9, 0, -16] });
		[[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([a, b]) => box(0.08, 1.3, 0.08, IRON, [-9 + a * 1.2, 3.1, -16 + b * 1.2]));
		box(2.6, 2.8, 5.6, '#8f7c70', [9.6, 1.4, -16.4], 10);
		box(2.7, 0.16, 5.7, '#55595c', [9.6, 2.86, -16.4]);

		// ── the screen behind the horseshoe: pictures to the field, the name of the stadium to the street
		put(0, 0, 21.1, 0, () => {
			box(8, 4.4, 0.9, '#17191d', [0, 6.3, 0]);
			box(8.2, 0.16, 1.1, '#2b2f34', [0, 8.56, 0]);
			[-3.1, -1.15, 1.15, 3.1].forEach((q) => box(0.52, 4.2, 0.8, '#e4e4df', [q, 2.05, 0]));
			[-2.1, 2.1].forEach((q) => box(2.5, 0.4, 0.86, '#e4e4df', [q, 3.6, 0]));
			word('MEMORIAL STADIUM', 0.4, 0, 8, 0.48, '#f0702d', { gap: 0.35 });
			word('HOME OF THE', 0.3, 0, 7.05, 0.48, '#f2f2f0', { gap: 0.3 });
			word('FIGHTING ILLINI', 0.62, 0, 5.75, 0.48, '#f0602a', { fat: 0.24, gap: 0.12 });
			word('I', 0.85, 0, 9.1, 0, '#f0602a', { fat: 0.3, deep: 0.3 });
			box(7.4, 3.8, 0.08, NAVY, [0, 6.3, -0.46]);
			sign('illinois', 6.8, 1.36, [0, 6.5, -0.52], [0, Math.PI, 0], 6);
			box(7.4, 0.24, 0.06, ORANGE, [0, 4.9, -0.5]);
		});

		// ── Red Grange running with the ball, on his block of stone before the middle of the west hall
		put(-21.9, 0, MID, -Math.PI / 2, () => {
			const B0 = '#5d4632';
			box(5, 0.9, 0.5, RED, [0, 0.4, -0.7], 10);
			box(5.2, 0.12, 0.66, LIME, [0, 0.9, -0.7]);
			box(1.1, 1.3, 0.9, LIME, [0, 0.6, 0], 5);
			box(0.8, 0.4, 0.04, IRON, [0, 0.8, 0.46]);
			const limb = (a, b, r) => K.add(TUBE([a, a.map((q, i) => (q + b[i]) / 2), b], r, 3, 6), B0, { k: 1 });
			limb([0.05, 2.05, 0], [-0.1, 1.65, 0.3], 0.1); limb([-0.1, 1.65, 0.3], [-0.02, 1.28, 0.1], 0.07);
			limb([-0.05, 2.05, 0], [0.16, 1.75, 0.02], 0.1); limb([0.16, 1.75, 0.02], [0.32, 1.95, -0.3], 0.07);
			K.add(CY(0.21, 0.15, 0.6, 8), B0, { p: [0, 2.32, 0.04], r: [0.2, 0, 0.1], k: 1 }).add(ball(0.15), B0, { p: [-0.03, 2.8, 0.12], k: 1 }).add(CY(0.17, 0.17, 0.08, 8), B0, { p: [-0.03, 2.84, 0.1], k: 1 });
			limb([-0.18, 2.52, 0.08], [-0.34, 2.24, 0.16], 0.065); limb([-0.34, 2.24, 0.16], [-0.12, 2.18, 0.3], 0.055);
			K.add(ball(0.11), B0, { p: [-0.2, 2.26, 0.3], s: [1.6, 1, 1], k: 1 });
			limb([0.18, 2.52, 0.08], [0.5, 2.42, 0.1], 0.065); limb([0.5, 2.42, 0.1], [0.82, 2.3, 0.22], 0.05);
		});
		done();

		// ── what is solid
		const hard = (w, d, a, b, lo1, hi1) => solids.box(x, z, ry, w, d, y + lo1, y + hi1, a, b);
		[-1, 1].forEach((s) => {
			for (let i = 0; i < 4; i++) hard(1.5, LEN + 1, s * (8.1 + i * 1.45), MID + 0.5, -3, 1.45 + i * 0.9);
			hard(1.8, LEN + 0.2, s * 18, MID, -3, 9.4);
			hard(1.4, 5.2, s * 17.95, MID - 0.05 - 10.9, -3, 9.6);
			hard(1.4, 2.7, s * 17.95, MID + 10.95, -3, 9.6);
			[[TS, 1], [TN, -1]].forEach(([q, e]) => { hard(TW + 0.3, TD + 0.3, s * TX, q, -3, TH + 0.4); hard(TW + 0.8, TD + (e > 0 ? 1.3 : 0.5), s * TX, q + (e > 0 ? 0.3 : 0), -3, 1.6); if (s < 0) hard(TW - 1, TD - 0.8, s * TX, q, 9, TH + 1.1); });
			hard(1.1, 24.4, s * 19.05, MID, -3, 0.47);
			for (let i = 0; i < 9; i++) hard(1.2, 0.4, s * 20, MID + (i - 4) * 2.4, -3, 0.9);
		});
		hard(0.4, 0.4, 0, G + END + 0.6, 0, 3.6);
		hard(0.4, 0.4, 0, -G - END - 0.6, 0, 3.6);
		[-1, 1].forEach((e) => { hard(1.9, 0.3, 0, e * (G + END + 0.1), 0.9, 3.6); [-1.7, 1.7].forEach((a) => hard(0.2, 0.2, a, e * (G + END + 1), 0, 5.2)); });
		// the upper deck of the east side, in steps; the club building on the west
		for (let i = 0; i < 4; i++) hard(1.45, LEN, 13.3 + i * 1.4, MID, 3, 7.2 + i * 0.85);
		hard(3.2, LEN, -12.6, MID, 3, 7.3);
		hard(6.4, 23, -14.9, MID, 5, 13.8);
		hard(1.1, 5.5, -18.2, MID, 9, 12.5);
		hard(4.4, 7, -15.4, MID, 13, 15.3);
		hard(4.4, 1.8, -15, MID + 10.35, 13, 15);
		hard(4.4, 1.8, -15, MID - 10.35, 13, 15);
		[-8.4, 8.4].forEach((q) => hard(0.5, 2.3, -12.85, MID + q, 13, 15.6));
		[TS, TN].forEach((q) => { hard(1.3, 1.3, TX + 1.8, q, 9, 14); hard(2.8, 2.8, TX + 1.8, q, 13.9, 15.8); hard(3, 3, TX - 0.5, q, 9, 10.9); });
		for (let i = 0; i < 10; i++) for (let k = 0; k < 3; k++) {
			const Q = [round(i / 10, k / 3), round((i + 1) / 10, k / 3), round((i + 1) / 10, (k + 1) / 3 + 0.02), round(i / 10, (k + 1) / 3 + 0.02)];
			solids.outline(Q, x, z, ry, y - 3, y + [1.75, 2.8, 4.1][k]);
		}
		for (let i = 0; i < 4; i++) hard(14.8, 1.75, 0.6, -14.2 - i * 1.65, -3, [2.1, 3.7, 4.8, 6.2][i]);
		hard(3.5, 5.1, -9, -16.2, -3, 4.5);
		hard(2.7, 5.7, 9.6, -16.4, -3, 3);
		hard(8.2, 1.1, 0, 21.1, -3, 8.7);
		hard(0.7, 0.5, 0, 21.1, 8, 9.6);
		hard(5.2, 0.7, -21.2, MID, -3, 1);
		solids.box(x, z, ry, 1, 1.2, y - 3, y + 3.1, -21.9, MID);
	};

	/**
	 * State Farm Center, once the Assembly Hall: a white dome of folded concrete on a ring of folded struts, over a skirt of
	 * slanting glass and a broad deck. +z is its main (west) entrance: the glazed lobby and the old canopy on four piers.
	 */
	const stateFarm = (x, z, ry = 0) => {
		const y = at(x, z) - 0.1, R = 13, LOW = 0.82, CON = '#a9a294', DARK = '#aaa08e', PALE = '#cbc5b8', NAVY = '#13294b', GLASS = '#33505c', WHITE = '#eef0ee';
		O(x, y, z, ry);
		// everything is drawn a little taller than it stands: the hall is five times as wide as high
		K.base.scale(new T.Vector3(1, LOW, 1));
		const box = (w, h, d, c, p, m = 0) => K.add(BX(w, h, d), c, { p, m }),
			spin = (a, r, f) => put(Math.sin(a) * r, 0, Math.cos(a) * r, a, f);
		K.add(CY(18.3, 18.6, 1, 64), '#cfc8b9', { p: [0, -0.24, 0], m: 14 });
		// ── the deck, with a railing and thin poles along its edge, and slots of window in its wall
		const DECK = 2.1, DR = 14.7;
		K.add(CY(DR, DR, DECK, 72, true), PALE, { p: [0, DECK / 2, 0], m: 14 }).add(new T.RingGeometry(10, DR, 72, 1).rotateX(-Math.PI / 2), '#c3bcad', { p: [0, DECK, 0], m: 14 });
		K.add(new T.TorusGeometry(DR - 0.1, 0.09, 4, 72), '#b7b0a2', { p: [0, DECK + 0.05, 0], r: [Math.PI / 2, 0, 0] }).add(new T.TorusGeometry(DR - 0.15, 0.03, 4, 72), '#6f7478', { p: [0, DECK + 0.62, 0], r: [Math.PI / 2, 0, 0] });
		for (let i = 0; i < 48; i++) spin(((i + 0.5) / 48) * TAU, DR - 0.15, () => box(0.05, i % 3 ? 0.6 : 1.5, 0.05, '#6f7478', [0, DECK + (i % 3 ? 0.3 : 0.75), 0]));
		for (let i = 0; i < 24; i++) { const a = ((i + 0.5) / 24) * TAU; if (Math.cos(a) < 0.84 && Math.abs(Math.sin(a) ** 2 - 0.75) > 0.12 && Math.cos(a) > -0.98) spin(a, DR, () => box(2.3, 0.24, 0.08, GLASS, [0, 1.25, 0], 4)); }
		// ── the skirt of glass, wider at its foot
		const G0 = 11.55, G1 = 10.3, GT = 4.15;
		K.add(CY(G1, G0, GT - DECK, 72, true), GLASS, { p: [0, (GT + DECK) / 2, 0], m: 4 });
		for (let i = 0; i < 72; i++) { const a = (i / 72) * TAU, s = Math.sin(a), c = Math.cos(a); beam([s * (G0 + 0.02), DECK, c * (G0 + 0.02)], [s * (G1 + 0.02), GT, c * (G1 + 0.02)], 0.05, '#c3cbcd'); const t = [0.38, 0.62, 0.5][i % 3], r = mix(G0, G1, t) + 0.02, b = a + TAU / 72; beam([s * r, mix(DECK, GT, t), c * r], [Math.sin(b) * r, mix(DECK, GT, t), Math.cos(b) * r], 0.045, '#c3cbcd'); }
		// ── twenty-four folded struts, flat below, with deep pockets between them, up to the ring
		const N = 24, Q = [0, 0.27, 0.36, 0.64, 0.73, 1], T0 = [1, 1, 0, 0, 1, 1];
		K.add(crisp(cloth(N * 5, 3, (u, v) => {
			const k = Math.round(u * N * 5), a = ((Math.floor(k / 5) + Q[k % 5]) / N) * TAU, rib = T0[k % 5], w = Math.round(v * 3), [r, h] = rib ? [[10.1, 3.72], [10.95, 4.1], [12.1, 4.86], [13, 5.36]][w] : [[10.15, 4.9], [11, 5.1], [12.05, 5.28], [13, 5.36]][w];
			return [Math.sin(a) * r, h, Math.cos(a) * r];
		}, 80, 3)), DARK, { m: 1 });
		K.add(CY(10, 10, 3, 48, true), '#5b4a3f', { p: [0, 3.6, 0] });
		K.add(CY(R + 0.12, R + 0.04, 0.72, 96, true), CON, { p: [0, 5.7, 0], m: 1 }).add(new T.RingGeometry(12.2, R + 0.12, 96, 1).rotateX(-Math.PI / 2), CON, { p: [0, 6.06, 0] });
		// ── the dome: twenty-four great folds from the crown, each dividing in two on its way down
		const flat = Math.sqrt(1 - (12.9 / 13.7) ** 2);
		K.add(cloth(N * 12, 16, (u, v) => {
			const a = u * TAU, t = v ** 0.85, r = mix(12.9, 0.75, t), q = r / 12.9, h = (Math.sqrt(1 - (r / 13.7) ** 2) - flat) / (1 - flat);
			const one = Math.abs(Math.sin((a * N) / 2)), two = Math.abs(Math.sin(a * N)), s = Math.min(1, Math.max(0, (q - 0.42) / 0.36)), k = s * s * (3 - 2 * s);
			const amp = mix(0.5 * Math.min(1, q / 0.3), 0.42, k) * Math.min(1, (1 - q) / 0.16) ** 0.7;
			return [Math.sin(a) * r, 6.02 + 3.7 * h + amp * (mix(one, two, k) - 0.45), Math.cos(a) * r];
		}), WHITE, { m: 1 });
		for (let i = 0; i < 96; i++) spin(((i + 0.5) / 96) * TAU, 12.62, () => K.add(BX(0.42, 0.24, 0.3), '#dfe1df', { p: [0, 6.14, 0], r: [0.5, 0, 0] }));
		K.add(CY(0.95, 1.15, 0.3, 24), '#e3e5e3', { p: [0, 9.75, 0] }).add(CY(0.6, 0.6, 0.2, 16), '#b9bdbd', { p: [0, 9.92, 0] });
		[-1, 1].forEach((s) => K.add(BX(0.26, 0.55, 0.5), WHITE, { p: [s * 0.45, 10.1, 0], r: [0, 0, -s * 0.5] }));
		// ── white exits on the deck, one to each quarter
		[1, 3, 5, 7].forEach((i) => spin((i * Math.PI) / 4, 12, () => { box(2.3, 1.2, 1.5, '#e4e5e1', [0, DECK + 0.6, -0.25]); box(2.6, 0.16, 1.9, WHITE, [0, DECK + 1.26, -0.1]); [-0.5, 0, 0.5].forEach((q) => box(0.4, 0.95, 0.06, '#9aa5a8', [q, DECK + 0.5, 0.52])); }));
		// ── stairs from the plaza up to the deck, between walls
		const FLIGHTS = [1, 2, 4, 5].map((i) => (i * Math.PI) / 3);
		FLIGHTS.forEach((a) => spin(a, 0, () => {
			for (let i = 0; i < 8; i++) box(4, DECK - 0.25 * i, 0.36, i % 2 ? '#d6cfc1' : '#c2baab', [0, (DECK - 0.25 * i) / 2 - 0.02, DR + 0.1 + i * 0.34], 14);
			[-2.2, 2.2].forEach((q) => { K.add(EX([[0, 0], [2.9, 0], [2.9, 0.9], [0, DECK + 0.65]], 0.3).rotateY(-Math.PI / 2), PALE, { p: [q, 0, DR - 0.05] }); });
			box(0.05, 0.05, 3.3, '#6f7478', [0, 0, 0]);
			beam([0, DECK + 0.75, DR], [0, 1, DR + 2.7], 0.05, '#6f7478');
		}));
		// low walls that bend round the plaza between the stairs
		[0.62, 1.57, 2.55, 3.73, 4.71, 5.66].forEach((a) => { for (let i = -3; i < 4; i++) spin(a + i * 0.06, 16.6, () => box(1.06, 0.55, 0.28, '#bdb6a7', [0, 0.5, 0])); });

		// ── the west front: a lobby with a bowed wall of glass, a band with the name, sloping lights in its roof
		const bow = (q) => 16.4 - q * q * 0.035;
		box(9.8, 3.1, 2.6, '#8a8478', [0, 1.6, 14.2]);
		for (let i = 0; i < 9; i++) {
			const q = (i - 4) * 1.1, a = Math.atan(-0.07 * q);
			put(q, 0, bow(q), -a, () => {
				box(1.14, 2.2, 0.1, '#d8b878', [0, 1.35, -0.3], 4);
				box(1.14, 0.95, 0.12, '#3d6b86', [0, 2.95, -0.05], 4);
				[-0.55, 0].forEach((e) => box(0.05, 2.2, 0.08, '#e3e6e4', [e, 1.35, -0.22]));
				box(1.14, 0.08, 0.1, '#e3e6e4', [0, 2.28, -0.22]);
				[2.48, 3.44].forEach((h) => box(1.2, 0.12, 0.5, WHITE, [0, h, -0.12]));
				if (i % 4 === 0) box(0.4, 2.3, 0.3, '#8a8478', [0, 1.4, -0.25]);
				// the roof falls towards the hall in ribs of glass and white
				K.add(BX(1.02, 0.1, 2.9), i % 2 ? '#dfe3e2' : '#41606c', { p: [0, 3.35, -1.5], r: [0.09, 0, 0], m: i % 2 ? 0 : 4 }).add(BX(0.1, 0.24, 2.9), WHITE, { p: [-0.55, 3.42, -1.5], r: [0.09, 0, 0] });
			});
		}
		// the canopy of folded concrete: four piers that widen upwards, a low pyramid on each
		[-1.5, -0.5, 0.5, 1.5].forEach((i) => put(i * 4, 0, 18 - i * i * 0.36, i * 0.08, () => {
			K.add(CY(1.05 * Math.SQRT1_2 * 1.5, 0.78 * Math.SQRT1_2 * 1.5, 2.3, 4).rotateY(Math.PI / 4), '#b5ad9d', { p: [0, 1.35, 0], s: [1, 1, 0.75], m: 1 });
			box(1.5, 0.22, 1.35, '#c9c1b1', [0, 1.85, 0]);
			K.add(crisp(CY(0.14, 2.05 * Math.SQRT2, 0.95, 4).rotateY(Math.PI / 4)), '#9b9080', { p: [0, 3.12, 0], s: [0.95, 1.25, 0.66], m: 1 });
			box(4.14, 0.12, 2.82, '#a59b89', [0, 2.56, 0]);
			[-1.3, 1.3].forEach((q) => K.add(CY(0.12, 0.12, 0.04, 8), '#ffe2a0', { p: [q, 2.44, 0.4], m: 6 }));
		}));
		box(9, 0.62, 0.14, NAVY, [0, 3.95, 16.62]);
		[-3, 0, 3].forEach((q) => box(0.1, 0.7, 0.1, '#8a8f92', [q, 3.6, 16.52]));
		word('STATE FARM CENTER', 0.4, 0.35, 3.95, 16.7, '#ffffff', { gap: 0.22 });
		[[0, 0.13], [-0.13, -0.09], [0.13, -0.09]].forEach(([a, b]) => K.add(CY(0.13, 0.13, 0.06, 12).rotateX(Math.PI / 2), '#ffffff', { p: [-4.05 + a, 3.95 + b, 16.72], s: [1.25, 1, 1] }));
		// ── the east front: a dark portal in the wall of the deck and a flat canopy on branching posts
		put(0, 0, -DR, Math.PI, () => {
			box(4.6, 2.8, 1, '#6c6d6e', [0, 1.4, 0.1]);
			[-1, 0, 1].forEach((q) => { box(0.95, 2.4, 0.1, '#dfe3e3', [q * 1.15, 1.4, 0.6]); box(0.8, 2.25, 0.08, GLASS, [q * 1.15, 1.38, 0.64], 4); box(0.05, 2.25, 0.1, '#dfe3e3', [q * 1.15, 1.38, 0.66]); });
			box(4.8, 0.16, 2.9, '#e0dfd8', [0, 2.88, 2]);
			box(3.2, 0.06, 2, '#a9c3c8', [0, 3, 2], 4);
			[-1.8, 1.8].forEach((q) => { box(0.2, 2, 0.2, '#cfcabd', [q, 1.1, 2.8]); [-1, 1].forEach((s) => beam([q, 2, 2.8], [q + s * 0.45, 2.8, 2.8 + s * 0.3], 0.14, '#cfcabd')); });
			word('STATE FARM CENTER', 0.36, 0, 3.2, 3.4, '#d0402c', { gap: 0.2 });
		});
		// ── lamps with banners round the plaza
		[0.42, 1.31, 1.83, 2.75, 3.53, 4.45, 4.97, 5.86].forEach((a, i) => spin(a, 17.6, () => { K.add(CY(0.05, 0.07, 4, 6), '#5d6266', { p: [0, 2.2, 0] }).add(CY(0.34, 0.12, 0.16, 10), '#fff1cf', { p: [0, 4.25, 0], m: 6 }); [-1, 1].forEach((s) => box(0.5, 1, 0.04, (i + (s > 0)) % 2 ? '#f0561d' : NAVY, [s * 0.32, 3.2, 0])); }));
		done();
		// ── what is solid
		solids.round(x, z, DR, y - 3, y + LOW * DECK);
		solids.round(x, z, G0 + 0.05, y, y + LOW * 4.3);
		solids.round(x, z, R + 0.15, y + LOW * 3.75, y + LOW * 6.4);
		solids.round(x, z, 11.2, y + LOW * 6, y + LOW * 7.6);
		solids.round(x, z, 9, y + LOW * 7, y + LOW * 8.9);
		solids.round(x, z, 6, y + LOW * 8, y + LOW * 9.9);
		solids.round(x, z, 1.2, y + LOW * 9, y + LOW * 10.4);
		const local = (a, r) => [x + Math.sin(a + ry) * r, z + Math.cos(a + ry) * r];
		[1, 3, 5, 7].forEach((i) => { const [a, b] = local((i * Math.PI) / 4, 12); solids.box(a, b, ry + (i * Math.PI) / 4, 2.6, 2, y + LOW * 1, y + LOW * 3.5); });
		FLIGHTS.forEach((a) => {
			for (let i = 0; i < 8; i++) solids.box(x, z, ry + a, 4.1, 0.4, y - 2, y + LOW * (DECK - 0.25 * i), 0, DR + 0.1 + i * 0.34);
			[-2.2, 2.2].forEach((q) => { solids.box(x, z, ry + a, 0.34, 1.5, y - 2, y + LOW * (DECK + 0.65), q, DR + 0.7); solids.box(x, z, ry + a, 0.34, 1.5, y - 2, y + LOW * 1.9, q, DR + 2.1); });
		});
		[0.62, 1.57, 2.55, 3.73, 4.71, 5.66].forEach((a) => { for (let i = -1; i < 2; i++) { const [p, q] = local(a + i * 0.14, 16.6); solids.box(p, q, ry + a + i * 0.14, 2.4, 0.4, y - 2, y + LOW * 0.8); } });
		// (it runs in under the dome, so that nobody is caught between the two)
		solids.box(x, z, ry, 10, 6.4, y - 3, y + LOW * 3.8, 0, 12);
		solids.box(x, z, ry, 10, 1.6, y - 3, y + LOW * 4.3, 0, 15.98);
		[-1.5, -0.5, 0.5, 1.5].forEach((i) => { solids.box(x, z, ry, 1.7, 1.3, y - 3, y + LOW * 2.6, i * 4, 18 - i * i * 0.36); solids.box(x, z, ry, 4.3, 3, y + LOW * 2.4, y + LOW * 3.1, i * 4, 18 - i * i * 0.36); });
		solids.box(x, z, ry, 4.8, 1.4, y - 3, y + LOW * 2.85, 0, -DR);
		solids.box(x, z, ry, 4.9, 3, y + LOW * 2.75, y + LOW * 3.05, 0, -DR - 2);
		[-1.8, 1.8].forEach((q) => solids.box(x, z, ry, 0.4, 0.4, y - 2, y + LOW * 2.6, q, -DR - 2.8));
		[0.42, 1.31, 1.83, 2.75, 3.53, 4.45, 4.97, 5.86].forEach((a) => { const [p, q] = local(a, 17.6); solids.round(p, q, 0.2, y - 2, y + LOW * 4.4, true); });
	};
	return { union, carillon, stadium, stateFarm };
}
