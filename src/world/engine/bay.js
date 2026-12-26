// NVIDIA's headquarters and the Golden Gate Bridge.
import * as T from 'three';
import { masonry } from './taiwan.js';

export function bay(K, at, B, solids, sign) {
	const { BX, CY, SP, TUBE, O, V } = B,
		{ put, cloth, mix } = masonry(K, B),
		done = () => K.base.identity();
	/** A straight round bar between two points. */
	const bar = (a, b, r, c = '#fbfbf8', n = 6) => {
		const p = V(...a), q = V(...b), g = CY(r, r, p.distanceTo(q), n);
		g.applyQuaternion(new T.Quaternion().setFromUnitVectors(V(0, 1, 0), q.clone().sub(p).normalize()));
		K.add(g, c, { p: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2] });
	};

	/**
	 * NVIDIA's campus. Behind, the low black building under a faceted roof that rises to a peak, with a long stair
	 * between grass banks; in front and to the side, the white trellis: funnels of triangles on branching trees.
	 */
	const nvidia = (x, z, ry) => {
		const y = at(x, z) - 0.1,
			BLACK = '#1d2126';
		O(x, y, z, ry);
		// ── the building ──
		const W = 34, zb = -9, // width, and how far back its middle stands
			// the roof's front and back edges and its ridge, from left to right
			xs = [-19, -12.6, -6.4, 0, 6.4, 12.6, 19],
			eave = [4.2, 5.2, 6.8, 8.2, 6.8, 5.2, 4.2],
			crest = [4.7, 6.5, 7.3, 9.1, 7.3, 6.5, 4.7],
			fz = [5.4, 7.2, 6.4, 8.6, 6.4, 7.2, 5.4];
		const F = xs.map((a, i) => [a, eave[i], zb + fz[i]]), M = xs.map((a, i) => [a, crest[i], zb]), Q = xs.map((a, i) => [a, eave[i], zb - fz[i]]);
		const facet = (a, b, c, col) => {
			const g = new T.BufferGeometry();
			g.setAttribute('position', new T.Float32BufferAttribute([...a, ...b, ...c], 3));
			g.setAttribute('uv', new T.Float32BufferAttribute([0, 0, 1, 0, 0, 1], 2));
			g.computeVertexNormals();
			K.add(g, col);
		};
		for (let i = 0; i < 6; i++) {
			const up = i % 2;
			[[F, M, 1], [M, Q, 1]].forEach(([A, C], k) => {
				const tint = ['#2a2f36', '#343a42', '#23272d', '#3d444d'];
				if (up) { facet(A[i], A[i + 1], C[i + 1], tint[(i + k) % 4]); facet(A[i], C[i + 1], C[i], tint[(i + k + 1) % 4]); } else { facet(A[i], A[i + 1], C[i], tint[(i + k + 2) % 4]); facet(A[i + 1], C[i + 1], C[i], tint[(i + k + 3) % 4]); }
			});
			// the underside, and the thin white edge that draws the roof's outline
			[F, Q].forEach((A, k) => { const lo = (p) => [p[0], p[1] - 0.34, p[2]], c0 = [xs[i], eave[i] - 1, zb], c1 = [xs[i + 1], eave[i + 1] - 1, zb]; if (k) { facet(lo(A[i]), lo(A[i + 1]), c1, BLACK); facet(lo(A[i]), c1, c0, BLACK); } else { facet(lo(A[i + 1]), lo(A[i]), c0, BLACK); facet(lo(A[i + 1]), c0, c1, BLACK); } });
			[F, Q].forEach((A) => { bar(A[i], A[i + 1], 0.2, '#f4f5f3'); bar([A[i][0], A[i][1] - 0.26, A[i][2]], [A[i + 1][0], A[i + 1][1] - 0.26, A[i + 1][2]], 0.12, '#cfd2d2'); });
			// skylights, small triangles of glass
			const m = [(xs[i] + xs[i + 1]) / 2, (crest[i] + crest[i + 1] + eave[i] + eave[i + 1]) / 4 + 0.2, zb + (fz[i] + fz[i + 1]) / 4];
			K.add(new T.ConeGeometry(0.95, 0.24, 3), '#8fb7c9', { p: [m[0], m[1] + 0.1, m[2]], m: 4 }).add(new T.ConeGeometry(0.95, 0.24, 3), '#8fb7c9', { p: [m[0], m[1] + 0.1, 2 * zb - m[2]], m: 4 });
		}
		[-1, 1].forEach((s) => { const i = s < 0 ? 0 : 6; [[F[i], M[i]], [M[i], Q[i]]].forEach(([a, b]) => bar(a, b, 0.2, '#f4f5f3')); });
		// dark glass set back, leaning, with black mullions
		[[1, 4.4], [-1, -4.4]].forEach(([s, d]) => {
			K.add(cloth(24, 1, (u, v) => { const a = (s > 0 ? u - 0.5 : 0.5 - u) * (W - 3), h = 5 + 2.5 * Math.max(0, 1 - Math.abs(a) / 12) - Math.max(0, Math.abs(a) - 12) * 0.25; return [a, v * h, zb + d + s * v * 0.7]; }, W, 6), '#26343f', { m: 4 });
			for (let i = 0; i <= 14; i++) { const a = (i / 14 - 0.5) * (W - 3), h = 4.8 + 2.5 * Math.max(0, 1 - Math.abs(a) / 12) - Math.max(0, Math.abs(a) - 12) * 0.25; bar([a, 0, zb + d + s * 0.06], [a, h, zb + d + s * 0.76], 0.07, BLACK, 4); }
			K.add(BX(W - 3, 0.12, 0.3), '#3a4650', { p: [0, 1.4, zb + d + s * 0.18] }).add(BX(W - 3, 0.12, 0.3), '#3a4650', { p: [0, 4, zb + d + s * 0.52] }).add(BX(W - 3, 0.2, 0.3), BLACK, { p: [0, 2.7, zb + d + s * 0.36] });
		});
		[-1, 1].forEach((s) => K.add(BX(0.4, 4.2, 8.8), '#26343f', { p: [s * (W / 2 - 1.5), 2.1, zb], m: 4 }));
		K.add(BX(4.6, 3, 0.4), '#0f1216', { p: [0, 1.5, zb + 4.9] }).add(BX(4, 0.24, 0.5), '#ffe9b8', { p: [0, 3, zb + 4.95], m: 6 });
		K.add(BX(W + 4, 1.4, 20), '#cfcabf', { p: [0, -0.55, zb + 1], m: 5 });
		// the stair up between the banks, and slim lamps along it
		for (let i = 0; i < 9; i++) K.add(BX(5, 0.16 * (9 - i) + 0.6, 0.62), '#c6c3bb', { p: [0, (0.16 * (9 - i)) / 2 - 0.3 - 0.7, zb + 11.2 + i * 0.62], m: 5 });
		[-1, 1].forEach((s) => {
			[0, 1].forEach((i) => K.add(CY(0.06, 0.09, 5, 8), '#4b5057', { p: [s * 2.9, 2.4, zb + 8 + i * 3.4] }).add(CY(0.62, 0.62, 0.09, 24), '#4b5057', { p: [s * 2.9, 4.9, zb + 8 + i * 3.4] }).add(CY(0.5, 0.5, 0.05, 24), '#fff1c8', { p: [s * 2.9, 4.84, zb + 8 + i * 3.4], m: 6 }));
			// grass banks: soft mounds against the glass
			K.add(SP(1, 32, 16), '#7dae4c', { p: [s * 9.6, -0.5, zb + 7.4], s: [6, 2.1, 3.1] });
		});
		// the low wall that carries the name
		K.add(BX(9, 1.9, 0.6), '#a9a8a3', { p: [8, 0.75, zb + 15.6], m: 5 }).add(BX(6.4, 1.9, 0.6), '#a9a8a3', { p: [-6.8, 0.75, zb + 15.6], m: 5 }).add(BX(8, 1.5, 0.08), '#d9d8d3', { p: [8, 0.88, zb + 15.92] });
		sign('nvidia', 4.4, 1.21, [8, 0.92, zb + 15.98]);
		for (let i = 0; i < 30; i++) { const a = (i / 29 - 0.5) * 24, c = zb + 16.7 + ((i * 7) % 5) * 0.14; if (Math.abs(a) < 3) continue; for (let k = 0; k < 5; k++) K.add(new T.ConeGeometry(0.05, 0.75, 4), k % 2 ? '#b9b45c' : '#8fae58', { p: [a + Math.sin(k * 1.3) * 0.18, 0.2, c + Math.cos(k * 1.3) * 0.18], r: [Math.cos(k * 1.3) * 0.45, 0, -Math.sin(k * 1.3) * 0.45] }); }
		// ── the trellis, over the plaza beside the stair ──
		put(-27, 0, zb + 8.4, 0.12, () => {
			const S = 6.6, // side of a big triangle
				hgt = (S * Math.sqrt(3)) / 2,
				P = (i, j) => [(i + j / 2) * S - 1.5 * S, 0, (1 - j) * hgt],
				// funnels: the points where trees stand are low, the ones between are high
				low = { '0,0': 1, '3,0': 1, '1,1': 1, '0,2': 0, '2,2': 0 },
				H = (i, j) => (low[`${i},${j}`] ? 5.1 : 8.6 + 0.5 * Math.sin(i * 2 + j));
			const pt = (i, j) => { const p = P(i, j); return [p[0], H(i, j), p[2]]; };
			const tris = [];
			for (let j = 0; j < 2; j++) for (let i = -1; i < 4; i++) { tris.push([[i, j], [i + 1, j], [i, j + 1]], [[i + 1, j], [i + 1, j + 1], [i, j + 1]]); }
			tris.forEach((t, ti) => {
				const q = t.map((e) => pt(...e)), cx = (q[0][0] + q[1][0] + q[2][0]) / 3;
				if (Math.abs(cx) > 14) return;
				[[0, 1], [1, 2], [2, 0]].forEach(([a, b]) => bar(q[a], q[b], 0.17));
				// the second layer above, tied by short struts, makes it a space frame
				const top = q.map((p) => [p[0], p[1] + 0.9, p[2]]);
				[[0, 1], [1, 2], [2, 0]].forEach(([a, b]) => { bar(top[a], top[b], 0.09); const mid = q[a].map((e, k) => (e + q[b][k]) / 2), up = top[a].map((e, k) => (e + top[b][k]) / 2); bar(q[a], up, 0.06, '#eceeed', 5); bar(up, q[b], 0.06, '#eceeed', 5); bar(mid, up, 0.05, '#eceeed', 5); });
				// rows of slats, turned a third of a circle from one triangle to the next
				const [A, Bq, C] = [0, 1, 2].map((k) => top[(k + ti) % 3]);
				for (let k = 1; k < 9; k++) { const u = k / 9, a = A.map((e, m) => mix(e, C[m], u)), b = Bq.map((e, m) => mix(e, C[m], u)), l = Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]); if (l < 0.5) continue; const g = BX(l * 0.96, 0.05, 0.36); g.rotateX(0.5); g.applyQuaternion(new T.Quaternion().setFromUnitVectors(V(1, 0, 0), V(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize())); K.add(g, '#ffffff', { p: a.map((e, m) => (e + b[m]) / 2) }); }
			});
			// the trees: one foot, branches spreading to the corners round it
			[[0, 0], [3, 0], [1, 1]].forEach(([i, j]) => {
				const p = P(i, j);
				K.add(CY(0.9, 1.1, 0.5, 16), '#c6c3bb', { p: [p[0], 0.2, p[2]], m: 5 }).add(CY(0.3, 0.36, 1.7, 12), '#ffffff', { p: [p[0], 1.1, p[2]] });
				for (let k = 0; k < 6; k++) { const a = (k / 6) * Math.PI * 2; bar([p[0], 1.8, p[2]], [p[0] + Math.cos(a) * 2.5, 6.4, p[2] + Math.sin(a) * 2.5], 0.13); }
				bar([p[0], 1.8, p[2]], [p[0], 5.1, p[2]], 0.15);
			});
		});
		K.add(BX(3.6, 2.2, 0.5), BLACK, { p: [-12.4, 1, zb + 15.7] });
		sign('nvidiaDark', 3.2, 0.88, [-12.4, 1.2, zb + 15.98], [0, 0, 0], 6);
		done();
		const S = solids, c = Math.cos(ry), s = Math.sin(ry), U = (a, b) => [x + a * c + b * s, z - a * s + b * c];
		S.box(x, z, ry, W + 5, 20, y - 3, y + 0.2, 0, zb + 1);
		S.box(x, z, ry, W - 2, 11, y - 1, y + 5, 0, zb);
		S.box(x, z, ry, 38.6, 14.6, y + 3.4, y + 6.4, 0, zb);
		S.box(x, z, ry, 26, 14, y + 5, y + 8, 0, zb);
		S.box(x, z, ry, 10, 17.6, y + 5.4, y + 9.4, 0, zb);
		[-1, 1].forEach((q) => { S.box(x, z, ry, 11, 5, y - 2, y + 1.3, q * 9.6, zb + 7.2); S.box(x, z, ry, 6, 3, y - 1, y + 1.7, q * 9.6, zb + 7); [0, 1].forEach((i) => { const [a, b] = U(q * 2.9, zb + 8 + i * 3.4); S.round(a, b, 0.25, y - 1, y + 5, true); S.round(a, b, 0.7, y + 4.6, y + 5.1, true); }); });
		S.box(x, z, ry, 9.2, 0.9, y - 2, y + 1.8, 8, zb + 15.6);
		S.box(x, z, ry, 6.6, 0.9, y - 2, y + 2.2, -7, zb + 15.6);
		S.box(x, z, ry, 3.8, 0.9, y - 2, y + 2.2, -12.4, zb + 15.7);
		// the trellis: three trunks on the ground, the canopy above
		const k = 0.12, h = (6.6 * Math.sqrt(3)) / 2;
		[[-9.9, h], [9.9, h], [0, 0]].forEach(([a, b]) => { const [p, q] = U(-27 + a * Math.cos(k) + b * Math.sin(k), zb + 8.4 - a * Math.sin(k) + b * Math.cos(k)); S.round(p, q, 1, y - 2, y + 3.4); S.round(p, q, 2.4, y + 3.2, y + 7); });
		const [cx, cz] = U(-27, zb + 8.4);
		S.box(cx, cz, ry + k, 31, 2.2 * h, y + 5, y + 10.4);
	};

	/** The Golden Gate Bridge from (x, z) southwards: two stepped towers in international orange, cables, a hung deck. */
	const goldenGate = (x, z, ry, L = 46) => {
		const C = '#c9462c', D = '#a83a26', deck = 7.4, top = 27, a = L * 0.27;
		O(x, 0, z, ry);
		const cable = (t) => { const p = t * L; if (Math.abs(p) <= a) return deck + 1.4 + (top - deck - 1.4) * (p / a) ** 2; const q = (Math.abs(p) - a) / (L / 2 - a + L * 0.06); return mix(top, deck + 0.6, q) - 2.2 * Math.sin(Math.PI * Math.min(1, q)); };
		K.add(BX(4.8, 0.5, L + 4), C, { p: [0, deck, 0] }).add(BX(4, 0.12, L + 4), '#6a6d72', { p: [0, deck + 0.3, 0] }).add(BX(0.12, 0.05, L + 4), '#f2d76a', { p: [0, deck + 0.38, 0] });
		[-1, 1].forEach((s) => {
			K.add(BX(0.2, 0.2, L + 4), D, { p: [s * 2.3, deck - 1.5, 0] }).add(BX(0.1, 0.1, L + 4), C, { p: [s * 2.35, deck + 1.1, 0] });
			for (let i = 0; i < 46; i++) { const p = (i / 45 - 0.5) * (L + 3.6); K.add(BX(0.09, 0.8, 0.09), C, { p: [s * 2.35, deck + 0.7, p] }); bar([s * 2.3, deck - 0.2, p], [s * 2.3, deck - 1.5, p + (i % 2 ? 1 : -1) * 1.02], 0.08, D, 5); }
			K.add(TUBE([...Array(41)].map((_, i) => [s * 2.55, cable(i / 40 - 0.5), (i / 40 - 0.5) * L]), 0.19, 120, 8), C);
			for (let i = 1; i < 38; i++) { const t = i / 38 - 0.5, h = cable(t); if (h > deck + 1.8 && Math.abs(Math.abs(t * L) - a) > 0.8) K.add(CY(0.045, 0.045, h - deck, 5), C, { p: [s * 2.55, (h + deck) / 2, t * L] }); }
		});
		[-1, 1].forEach((e) => put(0, 0, e * a, 0, () => {
			K.add(BX(8.6, 4, 5), '#cfc8bb', { p: [0, -0.4, 0], m: 5 });
			[-1, 1].forEach((s) => [[0, 9, 1.7], [9, 15, 1.45], [15, 21, 1.2], [21, top + 0.9, 0.95]].forEach(([b, t, w]) => K.add(BX(w, t - b, w * 1.25), C, { p: [s * 2.55, (b + t) / 2, 0] }).add(BX(w * 0.4, t - b, w * 1.25 + 0.14), D, { p: [s * 2.55, (b + t) / 2, 0] }).add(BX(w + 0.24, 0.3, w * 1.25 + 0.24), C, { p: [s * 2.55, t, 0] })));
			[[13.4, 1.5], [18.6, 1.4], [23, 1.3], [top + 0.2, 1.4]].forEach(([h, w]) => { K.add(BX(5, w, 0.9), C, { p: [0, h, 0] }); for (let i = -2; i < 3; i++) K.add(BX(0.16, w - 0.3, 1.02), D, { p: [i * 0.7, h, 0] }); });
			[[1.8, 6.4]].forEach(([b, t]) => [-1, 1].forEach((s) => bar([-2.4 * s, b, 0], [2.4 * s, t, 0], 0.24, C)));
			K.add(SP(0.24, 10, 8), '#ff6a4a', { p: [-2.55, top + 1.4, 0], m: 6 }).add(SP(0.24, 10, 8), '#ff6a4a', { p: [2.55, top + 1.4, 0], m: 6 });
		}));
		[-1, 1].forEach((e) => K.add(BX(6.4, 11, 4.4), '#cfc8bb', { p: [0, 1.6, e * (L / 2 + 2.6)], m: 5 }).add(BX(7, 0.5, 5), '#e2ddd0', { p: [0, 7.1, e * (L / 2 + 2.6)] }));
		done();
		const c = Math.cos(ry), s = Math.sin(ry);
		solids.box(x, z, ry, 5.6, L + 4, deck - 1.8, deck + 1.4);
		[-1, 1].forEach((e) => {
			solids.box(x, z, ry, 8.8, 5.2, -9, 1.8, 0, e * a);
			solids.box(x, z, ry, 7, 2.4, -9, top + 1.8, 0, e * a);
			solids.box(x, z, ry, 7.2, 5.2, -9, 7.6, 0, e * (L / 2 + 2.6));
			// the cables, in short steps, on either side of the road
			for (let i = 0; i < 20; i++) { const t = (i + 0.5) / 20 - 0.5, h = cable(t), w = L / 20; [-1, 1].forEach((q) => { const lx = q * 2.55, lz = t * L; solids.box(x + lx * c + lz * s, z - lx * s + lz * c, ry, 0.5, w + 0.1, deck, Math.max(h, cable(t + 0.024), cable(t - 0.024)) + 0.3); }); }
		});
	};
	return { nvidia, goldenGate };
}
