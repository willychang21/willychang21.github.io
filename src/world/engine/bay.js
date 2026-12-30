// NVIDIA's headquarters and the Golden Gate Bridge.
import * as T from 'three';
import { capitals } from './capitals.js';
import { masonry } from './taiwan.js';
import { rnd } from './terrain.js';

export function bay(K, at, B, solids, sign) {
	const { BX, CY, SP, TUBE, EX, O, V } = B,
		{ put, mix } = masonry(K, B),
		done = () => K.base.identity();
	/** A straight round bar between two points. */
	const bar = (a, b, r, c = '#fbfbf8', n = 6) => {
		const p = V(...a), q = V(...b), g = CY(r, r, p.distanceTo(q), n);
		g.applyQuaternion(new T.Quaternion().setFromUnitVectors(V(0, 1, 0), q.clone().sub(p).normalize()));
		K.add(g, c, { p: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2] });
	};

	/**
	 * NVIDIA's two halls in Santa Clara as one sees them from the expressway: on the left the three-cornered one with a
	 * glass triangle in its roof, on the right the six-sided one, both a low white mountain of flat triangles full of
	 * small skylights over leaning dark glass; between them the white trellis on three branching trees.
	 */
	const nvidia = (x, z, ry) => {
		const y = at(x, z) - 0.1,
			BLACK = '#1d2126',
			white = '#f5f6f4',
			glass = '#27474f',
			G = 0.3, // the paving
			// the plan was read off an air picture; this turns its places into ours
			pt = (u, v) => [(u - 722) * 0.039 - 11.5, (v - 560) * 0.039 - 4];
		O(x, y, z, ry);
		const facet = (a, b, c, col, o = {}) => {
			const g = new T.BufferGeometry();
			g.setAttribute('position', new T.Float32BufferAttribute([...a, ...b, ...c], 3));
			g.setAttribute('uv', new T.Float32BufferAttribute([a[0], a[2], b[0], b[2], c[0], c[2]], 2));
			g.computeVertexNormals();
			K.add(g, col, o);
		};
		/** One hall: its corners clockwise seen from above, the height of the eave at each and of the roof within. */
		const hall = (corners, eave, inner, peak, seed, hole, doors) => {
			const P = corners.map(([u, v]) => pt(u, v)), n = P.length, c = P.reduce((q, p) => [q[0] + p[0] / n, q[1] + p[1] / n], [0, 0]);
			const at2 = (k, s, h) => [c[0] + (P[k % n][0] - c[0]) * s, h, c[1] + (P[k % n][1] - c[1]) * s];
			const E = P.map((_, i) => at2(i, 1, eave[i])),
				I = P.map((_, i) => { const a = at2(i, 0.62, inner[i]), b = at2(i + 1, 0.62, inner[(i + 1) % n]); return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + (i % 2 ? 0.25 : -0.05), (a[2] + b[2]) / 2]; }),
				C = [c[0], peak, c[1]], tris = [];
			for (let i = 0; i < n; i++) { const j = (i + 1) % n; tris.push([E[i], I[i], E[j]], [E[j], I[i], I[j]], [I[i], C, I[j]]); }
			const tint = ['#f6f7f5', '#eceeec', '#fbfcfa', '#e4e7e6'];
			tris.forEach((t, i) => facet(t[0], t[1], t[2], tint[(i * 5 + seed) % 4]));
			tris.forEach((t) => [[0, 1], [1, 2]].forEach(([a, b]) => bar([t[a][0], t[a][1] - 0.01, t[a][2]], [t[b][0], t[b][1] - 0.01, t[b][2]], 0.045, '#d5dad9', 4)));
			/** The height and the slope of the roof over a place, or nothing outside it. */
			const over = (a, b) => {
				for (const [p, q, r] of tris) {
					const d = (q[2] - r[2]) * (p[0] - r[0]) + (r[0] - q[0]) * (p[2] - r[2]), u = ((q[2] - r[2]) * (a - r[0]) + (r[0] - q[0]) * (b - r[2])) / d, v = ((r[2] - p[2]) * (a - r[0]) + (p[0] - r[0]) * (b - r[2])) / d;
					if (u >= 0 && v >= 0 && u + v <= 1) return u * p[1] + v * q[1] + (1 - u - v) * r[1];
				}
				return null;
			};
			// skylights: little triangles that all point the same way, in rows, thinner towards the edge
			for (let i = -13; i <= 13; i++) for (let j = -13; j <= 13; j++) {
				const a = c[0] + (i + (j % 2 ? 0.5 : 0)) * 0.96, b = c[1] + j * 0.86, s = 0.17;
				if (rnd(i * 31 + j * 17 + seed) < 0.24 || (hole && Math.hypot(a - hole[0], b - hole[1]) < 1.9)) continue;
				const q = [[a - s, b + s * 0.7], [a + s, b + s * 0.7], [a, b - s]], h = q.map(([e, f]) => over(e, f)), k = 1.17;
				if (h.some((e) => e === null) || over(c[0] + (a - c[0]) * k, c[1] + (b - c[1]) * k) === null) continue;
				facet(...q.map(([e, f], m) => [e, h[m] + 0.05, f]), rnd(i + j * 9) > 0.96 ? '#33464d' : '#8fabb1', { m: 4 });
			}
			// a deep white edge, the soffit under it, and glass that leans outwards on its way up
			for (let i = 0; i < n; i++) {
				const j = (i + 1) % n, lo = (p, d) => [p[0], p[1] - d, p[2]], a = E[i], b = E[j], t0 = at2(i, 0.9, eave[i] - 0.45), t1 = at2(j, 0.9, eave[j] - 0.45), f0 = at2(i, 0.84, 0), f1 = at2(j, 0.84, 0);
				K.add(quad(a, b, lo(b, 0.28), lo(a, 0.28)), white);
				K.add(quad(lo(a, 0.28), lo(b, 0.28), t1, t0), '#cfd4d2', { m: 7 });
				K.add(quad(t0, t1, f1, f0), glass, { m: 4 });
				const L = Math.hypot(f1[0] - f0[0], f1[2] - f0[2]), m = Math.max(2, Math.round(L / 1.05)), on = (u, v) => [0, 1, 2].map((k) => { const p = f0[k] + (f1[k] - f0[k]) * u, q = t0[k] + (t1[k] - t0[k]) * u; return p + (q - p) * v; });
				for (let k = 0; k <= m; k++) bar(on(k / m, 0), on(k / m, 1), 0.045, BLACK, 5);
				[0.24, 0.45, 0.65, 0.84].forEach((v) => bar(on(0, v), on(1, v), 0.035, BLACK, 4));
				// a few panes a shade lighter, and warm light behind the lowest row
				for (let k = 0; k < m; k++) if (rnd(k * 7 + i * 13 + seed) > 0.55) { const r = (k * 3 + i) % 4, v = [0.24, 0.45, 0.65, 0.84, 1]; const q = [on((k + 0.05) / m, v[r + 1] - 0.02), on((k + 0.95) / m, v[r + 1] - 0.02), on((k + 0.95) / m, v[r] + 0.02), on((k + 0.05) / m, v[r] + 0.02)]; const o = [f1[2] - f0[2], 0, -(f1[0] - f0[0])].map((e) => (-e / L) * 0.06); K.add(quad(...q.map((p) => [p[0] - o[0], p[1], p[2] - o[2]])), r < 2 ? '#3a6670' : '#33585f', { m: 4 }); }
				if (i === doors) {
					const mid = on(0.5, 0), ang = Math.atan2(-(f1[2] - f0[2]), f1[0] - f0[0]);
					put(mid[0], G, mid[2], ang + Math.PI, () => {
						K.add(BX(7.6, 2.6, 0.5), '#c9d0cf', { p: [0, 1.25, 0.1] });
						for (let k = 0; k < 5; k++) K.add(BX(1.24, 2.3, 0.06), '#ffe3a6', { p: [(k - 2) * 1.44, 1.2, 0.36], m: 6 }).add(BX(1.24, 0.06, 0.08), '#8d9696', { p: [(k - 2) * 1.44, 1.05, 0.38] }).add(BX(0.05, 2.3, 0.08), '#8d9696', { p: [(k - 2) * 1.44, 1.2, 0.38] });
						K.add(BX(8.2, 0.14, 1.3), white, { p: [0, 2.66, 0.5] });
						K.add(capitals(seed ? '2888' : '2788', 0.36, { fat: 0.17, deep: 0.05, gap: 0.24 }), white, { p: [2.2, 2.98, 0.6] });
					});
				}
			}
			// the floor it stands on
			for (let i = 0; i < n; i++) { const a = at2(i, 0.94, G), b = at2(i + 1, 0.94, G); facet(a, [c[0], G, c[1]], b, '#cfcac0', { m: 14 }); K.add(quad(a, b, [b[0], -1.4, b[2]], [a[0], -1.4, a[2]]), '#bdb7ab'); }
			// solid: the walls up to the eave, then the roof in three steps
			const flat = (s) => P.map((_, i) => { const p = at2(i, s, 0); return [p[0], p[2]]; }), S = (s, a, b) => solids.outline(flat(s), x, z, ry, y + a, y + b);
			const e0 = Math.min(...eave);
			S(0.9, -2, e0);
			S(1, e0 - 0.7, e0 + 0.25);
			S(0.84, e0, (e0 + Math.max(...inner)) / 2 + 0.1);
			S(0.6, e0, Math.max(...inner));
			S(0.3, e0, peak);
			return over;
		};
		/** A flat piece with four corners, seen from the side where they run clockwise. */
		const quad = (a, b, c, d) => {
			const g = new T.BufferGeometry(), l = Math.hypot(b[0] - a[0], b[2] - a[2]);
			g.setAttribute('position', new T.Float32BufferAttribute([...a, ...c, ...b, ...a, ...d, ...c], 3));
			g.setAttribute('uv', new T.Float32BufferAttribute([0, a[1], l, c[1], l, b[1], 0, a[1], 0, d[1], l, c[1]], 2));
			g.computeVertexNormals();
			return g;
		};
		const eye = pt(362, 520);
		const left = hall([[683, 433], [560, 690], [435, 857], [287, 857], [165, 680], [42, 437], [120, 303], [607, 303]], [5.2, 6.4, 5, 5, 6, 4.8, 5, 5], [7.4, 7.6, 7, 7, 7.6, 7.3, 7.2, 7.2], 8.3, 0, eye, 0);
		hall([[1418, 463], [1217, 815], [923, 812], [752, 515], [887, 267], [1313, 264]], [4.8, 5, 6.2, 5.6, 5, 5], [7, 7.4, 7.6, 7.4, 7.1, 7.2], 8.4, 3, null, 2);
		// the glass triangle in the left roof, and the dark well with its fans below it
		{
			const q = [[326, 550], [398, 550], [362, 490]].map(([u, v]) => { const p = pt(u, v); return [p[0], left(...p) + 0.12, p[1]]; }), t = [eye[0], left(...eye) + 0.75, eye[1] + 0.45], w = [[326, 552], [398, 552], [362, 604]].map(([u, v]) => { const p = pt(u, v); return [p[0], left(...p) + 0.08, p[1]]; });
			[[0, 1], [1, 2], [2, 0]].forEach(([a, b]) => { facet(q[a], q[b], t, '#4e8b8a', { m: 4 }); bar(q[a], q[b], 0.08, white); bar(q[a], t, 0.05, white); });
			facet(w[1], w[0], w[2], '#4a5355');
			[0, 1, 2].forEach((i) => { const p = pt(362, 562 + i * 13); K.add(CY(0.19, 0.19, 0.1, 10), '#c9cecd', { p: [p[0], left(...p) + 0.16, p[1]] }); });
		}
		// ── the court between the halls ──
		{
			const pave = [[600, 470], [735, 470], [842, 640], [900, 812], [880, 850], [470, 850], [560, 700], [665, 480]].map(([u, v]) => pt(u, v)), c = pt(705, 690);
			pave.forEach((p, i) => { const q = pave[(i + 1) % pave.length]; facet([p[0], G - 0.02, p[1]], [c[0], G - 0.02, c[1]], [q[0], G - 0.02, q[1]], '#d2cec5', { m: 14 }); K.add(quad([p[0], G - 0.02, p[1]], [q[0], G - 0.02, q[1]], [q[0], -1.4, q[1]], [p[0], -1.4, p[1]]), '#bdb7ab'); });
			K.add(CY(1.9, 1.9, 0.03, 28), '#7b7f80', { p: [c[0] + 1, G, c[1] + 2.6], m: 5 });
		}
		// the trellis: triangles hung like three funnels, low where a tree stands and high between
		{
			const s = 2.62, h = (s * Math.sqrt(3)) / 2, [mx, mz] = pt(709, 672), rows = [2, 3, 4, 5, 4], N = {}, low = { '1,1': 1, '3,1': 1, '3,3': 1 };
			rows.forEach((m, r) => { for (let i = 0; i < m; i++) N[`${r},${i}`] = [mx + (i - (m - 1) / 2) * s, low[`${r},${i}`] ? 4.1 : 7.4 + 0.5 * Math.sin(r * 2 + i * 1.7), mz + (r - 2) * h]; });
			const T3 = [];
			for (let r = 0; r < 4; r++) {
				const grow = rows[r + 1] > rows[r];
				for (let i = 0; i < rows[r]; i++) {
					if (grow) { T3.push([[r, i], [r + 1, i], [r + 1, i + 1]]); if (i + 1 < rows[r]) T3.push([[r, i], [r + 1, i + 1], [r, i + 1]]); } else { if (i > 0) T3.push([[r, i], [r + 1, i - 1], [r + 1, i]].filter(([, k]) => k < rows[r + 1])); if (i + 1 < rows[r]) T3.push([[r, i], [r + 1, i], [r, i + 1]]); }
				}
			}
			const seen = {};
			T3.filter((t) => t.length === 3).forEach((t) => {
				const q = t.map(([r, i]) => N[`${r},${i}`]), k = Math.max(0, t.findIndex(([r, i]) => low[`${r},${i}`])), A = q[k], B1 = q[(k + 1) % 3], C1 = q[(k + 2) % 3];
				t.forEach((_, i) => { const a = t[i], b = t[(i + 1) % 3], id = [a, b].map(String).sort().join('|'); if (seen[id]) return; seen[id] = 1; const p = q[i], w = q[(i + 1) % 3]; bar(p, w, 0.11, white); bar([p[0], p[1] - 0.55, p[2]], [w[0], w[1] - 0.55, w[2]], 0.06, white, 5); for (let e = 0; e < 4; e++) { const f = (u, d) => [0, 1, 2].map((m) => p[m] + (w[m] - p[m]) * u - (m === 1 ? d : 0)); bar(f(e / 4, 0), f((e + 0.5) / 4, 0.55), 0.035, white, 4); bar(f((e + 0.5) / 4, 0.55), f((e + 1) / 4, 0), 0.035, white, 4); } });
				// beams that run round the funnel, each with a row of dark solar panels
				for (let e = 1; e < 6; e++) {
					const u = e / 6 + 0.05, a = A.map((v, m) => mix(v, B1[m], u)), b = A.map((v, m) => mix(v, C1[m], u)), l = Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
					if (l < 0.5) continue;
					bar(a, b, 0.035, white, 4);
					const g = BX(l * 0.8, 0.04, 0.2);
					g.applyQuaternion(new T.Quaternion().setFromUnitVectors(V(1, 0, 0), V(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize()));
					K.add(g, '#2b3541', { p: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 0.07, (a[2] + b[2]) / 2], k: 1 });
				}
			});
			// the trees: a foot, three stems, and branches out to the corners round each funnel
			[[1, 1], [3, 1], [3, 3]].forEach(([r, i]) => {
				const p = N[`${r},${i}`];
				K.add(CY(0.75, 0.85, 0.3, 14), '#c6c3bb', { p: [p[0], G + 0.1, p[2]] });
				for (let k = 0; k < 6; k++) { const a = (k / 6) * Math.PI * 2, q = (w, v) => [p[0] + Math.cos(a) * w, v, p[2] + Math.sin(a) * w]; bar(q(0.24, G), q(0.34, 2.1), 0.11, white); bar(q(0.34, 2.1), q(0.8, 3.4), 0.09, white); bar(q(0.8, 3.4), q(1.45, 5.55), 0.07, white); }
				solids.round(...((a, b) => [x + a * Math.cos(ry) + b * Math.sin(ry), z - a * Math.sin(ry) + b * Math.cos(ry)])(p[0], p[2]), 0.7, y - 2, y + 4.4);
				solids.round(...((a, b) => [x + a * Math.cos(ry) + b * Math.sin(ry), z - a * Math.sin(ry) + b * Math.cos(ry)])(p[0], p[2]), 1.5, y + 4, y + 5.8);
			});
			const canopy = [N['3,4'], N['4,3'], N['4,0'], N['3,0'], N['0,0'], N['0,1']].map((p) => [p[0], p[2]]);
			solids.outline(canopy, x, z, ry, y + 5.8, y + 8.1);
			// the pod in the middle, woven of timber like a nest, with a footbridge into the left hall
			put(mx, 2.35, mz - 0.55, 0, () => {
				for (let i = 0; i < 6; i++) { const a = (i / 5) * Math.PI, w = 1.15 + Math.sin(a) * 0.45; K.add(new T.TorusGeometry(w, 0.075, 5, 26), i % 2 ? '#8d5b3c' : '#a87350', { p: [0, i * 0.22, 0], r: [Math.PI / 2, 0, 0] }); }
				for (let i = 0; i < 20; i++) { const a = (i / 20) * Math.PI * 2; K.add(BX(0.05, 0.9, 0.05), white, { p: [Math.sin(a) * 1.62, 0.55, Math.cos(a) * 1.62] }); }
				K.add(CY(1.2, 1.2, 0.08, 24), '#c9a27c', { p: [0, 0.05, 0], m: 7 });
				[0, 2.1, 4.2].forEach((a) => bar([Math.sin(a) * 0.5, -2.1, Math.cos(a) * 0.5], [Math.sin(a) * 0.95, 0, Math.cos(a) * 0.95], 0.09, white));
			});
			const [ex, ez] = pt(570, 668);
			const from = [mx - 1.4, mz - 0.55], n = Math.hypot(ex - from[0], ez - from[1]), a = Math.atan2(-(ez - from[1]), ex - from[0]);
			put((ex + from[0]) / 2, 2.4, (ez + from[1]) / 2, a, () => { K.add(BX(n + 0.6, 0.14, 0.9), '#e3e5e1'); [-1, 1].forEach((q) => { K.add(BX(n + 0.4, 0.05, 0.05), white, { p: [0, 0.6, q * 0.42] }); for (let i = 0; i < 7; i++) K.add(BX(0.04, 0.6, 0.04), white, { p: [(i / 6 - 0.5) * n, 0.3, q * 0.42] }); }); });
			const at3 = (p, q) => [x + p * Math.cos(ry) + q * Math.sin(ry), z - p * Math.sin(ry) + q * Math.cos(ry)];
			solids.round(...at3(mx, mz - 0.55), 1.7, y + 2.2, y + 3.6);
			solids.box(...at3((ex + from[0]) / 2, (ez + from[1]) / 2), ry + a, n + 0.5, 0.95, y + 2.3, y + 3);
		}
		// grass banks with rows of slim trees, timber blocks to sit on, dark parasols
		const slim = (a, b, h, c = '#6fa045') => { K.add(CY(0.05, 0.07, 1, 5), '#7a5c48', { p: [a, G + 0.5, b] }).add(SP(0.42, 7, 6), c, { p: [a, G + 0.5 + h / 2, b], s: [1, h / 0.9, 1] }); };
		[[[620, 505], 1.8, 1], [[830, 795], 1.5, 0.9], [[520, 838], 1.7, 0.8]].forEach(([[u, v], a, b], i) => { const p = pt(u, v); K.add(SP(1, 18, 8), i === 1 ? '#8bb653' : '#7dae4c', { p: [p[0], G - 0.1, p[1]], s: [a, 0.55, b] }); });
		[[596, 505, 2.6], [620, 495, 3], [646, 505, 2.7], [668, 500, 2.4], [815, 800, 2.4], [845, 795, 2.7], [505, 840, 2.4], [538, 838, 2.7], [700, 490, 2.8], [728, 500, 2.4]].forEach(([u, v, h], i) => slim(...pt(u, v), h, i % 4 === 3 ? '#d9c246' : i % 2 ? '#6fa045' : '#83b14f'));
		[[652, 805, 0.4], [745, 822, -0.3], [690, 800, 0.9]].forEach(([u, v, a]) => { const p = pt(u, v); K.add(BX(1.2, 0.42, 0.6), '#a9683f', { p: [p[0], G + 0.2, p[1]], r: [0, a, 0], m: 7 }); });
		[[610, 800], [800, 640], [770, 560]].forEach(([u, v]) => { const [a, b] = pt(u, v); K.add(CY(0.03, 0.03, 2.1, 5), BLACK, { p: [a, G + 1.05, b] }).add(new T.ConeGeometry(0.85, 0.42, 8), '#2b2f33', { p: [a, G + 2.05, b] }).add(CY(0.36, 0.36, 0.05, 10), '#b98a62', { p: [a, G + 0.75, b] }); });
		// the name: a low pale wall before the left hall, a tall dark stone before the right one
		put(-19.3, 0, 9.6, 0.06, () => { K.add(BX(5.4, 2, 0.5), '#dedfda', { p: [0, 0.85, 0] }).add(BX(5.7, 0.12, 0.7), white, { p: [0, 1.9, 0] }); sign('nvidia', 4.4, 1.21, [0, 0.95, 0.27]); });
		put(0.4, 0, 9.4, -0.06, () => { K.add(BX(3.7, 2.5, 0.5), BLACK, { p: [0, 1.1, 0] }).add(BX(4, 0.4, 0.8), '#8b8f8e', { p: [0, 0, 0] }); sign('nvidiaDark', 3.2, 0.88, [0, 1.35, 0.27], [0, 0, 0], 6); });
		for (let i = 0; i < 34; i++) { const a = i < 17 ? -22.6 + i * 0.4 : -2 + (i - 17) * 0.3, c = 10.2 + ((i * 7) % 5) * 0.1; for (let k = 0; k < 4; k++) K.add(new T.ConeGeometry(0.05, 0.6, 4), k % 2 ? '#b9b45c' : '#8fae58', { p: [a + Math.sin(k * 1.6) * 0.16, 0.25, c + Math.cos(k * 1.6) * 0.16], r: [Math.cos(k * 1.6) * 0.45, 0, -Math.sin(k * 1.6) * 0.45] }); }
		done();
		solids.box(x, z, ry, 5.6, 0.7, y - 2, y + 2, -19.3, 9.6);
		solids.box(x, z, ry, 4, 0.8, y - 2, y + 2.4, 0.4, 9.4);
	};

	/**
	 * The Golden Gate Bridge from (x, z) both ways along z, San Francisco at +z and the Marin hills at -z: two towers in
	 * international orange that step back four times above the road, the cables with their hangers, and the road on its truss.
	 */
	const goldenGate = (x, z, ry, L = 46) => {
		const C = '#c9462c', D = '#a83a26', stone = '#cfc8bb', deck = 7.4, top = 27, a = L * 0.27, X = 2.75, end = L / 2 + 2, hill = -15.4;
		O(x, 0, z, ry);
		const cable = (t) => { const p = t * L; if (Math.abs(p) <= a) return deck + 1.4 + (top - deck - 1.4) * (p / a) ** 2; const q = (Math.abs(p) - a) / (L / 2 - a + L * 0.06); return mix(top, deck + 0.6, q) - 2.2 * Math.sin(Math.PI * Math.min(1, q)); };
		// ── the road: six lanes, a footway on either side, rails and lamps, the stiffening truss below ──
		K.add(BX(5.7, 0.3, end * 2), C, { p: [0, deck, 0] }).add(BX(3.6, 0.08, end * 2), '#6a6d72', { p: [0, deck + 0.17, 0] });
		for (let i = 0; i < 40; i++) { const p = (i / 39 - 0.5) * (end * 2 - 1); [-1.2, -0.6, 0.6, 1.2].forEach((q) => K.add(BX(0.05, 0.02, 0.5), '#eceae0', { p: [q, deck + 0.22, p] })); }
		K.add(BX(0.09, 0.03, end * 2), '#f2c84a', { p: [0, deck + 0.22, 0] });
		const panels = 44, step = (end * 2) / panels;
		[-1, 1].forEach((s) => {
			K.add(BX(0.85, 0.14, end * 2), '#b9aea2', { p: [s * 2.3, deck + 0.2, 0] }).add(BX(0.1, 0.2, end * 2), D, { p: [s * 1.86, deck + 0.3, 0] });
			K.add(BX(0.24, 0.24, end * 2), C, { p: [s * X, deck - 0.2, 0] }).add(BX(0.24, 0.24, end * 2), C, { p: [s * X, deck - 1.6, 0] });
			K.add(BX(0.1, 0.09, end * 2), C, { p: [s * 2.78, deck + 1.05, 0] }).add(BX(0.05, 0.05, end * 2), C, { p: [s * 2.78, deck + 0.7, 0] });
			for (let i = 0; i <= panels; i++) {
				const p = -end + i * step;
				K.add(BX(0.12, 1.4, 0.12), C, { p: [s * X, deck - 0.9, p] }).add(BX(0.08, 0.85, 0.08), C, { p: [s * 2.78, deck + 0.65, p] });
				if (i < panels) { bar([s * X, deck - (i % 2 ? 0.25 : 1.55), p], [s * X, deck - (i % 2 ? 1.55 : 0.25), p + step], 0.075, D, 5); for (let k = 1; k < 4; k++) K.add(BX(0.035, 0.75, 0.035), D, { p: [s * 2.78, deck + 0.65, p + (k * step) / 4] }); }
			}
			// the cable, with a band and a pair of ropes at every hanger
			K.add(TUBE([...Array(41)].map((_, i) => [s * X, cable(i / 40 - 0.5), (i / 40 - 0.5) * L]), 0.2, 120, 8), C);
			for (let i = 1; i < 42; i++) { const t = i / 42 - 0.5, h = cable(t); if (h > deck + 1.6 && Math.abs(Math.abs(t * L) - a) > 0.9) { [-0.07, 0.07].forEach((o) => K.add(BX(0.035, h - deck, 0.035), C, { p: [s * X, (h + deck) / 2, t * L + o] })); K.add(BX(0.46, 0.46, 0.2), D, { p: [s * X, h, t * L] }); } }
			// lamps with an arm bent over the road
			for (let i = -4; i <= 4; i++) { const p = i * 4.6 + 1.2; if (Math.abs(Math.abs(p) - a) < 1.6 || p < hill) continue; bar([s * 2.6, deck + 0.2, p], [s * 2.6, deck + 2.7, p], 0.05, C, 6); bar([s * 2.6, deck + 2.7, p], [s * 2.1, deck + 2.95, p], 0.045, C, 6); K.add(SP(0.14, 8, 6), '#ffd27a', { p: [s * 2.02, deck + 2.86, p], s: [1.5, 0.7, 1], m: 6 }); }
		});
		for (let i = 0; i < panels; i++) { const p = -end + i * step; K.add(BX(5.5, 0.12, 0.14), D, { p: [0, deck - 1.6, p] }); bar([(i % 2 ? 1 : -1) * 2.7, deck - 1.6, p], [(i % 2 ? -1 : 1) * 2.7, deck - 1.6, p + step], 0.06, D, 4); }
		[[-1.5, -8.6, '#e9e6de'], [-0.9, -3, '#3f6fa8'], [-1.5, 4.2, '#c8b04a'], [-0.9, 9.6, '#4b5256'], [0.9, -6.4, '#d8d8d4'], [1.5, 0.6, '#b8362b'], [0.9, 6.9, '#6f8f6a'], [1.5, 15.5, '#e9e6de'], [-1.5, 18, '#3c4247']].forEach(([b, p, c]) => K.add(BX(0.44, 0.22, 0.95), c, { p: [b, deck + 0.38, p] }).add(BX(0.38, 0.2, 0.5), '#2a343b', { p: [b, deck + 0.57, p - 0.04], m: 4 }));
		// ── the towers ──
		/** A stretch of a tower's leg: a cross in plan, so that its corners are notched, with grooves down each face. */
		const leg = (px, y0, y1, w, d) => {
			const h = y1 - y0, m = (y0 + y1) / 2;
			K.add(BX(w * 0.66, h, d), C, { p: [px, m, 0] }).add(BX(w, h, d * 0.62), C, { p: [px, m, 0] }).add(BX(w * 0.84, h - 0.02, d * 0.84), C, { p: [px, m, 0] });
			[-1, 1].forEach((s) => { [-0.17, 0, 0.17].forEach((q) => K.add(BX(0.05, h - 0.3, 0.03), D, { p: [px + q * w, m, s * (d / 2 + 0.005)] })); [-0.16, 0.16].forEach((q) => K.add(BX(0.03, h - 0.3, 0.05), D, { p: [px + s * (w / 2 + 0.005), m, q * d] })); });
		};
		const stage = [[deck, 13.6, 1.55, 2.1], [13.6, 18.7, 1.38, 1.86], [18.7, 23.2, 1.2, 1.62], [23.2, top + 0.6, 1.02, 1.4]];
		[-1, 1].forEach((e) => put(0, 0, e * a, 0, () => {
			// the pier: rough concrete in steps, on the San Francisco side within an oval wall against the sea
			[-1, 1].forEach((s) => K.add(BX(2.7, 8.4, 3.4), stone, { p: [s * X, -2.9, 0], m: 5 }).add(BX(2.3, 0.5, 2.9), stone, { p: [s * X, 1.5, 0] }));
			K.add(BX(7, 7.6, 2.2), stone, { p: [0, -3.1, 0], m: 5 });
			if (e > 0) K.add(new T.CylinderGeometry(1, 1.02, 8, 40), '#c2baac', { p: [0, -3.7, 0], s: [5.2, 1, 3.6], m: 5 }).add(new T.TorusGeometry(1, 0.03, 5, 40), '#dcd5c6', { p: [0, 0.32, 0], r: [Math.PI / 2, 0, 0], s: [5.15, 3.55, 6] });
			[-1, 1].forEach((s) => {
				leg(s * X, 1.7, 2.6, 1.95, 2.6);
				leg(s * X, 2.6, deck, 1.72, 2.32);
				stage.forEach(([p, q, w, d]) => leg(s * X, p, q, w, d));
				// a collar where each stage ends, a walk with a rail round the leg at the road
				stage.slice(0, 3).forEach(([, q, w, d]) => K.add(BX(w * 0.94, 0.16, d * 0.94), D, { p: [s * X, q + 0.06, 0] }).add(BX(w * 0.7, 0.3, d + 0.04), C, { p: [s * X, q - 0.1, 0] }));
				K.add(BX(1.6, 0.16, 4), C, { p: [s * (X + 0.7), deck + 0.06, 0] }).add(BX(1.4, 0.5, 2.9), D, { p: [s * (X + 0.5), deck - 0.25, 0] });
				K.add(BX(0.07, 0.07, 4), C, { p: [s * (X + 1.45), deck + 1, 0] });
				for (let i = 0; i <= 8; i++) K.add(BX(0.06, 0.9, 0.06), C, { p: [s * (X + 1.45), deck + 0.58, i * 0.5 - 2] });
				[-2, 2].forEach((q) => K.add(BX(0.8, 0.07, 0.07), C, { p: [s * (X + 1.05), deck + 1, q] }));
				// the saddle, and the red lamp over it
				K.add(BX(1.16, 0.24, 1.56), C, { p: [s * X, top + 0.7, 0] }).add(BX(0.6, 0.36, 1.2), D, { p: [s * X, top + 0.95, 0] }).add(CY(0.05, 0.05, 0.5, 6), C, { p: [s * X, top + 1.3, 0] }).add(SP(0.2, 10, 8), '#ff6a4a', { p: [s * X, top + 1.6, 0], m: 6 });
			});
			// the portals between the legs: ribbed beams whose lower corners bend down into the legs
			stage.forEach(([, q, w], i) => {
				const u = X - w * 0.3, hi = i === 3 ? q - 0.1 : q + 0.35, t = [1.75, 1.6, 1.45, 1.35][i], b = hi - t, r = 0.95;
				const S = [[-u, hi], [-u, b - r], ...[0.08, 0.25, 0.5, 0.75, 1].map((k) => { const g = (k * Math.PI) / 2; return [-(X - w / 2) + r * (1 - Math.cos(g)), b - r * (1 - Math.sin(g))]; })];
				const all = [...S, ...S.slice(1).reverse().map(([p, h]) => [-p, h]), [u, hi]];
				K.add(EX(all, 0.95 - i * 0.08), C);
				[-1, 1].forEach((f) => { const f0 = f * ((0.95 - i * 0.08) / 2 + 0.02); for (let k = -5; k <= 5; k++) K.add(BX(0.1, t - 0.36 - Math.abs(k) * 0.02, 0.06), D, { p: [k * 0.3, hi - t / 2, f0] }); [hi - 0.09, b + 0.08].forEach((h) => K.add(BX((X - w / 2) * 2, 0.14, 0.1), C, { p: [0, h, f0] })); });
			});
			// below the road: two crosses one over the other between three ties
			[-0.62, 0.62].forEach((f) => {
				[1.95, 4, 5.75].forEach((h) => K.add(BX(4, 0.34, 0.3), C, { p: [0, h, f] }));
				[[2.05, 3.9], [4.1, 5.65]].forEach(([p, q]) => [-1, 1].forEach((s) => bar([-1.95 * s, p, f], [1.95 * s, q, f], 0.16, C, 4)));
			});
		}));
		// ── the ends: tall stepped pylons of concrete; on the Marin side the road runs into the hill through an arch ──
		const pylon = (px, p) => {
			K.add(BX(1.5, deck + 8.6, 2.4), stone, { p: [px, (deck + 3 - 5.6) / 2, p], m: 5 }).add(BX(1.24, 0.8, 2), stone, { p: [px, deck + 3.3, p] }).add(BX(0.9, 0.5, 1.5), '#ddd6c8', { p: [px, deck + 3.9, p] });
			[-1, 1].forEach((s) => [-0.5, 0, 0.5].forEach((q) => K.add(BX(0.05, deck, 0.16), '#aaa293', { p: [px + s * 0.76, deck / 2 - 0.5, p + q] })));
			[-1, 1].forEach((s) => K.add(BX(0.5, deck + 2, 0.05), '#aaa293', { p: [px, deck / 2 + 0.6, p + s * 1.21] }));
		};
		[-1, 1].forEach((s) => pylon(s * 3.75, end - 1.4));
		K.add(BX(6, 11, 2), stone, { p: [0, deck - 7, end - 1.2], m: 5 });
		[-1, 1].forEach((s) => pylon(s * 3.75, hill + 0.4));
		{
			const S = [[-4.4, 0], [-4.4, 5], [-2.6, 6], [2.6, 6], [4.4, 5], [4.4, 0], [2.4, 0]];
			for (let i = 0; i <= 10; i++) { const g = (i / 10) * Math.PI; S.push([Math.cos(g) * 2.4, 1.5 + Math.sin(g) * 2.4]); }
			S.push([-2.4, 0]);
			K.add(EX(S, 1.6), stone, { p: [0, deck + 0.2, hill - 0.9], m: 5 }).add(BX(5.6, 5, 0.1), '#23262a', { p: [0, deck + 2.4, hill - 1.6] });
			for (let i = 0; i < 3; i++) K.add(new T.TorusGeometry(2.5 + i * 0.22, 0.09, 6, 24, Math.PI), i % 2 ? '#e7e1d4' : C, { p: [0, deck + 1.7, hill - 0.08] });
			K.add(BX(8.8, 13, 1.6), stone, { p: [0, deck - 6.4, hill - 0.9], m: 5 });
		}
		done();
		const S = (w, d, lo, hi, u, v) => solids.box(x, z, ry, w, d, lo, hi, u, v);
		S(5.9, end * 2, deck - 1.75, deck + 0.28, 0, 0);
		[-1, 1].forEach((s) => {
			// the rails, and the cables in short steps
			S(0.2, end * 2, deck, deck + 1.12, s * 2.8, 0);
			for (let i = 0; i < 40; i++) { const t = (i + 0.5) / 40 - 0.5, h = cable(t), g = L / 80 / L; if (Math.abs(Math.abs(t * L) - a) < 0.7) continue; S(0.42, L / 40 + 0.05, Math.min(h, cable(t + g), cable(t - g)) - 0.25, Math.max(h, cable(t + g), cable(t - g)) + 0.25, s * X, t * L); }
		});
		[-1, 1].forEach((e) => {
			S(8.2, 3.4, -9, 1.75, 0, e * a);
			S(5, 1.6, -9, deck - 1.4, 0, e * a);
			if (e > 0) S(9.4, 6.4, -9, 0.4, 0, a);
			[-1, 1].forEach((s) => { S(1.75, 2.4, -9, deck, s * X, e * a); S(1.6, 2.15, deck - 0.2, 13.7, s * X, e * a); S(1.3, 1.8, 13.5, top + 1.6, s * X, e * a); S(1.6, 4, deck - 0.6, deck + 0.2, s * (X + 0.7), e * a); S(1.6, 2.5, -9, deck + 4, s * 3.75, e > 0 ? end - 1.4 : hill + 0.4); });
			stage.forEach(([, q], i) => { const hi = i === 3 ? q - 0.1 : q + 0.35; S(5, 1, hi - [1.75, 1.6, 1.45, 1.35][i], hi, 0, e * a); });
		});
		S(8.8, 1.7, deck + 3.9, deck + 6.2, 0, hill - 0.9);
		[-1, 1].forEach((s) => S(2, 1.7, -9, deck + 5, s * 3.4, hill - 0.9));
		S(5, 0.4, deck, deck + 5, 0, hill - 1.7);
	};
	return { nvidia, goldenGate };
}
